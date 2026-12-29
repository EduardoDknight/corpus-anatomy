import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { nombreAnatomico } from '../src/utils/anat.js'
import { PARTES_MODELOS, parteModelo, partesAgrupadas } from '../src/data/partesModelos.js'
import { nombreModelo, tieneNombreModelo } from '../src/data/nombresModelos.js'
import { PERMANENT_FDI, capaDeMalla, desplazamientoDental } from '../src/data/dental.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import * as THREE from 'three'
import { clonarModeloNombrado, completarCraneo, prepararDiente, aplicarCorteDental, cajaParteModelo, ajusteModelo } from '../src/utils/modelos.js'

test('Dientes desactiva el raycast del cuerpo y salir restaura las mallas permitidas', () => {
  // Ejecuta el efecto real sin montar React ni necesitar navegador/WebGL.
  const fuente = readFileSync(new URL('../src/components/CuerpoGLTF.jsx', import.meta.url), 'utf8')
  const efecto = fuente.match(/useEffect\(\(\) => \{\s*(const reg = region[\s\S]*?)\n  \}, \[cloned, aisladoEstructura/)
  assert.ok(efecto, 'efecto de visibilidad del cuerpo')
  const cuerpo = new THREE.Group()
  for (const bloqueado of [false, true]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial())
    m.name = 'Sacro'
    m.userData.bloqueado = bloqueado
    cuerpo.add(m)
  }
  cuerpo.updateMatrixWorld(true)
  const rayo = new THREE.Raycaster(new THREE.Vector3(0, 0, 2), new THREE.Vector3(0, 0, -1))
  const contexto = {
    THREE, cloned: cuerpo, nombreAnatomico, _SIN_RAYCAST: () => null, raycastVisible: THREE.Mesh.prototype.raycast,
    region: null, cuerpoSize: null, aisladoEstructura: null, subVisibles: {},
    system: { id: 'esqueletico' }, multiActivo: false, multiAislado: false, multiSel: [],
    organo: 'dientes', organoDe: () => ({ sistemas: [] }), invalidate: () => {},
  }
  for (const multi of [false, true]) {
    contexto.multiActivo = contexto.multiAislado = multi
    contexto.multiSel = [{ raw: 'Sacro' }]
    runInNewContext(`{ ${efecto[1]} }`, contexto)
    assert.equal(rayo.intersectObject(cuerpo, true).length, 0, 'el fondo dental no selecciona Sacro')
    assert.ok(cuerpo.children.every(m => !m.visible))
  }
  contexto.organo = null
  contexto.multiActivo = contexto.multiAislado = false
  runInNewContext(`{ ${efecto[1]} }`, contexto)
  assert.ok(cuerpo.children.every(m => m.visible))
  assert.equal(cuerpo.children[0].raycast, THREE.Mesh.prototype.raycast)
  assert.ok(rayo.intersectObject(cuerpo, true).length > 0)
  assert.equal(rayo.intersectObject(cuerpo.children[1]).length, 0, 'las mallas bloqueadas siguen sin seleccionar')
})

test('Todos los nodos HRA y Open3D tienen traducción en los cuatro idiomas', () => {
  assert.equal(PARTES_MODELOS.reproductor_femenino.length, 35)
  assert.equal(PARTES_MODELOS.craneo.length, 29)
  for (const raw of Object.values(PARTES_MODELOS).flat()) {
    assert.ok(tieneNombreModelo(raw), raw)
    for (const idioma of ['es', 'en', 'fr', 'de']) {
      const nombre = nombreModelo(raw, idioma)
      assert.ok(nombre.length > 0)
      assert.ok(tieneNombreModelo(raw, idioma), `${raw}: ${idioma}`)
    }
  }
  assert.equal(nombreModelo('VH_F_body_of_uterus'), 'Cuerpo del útero')
  assert.equal(nombreModelo('VH_F_left_ovary'), 'Ovario (izq.)')
  assert.equal(nombreModelo('Parietal bone.l'), 'Hueso parietal (izq.)')
  assert.equal(nombreModelo('Upper_medial_incisor.r'), 'Incisivo central — superior (der.)')
})

test('La explosión distingue dentina coronal/radicular y ambas arcadas', () => {
  assert.deepEqual(desplazamientoDental('dentin-radicular-11', 11).map((n) => n || 0), [0, 0, 0])
  assert.deepEqual(desplazamientoDental('enamel-11', 11), [0, -1.05, 0])
  assert.deepEqual(desplazamientoDental('enamel-41', 41), [0, 1.05, 0])
  assert.deepEqual(desplazamientoDental('dentin-coronal-11', 11), [0, -0.38, 0])
})

test('La selección conserva el nombre Open3D con lateralidad y las texturas compartidas', () => {
  const scene = new THREE.Group()
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial())
  mesh.name = 'Parietal_boner'
  mesh.userData.name = 'Parietal bone.r'
  scene.add(mesh)
  const modelo = { scene, parser: { associations: new Map([[mesh, { meshes: 0 }]]), json: { meshes: [{ name: 'mesh.071' }] } } }
  const clon = clonarModeloNombrado(modelo)
  assert.notEqual(clon.children[0], mesh)
  assert.equal(clon.children[0].geometry, mesh.geometry)
  assert.equal(clon.children[0].material, mesh.material)
  assert.equal(clon.children[0].userData.nombreModelo, 'Parietal bone.r')
  assert.equal(nombreModelo(clon.children[0].userData.nombreModelo), 'Hueso parietal (der.)')
})

