// Banderas SVG reales (no emoji: Windows no renderiza emojis de bandera).
// Español → México (no España). viewBox 0 0 24 16, se recorta con rounded.

function MX() {
  return (
    <svg viewBox="0 0 24 16" className="h-full w-full">
      <rect width="8" height="16" x="0" fill="#006847" />
      <rect width="8" height="16" x="8" fill="#ffffff" />
      <rect width="8" height="16" x="16" fill="#ce1126" />
      {/* emblema simplificado (distingue de Italia) */}
      <circle cx="12" cy="8" r="1.9" fill="none" stroke="#7a5230" strokeWidth="0.7" />
      <circle cx="12" cy="8" r="0.7" fill="#5b3a1a" />
    </svg>
  )
}

function US() {
  const stripes = []
  const h = 16 / 7
  for (let i = 0; i < 7; i++) {
    stripes.push(<rect key={i} x="0" y={i * h} width="24" height={h} fill={i % 2 === 0 ? '#b22234' : '#ffffff'} />)
  }
  const stars = [
    [1.6, 1.4],
    [4, 1.4],
    [6.4, 1.4],
    [2.8, 3],
    [5.2, 3],
    [1.6, 4.6],
    [4, 4.6],
    [6.4, 4.6],
    [2.8, 6.4],
    [5.2, 6.4],
  ]
  return (
    <svg viewBox="0 0 24 16" className="h-full w-full">
      {stripes}
      <rect x="0" y="0" width="10" height={(16 * 4) / 7} fill="#3c3b6e" />
      {stars.map(([cx, cy], k) => (
        <circle key={k} cx={cx} cy={cy} r="0.45" fill="#ffffff" />
      ))}
    </svg>
  )
}

function FR() {
  return (
    <svg viewBox="0 0 24 16" className="h-full w-full">
      <rect width="8" height="16" x="0" fill="#0055a4" />
      <rect width="8" height="16" x="8" fill="#ffffff" />
      <rect width="8" height="16" x="16" fill="#ef4135" />
    </svg>
  )
}

function DE() {
  return (
    <svg viewBox="0 0 24 16" className="h-full w-full">
      <rect width="24" height="5.34" y="0" fill="#000000" />
      <rect width="24" height="5.34" y="5.33" fill="#dd0000" />
      <rect width="24" height="5.34" y="10.66" fill="#ffce00" />
    </svg>
  )
}

const FLAGS = { es: MX, en: US, fr: FR, de: DE }

export default function Bandera({ code, className = '' }) {
  const Flag = FLAGS[code]
  if (!Flag) return null
  return (
    <span
      className={`inline-block overflow-hidden rounded-[3px] ring-1 ring-black/20 ${className}`}
      aria-hidden="true"
    >
      <Flag />
    </span>
  )
}
