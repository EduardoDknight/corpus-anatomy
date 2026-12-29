import { useStore } from '../store'
import { BIENVENIDA_T, TOUR_T, T } from '../data/i18n'

export default function Bienvenida() {
  const abierto = useStore((s) => s.mostrarAyuda)
  const cerrar = useStore((s) => s.cerrarAyuda)
  const iniciarTour = useStore((s) => s.iniciarTour)
  const iniciarReto = useStore((s) => s.iniciarReto)
  const idioma = useStore((s) => s.idioma)
  const tb = BIENVENIDA_T[idioma] || BIENVENIDA_T.es
  const tui = (TOUR_T[idioma] || TOUR_T.es).ui
  if (!abierto) return null

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div role="dialog" aria-modal="true" aria-label="CORPUS" className="max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-3xl border border-white/10 bg-slate-900/95 p-5 shadow-2xl md:p-6">
        <div className="text-center">
          <div className="text-3xl font-bold tracking-tight text-white">CORPUS</div>
          <div className="mt-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-red-400">
            {tb.sub}
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">{tb.intro}</p>
        </div>
        <button
          autoFocus
          onClick={iniciarReto}
          className="mt-4 w-full rounded-2xl bg-red-600 px-4 py-3 font-semibold text-white transition hover:bg-red-500"
        >
          {tb.reto}
        </button>
        <button
          onClick={() => {
            cerrar()
            iniciarTour()
          }}
          className="mt-2 w-full rounded-2xl border border-white/15 px-4 py-2.5 text-sm font-medium text-slate-100 transition hover:bg-white/10"
        >
          {tui.hacerTour}
        </button>
        <button
          onClick={cerrar}
          className="mt-1 w-full rounded-2xl px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
        >
          {tui.explorar}
        </button>
        <div className="mt-3 space-y-1">
          {tb.controles.map(([k, v]) => (
            <div key={k} className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-1.5">
              <span className="w-32 shrink-0 text-xs font-medium md:w-44 md:text-sm text-slate-200">{k}</span>
              <span className="min-w-0 text-xs text-slate-400 md:text-sm">{v}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-center text-[10px] text-slate-500">
          Atelier · {(T[idioma] || T.es).modelos}: Z-Anatomy / BodyParts3D · CC BY-SA 4.0
        </p>
      </div>
    </div>
  )
}
