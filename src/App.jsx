import { useEffect, lazy, Suspense } from 'react'
import { useProgress } from '@react-three/drei'
import Escena from './components/Escena'
import BarraSuperior from './components/BarraSuperior'
import Buscador from './components/Buscador'
import PanelCapas from './components/PanelCapas'
import PanelProfundidad from './components/PanelProfundidad'
import RegionNav from './components/RegionNav'
import PanelCorte from './components/PanelCorte'
import QuizPanel from './components/QuizPanel'
import RecorridoLanzador from './components/RecorridoLanzador'
import RecorridoPanel from './components/RecorridoPanel'
import OrganoLanzador from './components/OrganoLanzador'
import OrganoPanel from './components/OrganoPanel'
import PinsBar from './components/PinsBar'
import MultiBar from './components/MultiBar'
import BookmarksPanel from './components/BookmarksPanel'
import Bienvenida from './components/Bienvenida'
import Tour from './components/Tour'
import Creditos from './components/Creditos'
import BibliografiaPanel from './components/BibliografiaPanel'
import ErrorBoundary from './components/ErrorBoundary'
import { useStore } from './store'
import { T, IDIOMAS } from './data/i18n'
import { webglDisponible } from './utils/device'

const ModoEspejo = lazy(() => import('./components/ModoEspejo'))
// La ficha arrastra las 175 fichas clínicas: se descarga aparte, ya con el cuerpo en pantalla.
const cargarPanelInfo = () => import('./components/PanelInfo')
const PanelInfo = lazy(cargarPanelInfo)

const WEBGL_OK = webglDisponible()

function Cargando({ progress, t }) {
  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-slate-950/80 backdrop-blur-sm">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-red-500" />
      <p className="text-sm text-slate-300">{t.cargando}{progress > 0 && ` ${Math.round(progress)}%`}</p>
    </div>
  )
}

function SinWebGL({ t }) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950 p-6 text-center text-slate-100">
      <div className="max-w-md">
        <div className="mb-3 text-4xl">📵</div>
        <h1 className="mb-2 text-lg font-semibold">{t.sinWebglTit}</h1>
        <p className="text-sm text-slate-400">
          {t.sinWebgl}
        </p>
      </div>
    </div>
  )
}

function GLPerdido({ t }) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-6 text-center text-slate-100 backdrop-blur-sm">
      <div className="max-w-md">
        <div className="mb-3 text-4xl">🧠</div>
        <h1 className="mb-2 text-lg font-semibold">{t.glPerdidoTit}</h1>
        <p className="mb-4 text-sm text-slate-400">
          {t.glPerdido}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-500"
        >
          {t.recargar}
        </button>
      </div>
    </div>
  )
}

