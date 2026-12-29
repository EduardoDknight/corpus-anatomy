// Descarga los modelos 3D del sitio publicado; no se guardan en el repositorio por su peso.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

const SITIO = 'https://atelierhq.com.mx/corpus/'
const dientes = [1, 2, 3, 4].flatMap((c) => [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `dientes/tooth-${c}${n}`))
const nombres = [
  'esqueletico-2', 'cardiovascular-2', 'muscular', 'nervioso', 'visceras',
  'corazon_pro', 'rinon_pro', 'pulmones_pro', 'craneo_open3d', ...dientes,
  ...['uterus-female', 'ovary-female-left', 'ovary-female-right', 'fallopian-tube-female-left',
    'fallopian-tube-female-right', 'pelvis-female'].map((n) => `hra/${n}`),
]

for (const nombre of nombres) {
  const ruta = `models/${nombre}.glb`
  const destino = `public/${ruta}`
  if (existsSync(destino)) continue
  const r = await fetch(SITIO + ruta, { headers: { 'User-Agent': 'Mozilla/5.0' } })
  if (!r.ok) throw new Error(`${ruta}: ${r.status}`)
  mkdirSync(dirname(destino), { recursive: true })
  writeFileSync(destino, Buffer.from(await r.arrayBuffer()))
  console.log(ruta)
}
