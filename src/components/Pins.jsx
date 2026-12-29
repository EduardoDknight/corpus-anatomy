import { useEffect } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { useStore } from '../store'
import { T } from '../data/i18n'
import { traducirEstructura } from '../data/estructuras'
import { nombreAnatomico } from '../utils/anat'

// Pins anclados a estructuras (R4). Viven en coordenadas de mundo y se proyectan
// a pantalla con <Html> de drei → siguen a la estructura al rotar/zoom.
export default function Pins() {
  const pins = useStore((s) => s.pins)
  const pinRequest = useStore((s) => s.pinRequest)
  const agregarPin = useStore((s) => s.agregarPin)
  const quitarPin = useStore((s) => s.quitarPin)
  const irAEstructura = useStore((s) => s.irAEstructura)
  const idioma = useStore((s) => s.idioma)
  const scene = useThree((s) => s.scene)
  const invalidate = useThree((s) => s.invalidate)

  // Al pedir un pin: localizar la malla y guardar su centro de mundo.
  useEffect(() => {
    if (!pinRequest) return
    let target = scene.getObjectByName(pinRequest.raw)
    if (!target)
      scene.traverse((o) => {
        if (!target && o.isMesh && nombreAnatomico(o) === pinRequest.raw) target = o
      })
    if (!target) return
    scene.updateMatrixWorld(true)
    const box = new THREE.Box3().setFromObject(target)
    if (box.isEmpty()) return
    const c = box.getCenter(new THREE.Vector3())
    agregarPin(pinRequest.raw, pinRequest.sistema, [c.x, c.y, c.z])
    invalidate()
  }, [pinRequest, scene, agregarPin, invalidate])

  return (
    <>
      {pins.map((p) => {
        const nombre = traducirEstructura(p.raw, idioma).nombre
        return (
          <Html
            key={p.raw}
            position={p.pos}
            center
            zIndexRange={[15, 0]}
            // no escalar con distancia → tamaño constante en pantalla, como un marcador
            style={{ pointerEvents: 'none' }}
          >
            <div className="pointer-events-auto flex -translate-y-1/2 items-center gap-1 whitespace-nowrap rounded-full border border-amber-300/40 bg-slate-900/90 py-0.5 pl-2 pr-1 text-[11px] text-amber-50 shadow-lg backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              <button
                onClick={() => irAEstructura(p.sistema, p.raw, null)}
                className="max-w-[12rem] truncate font-medium transition hover:text-white"
                title={nombre}
              >
                {nombre}
              </button>
              <button
                onClick={() => quitarPin(p.raw)}
                aria-label={(T[idioma] || T.es).quitar}
                className="rounded-full px-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                ✕
              </button>
            </div>
          </Html>
        )
      })}
    </>
  )
}
