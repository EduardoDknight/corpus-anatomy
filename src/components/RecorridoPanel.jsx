import { useStore } from '../store'
import { recorridoDe } from '../data/recorridos'
import { RECORRIDO_T } from '../data/i18n'

// Panel de la lección en curso: título, progreso, texto del paso y navegación.
// La estructura del paso se enfoca + resalta en 3D (lo maneja el store/Escena).
export default function RecorridoPanel() {
  const recorrido = useStore((s) => s.recorrido)
  const pasoRecorrido = useStore((s) => s.pasoRecorrido)
  const irAPaso = useStore((s) => s.irAPasoRecorrido)
  const salir = useStore((s) => s.salirRecorrido)
  const idioma = useStore((s) => s.idioma)
  const t = RECORRIDO_T[idioma] || RECORRIDO_T.es

  if (!recorrido.activo) return null
  const rec = recorridoDe(recorrido.id)
  if (!rec) return null
  const i = recorrido.paso
  const paso = rec.pasos[i]
  const n = rec.pasos.length
  const titPaso = (paso.titulo && (paso.titulo[idioma] || paso.titulo.es)) || ''
  const texto = (paso.texto && (paso.texto[idioma] || paso.texto.en || paso.texto.es)) || ''
  const tituloRec = (rec.titulo && (rec.titulo[idioma] || rec.titulo.es)) || ''
  const esUltimo = i >= n - 1

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center p-3 md:p-4">
      <div data-panel-inferior className="pointer-events-auto w-full max-w-xl rounded-2xl border border-sky-400/20 bg-slate-900/90 p-4 backdrop-blur-md">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-sky-300">
            <span>{rec.icono}</span>
            <span className="truncate">{tituloRec}</span>
          </span>
          <div className="flex items-center gap-2">
            <span className="whitespace-nowrap text-[11px] text-slate-400">
              {t.paso} {i + 1} {t.de} {n}
            </span>
            <button
              onClick={salir}
              className="rounded-full border border-white/10 px-2 py-0.5 text-xs text-slate-300 transition hover:bg-white/10"
            >
              ✕ {t.salir}
            </button>
          </div>
        </div>

        {/* Puntos de progreso (clic = saltar a ese paso) */}
        <div className="mt-2 flex gap-1.5">
          {rec.pasos.map((_, k) => (
            <button
              key={k}
              onClick={() => irAPaso(k)}
              aria-label={`${t.paso} ${k + 1}`}
              className={`h-1.5 flex-1 rounded-full transition ${
                k === i ? 'bg-sky-400' : k < i ? 'bg-sky-400/40' : 'bg-white/15 hover:bg-white/30'
              }`}
            />
          ))}
        </div>

        <h2 className="mt-3 text-xl font-bold text-white">{titPaso}</h2>
        <p className="mt-1 max-h-32 overflow-y-auto text-sm leading-relaxed text-slate-200">{texto}</p>

        <div className="mt-3 flex items-center justify-between gap-2">
          <button
            onClick={() => pasoRecorrido(-1)}
            disabled={i === 0}
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            ‹ {t.anterior}
          </button>
          {esUltimo ? (
            <button
              onClick={salir}
              className="rounded-xl border border-emerald-400/40 bg-emerald-600/30 px-4 py-2 text-xs font-semibold text-emerald-100 transition hover:bg-emerald-600/45"
            >
              ✓ {t.terminar}
            </button>
          ) : (
            <button
              onClick={() => pasoRecorrido(1)}
              className="rounded-xl border border-sky-400/40 bg-sky-600/35 px-4 py-2 text-xs font-semibold text-sky-50 transition hover:bg-sky-600/50"
            >
              {t.siguiente} ›
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
