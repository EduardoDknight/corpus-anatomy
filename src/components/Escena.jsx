import { Suspense, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls, Stats, ContactShadows, Environment, Lightformer } from '@react-three/drei'
import { useStore } from '../store'
import CuerpoGLTF, { PrecompilarHueso } from './CuerpoGLTF'
import Pins from './Pins'
import { regionDe } from '../data/regiones'
import { organoDe, perteneceAOrgano, MODELOS_PRO } from '../data/organos'
import { nombreAnatomico } from '../utils/anat'
import { esMovil } from '../utils/device'
import { volarCamara } from '../utils/animar'

const MOVIL = esMovil()

// Distancias acotadas para que el cuerpo LLENE más el cuadro (antes 2.4 dejaba mucho
// aire alrededor). El usuario siempre puede alejar con la rueda (minDistance 0.2).
const VISTAS = {
  frente: [0, 0, 2.1],
  espalda: [0, 0, -2.1],
  lado: [2.1, 0, 0],
  tres: [1.5, 0.35, 1.6],
}
const TARGET = [0, 0, 0]

// Alto de lo que tapa el lienzo: la barra arriba y, en examen y recorridos, el panel de
// abajo. Las cámaras centran en la franja que queda libre.
function franjaLibre(gl) {
  const alto = gl.domElement.clientHeight || window.innerHeight || 1
  const st = useStore.getState()
  const arriba = document.querySelector('[data-corpus-bar]')?.offsetHeight ?? 72
  const abajo =
    st.quiz.activo || st.recorrido.activo
      ? (document.querySelector('[data-panel-inferior]')?.offsetHeight ?? 210) + 16
      : st.seleccion && window.innerWidth < 768
        ? 300 // en el celular la ficha ocupa todo el ancho, abajo
        : 0
  const libre = Math.max(alto - arriba - abajo, alto * 0.4)
  // zoom: cuánto alejarse para caber; sube: fracción del alto que hay que subir el centro.
  return { zoom: alto / libre, sube: (abajo - arriba) / 2 / alto }
}

// Vista frente/espalda/lateral, y "Reiniciar vista" (vuelve a la última elegida).
function VistaHandler() {
  const resetToken = useStore((s) => s.resetToken)
  const vista = useStore((s) => s.vista)
  const vistaToken = useStore((s) => s.vistaToken)
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls)
  const gl = useThree((s) => s.gl)
  const invalidate = useThree((s) => s.invalidate)
  const encuadre = useRef(null) // última posición puesta aquí
  useEffect(() => {
    if (!controls) return
    const aplicar = () => {
      const pos = VISTAS[vista] || VISTAS.frente
      const { zoom, sube } = franjaLibre(gl)
      const movil = window.innerWidth < 768
      const k = zoom * 1.12 // el cuerpo entero, de cráneo a pies, con un poco de aire
      const visH = 2 * Math.hypot(...pos) * k * Math.tan((camera.fov * Math.PI) / 360)
      const y = -visH * (sube - (movil ? 0.035 : 0)) // en móvil, bajo la fila Corte/Capas
      const destino = new THREE.Vector3(pos[0] * k, pos[1] * k + y, pos[2] * k)
      const centro = new THREE.Vector3(TARGET[0], TARGET[1] + y, TARGET[2])
      if (encuadre.current) volarCamara(camera, controls, destino, centro, invalidate)
      else {
        camera.position.copy(destino) // primer cuadro: ya colocada
        controls.target.copy(centro)
        controls.update()
      }
      encuadre.current = destino
    }
    // En el celular, el teclado y la barra del navegador disparan resize: re-encuadrar
    // sólo si la cámara sigue donde la dejamos, para no perder la estructura enfocada.
    const alRedimensionar = () => {
      if (camera.position.distanceTo(encuadre.current) < 0.01) aplicar()
    }
    aplicar()
    window.addEventListener('resize', alRedimensionar)
    return () => window.removeEventListener('resize', alRedimensionar)
  }, [vista, vistaToken, resetToken, camera, controls, gl, invalidate])
  return null
}

