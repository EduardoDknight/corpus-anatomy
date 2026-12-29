// ──────────────────────────────────────────────────────────────────────────
// CORPUS · Vistas de órganos (estudio detallado de los órganos clave)
// ──────────────────────────────────────────────────────────────────────────
// los órganos más estudiados en medicina/enfermería
// muy detallados. Cada "órgano" aísla su grupo de estructuras dentro de un
// sistema, enfoca la cámara y lista sus partes para estudiarlas una a una.
//
// Pertenencia por NOMBRE (regex de palabra clave), acotada al `sistema` del
// órgano → sin contaminación cruzada (ej. /ventricle/ en 'nervioso' = ventrículos
// cerebrales; en 'cardiovascular' = ventrículos cardíacos). Z-Anatomy ya trae el
// detalle; aquí solo se agrupa.
// ──────────────────────────────────────────────────────────────────────────
import indice from './indice.json'
import { traducirEstructura } from './estructuras'

export const ORGANOS = [
  {
    id: 'reproductor_femenino',
    nombre: { es: 'Aparato reproductor femenino', en: 'Female reproductive system', fr: 'Appareil reproducteur féminin', de: 'Weibliche Fortpflanzungsorgane' },
    icono: '♀️', sistemas: [], incluye: [],
  },
  {
    id: 'craneo',
    nombre: { es: 'Cráneo', en: 'Skull', fr: 'Crâne', de: 'Schädel' },
    icono: '💀', sistemas: ['esqueletico'],
    incluye: [/frontal/i, /parietal/i, /temporal/i, /occipital/i, /sphenoid/i, /ethmoid/i, /maxilla/i, /mandib/i, /zygomatic/i, /palatine/i, /nasal/i, /lacrimal/i, /vomer/i, /tooth|teeth/i],
  },
  {
    id: 'dientes',
    nombre: { es: 'Dientes', en: 'Teeth', fr: 'Dents', de: 'Zähne' },
    icono: '🦷', sistemas: [], incluye: [],
  },
  {
    id: 'corazon',
    nombre: { es: 'Corazón', en: 'Heart', fr: 'Cœur', de: 'Herz' },
    icono: '❤️',
    sistemas: ['cardiovascular'],
    incluye: [/heart/i, /ventricle/i, /atrium/i, /valve/i, /leaflet/i, /papillary/i, /coronary/i, /\bchord/i, /septum/i],
  },
  {
    id: 'cerebro',
    nombre: { es: 'Cerebro', en: 'Brain', fr: 'Cerveau', de: 'Gehirn' },
    icono: '🧠',
    sistemas: ['nervioso'],
    incluye: [
      /cerebr/i, /cerebell/i, /\bbrain/i, /thalamus/i, /pons/i, /midbrain/i, /medulla/i, /ventricle/i,
      /\blobe/i, /gyrus/i, /hippocamp/i, /callosum/i, /nucleus/i, /colliculus/i, /amygdal/i, /fornix/i,
      /insula/i, /putamen/i, /pallidus/i, /capsule/i, /aqueduct/i, /tentorium/i, /mamillary/i, /choroid/i,
      /septum/i, /commissure/i, /hypophysis/i, /fourth_ventricle|third_ventricle/i,
    ],
  },
  {
    id: 'ojo',
    nombre: { es: 'Ojo y vía óptica', en: 'Eye & optic pathway', fr: 'Œil et voie optique', de: 'Auge & Sehbahn' },
    icono: '👁️',
    sistemas: ['muscular', 'nervioso'],
    incluye: [/cornea/i, /sclera/i, /optic/i, /cilia/i, /eyeball/i, /lacrimal/i, /nasolacrimal/i],
  },
  {
    id: 'pulmones',
    nombre: { es: 'Pulmones', en: 'Lungs', fr: 'Poumons', de: 'Lungen' },
    icono: '💨',
    sistemas: ['visceras'],
    incluye: [/lung/i, /\blobe/i, /bronch/i, /trachea/i],
  },
  {
    id: 'higado',
    nombre: { es: 'Hígado', en: 'Liver', fr: 'Foie', de: 'Leber' },
    icono: '🟤',
    sistemas: ['visceras'],
    incluye: [/liver/i, /hepatic/i, /gallbladder/i, /biliary/i],
  },
  {
    id: 'rinones',
    nombre: { es: 'Riñones y vías urinarias', en: 'Kidneys & urinary tract', fr: 'Reins et voies urinaires', de: 'Nieren & Harnwege' },
    icono: '💧',
    sistemas: ['visceras'],
    incluye: [/kidney/i, /renal/i, /ureter/i, /bladder/i, /suprarenal/i, /adrenal/i, /urethra/i],
  },
  {
    id: 'digestivo',
    nombre: { es: 'Aparato digestivo', en: 'Digestive tract', fr: 'Appareil digestif', de: 'Verdauungstrakt' },
    icono: '🍎',
    sistemas: ['visceras'],
    incluye: [/stomach/i, /intestine/i, /colon/i, /duoden/i, /oesophag|esophag/i, /pancrea/i, /rectum/i, /spleen/i, /appendix/i, /mesocolon/i],
  },
  {
    id: 'glandulas',
    nombre: { es: 'Glándulas', en: 'Glands', fr: 'Glandes', de: 'Drüsen' },
    icono: '🩸',
    sistemas: ['visceras', 'nervioso'],
    incluye: [/gland/i, /hypophysis/i, /thymus/i, /pancrea/i, /prostate/i, /seminal/i, /suprarenal/i],
  },
]

