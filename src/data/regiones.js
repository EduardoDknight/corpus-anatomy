// ──────────────────────────────────────────────────────────────────────────
// CORPUS · Regiones anatómicas (navegación por segmentos)
// ──────────────────────────────────────────────────────────────────────────
// Permite estudiar el cuerpo por segmentos: al elegir una región, se AÍSLA ese
// segmento (se oculta el resto) y la cámara vuela y lo MAGNIFICA.
//
// No hace falta etiquetar las ~1.440 estructuras: cada región se define por un
// PREDICADO ESPACIAL sobre el centro de cada malla, en coordenadas normalizadas
// del bounding box del cuerpo (nx,ny,nz ∈ [-0.5, 0.5], con el cuerpo centrado en
// el origen, Y vertical: ny=+0.5 cabeza, ny=-0.5 pies; nx = lado-lado).
//
// `test(nx,ny,nz)` → ¿esta malla pertenece a la región? (usado para aislar)
// `foco` → caja (fracciones del bbox) a la que vuela la cámara (magnificar).
// El predicado puede ser un "anillo" (ambos brazos) aunque la caja de foco sea
// un AABB — por eso van separados.
// ──────────────────────────────────────────────────────────────────────────

export const REGIONES = [
  {
    id: 'cabeza',
    nombre: { es: 'Cabeza y cuello', en: 'Head & neck', fr: 'Tête et cou', de: 'Kopf & Hals' },
    emoji: '🧠',
    test: (x, y) => y > 0.3,
    foco: { x: [-0.5, 0.5], y: [0.27, 0.5], z: [-0.5, 0.5] },
  },
  {
    id: 'tronco',
    nombre: { es: 'Tronco', en: 'Trunk', fr: 'Tronc', de: 'Rumpf' },
    emoji: '🦴',
    test: (x, y) => Math.abs(x) < 0.2 && y > -0.07 && y < 0.31,
    foco: { x: [-0.26, 0.26], y: [-0.07, 0.31], z: [-0.5, 0.5] },
  },
  {
    id: 'miembros_sup',
    nombre: { es: 'Miembros superiores', en: 'Upper limbs', fr: 'Membres supérieurs', de: 'Obere Gliedmaßen' },
    emoji: '💪',
    test: (x, y) => Math.abs(x) > 0.13 && y > -0.13 && y < 0.34,
    foco: { x: [-0.5, 0.5], y: [-0.13, 0.34], z: [-0.5, 0.5] },
  },
  {
    id: 'miembros_inf',
    nombre: { es: 'Miembros inferiores', en: 'Lower limbs', fr: 'Membres inférieurs', de: 'Untere Gliedmaßen' },
    emoji: '🦵',
    test: (x, y) => y < -0.04,
    foco: { x: [-0.5, 0.5], y: [-0.5, -0.02], z: [-0.5, 0.5] },
  },
]

export const regionDe = (id) => REGIONES.find((r) => r.id === id)
