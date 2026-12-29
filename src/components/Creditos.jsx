import { useStore } from '../store'
import { T } from '../data/i18n'
import { BIBLIO_T } from '../data/bibliografia'

export default function Creditos() {
  const abrirBiblio = useStore((s) => s.abrirBiblio)
  const idioma = useStore((s) => s.idioma)
  const tb = BIBLIO_T[idioma] || BIBLIO_T.es
  return (
    <div className="pointer-events-none absolute bottom-2 left-3 z-10 max-w-[95vw] text-[10px] leading-tight text-slate-500">
      <span className="pointer-events-auto">
        {(T[idioma] || T.es).modelos}:{' '}
        <a className="underline hover:text-slate-300" href="https://github.com/Z-Anatomy" target="_blank" rel="noreferrer">
          Z-Anatomy
        </a>{' '}
        / BodyParts3D · CC BY-SA 4.0 ·{' '}
        <button
          onClick={abrirBiblio}
          className="underline transition hover:text-slate-300"
          aria-label={tb.titulo}
        >
          {tb.boton}
        </button>
      </span>
    </div>
  )
}
