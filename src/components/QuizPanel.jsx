import { useEffect, useState } from 'react'
import { useStore } from '../store'
import { SISTEMAS } from '../data/sistemas'
import { traducirEstructura } from '../data/estructuras'
import { QUIZ, SISTEMA_NOMBRE } from '../data/i18n'
import { NIVELES } from '../data/examen'

export default function QuizPanel() {
  const quiz = useStore((s) => s.quiz)
  const idioma = useStore((s) => s.idioma)
  const responder = useStore((s) => s.responderQuiz)
  const siguiente = useStore((s) => s.siguienteQuiz)
  const elegir = useStore((s) => s.elegirQuiz)
  const salir = useStore((s) => s.terminarQuiz)
  const cambiarSistema = useStore((s) => s.cambiarSistemaQuiz)
  const cambiarNivel = useStore((s) => s.cambiarNivelQuiz)
  const reiniciarProgreso = useStore((s) => s.reiniciarProgreso)

  // Al responder se explica la estructura con su ficha, que se descarga aparte.
  const [fichas, setFichas] = useState(null)
  useEffect(() => {
    if (!quiz.activo) return
    let vivo = true
    import('../data/fichas')
      .then((m) => m.cargarFichas(idioma).then(() => vivo && setFichas({ de: m.fichaDe })))
      .catch(() => {})
    return () => {
      vivo = false
    }
  }, [quiz.activo, idioma])

  if (!quiz.activo) return null
  const q = QUIZ[idioma] || QUIZ.es
  if (quiz.resumen) return <Resultados quiz={quiz} q={q} idioma={idioma} />
  const nombreDe = (raw) => traducirEstructura(raw, idioma).nombre
  const localizar = quiz.nivel === 'avanzado'
  const pedida = traducirEstructura(quiz.raw, idioma)
  const explicacion = pedida.descripcion || (quiz.estado && fichas?.de(pedida.key, idioma)?.clinica)
  const respuesta = localizar ? pedida.nombreBase : pedida.nombre
  const { total, dominadas, vistas } = quiz.stats || { total: 0, dominadas: 0, vistas: 0 }
  const vistasPct = total ? Math.round((vistas / total) * 100) : 0

  const colorOpcion = (raw) => {
    if (!quiz.estado && raw === quiz.elegido) return 'border-sky-400/60 bg-sky-500/25 text-sky-50'
    if (!quiz.estado) return 'border-white/10 bg-white/5 text-slate-100 hover:bg-white/15'
    if (raw === quiz.raw) return 'border-emerald-400/50 bg-emerald-500/25 text-emerald-100'
    if (raw === quiz.elegido) return 'border-red-400/50 bg-red-500/25 text-red-100'
    return 'border-white/10 bg-white/5 text-slate-400'
  }

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center p-3 md:p-4">
      <div data-panel-inferior className="pointer-events-auto w-full max-w-xl rounded-2xl border border-white/10 bg-slate-900/90 p-4 shadow-xl backdrop-blur-md">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-red-500/20 px-2 py-1 text-xs font-bold uppercase tracking-wide text-red-200">
              {q.titulo}
            </span>
            <select
              value={quiz.sistema}
              onChange={(e) => cambiarSistema(e.target.value)}
              aria-label={q.sistema}
              className="rounded-lg border border-white/10 bg-slate-800 px-2 py-1 text-xs text-slate-200 outline-none"
            >
              {SISTEMAS.map((s) => (
                <option key={s.id} value={s.id}>
                  {(SISTEMA_NOMBRE[s.id] && SISTEMA_NOMBRE[s.id][idioma]) || s.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-3">
            {quiz.racha >= 2 && (
              <span className="text-sm font-medium text-amber-300" title={q.racha}>
                🔥 {quiz.racha}
              </span>
            )}
            <span className="text-sm font-medium text-slate-200">
              {quiz.puntaje}/{quiz.total}
            </span>
            <button
              onClick={salir}
              className="rounded-full border border-white/10 px-2 py-1 text-xs text-slate-300 transition hover:bg-white/10"
            >
              {q.salir}
            </button>
          </div>
        </div>

        <div role="group" aria-label={q.nivel} className="mt-2.5 flex gap-1 rounded-xl bg-slate-800/60 p-1">
          {NIVELES.map((n) => (
            <button
              key={n}
              onClick={() => cambiarNivel(n)}
              aria-pressed={quiz.nivel === n}
              className={`flex-1 rounded-lg px-2 py-1 text-xs font-medium transition ${
                quiz.nivel === n ? 'bg-red-500/80 text-white' : 'text-slate-300 hover:bg-white/10'
              }`}
            >
              {q[n]}
            </button>
          ))}
        </div>

        {/* Barra de progreso (repetición espaciada): cobertura = estructuras practicadas.
            La parte clara = practicadas; ✓N = dominadas (5 aciertos seguidos). */}
        <div className="mt-2.5 flex items-center gap-2">
          <span className="whitespace-nowrap text-[11px] text-slate-400">{q.progresoTit}</span>
          <div
            className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10"
            title={`${vistas}/${total} ${q.repaso} · ${dominadas} ${q.dominadas}`}
          >
            <div
              className="h-full rounded-full bg-emerald-400 transition-all"
              style={{ width: `${vistasPct}%` }}
            />
          </div>
          <span className="whitespace-nowrap text-[11px] font-medium text-slate-300">
            {vistas}/{total}
            {dominadas > 0 && <span className="ml-1 text-emerald-300">✓{dominadas}</span>}
          </span>
          <button
            onClick={() => window.confirm(q.confirmaReinicio) && reiniciarProgreso()}
            aria-label={q.reiniciarProg}
            title={q.reiniciarProg}
            className="shrink-0 rounded-full border border-white/10 px-1.5 py-0.5 text-[11px] text-slate-400 transition hover:bg-white/10 hover:text-slate-200"
          >
            ↺
          </button>
        </div>

        <div className="mt-3 flex items-center gap-2">
          {localizar ? (
            <p className="text-base text-slate-200">
              {q.localiza} <strong className="font-semibold text-white">{respuesta}</strong>
            </p>
          ) : (
            <p className="text-sm text-slate-300">{q.pregunta}</p>
          )}
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide ${
              quiz.esNuevo ? 'bg-sky-500/20 text-sky-200' : 'bg-amber-500/20 text-amber-200'
            }`}
          >
            {quiz.esNuevo ? q.nuevo : q.repaso}
          </span>
        </div>

        {localizar && !quiz.estado && (
          <div className="mt-2 flex items-center justify-between gap-3">
            <p className="text-xs text-slate-400">
              {q.tocaModelo} {pedida.lado && quiz.equivalentes.length > 1 && q.cualquierLado}
              {/\b(left|right)\b/.test(pedida.key) && q.ladoCuerpo}
            </p>
            <button
              onClick={() => responder(null)}
              className="shrink-0 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-200 transition hover:bg-white/15"
            >
              {q.noEncuentro}
            </button>
          </div>
        )}

        <div className="mt-2 grid grid-cols-2 gap-2">
          {quiz.opciones.map((o) => (
            <button
              key={o.raw}
              disabled={!!quiz.estado}
              onClick={() => elegir(o.raw)}
              aria-pressed={o.raw === quiz.elegido}
              className={`rounded-xl border px-3 py-2.5 text-left text-[13px] leading-tight transition sm:text-sm ${colorOpcion(o.raw)}`}
            >
              {nombreDe(o.raw)}
            </button>
          ))}
        </div>

        {quiz.elegido && !quiz.estado && (
          <div role="group" aria-label={q.seguridad} className="mt-3 flex flex-wrap items-center justify-end gap-2">
            <span className="mr-auto w-full text-sm text-slate-200 sm:w-auto">{q.seguridad}</span>
            <button
              onClick={() => responder(quiz.elegido, false)}
              className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-slate-100 transition hover:bg-white/15"
            >
              {q.inseguro}
            </button>
            <button
              onClick={() => responder(quiz.elegido, true)}
              className="rounded-xl border border-sky-400/50 bg-sky-500/25 px-3 py-2 text-sm font-medium text-sky-50 transition hover:bg-sky-500/40"
            >
              {q.seguro}
            </button>
          </div>
        )}

        <div role="status">
        {quiz.estado && (
          <div className="mt-3 flex items-center justify-between gap-3">
            <span
              className={`text-sm font-medium ${
                quiz.estado === 'acierto' ? 'text-emerald-300' : 'text-red-300'
              }`}
            >
              {quiz.estado === 'acierto' && q.correcto}
              {quiz.estado === 'fallo' && !localizar && `✗ ${q.era} ${respuesta}`}
              {quiz.estado === 'fallo' && localizar && (
                <>
                  ✗ {quiz.elegido && `${q.tocaste} ${nombreDe(quiz.elegido)}. `}
                  <span className="text-emerald-300">{q.aqui}</span>
                </>
              )}
              {quiz.estado === 'fallo' && quiz.historial.at(-1)?.seguro && (
                <span className="mt-1 block text-xs font-normal text-amber-200">{q.enganosa}</span>
              )}
              {explicacion && (
                <span className="mt-1 block text-xs font-normal leading-snug text-slate-300">{explicacion}</span>
              )}
            </span>
            <button
              onClick={siguiente}
              className="shrink-0 rounded-xl border border-emerald-400/40 bg-emerald-500/25 px-4 py-2 text-sm font-medium text-emerald-100 transition hover:bg-emerald-500/35"
            >
              {q.siguiente}
            </button>
          </div>
        )}
        </div>
      </div>
    </div>
  )
}

// Compara lo que el estudiante creía saber con lo que sabía, y manda a la ficha de lo que falló.
function Resultados({ quiz, q, idioma }) {
  const seguir = useStore((s) => s.siguienteQuiz)
  const cerrar = useStore((s) => s.salirQuiz)
  const repasar = useStore((s) => s.repasarDeQuiz)
  const nombre = (raw) => traducirEstructura(raw, idioma).nombre
  const seguras = quiz.historial.filter((h) => h.seguro)
  const fallas = quiz.historial.filter((h) => !h.ok)
  const lista = (titulo, items, color) =>
    items.length > 0 && (
      <div className="mt-3">
        <h3 className={`text-xs font-semibold ${color}`}>{titulo}</h3>
        <ul className="mt-1.5 flex flex-col gap-1.5">
          {items.map((h, i) => (
            <li key={i}>
              <button
                onClick={() => repasar(h.sistema, h.raw)}
                className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left text-sm text-white transition hover:bg-white/15"
              >
                {nombre(h.raw)} <span className="text-slate-300">· {h.elegido ? `${q.elegiste} ${nombre(h.elegido)}` : q.sinHallar}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    )

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center p-3 md:p-4">
      <div data-panel-inferior className="pointer-events-auto max-h-[60vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-slate-900/90 p-4 shadow-xl backdrop-blur-md">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-base font-semibold text-white">{q.resultados}</h2>
          <span className="text-sm text-slate-200">
            {quiz.historial.length - fallas.length}/{quiz.historial.length}
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-200">
          {seguras.length
            ? q.calibracion.replace('{a}', seguras.filter((h) => h.ok).length).replace('{b}', seguras.length)
            : q.sinSeguras}
        </p>
        {!fallas.length && <p className="mt-1 text-sm text-emerald-300">{q.sinFallas}</p>}
        {lista(q.repasaPrimero, fallas.filter((h) => h.seguro), 'text-amber-200')}
        {lista(q.otrasFalladas, fallas.filter((h) => !h.seguro), 'text-slate-300')}
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={cerrar} className="rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10">
            {q.cerrar}
          </button>
          <button onClick={seguir} className="rounded-xl border border-emerald-400/40 bg-emerald-500/25 px-4 py-2 text-sm font-medium text-emerald-100 transition hover:bg-emerald-500/35">
            {q.seguir}
          </button>
        </div>
      </div>
    </div>
  )
}
