import { create } from 'zustand'
import { SISTEMAS, SUBSISTEMAS, capasPorProfundidad, PROFUNDIDAD_MAX } from './data/sistemas'
import { traducirEstructura, tieneNombre } from './data/estructuras'
import { recorridoDe, resolverEstructura } from './data/recorridos'
import { organoDe, MODELOS_PRO } from './data/organos'
import { IDIOMAS, T } from './data/i18n'
import { NIVELES, tipoDe, esLocalizable, opcionesDe } from './data/examen'
import indice from './data/indice.json'
import geometria from './data/geometria.json'

const visiblesInit = {}
const opacidadInit = {}
SISTEMAS.forEach((s) => {
  visiblesInit[s.id] = s.visibleDefault
  opacidadInit[s.id] = s.opacidadDefault
})

// Idioma (persistido) + descripciones personalizadas (localStorage). Estructura de
// descCustom: { [lang]: { [key]: texto } }.
const lsGet = (k, def) => {
  try {
    return window.localStorage.getItem(k) ?? def
  } catch {
    return def
  }
}
// Primera visita: idioma del navegador; si no es uno de los cuatro, inglés.
const idiomaInit = (() => {
  const valido = (id) => IDIOMAS.some((i) => i.id === id)
  const guardado = lsGet('corpus_idioma', '')
  if (valido(guardado)) return guardado
  const nav = (typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'es').slice(0, 2).toLowerCase()
  return valido(nav) ? nav : 'en'
})()
const descCustomInit = (() => {
  try {
    return JSON.parse(lsGet('corpus_desc', '{}'))
  } catch {
    return {}
  }
})()

// Listas únicas por sistema (para el modo examen). `canon` es el nombre sin lado: agrupa
// las piezas que valen como la misma respuesta (fémur izquierdo y derecho, tramos repetidos).
const POR_SISTEMA = {}
const EQUIVALENTES = {} // "sistema|canon" → todos los raw
const _seenQuiz = {}
for (const it of indice) {
  if (!tieneNombre(it.n)) continue
  const e = traducirEstructura(it.n)
  const medida = geometria[it.s + '|' + it.n]
  if (!medida) continue // huellas de inserción muscular: no son una pieza que se pueda tocar
  const [x, y, z, visible, conFicha] = medida
  const grupo = it.s + '|' + e.nombreBase
  ;(EQUIVALENTES[grupo] ??= []).push(it.n)
  const k = it.s + '|' + e.nombre
  if (_seenQuiz[k]) continue
  _seenQuiz[k] = 1
  if (!POR_SISTEMA[it.s]) POR_SISTEMA[it.s] = []
  POR_SISTEMA[it.s].push({
    raw: it.n,
    nombre: e.nombre,
    canon: e.nombreBase,
    lado: e.lado,
    tipo: tipoDe(e.base),
    centro: [x, y, z],
    visible,
    conFicha: !!conFicha, // las que tienen ficha de estudio se preguntan más
  })
}

// ── Progreso / repetición espaciada (Leitner) ──────────────────────────────
// Por estructura guardamos una "caja" 0..5 (0 = recién/flojo, 5 = dominada),
// más aciertos/fallos. Acierto → sube de caja; fallo → vuelve a 0. La selección
// de preguntas pondera a favor de las cajas bajas y las no vistas → repasas lo
// débil. Persistido en localStorage. Clave: "sistema|raw".
const CAJA_MAX = 5
const progKey = (sistema, raw) => sistema + '|' + raw
const progresoInit = (() => {
  try {
    return JSON.parse(lsGet('corpus_progreso', '{}')) || {}
  } catch {
    return {}
  }
})()
const guardarProgreso = (p) => {
  try {
    window.localStorage.setItem('corpus_progreso', JSON.stringify(p))
  } catch (e) {
    /* ignore */
  }
}
const guardarBM = (b) => {
  try {
    window.localStorage.setItem('corpus_bookmarks', JSON.stringify(b))
  } catch (e) {
    /* ignore */
  }
}

// Estadísticas de un sistema: dominadas (caja máx), vistas, total, % de dominio.
function statsSistema(sistema, progreso) {
  const lista = POR_SISTEMA[sistema] || []
  const total = lista.length
  let dominadas = 0
  let vistas = 0
  let suma = 0 // suma de cajas → dominio continuo
  for (const it of lista) {
    const p = progreso[progKey(sistema, it.raw)]
    if (p) {
      vistas++
      suma += p.caja
      if (p.caja >= CAJA_MAX) dominadas++
    }
  }
  const dominioPct = total ? Math.round((suma / (total * CAJA_MAX)) * 100) : 0
  return { total, dominadas, vistas, porRepasar: total - dominadas, dominioPct }
}

