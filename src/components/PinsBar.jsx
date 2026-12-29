import { useStore } from '../store'
import { T } from '../data/i18n'

// Indicador de pins + limpiar todos (solo visible si hay 2+). Cada pin individual
// se quita con su propio ✕ en la etiqueta 3D.
export default function PinsBar() {
  const pins = useStore((s) => s.pins)
  const limpiarPins = useStore((s) => s.limpiarPins)
  const idioma = useStore((s) => s.idioma)
  const t = T[idioma] || T.es
  if (pins.length < 2) return null
  return (
    <div className="pointer-events-none absolute bottom-3 right-3 z-20 md:bottom-4 md:right-4">
      <button
        onClick={limpiarPins}
        className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-white/10 bg-slate-900/80 px-3 py-1.5 text-xs text-slate-200 backdrop-blur-md transition hover:bg-white/10"
      >
        📌 {pins.length} · {t.limpiarPins}
      </button>
    </div>
  )
}
