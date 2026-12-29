// Modo Espejo — corte 1: cráneo y músculos de la cara sobre la cámara del alumno.
//
// Va con three.js directo (no R3F) porque necesita controlar en cada frame la matriz
// de la cabeza y la proyección, y abrir/cerrar la cámara sin tocar la escena principal.
//
// Cómo se coloca el modelo:
//   1. MediaPipe Face Landmarker da la pose de la cabeza (matriz 4x4, en cm) y 478 puntos.
//   2. El modelo (Z-Anatomy, metros) se lleva a ese marco: escala x100, origen en el
//      nasion y la cara mirando a +Z. Eso se fija una sola vez al cargar.
//   3. En cada frame se aplica la pose y se corrige en 2D (escala + traslación) para
//      que ojos, nasion y mentón caigan donde la cámara los ve.
// Todo se calcula en la imagen SIN espejar; video y lienzo se espejan sólo con CSS,
// así la lateralidad .l/.r sigue pegada a su geometría.
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { FilesetResolver, FaceLandmarker } from '@mediapipe/tasks-vision'
import indice from '../data/indice.json'
import { useStore } from '../store'
import { urlModelo } from './CuerpoGLTF'
import { nombreAnatomico } from '../utils/anat'

const MP_BASE = import.meta.env.BASE_URL + 'mediapipe/'

const RE_MUSCULO =
  /frontalis|corrugator|procerus|orbicularis|levator palpebrae|nasalis|levator labii|zygomaticus|risorius|anguli oris|depressor labii|mentalis|masseter|temporalis/i
const RE_HUESO =
  /frontal bone|parietal|occipital bone|temporal bone|sphenoid|zygomatic bone|maxilla|mandible|nasal bone|lacrimal|ethmoid|vomer|palatine|inferior nasal concha/i
const nombresDe = (sistema, re) =>
  new Set(indice.filter((x) => x.s === sistema && re.test(x.r)).map((x) => x.n))
const CAPAS = [
  { id: 'muscular', nombres: nombresDe('muscular', RE_MUSCULO), opacidad: 0.8 },
  { id: 'esqueletico', nombres: nombresDe('esqueletico', RE_HUESO), opacidad: 0.55 },
]

// Puntos de anclaje: estructura(s) del modelo ↔ landmarks de MediaPipe (lado del SUJETO).
const ANCLAS = [
  { nodos: ['Orbital_part_of_orbicularis_oculir'], lms: [33, 133] }, // ojo derecho
  { nodos: ['Orbital_part_of_orbicularis_oculil'], lms: [263, 362] }, // ojo izquierdo
  { nodos: ['Procerusr', 'Procerusl'], lms: [168] }, // nasion
  { nodos: ['Mentalis_muscler', 'Mentalis_musclel'], lms: [152] }, // mentón
]
const FRENTE = ['Procerusr', 'Procerusl']
const ATRAS = ['Temporalis_muscler', 'Temporalis_musclel']

