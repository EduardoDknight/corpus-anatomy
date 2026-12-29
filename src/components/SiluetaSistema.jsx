// Icono de "ubicación" por sistema (estilo Essential Anatomy): una silueta
// humana + un acento de color que muestra DÓNDE vive ese sistema en el cuerpo.
// Comunica de un vistazo "esto es la cabeza/columna" vs "el tórax" vs "todo el
// cuerpo", sin etiquetas. Puro SVG (sin assets).
//
// Cada sistema lleva su COLOR (identidad consistente con el fader/interruptor):
//   - sistemas de todo el cuerpo (esquelético, muscular) → silueta entera teñida
//   - sistemas localizados → silueta tenue teñida + ACENTO sólido en su zona
//     (corazón en el tórax, cabeza+columna, bloque tóraco-abdominal)

// Silueta base (de frente, brazos abiertos, piernas separadas). viewBox 0 0 40 88.
const CUERPO =
  'M20 23c-3.3 0-6 2.7-6 6v2l-9 4c-1.2.5-1.7 1.9-1.2 3.1.5 1.2 1.9 1.7 3.1 1.2l7.1-3.1v3l-3 22c-.3 2 1.2 3.8 3.2 3.8 1.6 0 3-1.2 3.2-2.8l1.6-12 1.6 12c.2 1.6 1.6 2.8 3.2 2.8 2 0 3.5-1.8 3.2-3.8l-3-22v-3l7.1 3.1c1.2.5 2.6 0 3.1-1.2.5-1.2 0-2.6-1.2-3.1l-9-4v-2c0-3.3-2.7-6-6-6z'

const TIPO = {
  esqueletico: 'full',
  muscular: 'full',
  cardiovascular: 'chest',
  nervioso: 'neuro',
  visceras: 'abdomen',
}

export default function SiluetaSistema({ id, color = '#e5e7eb', activo = false, className = '' }) {
  const tipo = TIPO[id] || 'full'
  const full = tipo === 'full'
  // Tinte de toda la silueta con el color del sistema (identidad). Fuerte para
  // sistemas de cuerpo entero; suave (de fondo) para los localizados.
  const tinteOp = full ? (activo ? 0.92 : 0.55) : activo ? 0.3 : 0.16
  const acentoOp = activo ? 1 : 0.6

  return (
    <svg viewBox="0 0 40 88" className={className} aria-hidden="true">
      {/* Silueta base, teñida con el color del sistema */}
      <g style={{ color }}>
        <circle cx="20" cy="12" r="8" fill="currentColor" opacity={tinteOp} />
        <path d={CUERPO} fill="currentColor" opacity={tinteOp} />
      </g>

      {/* Acento sólido de ubicación (solo sistemas localizados) */}
      {!full && (
        <g style={{ color }} opacity={acentoOp}>
          {tipo === 'chest' && (
            // Corazón centrado en el tórax (+ esbozo de grandes vasos)
            <>
              <rect x="18.8" y="24" width="2.4" height="6" rx="1.2" fill="currentColor" />
              <path
                d="M20 41c-3.4-2.7-7.4-5.2-7.4-9.3 0-2.5 2-4.2 4.1-4.2 1.5 0 2.7.8 3.3 1.9.6-1.1 1.8-1.9 3.3-1.9 2.1 0 4.1 1.7 4.1 4.2 0 4.1-4 6.6-7.4 9.3z"
                fill="currentColor"
              />
            </>
          )}
          {tipo === 'neuro' && (
            // Encéfalo (cabeza) + médula/columna + raíces
            <>
              <circle cx="20" cy="12" r="6.6" fill="currentColor" />
              <rect x="18.4" y="21" width="3.2" height="35" rx="1.6" fill="currentColor" />
              <rect x="12" y="33" width="7" height="2.2" rx="1.1" fill="currentColor" transform="rotate(24 15 34)" />
              <rect x="21" y="33" width="7" height="2.2" rx="1.1" fill="currentColor" transform="rotate(-24 25 34)" />
            </>
          )}
          {tipo === 'abdomen' && (
            // Bloque tóraco-abdominal (vísceras)
            <rect x="11.5" y="27" width="17" height="27" rx="7" fill="currentColor" />
          )}
        </g>
      )}
    </svg>
  )
}
