import { useStore } from '../store'
import { BIBLIO_SECCIONES, BIBLIO_T } from '../data/bibliografia'

export default function BibliografiaPanel() {
  const abierto = useStore((s) => s.mostrarBiblio)
  const cerrar = useStore((s) => s.cerrarBiblio)
  const idioma = useStore((s) => s.idioma)
  const tb = BIBLIO_T[idioma] || BIBLIO_T.es
  if (!abierto) return null

  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      onClick={cerrar}
      role="dialog"
      aria-modal="true"
      aria-label={tb.titulo}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/10 bg-slate-900/95 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-lg font-bold tracking-tight text-white">{tb.titulo}</div>
            <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-red-400">CORPUS</div>
          </div>
          <button
            onClick={cerrar}
            aria-label={tb.cerrar}
            className="shrink-0 rounded-full px-2.5 py-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            ✕
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-300">{tb.intro}</p>

        <div className="mt-5 space-y-4">
          {BIBLIO_SECCIONES.map((sec) => (
            <div key={sec.id}>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {tb[sec.tituloKey] || sec.tituloKey}
              </div>
              <ul className="mt-1.5 space-y-1.5">
                {sec.entradas.map((e, i) => (
                  <li key={i} className="rounded-xl bg-white/5 px-3 py-2 text-[13px] leading-snug text-slate-300">
                    {typeof e.texto === 'string' ? e.texto : e.texto[idioma] || e.texto.es}
                    {e.url && (
                      <>
                        {' '}
                        <a
                          href={e.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-sky-300 underline underline-offset-2 hover:text-sky-200"
                        >
                          {e.url.replace(/^https?:\/\//, '')}
                        </a>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p className="mt-5 text-[11px] leading-relaxed text-slate-500">{tb.nota}</p>

        <button
          onClick={cerrar}
          className="mt-5 w-full rounded-2xl bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10"
        >
          {tb.cerrar}
        </button>
      </div>
    </div>
  )
}
