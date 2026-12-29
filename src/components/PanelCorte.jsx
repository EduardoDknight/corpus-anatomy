import { useStore } from '../store'
import { T } from '../data/i18n'
import { MODELOS_PRO } from '../data/organos'

const EJES = [
  { id: 'x', clave: 'sagital' },
  { id: 'z', clave: 'coronal' },
  { id: 'y', clave: 'axial' },
]
const RANGOS = { x: [-0.5, 0.5], y: [-1, 1], z: [-0.35, 0.35] }

const _EJE_IDX = { x: 0, y: 1, z: 2 }

export default function PanelCorte() {
  const corte = useStore((s) => s.corte)
  const setCorte = useStore((s) => s.setCorte)
  const organo = useStore((s) => s.organo)
  const organoCentro = useStore((s) => s.organoCentro)
  const pelando = useStore((s) => s.profundidad.activa)
  const proRealista = useStore((s) => s.proRealista)
  const t = T[useStore((s) => s.idioma)] || T.es
  const [min, max] = RANGOS[corte.eje] || [-1, 1]

  // En modo órgano el corte arranca centrado EN el órgano (no en el cuerpo) →
  // disección directa de cualquier órgano, esté donde esté. El modelo realista vive en el origen.
  const posCentrada = (eje) =>
    organo && organoCentro && !(proRealista && MODELOS_PRO[organo]) ? organoCentro[_EJE_IDX[eje]] : 0
  const activarCorte = () =>
    setCorte({ activo: !corte.activo, pos: !corte.activo ? posCentrada(corte.eje) : corte.pos })
  const cambiarEje = (eje) => setCorte({ eje, pos: posCentrada(eje) })

  if (organo === 'dientes') return null // los dientes traen su propio plano de corte

  return (
    <div data-tour="corte" className={`pointer-events-none absolute left-3 top-[var(--barra,5rem)] z-20 md:left-4 md:w-60 ${corte.activo ? 'w-60' : 'w-[46vw]'} ${pelando ? 'max-md:hidden' : ''}`}>
      <div className="pointer-events-auto rounded-2xl border border-white/10 bg-slate-900/70 backdrop-blur-md">
        <div className="flex items-center justify-between px-4 py-2.5">
          <span className="text-[13px] font-semibold text-white md:text-sm">{t.corte}</span>
          <button
            onClick={activarCorte}
            aria-label={t.activarCorte}
            aria-pressed={corte.activo}
            className={`flex h-5 w-9 items-center rounded-full px-0.5 transition ${
              corte.activo ? 'justify-end bg-emerald-500/80' : 'justify-start bg-slate-600/70'
            }`}
          >
            <span className="h-4 w-4 rounded-full bg-white" />
          </button>
        </div>
        {corte.activo && (
          <div className="border-t border-white/10 p-3">
            <div className="flex gap-1 rounded-xl bg-slate-800/60 p-1">
              {EJES.map((e) => (
                <button
                  key={e.id}
                  onClick={() => cambiarEje(e.id)}
                  className={`flex-1 rounded-lg px-2 py-1 text-xs font-medium transition ${
                    corte.eje === e.id ? 'bg-red-500/80 text-white' : 'text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {t[e.clave]}
                </button>
              ))}
            </div>
            <input
              type="range"
              min={min}
              max={max}
              step="0.005"
              aria-label={t.posCorte}
              value={corte.pos}
              onChange={(e) => setCorte({ pos: parseFloat(e.target.value) })}
              className="mt-3 w-full accent-red-500"
            />
            <div className="mt-2 flex gap-2">
              <button
                onClick={() => setCorte({ invertir: !corte.invertir })}
                className="flex-1 rounded-lg border border-white/10 px-2 py-1.5 text-xs text-slate-200 transition hover:bg-white/10"
              >
                {t.voltear}
              </button>
              <button
                onClick={() => setCorte({ pos: posCentrada(corte.eje) })}
                className="flex-1 rounded-lg border border-white/10 px-2 py-1.5 text-xs text-slate-200 transition hover:bg-white/10"
              >
                {t.centrar}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