const hra = ['uterus-female', 'ovary-female-left', 'ovary-female-right', 'fallopian-tube-female-left', 'fallopian-tube-female-right', 'pelvis-female'].map((n) => `hra/${n}.glb`)
const archivos = [...hra, ...PERMANENT_FDI.map((fdi) => `dientes/tooth-${fdi}.glb`)]
test('Los GLB locales decodifican con meshopt y conservan nodos y capas', { skip: !archivos.every((a) => existsSync(`public/models/${a}`)) }, async () => {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const grupo = new THREE.Group()
  const nombres = []
  for (const archivo of archivos) {
    const b = readFileSync(`public/models/${archivo}`)
    const modelo = await loader.parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '')
    const clon = clonarModeloNombrado(modelo)
    clon.traverse((o) => {
      if (!o.isMesh) return
      if (archivo.startsWith('hra/')) { nombres.push(o.userData.nombreModelo); assert.ok(tieneNombreModelo(o.userData.nombreModelo), o.userData.nombreModelo) }
      else assert.ok(capaDeMalla(o.name), `${archivo}: ${o.name}`)
    })
    const box = new THREE.Box3().setFromObject(modelo.scene)
    assert.equal(box.isEmpty(), false, archivo)
    assert.ok(box.getSize(new THREE.Vector3()).length() > 0)
    if (archivo.startsWith('hra/')) grupo.add(modelo.scene)
  }
  assert.deepEqual(nombres.sort(), [...PARTES_MODELOS.reproductor_femenino].sort())
  const box = new THREE.Box3().setFromObject(grupo)
  const size = box.getSize(new THREE.Vector3())
  assert.ok(Math.max(size.x, size.y, size.z) < 1, 'HRA en metros, caja conjunta menor de un metro')
})


test('El diccionario rechaza claves ausentes aunque el fallback tenga sufijos', () => {
  for (const idioma of ['es', 'en', 'fr', 'de']) assert.equal(tieneNombreModelo('VH_F_missing_compact_bone_L', idioma), false)
})

test('Pulpa y conductos se separan hacia distal según el cuadrante del paciente', () => {
  for (const fdi of PERMANENT_FDI) {
    const derecha = [1, 4].includes(Math.floor(fdi / 10))
    for (const tipo of ['pulp-chamber', 'canal-single']) {
      const [x, y] = desplazamientoDental(`${tipo}-${fdi}`, fdi)
      assert.equal(Math.sign(x), derecha ? -1 : 1, `${tipo}-${fdi}: distal`)
      assert.equal(Math.sign(y), fdi < 30 ? -1 : 1, `${tipo}-${fdi}: corona`)
    }
  }
})

test('La pelvis agrupa compacto/esponjoso por hueso y lado, incluido el enfoque', () => {
  const partes = partesAgrupadas('reproductor_femenino')
  assert.equal(partes.length, 29)
  const grupo = new THREE.Group()
  for (const raw of ['VH_F_pubis_compact_bone_L', 'VH_F_pubis_spongy_bone_L', 'VH_F_pubis_compact_bone_R']) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial())
    m.userData.nombreModelo = raw
    m.position.x = raw.endsWith('_L') ? 2 : -2
    grupo.add(m)
  }
  assert.equal(parteModelo('VH_F_pubis_spongy_bone_L'), 'VH_F_pubis_L')
  assert.equal(partes.filter(p => p.raw === 'VH_F_pubis_L').length, 1)
  assert.deepEqual(cajaParteModelo(grupo, 'VH_F_pubis_L').getCenter(new THREE.Vector3()).toArray(), [2, 0, 0])
})

test('El cráneo completa sólo los pares faltantes y queda centrado a escala de órgano', () => {
  const scene = new THREE.Group()
  for (const [raw, x] of [['Maxilla bone.r', -0.03], ['Parietal bone.r', -0.04], ['Parietal bone.l', 0.04]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.2, 0.19), new THREE.MeshStandardMaterial())
    m.userData.nombreModelo = raw
    m.position.set(x, 1.6, 0)
    scene.add(m)
  }
  completarCraneo(scene)
  completarCraneo(scene)
  assert.equal(scene.children.length, 4)
  const izquierda = scene.children.find(o => o.userData.nombreModelo === 'Maxilla bone.l')
  assert.equal(new THREE.Box3().setFromObject(izquierda).getCenter(new THREE.Vector3()).x, 0.03)
  const { center, escala } = ajusteModelo(scene, 0.32)
  const exterior = new THREE.Group()
  exterior.scale.setScalar(escala)
  const interior = new THREE.Group()
  interior.position.copy(center).negate()
  exterior.add(interior); interior.add(scene)
  const box = new THREE.Box3().setFromObject(exterior)
  assert.ok(box.getCenter(new THREE.Vector3()).length() < 1e-6)
  assert.ok(Math.abs(Math.max(...box.getSize(new THREE.Vector3()).toArray()) - 0.32) < 1e-6)
})

