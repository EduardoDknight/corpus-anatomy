import * as THREE from 'three'
import { CAPAS_DENTALES, capaDeMalla } from '../data/dental.js'
import { parteModelo } from '../data/partesModelos.js'

// Conserva el nombre original incluso si GLTFLoader agrega sufijos únicos
// (p. ej. VH_F_cervix_1) o elimina puntos de los sufijos Open3D .r/.l.
export function clonarModeloNombrado(modelo) {
  const originales = []
  modelo.scene.traverse((o) => originales.push(o))
  const c = modelo.scene.clone(true)
  let i = 0
  c.traverse((o) => {
    const original = originales[i++]
    if (!o.isMesh) return
    const indice = modelo.parser.associations.get(original)?.meshes
    o.userData.nombreModelo = original.userData.name || modelo.parser.json.meshes[indice]?.name || original.name
  })
  return c
}

// Refleja en el plano sagital del modelo, conservando texturas y pares existentes.
export function completarCraneo(c) {
  c.updateWorldMatrix(true, true)
  const mallas = []
  c.traverse((o) => { if (o.isMesh) mallas.push(o) })
  const nombres = new Set(mallas.map((o) => o.userData.nombreModelo))
  const reflejo = new THREE.Matrix4().makeScale(-1, 1, 1)
  const inversa = c.matrixWorld.clone().invert()
  for (const o of mallas) {
    const raw = o.userData.nombreModelo
    if (!raw?.endsWith('.r')) continue
    const izquierdo = raw.replace(/\.r$/, '.l')
    if (nombres.has(izquierdo)) continue
    const clon = o.clone(true)
    const matriz = inversa.clone().multiply(o.matrixWorld)
    matriz.premultiply(reflejo).decompose(clon.position, clon.quaternion, clon.scale)
    clon.name = izquierdo
    clon.userData.nombreModelo = izquierdo
    c.add(clon)
    nombres.add(izquierdo)
  }
}

export function ajusteModelo(c, escalaObjetivo) {
  const box = new THREE.Box3().setFromObject(c)
  return { center: box.getCenter(new THREE.Vector3()), escala: escalaObjetivo / Math.max(...box.getSize(new THREE.Vector3()).toArray()) }
}

export function cajaParteModelo(c, raw) {
  c.updateWorldMatrix(true, true)
  const box = new THREE.Box3()
  c.traverse((o) => {
    if (o.isMesh && parteModelo(o.userData.nombreModelo || '') === parteModelo(raw)) box.expandByObject(o)
  })
  return box
}

export function prepararDiente(scene, fdi, avisar = console.warn) {
  const c = scene.clone(true)
  const desconocidas = []
  c.traverse((o) => {
    if (!o.isMesh) return
    // El caché de useGLTF es compartido: normales y materiales pertenecen al clon.
    o.geometry = o.geometry.clone()
    if (!o.geometry.getAttribute('normal')) o.geometry.computeVertexNormals()
    const capa = capaDeMalla(o.name)
    o.userData.capaDental = capa
    o.userData.posDental = o.position.clone()
    o.userData.fdi = fdi
    const estilo = CAPAS_DENTALES[capa]
    o.visible = !!estilo
    o.material = estilo
      ? new THREE.MeshPhysicalMaterial({ color: estilo.color, roughness: estilo.roughness, clearcoat: estilo.clearcoat || 0, side: THREE.DoubleSide })
      : new THREE.MeshPhysicalMaterial()
    if (!estilo) { desconocidas.push(o.name); o.raycast = () => null }
  })
  if (desconocidas.length) avisar(`Dental ${fdi}: ${desconocidas.length} mallas sin capa`, desconocidas)
  return c
}

export function aplicarCorteDental(dientes, activo, fdi, plano) {
  dientes.forEach((c) => c.traverse((o) => {
    if (o.isMesh) o.material.clippingPlanes = activo && (!fdi || o.userData.fdi === fdi) ? [plano] : null
  }))
}