// Enfoca la cámara en la estructura pedida (buscador / selección). Si su capa aún se está
// descargando, espera a que cargue (capaToken) en vez de rendirse en redes lentas.
function FocoHandler() {
  // proRealista arranca en true: sólo cuenta si el órgano abierto tiene modelo realista.
  const proActivo = useStore((s) => s.proRealista && !!MODELOS_PRO[s.organo])
  const enfoque = useStore((s) => s.enfoque)
  const capaToken = useStore((s) => s.capaToken)
  const atendido = useRef(null)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls)
  const gl = useThree((s) => s.gl)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    if (!enfoque || !controls || proActivo || atendido.current === enfoque) return
    let cancel = false
    const intentar = (intentos) => {
      if (cancel) return
      let target = scene.getObjectByName(enfoque.raw)
      if (!target)
        scene.traverse((o) => {
          if (!target && o.isMesh && nombreAnatomico(o) === enfoque.raw) target = o
        })
      // Aún no cargó la malla → reintentar.
      if (!target) {
        if (intentos > 0) setTimeout(() => intentar(intentos - 1), 350)
        return
      }
      // Matrices al día antes de medir (al iniciar un recorrido el target puede
      // existir pero con su matriz de mundo sin actualizar → caja vacía).
      target.updateWorldMatrix(true, false)
      const box = new THREE.Box3().setFromObject(target)
      // Caja vacía = geometría/matriz aún no lista → reintentar (NO abandonar:
      // ese "return" silencioso hacía que el 1er paso del tour no enfocara).
      if (box.isEmpty()) {
        if (intentos > 0) setTimeout(() => intentar(intentos - 1), 350)
        return
      }
      const center = box.getCenter(new THREE.Vector3())
      const size = box.getSize(new THREE.Vector3())
      atendido.current = enfoque
      const { zoom, sube } = franjaLibre(gl)
      const angosto = Math.max(1, 0.8 / camera.aspect) // celular vertical: que quepa a lo ancho
      const dist = Math.max(size.length() * 1.9, 0.18) * Math.min(zoom, 1.6) * angosto
      center.y -= sube * 2 * dist * Math.tan((camera.fov * Math.PI) / 360)
      const dir = camera.position.clone().sub(controls.target)
      if (dir.lengthSq() < 1e-6) dir.set(0, 0, 1)
      dir.normalize()
      volarCamara(camera, controls, center.clone().add(dir.multiplyScalar(dist)), center, invalidate)
    }
    intentar(8)
    return () => {
      cancel = true
    }
  }, [enfoque, capaToken, proActivo, scene, camera, controls, gl, invalidate])
  return null
}

// Vuela la cámara a una REGIÓN (segmento del cuerpo) y la magnifica. La caja de
// la región se deriva del tamaño real del cuerpo (cuerpoSize, centrado en origen).
function RegionFocoHandler() {
  const region = useStore((s) => s.region)
  const regionToken = useStore((s) => s.regionToken)
  const cuerpoSize = useStore((s) => s.cuerpoSize)
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    if (!region || !controls || !cuerpoSize) return
    const reg = regionDe(region)
    if (!reg) return
    const [sx, sy, sz] = cuerpoSize
    const min = new THREE.Vector3(reg.foco.x[0] * sx, reg.foco.y[0] * sy, reg.foco.z[0] * sz)
    const max = new THREE.Vector3(reg.foco.x[1] * sx, reg.foco.y[1] * sy, reg.foco.z[1] * sz)
    const box = new THREE.Box3(min, max)
    const center = box.getCenter(new THREE.Vector3())
    const size = box.getSize(new THREE.Vector3())
    // Encuadre: distancia según el alto/ancho del segmento y el fov de la cámara.
    const radio = Math.max(size.x / Math.min(1, camera.aspect), size.y) * 0.5 // celular vertical: que quepa a lo ancho
    const fov = (camera.fov * Math.PI) / 180
    const dist = Math.max((radio / Math.tan(fov / 2)) * 1.45, 0.25)
    const dir = camera.position.clone().sub(controls.target)
    if (dir.lengthSq() < 1e-6) dir.set(0, 0, 1)
    dir.normalize()
    volarCamara(camera, controls, center.clone().add(dir.multiplyScalar(dist)), center, invalidate)
  }, [region, regionToken, cuerpoSize, camera, controls, invalidate])
  return null
}

