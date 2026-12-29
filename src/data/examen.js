// Reglas del examen, sin React ni store para poder probarlas (tests/examen.test.mjs).
//   básico      4 opciones al azar del mismo sistema
//   intermedio  4 opciones parecidas: vecinas y, de preferencia, del mismo tipo
//   avanzado    se da el nombre y hay que tocar la pieza en el modelo
export const NIVELES = ['basico', 'intermedio', 'avanzado']

// Puntos visibles mínimos (rejilla de 3 mm, ver scripts/geometria-examen.mjs) para pedir
// una pieza en avanzado: por debajo está tapada o es demasiado chica para tocarla.
const MIN_VISIBLE = 12
const CANDIDATAS = 8

const TIPOS =
  /\b(rib|vertebra|disc|phalanx|metacarpal|metatarsal|cartilage|ligament|muscle|arter(?:y|ies)|vein|nerve|plexus|gyrus|lobe|nucleus|leaflet|valve|bronchus|segment|tendon|fascia|bone)s?\b/gi

// "Posterior branch of renal artery" es rama, no arteria: cuenta lo que va antes de "of".
export function tipoDe(base) {
  const tipos = base.split(/ of /i)[0].match(TIPOS)
  return tipos ? tipos[tipos.length - 1].toLowerCase().replace(/ies$/, 'y') : null
}

export const esLocalizable = (pieza) => (pieza.visible || 0) >= MIN_VISIBLE

function barajar(lista, azar) {
  const a = [...lista]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// Menor = más parecida. Distancia en mm; otro tipo u otro lado la alejan.
function diferencia(a, b) {
  const mm = Math.hypot(...a.centro.map((x, i) => x - b.centro[i]))
  const otroTipo = a.tipo && a.tipo === b.tipo ? 1 : 3
  const otroLado = a.lado && b.lado && a.lado !== b.lado ? 3 : 1
  return (mm + 10) * otroTipo * otroLado
}

// Tres piezas distintas de la correcta y entre sí. La misma pieza del otro lado no
// cuenta como distinta: sería una pregunta de lateralidad, no de anatomía.
export function distractores(correcta, lista, nivel, azar = Math.random) {
  const vistas = new Set([correcta.canon])
  const unicas = (l) => l.filter((x) => !vistas.has(x.canon) && vistas.add(x.canon))
  if (nivel !== 'intermedio') return unicas(barajar(lista, azar)).slice(0, 3)
  const cercanas = [...lista].sort((a, b) => diferencia(correcta, a) - diferencia(correcta, b))
  return barajar(unicas(cercanas).slice(0, CANDIDATAS), azar).slice(0, 3)
}

export const opcionesDe = (correcta, lista, nivel, azar = Math.random) =>
  nivel === 'avanzado' ? [] : barajar([correcta, ...distractores(correcta, lista, nivel, azar)], azar)