// ──────────────────────────────────────────────────────────────────────────
// MODELOS REALISTAS por órgano (patrón "CorazonPro"). Cada órgano con entrada
// aquí muestra el toggle ✨ Realista / 🔬 Partes en su panel: Realista = modelo
// CC-BY/CC0 UV-texturizado (PBR, una sola malla, modo presentación); Partes =
// la geometría Z-Anatomy nombrada (modo estudio). Sin entrada → solo Partes.
// `archivo` vive en public/models/ (gitignored, se distribuye por deploy);
// `credito` es la atribución obligatoria que se muestra en el panel.
// ──────────────────────────────────────────────────────────────────────────
export const MODELOS_PRO = {
  reproductor_femenino: {
    archivo: ['uterus-female', 'ovary-female-left', 'ovary-female-right', 'fallopian-tube-female-left', 'fallopian-tube-female-right', 'pelvis-female'].map((n) => 'hra/' + n + '.glb'),
    escala: 0.32, soloModelo: true, seleccionable: true,
    licencia: 'https://creativecommons.org/licenses/by/4.0/', licenciaNombre: 'CC BY 4.0',
    credito: 'Human Reference Atlas, NIH HuBMAP — Browne K., Schlehlein H. 2024 — CC BY 4.0',
  },
  craneo: { licencia: 'https://creativecommons.org/licenses/by-sa/', licenciaNombre: 'CC BY-SA', archivo: 'craneo_open3d.glb', escala: 0.32, seleccionable: true, credito: 'Open3DModel — Skull, English labels — Open3D project, G.J.R. Maat, LUMC, E. Lee et al. — CC BY-SA' },
  corazon: { archivo: 'corazon_pro.glb', escala: 0.32, credito: '“Realistic Human Heart” · neshallads · CC BY 4.0' },
  rinones: { archivo: 'rinon_pro.glb', escala: 0.32, credito: '“Human Kidney” · neshallads · CC BY 4.0' },
  pulmones: { archivo: 'pulmones_pro.glb', escala: 0.32, credito: '“Realistic Human Lungs” · neshallads · CC BY 4.0' },
}

export const organoDe = (id) => ORGANOS.find((o) => o.id === id)

// ¿El nombre (crudo o saneado) pertenece al órgano?
export function perteneceAOrgano(org, rawName, nodeName) {
  const t = (rawName || '') + ' ' + (nodeName || '')
  return org.incluye.some((re) => re.test(t))
}

// Lista de partes del órgano (estructuras únicas, traducidas) para el panel.
const _CACHE = {}
export function partesDeOrgano(orgId, lang = 'es') {
  const org = organoDe(orgId)
  if (!org) return []
  const ckey = orgId + '|' + lang
  if (_CACHE[ckey]) return _CACHE[ckey]
  const seen = new Set()
  const arr = []
  for (const it of indice) {
    if (!org.sistemas.includes(it.s)) continue
    if (!perteneceAOrgano(org, it.r, it.n)) continue
    const e = traducirEstructura(it.n, lang)
    if (seen.has(e.nombre)) continue
    seen.add(e.nombre)
    arr.push({ raw: it.n, nombre: e.nombre, sistema: it.s })
  }
  arr.sort((a, b) => a.nombre.localeCompare(b.nombre, lang))
  _CACHE[ckey] = arr
  return arr
}
