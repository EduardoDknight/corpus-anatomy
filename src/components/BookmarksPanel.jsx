import { useState } from 'react'
import { useStore } from '../store'
import { BOOKMARK_T, T } from '../data/i18n'

// Panel de VISTAS GUARDADAS (F3). Una "vista" = cámara + capas + opacidades +
// sub-sistemas + selección. Guardar captura el estado actual; restaurar lo reaplica.
// Toggle desde la barra superior (🔖). Persistido en localStorage.
export default function BookmarksPanel() {
  const abierto = useStore((s) => s.bmAbierto)
  const bookmarks = useStore((s) => s.bookmarks)
  const pedirGuardarBookmark = useStore((s) => s.pedirGuardarBookmark)
  const restaurarBookmark = useStore((s) => s.restaurarBookmark)
  const eliminarBookmark = useStore((s) => s.eliminarBookmark)
  const renombrarBookmark = useStore((s) => s.renombrarBookmark)
  const toggleBookmarks = useStore((s) => s.toggleBookmarks)
  const idioma = useStore((s) => s.idioma)
  const tb = BOOKMARK_T[idioma] || BOOKMARK_T.es
  const [editId, setEditId] = useState(null)
  const [editNombre, setEditNombre] = useState('')

  if (!abierto) return null

  const commitRename = () => {
    if (editId) renombrarBookmark(editId, editNombre)
    setEditId(null)
  }

  return (
    <div className="pointer-events-none absolute left-3 top-[var(--barra,5rem)] z-30 w-64 max-w-[78vw] md:left-4">
      <div className="pointer-events-auto overflow-hidden rounded-2xl border border-white/10 bg-slate-900/85 shadow-xl shadow-black/30 backdrop-blur-md">
        <div className="flex items-center justify-between px-3.5 py-2.5">
          <span className="text-sm font-semibold text-white">🔖 {tb.titulo}</span>
          <button
            onClick={toggleBookmarks}
            aria-label={(T[idioma] || T.es).cerrar}
            className="rounded-lg px-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            ✕
          </button>
        </div>
        <div className="border-t border-white/10 p-2">
          <button
            onClick={pedirGuardarBookmark}
            className="mb-2 w-full rounded-lg bg-red-500/20 px-3 py-1.5 text-xs font-medium text-red-100 transition hover:bg-red-500/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
          >
            ＋ {tb.guardar}
          </button>
          {bookmarks.length === 0 ? (
            <p className="px-1 py-2 text-[11px] leading-snug text-slate-400">{tb.vacio}</p>
          ) : (
            <ul className="max-h-[46vh] space-y-0.5 overflow-y-auto">
              {bookmarks.map((b) => (
                <li key={b.id} className="group flex items-center gap-1 rounded-lg px-1 hover:bg-white/[0.05]">
                  {editId === b.id ? (
                    <input
                      autoFocus
                      value={editNombre}
                      onChange={(e) => setEditNombre(e.target.value)}
                      onBlur={commitRename}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitRename()
                        if (e.key === 'Escape') setEditId(null)
                      }}
                      className="min-w-0 flex-1 rounded bg-slate-800 px-2 py-1 text-xs text-white outline-none ring-1 ring-white/20"
                    />
                  ) : (
                    <button
                      onClick={() => restaurarBookmark(b.id)}
                      title={tb.restaurar}
                      className="min-w-0 flex-1 truncate py-1.5 pl-1 text-left text-xs text-slate-200 transition hover:text-white"
                    >
                      {b.nombre}
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setEditId(b.id)
                      setEditNombre(b.nombre)
                    }}
                    aria-label={tb.renombrar}
                    title={tb.renombrar}
                    className="rounded px-1 text-slate-500 opacity-0 transition hover:text-white group-hover:opacity-100"
                  >
                    ✎
                  </button>
                  <button
                    onClick={() => eliminarBookmark(b.id)}
                    aria-label={tb.eliminar}
                    title={tb.eliminar}
                    className="rounded px-1 text-slate-500 opacity-0 transition hover:text-rose-300 group-hover:opacity-100"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
