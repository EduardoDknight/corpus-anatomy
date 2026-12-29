// Añade un 1 al final de cada pieza de geometria.json que tiene ficha de estudio propia, para
// que el examen la pida más. Así el examen no carga las fichas al abrir la página.
// Correr después de geometria-examen.mjs o al agregar fichas:  node scripts/marcar-fichas.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { build } from 'esbuild'

const { outputFiles } = await build({
  stdin: { contents: "export * from './src/data/fichas.js'; export { traducirEstructura } from './src/data/estructuras.js'", resolveDir: '.' },
  bundle: true, write: false, format: 'esm', platform: 'node',
})
const { fichaDe, traducirEstructura } = await import('data:text/javascript,' + encodeURIComponent(outputFiles[0].text))
const archivo = 'src/data/geometria.json'
const geo = JSON.parse(readFileSync(archivo))
let n = 0
for (const k in geo) {
  const { key } = traducirEstructura(k.split('|')[1])
  const propia = fichaDe(key) && !/ of /.test(key) // "rama de la arteria renal" hereda la ficha, no es suya
  geo[k] = geo[k].slice(0, 4).concat(propia ? 1 : [])
  if (propia) n++
}
writeFileSync(archivo, JSON.stringify(geo) + '\n')
console.log('con ficha propia:', n, 'de', Object.keys(geo).length)
