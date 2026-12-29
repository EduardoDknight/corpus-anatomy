// Genera public/models/<sistema>-2.glb: reduce sólo las mallas con triángulos de sobra
// (un hueso traía 589 mil, más de la mitad del esqueleto) y deja igual las demás.
// Los .glb originales no se tocan.   node scripts/aligerar-modelos.mjs [carpeta de salida]
import { NodeIO } from '@gltf-transform/core'
import { EXTMeshoptCompression, ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { simplifyPrimitive, prune, reorder } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'

const MAXIMO = 24000 // triángulos por malla a partir de los que se reduce
const ERROR = 0.0004 // desviación máxima, como fracción del tamaño de la malla

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready])
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder })
const salida = process.argv[2] || 'public/models'

for (const sistema of ['esqueletico', 'cardiovascular']) {
  const doc = await io.read(`public/models/${sistema}.glb`)
  for (const malla of doc.getRoot().listMeshes()) {
    for (const p of malla.listPrimitives()) {
      const antes = p.getIndices().getCount() / 3
      if (antes <= MAXIMO) continue
      simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: MAXIMO / antes, error: ERROR })
      console.log(sistema, malla.getName(), p.getMaterial()?.getName(), antes, '→', p.getIndices().getCount() / 3)
    }
  }
  await doc.transform(prune(), reorder({ encoder: MeshoptEncoder, target: 'size' }))
  doc.createExtension(EXTMeshoptCompression).setRequired(true)
    .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE })
  await io.write(`${salida}/${sistema}-2.glb`, doc)
}
