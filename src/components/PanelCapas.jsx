import { useStore } from '../store'
import { SISTEMAS, SUBSISTEMAS, MODELOS_ACUMULATIVOS } from '../data/sistemas'
import { T, SISTEMA_NOMBRE, SUBSISTEMA_NOMBRE } from '../data/i18n'
import SiluetaSistema from './SiluetaSistema'

// RIEL DE SISTEMAS (estilo Essential Anatomy / Anatomy 3D Atlas).
// Persistente a la derecha. Por sistema: icono de UBICACIÓN (silueta con acento
// de dónde vive el sistema en el cuerpo) + nombre + interruptor mostrar/ocultar
// + FADER de opacidad siempre visible. Tocar el icono/nombre = "ver solo" ese
// sistema (foco). Todo escribe en visibles/opacidades del store (cero cambios al
// render 3D). El fader por sistema es el equivalente factible al control doble
// de EA5 (silueta de ubicación + atenuación independiente por sistema).
export default function PanelCapas() {
  const visibles = useStore((s) => s.visibles)
  const opacidades = useStore((s) => s.opacidades)
  const toggleSistema = useStore((s) => s.toggleSistema)
  const verSistema = useStore((s) => s.verSistema)
  const mostrarSistema = useStore((s) => s.mostrarSistema)
  const setOpacidad = useStore((s) => s.setOpacidad)
  const subVisibles = useStore((s) => s.subVisibles)
  const toggleSubsistema = useStore((s) => s.toggleSubsistema)
  const verTodosSubsistemas = useStore((s) => s.verTodosSubsistemas)
  const abierto = useStore((s) => s.panelCapasAbierto)
  const togglePanel = useStore((s) => s.togglePanelCapas)
  const idioma = useStore((s) => s.idioma)
  const t = T[idioma] || T.es

  const titulo = MODELOS_ACUMULATIVOS ? 'Ver sistema' : t.capas
  const nVisibles = SISTEMAS.filter((s) => visibles[s.id]).length
  const verTodos = () => SISTEMAS.forEach((s) => mostrarSistema(s.id))

  return (
    <div data-tour="capas" className={`pointer-events-none absolute right-3 z-20 md:right-4 md:top-[var(--barra,5rem)] md:w-72 ${
        abierto ? 'top-[calc(var(--barra,5rem)+3.25rem)] w-72 max-w-[80vw]' : 'top-[var(--barra,5rem)] w-[44vw]'
      }`}>
      <div className="pointer-events-auto overflow-hidden rounded-2xl border border-white/10 bg-slate-900/70 shadow-xl shadow-black/30 backdrop-blur-md">
        {/* Encabezado */}
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5">
          <button
            onClick={togglePanel}
            className="flex items-center gap-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 rounded"
            aria-expanded={abierto}
          >
            <span className="text-slate-400 text-xs">{abierto ? '▾' : '▸'}</span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300">
              {titulo}
            </span>
          </button>
          {abierto && !MODELOS_ACUMULATIVOS && nVisibles < SISTEMAS.length && (
            <button
              onClick={verTodos}
              className="rounded-md px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-400 transition hover:bg-white/10 hover:text-slate-200"
            >
              {t.todosSistemas}
            </button>
          )}
        </div>

        {abierto && (
          <div className="max-h-[min(66vh,calc(100dvh-var(--barra,5rem)-7rem))] overflow-y-auto border-t border-white/10 p-2">
            {SISTEMAS.map((s) => {
              const on = visibles[s.id]
              const nombre = (SISTEMA_NOMBRE[s.id] && SISTEMA_NOMBRE[s.id][idioma]) || s.nombre
              return (
                <div
                  key={s.id}
                  className={`group rounded-xl border transition ${
                    on ? 'border-white/10 bg-white/[0.07]' : 'border-transparent hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex items-center gap-2 px-2 pt-1.5">
                    {/* Icono de ubicación + nombre → ver solo este sistema (foco) */}
                    <button
                      onClick={() => verSistema(s.id)}
                      title={t.verSolo}
                      className="flex min-w-0 flex-1 items-center gap-2 rounded-lg py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                    >
                      <SiluetaSistema
                        id={s.id}
                        color={s.color}
                        activo={on}
                        className="h-9 w-[26px] shrink-0"
                      />
                      <span
                        className={`flex-1 truncate text-xs leading-tight ${
                          on ? 'font-medium text-white' : 'text-slate-300'
                        }`}
                      >
                        {nombre}
                      </span>
                    </button>

                    {/* Interruptor mostrar / ocultar */}
                    <button
                      onClick={() => (MODELOS_ACUMULATIVOS ? verSistema(s.id) : toggleSistema(s.id))}
                      title={t.mostrarOcultar}
                      aria-pressed={on}
                      className="flex h-5 w-9 shrink-0 items-center rounded-full px-0.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                      style={{ background: on ? s.color : 'rgba(100,116,139,0.5)', justifyContent: on ? 'flex-end' : 'flex-start' }}
                    >
                      <span className="h-4 w-4 rounded-full bg-white shadow" />
                    </button>
                  </div>

                  {/* Fader de opacidad por sistema (siempre visible; tenue si oculto) */}
                  <div className="flex items-center gap-2 px-2 pb-2 pt-1">
                    <span
                      className={`text-[9px] uppercase tracking-wide ${on ? 'text-slate-400' : 'text-slate-600'}`}
                    >
                      {t.opacidadSistema}
                    </span>
                    <input
                      type="range"
                      min="0.1"
                      max="1"
                      step="0.01"
                      value={opacidades[s.id]}
                      disabled={!on}
                      onChange={(e) => setOpacidad(s.id, parseFloat(e.target.value))}
                      aria-label={`${t.opacidadSistema} — ${nombre}`}
                      className={`h-1 flex-1 cursor-pointer ${on ? '' : 'opacity-40'}`}
                      style={{ accentColor: s.color }}
                    />
                    <span
                      className={`w-7 text-right text-[10px] tabular-nums ${on ? 'text-slate-300' : 'text-slate-600'}`}
                    >
                      {Math.round(opacidades[s.id] * 100)}%
                    </span>
                  </div>

                  {/* F2: sub-sistemas viscerales — filtros propios (respiratorio / digestivo /
                      urinario / endócrino) sobre la capa Vísceras. Estilo "10 sistemas" de 3D Atlas. */}
                  {s.id === 'visceras' && on && (
                    <div className="mt-0.5 border-t border-white/5 px-2 pb-2 pt-1.5">
                      <div className="mb-1 flex items-center justify-between">
                        <span className="text-[9px] uppercase tracking-wide text-slate-500">{t.subsistemas}</span>
                        {SUBSISTEMAS.some((ss) => !subVisibles[ss.id]) && (
                          <button
                            onClick={verTodosSubsistemas}
                            className="rounded px-1 text-[9px] text-slate-500 transition hover:bg-white/10 hover:text-slate-300"
                          >
                            {t.todosSistemas}
                          </button>
                        )}
                      </div>
                      <div className="space-y-0.5">
                        {SUBSISTEMAS.map((ss) => {
                          const son = subVisibles[ss.id]
                          const snom = (SUBSISTEMA_NOMBRE[ss.id] && SUBSISTEMA_NOMBRE[ss.id][idioma]) || ss.id
                          return (
                            <button
                              key={ss.id}
                              onClick={() => toggleSubsistema(ss.id)}
                              aria-pressed={son}
                              title={t.mostrarOcultar}
                              className="flex w-full items-center gap-2 rounded-lg px-1.5 py-1 text-left transition hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
                            >
                              <span
                                className="h-2.5 w-2.5 shrink-0 rounded-full border transition"
                                style={{
                                  background: son ? ss.color : 'transparent',
                                  borderColor: son ? ss.color : 'rgba(148,163,184,0.5)',
                                }}
                              />
                              <span
                                className={`flex-1 truncate text-[11px] ${
                                  son ? 'text-slate-200' : 'text-slate-500 line-through decoration-slate-600'
                                }`}
                              >
                                {snom}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {MODELOS_ACUMULATIVOS && (
          <div className="border-t border-white/10 px-3 py-2 text-[10px] leading-tight text-slate-500">
            Cada vista incluye el esqueleto de referencia. Las capas combinables llegan con los
            modelos limpios de Blender.
          </div>
        )}
      </div>
    </div>
  )
}
