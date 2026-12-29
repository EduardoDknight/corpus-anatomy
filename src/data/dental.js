// Adaptado de Dental Scope (MIT): notación permanente y estilos por tejido.
export const PERMANENT_FDI = [1, 2, 3, 4].flatMap((q) => Array.from({ length: 8 }, (_, i) => q * 10 + i + 1))

function validarFdi(fdi) {
  if (!PERMANENT_FDI.includes(fdi)) throw new RangeError(`FDI permanente inválido: ${fdi}`)
}

export function fdiToUniversal(fdi) {
  validarFdi(fdi)
  const q = Math.floor(fdi / 10)
  const n = fdi % 10
  return [0, 9 - n, 8 + n, 25 - n, 24 + n][q]
}

export function universalToFdi(u) {
  if (!Number.isInteger(u) || u < 1 || u > 32) throw new RangeError(`Universal inválido: ${u}`)
  if (u <= 8) return 19 - u
  if (u <= 16) return 12 + u
  if (u <= 24) return 55 - u
  return 16 + u
}

const PALMER = ['UR', 'UL', 'LL', 'LR']
export function fdiToPalmer(fdi) {
  validarFdi(fdi)
  return PALMER[Math.floor(fdi / 10) - 1] + (fdi % 10)
}

export function palmerToFdi(p) {
  const m = /^(UR|UL|LL|LR)\s*([1-8])$/i.exec(String(p).trim())
  return m ? (PALMER.indexOf(m[1].toUpperCase()) + 1) * 10 + Number(m[2]) : null
}

export function numeroDiente(fdi, sistema) {
  if (sistema === 'universal') return '#' + fdiToUniversal(fdi)
  if (sistema === 'palmer') return fdiToPalmer(fdi)
  return String(fdi)
}

export function capaDeMalla(raw) {
  const n = raw.toLowerCase().replace(/\.\d+$/, '').replace(/_/g, '-')
  if (/^enamel-\d{2}$/.test(n)) return 'esmalte'
  if (/^dentin-(coronal|radicular)-\d{2}$/.test(n)) return 'dentina'
  if (/^cementum-\d{2}$/.test(n)) return 'cemento'
  if (/^pdl-\d{2}$/.test(n)) return 'pdl'
  if (/^pulp-chamber-\d{2}$/.test(n)) return 'pulpa'
  if (/^canal-.+-\d{2}$/.test(n)) return 'conductos'
  return null
}

// cm, eje vertical orientado hacia la corona. Sin frame dental suministrado,
// se usa el eje Y del GLB y la dirección distal según el cuadrante FDI.
export function desplazamientoDental(raw, fdi) {
  const capa = capaDeMalla(raw)
  const axis = fdi < 30 ? -1 : 1
  const dentinaCoronal = /dentin[-_]coronal/i.test(raw)
  const y = { esmalte: 1.05, dentina: dentinaCoronal ? 0.38 : 0, cemento: -0.55, pdl: -1.1, pulpa: 0.12, conductos: 0.12 }[capa] || 0
  const distal = [1, 4].includes(Math.floor(fdi / 10)) ? -1 : 1
  return [capa === 'pulpa' || capa === 'conductos' ? distal * 1.25 : 0, axis * y, 0]
}

export const CAPAS_DENTALES = {
  esmalte: { nombre: { es: 'Esmalte', en: 'Enamel', fr: 'Émail', de: 'Zahnschmelz' }, color: '#ece5d8', roughness: 0.33, clearcoat: 0.12 },
  dentina: { nombre: { es: 'Dentina', en: 'Dentin', fr: 'Dentine', de: 'Dentin' }, color: '#e3c285', roughness: 0.6 },
  cemento: { nombre: { es: 'Cemento', en: 'Cementum', fr: 'Cément', de: 'Zement' }, color: '#c7a071', roughness: 0.75 },
  pdl: { nombre: { es: 'Ligamento periodontal', en: 'Periodontal ligament', fr: 'Ligament parodontal', de: 'Desmodont' }, color: '#d4847d', roughness: 0.6 },
  pulpa: { nombre: { es: 'Pulpa', en: 'Pulp', fr: 'Pulpe', de: 'Pulpa' }, color: '#c9454d', roughness: 0.5 },
  conductos: { nombre: { es: 'Conductos radiculares', en: 'Root canals', fr: 'Canaux radiculaires', de: 'Wurzelkanäle' }, color: '#b83842', roughness: 0.5 },
}

export const DENTAL_T = {
  es: { numeracion: 'Numeración', corte: 'Plano de corte', explosion: 'Vista explotada', arcada: 'Ver arcada', diente: 'Diente', superior: 'Superior', inferior: 'Inferior', seleccionar: 'Selecciona un diente', capas: 'Capas' },
  en: { numeracion: 'Numbering', corte: 'Section plane', explosion: 'Exploded view', arcada: 'Show arches', diente: 'Tooth', superior: 'Upper', inferior: 'Lower', seleccionar: 'Select a tooth', capas: 'Layers' },
  fr: { numeracion: 'Numérotation', corte: 'Plan de coupe', explosion: 'Vue éclatée', arcada: 'Voir les arcades', diente: 'Dent', superior: 'Supérieure', inferior: 'Inférieure', seleccionar: 'Sélectionnez une dent', capas: 'Couches' },
  de: { numeracion: 'Nummerierung', corte: 'Schnittebene', explosion: 'Explosionsansicht', arcada: 'Zahnbögen anzeigen', diente: 'Zahn', superior: 'Oberkiefer', inferior: 'Unterkiefer', seleccionar: 'Zahn auswählen', capas: 'Schichten' },
}
