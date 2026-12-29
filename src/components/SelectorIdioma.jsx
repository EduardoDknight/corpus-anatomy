import { useStore } from '../store'
import { IDIOMAS } from '../data/i18n'
import Bandera from './Bandera'

// Selector de idioma (ES / EN / FR / DE) con banderas SVG — segmentado, en la barra.
export default function SelectorIdioma() {
  const idioma = useStore((s) => s.idioma)
  const setIdioma = useStore((s) => s.setIdioma)
  return (
    <div className="pointer-events-auto flex items-center gap-0.5 rounded-2xl border border-white/10 bg-slate-900/70 p-1 backdrop-blur-md">
      {IDIOMAS.map((i) => {
        const activo = idioma === i.id
        return (
          <button
            key={i.id}
            onClick={() => setIdioma(i.id)}
            title={i.nombre}
            aria-label={i.nombre}
            aria-pressed={activo}
            className={`flex items-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-semibold transition ${
              activo ? 'bg-white/15 text-white shadow-sm' : 'text-slate-400 hover:bg-white/10 hover:text-slate-200'
            }`}
          >
            <Bandera code={i.id} className={`h-3.5 w-5 transition ${activo ? 'ring-white/40' : 'opacity-60'}`} />
            <span className="hidden min-[1400px]:inline">{i.label}</span>
          </button>
        )
      })}
    </div>
  )
}