test('Las normales se calculan en una geometría propia y las capas desconocidas se avisan y ocultan', () => {
  const scene = new THREE.Group()
  for (const name of ['enamel-11', 'unknown-11']) {
    const geo = new THREE.BoxGeometry(); geo.deleteAttribute('normal')
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial()); m.name = name; scene.add(m)
  }
  const avisos = []
  const clon = prepararDiente(scene, 11, (...args) => avisos.push(args))
  assert.equal(avisos.length, 1)
  assert.match(avisos[0][0], /1.*sin capa/)
  assert.equal(clon.children[1].visible, false)
  assert.equal(clon.children[1].userData.capaDental, null)
  assert.notEqual(clon.children[0].geometry, scene.children[0].geometry)
  assert.equal(scene.children[0].geometry.getAttribute('normal'), undefined)
  assert.ok(clon.children[0].geometry.getAttribute('normal'))
})

test('El corte seleccionado afecta sólo a ese diente y sin selección afecta la arcada', () => {
  const dientes = [11, 21].map(fdi => {
    const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial())
    m.userData.fdi = fdi; g.add(m); return g
  })
  const plano = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)
  aplicarCorteDental(dientes, true, 11, plano)
  assert.deepEqual(dientes[0].children[0].material.clippingPlanes, [plano])
  assert.equal(dientes[1].children[0].material.clippingPlanes, null)
  aplicarCorteDental(dientes, true, null, plano)
  assert.ok(dientes.every(d => d.children[0].material.clippingPlanes[0] === plano))
  aplicarCorteDental(dientes, false, null, plano)
  assert.ok(dientes.every(d => d.children[0].material.clippingPlanes === null))
})

test('La arcada real tiene normales finitas y tamaño anatómico en metros', async () => {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const arcada = new THREE.Group()
  arcada.scale.setScalar(0.01)
  for (const fdi of PERMANENT_FDI) {
    const b = readFileSync(`public/models/dientes/tooth-${fdi}.glb`)
    const modelo = await loader.parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '')
    const c = prepararDiente(modelo.scene, fdi)
    c.traverse(o => {
      if (!o.isMesh) return
      const normal = o.geometry.getAttribute('normal')
      for (let i = 0; i < normal.count; i++) {
        assert.ok(Number.isFinite(normal.getX(i)) && Number.isFinite(normal.getY(i)) && Number.isFinite(normal.getZ(i)), `${fdi}: ${o.name}`)
      }
    })
    arcada.add(c)
  }
  const size = new THREE.Box3().setFromObject(arcada).getSize(new THREE.Vector3())
  assert.ok(size.x > 0.04 && size.x < 0.12, `ancho de arcada: ${size.x} m`)
  assert.ok(size.z > 0.03 && size.z < 0.12, `profundidad de arcada: ${size.z} m`)
})

test('El GLB real del cráneo conserva 29 piezas y completa 21 izquierdas, todas traducidas', async () => {
  // Node no decodifica JPEG: se omite sólo la imagen, conservando geometría y nodos reales.
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  loader.register(() => ({ name: 'TEXTURAS_TEST_LOCAL', loadTexture: () => Promise.resolve(new THREE.Texture()) }))
  const b = readFileSync('public/models/craneo_open3d.glb')
  const modelo = await loader.parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '')
  const c = clonarModeloNombrado(modelo)
  const originales = []
  c.traverse(o => { if (o.isMesh) originales.push(o.userData.nombreModelo) })
  assert.deepEqual(originales.sort(), [...PARTES_MODELOS.craneo].sort())
  completarCraneo(c)
  const nombres = []
  c.traverse(o => { if (o.isMesh) nombres.push(o.userData.nombreModelo) })
  assert.equal(nombres.length, 50)
  assert.equal(new Set(nombres).size, 50)
  for (const raw of nombres) for (const idioma of ['es', 'en', 'fr', 'de']) assert.ok(tieneNombreModelo(raw, idioma), `${raw}: ${idioma}`)
  assert.deepEqual(nombres.sort(), partesAgrupadas('craneo').map(p => p.raw).sort())
  const { center, escala } = ajusteModelo(c, 0.32)
  assert.ok(center.y > 1.5 && center.y < 1.7)
  assert.ok(escala > 1 && escala < 2)
})

test('El preload del esqueleto pide la misma versión que el visor', () => {
  const lee = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')
  const ver = lee('../src/components/CuerpoGLTF.jsx').match(/MODELOS_VER = '([^']+)'/)[1]
  assert.ok(lee('../index.html').includes(`models/esqueletico-2.glb?v=${ver}"`), 'si difieren, el modelo se descarga dos veces')
})
