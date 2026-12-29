import { useStore } from '../store'
import { RECORRIDOS } from '../data/recorridos'
import { RECORRIDO_T, T } from '../data/i18n'

// Modal que lista las lecciones disponibles. Se abre con el botón "Recorridos".
export default function RecorridoLanzador() {
  const abierto = useStore((s) => s.recorrido.abierto)
  const cerrar = useStore((s) => s.cerrarRecorridos)
  const iniciar = useStore((s) => s.iniciarRecorrido)
  const idioma = useStore((s) => s.idioma)
  const t = RECORRIDO_T[idioma] || RECORRIDO_T.es

  if (!abierto) return null

  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      onClick={cerrar}
    >
      <div
        className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/10 bg-slate-900/95 p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-1 flex items-start justify-between gap-3">
          <h2 className="text-lg font-bold text-white">🎒 {t.titulo}</h2>
          <button
            onClick={cerrar}
            aria-label={(T[idioma] || T.es).cerrar}
            className="rounded-full border border-white/10 px-2 py-1 text-xs text-slate-300 transition hover:bg-white/10"
          >
            ✕
          </button>
        </div>
        <p className="mb-4 text-sm text-slate-400">{t.elige}</p>
        <div className="space-y-2">
          {RECORRIDOS.map((r) => (
            <button
              key={r.id}
              onClick={() => iniciar(r.id)}
              className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3 text-left transition hover:border-sky-400/40 hover:bg-sky-500/10"
            >
              <span className="text-2xl leading-none">{r.icono}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-white">
                  {(r.titulo && r.titulo[idioma]) || r.titulo.es}
                </span>
                <span className="text-xs text-slate-400">
                  {r.pasos.length} {t.pasos}
                </span>
              </span>
              <span className="text-slate-500">›</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
