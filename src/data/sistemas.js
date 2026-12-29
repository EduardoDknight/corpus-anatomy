// ──────────────────────────────────────────────────────────────────────────
// CORPUS · Sistemas reales (Z-Anatomy, vía Sketchfab → glTF → optimizado)
// ──────────────────────────────────────────────────────────────────────────
// Cada sistema = un GLB en public/models/<id>.glb (1 archivo por capa).
// Origen: Z-Anatomy (CC BY-SA) — ver ATTRIBUTION.md.
//
// ⚠️ El export de Sketchfab PIERDE los nombres por estructura (quedan "Object_N"),
// pero CONSERVA los materiales por tipo de tejido (Bone, Lung, Muscle, ...). Por eso
// la identificación es por **sistema + tejido**. Los nombres por estructura (TA2)
// llegarán con un export desde el .blend (Blender) — ver docs/MODELOS.md.
// ──────────────────────────────────────────────────────────────────────────

export const SISTEMAS = [
  { id: 'esqueletico',   nombre: 'Sistema esquelético',    archivo: 'esqueletico-2.glb',  color: '#E8E1CF', opacidadDefault: 1.0, visibleDefault: true  },
  { id: 'visceras',      nombre: 'Vísceras (órganos)',     archivo: 'visceras.glb',      color: '#C97B5B', opacidadDefault: 1.0, visibleDefault: false },
  { id: 'muscular',      nombre: 'Sistema muscular',       archivo: 'muscular.glb',      color: '#B23A3A', opacidadDefault: 1.0, visibleDefault: false },
  { id: 'cardiovascular',nombre: 'Sistema cardiovascular', archivo: 'cardiovascular-2.glb',color: '#D14B4B', opacidadDefault: 1.0, visibleDefault: false },
  { id: 'nervioso',      nombre: 'Sistema nervioso',       archivo: 'nervioso.glb',      color: '#EBD27A', opacidadDefault: 1.0, visibleDefault: false },
]

// Modelos de Blender = capas LIMPIAS (cada sistema sin esqueleto compartido) →
// las capas se combinan de verdad (aditivas, tipo "muñeca rusa"). Sin z-fighting.
export const MODELOS_ACUMULATIVOS = false

export const sistemaDe = (id) => SISTEMAS.find((s) => s.id === id)

// ──────────────────────────────────────────────────────────────────────────
// SUB-SISTEMAS de las vísceras (F2 — "amplitud", estilo 10-sistemas de 3D Atlas).
// El GLB 'visceras' mezcla varios sistemas fisiológicos. Estos sub-sistemas son
// FILTROS por nombre (mismo patrón nombre-predicado que organos.js) que dejan
// mostrar/ocultar cada sistema como una capa propia en el riel. Una malla puede
// pertenecer a varios (p.ej. páncreas = digestivo + endócrino): se muestra si
// ALGUNO de sus sub-sistemas está activo. Las vísceras sin categoría (peritoneo,
// bazo, mesenterio) no matchean ninguno → siempre visibles con la capa Vísceras.
// ──────────────────────────────────────────────────────────────────────────
export const SUBSISTEMAS = [
  {
    id: 'respiratorio',
    parent: 'visceras',
    color: '#5BA3C9',
    incluye: [/lung/i, /bronch/i, /trachea/i, /larynx/i, /pharynx/i, /pleura/i, /alveol/i, /diaphragm/i],
  },
  {
    id: 'digestivo',
    parent: 'visceras',
    color: '#C9A05B',
    incluye: [
      /stomach/i, /intestine/i, /colon/i, /duoden/i, /jejun/i, /ileum/i, /cecum|caecum/i, /rectum/i,
      /oesophag|esophag/i, /liver/i, /hepatic/i, /gallbladder/i, /biliary/i, /\bbile\b/i, /pancrea/i,
      /append/i, /tongue/i, /salivary/i, /omentum/i, /mesocolon/i,
    ],
  },
  {
    id: 'urinario',
    parent: 'visceras',
    color: '#7FB35B',
    incluye: [/kidney/i, /renal/i, /ureter/i, /bladder/i, /urethra/i],
  },
  {
    id: 'endocrino',
    parent: 'visceras',
    color: '#B97FC9',
    incluye: [/thyroid/i, /parathyroid/i, /adrenal/i, /suprarenal/i, /hypophysis/i, /pituitar/i, /thymus/i, /pineal/i, /pancrea/i],
  },
]