// Encuadra un ÓRGANO: mide la caja real de las mallas VISIBLES (ya aisladas por
// CuerpoGLTF) y vuela la cámara para llenar el encuadre. Reintenta porque el
// aislado/carga puede no estar listo en el primer tick.
function OrganoFocoHandler() {
  const organo = useStore((s) => s.organo)
  const organoToken = useStore((s) => s.organoToken)
  const proRealista = useStore((s) => s.proRealista)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    if (!organo || !controls) return
    // El modelo realista (corazón, riñón, …) lo encuadra OrganoProModelo cuando carga su
    // GLB → no competir aquí. proRealista solo es true si el órgano tiene modelo realista.
    if (proRealista || organo === 'dientes') return
    const org = organoDe(organo)
    if (!org) return
    let cancel = false
    const box = new THREE.Box3()
    const intentar = (intentos) => {
      if (cancel) return
      box.makeEmpty()
      scene.updateMatrixWorld(true)
      // Medir SOLO las mallas del órgano (por nombre) → no depende de que el
      // aislado ya haya corrido. En modo órgano solo está montado su sistema.
      scene.traverse((o) => {
        if (o.isMesh && perteneceAOrgano(org, null, nombreAnatomico(o))) box.expandByObject(o)
      })
      if (box.isEmpty()) {
        if (intentos > 0) setTimeout(() => intentar(intentos - 1), 120)
        return
      }
      const center = box.getCenter(new THREE.Vector3())
      const size = box.getSize(new THREE.Vector3())
      useStore.getState().setOrganoCentro([center.x, center.y, center.z]) // para auto-centrar el corte
      const radio = Math.max(size.x / Math.min(1, camera.aspect), size.y) * 0.5 // celular vertical: que quepa a lo ancho
      const fov = (camera.fov * Math.PI) / 180
      const dist = Math.max((radio / Math.tan(fov / 2)) * 1.3, 0.18)
      const dir = camera.position.clone().sub(controls.target)
      if (dir.lengthSq() < 1e-6) dir.set(0, 0, 1)
      dir.normalize()
      volarCamara(camera, controls, center.clone().add(dir.multiplyScalar(dist)), center, invalidate)
    }
    // pequeño delay para que el aislado por órgano ya haya corrido
    const id = setTimeout(() => intentar(8), 80)
    return () => {
      cancel = true
      clearTimeout(id)
    }
  }, [organo, organoToken, proRealista, scene, camera, controls, invalidate])
  return null
}

// Paneo con flechas del teclado (↑↓←→) — universal (mouse/trackpad/cualquier
// equipo), además del clic derecho. Respeta campos de texto y no interfiere con
// la navegación de recorridos/examen.
function TecladoPan() {
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    const KEYS = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }
    const onKey = (e) => {
      if (!controls) return
      const tag = e.target.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      const st = useStore.getState()
      if (st.recorrido.activo || st.quiz.activo || st.mostrarAyuda) return // ahí las flechas tienen otro uso
      const k = KEYS[e.key]
      if (!k) return
      e.preventDefault()
      const dist = camera.position.distanceTo(controls.target)
      const step = Math.max(dist * 0.06, 0.02)
      const right = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 0)
      const up = new THREE.Vector3().setFromMatrixColumn(camera.matrix, 1)
      const off = right.multiplyScalar(k[0] * step).add(up.multiplyScalar(k[1] * step))
      camera.position.add(off)
      controls.target.add(off)
      controls.update()
      invalidate()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [camera, controls, invalidate])
  return null
}

// Bookmarks (F3): captura la cámara al pedir guardar (token) y la aplica al restaurar.
// El resto del estado (capas/opacidades/selección) lo maneja el store directamente.
function BookmarkGuardarHandler() {
  const token = useStore((s) => s.bmGuardarToken)
  const agregarBookmark = useStore((s) => s.agregarBookmark)
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls)
  useEffect(() => {
    if (token === 0 || !controls) return
    agregarBookmark({
      pos: [camera.position.x, camera.position.y, camera.position.z],
      target: [controls.target.x, controls.target.y, controls.target.z],
    })
    // Disparar SOLO al cambiar el token (no cuando se monta controls) → no duplicar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])
  return null
}

function BookmarkRestaurarHandler() {
  const bmRestaurar = useStore((s) => s.bmRestaurar)
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    if (!bmRestaurar || !controls) return
    const { pos, target } = bmRestaurar.cam
    volarCamara(camera, controls, new THREE.Vector3(...pos), new THREE.Vector3(...target), invalidate)
  }, [bmRestaurar, camera, controls, invalidate])
  return null
}

// Sombra de contacto: ancla el cuerpo al "piso". No depende de la cámara, así que se
// calcula al cambiar lo visible y no en cada cuadro (duplicaba las llamadas de dibujo).
// Cada render de este componente reinicia la cuenta de `frames` de ContactShadows.
function SombraPiso() {
  useStore((s) => s.visibles)
  useStore((s) => s.subVisibles)
  useStore((s) => s.organo)
  useStore((s) => s.proRealista)
  useStore((s) => s.region)
  useStore((s) => s.aisladoEstructura)
  useStore((s) => s.multiAislado)
  useStore((s) => s.multiSel)
  useStore((s) => s.capaToken)
  return (
    <ContactShadows
      frames={2}
      position={[0, -0.87, 0]}
      scale={3}
      far={1.5}
      blur={3.2}
      opacity={0.5}
      resolution={MOVIL ? 256 : 512}
      color="#04060b"
    />
  )
}