// Pregunta nueva: elige la "correcta" con probabilidad ponderada por debilidad
// (no vista o caja baja pesa más) y por importancia; las opciones dependen del nivel.
// `pedir` fija la pieza (el reto de la bienvenida).
function nuevaPregunta(sistema, progreso = {}, nivel = 'basico', pedir = null) {
  const todas = POR_SISTEMA[sistema] || []
  const lista = nivel === 'avanzado' ? todas.filter(esLocalizable) : todas
  if (lista.length < 4) {
    return { raw: null, correctoNombre: null, equivalentes: [], opciones: [], esNuevo: false, caja: 0 }
  }
  // peso = 8 - caja (no vista → -1 → peso 9, máxima prioridad)
  let acum = 0
  const pesos = lista.map((it) => {
    const p = progreso[progKey(sistema, it.raw)]
    const caja = p ? p.caja : -1
    const w = (CAJA_MAX + 3 - caja) * (it.conFicha ? 6 : 1) * (p?.enganosa ? 10 : 1)
    acum += w
    return w
  })
  let r = Math.random() * acum
  let correcto = lista.find((it) => it.raw === pedir)
  for (let i = 0; !correcto && i < lista.length; i++) {
    r -= pesos[i]
    if (r <= 0) {
      correcto = lista[i]
    }
  }
  correcto ??= lista[0]
  const pc = progreso[progKey(sistema, correcto.raw)]
  return {
    raw: correcto.raw,
    correctoNombre: correcto.nombre,
    equivalentes: EQUIVALENTES[sistema + '|' + correcto.canon],
    opciones: opcionesDe(correcto, lista, nivel),
    esNuevo: !pc,
    caja: pc ? pc.caja : 0,
  }
}

// Cámara al preguntar: en básico e intermedio va a la pieza resaltada; en avanzado vuelve
// al cuerpo completo, porque acercarse sería dar la respuesta.
const camaraPregunta = (s, nivel, raw) => {
  if (nivel === 'avanzado') return { enfoque: null, resetToken: s.resetToken + 1 }
  return raw ? { enfoque: enfocar(s, raw) } : {}
}
const enfocar = (s, raw) => ({ raw, token: (s.enfoque?.token || 0) + 1 })

const soloSistema = (sistema) => {
  const v = {}
  SISTEMAS.forEach((s) => {
    v[s.id] = s.id === sistema
  })
  return v
}

// Examen y recorridos parten del cuerpo normal: un órgano, corte o multi-selección
// que siga activo taparía la estructura preguntada y su panel ya no está para quitarlo.
const salirDeModos = (s) => ({
  organo: null,
  latido: false,
  multiActivo: false,
  multiSel: [],
  multiAislado: false,
  corte: { ...s.corte, activo: false },
})

// Aplica un paso de recorrido: muestra solo el sistema de la lección, resuelve la
// estructura del paso y la enfoca + resalta. Devuelve un partial para `set`.
function aplicarPaso(state, rec, idx) {
  const paso = rec.pasos[idx]
  const base = {
    visibles: soloSistema(rec.sistema),
    aisladoEstructura: null,
    region: null,
    profundidad: { ...state.profundidad, activa: false, snapshot: null },
  }
  const est = paso?.buscar ? resolverEstructura(paso.buscar, rec.sistema) : null
  if (!est) return { ...base, seleccion: null }
  return {
    ...base,
    seleccion: { sistema: est.sistema, estructuraRaw: est.raw, materialRaw: null },
    enfoque: { raw: est.raw, token: (state.enfoque?.token || 0) + 1 },
  }
}

const nivelGuardado = () => {
  const n = lsGet('corpus_nivel', 'basico')
  return NIVELES.includes(n) ? n : 'basico'
}

const QUIZ_INICIAL = {
  activo: false,
  sistema: 'esqueletico',
  nivel: 'basico', // ver data/examen.js
  raw: null,
  correctoNombre: null,
  equivalentes: [], // piezas que valen como respuesta en avanzado
  opciones: [],
  puntaje: 0,
  total: 0,
  estado: null, // 'acierto' | 'fallo'
  elegido: null, // sin `estado` todavía es una elección por confirmar
  historial: [], // { sistema, raw, elegido, ok, seguro } de esta sesión
  resumen: false, // muestra los resultados antes de salir
  racha: 0, // aciertos seguidos
  esNuevo: false, // la estructura actual no se había visto
  caja: 0, // nivel Leitner de la estructura actual (0..5)
  stats: { total: 0, dominadas: 0, vistas: 0, porRepasar: 0, dominioPct: 0 },
}

