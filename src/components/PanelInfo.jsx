import { useState, useEffect } from 'react'
import { useStore } from '../store'
import { traducirEstructura } from '../data/estructuras'
import { traducirTejido, T, SISTEMA_NOMBRE, FICHA_LABELS, ORDEN_FICHA, PRONUNCIAR, VOZ_LANG, IDIOMAS } from '../data/i18n'
import { sistemaDe } from '../data/sistemas'
import { fichaDe, cargarFichas, fichasListas } from '../data/fichas'

export const precargar = cargarFichas

export default function PanelInfo() {
  const sel = useStore((s) => s.seleccion)
  const idioma = useStore((s) => s.idioma)
  const multiActivo = useStore((s) => s.multiActivo) // en celular su barra ya da el nombre
  const aisladoEstructura = useStore((s) => s.aisladoEstructura)
  const aislarEstructura = useStore((s) => s.aislarEstructura)
  const verTodoEstructura = useStore((s) => s.verTodoEstructura)
  const limpiarSeleccion = useStore((s) => s.limpiarSeleccion)
  const descCustom = useStore((s) => s.descCustom)
  const setDescCustom = useStore((s) => s.setDescCustom)
  const segundoIdioma = useStore((s) => s.segundoIdioma)
  const setSegundoIdioma = useStore((s) => s.setSegundoIdioma)
  const atenuarFoco = useStore((s) => s.atenuarFoco)
  const toggleAtenuarFoco = useStore((s) => s.toggleAtenuarFoco)
  const pins = useStore((s) => s.pins)
  const pedirPin = useStore((s) => s.pedirPin)
  const quitarPin = useStore((s) => s.quitarPin)

  const [editando, setEditando] = useState(false)
  const [borrador, setBorrador] = useState('')
  const [, setCargadas] = useState('')

  useEffect(() => {
    let vivo = true
    cargarFichas(idioma).catch(() => {}).finally(() => vivo && setCargadas(idioma))
    return () => {
      vivo = false
    }
  }, [idioma])

  // Cerrar el editor al cambiar de estructura o de idioma.
  useEffect(() => {
    setEditando(false)
  }, [sel?.estructuraRaw, idioma])

  if (!sel) return null
  const t = T[idioma] || T.es
  const e = traducirEstructura(sel.estructuraRaw, idioma)
  const tej = traducirTejido(sel.materialRaw, idioma, e.base)
  const sis = sistemaDe(sel.sistema)
  const sistemaNombre =
    (SISTEMA_NOMBRE[sel.sistema] && SISTEMA_NOMBRE[sel.sistema][idioma]) || sis?.nombre || ''
  const propia = (descCustom[idioma] && descCustom[idioma][e.key]) || ''
  const descripcion = propia || e.descripcion || tej.desc || ''
  const aislada = aisladoEstructura === sel.estructuraRaw
  const fijado = pins.some((p) => p.raw === sel.estructuraRaw)
  const ficha = fichasListas(idioma) ? fichaDe(e.key, idioma) : null
  const camposFicha = ficha ? ORDEN_FICHA.filter((c) => ficha[c]) : []
  // Segundo idioma a la vez (R4): nombre en otro idioma bajo el principal.
  const e2 = segundoIdioma && segundoIdioma !== idioma ? traducirEstructura(sel.estructuraRaw, segundoIdioma) : null
  const lang2Label = (IDIOMAS.find((i) => i.id === segundoIdioma) || {}).label || ''

  const abrirEditor = () => {
    setBorrador(propia || e.descripcion || '')
    setEditando(true)
  }
  const guardar = () => {
    setDescCustom(e.key, idioma, borrador)
    setEditando(false)
  }
  const pronunciar = () => {
    try {
      const texto =
        (e.nombre || '')
          .replace(/\s*\([^)]*\)\s*$/, '') // quita "(der.)" etc.
          .replace(/[_]+/g, ' ') // barras bajas → espacio (no leer "guion bajo")
          .replace(/\s+/g, ' ')
          .trim() || e.ta
      const u = new SpeechSynthesisUtterance(texto)
      u.lang = VOZ_LANG[idioma] || 'es-ES'
      window.speechSynthesis.cancel()
      window.speechSynthesis.speak(u)
    } catch (err) {
      /* sin síntesis de voz */
    }
  }

  return (
    <div className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-3 md:justify-end md:p-4 ${multiActivo ? 'max-md:hidden' : ''}`}>
      <div className="pointer-events-auto w-full max-w-lg md:max-w-sm rounded-2xl border border-white/10 bg-slate-900/85 p-4 backdrop-blur-md">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full" style={{ background: sis?.color }} />
              <span className="text-[11px] uppercase tracking-wide text-slate-400">{sistemaNombre}</span>
            </div>
            <div className="mt-1 flex items-center gap-2">
              <h2 className="text-xl font-bold text-white">{e.nombre}</h2>
              <button
                onClick={pronunciar}
                title={PRONUNCIAR[idioma] || PRONUNCIAR.es}
                aria-label={PRONUNCIAR[idioma] || PRONUNCIAR.es}
                className="shrink-0 rounded-full border border-white/10 px-1.5 py-0.5 text-sm text-slate-300 transition hover:bg-white/10"
              >
                🔊
              </button>
            </div>
            {e.hayTrad && <p className="text-sm italic text-slate-400">{e.ta}</p>}
            {e2 && (
              <p className="mt-0.5 text-sm text-sky-300/90">
                <span className="mr-1 rounded bg-sky-500/15 px-1 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-sky-200">
                  {lang2Label}
                </span>
                {e2.nombre}
              </p>
            )}
          </div>
          <button
            onClick={() => limpiarSeleccion()}
            aria-label={t.cerrar}
            className="shrink-0 rounded-full border border-white/10 px-2 py-1 text-xs text-slate-300 transition hover:bg-white/10"
          >
            ✕
          </button>
        </div>

        {editando ? (
          <div className="mt-3">
            <textarea
              value={borrador}
              onChange={(ev) => setBorrador(ev.target.value)}
              rows={4}
              autoFocus
              placeholder={t.descPlaceholder}
              className="w-full resize-none rounded-xl border border-white/15 bg-slate-950/60 p-2 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-red-400/40"
            />
            <div className="mt-2 flex gap-2">
              <button
                onClick={guardar}
                className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-red-500"
              >
                {t.guardar}
              </button>
              <button
                onClick={() => setEditando(false)}
                className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-white/10"
              >
                {t.cancelar}
              </button>
            </div>
          </div>
        ) : (
          descripcion && (
            <p className="mt-2 max-h-32 overflow-y-auto text-sm leading-relaxed text-slate-200">
              {propia && (
                <span className="mr-1 rounded bg-red-500/20 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-red-200">
                  {t.descPropia}
                </span>
              )}
              {descripcion}
            </p>
          )
        )}

        {!editando && (camposFicha.length > 0 || ficha?.clinica) && (
          <div className="mt-2 max-h-24 space-y-1.5 overflow-y-auto pr-1 md:max-h-72">
            {camposFicha.map((c) => (
              <p key={c} className="text-sm leading-snug text-slate-200">
                <span className="font-medium text-slate-400">
                  {(FICHA_LABELS[c] && FICHA_LABELS[c][idioma]) || FICHA_LABELS[c].es}:{' '}
                </span>
                {Array.isArray(ficha[c]) ? ficha[c].join(' · ') : ficha[c]}
              </p>
            ))}
            {ficha?.clinica && (
              <div className="rounded-xl border border-amber-400/20 bg-amber-500/10 p-2 text-sm leading-snug text-amber-100">
                <span className="font-medium text-amber-300">
                  🩺 {(FICHA_LABELS.clinica && FICHA_LABELS.clinica[idioma]) || FICHA_LABELS.clinica.es}:{' '}
                </span>
                {ficha.clinica}
              </div>
            )}
          </div>
        )}

        {tej.nombre !== '—' && (
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-300">
            <span>
              <span className="text-slate-500">{t.tejido}:</span> {tej.nombre}
            </span>
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {aislada ? (
            <button
              onClick={verTodoEstructura}
              className="rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-xs font-medium text-white transition hover:bg-white/20"
            >
              {t.verTodo}
            </button>
          ) : (
            <button
              onClick={() => aislarEstructura(sel.estructuraRaw)}
              className="rounded-xl border border-red-400/30 bg-red-500/20 px-3 py-2 text-xs font-medium text-red-100 transition hover:bg-red-500/30"
            >
              {t.aislar}
            </button>
          )}
          {!editando && (
            <button
              onClick={abrirEditor}
              className="rounded-xl border border-white/10 bg-slate-900/50 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/10"
            >
              {t.editarDesc}
            </button>
          )}
          <button
            onClick={() => (fijado ? quitarPin(sel.estructuraRaw) : pedirPin(sel.estructuraRaw, sel.sistema))}
            title={t.fijarPin}
            aria-pressed={fijado}
            className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
              fijado
                ? 'border-amber-400/40 bg-amber-500/20 text-amber-100'
                : 'border-white/10 bg-slate-900/50 text-slate-300 hover:bg-white/10'
            }`}
          >
            📌
          </button>
          <button
            onClick={toggleAtenuarFoco}
            title={t.atenuarFoco}
            className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
              atenuarFoco
                ? 'border-sky-400/40 bg-sky-500/20 text-sky-100'
                : 'border-white/10 bg-slate-900/50 text-slate-300 hover:bg-white/10'
            }`}
          >
            🔦
          </button>
          <select
            value={segundoIdioma || ''}
            onChange={(ev) => setSegundoIdioma(ev.target.value)}
            title={t.segundoIdioma}
            className="rounded-xl border border-white/10 bg-slate-900/50 px-2 py-2 text-xs text-slate-300 outline-none transition hover:bg-white/10"
          >
            <option value="">🌐 —</option>
            {IDIOMAS.filter((i) => i.id !== idioma).map((i) => (
              <option key={i.id} value={i.id}>
                🌐 {i.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}
