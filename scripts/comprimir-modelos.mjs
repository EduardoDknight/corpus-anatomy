// Deja junto a cada .glb de dist/ sus copias .br y .gz; deploy/corpus.htaccess las sirve
// según lo que acepte el navegador. meshopt ordena los datos para que esto rinda: −30 a −40 %.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { promisify } from 'node:util'
import { brotliCompress, gzip, constants } from 'node:zlib'

const br = promisify(brotliCompress)
const gz = promisify(gzip)
const base = new URL('../dist/models/', import.meta.url)

await Promise.all(readdirSync(base, { recursive: true }).filter((f) => f.endsWith('.glb')).map(async (f) => {
  const url = new URL(f.replaceAll('\\', '/'), base)
  const datos = readFileSync(url)
  const [b, g] = await Promise.all([
    br(datos, { params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_SIZE_HINT]: datos.length } }),
    gz(datos, { level: 9 }),
  ])
  writeFileSync(new URL(url.href + '.br'), b)
  writeFileSync(new URL(url.href + '.gz'), g)
}))