const TXT = {
  es: { titulo: 'Modo espejo', salir: 'Salir', musc: 'Músculos', hueso: 'Cráneo', cargando: 'Preparando cámara y modelos…', sinCara: 'No veo tu cara: mírate de frente y con luz.', ok: 'Toca un músculo o hueso para ver su ficha.', sinCamara: 'No hay permiso de cámara. Actívalo en el navegador y vuelve a entrar.', error: 'No se pudo iniciar el modo espejo:', aviso: 'Es un atlas genérico sobre tu imagen, no tu anatomía real. El video no sale de este dispositivo.' },
  en: { titulo: 'Mirror mode', salir: 'Exit', musc: 'Muscles', hueso: 'Skull', cargando: 'Preparing camera and models…', sinCara: 'No face found: face the camera with good light.', ok: 'Tap a muscle or bone to see its card.', sinCamara: 'Camera permission denied. Allow it in the browser and try again.', error: 'Mirror mode could not start:', aviso: 'A generic atlas drawn over you, not your real anatomy. Video never leaves this device.' },
  fr: { titulo: 'Mode miroir', salir: 'Quitter', musc: 'Muscles', hueso: 'Crâne', cargando: 'Préparation de la caméra et des modèles…', sinCara: 'Visage introuvable : placez-vous face à la caméra, bien éclairé.', ok: 'Touchez un muscle ou un os pour voir sa fiche.', sinCamara: 'Accès à la caméra refusé. Autorisez-le dans le navigateur.', error: 'Impossible de lancer le mode miroir :', aviso: 'Atlas générique superposé à votre image, pas votre anatomie réelle. La vidéo ne quitte pas cet appareil.' },
  de: { titulo: 'Spiegelmodus', salir: 'Beenden', musc: 'Muskeln', hueso: 'Schädel', cargando: 'Kamera und Modelle werden vorbereitet…', sinCara: 'Kein Gesicht erkannt: frontal und mit Licht in die Kamera schauen.', ok: 'Tippe auf einen Muskel oder Knochen für seine Karte.', sinCamara: 'Kamerazugriff verweigert. Im Browser erlauben und erneut öffnen.', error: 'Spiegelmodus konnte nicht starten:', aviso: 'Ein generischer Atlas über deinem Bild, nicht deine echte Anatomie. Das Video verlässt dieses Gerät nicht.' },
}

function cargarGLB(archivo) {
  const loader = new GLTFLoader()
  loader.setMeshoptDecoder(MeshoptDecoder)
  return loader.loadAsync(urlModelo(archivo))
}

// Copia al grupo, con su transform de mundo, sólo los nodos cuyo nombre está en `nombres`.
function extraer(scene, nombres, opacidad, sistema) {
  scene.updateMatrixWorld(true)
  const grupo = new THREE.Group()
  const tomados = new Set()
  scene.traverse((o) => {
    if (!nombres.has(o.name)) return
    for (let p = o.parent; p; p = p.parent) if (tomados.has(p)) return
    tomados.add(o)
    const c = o.clone(true)
    o.matrixWorld.decompose(c.position, c.quaternion, c.scale)
    c.traverse((m) => {
      if (!m.isMesh) return
      m.material = m.material.clone()
      Object.assign(m.material, { transparent: true, opacity: opacidad, side: THREE.DoubleSide, depthWrite: opacidad > 0.7 })
      m.userData.sistema = sistema
      m.userData.emisivo = m.material.emissive ? m.material.emissive.clone() : null
    })
    grupo.add(c)
  })
  return grupo
}

function centroDe(raiz, nombres) {
  const caja = new THREE.Box3()
  for (const n of nombres) {
    const o = raiz.getObjectByName(n)
    if (o) caja.expandByObject(o)
  }
  return caja.isEmpty() ? null : caja.getCenter(new THREE.Vector3())
}

function liberar(obj) {
  obj.traverse((m) => {
    if (!m.isMesh) return
    m.geometry?.dispose()
    m.material?.dispose()
  })
}

