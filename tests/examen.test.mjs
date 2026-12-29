import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { build } from 'esbuild'
import { distractores, opcionesDe, esLocalizable, tipoDe } from '../src/data/examen.js'

// El store real, con el índice y la geometría reales, empaquetado como lo hace Vite.
const { outputFiles } = await build({
  entryPoints: ['src/store.js'], bundle: true, write: false, format: 'esm', platform: 'node', external: ['zustand'],
  define: { 'import.meta.env.BASE_URL': '"/"' },
})
const local = {}
globalThis.window = {
  innerWidth: 1200, matchMedia: () => ({ matches: false }),
  localStorage: { getItem: (k) => local[k] ?? null, setItem: (k, v) => { local[k] = String(v) } },
}
const zustand = import.meta.resolve('zustand')
const codigo = outputFiles[0].text.replace(/from "zustand"/g, `from "${zustand}"`)
const { useStore } = await import('data:text/javascript,' + encodeURIComponent(codigo))
const st = () => useStore.getState()
const SISTEMAS = ['esqueletico', 'muscular', 'cardiovascular', 'nervioso', 'visceras']
const geometria = JSON.parse(readFileSync('src/data/geometria.json'))

const pieza = (raw, canon, lado, centro, tipo = 'rib') => ({ raw, canon, lado, nombre: canon + lado, centro, tipo, visible: 50 })
const costillas = Array.from({ length: 12 }, (_, i) => ['l', 'r'].map((l) => pieza(`c${i + 1}${l}`, `Costilla ${i + 1}`, l, [l === 'l' ? 90 : -90, 1400 - i * 25, 0]))).flat()
const lejos = Array.from({ length: 20 }, (_, i) => pieza(`p${i}`, `Falange ${i}`, 'l', [100, 10 + i, 0], 'phalanx'))

test('Intermedio elige costillas vecinas, del mismo lado y sin repetir la correcta', () => {
  const correcta = costillas.find((c) => c.raw === 'c6l')
  for (let i = 0; i < 200; i++) {
    const d = distractores(correcta, [...lejos, ...costillas], 'intermedio')
    assert.equal(new Set([correcta, ...d].map((x) => x.canon)).size, 4)
    for (const x of d) assert.ok(x.tipo === 'rib' && x.lado === 'l', x.raw)
  }
})

test('Básico y avanzado conservan su forma: 4 opciones con la correcta, y ninguna', () => {
  const o = opcionesDe(costillas[0], costillas, 'basico')
  assert.equal(o.length, 4)
  assert.ok(o.includes(costillas[0]))
  assert.deepEqual(opcionesDe(costillas[0], costillas, 'avanzado'), [])
})

test('El tipo sale de lo que va antes de "of"', () => {
  assert.equal(tipoDe('Second rib'), 'rib')
  assert.equal(tipoDe('Common hepatic artery'), 'artery')
  assert.equal(tipoDe('Posterior branch of renal artery'), null)
})

test('Una pieza tapada o sin medir no se puede pedir en avanzado', () => {
  assert.equal(esLocalizable({ visible: 0 }), false)
  assert.equal(esLocalizable({}), false)
  assert.equal(esLocalizable({ visible: 40 }), true)
})

for (const sistema of SISTEMAS) {
  test(`Con datos reales de ${sistema}: preguntas posibles y respuestas bien calificadas`, () => {
    st().iniciarQuiz(sistema)
    for (const nivel of ['basico', 'intermedio', 'avanzado']) {
      st().cambiarNivelQuiz(nivel)
      let pares = 0
      for (let i = 0; i < 150; i++) {
        st().siguienteQuiz()
        const q = st().quiz
        assert.ok(!/sin nombre/i.test(q.correctoNombre), q.raw)
        assert.ok(q.equivalentes.includes(q.raw))
        if (nivel !== 'avanzado') {
          assert.equal(new Set(q.opciones.map((o) => o.nombre)).size, 4)
          assert.ok(q.opciones.some((o) => o.raw === q.raw))
          st().responderQuiz(q.raw)
          assert.equal(st().quiz.estado, 'acierto')
          continue
        }
        assert.ok(geometria[`${sistema}|${q.raw}`][3] >= 12, q.raw)
        assert.equal(st().enfoque, null, 'la cámara no debe delatar la respuesta')
        if (q.equivalentes.length > 1) pares++
        const otra = q.equivalentes.find((r) => r !== q.raw) || q.raw
        st().responderQuiz(i % 2 ? otra : 'pieza-ajena')
        assert.equal(st().quiz.estado, i % 2 ? 'acierto' : 'fallo')
        assert.equal(st().enfoque.raw, i % 2 ? otra : q.raw, 'al responder se muestra dónde estaba')
      }
      if (nivel === 'avanzado') assert.ok(pares > 0, 'la muestra no trajo piezas pares')
    }
  })
}

test('El progreso guardado sigue sirviendo: 5 aciertos seguidos dominan y un fallo reinicia', () => {
  st().iniciarQuiz('esqueletico')
  const { raw } = st().quiz
  const k = 'esqueletico|' + raw
  useStore.setState((s) => ({ progreso: { ...s.progreso, [k]: { caja: 4, aciertos: 4, fallos: 0 } } }))
  st().responderQuiz(st().quiz.nivel === 'avanzado' ? raw : st().quiz.raw)
  assert.equal(JSON.parse(local.corpus_progreso)[k].caja, 5)
  useStore.setState((s) => ({ quiz: { ...s.quiz, estado: null } }))
  st().responderQuiz(null)
  assert.equal(JSON.parse(local.corpus_progreso)[k].caja, 0)
})

