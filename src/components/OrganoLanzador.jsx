import { useStore } from '../store'
import { ORGANOS, partesDeOrgano } from '../data/organos'
import { ORGANO_T, T } from '../data/i18n'
import { PARTES_MODELOS } from '../data/partesModelos'

// Modal que lista los órganos disponibles. Se abre con el botón "Órganos".
export default function OrganoLanzador() {
  const abierto = useStore((s) => s.organoAbierto)
  const cerrar = useStore((s) => s.cerrarOrganos)
  const setOrgano = useStore((s) => s.setOrgano)
  const idioma = useStore((s) => s.idioma)
  const t = ORGANO_T[idioma] || ORGANO_T.es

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
          <h2 className="text-lg font-bold text-white">❤️ {t.titulo}</h2>
          <button
            onClick={cerrar}
            aria-label={(T[idioma] || T.es).cerrar}
            className="rounded-full border border-white/10 px-2 py-1 text-xs text-slate-300 transition hover:bg-white/10"
          >
            ✕
          </button>
        </div>
        <p className="mb-4 text-sm text-slate-400">{t.elige}</p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {ORGANOS.map((o) => {
            const n = o.id === 'dientes' ? 32 : PARTES_MODELOS[o.id]?.length || partesDeOrgano(o.id, idioma).length
            return (
              <button
                key={o.id}
                onClick={() => setOrgano(o.id)}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3 text-left transition hover:border-rose-400/40 hover:bg-rose-500/10"
              >
                <span className="text-2xl leading-none">{o.icono}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-white">
                    {(o.nombre && o.nombre[idioma]) || o.nombre.es}
                  </span>
                  <span className="text-xs text-slate-400">
                    {n} {t.partes}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
