import { useStore } from '../store'
import { useEstudioStore } from '../estudioStore'
import { PERMANENT_FDI, CAPAS_DENTALES, DENTAL_T, numeroDiente } from '../data/dental'

export const CREDITO_DENTAL = 'BodyParts3D © DBCLS — CC BY-SA 2.1 JP + Dental Scope contributors (MIT)'

export default function DentalPanel() {
  const idioma = useStore((s) => s.idioma)
  const dental = useEstudioStore((s) => s.dental)
  const setDental = useEstudioStore((s) => s.setDental)
  const t = DENTAL_T[idioma] || DENTAL_T.es
  return (
    <div className="min-h-0 overflow-y-auto space-y-3 px-3 py-2 text-xs text-slate-200">
      <label className="block">{t.numeracion}
        <select className="ml-2 rounded bg-slate-800 p-1" value={dental.numeracion} onChange={(e) => setDental({ numeracion: e.target.value })}>
          <option value="fdi">FDI</option><option value="universal">Universal</option><option value="palmer">Palmer</option>
        </select>
      </label>
      <p aria-live="polite">{dental.fdi ? `${t.diente} ${numeroDiente(dental.fdi, dental.numeracion)}` : t.seleccionar}</p>
      {[true, false].map((superior) => (
        <div key={String(superior)}>
          <p className="mb-1 text-slate-400">{superior ? t.superior : t.inferior}</p>
          <div className="grid grid-cols-8 gap-1">
            {PERMANENT_FDI.filter((fdi) => (fdi < 30) === superior).sort((a, b) => {
              // Orden anatómico visto de frente: derecha del paciente a la izquierda.
              const orden = (n) => [1, 4].includes(Math.floor(n / 10)) ? 8 - n % 10 : 7 + n % 10
              return orden(a) - orden(b)
            }).map((fdi) => (
              <button key={fdi} aria-pressed={dental.fdi === fdi} onClick={() => setDental({ fdi })} className={`rounded px-0.5 py-1 text-[10px] ${dental.fdi === fdi ? 'bg-rose-500/30 text-white' : 'bg-white/5 hover:bg-white/10'}`}>
                {numeroDiente(fdi, dental.numeracion)}
              </button>
            ))}
          </div>
        </div>
      ))}
      <button className="rounded border border-white/10 px-2 py-1" onClick={() => setDental({ fdi: null })}>{t.arcada}</button>
      <fieldset>
        <legend className="mb-1 text-slate-400">{t.capas}</legend>
        {Object.entries(CAPAS_DENTALES).map(([id, capa]) => (
          <label key={id} className="flex items-center gap-2 py-0.5">
            <input type="checkbox" checked={dental.capas[id]} onChange={(e) => setDental({ capas: { ...dental.capas, [id]: e.target.checked } })} />
            <span style={{ color: capa.color }}>●</span>{capa.nombre[idioma] || capa.nombre.es}
          </label>
        ))}
      </fieldset>
      <label className="flex gap-2"><input type="checkbox" checked={dental.corte} onChange={(e) => setDental({ corte: e.target.checked })} />{t.corte}</label>
      <input className="w-full" aria-label={t.corte} type="range" min="-1" max="1" step="0.01" value={dental.pos} disabled={!dental.corte} onChange={(e) => setDental({ pos: Number(e.target.value) })} />
      <label className="block">{t.explosion}
        <input className="w-full" aria-label={t.explosion} type="range" min="0" max="1" step="0.01" value={dental.explosion} onChange={(e) => setDental({ explosion: Number(e.target.value) })} />
      </label>
      <p className="text-[10px] leading-tight text-slate-400">{CREDITO_DENTAL} <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/" target="_blank" rel="noreferrer" className="underline">CC BY-SA 2.1 JP</a></p>
    </div>
  )
}
