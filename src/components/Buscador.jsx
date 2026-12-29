import { useState, useEffect, useMemo, useRef } from 'react'
import indice from '../data/indice.json'
import { traducirEstructura, tieneNombre } from '../data/estructuras'
import { sistemaDe } from '../data/sistemas'
import { T, SISTEMA_NOMBRE } from '../data/i18n'
import { useStore } from '../store'

// Normaliza para buscar: minúsculas, sin acentos, y ligaduras → letras (cœur→coeur,
// Mädchen→madchen, Fuß→fuss) para que "coeur"/"cœur" coincidan en cualquier idioma.
const norm = (t) =>
  (t || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .replace(/ß/g, 'ss')

// Sinónimos de búsqueda: términos genéricos que el alumno escribe pero que el
// modelo solo trae como PARTES (no como un nodo único). Ej.: el "intestino grueso"
// vive como segmentos de colon → buscar "intestino grueso" debe surtirlos. El match
// es contra el nombre TA en inglés / crudo (estable). Mejora la descubribilidad.
const SINONIMOS = [
  { re: /\bcolon\b|caecum|\bcecum\b|\brectum\b|vermiform|ileocec/i, add: 'intestino grueso large intestine' },
  { re: /duodenum|jejunum|\bileum\b|small intestine/i, add: 'intestino delgado small intestine' },
  { re: /\bureter\b|urethra|urinary bladder/i, add: 'vias urinarias tracto urinario' },
  { re: /gallbladder|biliary|cystic duct|hepatic duct/i, add: 'vias biliares' },
  { re: /trachea|bronch|larynx|\blung\b/i, add: 'vias respiratorias aparato respiratorio' },
]

// Entradas precomputadas: el texto de búsqueda incluye los 4 idiomas + TA (+ sinónimos),
// así buscar "femur" / "fémur" / "oberschenkel" / "intestino grueso" funciona. El nombre
// mostrado se calcula en el render según el idioma activo. Dedup por nombre ES.
// Se arma al abrir el buscador por primera vez (son ~5,800 traducciones).
let _entradas = null
function entradas() {
  if (_entradas) return _entradas
  const seen = new Set()
  const arr = []
  for (const it of indice) {
    if (!tieneNombre(it.n)) continue
    const es = traducirEstructura(it.n, 'es')
    const key = es.nombre + '|' + it.s
    if (seen.has(key)) continue
    seen.add(key)
    const en = traducirEstructura(it.n, 'en').nombre
    const fr = traducirEstructura(it.n, 'fr').nombre
    const de = traducirEstructura(it.n, 'de').nombre
    const extra = SINONIMOS.filter((z) => z.re.test(en) || z.re.test(es.ta)).map((z) => z.add).join(' ')
    arr.push({ s: it.s, raw: it.n, busca: norm([es.nombre, en, fr, de, es.ta, extra].join(' ')) })
  }
  _entradas = arr
  return arr
}

export default function Buscador() {
  const [q, setQ] = useState('')
  const [foco, setFoco] = useState(false)
  const irAEstructura = useStore((s) => s.irAEstructura)
  const idioma = useStore((s) => s.idioma)
  const abierto = useStore((s) => s.buscadorAbierto)
  const cerrarBuscador = useStore((s) => s.cerrarBuscador)
  const t = T[idioma] || T.es
  const inputRef = useRef(null)

  // Al abrir: foco automático en el campo. Al cerrar: limpiar.
  useEffect(() => {
    if (abierto) {
      setQ('')
      const id = setTimeout(() => inputRef.current?.focus(), 30)
      return () => clearTimeout(id)
    }
  }, [abierto])

  const nq = norm(q)
  // Primero lo que empieza con lo escrito y, dentro de eso, el nombre más corto (kidney → Kidney).
  const res = useMemo(() => {
    if (nq.trim().length < 2) return []
    return entradas()
      .filter((x) => x.busca.includes(nq))
      .map((x) => ({ ...x, nombre: traducirEstructura(x.raw, idioma).nombre }))
      .sort((a, b) => norm(b.nombre).startsWith(nq) - norm(a.nombre).startsWith(nq) || a.nombre.length - b.nombre.length)
      .slice(0, 12)
  }, [nq, idioma])

  const elegir = (x) => {
    irAEstructura(x.s, x.raw, null)
    setQ('')
    setFoco(false)
    cerrarBuscador()
  }

  // Cerrado = no se monta nada → el modelo queda libre (mejor en móvil/tablet).
  if (!abierto) return null

  return (
    <div className="pointer-events-none absolute left-1/2 top-[var(--barra,4rem)] z-30 w-[22rem] max-w-[88vw] -translate-x-1/2">
      <div className="pointer-events-auto rounded-2xl border border-white/10 bg-slate-900/80 shadow-xl backdrop-blur-md">
        <div className="flex items-center gap-2 px-4 py-2.5">
          <span className="text-slate-400">🔍</span>
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onFocus={() => setFoco(true)}
            onBlur={() => setTimeout(() => setFoco(false), 150)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') cerrarBuscador()
              else if (e.key === 'Enter' && res[0]) elegir(res[0])
            }}
            placeholder={t.buscar}
            aria-label={t.buscar}
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
          />
          <button
            onClick={cerrarBuscador}
            aria-label={t.cerrar}
            className="text-slate-400 transition hover:text-white"
          >
            ✕
          </button>
        </div>
        {nq.trim().length >= 2 && res.length === 0 && (
          <p role="status" className="border-t border-white/10 px-4 py-3 text-sm text-slate-400">{t.sinResultados}</p>
        )}
        {foco && res.length > 0 && (
          <ul className="max-h-72 overflow-y-auto border-t border-white/10 py-1">
            {res.map((x) => {
              const sis = sistemaDe(x.s)
              const sisNombre = (SISTEMA_NOMBRE[x.s] && SISTEMA_NOMBRE[x.s][idioma]) || sis?.nombre
              return (
                <li key={x.s + x.raw}>
                  <button
                    onMouseDown={() => elegir(x)}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left transition hover:bg-white/10"
                  >
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: sis?.color }} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-slate-100">{x.nombre}</span>
                      <span className="block truncate text-[11px] text-slate-500">{sisNombre}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