test('El parietal y la arteria renal valen de los dos lados aunque el modelo nombre distinto el izquierdo', () => {
  const casos = { esqueletico: ['Parietal_boner', 'Left_parietal_bone'], cardiovascular: ['Renal_arteryr', 'Left_renal_artery001'] }
  for (const [sistema, [pedida, otroLado]] of Object.entries(casos)) {
    st().iniciarQuiz(sistema)
    st().cambiarNivelQuiz('avanzado')
    for (let i = 0; st().quiz.raw !== pedida && i < 20000; i++) st().siguienteQuiz()
    assert.equal(st().quiz.raw, pedida)
    assert.ok(st().quiz.equivalentes.includes(otroLado), otroLado)
  }
})

test('El reto de la bienvenida pide la escápula en avanzado', () => {
  st().salirQuiz()
  st().iniciarReto()
  assert.equal(st().quiz.nivel, 'avanzado')
  assert.equal(st().quiz.correctoNombre, 'Escápula (der.)')
  assert.ok(st().quiz.equivalentes.includes('Scapular040'), 'vale también la izquierda')
  assert.equal(st().mostrarAyuda, false)
})

test('En avanzado salen más las estructuras con ficha de estudio', () => {
  useStore.setState({ progreso: {} })
  st().iniciarQuiz('esqueletico')
  st().cambiarNivelQuiz('avanzado')
  let femur = 0
  for (let i = 0; i < 3000; i++) {
    st().siguienteQuiz()
    if (/^Femur/.test(st().quiz.raw)) femur++
  }
  assert.ok(femur >= 40, `el fémur salió ${femur} de 3000`)
})

test('Salir de un órgano devuelve las capas que había antes, aunque se cambie de órgano', () => {
  st().salirQuiz()
  const antes = { ...st().visibles }
  st().setOrgano('corazon')
  st().setOrgano('rinones')
  assert.notDeepEqual(st().visibles, antes)
  st().limpiarOrgano()
  assert.deepEqual(st().visibles, antes)
})

test('Elegir no responde; fallar estando seguro marca la estructura hasta acertarla con seguridad', () => {
  useStore.setState({ progreso: {} })
  st().salirQuiz()
  st().iniciarReto()
  const { raw, sistema } = st().quiz
  const guardado = () => st().progreso[`${sistema}|${raw}`]
  st().elegirQuiz('Femurr')
  st().elegirQuiz('Tibiar')
  assert.equal(st().quiz.estado, null)
  assert.equal(guardado(), undefined)
  st().responderQuiz('Tibiar', true)
  assert.equal(st().quiz.estado, 'fallo')
  assert.equal(guardado().enganosa, true)
  const repetir = (seguro) => {
    st().iniciarQuiz(sistema, 'avanzado', raw)
    st().responderQuiz(raw, seguro)
  }
  repetir(false)
  assert.equal(guardado().enganosa, true, 'acertar dudando no la quita')
  repetir(true)
  assert.equal(guardado().enganosa, false)
})

test('Una estructura fallada con seguridad vuelve a salir más seguido', () => {
  const veces = (enganosa) => {
    useStore.setState({ progreso: { 'esqueletico|Scapular029': { caja: 0, aciertos: 0, fallos: 1, enganosa } } })
    st().iniciarQuiz('esqueletico', 'avanzado')
    let n = 0
    for (let i = 0; i < 3000; i++) {
      st().siguienteQuiz()
      if (st().quiz.raw === 'Scapular029') n++
    }
    return n
  }
  const normal = veces(false)
  const marcada = veces(true)
  assert.ok(marcada > normal * 3, `marcada ${marcada}, normal ${normal}`)
})

test('Al terminar se ven los resultados sólo si se respondió algo, y de ahí se abre la ficha', () => {
  useStore.setState({ progreso: {} })
  st().salirQuiz()
  st().iniciarReto()
  st().terminarQuiz()
  assert.equal(st().quiz.activo, false, 'sin respuestas sale directo')
  st().iniciarReto()
  st().responderQuiz('Tibiar', true)
  st().terminarQuiz()
  assert.equal(st().quiz.resumen, true)
  assert.deepEqual(st().quiz.historial.map((h) => [h.raw, h.elegido, h.ok, h.seguro]), [['Scapular029', 'Tibiar', false, true]])
  st().repasarDeQuiz('esqueletico', 'Scapular029')
  assert.equal(st().quiz.activo, false)
  assert.equal(st().seleccion.estructuraRaw, 'Scapular029')
})

test('Examen, recorrido y órgano no quedan activos a la vez', () => {
  st().iniciarReto()
  st().responderQuiz('Tibiar', true)
  st().terminarQuiz()
  st().iniciarRecorrido('msup_huesos')
  assert.deepEqual([st().quiz.activo, st().recorrido.activo], [false, true])
  st().iniciarQuiz('esqueletico')
  assert.deepEqual([st().quiz.activo, st().recorrido.activo], [true, false])
  st().setOrgano('corazon')
  assert.deepEqual([st().quiz.activo, st().organo], [false, 'corazon'])
  st().limpiarOrgano()
})
