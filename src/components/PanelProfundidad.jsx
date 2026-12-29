import { useStore } from '../store'
import { ORDEN_PROFUNDIDAD, PROFUNDIDAD_MAX, sistemaDe } from '../data/sistemas'
import { PROFUNDIDAD_T, NIVEL_PROFUNDIDAD } from '../data/i18n'

// Deslizador de PROFUNDIDAD (peel estilo Essential Anatomy). Vertical: arriba =
// superficie (músculo), abajo = profundo (hueso). Mientras está activo MANDA
// sobre las capas vía el store (capasPorProfundidad). Cero cambios al render 3D.
export default function PanelProfundidad() {
  const prof = useStore((s) => s.profundidad)
  const setProfundidad = useStore((s) => s.setProfundidad)
  const toggleProfundidad = useStore((s) => s.toggleProfundidad)
  const idioma = useStore((s) => s.idioma)
  const t = PROFUNDIDAD_T[idioma] || PROFUNDIDAD_T.es

  const niveles = ORDEN_PROFUNDIDAD // externo → interno
  // Nivel "activo" = la capa más externa que queda visible (redondeo del frente).
  const nivelActivo = Math.round(prof.valor)

  return (
    <div className="pointer-events-none absolute left-3 top-1/2 z-20 -translate-y-1/2 md:left-4">
      <div className="pointer-events-auto flex flex-col items-stretch gap-2 rounded-2xl border border-white/10 bg-slate-900/75 p-2.5 backdrop-blur-md">
        <button
          onClick={toggleProfundidad}
          title={t.ayuda}
          className={`rounded-xl px-2.5 py-1.5 text-[11px] font-semibold transition ${
            prof.activa
              ? 'bg-red-600 text-white hover:bg-red-500'
              : 'border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
          }`}
        >
          {prof.activa ? `▾ ${t.salir}` : `⧉ ${t.activar}`}
        </button>

        {prof.activa && (
          <div className="flex items-stretch gap-2 pt-0.5">
            {/* Slider: range horizontal rotado 90° → arriba=0 (superficie), abajo=máx (hueso).
                Patrón rotate más fiable entre navegadores que appearance:slider-vertical. */}
            <div className="relative" style={{ width: 22, height: 176 }}>
              <input
                type="range"
                min="0"
                max={PROFUNDIDAD_MAX}
                step="0.01"
                value={prof.valor}
                onChange={(e) => setProfundidad(parseFloat(e.target.value))}
                aria-label={t.titulo}
                className="cursor-pointer accent-red-500"
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  width: 176,
                  transform: 'translate(-50%, -50%) rotate(90deg)',
                }}
              />
            </div>

            {/* Etiquetas de nivel (clic = saltar a ese nivel) */}
            <div className="relative flex h-44 flex-col justify-between py-0.5">
              {niveles.map((id, i) => {
                const sis = sistemaDe(id)
                const lab = (NIVEL_PROFUNDIDAD[id] && NIVEL_PROFUNDIDAD[id][idioma]) || NIVEL_PROFUNDIDAD[id].es
                const activo = i === nivelActivo
                return (
                  <button
                    key={id}
                    onClick={() => setProfundidad(i)}
                    className={`flex items-center gap-1.5 rounded-lg px-1.5 py-0.5 text-left text-[11px] transition ${
                      activo ? 'bg-white/15 font-semibold text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ background: sis?.color, opacity: activo ? 1 : 0.5 }}
                    />
                    {lab}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
