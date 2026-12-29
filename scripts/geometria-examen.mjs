// Genera src/data/geometria.json: por pieza, su centro (mm) y cuántos puntos de una
// rejilla de 3 mm la alcanzan mirando el sistema solo, desde el mejor de seis lados.
// El examen la usa para elegir distractores vecinos y no pedir piezas tapadas o diminutas.
// Correr al cambiar un modelo:  node scripts/geometria-examen.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { MeshBVH } from 'three-mesh-bvh'
import { nombreAnatomico } from '../src/utils/anat.js'

const raiz = new URL('../', import.meta.url)
const indice = JSON.parse(readFileSync(new URL('src/data/indice.json', raiz)))
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const PASO = 0.003
const salida = {}

for (const sistema of [...new Set(indice.map((i) => i.s))]) {
  const b = readFileSync(new URL(`public/models/${sistema}.glb`, raiz))
  const { scene } = await loader.parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '')
  scene.updateMatrixWorld(true)

  const posiciones = []
  const dueno = [] // por triángulo, la pieza a la que pertenece
  const cajas = {}
  scene.traverse((o) => {
    if (!o.isMesh || /muscular (origin|ending)/i.test(o.material.name)) return // esas huellas no reciben clic
    const raw = nombreAnatomico(o)
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry
    const v = new THREE.Vector3()
    cajas[raw] ??= new THREE.Box3()
    for (let i = 0; i < g.attributes.position.count; i++) {
      v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(o.matrixWorld)
      posiciones.push(v.x, v.y, v.z)
      cajas[raw].expandByPoint(v)
      if (i % 3 === 0) dueno.push(raw)
    }
  })
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(posiciones, 3))
  const bvh = new MeshBVH(geo, { indirect: true })
  const caja = new THREE.Box3().setFromBufferAttribute(geo.attributes.position)

  const mejor = {}
  for (const eje of [0, 1, 2]) {
    const [u, w] = [0, 1, 2].filter((k) => k !== eje)
    for (const signo of [1, -1]) {
      const cuenta = {}
      const dir = new THREE.Vector3().setComponent(eje, -signo)
      const desde = signo > 0 ? caja.max.getComponent(eje) + 1 : caja.min.getComponent(eje) - 1
      for (let a = caja.min.getComponent(u); a <= caja.max.getComponent(u); a += PASO) {
        for (let c = caja.min.getComponent(w); c <= caja.max.getComponent(w); c += PASO) {
          const origen = new THREE.Vector3().setComponent(eje, desde).setComponent(u, a).setComponent(w, c)
          const hit = bvh.raycastFirst(new THREE.Ray(origen, dir), THREE.DoubleSide)
          if (hit) cuenta[dueno[hit.faceIndex]] = (cuenta[dueno[hit.faceIndex]] || 0) + 1
        }
      }
      for (const raw in cuenta) mejor[raw] = Math.max(mejor[raw] || 0, cuenta[raw])
    }
  }
  for (const { n } of indice.filter((i) => i.s === sistema)) {
    if (!cajas[n]) continue
    const c = cajas[n].getCenter(new THREE.Vector3())
    salida[`${sistema}|${n}`] = [c.x, c.y, c.z].map((x) => Math.round(x * 1000)).concat(mejor[n] || 0)
  }
  const mias = Object.keys(salida).filter((k) => k.startsWith(sistema + '|'))
  console.log(sistema, 'piezas', mias.length, 'localizables', mias.filter((k) => salida[k][3] >= 12).length, caja.getSize(new THREE.Vector3()).toArray().map((x) => x.toFixed(2)).join('×'))
}
writeFileSync(new URL('src/data/geometria.json', raiz), JSON.stringify(salida) + '\n')
