import { useStore } from '../store'
import { REGIONES } from '../data/regiones'
import { REGION_T } from '../data/i18n'

// Navegador de REGIONES: estudiar el cuerpo por segmentos. Al elegir una región
// se aísla ese segmento (CuerpoGLTF) y la cámara vuela y lo magnifica (Escena).
export default function RegionNav() {
  const region = useStore((s) => s.region)
  const setRegion = useStore((s) => s.setRegion)
  const limpiarRegion = useStore((s) => s.limpiarRegion)
  const pelando = useStore((s) => s.profundidad.activa)
  const idioma = useStore((s) => s.idioma)
  const t = REGION_T[idioma] || REGION_T.es

  return (
    <div className={`pointer-events-none absolute bottom-7 left-3 z-20 md:left-4 ${pelando ? 'max-md:hidden' : ''}`}>
      <div className="pointer-events-auto w-44 max-w-[60vw] overflow-hidden rounded-2xl border border-white/10 bg-slate-900/75 backdrop-blur-md">
        <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-slate-300">
          {t.titulo}
        </div>
        <div className="space-y-1 px-2 pb-2">
          {REGIONES.map((r) => {
            const on = region === r.id
            return (
              <button
                key={r.id}
                onClick={() => setRegion(r.id)}
                title={t.ayuda}
                className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs transition ${
                  on ? 'bg-red-600 font-medium text-white' : 'text-slate-200 hover:bg-white/10'
                }`}
              >
                <span className="text-sm leading-none">{r.emoji}</span>
                <span className="flex-1">{(r.nombre && r.nombre[idioma]) || r.nombre.es}</span>
              </button>
            )
          })}
          {region && (
            <button
              onClick={limpiarRegion}
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-slate-300 transition hover:bg-white/10"
            >
              ↺ {t.verTodo}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
