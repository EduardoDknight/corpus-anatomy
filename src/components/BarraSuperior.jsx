import { useLayoutEffect, useRef } from 'react'
import { useStore } from '../store'
import { T, RECORRIDO_T, ORGANO_T, MULTI_T, BOOKMARK_T } from '../data/i18n'
import SelectorIdioma from './SelectorIdioma'

const VISTAS = [
  ['frente', 'frente'],
  ['espalda', 'espalda'],
  ['lado', 'lateral'],
  ['tres', null],
]

// Contenedor segmentado reutilizable (mismo lenguaje visual en toda la barra).
function Grupo({ children }) {
  return (
    <div className="pointer-events-auto flex items-center gap-0.5 rounded-2xl border border-white/10 bg-slate-900/70 p-1 backdrop-blur-md">
      {children}
    </div>
  )
}

export default function BarraSuperior() {
  const setVista = useStore((s) => s.setVista)
  const resetVista = useStore((s) => s.resetVista)
  const modoPresentacion = useStore((s) => s.modoPresentacion)
  const setModoPresentacion = useStore((s) => s.setModoPresentacion)
  const mostrarFps = useStore((s) => s.mostrarFps)
  const toggleFps = useStore((s) => s.toggleFps)
  const iniciarQuiz = useStore((s) => s.iniciarQuiz)
  const quizActivo = useStore((s) => s.quiz.activo)
  const recorridoActivo = useStore((s) => s.recorrido.activo)
  const abrirRecorridos = useStore((s) => s.abrirRecorridos)
  const abrirOrganos = useStore((s) => s.abrirOrganos)
  const abrirEspejo = useStore((s) => s.abrirEspejo)
  const toggleBuscador = useStore((s) => s.toggleBuscador)
  const buscadorAbierto = useStore((s) => s.buscadorAbierto)
  const iniciarTour = useStore((s) => s.iniciarTour)
  const multiActivo = useStore((s) => s.multiActivo)
  const toggleMulti = useStore((s) => s.toggleMulti)
  const bmAbierto = useStore((s) => s.bmAbierto)
  const toggleBookmarks = useStore((s) => s.toggleBookmarks)
  const idioma = useStore((s) => s.idioma)
  const t = T[idioma] || T.es
  const tr = RECORRIDO_T[idioma] || RECORRIDO_T.es
  const to = ORGANO_T[idioma] || ORGANO_T.es
  const tmu = MULTI_T[idioma] || MULTI_T.es
  const tbm = BOOKMARK_T[idioma] || BOOKMARK_T.es

  // Los paneles cuelgan de la barra: su alto cambia con el ancho y el idioma.
  const barra = useRef(null)
  useLayoutEffect(() => {
    const medir = () => document.documentElement.style.setProperty('--barra', barra.current.offsetHeight + 'px')
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(barra.current)
    return () => ro.disconnect()
  }, [])

  const itemBase =
    'rounded-xl px-2.5 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30'

  return (
    <div ref={barra} data-corpus-bar className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-2 p-3 md:gap-3 md:p-4">
      {/* Marca */}
      <div className="pointer-events-auto flex items-center gap-2.5 rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-2 backdrop-blur-md">
        <span className="h-6 w-1 rounded-full bg-gradient-to-b from-red-500 to-red-700" />
        <div>
          <div className="text-lg font-bold leading-none tracking-tight text-white">CORPUS</div>
          <div className="mt-1 whitespace-nowrap text-[10px] uppercase tracking-[0.2em] text-slate-400 md:hidden min-[1400px]:block">
            {t.marca}
          </div>
        </div>
      </div>

      {/* En el celular, examen y recorridos necesitan el alto para el cuerpo. */}
      <div className={`${quizActivo || recorridoActivo ? 'hidden' : 'contents'} flex-wrap items-center justify-end gap-2 md:flex`}>
        <SelectorIdioma />

        {/* Buscar (colapsable: no tapa el modelo en reposo) */}
        <Grupo>
          <button
            data-tour="buscar"
            onClick={toggleBuscador}
            aria-label={t.buscar}
            aria-pressed={buscadorAbierto}
            className={`${itemBase} ${
              buscadorAbierto ? 'bg-white/15 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            🔍
          </button>
        </Grupo>

        {/* Vistas de cámara */}
        <Grupo>
          {VISTAS.map(([id, clave]) => (
            <button
              key={id}
              onClick={() => setVista(id)}
              className={`${itemBase} text-slate-300 hover:bg-white/10 hover:text-white`}
            >
              {clave ? t[clave] : '¾'}
            </button>
          ))}
        </Grupo>

        {/* Acciones primarias de estudio */}
        <Grupo>
          <button
            data-tour="organos"
            onClick={abrirOrganos}
            className={`${itemBase} bg-rose-500/15 text-rose-200 hover:bg-rose-500/25`}
          >
            ❤️ {to.boton}
          </button>
          {typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia && (
            <button
              onClick={abrirEspejo}
              className={`${itemBase} bg-violet-500/15 text-violet-200 hover:bg-violet-500/25`}
            >
              📷 {{ es: 'Espejo', en: 'Mirror', fr: 'Miroir', de: 'Spiegel' }[idioma] || 'Espejo'}
            </button>
          )}
          <button
            data-tour="recorridos"
            onClick={abrirRecorridos}
            className={`${itemBase} bg-sky-500/15 text-sky-200 hover:bg-sky-500/25`}
          >
            🎒 {tr.boton}
          </button>
          <button
            data-tour="examen"
            onClick={() => !quizActivo && iniciarQuiz()}
            className={`${itemBase} bg-red-500/15 text-red-200 hover:bg-red-500/25`}
          >
            {t.examen}
          </button>
        </Grupo>

        {/* Herramientas */}
        <Grupo>
          <button onClick={resetVista} className={`${itemBase} text-slate-300 hover:bg-white/10 hover:text-white`}>
            {t.reiniciar}
          </button>
          <button
            onClick={toggleMulti}
            aria-pressed={multiActivo}
            title={tmu.titulo}
            className={`${itemBase} ${
              multiActivo ? 'bg-indigo-500/25 text-indigo-200' : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            ⧉ {tmu.boton}
          </button>
          <button
            onClick={toggleBookmarks}
            aria-pressed={bmAbierto}
            title={tbm.titulo}
            aria-label={tbm.titulo}
            className={`${itemBase} ${
              bmAbierto ? 'bg-amber-500/20 text-amber-200' : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            🔖
          </button>
          <button
            onClick={() => setModoPresentacion(!modoPresentacion)}
            aria-pressed={modoPresentacion}
            className={`${itemBase} ${
              modoPresentacion ? 'bg-red-500/20 text-red-200' : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            {t.modoMesa}
          </button>
          <button
            onClick={toggleFps}
            aria-pressed={mostrarFps}
            className={`hidden min-[1400px]:inline-block ${itemBase} ${
              mostrarFps ? 'bg-emerald-500/20 text-emerald-200' : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            FPS
          </button>
          <button
            data-tour="ayuda"
            onClick={iniciarTour}
            aria-label={t.tutorial}
            title={t.tutorial}
            className={`${itemBase} font-bold text-slate-300 hover:bg-white/10 hover:text-white`}
          >
            ?
          </button>
        </Grupo>
      </div>
    </div>
  )
}