export default function Escena() {
  const organo = useStore((s) => s.organo)
  const mostrarFps = useStore((s) => s.mostrarFps)
  const limpiarSeleccion = useStore((s) => s.limpiarSeleccion)

  return (
    <Canvas
      frameloop="demand"
      style={{ cursor: 'grab' }}
      gl={{
        // En móvil: sin antialias (ahorra memoria del framebuffer MSAA) y sin abortar
        // si el GPU es limitado. powerPreference alto donde haya GPU dedicada.
        antialias: !MOVIL,
        alpha: true,
        powerPreference: 'high-performance',
        failIfMajorPerformanceCaveat: false,
      }}
      camera={{ position: VISTAS.frente, fov: 42, near: 0.01, far: 100 }}
      // dpr acotado: el mayor consumo de GPU en pantallas retina/laptop. 1.75 en
      // escritorio (vs 2) y 1.3 en móvil sigue viéndose nítido y baja la carga ~25-35%.
      dpr={MOVIL ? [1, 1.3] : [1, 1.75]}
      onCreated={({ gl }) => {
        gl.localClippingEnabled = true
        gl.debug.checkShaderErrors = import.meta.env.DEV // en producción sólo retrasa el primer cuadro
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.15
        // Sin pantalla en blanco silenciosa: si el GPU pierde el contexto (móvil sin
        // memoria), avisamos en vez de quedar en negro.
        const canvas = gl.domElement
        canvas.addEventListener(
          'webglcontextlost',
          (e) => {
            e.preventDefault()
            // Al desmontar la escena (p. ej. al abrir el Modo Espejo) R3F suelta el contexto
            // a propósito y con retraso: un lienzo que ya no está en la página no es falta
            // de memoria.
            if (canvas.isConnected) useStore.getState().setGlPerdido(true)
          },
          false
        )
        canvas.addEventListener('webglcontextrestored', () => useStore.getState().setGlPerdido(false), false)
      }}
      onPointerMissed={() => limpiarSeleccion()}
    >
      {/* Fondo: lienzo transparente sobre el degradado CSS del contenedor (look estudio). */}
      {/* Tres puntos: clave cálida alta a la izquierda, relleno frío tenue y contorno que
          despega la silueta del fondo. Poca luz ambiente: si todo recibe lo mismo, se
          pierde el relieve de costillas y vértebras. */}
      <hemisphereLight args={['#dfe9ff', '#1a1712', 0.45]} />
      <directionalLight position={[-3, 4.5, 4]} intensity={1.9} color="#fff3e2" />
      <directionalLight position={[4, 1, 3]} intensity={0.45} color="#c9d8ff" />
      <directionalLight position={[2.5, 3, -5]} intensity={1.6} color="#bcd0ff" />

      {/* Iluminación basada en imagen (IBL): reflejos suaves tipo estudio que dan
          el brillo "húmedo"/orgánico de los atlas premium. Sin HDR externo: se
          construye con lightformers y se renderiza UNA vez (frames={1}, perf). */}
      <Environment resolution={256} frames={1}>
        <Lightformer position={[0, 5, 3]} scale={[10, 10, 1]} intensity={1.1} color="#ffffff" />
        <Lightformer position={[-5, 1, 2]} scale={[3, 8, 1]} intensity={0.7} color="#d6e2ff" />
        <Lightformer position={[5, 0, -2]} scale={[3, 8, 1]} intensity={0.6} color="#ffe6cf" />
        <Lightformer position={[0, -4, 2]} scale={[8, 3, 1]} intensity={0.3} color="#b8c4e0" />
      </Environment>

      <PrecompilarHueso />
      <Suspense fallback={null}>
        <CuerpoGLTF />
      </Suspense>
      <Pins />

      <SombraPiso />

      <OrbitControls
        makeDefault
        enablePan
        screenSpacePanning
        minDistance={organo === 'dientes' || organo === 'reproductor_femenino' || organo === 'craneo' ? 0.025 : 0.2}
        maxDistance={8}
        target={TARGET}
        enableDamping
        dampingFactor={0.08}
      />

      <TecladoPan />
      <VistaHandler />
      <FocoHandler />
      <RegionFocoHandler />
      <OrganoFocoHandler />
      <BookmarkGuardarHandler />
      <BookmarkRestaurarHandler />
      {mostrarFps && <Stats />}
    </Canvas>
  )
}
