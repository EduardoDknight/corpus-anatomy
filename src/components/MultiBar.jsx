import { useStore } from '../store'
import { MULTI_T, T } from '../data/i18n'
import { traducirEstructura } from '../data/estructuras'

// Barra de MULTI-SELECCIÓN (F4). Aparece (abajo-centro) solo en modo multi. Muestra
// el conjunto de estructuras elegidas como chips (clic = enfocar, ✕ = quitar), con
// acciones Aislar/Ver-todo y Limpiar. Entrar/salir del modo se hace desde la barra
// superior (botón ⧉ Multi) o con la ✕ de aquí.
export default function MultiBar() {
  const multiActivo = useStore((s) => s.multiActivo)
  const multiSel = useStore((s) => s.multiSel)
  const multiAislado = useStore((s) => s.multiAislado)
  const toggleMulti = useStore((s) => s.toggleMulti)
  const quitarDeMulti = useStore((s) => s.quitarDeMulti)
  const limpiarMulti = useStore((s) => s.limpiarMulti)
  const toggleAislarMulti = useStore((s) => s.toggleAislarMulti)
  const enfocar = useStore((s) => s.enfocar)
  const idioma = useStore((s) => s.idioma)
  const tm = MULTI_T[idioma] || MULTI_T.es

  if (!multiActivo) return null
  const n = multiSel.length

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center px-3 md:bottom-4">
      <div className="pointer-events-auto w-full max-w-2xl rounded-2xl border border-indigo-400/20 bg-slate-900/80 shadow-xl shadow-black/30 backdrop-blur-md">
        <div className="flex items-center justify-between gap-2 px-3.5 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="text-sm">⧉</span>
            <span className="truncate text-sm font-semibold text-white">{tm.titulo}</span>
            <span className="shrink-0 rounded-full bg-indigo-500/25 px-2 py-0.5 text-[11px] font-medium text-indigo-200">
              {n} {tm.sel}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {n > 0 && (
              <button
                onClick={toggleAislarMulti}
                aria-pressed={multiAislado}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 ${
                  multiAislado ? 'bg-indigo-500/80 text-white' : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {multiAislado ? tm.verTodo : tm.aislar}
              </button>
            )}
            {n > 0 && (
              <button
                onClick={limpiarMulti}
                className="rounded-lg px-2 py-1 text-xs text-slate-300 transition hover:bg-white/10"
              >
                {tm.limpiar}
              </button>
            )}
            <button
              onClick={toggleMulti}
              title={tm.salir}
              aria-label={tm.salir}
              className="rounded-lg px-2 py-1 text-xs text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="border-t border-white/10 px-3 py-2">
          {n === 0 ? (
            <p className="text-[11px] text-slate-400">{tm.vacio}</p>
          ) : (
            <div className="flex max-h-24 flex-wrap gap-1.5 overflow-y-auto">
              {multiSel.map((m) => {
                const nombre = traducirEstructura(m.raw, idioma).nombre
                return (
                  <span
                    key={m.raw}
                    className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.06] py-0.5 pl-2 pr-1 text-[11px] text-slate-200"
                  >
                    <button
                      onClick={() => enfocar(m.raw)}
                      title={nombre}
                      className="max-w-[170px] truncate transition hover:text-white"
                    >
                      {nombre}
                    </button>
                    <button
                      onClick={() => quitarDeMulti(m.raw)}
                      aria-label={(T[idioma] || T.es).quitar}
                      className="rounded-full px-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
                    >
                      ✕
                    </button>
                  </span>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