// IDs de los sub-sistemas a los que pertenece una malla (por su nombre anatómico).
// Vacío = víscera sin categoría (siempre visible con la capa Vísceras).
export const subsistemasDeMalla = (nodeName) => {
  const n = nodeName || ''
  const ids = []
  for (const ss of SUBSISTEMAS) if (ss.incluye.some((re) => re.test(n))) ids.push(ss.id)
  return ids
}

// ──────────────────────────────────────────────────────────────────────────
// PROFUNDIDAD (peel) — orden anatómico de externo a interno.
// El deslizador retira las capas superficiales para revelar las profundas,
// como el "pelado" de Essential Anatomy. Sin piel fotorrealista (Z-Anatomy
// libre no la trae), el músculo es la capa más externa que tenemos.
// Es una simplificación didáctica: vasos/nervios/vísceras no son conchas
// concéntricas perfectas, pero el orden lee bien y se etiqueta claro.
// ──────────────────────────────────────────────────────────────────────────
export const ORDEN_PROFUNDIDAD = ['muscular', 'cardiovascular', 'nervioso', 'visceras', 'esqueletico']

// Posición máxima del deslizador (en el nivel más profundo solo queda el hueso).
export const PROFUNDIDAD_MAX = ORDEN_PROFUNDIDAD.length - 1

// Dado el valor del deslizador D ∈ [0, PROFUNDIDAD_MAX], devuelve { visibles, opacidades }
// para TODOS los sistemas aplicando un "peel acumulativo":
//   - capas más externas que el frente D → peladas (ocultas)
//   - la capa justo en el frente (fracción) → semitransparente (se está pelando)
//   - capas en D o más profundas → presentes y opacas
// Las opacas se auto-ocluyen por depthWrite, así que NO se ve amontonado:
// en D=0 el músculo opaco tapa lo de atrás (vista "superficie"); al subir D el
// músculo se desvanece y aparece lo de debajo.
export function capasPorProfundidad(D) {
  const visibles = {}
  const opacidades = {}
  // Sistemas fuera del orden de profundidad (ninguno hoy) quedan ocultos.
  SISTEMAS.forEach((s) => {
    visibles[s.id] = false
    opacidades[s.id] = 1
  })
  ORDEN_PROFUNDIDAD.forEach((id, i) => {
    let op
    if (D >= i + 1) op = 0 // capa totalmente pelada
    else if (D <= i) op = 1 // capa presente, opaca
    else op = 1 - (D - i) // capa en transición (se está pelando)
    // < 0.08 ya no aporta y capturaría clics fantasma → ocultar.
    visibles[id] = op >= 0.08
    opacidades[id] = Math.max(0.1, Math.min(1, op))
  })
  return { visibles, opacidades }
}

