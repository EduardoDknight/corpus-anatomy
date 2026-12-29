import * as THREE from 'three'

const sinMovimiento = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Llama a paso(0..1) con salida suave durante `ms`. Con "reducir movimiento" activado en el
// sistema va directo al final. Devuelve la función que la cancela.
export function animar(ms, paso) {
  if (sinMovimiento()) {
    paso(1)
    return () => {}
  }
  let id
  const inicio = performance.now()
  const cuadro = (ahora) => {
    const t = Math.min(1, Math.max(0, (ahora - inicio) / ms))
    paso(1 - Math.pow(1 - t, 3))
    if (t < 1) id = requestAnimationFrame(cuadro)
  }
  id = requestAnimationFrame(cuadro)
  return () => cancelAnimationFrame(id)
}

let detener = null

// Lleva la cámara a `pos` mirando a `centro`, girando alrededor del cuerpo (de frente a
// espalda no lo atraviesa). Se suelta en cuanto el usuario toma el control.
export function volarCamara(camera, controls, pos, centro, invalidate) {
  detener?.()
  const desde = controls.target.clone()
  const a = new THREE.Spherical().setFromVector3(camera.position.clone().sub(desde))
  const b = new THREE.Spherical().setFromVector3(pos.clone().sub(centro))
  const giro = Math.atan2(Math.sin(b.theta - a.theta), Math.cos(b.theta - a.theta)) // por el lado corto
  const s = new THREE.Spherical()
  const cancelar = animar(700, (t) => {
    s.set(a.radius + (b.radius - a.radius) * t, a.phi + (b.phi - a.phi) * t, a.theta + giro * t)
    controls.target.lerpVectors(desde, centro, t)
    camera.position.setFromSpherical(s).add(controls.target)
    controls.update()
    invalidate()
    if (t === 1) detener?.()
  })
  detener = () => {
    cancelar()
    controls.removeEventListener('start', detener)
    detener = null
  }
  controls.addEventListener('start', detener)
}