export default function ModoEspejo() {
  const idioma = useStore((s) => s.idioma)
  const cerrarEspejo = useStore((s) => s.cerrarEspejo)
  const seleccion = useStore((s) => s.seleccion)
  const seleccionarEstructura = useStore((s) => s.seleccionarEstructura)
  const t = TXT[idioma] || TXT.es

  const marcoRef = useRef(null)
  const videoRef = useRef(null)
  const lienzoRef = useRef(null)
  const motorRef = useRef(null) // { cam, cabeza, capas } para clic/visibilidad
  const [estado, setEstado] = useState('cargando')
  const [detalle, setDetalle] = useState('')
  const [aspecto, setAspecto] = useState(4 / 3)
  const [visibles, setVisibles] = useState({ muscular: true, esqueletico: true })

  useEffect(() => {
    let vivo = true
    let rafId = 0
    let stream = null
    let landmarker = null
    let renderer = null
    let escena = null

    const iniciar = async () => {
      // 1) Cámara
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        })
      } catch (e) {
        if (vivo) setEstado(e && e.name === 'NotAllowedError' ? 'sinCamara' : 'error')
        if (vivo) setDetalle(e?.message || '')
        return
      }
      if (!vivo) {
        // La limpieza ya corrió con stream vacío: apagar aquí o la cámara queda encendida.
        stream.getTracks().forEach((tr) => tr.stop())
        return
      }
      const video = videoRef.current
      video.srcObject = stream
      await video.play()
      setAspecto(video.videoWidth / video.videoHeight || 4 / 3)

      // 2) Detector y modelos en paralelo
      const fileset = await FilesetResolver.forVisionTasks(MP_BASE + 'wasm')
      const crear = (delegate) =>
        FaceLandmarker.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: MP_BASE + 'face_landmarker.task', delegate },
          runningMode: 'VIDEO',
          numFaces: 1,
          outputFacialTransformationMatrixes: true,
        })
      const [lm, ...glbs] = await Promise.all([
        crear('GPU').catch(() => crear('CPU')),
        ...CAPAS.map((c) => cargarGLB(`${c.id === 'muscular' ? 'muscular' : 'esqueletico-2'}.glb`)),
      ])
      if (!vivo) {
        lm.close()
        glbs.forEach((g) => liberar(g.scene))
        return
      }
      landmarker = lm

      // 3) Escena
      escena = new THREE.Scene()
      escena.add(new THREE.AmbientLight(0xffffff, 1.1))
      const luz = new THREE.DirectionalLight(0xffffff, 1.6)
      luz.position.set(0, 30, 60)
      escena.add(luz)
      const aspectoVideo = video.videoWidth / video.videoHeight
      const cam = new THREE.PerspectiveCamera(63, aspectoVideo, 1, 10000)
      const baseProj = cam.projectionMatrix.clone()

      const ajuste = new THREE.Group()
      const capas = {}
      CAPAS.forEach((c, i) => {
        capas[c.id] = extraer(glbs[i].scene, c.nombres, c.opacidad, c.id)
        ajuste.add(capas[c.id])
      })
      // Marco del modelo → marco canónico de MediaPipe: cm, origen en el nasion, cara hacia +Z.
      ajuste.updateMatrixWorld(true)
      const nasion = centroDe(ajuste, FRENTE)
      const nuca = centroDe(ajuste, ATRAS)
      if (!nasion || !nuca) throw new Error('el modelo no trae procerus/temporal')
      ajuste.scale.setScalar(100)
      if (nasion.z < nuca.z) ajuste.rotation.y = Math.PI
      ajuste.updateMatrix()
      ajuste.position.sub(nasion.clone().applyMatrix4(ajuste.matrix))
      ajuste.updateMatrix()

      const cabeza = new THREE.Group()
      cabeza.matrixAutoUpdate = false
      cabeza.visible = false
      cabeza.add(ajuste)
      escena.add(cabeza)
      cabeza.updateMatrixWorld(true)
      const anclas = ANCLAS.map((a) => ({ p: centroDe(ajuste, a.nodos), lms: a.lms })).filter((a) => a.p)
      // centroDe da coordenadas de mundo con cabeza = identidad → ya están en el marco de la cabeza.

      renderer = new THREE.WebGLRenderer({ canvas: lienzoRef.current, alpha: true, antialias: true })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
      motorRef.current = { cam, cabeza, capas }

      // 4) Bucle
      const M = new THREE.Matrix4()
      const pos = new THREE.Vector3()
      const rot = new THREE.Quaternion()
      const esc = new THREE.Vector3()
      const v = new THREE.Vector3()
      const corr = new THREE.Matrix4()
      const ajuste2d = { s: 1, x: 0, y: 0 }
      let hayPose = false
      let perdidaDesde = 0
      let ultimoTiempo = -1

      let tam = ''
      const ajustarTamano = () => {
        const r = marcoRef.current?.getBoundingClientRect()
        const nuevo = r ? `${Math.round(r.width)}x${Math.round(r.height)}` : ''
        if (r && r.width && nuevo !== tam) {
          tam = nuevo
          renderer.setSize(r.width, r.height, false)
        }
      }
      ajustarTamano()

      // Al girar el celular cambian las dimensiones del video: rehacer proporción y proyección.
      video.onresize = () => {
        if (!video.videoWidth) return
        const a = video.videoWidth / video.videoHeight
        setAspecto(a)
        cam.aspect = a
        cam.updateProjectionMatrix()
        baseProj.copy(cam.projectionMatrix)
        tam = ''
      }

      const cuadro = () => {
        if (!vivo) return
        rafId = requestAnimationFrame(cuadro)
        ajustarTamano()
        if (video.currentTime === ultimoTiempo) return
        ultimoTiempo = video.currentTime
        const ahora = performance.now()
        const r = landmarker.detectForVideo(video, ahora)
        const mat = r.facialTransformationMatrixes?.[0]
        const lms = r.faceLandmarks?.[0]
        if (mat && lms) {
          M.fromArray(mat.data)
          const e = M.elements // por si llega en el otro orden de memoria
          if (Math.abs(e[12]) + Math.abs(e[13]) + Math.abs(e[14]) < 1e-6 && Math.abs(e[3]) + Math.abs(e[7]) + Math.abs(e[11]) > 1e-3) M.transpose()
          const q = new THREE.Quaternion()
          M.decompose(v, q, esc)
          if (!hayPose) {
            pos.copy(v)
            rot.copy(q)
          } else {
            pos.lerp(v, 0.6)
            rot.slerp(q, 0.55)
          }
          cabeza.matrix.compose(pos, rot, esc.set(1, 1, 1))
          cabeza.matrixWorldNeedsUpdate = true

          // Corrección 2D por mínimos cuadrados (similitud sin rotación).
          const P = []
          const Q = []
          for (const a of anclas) {
            v.copy(a.p).applyMatrix4(cabeza.matrix).applyMatrix4(baseProj)
            let qx = 0
            let qy = 0
            for (const id of a.lms) {
              qx += lms[id].x
              qy += lms[id].y
            }
            qx /= a.lms.length
            qy /= a.lms.length
            P.push([v.x, v.y])
            Q.push([qx * 2 - 1, 1 - qy * 2])
          }
          const media = (L, k) => L.reduce((s, p) => s + p[k], 0) / L.length
          const [pmx, pmy, qmx, qmy] = [media(P, 0), media(P, 1), media(Q, 0), media(Q, 1)]
          let num = 0
          let den = 0
          P.forEach((p, i) => {
            const ax = p[0] - pmx
            const ay = p[1] - pmy
            num += ax * (Q[i][0] - qmx) + ay * (Q[i][1] - qmy)
            den += ax * ax + ay * ay
          })
          const s = THREE.MathUtils.clamp(den > 1e-9 ? num / den : 1, 0.5, 2)
          const k = hayPose ? 0.5 : 1
          ajuste2d.s += (s - ajuste2d.s) * k
          ajuste2d.x += (qmx - ajuste2d.s * pmx - ajuste2d.x) * k
          ajuste2d.y += (qmy - ajuste2d.s * pmy - ajuste2d.y) * k
          corr.set(ajuste2d.s, 0, 0, ajuste2d.x, 0, ajuste2d.s, 0, ajuste2d.y, 0, 0, 1, 0, 0, 0, 0, 1)
          cam.projectionMatrix.copy(baseProj).premultiply(corr)
          cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()

          hayPose = true
          perdidaDesde = 0
          cabeza.visible = true
          setEstado((x) => (x === 'ok' ? x : 'ok'))
        } else {
          if (!perdidaDesde) perdidaDesde = ahora
          if (ahora - perdidaDesde > 300) {
            cabeza.visible = false
            hayPose = false
            setEstado((x) => (x === 'sinCara' ? x : 'sinCara'))
          }
        }
        renderer.render(escena, cam)
      }
      setEstado('sinCara')
      cuadro()
    }

    iniciar().catch((e) => {
      if (!vivo) return
      setEstado('error')
      setDetalle(e?.message || String(e))
    })

    return () => {
      vivo = false
      cancelAnimationFrame(rafId)
      stream?.getTracks().forEach((tr) => tr.stop())
      landmarker?.close()
      if (escena) liberar(escena)
      renderer?.dispose()
      renderer?.forceContextLoss() // libera el contexto ya, no cuando pase el recolector
      if (videoRef.current) videoRef.current.onresize = null
      motorRef.current = null
    }
  }, [])

  // Capas visibles
  useEffect(() => {
    const m = motorRef.current
    if (!m) return
    for (const id of Object.keys(m.capas)) m.capas[id].visible = visibles[id]
  }, [visibles, estado])

  // Resalta la estructura seleccionada
  useEffect(() => {
    const m = motorRef.current
    if (!m) return
    m.cabeza.traverse((o) => {
      if (!o.isMesh || !o.userData.emisivo) return
      const activa = seleccion && nombreAnatomico(o) === seleccion.estructuraRaw
      o.material.emissive.copy(activa ? new THREE.Color('#ffb347') : o.userData.emisivo)
      o.material.emissiveIntensity = activa ? 0.9 : 1
    })
  }, [seleccion, estado])

  const alClic = (ev) => {
    const m = motorRef.current
    if (!m || !m.cabeza.visible) return
    const r = marcoRef.current.getBoundingClientRect()
    // La imagen se ve espejada: se des-espeja la X antes de lanzar el rayo.
    const x = 1 - (ev.clientX - r.left) / r.width
    const y = (ev.clientY - r.top) / r.height
    const rc = new THREE.Raycaster()
    rc.setFromCamera(new THREE.Vector2(x * 2 - 1, 1 - y * 2), m.cam)
    const golpe = rc.intersectObject(m.cabeza, true).find((h) => h.object.visible && h.object.parent?.visible !== false && capaVisible(h.object))
    if (golpe) seleccionarEstructura(golpe.object.userData.sistema, nombreAnatomico(golpe.object), golpe.object.material?.name)
  }
  const capaVisible = (o) => visibles[o.userData.sistema] !== false

  const mensaje = { cargando: t.cargando, sinCara: t.sinCara, ok: t.ok, sinCamara: t.sinCamara, error: `${t.error} ${detalle}` }[estado]

  return (
    <div className="absolute inset-0 z-20 flex flex-col bg-black text-slate-100">
      <div className="flex items-center gap-2 p-2">
        <h2 className="mr-auto text-sm font-semibold">📷 {t.titulo}</h2>
        {['muscular', 'esqueletico'].map((id) => (
          <label key={id} className="flex items-center gap-1 rounded-md bg-white/10 px-2 py-1 text-xs">
            <input type="checkbox" checked={visibles[id]} onChange={() => setVisibles((v) => ({ ...v, [id]: !v[id] }))} />
            {id === 'muscular' ? t.musc : t.hueso}
          </label>
        ))}
        <button onClick={cerrarEspejo} className="rounded-md bg-red-600 px-3 py-1 text-xs font-medium hover:bg-red-500">
          {t.salir}
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center">
        <div
          ref={marcoRef}
          onClick={alClic}
          className="relative cursor-crosshair"
          style={{ aspectRatio: aspecto, width: `min(100%, calc((100vh - 9rem) * ${aspecto}))` }}
        >
          <video ref={videoRef} playsInline muted className="absolute inset-0 h-full w-full -scale-x-100 object-fill" />
          <canvas ref={lienzoRef} className="pointer-events-none absolute inset-0 h-full w-full -scale-x-100" />
        </div>
      </div>
      <div className="p-2 text-center text-xs">
        <p className={estado === 'error' || estado === 'sinCamara' ? 'text-red-300' : 'text-slate-200'}>{mensaje}</p>
        <p className="mt-1 text-slate-400">{t.aviso}</p>
      </div>
    </div>
  )
}
