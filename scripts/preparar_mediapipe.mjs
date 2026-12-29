// Deja en public/mediapipe/ lo que necesita el Modo Espejo, para servirlo desde
// nuestro hosting y no desde CDN de terceros:
//   - wasm/  : runtime de @mediapipe/tasks-vision (copiado de node_modules)
//   - face_landmarker.task : modelo oficial de Google (Apache 2.0), se baja una vez
// Corre solo antes de `dev` y `build`. Ambos quedan fuera de git (.gitignore).
import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const DEST = 'public/mediapipe'
const WASM_SRC = 'node_modules/@mediapipe/tasks-vision/wasm'
const MODELO = 'face_landmarker.task'
const MODELO_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'

mkdirSync(join(DEST, 'wasm'), { recursive: true })
for (const f of readdirSync(WASM_SRC)) copyFileSync(join(WASM_SRC, f), join(DEST, 'wasm', f))

const destModelo = join(DEST, MODELO)
if (!existsSync(destModelo)) {
  const r = await fetch(MODELO_URL)
  if (!r.ok) throw new Error(`No pude bajar ${MODELO_URL}: HTTP ${r.status}`)
  writeFileSync(destModelo, Buffer.from(await r.arrayBuffer()))
  console.log(`mediapipe: ${MODELO} descargado`)
}
console.log('mediapipe: listo en', DEST)
