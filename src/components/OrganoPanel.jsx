import { useEffect, useState } from 'react'
import { useStore } from '../store'
import { organoDe, partesDeOrgano, MODELOS_PRO } from '../data/organos'
import { ORGANO_T } from '../data/i18n'
import { useEstudioStore } from '../estudioStore'
import { nombreModelo } from '../data/nombresModelos'
import { PARTES_MODELOS, partesAgrupadas, parteModelo } from '../data/partesModelos'
import DentalPanel from './DentalPanel'

// Panel del órgano en estudio: encabezado + lista de partes (clic = enfocar parte).
export default function OrganoPanel() {
  const organo = useStore((s) => s.organo)
  const setOrgano = useStore((s) => s.setOrgano)
  const limpiarOrgano = useStore((s) => s.limpiarOrgano)
  const irAEstructura = useStore((s) => s.irAEstructura)
  const seleccion = useStore((s) => s.seleccion) // en celular la ficha ocupa este lugar
  const idioma = useStore((s) => s.idioma)
  const latido = useStore((s) => s.latido)
  const toggleLatido = useStore((s) => s.toggleLatido)
  const proRealista = useStore((s) => s.proRealista)
  const setProRealista = useStore((s) => s.setProRealista)
  const seleccionModelo = useEstudioStore((s) => s.seleccionModelo)
  const seleccionarModelo = useEstudioStore((s) => s.seleccionarModelo)
  const token = useStore((s) => s.organoToken)
  const [listaAbierta, setListaAbierta] = useState(false) // sólo en celular: abierta tapa el órgano
  useEffect(() => {
    useEstudioStore.setState({ seleccionModelo: null })
    if (organo === 'dientes') useEstudioStore.getState().setDental({ fdi: null })
  }, [organo, token])
  const t = ORGANO_T[idioma] || ORGANO_T.es
  const LATIDO_T = { es: 'Latido', en: 'Heartbeat', fr: 'Battement', de: 'Herzschlag' }
  const REAL_T = { es: 'Realista', en: 'Realistic', fr: 'Réaliste', de: 'Realistisch' }
  const LISTA_T = { es: 'Estructuras', en: 'Structures', fr: 'Structures', de: 'Strukturen' }
  const PARTES_T = { es: 'Partes', en: 'Parts', fr: 'Parties', de: 'Teile' }

  if (!organo) return null
  const org = organoDe(organo)
  if (!org) return null
  const externas = proRealista && PARTES_MODELOS[organo]
  const partes = externas
    ? partesAgrupadas(organo).map(({ raw }) => ({ raw, nombre: nombreModelo(raw, idioma) }))
    : partesDeOrgano(organo, idioma)
  const nombre = (org.nombre && org.nombre[idioma]) || org.nombre.es
  const proCfg = MODELOS_PRO[organo] // si existe → toggle Realista/Partes + atribución

  return (
    <div className={`pointer-events-none absolute bottom-7 left-3 z-20 md:left-4 ${seleccion ? 'max-md:hidden' : ''}`}>
      <div className="pointer-events-auto flex max-h-[min(72vh,calc(100dvh-var(--barra,5rem)-6rem))] w-60 max-w-[72vw] flex-col overflow-hidden rounded-2xl border border-rose-400/20 bg-slate-900/80 backdrop-blur-md">
        <div className="flex items-center justify-between gap-2 border-b border-white/10 px-3 py-2.5">
          <span className="flex min-w-0 items-center gap-2">
            <span className="text-lg leading-none">{org.icono}</span>
            <span className="truncate text-sm font-bold text-white">{nombre}</span>
          </span>
          <button
            onClick={limpiarOrgano}
            title={t.verTodo}
            className="shrink-0 rounded-full border border-white/10 px-2 py-0.5 text-xs text-slate-300 transition hover:bg-white/10"
          >
            ✕
          </button>
        </div>

        <button
          onClick={() => setOrgano(org.id)}
          className="border-b border-white/10 px-3 py-1.5 text-left text-[11px] font-medium text-rose-200 transition hover:bg-white/5"
        >
          ⤢ {t.verOrgano}
        </button>

        {/* Órganos con modelo realista (MODELOS_PRO): alternar entre el modelo REALISTA
            (CC-BY) y nuestra geometría con PARTES nombradas (estudio). */}
        {proCfg && !proCfg.soloModelo && (
          <div className="flex border-b border-white/10 text-[11px] font-medium">
            <button
              onClick={() => setProRealista(true)}
              aria-pressed={proRealista}
              className={`flex-1 px-2 py-1.5 transition ${
                proRealista ? 'bg-rose-500/25 text-rose-100' : 'text-rose-200 hover:bg-white/5'
              }`}
            >
              ✨ {REAL_T[idioma] || REAL_T.es}
            </button>
            <button
              onClick={() => setProRealista(false)}
              aria-pressed={!proRealista}
              title={t.verOrgano}
              className={`flex-1 border-l border-white/10 px-2 py-1.5 transition ${
                !proRealista ? 'bg-rose-500/25 text-rose-100' : 'text-rose-200 hover:bg-white/5'
              }`}
            >
              🔬 {PARTES_T[idioma] || PARTES_T.es}
            </button>
          </div>
        )}

        {/* Latido: solo el corazón, en modo estudio (anima la geometría; el modelo pro no late). */}
        {organo === 'corazon' && !proRealista && (
          <button
            onClick={toggleLatido}
            aria-pressed={latido}
            className={`flex items-center gap-1.5 border-b border-white/10 px-3 py-1.5 text-left text-[11px] font-medium transition ${
              latido ? 'bg-rose-500/20 text-rose-100' : 'text-rose-200 hover:bg-white/5'
            }`}
          >
            <span className={latido ? 'animate-pulse' : ''}>❤️</span>
            {LATIDO_T[idioma] || LATIDO_T.es}
            <span className="ml-auto text-[10px] text-slate-400">{latido ? 'ON' : 'OFF'}</span>
          </button>
        )}

        {organo === 'dientes' && <DentalPanel />}
        {seleccionModelo?.organo === organo && proRealista && (
          <p aria-live="polite" className="border-b border-white/10 px-3 py-2 text-sm font-medium text-rose-100">
            {nombreModelo(seleccionModelo.raw, idioma)}
          </p>
        )}
        {partes.length > 0 && (
          <button
            onClick={() => setListaAbierta(!listaAbierta)}
            aria-expanded={listaAbierta}
            className="px-3 py-2 text-left text-xs font-medium text-slate-200 transition hover:bg-white/10 md:hidden"
          >
            {listaAbierta ? '▾' : '▸'} {LISTA_T[idioma] || LISTA_T.es} ({partes.length})
          </button>
        )}
        <div className={`min-h-0 flex-1 overflow-y-auto py-1 md:block ${listaAbierta ? '' : 'hidden'}`}>
          {partes.map((p) => {
            const activa = externas ? parteModelo(seleccionModelo?.raw || '') === p.raw : seleccion?.estructuraRaw === p.raw
            return (
              <button
                key={p.raw}
                onClick={() => {
                  setListaAbierta(false)
                  externas ? seleccionarModelo(organo, p.raw) : irAEstructura(p.sistema, p.raw, null)
                }}
                className={`block w-full truncate px-3 py-1.5 text-left text-xs transition ${
                  activa ? 'bg-rose-500/20 font-medium text-white' : 'text-slate-300 hover:bg-white/10'
                }`}
                title={p.nombre}
              >
                {p.nombre}
              </button>
            )
          })}
        </div>

        {proCfg && proRealista && (
          <div className="border-t border-white/10 px-3 py-1 text-[9px] leading-tight text-slate-500">
            {proCfg.credito}
            {proCfg.licencia && <a href={proCfg.licencia} target="_blank" rel="noreferrer" className="ml-1 underline">{proCfg.licenciaNombre}</a>}
          </div>
        )}

        <button
          onClick={limpiarOrgano}
          className="border-t border-white/10 px-3 py-2 text-xs text-slate-300 transition hover:bg-white/10"
        >
          ↺ {t.verTodo}
        </button>
      </div>
    </div>
  )
}