// Traducción de materiales (tipo de tejido) español + descripción breve.
// Validación clínica final: docente de anatomía.
const TEJIDOS = {
  'bone':              { es: 'Hueso', desc: 'Tejido óseo rígido que forma el esqueleto y protege los órganos.' },
  'cartilage':         { es: 'Cartílago', desc: 'Tejido conectivo flexible que recubre articulaciones y da forma a ciertas estructuras.' },
  'ligament':          { es: 'Ligamento', desc: 'Banda de tejido fibroso que une huesos y estabiliza articulaciones.' },
  'articular capsule': { es: 'Cápsula articular', desc: 'Envoltura que rodea una articulación y contiene el líquido sinovial.' },
  'suture':            { es: 'Sutura', desc: 'Unión fibrosa entre los huesos del cráneo.' },
  'teeth':             { es: 'Dientes', desc: 'Estructuras calcificadas para la masticación.' },
  'fat':               { es: 'Grasa', desc: 'Tejido adiposo de reserva energética y protección.' },
  'muscles':           { es: 'Músculo', desc: 'Tejido contráctil responsable del movimiento.' },
  'muscle':            { es: 'Músculo', desc: 'Tejido contráctil responsable del movimiento.' },
  'tendon':            { es: 'Tendón', desc: 'Tejido fibroso que une el músculo al hueso.' },
  'lung':              { es: 'Pulmón', desc: 'Órgano de la respiración donde ocurre el intercambio de gases.' },
  'bronchi':           { es: 'Bronquios', desc: 'Conductos que llevan el aire desde la tráquea a los pulmones.' },
  'trachea':           { es: 'Tráquea', desc: 'Conducto que comunica la laringe con los bronquios.' },
  'intestine':         { es: 'Intestino', desc: 'Porción del tubo digestivo donde se absorben los nutrientes.' },
  'stomach':           { es: 'Estómago', desc: 'Órgano hueco donde se inicia la digestión.' },
  'liver':             { es: 'Hígado', desc: 'Glándula más grande del cuerpo; metaboliza nutrientes y depura la sangre.' },
  'gland':             { es: 'Glándula', desc: 'Órgano que produce y secreta sustancias (hormonas, enzimas).' },
  'organ':             { es: 'Órgano', desc: 'Estructura corporal con una función específica.' },
  'mucosa':            { es: 'Mucosa', desc: 'Membrana que reviste cavidades internas en contacto con el exterior.' },
  'peritoneum':        { es: 'Peritoneo', desc: 'Membrana que recubre la cavidad abdominal y sus órganos.' },
  'ductus':            { es: 'Conducto', desc: 'Estructura tubular que transporta líquidos o secreciones.' },
  'cornea':            { es: 'Córnea', desc: 'Capa transparente anterior del ojo.' },
  'eye':               { es: 'Ojo', desc: 'Órgano de la visión.' },
  'artery':            { es: 'Arteria', desc: 'Vaso que lleva sangre desde el corazón hacia los tejidos.' },
  'arteries':          { es: 'Arterias', desc: 'Vasos que llevan sangre desde el corazón hacia los tejidos.' },
  'vein':              { es: 'Vena', desc: 'Vaso que devuelve la sangre hacia el corazón.' },
  'veins':             { es: 'Venas', desc: 'Vasos que devuelven la sangre hacia el corazón.' },
  'vessel':            { es: 'Vaso sanguíneo', desc: 'Conducto por el que circula la sangre.' },
  'blood':             { es: 'Sangre / vaso', desc: 'Estructura del sistema circulatorio.' },
  'heart':             { es: 'Corazón', desc: 'Órgano muscular que bombea la sangre a todo el cuerpo.' },
  'nerve':             { es: 'Nervio', desc: 'Haz de fibras que transmite impulsos del sistema nervioso.' },
  'nerves':            { es: 'Nervios', desc: 'Haces de fibras que transmiten impulsos nerviosos.' },
  'brain':             { es: 'Encéfalo', desc: 'Centro de control del sistema nervioso.' },
  'lymph':             { es: 'Vaso linfático', desc: 'Conducto del sistema linfático que drena la linfa.' },
}

export function traducirTejido(name) {
  if (!name) return { es: 'Estructura', desc: 'Estructura anatómica.' }
  const base = name.replace(/\.\d+$/, '').replace(/_/g, ' ').trim()
  const key = base.toLowerCase()
  if (key === 'none' || key === 'default' || key === '') {
    return { es: 'Estructura', desc: 'Estructura anatómica.' }
  }
  return TEJIDOS[key] || { es: base, desc: 'Estructura anatómica.' }
}