export default function App() {
  const modoPresentacion = useStore((s) => s.modoPresentacion)
  const quizActivo = useStore((s) => s.quiz.activo)
  const recorridoActivo = useStore((s) => s.recorrido.activo)
  const organoActivo = useStore((s) => s.organo)
  const glPerdido = useStore((s) => s.glPerdido)
  const espejo = useStore((s) => s.espejo)
  const idioma = useStore((s) => s.idioma)
  const { active, progress } = useProgress()
  const t = T[idioma] || T.es

  useEffect(() => {
    document.documentElement.lang = IDIOMAS.some((i) => i.id === idioma) ? idioma : 'es'
    document.title = 'CORPUS · ' + t.marca.replace(' · ', ' — ')
  }, [idioma, t])

  // Adelanta la ficha cuando el modelo ya cargó, para que el primer clic no espere.
  useEffect(() => {
    if (active) return
    const id = setTimeout(() => cargarPanelInfo().then((m) => m.precargar(idioma)).catch(() => {}), 1500)
    return () => clearTimeout(id)
  }, [active, idioma])

  // Empuja a R3F a re-medir el contenedor (algunos entornos no disparan el ResizeObserver inicial).
  useEffect(() => {
    const fire = () => window.dispatchEvent(new Event('resize'))
    const ids = [setTimeout(fire, 60), setTimeout(fire, 300), setTimeout(fire, 1200)]
    return () => ids.forEach(clearTimeout)
  }, [])

  // Atajos de teclado.
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target.tagName
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return
      const st = useStore.getState()
      if (st.tourActivo) return // el tour maneja sus propias teclas (←/→/Esc)
      if (st.espejo) {
        // En el espejo sólo cuenta Esc: primero cierra la ficha, luego sale.
        if (e.key === 'Escape') st.seleccion ? st.limpiarSeleccion() : st.cerrarEspejo()
        return
      }
      if (e.key === 'Escape') {
        if (st.mostrarAyuda) st.cerrarAyuda()
        else if (st.buscadorAbierto) st.cerrarBuscador()
        else if (st.organoAbierto) st.cerrarOrganos()
        else if (st.recorrido.abierto) st.cerrarRecorridos()
        else if (st.recorrido.activo) st.salirRecorrido()
        else if (st.quiz.activo) st.terminarQuiz()
        else if (st.organo) st.limpiarOrgano()
        else st.limpiarSeleccion()
      } else if (e.key === '/' && !st.quiz.activo && !st.recorrido.activo) {
        e.preventDefault()
        st.toggleBuscador()
      } else if (st.recorrido.activo && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        st.pasoRecorrido(e.key === 'ArrowRight' ? 1 : -1)
      } else if (e.key === 'r' || e.key === 'R') st.resetVista()
      else if (e.key === 'f' || e.key === 'F') st.toggleFps()
      else if (e.key === 'e' || e.key === 'E') {
        if (!st.quiz.activo) st.iniciarQuiz()
      } else if (e.key === '?') st.iniciarTour()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div
      className={`relative h-dvh w-screen overflow-hidden bg-slate-950 text-slate-100 ${
        modoPresentacion ? 'text-[1.05rem]' : ''
      }`}
    >
      {/* Fondo estudio: degradado radial sutil (más claro al centro, donde está el cuerpo). */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(115% 85% at 50% 32%, #1b2740 0%, #111a2b 45%, #0a0f1a 72%, #06090f 100%)',
        }}
      />
      {WEBGL_OK && espejo ? (
        <ErrorBoundary>
          <Suspense fallback={null}><ModoEspejo /></Suspense>
          <Suspense fallback={null}><PanelInfo /></Suspense>
        </ErrorBoundary>
      ) : WEBGL_OK ? (
        <ErrorBoundary>
          <Escena />
          <BarraSuperior />
          {!quizActivo && !recorridoActivo && <Buscador />}
          {!quizActivo && !recorridoActivo && !organoActivo && <PanelCapas />}
          {!quizActivo && !recorridoActivo && !organoActivo && <PanelProfundidad />}
          {!quizActivo && !recorridoActivo && !organoActivo && <RegionNav />}
          {!quizActivo && !recorridoActivo && <PanelCorte />}
          {!quizActivo && !recorridoActivo && <Suspense fallback={null}><PanelInfo /></Suspense>}
          <QuizPanel />
          <RecorridoLanzador />
          <RecorridoPanel />
          <OrganoLanzador />
          {!quizActivo && !recorridoActivo && <OrganoPanel />}
          {!quizActivo && !recorridoActivo && <PinsBar />}
          {!quizActivo && !recorridoActivo && <MultiBar />}
          {!quizActivo && !recorridoActivo && <BookmarksPanel />}
          <Creditos />
          <BibliografiaPanel />
          <Bienvenida />
          <Tour />
        </ErrorBoundary>
      ) : (
        <SinWebGL t={t} />
      )}
      {glPerdido && <GLPerdido t={t} />}
      {active && <Cargando progress={progress} t={t} />}
    </div>
  )
}