export const useStore = create((set) => ({
  // Capas
  visibles: visiblesInit,
  opacidades: opacidadInit,

  // Selección por tejido + aislamiento por sistema
  seleccion: null, // { sistema, sistemaNombre, color, tejidoRaw, tejido, descripcion }
  aisladoSistema: null,

  // Cámara
  vista: 'frente',
  vistaToken: 0,
  resetToken: 0,

  // Corte / disección (plano de recorte)
  corte: { activo: false, eje: 'z', pos: 0, invertir: false },
  setCorte: (partial) => set((s) => ({ corte: { ...s.corte, ...partial } })),

  // UI
  modoPresentacion: false,
  mostrarFps: false,
  glPerdido: false, // contexto WebGL perdido (típico en móvil sin memoria gráfica)
  setGlPerdido: (v) => set({ glPerdido: v }),

  // Pins (R4): etiquetas ancladas a una estructura que la siguen al rotar. Se
  // guarda la posición 3D (centro de la malla) para que el pin viva aunque luego
  // se oculte su capa. Persistido (la alineación del cuerpo es determinista).
  pins: (() => {
    try {
      return JSON.parse(lsGet('corpus_pins', '[]')) || []
    } catch {
      return []
    }
  })(),
  pinRequest: null, // { raw, sistema, token } → <Pins> resuelve la posición
  pedirPin: (raw, sistema) =>
    set((s) => ({ pinRequest: { raw, sistema, token: (s.pinRequest?.token || 0) + 1 } })),
  agregarPin: (raw, sistema, pos) =>
    set((s) => {
      if (s.pins.some((p) => p.raw === raw)) return {}
      const pins = [...s.pins, { raw, sistema, pos }]
      try {
        window.localStorage.setItem('corpus_pins', JSON.stringify(pins))
      } catch (e) {
        /* ignore */
      }
      return { pins }
    }),
  quitarPin: (raw) =>
    set((s) => {
      const pins = s.pins.filter((p) => p.raw !== raw)
      try {
        window.localStorage.setItem('corpus_pins', JSON.stringify(pins))
      } catch (e) {
        /* ignore */
      }
      return { pins }
    }),
  limpiarPins: () => {
    try {
      window.localStorage.setItem('corpus_pins', '[]')
    } catch (e) {
      /* ignore */
    }
    set({ pins: [] })
  },

  // Buscador colapsable: cerrado por defecto para no tapar el modelo (sobre todo
  // en celular/tablet). Se abre con el botón 🔍 de la barra.
  buscadorAbierto: false,
  toggleBuscador: () => set((s) => ({ buscadorAbierto: !s.buscadorAbierto })),
  cerrarBuscador: () => set({ buscadorAbierto: false }),

  // Pulido visual (R4):
  // - atenuarFoco: al seleccionar una estructura, el resto del cuerpo se atenúa
  //   (semitransparente) para que resalte. Persistido.
  // - segundoIdioma: muestra el nombre en un 2º idioma a la vez en la ficha
  //   (null = desactivado). Persistido.
  atenuarFoco: lsGet('corpus_atenuar', '1') !== '0',
  toggleAtenuarFoco: () =>
    set((s) => {
      const v = !s.atenuarFoco
      try {
        window.localStorage.setItem('corpus_atenuar', v ? '1' : '0')
      } catch (e) {
        /* ignore */
      }
      return { atenuarFoco: v }
    }),
  segundoIdioma: (() => {
    const v = lsGet('corpus_idioma2', '')
    return v && ['es', 'en', 'fr', 'de'].includes(v) ? v : null
  })(),
  setSegundoIdioma: (id) => {
    const v = id || ''
    try {
      window.localStorage.setItem('corpus_idioma2', v)
    } catch (e) {
      /* ignore */
    }
    set({ segundoIdioma: v || null })
  },

  // Idioma (es | en | fr | de)
  idioma: idiomaInit,
  setIdioma: (id) => {
    try {
      window.localStorage.setItem('corpus_idioma', id)
    } catch (e) {
      /* ignore */
    }
    set({ idioma: id })
  },

  // Descripciones personalizadas por idioma { [lang]: { [key]: texto } }
  descCustom: descCustomInit,
  setDescCustom: (key, lang, texto) =>
    set((s) => {
      const next = { ...s.descCustom, [lang]: { ...(s.descCustom[lang] || {}) } }
      const t = (texto || '').trim()
      if (t) next[lang][key] = t
      else delete next[lang][key]
      try {
        window.localStorage.setItem('corpus_desc', JSON.stringify(next))
      } catch (e) {
        /* ignore */
      }
      return { descCustom: next }
    }),
  panelCapasAbierto: typeof window !== 'undefined' ? window.innerWidth >= 768 : true,
  mostrarAyuda: typeof window !== 'undefined' && !window.localStorage.getItem('corpus_onboarding'),

  // Tour guiado de primer uso: resalta los controles reales paso a paso. Auto en
  // la 1ª visita (desde Bienvenida) y reabrible con el botón "?". Flag persistido.
  tourActivo: false,
  tourPaso: 0,

  // Capas — aditivo (Blender, futuro). Al tocar capas a mano se sale del modo
  // profundidad (el deslizador deja de mandar sobre visibles/opacidades).
  toggleSistema: (id) =>
    set((s) => ({ profundidad: { ...s.profundidad, activa: false }, visibles: { ...s.visibles, [id]: !s.visibles[id] } })),
  mostrarSistema: (id) => set((s) => ({ visibles: { ...s.visibles, [id]: true } })),
  setOpacidad: (id, v) => set((s) => ({ opacidades: { ...s.opacidades, [id]: v } })),

  // Sub-sistemas viscerales (F2): respiratorio/digestivo/urinario/endócrino son
  // filtros por nombre sobre la capa 'visceras'. Default todos visibles (=
  // comportamiento previo). Solo afectan en modo NORMAL (no en órgano/región/
  // aislado, que ya filtran las mallas). CuerpoGLTF lee subVisibles para la capa
  // visceral; una malla visceral se muestra si ALGUNO de sus sub-sistemas (o
  // ninguno = sin categoría) está activo.
  subVisibles: (() => {
    const v = {}
    SUBSISTEMAS.forEach((ss) => {
      v[ss.id] = true
    })
    return v
  })(),
  toggleSubsistema: (id) => set((s) => ({ subVisibles: { ...s.subVisibles, [id]: !s.subVisibles[id] } })),
  verTodosSubsistemas: () =>
    set(() => {
      const v = {}
      SUBSISTEMAS.forEach((ss) => {
        v[ss.id] = true
      })
      return { subVisibles: v }
    }),

  // Deslizador de PROFUNDIDAD (peel estilo Essential Anatomy). Mientras está
  // activo, MANDA sobre visibles/opacidades vía capasPorProfundidad(). Al entrar
  // guarda un snapshot de las capas para restaurarlas al salir.
  profundidad: { activa: false, valor: 0, snapshot: null },
  setProfundidad: (valor) =>
    set((s) => {
      const v = Math.max(0, Math.min(PROFUNDIDAD_MAX, valor))
      const { visibles, opacidades } = capasPorProfundidad(v)
      const snapshot = s.profundidad.snapshot || { visibles: s.visibles, opacidades: s.opacidades }
      return {
        visibles,
        opacidades,
        aisladoSistema: null,
        profundidad: { activa: true, valor: v, snapshot },
      }
    }),
  toggleProfundidad: () =>
    set((s) => {
      if (s.profundidad.activa) {
        // Salir: restaurar las capas previas.
        const snap = s.profundidad.snapshot
        return {
          visibles: snap ? snap.visibles : s.visibles,
          opacidades: snap ? snap.opacidades : s.opacidades,
          profundidad: { activa: false, valor: s.profundidad.valor, snapshot: null },
        }
      }
      // Entrar: snapshot + aplicar al valor actual.
      const { visibles, opacidades } = capasPorProfundidad(s.profundidad.valor)
      return {
        visibles,
        opacidades,
        aisladoSistema: null,
        profundidad: {
          activa: true,
          valor: s.profundidad.valor,
          snapshot: { visibles: s.visibles, opacidades: s.opacidades },
        },
      }
    }),

  // Vista única (modelos acumulativos): muestra solo un sistema a la vez.
  verSistema: (id) =>
    set((s) => {
      const v = {}
      SISTEMAS.forEach((x) => {
        v[x.id] = x.id === id
      })
      return {
        visibles: v,
        aisladoSistema: null,
        seleccion: null,
        region: null,
        profundidad: { ...s.profundidad, activa: false, snapshot: null },
      }
    }),

  // Aislar una estructura individual (mostrar solo esa malla).
  aisladoEstructura: null,
  aislarEstructura: (raw) =>
    set((s) => ({ aisladoEstructura: raw, region: null, enfoque: { raw, token: (s.enfoque?.token || 0) + 1 } })),
  verTodoEstructura: () => set({ aisladoEstructura: null }),

  // Regiones anatómicas: estudiar el cuerpo por segmentos. Al elegir una región
  // se aísla ese segmento (CuerpoGLTF oculta las mallas fuera) y la cámara vuela
  // y lo magnifica (RegionFocoHandler en Escena). El tamaño REAL del cuerpo lo
  // mide CuerpoGLTF al alinear y lo guarda aquí (para derivar las cajas de región).
  cuerpoSize: null, // [x, y, z] en unidades de mundo
  setCuerpoSize: (t) => set({ cuerpoSize: t }),
  // Sube cada vez que un modelo termina de cargar (la sombra del piso se recalcula).
  capaToken: 0,
  capaCargada: () => set((s) => ({ capaToken: s.capaToken + 1 })),
  region: null,
  regionToken: 0,
  setRegion: (id) =>
    set((s) => ({
      region: id,
      regionToken: s.regionToken + 1,
      aisladoEstructura: null,
      seleccion: null,
    })),
  limpiarRegion: () => set((s) => ({ region: null, resetToken: s.resetToken + 1 })),

  // Vistas de ÓRGANOS: estudio detallado de un órgano (aísla su grupo de
  // estructuras dentro de su sistema, lo enfoca y lista sus partes). El aislado
  // por nombre lo aplica CuerpoGLTF; el encuadre, OrganoFocoHandler (Escena).
  organo: null, // id del órgano activo
  organoToken: 0,
  organoCentro: null, // [x,y,z] centro de la caja del órgano (lo calcula OrganoFocoHandler)
  setOrganoCentro: (c) => set({ organoCentro: c }),
  organoAbierto: false, // modal lanzador
  abrirOrganos: () => set({ organoAbierto: true }),
  // Modo espejo (cámara + MediaPipe): pantalla aparte; al salir se limpia la ficha.
  espejo: false,
  abrirEspejo: () => set({ espejo: true, seleccion: null }),
  cerrarEspejo: () => set({ espejo: false, seleccion: null }),
  cerrarOrganos: () => set({ organoAbierto: false }),
  setOrgano: (id) =>
    set((s) => {
      const org = organoDe(id)
      if (!org) return {}
      // Encender SOLO los sistemas del órgano (puede ser multi-sistema, ej. el ojo
      // = muscular + nervioso); CuerpoGLTF aísla por nombre dentro de ellos.
      const v = {}
      SISTEMAS.forEach((x) => {
        // Las vistas externas ocultan el cuerpo en escena; conservan sus capas
        // para que salir de HRA/Dientes restaure un cuerpo visible.
        v[x.id] = org.sistemas.length ? org.sistemas.includes(x.id) : s.visibles[x.id]
      })
      return {
        quiz: QUIZ_INICIAL,
        organo: id,
        visiblesAntes: s.organo ? s.visiblesAntes : s.visibles, // para volver a las capas de antes
        organoToken: s.organoToken + 1,
        organoAbierto: false,
        latido: false,
        // Un corte colocado para otra vista puede dejar el órgano nuevo fuera de cuadro.
        corte: id === s.organo ? s.corte : { ...s.corte, activo: false },
        visibles: v,
        region: null,
        aisladoEstructura: null,
        seleccion: null,
        proRealista: !!MODELOS_PRO[id], // si el órgano tiene modelo realista, arranca en él
        profundidad: { ...s.profundidad, activa: false, snapshot: null },
      }
    }),
  limpiarOrgano: () => set((s) => ({ organo: null, visibles: s.visiblesAntes || s.visibles, latido: false, corte: { ...s.corte, activo: false }, resetToken: s.resetToken + 1 })),

  // Latido del corazón: animación procedural (pulso de escala) opt-in. Off por
  // defecto (el render continuo gasta batería). Solo aplica en la vista del corazón.
  latido: false,
  toggleLatido: () => set((s) => ({ latido: !s.latido })),

  // Órgano realista (patrón CorazonPro, generalizado): alterna entre el MODELO REALISTA
  // (CC-BY/CC0, UV-mapeado, 1 malla — ver MODELOS_PRO) y la geometría con PARTES nombradas
  // (estudio). Aplica a cualquier órgano con entrada en MODELOS_PRO (corazón, riñón, …).
  proRealista: true,
  // Bump de organoToken → re-encuadra la cámara (el modelo pro está en el origen; nuestra
  // geometría nombrada está en su sitio del cuerpo → encuadres distintos).
  setProRealista: (v) => set((s) => ({ proRealista: !!v, organoToken: s.organoToken + 1 })),

  // Selección por estructura: solo guarda los datos CRUDOS (sistema + nombre de nodo
  // + material). El nombre/descripción/tejido los deriva PanelInfo según el idioma
  // actual → cambiar de idioma actualiza la ficha en vivo.
  seleccionarEstructura: (sistema, nodeName, materialName) =>
    set({ seleccion: { sistema, estructuraRaw: nodeName, materialRaw: materialName } }),
  limpiarSeleccion: () => set({ seleccion: null, aisladoEstructura: null }),

  // Multi-selección (F4): seleccionar/aislar/resaltar VARIAS estructuras a la vez
  // (como el modo "Multi" de Essential Anatomy / Anatomy 3D Atlas). En modo multi,
  // clicar una estructura la añade/quita del conjunto y actualiza la ficha al último
  // clic. Se resaltan todas (la última en cálido, el resto en cian) y se puede
  // aislar el conjunto (mostrar solo esas).
  multiActivo: false,
  multiSel: [], // [{ sistema, raw }]
  multiAislado: false,
  toggleMulti: () =>
    set((s) => {
      if (s.multiActivo) return { multiActivo: false, multiSel: [], multiAislado: false }
      // Al entrar: sembrar con la selección actual (si hay) y salir de otros modos.
      const seed = s.seleccion ? [{ sistema: s.seleccion.sistema, raw: s.seleccion.estructuraRaw }] : []
      return {
        multiActivo: true,
        multiSel: seed,
        multiAislado: false,
        organo: null,
        region: null,
        aisladoEstructura: null,
        profundidad: { ...s.profundidad, activa: false, snapshot: null },
      }
    }),
  toggleEnMulti: (sistema, raw, materialRaw) =>
    set((s) => {
      const existe = s.multiSel.some((m) => m.raw === raw)
      const multiSel = existe ? s.multiSel.filter((m) => m.raw !== raw) : [...s.multiSel, { sistema, raw }]
      return { multiSel, seleccion: { sistema, estructuraRaw: raw, materialRaw: materialRaw || null } }
    }),
  quitarDeMulti: (raw) => set((s) => ({ multiSel: s.multiSel.filter((m) => m.raw !== raw) })),
  limpiarMulti: () => set({ multiSel: [], multiAislado: false }),
  toggleAislarMulti: () =>
    set((s) => {
      if (s.multiAislado) return { multiAislado: false }
      // Al aislar: asegurar que los sistemas de las estructuras del conjunto estén
      // visibles (si una se eligió en una capa que luego se ocultó, igual aparece).
      const visibles = { ...s.visibles }
      s.multiSel.forEach((m) => {
        visibles[m.sistema] = true
      })
      return { multiAislado: true, visibles, profundidad: { ...s.profundidad, activa: false, snapshot: null } }
    }),

  // Bookmarks (F3): guardar una "vista" (cámara + capas + opacidades + sub-sistemas +
  // selección) y restaurarla. La cámara se captura/aplica en Escena (handlers por token);
  // el resto del estado lo aplica el store. Persistido en localStorage.
  bookmarks: (() => {
    try {
      return JSON.parse(lsGet('corpus_bookmarks', '[]')) || []
    } catch {
      return []
    }
  })(),
  bmAbierto: false,
  toggleBookmarks: () => set((s) => ({ bmAbierto: !s.bmAbierto })),
  // Pedir guardar → Escena captura la cámara y llama agregarBookmark(cam).
  bmGuardarToken: 0,
  pedirGuardarBookmark: () => set((s) => ({ bmGuardarToken: s.bmGuardarToken + 1 })),
  agregarBookmark: (cam) =>
    set((s) => {
      const bm = {
        id: 'bm-' + Date.now(), // único entre sesiones (el token vuelve a 0 al recargar)
        nombre: (T[s.idioma] || T.es).vista + ' ' + (s.bookmarks.length + 1),
        cam, // { pos:[x,y,z], target:[x,y,z] }
        visibles: { ...s.visibles },
        opacidades: { ...s.opacidades },
        subVisibles: { ...s.subVisibles },
        seleccion: s.seleccion ? { ...s.seleccion } : null,
      }
      const bookmarks = [...s.bookmarks, bm]
      guardarBM(bookmarks)
      return { bookmarks, bmAbierto: true }
    }),
  bmRestaurar: null, // { cam, token } → Escena aplica la cámara
  restaurarBookmark: (id) =>
    set((s) => {
      const bm = s.bookmarks.find((b) => b.id === id)
      if (!bm) return {}
      return {
        visibles: { ...bm.visibles },
        opacidades: { ...bm.opacidades },
        subVisibles: { ...(bm.subVisibles || s.subVisibles) },
        seleccion: bm.seleccion ? { ...bm.seleccion } : null,
        // Restaurar deja una vista de capas limpia (sale de modos especiales).
        organo: null,
        region: null,
        aisladoEstructura: null,
        multiActivo: false,
        multiSel: [],
        multiAislado: false,
        profundidad: { ...s.profundidad, activa: false, snapshot: null },
        bmRestaurar: { cam: bm.cam, token: (s.bmRestaurar?.token || 0) + 1 },
        bmAbierto: false,
      }
    }),
  eliminarBookmark: (id) =>
    set((s) => {
      const bookmarks = s.bookmarks.filter((b) => b.id !== id)
      guardarBM(bookmarks)
      return { bookmarks }
    }),
  renombrarBookmark: (id, nombre) =>
    set((s) => {
      const bookmarks = s.bookmarks.map((b) =>
        b.id === id ? { ...b, nombre: (nombre || '').trim() || b.nombre } : b
      )
      guardarBM(bookmarks)
      return { bookmarks }
    }),

  // Ir a una estructura (desde el buscador): enciende su capa, la selecciona y
  // pide enfoque de cámara (token incremental para re-disparar el handler).
  enfoque: null, // { raw, token }
  irAEstructura: (sistema, raw, materialName) =>
    set((s) => ({
      // Una búsqueda del atlas sale de las vistas externas (sin partes Z-Anatomy).
      organo: organoDe(s.organo)?.sistemas.length === 0 ? null : s.organo,
      visibles: { ...s.visibles, [sistema]: true },
      aisladoSistema: null,
      aisladoEstructura: null,
      // El modelo realista (corazón, riñón, …) es UNA sola malla sin partes separables:
      // navegar a una estructura nombrada (búsqueda, pin, panel) exige la geometría de
      // estudio → salir de Realista. No bumpeamos organoToken: el enfoque encuadra la
      // estructura (mejor que recentrar al órgano) y así no compite con OrganoFocoHandler.
      proRealista: false,
      seleccion: { sistema, estructuraRaw: raw, materialRaw: materialName },
      enfoque: { raw, token: (s.enfoque?.token || 0) + 1 },
      profundidad: { ...s.profundidad, activa: false, snapshot: null },
      region: null,
    })),
  enfocar: (raw) => set((s) => ({ enfoque: { raw, token: (s.enfoque?.token || 0) + 1 } })),

  // Modo examen / quiz — con repetición espaciada (Leitner) + progreso persistido.
  progreso: progresoInit, // { "sistema|raw": { caja, aciertos, fallos } }
  quiz: QUIZ_INICIAL,
  iniciarQuiz: (sistema, nivelPedido, pedir) =>
    set((s) => {
      const sis = sistema || s.quiz.sistema
      const nivel = nivelPedido || nivelGuardado()
      const q = nuevaPregunta(sis, s.progreso, nivel, pedir)
      return {
        ...salirDeModos(s),
        recorrido: { activo: false, id: null, paso: 0, abierto: false },
        quiz: { ...QUIZ_INICIAL, activo: true, sistema: sis, nivel, ...q, stats: statsSistema(sis, s.progreso) },
        seleccion: null,
        aisladoSistema: null,
        aisladoEstructura: null,
        region: null,
        visibles: soloSistema(sis),
        profundidad: { ...s.profundidad, activa: false, snapshot: null },
        ...camaraPregunta(s, nivel, q.raw),
      }
    }),
  // Se elige primero y se responde al decir qué tan seguro se está; hasta entonces se puede cambiar.
  elegirQuiz: (raw) =>
    set((s) => (!s.quiz.activo || s.quiz.estado || s.quiz.resumen ? {} : { quiz: { ...s.quiz, elegido: raw } })),
  // `raw` es la opción elegida o la pieza tocada; null = "No la encuentro".
  responderQuiz: (raw, seguro = false) =>
    set((s) => {
      if (!s.quiz.activo || s.quiz.estado || s.quiz.resumen) return {}
      // Comparar por nombre de nodo (raw) → independiente del idioma.
      const avanzado = s.quiz.nivel === 'avanzado'
      const ok = avanzado ? s.quiz.equivalentes.includes(raw) : raw === s.quiz.raw
      // Actualizar la caja Leitner de la estructura preguntada.
      const k = progKey(s.quiz.sistema, s.quiz.raw)
      const prev = s.progreso[k] || { caja: 0, aciertos: 0, fallos: 0 }
      const sig = {
        caja: ok ? Math.min(CAJA_MAX, prev.caja + 1) : 0,
        aciertos: prev.aciertos + (ok ? 1 : 0),
        fallos: prev.fallos + (ok ? 0 : 1),
        // Falló estando seguro: vuelve a salir pronto hasta que la acierte con seguridad o la domine.
        enganosa: seguro ? !ok : !!prev.enganosa && !(ok && prev.caja >= CAJA_MAX - 1),
      }
      const progreso = { ...s.progreso, [k]: sig }
      guardarProgreso(progreso)
      return {
        progreso,
        ...(avanzado ? { enfoque: enfocar(s, ok ? raw : s.quiz.raw) } : {}),
        quiz: {
          ...s.quiz,
          estado: ok ? 'acierto' : 'fallo',
          elegido: raw,
          historial: [...s.quiz.historial, { sistema: s.quiz.sistema, raw: s.quiz.raw, elegido: raw, ok, seguro }],
          puntaje: s.quiz.puntaje + (ok ? 1 : 0),
          total: s.quiz.total + 1,
          racha: ok ? s.quiz.racha + 1 : 0,
          stats: statsSistema(s.quiz.sistema, progreso),
        },
      }
    }),
  siguienteQuiz: () =>
    set((s) => {
      const q = nuevaPregunta(s.quiz.sistema, s.progreso, s.quiz.nivel)
      return {
        quiz: { ...s.quiz, ...q, estado: null, elegido: null, resumen: false },
        ...camaraPregunta(s, s.quiz.nivel, q.raw),
      }
    }),
  // Cambiar de nivel conserva el marcador y el progreso; sólo cambia la pregunta.
  cambiarNivelQuiz: (nivel) =>
    set((s) => {
      if (nivel === s.quiz.nivel) return {}
      try {
        window.localStorage.setItem('corpus_nivel', nivel)
      } catch (e) {
        /* ignore */
      }
      const q = nuevaPregunta(s.quiz.sistema, s.progreso, nivel)
      return {
        quiz: { ...s.quiz, nivel, ...q, estado: null, elegido: null },
        ...camaraPregunta(s, nivel, q.raw),
      }
    }),
  cambiarSistemaQuiz: (sistema) =>
    set((s) => {
      const q = nuevaPregunta(sistema, s.progreso, s.quiz.nivel)
      return {
        quiz: {
          ...s.quiz,
          sistema,
          ...q,
          estado: null,
          elegido: null,
          puntaje: 0,
          total: 0,
          racha: 0,
          stats: statsSistema(sistema, s.progreso),
        },
        visibles: soloSistema(sistema),
        aisladoEstructura: null,
        region: null,
        ...camaraPregunta(s, s.quiz.nivel, q.raw),
      }
    }),
  // Primer contacto: localizar la escápula, sin etiquetas.
  iniciarReto: () => {
    useStore.getState().cerrarAyuda()
    useStore.getState().iniciarQuiz('esqueletico', 'avanzado', 'Scapular029')
  },
  // Salir pasa por los resultados si se respondió algo.
  terminarQuiz: () => {
    const { quiz, salirQuiz } = useStore.getState()
    if (quiz.resumen || !quiz.historial.length) salirQuiz()
    else set((s) => ({ quiz: { ...quiz, resumen: true }, enfoque: null, resetToken: s.resetToken + 1 }))
  },
  // Desde los resultados: abre la ficha de una estructura fallada.
  repasarDeQuiz: (sistema, raw) => {
    const st = useStore.getState()
    st.salirQuiz()
    set((s) => ({ visibles: soloSistema(sistema), seleccion: { sistema, estructuraRaw: raw, materialRaw: null }, enfoque: enfocar(s, raw) }))
  },
  salirQuiz: () => set((s) => ({ quiz: QUIZ_INICIAL, resetToken: s.resetToken + 1 })),
  reiniciarProgreso: () =>
    set((s) => {
      const progreso = {}
      // Conservar progreso de OTROS sistemas; borrar solo el del sistema actual.
      for (const k in s.progreso) {
        if (!k.startsWith(s.quiz.sistema + '|')) progreso[k] = s.progreso[k]
      }
      guardarProgreso(progreso)
      return {
        progreso,
        quiz: { ...s.quiz, stats: statsSistema(s.quiz.sistema, progreso) },
      }
    }),

  // Recorridos guiados (lecciones). Cada paso enfoca + resalta una estructura
  // mostrando solo el sistema de la lección. Reusa enfoque/seleccion/visibles.
  recorrido: { activo: false, id: null, paso: 0, abierto: false },
  abrirRecorridos: () => set((s) => ({ recorrido: { ...s.recorrido, abierto: true } })),
  cerrarRecorridos: () => set((s) => ({ recorrido: { ...s.recorrido, abierto: false } })),
  iniciarRecorrido: (id) =>
    set((s) => {
      const rec = recorridoDe(id)
      if (!rec) return {}
      return {
        ...salirDeModos(s),
        quiz: QUIZ_INICIAL,
        recorrido: { activo: true, id, paso: 0, abierto: false },
        ...aplicarPaso(s, rec, 0),
      }
    }),
  pasoRecorrido: (delta) =>
    set((s) => {
      if (!s.recorrido.activo) return {}
      const rec = recorridoDe(s.recorrido.id)
      if (!rec) return {}
      const paso = Math.max(0, Math.min(rec.pasos.length - 1, s.recorrido.paso + delta))
      if (paso === s.recorrido.paso) return {}
      return { recorrido: { ...s.recorrido, paso }, ...aplicarPaso(s, rec, paso) }
    }),
  irAPasoRecorrido: (paso) =>
    set((s) => {
      if (!s.recorrido.activo) return {}
      const rec = recorridoDe(s.recorrido.id)
      if (!rec) return {}
      const p = Math.max(0, Math.min(rec.pasos.length - 1, paso))
      return { recorrido: { ...s.recorrido, paso: p }, ...aplicarPaso(s, rec, p) }
    }),
  salirRecorrido: () =>
    set((s) => ({
      resetToken: s.resetToken + 1,
      recorrido: { activo: false, id: null, paso: 0, abierto: false },
      seleccion: null,
      aisladoEstructura: null,
      region: null,
    })),

  // Aislar sistema
  aislarSistema: (id) => set({ aisladoSistema: id }),
  limpiarAislado: () => set({ aisladoSistema: null }),

  // Cámara
  setVista: (v) => set((s) => ({ vista: v, vistaToken: s.vistaToken + 1 })),
  resetVista: () => set((s) => ({ resetToken: s.resetToken + 1 })),

  // UI
  setModoPresentacion: (v) => set({ modoPresentacion: v }),
  toggleFps: () => set((s) => ({ mostrarFps: !s.mostrarFps })),
  togglePanelCapas: () => set((s) => ({ panelCapasAbierto: !s.panelCapasAbierto })),
  abrirAyuda: () => set({ mostrarAyuda: true }),
  // Panel Bibliografía / fuentes (Fase 3 encargo Enfermería)
  mostrarBiblio: false,
  abrirBiblio: () => set({ mostrarBiblio: true }),
  cerrarBiblio: () => set({ mostrarBiblio: false }),
  cerrarAyuda: () => {
    try {
      window.localStorage.setItem('corpus_onboarding', '1')
    } catch (e) {
      /* ignore */
    }
    set({ mostrarAyuda: false })
  },

  // Tour guiado
  iniciarTour: () => set({ tourActivo: true, tourPaso: 0, mostrarAyuda: false }),
  pasoTour: (delta) => set((s) => ({ tourPaso: Math.max(0, s.tourPaso + delta) })),
  salirTour: () => {
    try {
      window.localStorage.setItem('corpus_tour_done', '1')
    } catch (e) {
      /* ignore */
    }
    // En el celular el panel de capas, abierto por el tour, taparía el cuerpo.
    set((s) => ({ tourActivo: false, panelCapasAbierto: s.panelCapasAbierto && window.innerWidth >= 768 }))
  },
  // Setup de paso: asegura el rail de capas abierto para poder resaltarlo (móvil).
  asegurarCapas: () => set({ panelCapasAbierto: true }),
}))
