import { useEffect, useLayoutEffect, useState, useCallback } from 'react'
import { useStore } from '../store'
import { TOUR } from '../data/tour'
import { TOUR_T } from '../data/i18n'

const PAD = 8
const TW = 320

export default function Tour() {
  const activo = useStore((s) => s.tourActivo)
  const paso = useStore((s) => s.tourPaso)
  const pasoTour = useStore((s) => s.pasoTour)
  const salirTour = useStore((s) => s.salirTour)
  const idioma = useStore((s) => s.idioma)
  const [rect, setRect] = useState(null)

  const total = TOUR.length
  const step = TOUR[paso]
  const tt = TOUR_T[idioma] || TOUR_T.es
  const ui = tt.ui

  const avanzar = useCallback(() => {
    if (paso >= total - 1) salirTour()
    else pasoTour(1)
  }, [paso, total, pasoTour, salirTour])

  // Setup del paso (revelar panel) + medir el objetivo. Re-mide en resize/scroll.
  useLayoutEffect(() => {
    if (!activo || !step) return
    if (step.setup) {
      const fn = useStore.getState()[step.setup]
      if (fn) fn()
    }
    const medir = () => {
      if (!step.sel) return setRect(null)
      const el = document.querySelector(step.sel)
      if (!el) return setRect(null)
      const r = el.getBoundingClientRect()
      setRect({ x: r.x, y: r.y, w: r.width, h: r.height })
    }
    // Esperar a que el panel termine de abrir antes de medir.
    const raf = requestAnimationFrame(() => setTimeout(medir, 80))
    window.addEventListener('resize', medir)
    window.addEventListener('scroll', medir, true)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', medir)
      window.removeEventListener('scroll', medir, true)
    }
  }, [activo, paso, step])

  // Teclado: ←/→ navegan, Esc sale.
  useEffect(() => {
    if (!activo) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        salirTour()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        avanzar()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        pasoTour(-1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activo, avanzar, pasoTour, salirTour])

  if (!activo || !step) return null

  const last = paso >= total - 1
  const txt = tt.pasos[step.key] || { t: '', d: '' }
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800

  // Posición del tooltip: bajo el objetivo si hay espacio, si no encima; centrado si no hay objetivo.
  let tip
  if (rect) {
    const below = rect.y + rect.h + 190 < vh
    const top = below ? rect.y + rect.h + PAD + 10 : Math.max(12, rect.y - PAD - 200)
    let left = rect.x + rect.w / 2 - TW / 2
    left = Math.max(12, Math.min(left, vw - TW - 12))
    tip = { top, left, width: TW }
  } else {
    tip = { top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: TW }
  }

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true">
      {/* Spotlight: recorta el objetivo con un box-shadow gigante (atenúa el resto). */}
      {rect ? (
        <div
          className="pointer-events-none absolute transition-all duration-300"
          style={{
            left: rect.x - PAD,
            top: rect.y - PAD,
            width: rect.w + PAD * 2,
            height: rect.h + PAD * 2,
            borderRadius: 14,
            boxShadow: '0 0 0 9999px rgba(2,6,23,0.74)',
            border: '2px solid rgba(248,113,113,0.95)',
          }}
        />
      ) : (
        <div className="pointer-events-none absolute inset-0" style={{ background: 'rgba(2,6,23,0.74)' }} />
      )}

      {/* Captura de clics del fondo (no cierra accidentalmente). */}
      <div className="absolute inset-0" onClick={(e) => e.stopPropagation()} />

      {/* Tooltip */}
      <div
        className="absolute rounded-2xl border border-white/10 bg-slate-900/95 p-4 shadow-2xl"
        style={tip}
      >
        <div className="mb-1 flex items-center justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wider text-red-300">
            {paso + 1} {ui.de} {total}
          </span>
          <button
            onClick={salirTour}
            className="rounded-full px-2 py-0.5 text-[11px] text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            {ui.saltar}
          </button>
        </div>
        <h3 className="text-base font-semibold text-white">{txt.t}</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{txt.d}</p>
        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            onClick={() => pasoTour(-1)}
            disabled={paso === 0}
            className="rounded-lg px-3 py-1.5 text-sm text-slate-300 transition enabled:hover:bg-white/10 disabled:opacity-30"
          >
            {ui.anterior}
          </button>
          <div className="flex items-center gap-1.5">
            {TOUR.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 w-1.5 rounded-full ${i === paso ? 'bg-red-400' : 'bg-white/20'}`}
              />
            ))}
          </div>
          <button
            onClick={avanzar}
            className="rounded-lg bg-red-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-red-500"
          >
            {last ? ui.terminar : ui.siguiente}
          </button>
        </div>
      </div>
    </div>
  )
}
