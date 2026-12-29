import { Component } from 'react'
import { useStore } from '../store'
import { T } from '../data/i18n'

// Red de seguridad: cualquier error de render (p. ej. al cargar un modelo o crear el
// contexto 3D) deja de ser una "pantalla en blanco" y muestra un mensaje accionable
// + el detalle del error (para diagnosticar, sobre todo en móvil).
export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('CORPUS · error de render:', error, info)
  }

  render() {
    if (!this.state.error) return this.props.children
    const t = T[useStore.getState().idioma] || T.es
    const msg = String(this.state.error?.message || this.state.error || 'Error')
    return (
      <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950 p-6 text-slate-100">
        <div className="max-w-md text-center">
          <div className="mb-3 text-4xl">⚠️</div>
          <h1 className="mb-2 text-lg font-semibold">{t.errorTit}</h1>
          <p className="mb-4 text-sm text-slate-400">
            {t.error}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-500"
          >
            {t.recargar}
          </button>
          <details className="mt-4 text-left text-[11px] text-slate-500">
            <summary className="cursor-pointer">{t.detalle}</summary>
            <pre className="mt-2 overflow-auto whitespace-pre-wrap break-words">{msg}</pre>
          </details>
        </div>
      </div>
    )
  }
}
