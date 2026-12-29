// Detección de dispositivo y soporte WebGL — para ajustar carga en móvil
// (donde el GPU tiene poca memoria; iOS Safari mata el contexto si se le exige de más).

export function esMovil() {
  if (typeof window === 'undefined') return false
  const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches
  const ua = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '')
  return Boolean(coarse || ua || window.innerWidth < 768)
}

// ¿El navegador puede crear un contexto WebGL? (algunos móviles viejos / modo ahorro no).
export function webglDisponible() {
  try {
    const c = document.createElement('canvas')
    return Boolean(
      window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))
    )
  } catch {
    return false
  }
}
