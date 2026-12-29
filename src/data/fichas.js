// ──────────────────────────────────────────────────────────────────────────
// CORPUS · Fichas clínicas estructuradas (estructuras mayores)
// ──────────────────────────────────────────────────────────────────────────
// Datos anatómicos ESTÁNDAR (Terminologia Anatomica / textos clásicos) + un
// recuadro "En la clínica" con enfoque en enfermería (inyección IM, accesos
// venosos, pulsos, reflejos, lesiones frecuentes) — el diferenciador de CORPUS.
// Clave = base en minúsculas (igual que FRASES). Contenido en español; el docente
// amplía/traduce con el editor de descripción personalizada. NO se inventan datos.
// ──────────────────────────────────────────────────────────────────────────

// Busca una clave tolerando el sufijo " muscle" (los nodos a veces lo traen y
// otras no): "deltoid" ↔ "deltoid muscle". Devuelve la CLAVE existente (no el objeto)
// → fichaDe superpone la traducción del idioma activo sobre la ficha ES de esa clave.
const claveFicha = (k) =>
  (FICHAS[k] && k) ||
  (FICHAS[k + ' muscle'] && k + ' muscle') ||
  (FICHAS[k.replace(/ muscle$/, '')] && k.replace(/ muscle$/, '')) ||
  null

// Traducción de VALORES por idioma (mismas claves+campos que FICHAS; los campos no
// traducidos —o las fichas ausentes— caen a ES). EN+FR+DE completos = 175/175 (2026-06-15).
// Cada idioma se descarga sólo cuando se usa: llamar a cargarFichas antes de fichaDe.
const TRAD = {}
const CARGA = {
  en: () => import('./fichas_en').then((m) => m.FICHAS_EN),
  fr: () => import('./fichas_fr').then((m) => m.FICHAS_FR),
  de: () => import('./fichas_de').then((m) => m.FICHAS_DE),
}
export const fichasListas = (idioma) => !CARGA[idioma] || !!TRAD[idioma]
export async function cargarFichas(idioma) {
  if (!fichasListas(idioma)) TRAD[idioma] = await CARGA[idioma]()
}

// Claves de FICHAS ordenadas de más larga a más corta (para el fallback por
// sufijo "… of <estructura>"). Memoizado; se calcula en la 1.ª llamada (FICHAS
// ya existe en runtime).
let _clavesOrdenadas = null
function clavesPorLongitud() {
  if (!_clavesOrdenadas) _clavesOrdenadas = Object.keys(FICHAS).sort((a, b) => b.length - a.length)
  return _clavesOrdenadas
}

// Vértebras numeradas del modelo (c1..c7, t1..t12, l1..l5) → su ficha genérica.
// C1 = atlas, C2 = axis; el resto, la ficha de su región.
function claveVertebra(k) {
  const m = k.match(/^([ctl])(\d{1,2})$/)
  if (!m) return null
  const n = Number(m[2])
  let kk = null
  if (m[1] === 'c') kk = n === 1 ? 'atlas' : n === 2 ? 'axis' : 'cervical vertebra'
  else if (m[1] === 't') kk = 'thoracic vertebra'
  else if (m[1] === 'l') kk = 'lumbar vertebra'
  return kk && FICHAS[kk] ? kk : null
}

// Resuelve la CLAVE canónica (ES) de una estructura. Tolerante a cómo nombra el
// modelo los nodos: lateralidad ("left internal jugular vein"), ordinales ("1st rib"
// → rib), "body of X", región de la aorta ("abdominal aorta" → aorta) y cabezas/
// porciones musculares (heredan la del músculo padre). Vértebras c#/t#/l# → genérica.
function resolverClaveFicha(key) {
  if (!key) return null
  const k = String(key).toLowerCase().trim()
  // Candidatos de MÁS a MENOS específico (el primero que exista gana).
  const cands = []
  const add = (s) => {
    s = s && s.trim()
    if (s && !cands.includes(s)) cands.push(s)
  }
  add(k)
  // Cabezas / porciones musculares: "lateral head of (the) …", "acromial part of …"
  add(
    k.replace(
      /^(long|short|lateral|medial|anterior|posterior|superficial|deep|transverse|oblique|straight|acromial|clavicular|scapular|spinal|sternocostal|abdominal|descending|ascending|upper|lower) (head|part|belly|portion|fibers|fibres) of (the )?/,
      ''
    )
  )
  add(k.replace(/^(head|part|belly) of (the )?/, ''))
  // "body/head/neck/shaft/base of X" → X (p.ej. "body of sternum" → sternum)
  add(k.replace(/^(body|head|neck|shaft|base) of (the )?/, ''))
  // Lateralidad inicial: "left internal jugular vein" → "internal jugular vein"
  add(k.replace(/^(right|left)\s+/, ''))
  // Costillas/estructuras ordinales: "1st rib", "2d rib", "12th rib" → "rib"
  add(k.replace(/^\d+\s*(st|nd|rd|th|d)\s+/, ''))
  // Adjetivo regional de la aorta (el menos específico → al final):
  // "abdominal/ascending/thoracic/descending aorta" → "aorta"
  add(k.replace(/^(abdominal|thoracic|ascending|descending)\s+/, ''))
  for (const c of cands) {
    const ck = claveFicha(c)
    if (ck) return ck
  }
  // Vértebras numeradas (c3, t7, l4…) y atlas/axis (c1/c2).
  const vk = claveVertebra(k)
  if (vk) return vk
  // Último recurso: una sub-parte "… of <estructura mayor>" hereda la ficha de
  // esa estructura. Ej.: "anterior papillary muscle of right ventricle" → ventrículo
  // derecho; "inferior lobe of right lung" → pulmón. Se prueba de la clave más larga
  // a la más corta para preferir la coincidencia más específica.
  for (const F of clavesPorLongitud()) {
    if (k.endsWith(' ' + F)) return F
  }
  // Vísceras con sufijo de segmento entre paréntesis: "… of liver (vi)".
  const mvisc = k.match(/ of (liver|lung|kidney|stomach|spleen|pancreas|heart)\b/)
  if (mvisc && FICHAS[mvisc[1]]) return mvisc[1]
  return null
}

// Devuelve la ficha de una estructura en el IDIOMA pedido. Resuelve la clave (ES =
// canónica) y superpone la traducción de valores campo a campo; lo no traducido cae
// a ES. idioma='es' → exactamente la ficha ES (cero regresión).
export function fichaDe(key, idioma = 'es') {
  const ck = resolverClaveFicha(key)
  if (!ck) return null
  const base = FICHAS[ck]
  const trad = idioma !== 'es' && TRAD[idioma] ? TRAD[idioma][ck] : null
  return trad ? { ...base, ...trad } : base
}

export const FICHAS = {
  // ── HUESOS ──
  femur: {
    tipo: 'Hueso largo',
    etimologia: 'Del latín femur, «muslo».',
    articula: ['Acetábulo del coxal (articulación de la cadera)', 'Tibia y rótula (rodilla)'],
    relieves: ['Cabeza', 'Cuello', 'Trocánter mayor y menor', 'Cóndilos medial y lateral'],
    clinica:
      'La fractura de cuello femoral es muy frecuente en personas mayores con osteoporosis; por su vascularización puede provocar necrosis avascular de la cabeza femoral.',
  },
  humerus: {
    tipo: 'Hueso largo',
    etimologia: 'Del latín umerus (humerus), «hombro».',
    articula: ['Escápula (hombro)', 'Radio y cúbito (codo)'],
    relieves: ['Cabeza', 'Cuello quirúrgico', 'Tróclea y cóndilo', 'Epicóndilos medial y lateral'],
    clinica:
      'Fractura del cuello quirúrgico → riesgo de lesión del nervio axilar. El nervio radial discurre por el surco radial: una fractura diafisaria puede causar “muñeca caída”.',
  },
  tibia: {
    tipo: 'Hueso largo',
    etimologia: 'Del latín tibia, «flauta»: según la explicación tradicional, se tallaban flautas de este hueso en animales (su origen último es incierto).',
    articula: ['Fémur (rodilla)', 'Peroné', 'Astrágalo (tobillo)'],
    relieves: ['Meseta tibial', 'Tuberosidad anterior', 'Maléolo medial'],
    clinica:
      'Su cara medial y su borde anterior son subcutáneos → fracturas a menudo expuestas. La tuberosidad tibial es referencia para la inyección intraósea de urgencia.',
  },
  fibula: {
    tipo: 'Hueso largo',
    etimologia: 'Del latín fibula, «hebilla, broche»: junto a la tibia dibujaba la figura de un imperdible.',
    articula: ['Tibia', 'Astrágalo (maléolo lateral)'],
    clinica: 'Soporta muy poco peso; su extremo distal forma el maléolo lateral, frecuente en esguinces y fracturas de tobillo.',
  },
  clavicle: {
    tipo: 'Hueso largo',
    etimologia: 'Del latín clavicula, «llavecita» (diminutivo de clavis, llave), calco del griego kleís (que nombraba a la vez la llave y la clavícula); por su parecido a una llave y el giro del hueso al mover el hombro.',
    articula: ['Esternón (esternoclavicular)', 'Acromion de la escápula'],
    clinica: 'Es el hueso que se fractura con más frecuencia, casi siempre en el tercio medio (caída sobre el hombro o la mano).',
  },
  scapula: {
    tipo: 'Hueso plano',
    etimologia: 'Del latín scapula, «paletilla, omóplato».',
    articula: ['Húmero (cavidad glenoidea)', 'Clavícula (acromion)'],
    relieves: ['Cavidad glenoidea', 'Acromion', 'Apófisis coracoides', 'Espina'],
    clinica: 'La cavidad glenoidea es poco profunda → el hombro es la articulación que más se luxa.',
  },
  sternum: {
    tipo: 'Hueso plano',
    etimologia: 'Del griego stérnon, «pecho».',
    relieves: ['Manubrio', 'Cuerpo', 'Apófisis xifoides', 'Ángulo de Louis'],
    clinica: 'Referencia clave en RCP (compresiones en la mitad inferior del esternón, en el centro del pecho). El ángulo de Louis marca el 2.º cartílago costal. Punción intraósea esternal posible.',
  },
  'hip bone': {
    tipo: 'Hueso irregular (ilion + isquion + pubis)',
    etimologia: 'Hueso coxal, del latín coxa, «cadera».',
    articula: ['Sacro', 'Fémur (acetábulo)'],
    relieves: ['Cresta ilíaca', 'Espina ilíaca anterosuperior', 'Tuberosidad isquiática'],
    clinica: 'La cresta ilíaca es referencia para punción/aspirado de médula ósea y para la inyección IM ventroglútea.',
  },
  patella: {
    tipo: 'Hueso sesamoideo',
    etimologia: 'Del latín patella, «platillo» (diminutivo de patina, plato).',
    clinica: 'Incluido en el tendón del cuádriceps; el reflejo rotuliano (percusión del tendón rotuliano) explora los segmentos L2-L4.',
  },
  sacrum: {
    tipo: 'Hueso (5 vértebras fusionadas)',
    etimologia: 'Del latín os sacrum, «hueso sagrado», calco del griego hieròn ostéon.',
    clinica: 'Conecta la columna con la pelvis; punto de apoyo en decúbito → zona frecuente de úlceras por presión.',
  },

  // ── MÚSCULOS (origen / inserción / inervación / acción) ──
  'biceps brachii muscle': {
    etimologia: 'Del latín biceps, «de dos cabezas» (bis, dos + caput, cabeza), y brachium, «brazo».',
    origen: 'Cabeza larga: tubérculo supraglenoideo. Cabeza corta: apófisis coracoides.',
    insercion: 'Tuberosidad del radio y aponeurosis bicipital.',
    inervacion: 'Nervio musculocutáneo (C5-C6).',
    accion: 'Flexión y supinación del antebrazo; colabora en la flexión del hombro.',
    clinica: 'El reflejo bicipital explora C5-C6. La rotura de la cabeza larga produce el “signo de Popeye”.',
  },
  'triceps brachii muscle': {
    etimologia: 'Del latín triceps, «de tres cabezas» (tres + caput, cabeza), y brachium, «brazo».',
    origen: 'Cabeza larga: tubérculo infraglenoideo. Cabezas lateral y medial: cara posterior del húmero.',
    insercion: 'Olécranon del cúbito.',
    inervacion: 'Nervio radial (C6-C8).',
    accion: 'Extensión del codo.',
    clinica: 'El reflejo tricipital explora C7.',
  },
  'deltoid muscle': {
    etimologia: 'Del griego delta (Δ) + eidos, «forma»: músculo con forma de triángulo.',
    origen: 'Clavícula (tercio lateral), acromion y espina de la escápula.',
    insercion: 'Tuberosidad deltoidea del húmero.',
    inervacion: 'Nervio axilar (C5-C6).',
    accion: 'Abducción del brazo (fibras medias); flexión y extensión del hombro.',
    clinica:
      'Sitio frecuente de INYECCIÓN INTRAMUSCULAR en el adulto: cara lateral, 2-3 traveses de dedo por debajo del acromion. La lesión del nervio axilar debilita mucho la abducción (el supraespinoso aún la inicia) y atrofia el músculo.',
  },
  'pectoralis major muscle': {
    etimologia: 'Del latín pectus, pectoris, «pecho», y major, «mayor».',
    origen: 'Clavícula, esternón y cartílagos costales.',
    insercion: 'Cresta del tubérculo mayor del húmero.',
    inervacion: 'Nervios pectorales medial y lateral (C5-T1).',
    accion: 'Aducción y rotación interna del brazo; flexión del hombro.',
    clinica: 'Referencia de la pared torácica anterior; su borde inferior delimita el pliegue axilar anterior.',
  },
  'latissimus dorsi muscle': {
    etimologia: 'Del latín latissimus, «el más ancho», y dorsum, «espalda, dorso».',
    origen: 'Apófisis espinosas torácicas bajas y lumbares, cresta ilíaca, fascia toracolumbar.',
    insercion: 'Surco intertubercular del húmero.',
    inervacion: 'Nervio toracodorsal (C6-C8).',
    accion: 'Extensión, aducción y rotación interna del brazo (“músculo del nadador”).',
    clinica: 'Su borde forma el pliegue axilar posterior y delimita el triángulo de auscultación (donde el murmullo vesicular se oye mejor en la espalda). Se emplea como colgajo en cirugía reconstructiva.',
  },
  'trapezius muscle': {
    etimologia: 'Del griego trapézion, «mesita», por la forma trapezoidal que dibujan ambos músculos.',
    origen: 'Occipital, ligamento nucal y apófisis espinosas C7-T12.',
    insercion: 'Clavícula, acromion y espina de la escápula.',
    inervacion: 'Nervio accesorio (XI) + ramas cervicales.',
    accion: 'Eleva, retrae y rota la escápula.',
    clinica: 'Su tono se explora pidiendo encoger los hombros (función del nervio accesorio).',
  },
  'rectus abdominis muscle': {
    etimologia: 'Del latín rectus, «recto», y abdomen, «vientre».',
    origen: 'Pubis (cresta y sínfisis).',
    insercion: 'Apófisis xifoides y cartílagos costales 5-7.',
    inervacion: 'Nervios intercostales (T7-T12).',
    accion: 'Flexión del tronco; aumenta la presión intraabdominal.',
    clinica: 'La línea alba (rafe medio) es la vía de acceso en laparotomía media.',
  },
  'gluteus maximus muscle': {
    etimologia: 'Del griego gloutós, «nalga», y el latín maximus, «el mayor».',
    origen: 'Ilion posterior, sacro y cóccix.',
    insercion: 'Tracto iliotibial y tuberosidad glútea del fémur.',
    inervacion: 'Nervio glúteo inferior (L5-S2).',
    accion: 'Extensión y rotación externa de la cadera.',
    clinica:
      'Inyección IM clásica en el CUADRANTE SUPEROEXTERNO de la nalga para no lesionar el nervio ciático (hoy se prefiere la vía ventroglútea, más segura).',
  },
  'gluteus medius muscle': {
    etimologia: 'Del griego gloutós, «nalga», y el latín medius, «medio».',
    origen: 'Cara externa del ilion.',
    insercion: 'Trocánter mayor del fémur.',
    inervacion: 'Nervio glúteo superior (L4-S1).',
    accion: 'Abducción de la cadera; estabiliza la pelvis al caminar.',
    clinica:
      'Sitio de INYECCIÓN IM VENTROGLÚTEA (de elección por seguridad). Su debilidad produce el signo de Trendelenburg.',
  },
  'rectus femoris muscle': {
    etimologia: 'Del latín rectus, «recto», y femur, «muslo».',
    origen: 'Espina ilíaca anteroinferior.',
    insercion: 'Rótula → tuberosidad tibial (tendón rotuliano).',
    inervacion: 'Nervio femoral (L2-L4).',
    accion: 'Extensión de la rodilla y flexión de la cadera.',
    clinica: 'Único del cuádriceps que cruza la cadera; forma parte del tendón rotuliano (reflejo patelar L2-L4). La cara anterior del muslo es sitio alterno de inyección IM, más doloroso que el vasto lateral.',
  },
  'vastus lateralis muscle': {
    etimologia: 'Del latín vastus, «vasto, enorme», y lateralis, «del lado».',
    origen: 'Trocánter mayor y línea áspera del fémur.',
    insercion: 'Rótula → tuberosidad tibial.',
    inervacion: 'Nervio femoral (L2-L4).',
    accion: 'Extensión de la rodilla.',
    clinica: 'Sitio de INYECCIÓN IM de elección en lactantes y niños pequeños (tercio medio, cara lateral del muslo).',
  },
  'biceps femoris muscle': {
    etimologia: 'Del latín biceps, «de dos cabezas», y femur, «muslo».',
    origen: 'Cabeza larga: tuberosidad isquiática. Cabeza corta: línea áspera.',
    insercion: 'Cabeza del peroné.',
    inervacion: 'Nervio ciático (tibial y peroneo común).',
    accion: 'Flexión de la rodilla y extensión de la cadera.',
    clinica: 'Uno de los isquiotibiales; su tendón forma el límite superolateral del hueco poplíteo (reparo del pulso poplíteo). Las distensiones de isquiotibiales son lesión deportiva frecuente.',
  },
  'gastrocnemius muscle': {
    etimologia: 'Del griego gastér, «vientre», y knéme, «pierna»: el «vientre de la pierna» (la pantorrilla).',
    origen: 'Cóndilos femorales medial y lateral.',
    insercion: 'Calcáneo, por el tendón calcáneo (de Aquiles).',
    inervacion: 'Nervio tibial (S1-S2).',
    accion: 'Flexión plantar del pie; flexión de la rodilla.',
    clinica: 'El reflejo aquíleo explora S1. La rotura del tendón de Aquiles es lesión deportiva frecuente.',
  },
  'soleus muscle': {
    etimologia: 'Del latín solea, «sandalia» (y el pez lenguado), por su forma plana.',
    origen: 'Tibia y peroné (cara posterior).',
    insercion: 'Calcáneo (tendón de Aquiles).',
    inervacion: 'Nervio tibial (S1-S2).',
    accion: 'Flexión plantar; “bomba muscular” del retorno venoso.',
    clinica: 'Su bomba venosa previene la trombosis; la inmovilidad favorece la TVP.',
  },
  'tibialis anterior muscle': {
    etimologia: 'De la tibia (el hueso al que se asocia) y anterior, «delantero».',
    origen: 'Cóndilo lateral y cara lateral de la tibia.',
    insercion: '1.er cuneiforme y base del 1.er metatarsiano.',
    inervacion: 'Nervio peroneo profundo (L4-L5).',
    accion: 'Dorsiflexión e inversión del pie.',
    clinica: 'Su parálisis (lesión del peroneo) causa “pie caído”.',
  },
  'sternocleidomastoid muscle': {
    etimologia: 'Nombra sus inserciones: esternón (griego stérnon), clavícula (griego kleís, kleidós) y apófisis mastoides.',
    origen: 'Esternón (manubrio) y clavícula.',
    insercion: 'Apófisis mastoides del temporal.',
    inervacion: 'Nervio accesorio (XI).',
    accion: 'Inclina la cabeza al mismo lado y la rota al contrario; ambos flexionan el cuello.',
    clinica: 'Referencia para la canalización de la vena yugular interna y para localizar el pulso carotídeo.',
  },
  diaphragm: {
    etimologia: 'Del griego diáphragma, «tabique, separación» (dia-, a través + phrássein, cercar).',
    origen: 'Reborde costal, apófisis xifoides y vértebras lumbares.',
    insercion: 'Centro frénico (tendinoso).',
    inervacion: 'Nervio frénico (C3-C5).',
    accion: 'Principal músculo inspiratorio.',
    clinica: '“C3, 4 y 5 mantienen vivo el diafragma”: una lesión cervical alta compromete la respiración.',
  },
  masseter: {
    etimologia: 'Del griego masētér, «masticador» (de masásthai, masticar).',
    origen: 'Arco cigomático.',
    insercion: 'Ángulo de la mandíbula.',
    inervacion: 'Nervio trigémino (V3).',
    accion: 'Eleva la mandíbula (masticación).',
    clinica: 'Se palpa al apretar los dientes para valorar la función motora del trigémino (V). Su espasmo (trismo) aparece en el tétanos y en infecciones odontógenas.',
  },

  // ── FASCIAS / TEJIDO CONECTIVO ──
  'fascia lata': {
    etimologia: 'Del latín fascia, «banda, venda», y lata, «ancha».',
    tipo: 'Fascia profunda del muslo (tejido conectivo)',
    relaciones:
      'Envuelve por fuera los músculos del muslo; se engruesa en su cara lateral formando el tracto iliotibial (cintilla de Maissiat), entre la cresta ilíaca y la tibia.',
    clinica:
      'El síndrome de la cintilla iliotibial (frecuente en corredores) produce dolor en la cara lateral de la rodilla por fricción del tracto iliotibial sobre el epicóndilo femoral lateral.',
  },
  'calcaneal tendon': {
    etimologia: 'Tendón calcáneo o de Aquiles; calcáneo del latín calx, «talón». El nombre alude al héroe griego Aquiles, vulnerable en el talón.',
    tipo: 'Tendón (el más grueso del cuerpo)',
    relaciones: 'Une los músculos gastrocnemio y sóleo al calcáneo.',
    clinica: 'Su rotura (lesión deportiva frecuente) debilita mucho la flexión plantar e impide ponerse de puntillas sobre ese pie, aunque puede conservarse algo de movimiento activo; se valora con el test de Thompson.',
  },

  // ── ARTERIAS ──
  aorta: {
    etimologia: 'Del griego aorté, de aeírein, «levantar, suspender»: el gran vaso del que pende la circulación.',
    origen: 'Ventrículo izquierdo.',
    ramas: ['Arterias coronarias', 'Tronco braquiocefálico, carótida común y subclavia izquierdas (arco)', 'Ramas viscerales y parietales (abdomen)'],
    territorio: 'Distribuye sangre oxigenada a todo el cuerpo.',
    clinica: 'El aneurisma de aorta abdominal es una urgencia vital si se rompe; la coartación es una causa de hipertensión.',
  },
  'common carotid artery': {
    etimologia: 'Carótida, del griego karótides (de karóo, «adormecer»): su compresión provoca sopor.',
    ramas: ['Carótida interna (encéfalo)', 'Carótida externa (cara y cuello)'],
    territorio: 'Cabeza y cuello.',
    clinica: 'Pulso carotídeo: referencia para comprobar circulación en RCP del adulto. Un soplo sugiere estenosis.',
  },
  'radial artery': {
    etimologia: 'Radial, del latín radius: acompaña al hueso radio en el antebrazo.',
    territorio: 'Cara lateral del antebrazo y mano.',
    clinica: 'PULSO RADIAL (control de signos vitales). Sitio de punción arterial para gasometría y de acceso para cateterismo; antes se hace el test de Allen.',
  },
  'brachial artery': {
    etimologia: 'Braquial, del latín brachium, «brazo».',
    territorio: 'Brazo y antebrazo.',
    clinica: 'En la fosa antecubital es donde se ausculta la TOMA DE PRESIÓN ARTERIAL. Pulso braquial usado en la RCP del lactante.',
  },
  'femoral artery': {
    etimologia: 'Femoral, del latín femur, «muslo».',
    territorio: 'Miembro inferior (continúa como poplítea).',
    clinica: 'PULSO FEMORAL en el triángulo femoral. Punto de compresión en hemorragia del miembro inferior y acceso vascular para cateterismo.',
  },
  'popliteal artery': {
    etimologia: 'Poplítea, del latín poples, poplitis, «corva» (hueco posterior de la rodilla).',
    territorio: 'Rodilla y pierna (se divide en tibial anterior y posterior).',
    clinica: 'Pulso poplíteo (difícil de palpar); su lesión por luxación de rodilla amenaza la viabilidad de la pierna.',
  },
  'posterior tibial artery': {
    etimologia: 'Tibial, de la tibia (el hueso que acompaña); posterior, «trasera».',
    territorio: 'Compartimento posterior de la pierna y planta del pie.',
    clinica: 'Pulso tibial posterior (detrás del maléolo medial): clave para valorar la perfusión del pie (diabetes, isquemia).',
  },

  // ── VENAS ──
  'great saphenous vein': {
    etimologia: 'Safena, probablemente del griego saphenés, «manifiesta, visible» (origen debatido: otros la derivan del árabe al-sāfin, «oculta»); es la mayor vena superficial de la pierna.',
    territorio: 'Drena la cara medial del miembro inferior hacia la vena femoral.',
    clinica: 'Sitio de várices y de venopunción/“venodisección”; se usa como injerto en bypass coronario.',
  },
  'cephalic vein': {
    etimologia: 'Cefálica, del griego kephalé, «cabeza».',
    territorio: 'Cara lateral del miembro superior.',
    clinica: 'Vena superficial frecuente para VENOPUNCIÓN y catéteres periféricos cortos en el antebrazo; para un PICC es segunda opción tras la basílica, en el brazo.',
  },
  'basilic vein': {
    etimologia: 'Basílica, del griego basiliké, «real, importante» (origen discutido; también se propone el árabe al-bāsilīq).',
    territorio: 'Cara medial del miembro superior.',
    clinica: 'Calibre amplio: vía preferente para catéter central de inserción periférica (PICC).',
  },
  'median cubital vein': {
    etimologia: 'Cubital, del latín cubitus, «codo»; mediana, «del medio»: cruza la flexura del codo.',
    territorio: 'Conecta cefálica y basílica en la fosa antecubital.',
    clinica: 'SITIO PREFERENTE DE EXTRACCIÓN DE SANGRE Y VENOPUNCIÓN por ser superficial y estable.',
  },
  'internal jugular vein': {
    etimologia: 'Yugular, del latín iugulum, «garganta» (de iugum, yugo).',
    territorio: 'Drena la sangre del encéfalo, cara y cuello.',
    clinica: 'Vía de elección para el ACCESO VENOSO CENTRAL: discurre entre las dos cabezas del esternocleidomastoideo, lateral a la carótida común, con guía ecográfica.',
  },
  'inferior vena cava': {
    etimologia: 'Vena cava, del latín cava, «hueca»; inferior, «de abajo».',
    territorio: 'Devuelve al corazón la sangre del abdomen, pelvis y miembros inferiores.',
    clinica: 'El útero grávido la comprime en decúbito SUPINO y causa hipotensión (síndrome de compresión aortocava); se corrige colocando a la gestante en decúbito lateral izquierdo, que descomprime la cava.',
  },

  // ── NERVIOS ──
  'median nerve': {
    etimologia: 'Nervio (latín nervus, griego neûron, «cuerda, tendón») mediano, del latín medianus, «del medio».',
    raices: 'C5-T1 (fascículos lateral y medial del plexo braquial).',
    trayecto: 'Desciende por el brazo y antebrazo y pasa por el túnel del carpo.',
    inervacion: 'La mayoría de los flexores del antebrazo y músculos de la eminencia tenar; sensibilidad de la cara palmar de los 3 primeros dedos y la mitad lateral del 4.º.',
    clinica: 'Su compresión en la muñeca causa el SÍNDROME DEL TÚNEL DEL CARPO (parestesias, atrofia tenar).',
  },
  'ulnar nerve': {
    etimologia: 'Ulnar, del latín ulna, «codo, antebrazo»; el sinónimo cubital viene de cubitus, «codo».',
    raices: 'C8-T1.',
    trayecto: 'Pasa por detrás del epicóndilo medial (“hueso de la risa”) y por el canal de Guyon.',
    inervacion: 'Mayoría de músculos intrínsecos de la mano; sensibilidad del 5.º dedo y la mitad medial del 4.º.',
    clinica: 'Su lesión produce la “mano en garra” cubital.',
  },
  'radial nerve': {
    etimologia: 'Radial, del latín radius: acompaña al hueso radio.',
    raices: 'C5-T1.',
    trayecto: 'Rodea el húmero por el surco radial.',
    inervacion: 'Músculos extensores del brazo y antebrazo; sensibilidad dorsal de la mano.',
    clinica: 'Su lesión (fractura de húmero, “parálisis del sábado noche”) causa MUÑECA CAÍDA.',
  },
  'sciatic nerve': {
    etimologia: 'Ciático, del griego ischiadikós (de ischíon, «cadera»): el nervio de la cadera.',
    raices: 'L4-S3 (el nervio más grueso del cuerpo).',
    trayecto: 'Sale por la escotadura ciática mayor y baja por la cara posterior del muslo.',
    inervacion: 'Músculos posteriores del muslo y, vía sus ramas, toda la pierna y el pie.',
    clinica: 'Se EVITA en la inyección glútea (cuadrante superoexterno). Su irritación causa ciática (dolor irradiado).',
  },
  'femoral nerve': {
    etimologia: 'Femoral, del latín femur, «muslo».',
    raices: 'L2-L4.',
    trayecto: 'Desciende bajo el ligamento inguinal, lateral a la arteria femoral.',
    inervacion: 'Cuádriceps y sartorio; sensibilidad de la cara anterior del muslo.',
    clinica: 'Responsable del reflejo rotuliano (L2-L4).',
  },

  // ── VÍSCERAS ──
  heart: {
    etimologia: 'Corazón, del latín cor, cordis (cognado del griego kardía).',
    tipo: 'Órgano muscular de 4 cámaras',
    irrigacion: 'Arterias coronarias derecha e izquierda.',
    relaciones: 'En el mediastino, detrás del esternón, desviado a la izquierda.',
    funcion: 'Bombea sangre a la circulación pulmonar y sistémica.',
    clinica: 'El infarto suele afectar el territorio coronario. Focos de auscultación (aórtico, pulmonar, tricuspídeo, mitral). Punto de compresión en RCP.',
  },
  lung: {
    etimologia: 'Pulmón, del latín pulmo, pulmonis (cognado del griego pleúmon).',
    tipo: 'Órgano de la respiración',
    relaciones: 'Pulmón derecho con 3 lóbulos; izquierdo con 2 (deja sitio al corazón).',
    funcion: 'Intercambio de gases (hematosis) en los alvéolos.',
    clinica: 'El neumotórax y el derrame se drenan en el 5.º espacio intercostal, línea axilar media. Auscultación de campos pulmonares.',
  },
  liver: {
    etimologia: 'Hígado, del latín ficatum, «(hígado) cebado con higos» (de ficus, higo); en griego, hépar.',
    tipo: 'Glándula (la mayor del cuerpo)',
    relaciones: 'Hipocondrio derecho, bajo el diafragma.',
    funcion: 'Metaboliza nutrientes, produce bilis y depura la sangre.',
    clinica: 'La hepatomegalia se palpa bajo el reborde costal derecho; la cirrosis altera su función de síntesis y depuración.',
  },
  stomach: {
    etimologia: 'Estómago, del griego stómachos (de stóma, «boca»): originalmente la abertura del estómago.',
    tipo: 'Órgano hueco del tubo digestivo',
    relaciones: 'Hipocondrio izquierdo y epigastrio.',
    funcion: 'Inicia la digestión de las proteínas (ácido clorhídrico y pepsina).',
    clinica: 'Vía de la SONDA NASOGÁSTRICA. La úlcera péptica puede sangrar o perforarse.',
  },
  kidney: {
    etimologia: 'Riñón, del latín ren, renis; de ahí el adjetivo «renal».',
    tipo: 'Órgano retroperitoneal',
    funcion: 'Filtra la sangre, produce orina y regula el equilibrio hidroelectrolítico y la presión arterial.',
    clinica: 'La puñopercusión renal positiva sugiere pielonefritis o cólico. Los cálculos causan cólico nefrítico.',
  },
  'urinary bladder': {
    etimologia: 'Vejiga urinaria; vejiga del latín vesica, «vejiga, ampolla»; urinaria de urina, «orina».',
    tipo: 'Órgano hueco',
    funcion: 'Almacena la orina hasta la micción.',
    clinica: 'Vía del SONDAJE VESICAL. El “globo vesical” (retención) se palpa en el hipogastrio.',
  },
  trachea: {
    etimologia: 'Tráquea, del griego trakheía (artería), «(arteria) áspera», por sus anillos cartilaginosos.',
    tipo: 'Conducto respiratorio',
    funcion: 'Conduce el aire de la laringe a los bronquios.',
    clinica: 'Vía de la INTUBACIÓN endotraqueal y de la traqueostomía (entre 2.º y 3.er anillos).',
  },
  spleen: {
    etimologia: 'Bazo, del griego splén (de ahí «esplénico»); la palabra española «bazo» viene del latín badius, «pardo rojizo», por su color.',
    tipo: 'Órgano linfoide',
    relaciones: 'Hipocondrio izquierdo.',
    funcion: 'Filtra la sangre y participa en la respuesta inmune.',
    clinica: 'Su rotura por traumatismo abdominal causa hemorragia interna grave (cirugía urgente si hay inestabilidad; muchos pacientes estables se tratan sin esplenectomía).',
  },

  // ════════════════════════════════════════════════════════════════════════
  // AMPLIACIÓN DE CONTENIDO (F5, 2026-06-13) — estructuras mayores que estudia
  // el alumno de enfermería/medicina. Datos anatómicos estándar; clínica con
  // enfoque enfermería. Claves = base TA en minúsculas (igual que FRASES).
  // ════════════════════════════════════════════════════════════════════════

  // ── HUESOS · CRÁNEO ──
  cranium: {
    tipo: 'Conjunto óseo (neurocráneo + viscerocráneo)',
    etimologia: 'Del griego kraníon, «cráneo».',
    relieves: ['Bóveda (calota)', 'Base del cráneo', 'Suturas', 'Foramen magno'],
    clinica:
      'En el lactante las fontanelas (anterior se cierra ~18 meses) permiten valorar hidratación (deprimida) e hipertensión intracraneal (abombada).',
  },
  'frontal bone': {
    tipo: 'Hueso plano del neurocráneo',
    etimologia: 'Del latín frons, frontis, «frente».',
    articula: ['Parietales', 'Etmoides', 'Esfenoides', 'Nasales y cigomáticos'],
    relieves: ['Escama frontal', 'Techo orbitario', 'Senos frontales'],
    clinica: 'Forma la frente y el techo de las órbitas; aloja los senos frontales (sinusitis frontal).',
  },
  'parietal bone': {
    tipo: 'Hueso plano (par)',
    etimologia: 'Del latín paries, parietis, «pared, muro».',
    articula: ['Frontal', 'Occipital', 'Temporal', 'Parietal contralateral'],
    clinica: 'Forma el techo y los lados de la bóveda craneal. Zona frecuente de cefalohematoma en el recién nacido.',
  },
  'occipital bone': {
    tipo: 'Hueso plano',
    etimologia: 'Del latín occiput (ob-, «detrás» + caput, «cabeza»): la parte posterior de la cabeza.',
    relieves: ['Foramen magno', 'Cóndilos occipitales', 'Protuberancia occipital externa'],
    clinica: 'Rodea el foramen magno (paso de la médula). Los cóndilos se articulan con el atlas (movimiento de “sí”).',
  },
  'temporal bone': {
    tipo: 'Hueso (par)',
    etimologia: 'Del latín tempora, «las sienes»; su vínculo con tempus, «tiempo» (ahí encanece primero el cabello), es una explicación tradicional.',
    relieves: ['Apófisis mastoides', 'Conducto auditivo externo', 'Apófisis estiloides', 'Peñasco'],
    clinica: 'Aloja el oído medio e interno. La mastoiditis complica otitis no tratadas; el peñasco protege el VIII par.',
  },
  'sphenoid bone': {
    tipo: 'Hueso impar (forma de mariposa)',
    etimologia: 'Del griego sphén, «cuña» + eidos, «forma»: hueso en forma de cuña.',
    relieves: ['Silla turca', 'Alas mayores y menores', 'Apófisis pterigoides'],
    clinica: 'La silla turca aloja la hipófisis; el abordaje transesfenoidal opera tumores hipofisarios por la nariz.',
  },
  'ethmoid bone': {
    tipo: 'Hueso impar',
    etimologia: 'Del griego ethmós, «criba, colador» + eidos, «forma», por su lámina cribosa perforada.',
    relieves: ['Lámina cribosa', 'Cornetes superior y medio', 'Celdillas etmoidales'],
    clinica: 'La lámina cribosa deja pasar el nervio olfatorio (I par); su fractura puede causar rinolicuorrea (salida de LCR por la nariz).',
  },
  mandible: {
    tipo: 'Hueso (único móvil del cráneo)',
    etimologia: 'Del latín mandibula, de mandere, «masticar».',
    articula: ['Temporal (articulación temporomandibular)'],
    relieves: ['Cuerpo', 'Rama', 'Ángulo', 'Cóndilo', 'Agujero mentoniano'],
    clinica: 'Su luxación impide cerrar la boca; la maniobra de tracción mandibular abre la vía aérea en el inconsciente.',
  },
  maxilla: {
    tipo: 'Hueso (par) del viscerocráneo',
    etimologia: 'Del latín maxilla, «mandíbula, quijada» (diminutivo de mala, mejilla).',
    relieves: ['Seno maxilar', 'Apófisis alveolar', 'Apófisis palatina'],
    clinica: 'Aloja el seno maxilar (sinusitis y dolor dental referido) y los dientes superiores.',
  },
  'hyoid bone': {
    tipo: 'Hueso impar (no se articula con otro hueso)',
    etimologia: 'Del griego hyoeidés, «en forma de Y» (la letra ípsilon), por su curvatura.',
    clinica: 'Suspendido por músculos en el cuello; su fractura es signo forense de estrangulación. Referencia en la deglución.',
  },

  // ── HUESOS · COLUMNA Y TÓRAX ──
  atlas: {
    tipo: '1.ª vértebra cervical (C1)',
    etimologia: 'Del titán griego Atlas, que sostenía la bóveda celeste; esta vértebra sostiene el cráneo.',
    articula: ['Cóndilos occipitales', 'Axis (C2)'],
    clinica: 'Sin cuerpo vertebral; sostiene la cabeza y permite el gesto de “sí”. Lesión C1-C2 = riesgo vital.',
  },
  axis: {
    tipo: '2.ª vértebra cervical (C2)',
    etimologia: 'Del latín axis, «eje»: la cabeza gira sobre su apófisis odontoides.',
    relieves: ['Apófisis odontoides (diente)'],
    clinica: 'Su apófisis odontoides es el eje de rotación de la cabeza (gesto de “no”). La fractura del odontoides es inestable.',
  },
  'cervical vertebra': {
    tipo: 'Vértebra (región cervical, C1-C7)',
    etimologia: 'Cervical, del latín cervix, cervicis, «cuello»; vértebra, de vertere, «girar».',
    relieves: ['Agujero transverso', 'Apófisis espinosa bífida'],
    clinica: 'Las lesiones cervicales altas comprometen la respiración (frénico, C3-C5). Ante sospecha de lesión cervical, mantener inmóviles cabeza y cuello; el personal capacitado decide el collarín según protocolo.',
  },
  'thoracic vertebra': {
    tipo: 'Vértebra (región torácica, T1-T12)',
    etimologia: 'Torácica, del griego thórax, «coraza, pecho»; vértebra, de vertere, «girar».',
    relieves: ['Carillas costales', 'Apófisis espinosa larga e inclinada'],
    clinica: 'Se articulan con las costillas. Zona frecuente de fractura por aplastamiento osteoporótico.',
  },
  'lumbar vertebra': {
    tipo: 'Vértebra (región lumbar, L1-L5)',
    etimologia: 'Lumbar, del latín lumbus, «lomo»; vértebra, de vertere, «girar».',
    relieves: ['Cuerpo voluminoso', 'Apófisis espinosa horizontal'],
    clinica: 'Soportan gran carga (lumbalgia, hernia discal L4-L5/L5-S1). La punción lumbar se hace en L3-L4 o L4-L5 (bajo el final de la médula).',
  },
  coccyx: {
    tipo: 'Hueso (3-5 vértebras fusionadas)',
    etimologia: 'Del griego kókkyx, «cuco» (el ave), por su parecido con el pico del cuclillo.',
    clinica: 'Su contusión/fractura (coccigodinia) duele al sentarse; referencia del tacto rectal.',
  },
  rib: {
    tipo: 'Hueso plano y curvo (12 pares)',
    etimologia: 'Costilla, del latín costa, «costilla, lado».',
    articula: ['Vértebras torácicas', 'Esternón (vía cartílago costal: 1-7 directas, 8-10 indirectas; 11-12 flotantes)'],
    clinica: 'El paquete vasculonervioso va por el borde INFERIOR → las punciones se hacen por el borde SUPERIOR de la costilla. El volet costal compromete la ventilación.',
  },

  // ── HUESOS · EXTREMIDADES ──
  radius: {
    tipo: 'Hueso largo (lateral del antebrazo)',
    etimologia: 'Del latín radius, «rayo, radio de una rueda, varilla».',
    articula: ['Húmero', 'Cúbito', 'Carpo (escafoides y semilunar)'],
    relieves: ['Cabeza', 'Tuberosidad radial', 'Apófisis estiloides'],
    clinica: 'La fractura de Colles (extremo distal, tras caída con la mano extendida) es muy frecuente en mayores.',
  },
  ulna: {
    tipo: 'Hueso largo (medial del antebrazo)',
    etimologia: 'El nombre español cúbito viene del latín cubitus, «codo» (de cubare, recostarse). Ulna es el término latino para el mismo hueso, cognado del griego ōléne.',
    articula: ['Húmero (tróclea)', 'Radio'],
    relieves: ['Olécranon', 'Apófisis coronoides', 'Escotadura troclear'],
    clinica: 'El olécranon forma la punta del codo; el nervio cubital pasa medial a él (“hueso de la risa”).',
  },
  ilium: {
    tipo: 'Porción superior del hueso coxal',
    etimologia: 'Del latín ilia, «ijares, flancos».',
    relieves: ['Cresta ilíaca', 'Espina ilíaca anterosuperior', 'Fosa ilíaca'],
    clinica: 'La cresta ilíaca es referencia para punción de médula ósea y para la inyección IM ventroglútea.',
  },
  ischium: {
    tipo: 'Porción posteroinferior del hueso coxal',
    etimologia: 'Del griego ischíon, «cadera, articulación de la cadera».',
    relieves: ['Tuberosidad isquiática', 'Espina isquiática'],
    clinica: 'La tuberosidad isquiática soporta el peso al sentarse (úlceras por presión en el paciente encamado/silla).',
  },
  pubis: {
    tipo: 'Porción anterior del hueso coxal',
    etimologia: 'Del latín pubes, «vello púbico, pubertad».',
    relieves: ['Sínfisis del pubis', 'Rama superior e inferior'],
    clinica: 'La sínfisis se relaja en el parto. La vejiga vacía queda detrás del pubis; al distenderse (globo vesical) lo rebasa y se palpa por encima.',
  },
  talus: {
    tipo: 'Hueso del tarso (astrágalo)',
    etimologia: 'Del latín talus, «tobillo, dado»: los astrágalos se usaban como dados.',
    articula: ['Tibia y peroné (tobillo)', 'Calcáneo', 'Navicular'],
    clinica: 'Transmite el peso del cuerpo al pie; no tiene inserciones musculares y su fractura puede dar necrosis avascular.',
  },
  calcaneus: {
    tipo: 'Hueso del tarso (calcáneo, el mayor)',
    etimologia: 'Del latín calx, calcis, «talón».',
    clinica: 'Forma el talón; recibe el tendón de Aquiles. Punto de punción del talón para muestras capilares en el neonato.',
  },

  // ── MÚSCULOS ──
  'temporalis muscle': {
    etimologia: 'Del hueso temporal (latín tempora, «las sienes»), región donde se aloja.',
    origen: 'Fosa temporal.',
    insercion: 'Apófisis coronoides de la mandíbula.',
    inervacion: 'Nervio trigémino (V3).',
    accion: 'Eleva y retrae la mandíbula (masticación).',
    clinica: 'Se palpa al apretar los dientes (valora el trigémino junto al masetero). El hundimiento de la fosa temporal por atrofia es signo de desnutrición o caquexia.',
  },
  'orbicularis oculi muscle': {
    etimologia: 'Del latín orbiculus, «círculo pequeño», y oculus, «ojo»: rodea el ojo.',
    origen: 'Reborde orbitario medial.',
    insercion: 'Piel del párpado, rodeando la órbita.',
    inervacion: 'Nervio facial (VII).',
    accion: 'Cierra los párpados (parpadeo, protección ocular).',
    clinica: 'Su parálisis (lesión del facial, p. ej. Bell) impide cerrar el ojo → riesgo de úlcera corneal (proteger con lágrimas/oclusión).',
  },
  'orbicularis oris muscle': {
    etimologia: 'Del latín orbiculus, «círculo pequeño», y os, oris, «boca»: rodea la boca.',
    origen: 'Fibras alrededor de la boca.',
    insercion: 'Piel y mucosa de los labios.',
    inervacion: 'Nervio facial (VII).',
    accion: 'Cierra y proyecta los labios (habla, succión).',
    clinica: 'Inervado por el facial (VII); su debilidad altera el habla y la competencia oral (babeo, dificultad para sellar los labios), relevante en la parálisis facial y en la valoración de la deglución.',
  },
  'pectoralis minor muscle': {
    etimologia: 'Del latín pectus, pectoris, «pecho», y minor, «menor».',
    origen: 'Costillas 3-5.',
    insercion: 'Apófisis coracoides de la escápula.',
    inervacion: 'Nervio pectoral medial (C8-T1).',
    accion: 'Desciende y báscula la escápula.',
    clinica: 'Referencia de la axila; puede comprimir el paquete vasculonervioso (síndrome del desfiladero torácico).',
  },
  'serratus anterior muscle': {
    etimologia: 'Del latín serra, «sierra», por sus digitaciones en forma de dientes de sierra; anterior, «delantero».',
    origen: 'Caras laterales de las costillas 1-8/9.',
    insercion: 'Borde medial de la escápula.',
    inervacion: 'Nervio torácico largo (C5-C7).',
    accion: 'Protrae y rota la escápula (“músculo del boxeador”).',
    clinica: 'La lesión del torácico largo produce “escápula alada”.',
  },
  'brachialis muscle': {
    etimologia: 'Del latín brachium, «brazo».',
    origen: 'Cara anterior distal del húmero.',
    insercion: 'Tuberosidad del cúbito.',
    inervacion: 'Nervio musculocutáneo (C5-C6).',
    accion: 'Flexor principal del codo.',
    clinica: 'Es el verdadero flexor principal del codo, situado bajo el bíceps. Tras un traumatismo de codo puede desarrollar miositis osificante.',
  },
  brachioradialis: {
    etimologia: 'Del latín brachium, «brazo», y radius, «radio»: une el brazo con el radio.',
    origen: 'Cresta supracondílea lateral del húmero.',
    insercion: 'Apófisis estiloides del radio.',
    inervacion: 'Nervio radial (C5-C6).',
    accion: 'Flexión del codo (en pronosupinación neutra).',
  },
  'external abdominal oblique muscle': {
    etimologia: 'Del latín obliquus, «oblicuo, inclinado», por la dirección de sus fibras; abdomen, «vientre».',
    origen: 'Caras externas de las costillas 5-12.',
    insercion: 'Cresta ilíaca y línea alba.',
    inervacion: 'Nervios intercostales bajos (T7-T12).',
    accion: 'Flexión y rotación del tronco; comprime el abdomen.',
    clinica: 'Su aponeurosis forma el ligamento inguinal, referencia de las hernias inguinales y del pulso femoral (justo por debajo de dicho ligamento).',
  },
  'internal abdominal oblique muscle': {
    etimologia: 'Del latín obliquus, «oblicuo», por la dirección de sus fibras; abdomen, «vientre».',
    origen: 'Cresta ilíaca y fascia toracolumbar.',
    insercion: 'Costillas inferiores y línea alba.',
    inervacion: 'Nervios T7-T12 y L1.',
    accion: 'Flexión y rotación del tronco; prensa abdominal.',
    clinica: 'Contribuye al conducto inguinal y al músculo cremáster (reflejo cremastérico). Forma parte de la pared abdominal que se valora en el abdomen agudo.',
  },
  'transversus abdominis muscle': {
    etimologia: 'Del latín transversus, «atravesado», por sus fibras horizontales; abdomen, «vientre».',
    origen: 'Cartílagos costales, cresta ilíaca y fascia toracolumbar.',
    insercion: 'Línea alba.',
    inervacion: 'Nervios T7-T12 y L1.',
    accion: 'Comprime y contiene las vísceras (faja abdominal).',
    clinica: 'Es el músculo abdominal más profundo (la “faja” natural); clave en la estabilidad del core y diana del bloqueo TAP (plano transverso del abdomen) para analgesia posoperatoria.',
  },
  'erector spinae': {
    etimologia: 'Del latín erigere, «levantar, enderezar», y spina, «espina, columna»: endereza la columna.',
    origen: 'Sacro, cresta ilíaca y apófisis espinosas.',
    insercion: 'Costillas y vértebras (columnas iliocostal, longísimo, espinoso).',
    inervacion: 'Ramos posteriores de los nervios espinales.',
    accion: 'Extiende y endereza la columna; mantiene la postura.',
    clinica: 'Su contractura es causa frecuente de lumbalgia mecánica.',
  },
  'iliopsoas muscle': {
    etimologia: 'Del ilion (latín ilia, «ijares») y el griego psóa, «músculo del lomo».',
    origen: 'Vértebras lumbares (psoas) y fosa ilíaca (ilíaco).',
    insercion: 'Trocánter menor del fémur.',
    inervacion: 'Plexo lumbar / nervio femoral (L1-L4).',
    accion: 'Flexor principal de la cadera.',
    clinica: 'El signo del psoas (dolor al extender la cadera) orienta a apendicitis o absceso retroperitoneal.',
  },
  'sartorius muscle': {
    etimologia: 'Del latín sartor, «sastre», por la postura de piernas cruzadas del sastre que este músculo permite.',
    origen: 'Espina ilíaca anterosuperior.',
    insercion: 'Cara medial de la tibia (pata de ganso).',
    inervacion: 'Nervio femoral (L2-L3).',
    accion: 'Flexiona, abduce y rota externamente la cadera; flexiona la rodilla (postura del sastre).',
    clinica: 'El músculo más largo del cuerpo; forma el límite lateral del triángulo femoral (reparo para el acceso a la arteria y vena femorales) y parte de la pata de ganso.',
  },
  'quadriceps femoris muscle': {
    etimologia: 'Del latín quadriceps, «de cuatro cabezas» (quattuor + caput), y femur, «muslo».',
    origen: 'Recto femoral (EIAI) + 3 vastos (fémur).',
    insercion: 'Rótula → tuberosidad tibial (tendón rotuliano).',
    inervacion: 'Nervio femoral (L2-L4).',
    accion: 'Extensión de la rodilla.',
    clinica: 'Su tendón aloja la rótula; el reflejo rotuliano explora L2-L4. Atrofia rápida tras inmovilización.',
  },
  semitendinosus: {
    etimologia: 'Del latín semi-, «medio», y tendo, «tendón»: mitad músculo, mitad tendón.',
    origen: 'Tuberosidad isquiática.',
    insercion: 'Cara medial de la tibia (pata de ganso).',
    inervacion: 'Nervio ciático (porción tibial).',
    accion: 'Flexión de la rodilla y extensión de la cadera.',
  },
  semimembranosus: {
    etimologia: 'Del latín semi-, «medio», y membrana, «lámina»: presenta una amplia lámina tendinosa.',
    origen: 'Tuberosidad isquiática.',
    insercion: 'Cóndilo medial de la tibia.',
    inervacion: 'Nervio ciático (porción tibial).',
    accion: 'Flexión de la rodilla y extensión de la cadera.',
  },

  // ── ARTERIAS ──
  'aortic arch': {
    etimologia: 'Cayado (arco) de la aorta; aorta del griego aorté, de aeírein, «suspender».',
    ramas: ['Tronco braquiocefálico', 'Carótida común izquierda', 'Subclavia izquierda'],
    territorio: 'Origen de la irrigación de cabeza, cuello y miembros superiores.',
    clinica: 'Sus barorreceptores regulan la presión arterial. Asiento de aneurismas y de la coartación aórtica.',
  },
  'pulmonary trunk': {
    etimologia: 'Tronco pulmonar; pulmonar del latín pulmo, pulmonis, «pulmón».',
    origen: 'Ventrículo derecho.',
    ramas: ['Arteria pulmonar derecha', 'Arteria pulmonar izquierda'],
    territorio: 'Lleva sangre venosa a los pulmones (con sus ramas, las únicas arterias con sangre poco oxigenada después del nacimiento).',
    clinica: 'Su obstrucción por un trombo = tromboembolia pulmonar (urgencia vital).',
  },
  'subclavian artery': {
    etimologia: 'Subclavia, del latín sub, «bajo», y clavicula, «clavícula»: pasa por debajo de la clavícula.',
    ramas: ['Arteria vertebral', 'Arteria torácica interna (mamaria)', 'Tronco tirocervical'],
    territorio: 'Miembro superior (continúa como axilar) y parte de cuello/encéfalo.',
    clinica: 'Se comprime contra la 1.ª costilla para cohibir hemorragias del miembro superior.',
  },
  'axillary artery': {
    etimologia: 'Axilar, del latín axilla, «axila, sobaco».',
    territorio: 'Axila y hombro (continúa como braquial).',
    clinica: 'Rodeada por el plexo braquial; vulnerable en luxación de hombro y fractura del cuello del húmero.',
  },
  'ulnar artery': {
    etimologia: 'Ulnar, del latín ulna, «codo, antebrazo»; el sinónimo cubital viene de cubitus, «codo».',
    territorio: 'Cara medial del antebrazo y mano (forma el arco palmar superficial).',
    clinica: 'Se comprueba en el test de Allen antes de puncionar la arteria radial.',
  },
  'renal artery': {
    etimologia: 'Renal, del latín ren, renis, «riñón».',
    territorio: 'Riñón.',
    clinica: 'Su estenosis activa el sistema renina-angiotensina → hipertensión renovascular.',
  },
  'splenic artery': {
    etimologia: 'Esplénica, del griego splén, «bazo».',
    territorio: 'Bazo, páncreas y parte del estómago.',
    clinica: 'Rama del tronco celíaco; muy tortuosa. Asiento frecuente de aneurismas esplácnicos.',
  },
  'hepatic artery': {
    etimologia: 'Hepática, del griego hépar, hépatos, «hígado».',
    territorio: 'Hígado y vesícula biliar.',
    clinica: 'Aporta ~25% del flujo hepático (el resto, la vena porta). Su lesión compromete la víscera.',
  },
  'common hepatic artery': {
    etimologia: 'Hepática común; hepática del griego hépar, hépatos, «hígado».',
    ramas: ['Arteria hepática propia', 'Arteria gastroduodenal'],
    territorio: 'Hígado, estómago, duodeno y páncreas.',
    clinica: 'Rama del tronco celíaco; referencia en cirugía hepatobiliar.',
  },
  'superior mesenteric artery': {
    etimologia: 'Mesentérica, del griego mésos, «medio», y énteron, «intestino».',
    territorio: 'Intestino delgado, ciego, colon ascendente y dos tercios derechos del transverso.',
    clinica: 'Su oclusión (embolia) causa isquemia mesentérica aguda: dolor abdominal intenso desproporcionado.',
  },
  'inferior mesenteric artery': {
    etimologia: 'Mesentérica, del griego mésos, «medio», y énteron, «intestino».',
    territorio: 'Tercio izquierdo del colon transverso, colon descendente, sigmoides y recto superior.',
    clinica: 'El ángulo esplénico es zona “frontera” (watershed) sensible a la isquemia (colitis isquémica).',
  },
  'celiac trunk': {
    etimologia: 'Tronco celíaco, del griego koilía, «vientre, cavidad».',
    ramas: ['Arteria gástrica izquierda', 'Arteria esplénica', 'Arteria hepática común'],
    territorio: 'Vísceras supramesocólicas (estómago, hígado, bazo, páncreas, duodeno).',
    clinica: 'Primera rama impar de la aorta abdominal (T12).',
  },
  'coeliac trunk': {
    etimologia: 'Tronco celíaco, del griego koilía, «vientre, cavidad».',
    ramas: ['Arteria gástrica izquierda', 'Arteria esplénica', 'Arteria hepática común'],
    territorio: 'Vísceras supramesocólicas (estómago, hígado, bazo, páncreas, duodeno).',
    clinica: 'Primera rama impar de la aorta abdominal (T12).',
  },
  'common iliac artery': {
    etimologia: 'Ilíaca, del latín ilia, «ijares, flancos».',
    ramas: ['Arteria ilíaca interna', 'Arteria ilíaca externa'],
    territorio: 'Pelvis y miembro inferior.',
    clinica: 'La aorta se bifurca en ambas ilíacas comunes a la altura de L4.',
  },
  'internal iliac artery': {
    etimologia: 'Ilíaca, del latín ilia, «ijares, flancos».',
    territorio: 'Vísceras pélvicas, periné y glúteos.',
    clinica: 'Se liga en hemorragias pélvicas graves (p. ej. obstétricas).',
  },
  'external iliac artery': {
    etimologia: 'Ilíaca, del latín ilia, «ijares, flancos».',
    territorio: 'Miembro inferior (continúa como femoral bajo el ligamento inguinal).',
    clinica: 'Da la arteria epigástrica inferior, referencia de las hernias inguinales (directa vs indirecta).',
  },
  'vertebral artery': {
    etimologia: 'Vertebral, de vertebra (latín vertere, «girar»): asciende por las vértebras cervicales.',
    territorio: 'Tronco encefálico, cerebelo y parte posterior del cerebro.',
    clinica: 'Asciende por los agujeros transversos cervicales; se unen para formar la basilar. Vulnerable en manipulación cervical brusca.',
  },
  'basilar artery': {
    etimologia: 'Basilar, del griego básis, «base»: reposa en la base del cráneo.',
    territorio: 'Tronco encefálico y cerebelo (alimenta el polígono de Willis por las arterias cerebrales posteriores).',
    clinica: 'Su trombosis da clínica grave de tronco (“síndrome de cautiverio”).',
  },
  'middle cerebral artery': {
    etimologia: 'Cerebral, del latín cerebrum, «cerebro»; media, «del medio».',
    territorio: 'Cara lateral de los hemisferios (área motora y del lenguaje).',
    clinica: 'Arteria del ictus más frecuente: hemiparesia contralateral y afasia si afecta el hemisferio dominante.',
  },
  'anterior cerebral artery': {
    etimologia: 'Cerebral, del latín cerebrum, «cerebro»; anterior, «delantera».',
    territorio: 'Cara medial del lóbulo frontal y parietal.',
    clinica: 'Su oclusión afecta sobre todo el miembro inferior contralateral.',
  },

  // ── VENAS ──
  'superior vena cava': {
    etimologia: 'Vena cava, del latín cava, «hueca»; superior, «de arriba».',
    territorio: 'Recoge la sangre de cabeza, cuello, miembros superiores y tórax → aurícula derecha.',
    clinica: 'Destino de los catéteres venosos centrales. El síndrome de vena cava superior (compresión tumoral) da edema en esclavina.',
  },
  'pulmonary vein': {
    etimologia: 'Pulmonar, del latín pulmo, pulmonis, «pulmón».',
    territorio: 'Llevan sangre oxigenada de los pulmones a la aurícula izquierda.',
    clinica: 'Únicas venas con sangre oxigenada después del nacimiento (en el feto, la vena umbilical). Foco frecuente de la fibrilación auricular (ablación en sus desembocaduras).',
  },
  'jugular vein': {
    etimologia: 'Yugular, del latín iugulum, «garganta» (de iugum, yugo).',
    territorio: 'Drena la sangre de la cabeza y el cuello.',
    clinica: 'La ingurgitación yugular es signo de insuficiencia cardíaca derecha o taponamiento. La yugular interna es vía de acceso central.',
  },
  'portal vein': {
    etimologia: 'Porta, del latín porta, «puerta»: entra al hígado por la porta hepática.',
    territorio: 'Lleva al hígado la sangre del tubo digestivo, bazo y páncreas.',
    clinica: 'Su hipertensión (cirrosis) causa varices esofágicas, ascitis y esplenomegalia.',
  },

  // ── NERVIOS ──
  'brachial plexus': {
    etimologia: 'Plexo, del latín plexus, «entrelazado» (de plectere, trenzar); braquial, de brachium, «brazo».',
    raices: 'C5-T1.',
    trayecto: 'Del cuello a la axila, entre los escalenos y bajo la clavícula.',
    inervacion: 'Todo el miembro superior (motor y sensitivo).',
    clinica: 'Su lesión alta (parto, tracción) da la parálisis de Erb (“propina de camarero”); la baja, la de Klumpke (mano en garra).',
  },
  'lumbar plexus': {
    etimologia: 'Plexo (latín plexus, «entrelazado») lumbar, del latín lumbus, «lomo».',
    raices: 'L1-L4.',
    inervacion: 'Pared abdominal baja y cara anterior del muslo (nervios femoral y obturador).',
    clinica: 'Origen del nervio femoral; se bloquea para analgesia del miembro inferior.',
  },
  'lumbal plexus': {
    etimologia: 'Plexo (latín plexus, «entrelazado») lumbar, del latín lumbus, «lomo».',
    raices: 'L1-L4.',
    inervacion: 'Pared abdominal baja y cara anterior del muslo (nervios femoral y obturador).',
    clinica: 'Origen del nervio femoral; se bloquea para analgesia del miembro inferior.',
  },
  'sacral plexus': {
    etimologia: 'Plexo (latín plexus, «entrelazado») sacro, del latín os sacrum, «hueso sagrado».',
    raices: 'L4-S4.',
    inervacion: 'Glúteos, periné y, vía el nervio ciático, la cara posterior del miembro inferior.',
    clinica: 'Origen del nervio ciático, el más grueso del cuerpo.',
  },
  'cervical plexus': {
    etimologia: 'Plexo (latín plexus, «entrelazado») cervical, del latín cervix, «cuello».',
    raices: 'C1-C4.',
    inervacion: 'Piel del cuello y músculos infrahioideos; da el nervio frénico.',
    clinica: 'El frénico (C3-C5) nace aquí: una lesión cervical alta paraliza el diafragma.',
  },
  'tibial nerve': {
    etimologia: 'Tibial, de la tibia (el hueso que acompaña).',
    raices: 'L4-S3 (rama del ciático).',
    trayecto: 'Cara posterior de la pierna; pasa por detrás del maléolo medial (túnel del tarso).',
    inervacion: 'Músculos posteriores de la pierna y planta del pie.',
    clinica: 'Su lesión impide la flexión plantar y ponerse de puntillas.',
  },
  'common fibular nerve': {
    etimologia: 'Fibular, del latín fibula, «broche» (nombre latino del peroné); el sinónimo peroneo viene del griego perónē, «pasador, broche».',
    raices: 'L4-S2 (rama del ciático).',
    trayecto: 'Rodea el cuello del peroné (muy superficial).',
    inervacion: 'Compartimentos anterior y lateral de la pierna.',
    clinica: 'Es el nervio que más se lesiona del miembro inferior (cruzar las piernas, yesos): produce “pie caído”.',
  },
  'axillary nerve': {
    etimologia: 'Axilar, del latín axilla, «axila, sobaco».',
    raices: 'C5-C6.',
    trayecto: 'Rodea el cuello quirúrgico del húmero.',
    inervacion: 'Deltoides y redondo menor; sensibilidad del hombro.',
    clinica: 'Se lesiona en la luxación de hombro y la fractura del cuello quirúrgico → gran debilidad para abducir el brazo.',
  },
  'musculocutaneous nerve': {
    etimologia: 'Musculocutáneo, del latín musculus, «músculo», y cutis, «piel»: inerva músculos y piel.',
    raices: 'C5-C7.',
    inervacion: 'Músculos flexores del brazo (bíceps, braquial, coracobraquial); sensibilidad lateral del antebrazo.',
    clinica: 'Su lesión debilita la flexión del codo y abole el reflejo bicipital.',
  },
  'vagus nerve': {
    etimologia: 'Vago, del latín vagus, «errante»: por su largo y disperso recorrido por cuello, tórax y abdomen.',
    raices: 'X par craneal.',
    trayecto: 'Del bulbo al abdomen, por el cuello y el tórax.',
    inervacion: 'Parasimpático de corazón, pulmones y tubo digestivo (hasta el ángulo esplénico); laringe.',
    clinica: 'La maniobra vagal frena taquicardias. Su estímulo causa el síncope vasovagal (bradicardia e hipotensión).',
  },
  'phrenic nerve': {
    etimologia: 'Frénico, del griego phrén, «diafragma» (antiguamente creído sede de la mente): inerva el diafragma.',
    raices: 'C3-C5.',
    trayecto: 'Desciende por el cuello y el mediastino hasta el diafragma.',
    inervacion: 'Diafragma (motor) — principal músculo respiratorio.',
    clinica: '“C3, 4 y 5 mantienen vivo el diafragma”: una lesión cervical alta exige ventilación mecánica.',
  },
  'intercostal nerve': {
    etimologia: 'Intercostal, del latín inter, «entre», y costa, «costilla».',
    raices: 'Ramos anteriores T1-T11.',
    trayecto: 'Por el borde inferior de cada costilla (paquete vasculonervioso).',
    inervacion: 'Músculos intercostales y piel del tórax/abdomen.',
    clinica: 'La punción pleural se hace por el borde SUPERIOR de la costilla para no lesionarlo. Asiento del herpes zóster (dolor en banda).',
  },
  'spinal cord': {
    etimologia: 'Médula espinal; médula del latín medulla, «meollo, tuétano»; espinal de spina, «columna».',
    tipo: 'Sistema nervioso central',
    trayecto: 'Del foramen magno a L1-L2 (cono medular); sigue la cola de caballo.',
    funcion: 'Conduce impulsos entre encéfalo y cuerpo; centro de los reflejos.',
    clinica: 'Termina en L1-L2 → la punción lumbar se hace por debajo (L3-L4) sin riesgo de pincharla.',
  },
  'spinal nerve': {
    etimologia: 'Nervios raquídeos (espinales), del latín spina, «espina, columna»: los 31 pares que emergen entre las vértebras (distintos del par craneal XI, también llamado espinal).',
    tipo: 'Nervio mixto (31 pares)',
    raices: 'Raíz anterior (motora) + raíz posterior (sensitiva).',
    clinica: 'Cada par inerva un dermatoma y un miotoma; su compresión (hernia discal) da dolor radicular.',
  },

  // ── CORAZÓN · cavidades y válvulas ──
  'right atrium': {
    etimologia: 'Aurícula, del latín auricula, «orejita» (por las orejuelas cardíacas); el término actual atrium significa «vestíbulo».',
    tipo: 'Cavidad cardíaca',
    funcion: 'Recibe la sangre venosa de las cavas y el seno coronario; la pasa al ventrículo derecho.',
    clinica: 'Aloja el nódulo sinusal (marcapasos del corazón). La punta del catéter venoso central debe quedar a su entrada (tercio inferior de la vena cava superior/unión cavoauricular).',
  },
  'left atrium': {
    etimologia: 'Aurícula, del latín auricula, «orejita» (por las orejuelas cardíacas); el término actual atrium significa «vestíbulo».',
    tipo: 'Cavidad cardíaca',
    funcion: 'Recibe la sangre oxigenada de las venas pulmonares; la pasa al ventrículo izquierdo.',
    clinica: 'Su dilatación (estenosis mitral) favorece la fibrilación auricular y la formación de trombos.',
  },
  'right ventricle': {
    etimologia: 'Ventrículo, del latín ventriculus, «vientrecito» (diminutivo de venter, vientre).',
    tipo: 'Cavidad cardíaca',
    funcion: 'Bombea la sangre venosa al tronco pulmonar (circulación menor).',
    clinica: 'Su fallo (cor pulmonale si se debe a enfermedad pulmonar) da ingurgitación yugular, edemas y hepatomegalia.',
  },
  'left ventricle': {
    etimologia: 'Ventrículo, del latín ventriculus, «vientrecito» (diminutivo de venter, vientre).',
    tipo: 'Cavidad cardíaca (pared más gruesa)',
    funcion: 'Bombea la sangre oxigenada a la aorta y a todo el cuerpo.',
    clinica: 'Genera el latido de la punta (5.º espacio intercostal, línea medioclavicular). Su fallo causa edema agudo de pulmón.',
  },
  'aortic valve': {
    etimologia: 'Válvula, del latín valva, «hoja de puerta»; aórtica, de la aorta.',
    tipo: 'Válvula semilunar (3 valvas)',
    funcion: 'Entre el ventrículo izquierdo y la aorta; impide el reflujo en la diástole.',
    clinica: 'Foco de auscultación: 2.º espacio intercostal derecho. Su estenosis da soplo y síncope de esfuerzo.',
  },
  'pulmonary valve': {
    etimologia: 'Válvula, del latín valva, «hoja de puerta»; pulmonar, de pulmo, «pulmón».',
    tipo: 'Válvula semilunar (3 valvas)',
    funcion: 'Entre el ventrículo derecho y el tronco pulmonar.',
    clinica: 'Foco de auscultación: 2.º espacio intercostal izquierdo.',
  },
  'interventricular septum': {
    etimologia: 'Tabique (septum, del latín saeptum, «cercado») interventricular: entre (inter) los ventrículos.',
    tipo: 'Tabique (en su mayor parte muscular, con una pequeña porción membranosa)',
    funcion: 'Separa los dos ventrículos; conduce el haz de His.',
    clinica: 'Su defecto (comunicación interventricular) es la cardiopatía congénita más frecuente.',
  },

  // ── VÍSCERAS · digestivo, urinario, respiratorio, endocrino ──
  gallbladder: {
    etimologia: 'Vesícula biliar; vesícula del latín vesicula, «ampollita»; biliar de bilis, «hiel».',
    tipo: 'Víscera hueca (reservorio biliar)',
    relaciones: 'Cara inferior del hígado, hipocondrio derecho.',
    funcion: 'Almacena y concentra la bilis; la libera al duodeno con las comidas grasas.',
    clinica: 'Los cálculos causan cólico biliar; el signo de Murphy (dolor que frena la inspiración) orienta a colecistitis.',
  },
  duodenum: {
    etimologia: 'Del latín duodenum (digitorum), «de doce (dedos)», por su longitud (~12 traveses de dedo).',
    tipo: 'Primera porción del intestino delgado (en C)',
    relaciones: 'Rodea la cabeza del páncreas; retroperitoneal.',
    funcion: 'Recibe el quimo, la bilis y el jugo pancreático; inicia la absorción.',
    clinica: 'Asiento frecuente de úlcera péptica (dolor que calma al comer).',
  },
  'small intestine': {
    etimologia: 'Intestino delgado; intestino del latín intestinum, «lo de dentro» (de intus, «dentro»).',
    tipo: 'Tubo digestivo (duodeno, yeyuno, íleon)',
    funcion: 'Principal lugar de DIGESTIÓN y ABSORCIÓN de nutrientes (vellosidades).',
    clinica: 'Su obstrucción da vómitos, distensión y falta de expulsión de gases y heces; ruidos metálicos a la auscultación.',
  },
  'large intestine': {
    etimologia: 'Intestino grueso; intestino del latín intestinum, «lo de dentro» (de intus, «dentro»).',
    tipo: 'Tubo digestivo (ciego, colon, recto)',
    funcion: 'Absorbe agua y electrolitos; forma y almacena las heces.',
    clinica: 'Asiento de divertículos y del cáncer colorrectal (cribado por sangre oculta/colonoscopia).',
  },
  jejunum: {
    etimologia: 'Yeyuno, del latín ieiunum (intestinum), «(intestino) en ayunas»: suele hallarse vacío en el cadáver.',
    tipo: 'Porción media del intestino delgado',
    funcion: 'Absorción de la mayoría de nutrientes (pliegues y vellosidades abundantes).',
    clinica: 'Vía de la nutrición enteral por yeyunostomía cuando el estómago no es útil.',
  },
  ileum: {
    etimologia: 'Íleon, del griego eileós (de eílein, «retorcer»), por sus asas replegadas. No confundir con «ilion» (hueso).',
    tipo: 'Porción final del intestino delgado',
    funcion: 'Absorbe vitamina B12 y sales biliares; desemboca en el ciego (válvula ileocecal).',
    clinica: 'Zona típica de la enfermedad de Crohn; el divertículo de Meckel es un resto embrionario.',
  },
  'ascending colon': {
    etimologia: 'Colon, del griego kólon, «intestino grueso»; ascendente, «que sube».',
    tipo: 'Colon (lado derecho del abdomen)',
    funcion: 'Absorbe agua y electrolitos del contenido intestinal.',
    clinica: 'Retroperitoneal; el ángulo hepático lo separa del transverso.',
  },
  'transverse colon': {
    etimologia: 'Colon (griego kólon, «intestino grueso»); transverso, del latín transversus, «atravesado».',
    tipo: 'Colon (cruza el abdomen)',
    funcion: 'Continúa la absorción de agua y el transporte del bolo fecal.',
    clinica: 'Móvil (con mesocolon); el ángulo esplénico es zona “frontera” vascular (colitis isquémica).',
  },
  'descending colon': {
    etimologia: 'Colon (griego kólon, «intestino grueso»); descendente, «que baja».',
    tipo: 'Colon (lado izquierdo del abdomen)',
    funcion: 'Conduce las heces hacia el sigmoides.',
    clinica: 'Retroperitoneal; localización del dolor en la diverticulitis (fosa ilíaca izquierda).',
  },
  'sigmoid colon': {
    etimologia: 'Colon sigmoide, del griego sígma (la letra Σ/ς) + eidos, «forma»: con forma de S.',
    tipo: 'Colon en forma de S (pelvis)',
    funcion: 'Almacena heces antes del recto.',
    clinica: 'Asiento frecuente de divertículos y de vólvulo (torsión) en el anciano.',
  },
  rectum: {
    etimologia: 'Recto, del latín rectum (intestinum), «(intestino) recto».',
    tipo: 'Porción final del intestino grueso',
    funcion: 'Almacena las heces; su distensión desencadena el reflejo de la defecación.',
    clinica: 'Explorado por tacto rectal (próstata, sangre, tono del esfínter). Las hemorroides son dilataciones venosas.',
  },
  cecum: {
    etimologia: 'Ciego, del latín caecum (intestinum), «(intestino) ciego»: fondo de saco sin salida.',
    tipo: 'Primera porción del intestino grueso',
    relaciones: 'Fosa ilíaca derecha; recibe el íleon (válvula ileocecal) y porta el apéndice.',
    clinica: 'Referencia de la apendicitis (punto de McBurney).',
  },
  caecum: {
    etimologia: 'Ciego, del latín caecum (intestinum), «(intestino) ciego»: fondo de saco sin salida.',
    tipo: 'Primera porción del intestino grueso',
    relaciones: 'Fosa ilíaca derecha; recibe el íleon (válvula ileocecal) y porta el apéndice.',
    clinica: 'Referencia de la apendicitis (punto de McBurney).',
  },
  'vermiform appendix': {
    etimologia: 'Apéndice del latín appendix, «añadido» (de appendere, «colgar»); vermiforme, «con forma de gusano» (vermis).',
    tipo: 'Divertículo del ciego (tejido linfoide)',
    relaciones: 'Fosa ilíaca derecha (punto de McBurney).',
    clinica: 'Su inflamación (apendicitis) es la urgencia quirúrgica abdominal más frecuente: dolor que migra al cuadrante inferior derecho, Blumberg positivo.',
  },
  pancreas: {
    etimologia: 'Del griego pán, «todo» + kréas, «carne»: «todo carne», por su aspecto uniforme sin hueso ni cartílago.',
    tipo: 'Glándula mixta (exocrina y endocrina), retroperitoneal',
    funcion: 'Jugo pancreático (digestión) e insulina/glucagón (islotes de Langerhans).',
    clinica: 'La pancreatitis da dolor epigástrico “en cinturón”; su fallo endocrino, diabetes.',
  },
  ureter: {
    etimologia: 'Uréter, del griego ouretér (de oûron, «orina»): conduce la orina del riñón a la vejiga.',
    tipo: 'Conducto urinario (par)',
    funcion: 'Conduce la orina del riñón a la vejiga por peristaltismo.',
    clinica: 'Los cálculos se enclavan en sus 3 estrecheces → cólico nefrítico (dolor lumbar irradiado a genitales).',
  },
  urethra: {
    etimologia: 'Uretra, del griego ouréthra (de oûron, «orina»): conduce la orina de la vejiga al exterior.',
    tipo: 'Conducto urinario terminal',
    funcion: 'Conduce la orina al exterior (en el varón, también el semen).',
    clinica: 'Vía del sondaje vesical; más corta en la mujer (mayor riesgo de infección urinaria). En el varón, la próstata la rodea.',
  },
  esophagus: {
    etimologia: 'Esófago, del griego oisophágos (oísein, «llevar» + phageîn, «comer»): «el que lleva lo comido».',
    tipo: 'Conducto muscular del tubo digestivo',
    funcion: 'Lleva el bolo de la faringe al estómago (peristaltismo).',
    clinica: 'El reflujo daña su mucosa (esófago de Barrett); las varices esofágicas sangran en la cirrosis. Referencia de la sonda nasogástrica.',
  },
  oesophagus: {
    etimologia: 'Esófago, del griego oisophágos (oísein, «llevar» + phageîn, «comer»): «el que lleva lo comido».',
    tipo: 'Conducto muscular del tubo digestivo',
    funcion: 'Lleva el bolo de la faringe al estómago (peristaltismo).',
    clinica: 'El reflujo daña su mucosa (esófago de Barrett); las varices esofágicas sangran en la cirrosis. Referencia de la sonda nasogástrica.',
  },
  larynx: {
    etimologia: 'Laringe, del griego lárynx: el órgano de la voz (caja fonadora), distinto de la faringe.',
    tipo: 'Órgano de la fonación y vía aérea',
    funcion: 'Produce la voz (cuerdas vocales) y protege la vía aérea en la deglución (epiglotis).',
    clinica: 'Su edema (anafilaxia) o un cuerpo extraño la obstruyen → asfixia (cuerpo extraño: 5 golpes en la espalda alternados con 5 compresiones abdominales, torácicas en el lactante; anafilaxia: adrenalina IM; cricotirotomía de urgencia si todo falla).',
  },
  pharynx: {
    etimologia: 'Faringe, del griego phárynx, «garganta».',
    tipo: 'Conducto musculomembranoso (vía común aire/alimento)',
    funcion: 'Conduce aire y alimento; participa en la deglución.',
    clinica: 'Su exploración valora amigdalitis; el reflejo nauseoso (IX-X) protege la vía aérea.',
  },
  bronchus: {
    etimologia: 'Bronquio, del griego brónkhos, «tráquea, conducto del aire».',
    tipo: 'Conducto respiratorio',
    funcion: 'Conduce el aire de la tráquea a los pulmones.',
    clinica: 'El bronquio derecho es más vertical → los cuerpos extraños y la intubación selectiva caen ahí con más frecuencia.',
  },
  'thyroid gland': {
    etimologia: 'Glándula (latín glans, glandis, «bellota») tiroides, del griego thyreós, «escudo» + eidos, «forma».',
    tipo: 'Glándula endocrina (cuello)',
    funcion: 'Produce hormonas tiroideas (T3, T4) que regulan el metabolismo, y calcitonina.',
    clinica: 'El bocio se palpa y se mueve con la deglución. Hipo/hipertiroidismo alteran peso, FC y temperatura.',
  },
  'adrenal gland': {
    etimologia: 'Glándula suprarrenal, del latín supra, «encima de» + ren, «riñón»: se asienta sobre el polo superior del riñón (la variante «adrenal» usa ad-, «junto a»).',
    tipo: 'Glándula endocrina (sobre el riñón)',
    funcion: 'Corteza: cortisol y aldosterona; médula: adrenalina/noradrenalina.',
    clinica: 'El feocromocitoma causa crisis hipertensivas; la insuficiencia (Addison) da hipotensión e hiperpigmentación.',
  },

  // ── CARTÍLAGOS / LARINGE ──
  'thyroid cartilage': {
    etimologia: 'Cartílago tiroides, del griego thyreós, «escudo» + eidos, «forma».',
    tipo: 'Cartílago laríngeo (el mayor)',
    clinica: 'Forma la “nuez de Adán”. Referencia superior para la cricotirotomía de urgencia.',
  },
  'cricoid cartilage': {
    etimologia: 'Cartílago cricoides, del griego kríkos, «anillo» + eidos, «forma»: es el único anillo cartilaginoso completo de la vía aérea.',
    tipo: 'Cartílago laríngeo (anillo completo)',
    clinica: 'Único anillo cartilaginoso completo de la vía aérea. La presión cricoidea (maniobra de Sellick) busca reducir la broncoaspiración en la intubación, pero su beneficio no está demostrado y ya no se recomienda de rutina.',
  },
  epiglottis: {
    etimologia: 'Del griego epí, «sobre» + glottís, «glotis»: la lámina situada sobre la glotis.',
    tipo: 'Cartílago elástico de la laringe',
    funcion:
      'Cierra la entrada de la laringe (por encima de la glotis) durante la deglución para que el alimento no pase a la vía aérea.',
    clinica:
      'Su inflamación aguda (epiglotitis) es una urgencia que obstruye la vía aérea. Referencia clave al intubar.',
  },

  // ── F5 — estructuras presentes en el modelo que no tenían ficha (2026-06-14) ──
  appendix: {
    etimologia: 'Apéndice, del latín appendix, «añadido» (de appendere, «colgar de»).',
    tipo: 'Apéndice vermiforme (divertículo del ciego)',
    relaciones: 'Fosa ilíaca derecha; su base se proyecta en el punto de McBurney.',
    funcion: 'Tejido linfoide; sin función digestiva esencial.',
    clinica:
      'Su inflamación (apendicitis) da dolor que migra a la fosa ilíaca derecha — urgencia quirúrgica frecuente.',
  },
  prostate: {
    etimologia: 'Próstata, del griego prostátes, «el que está delante» (pro-, delante + histánai, estar): rodea la uretra bajo la vejiga.',
    tipo: 'Glándula del aparato reproductor masculino',
    relaciones: 'Rodea la uretra justo bajo la vejiga; por delante del recto.',
    funcion: 'Aporta parte del líquido seminal.',
    clinica:
      'Su crecimiento benigno (HBP) dificulta la micción; se palpa en el tacto rectal. El PSA y el tacto rectal orientan el cáncer de próstata.',
  },
  thymus: {
    etimologia: 'Timo, del griego thýmos; tradicionalmente se relaciona con thýmon, «tomillo», por el parecido de sus lóbulos con un ramillete.',
    tipo: 'Órgano linfoide del mediastino superior',
    funcion: 'Maduración de los linfocitos T; prominente en la infancia, involuciona con la edad.',
    clinica: 'Se asocia a la miastenia gravis; la timectomía puede mejorarla.',
  },
  'submandibular gland': {
    etimologia: 'Glándula submandibular, del latín sub, «bajo» + mandibula: situada bajo la mandíbula.',
    tipo: 'Glándula salival mayor (suelo de la boca)',
    funcion: 'Secreta saliva (mixta) al suelo de la boca por el conducto submandibular (de Wharton).',
    clinica:
      'Es la localización más frecuente de cálculos salivales (sialolitiasis): dolor e hinchazón que aumentan al comer.',
  },
  'sublingual gland': {
    etimologia: 'Glándula sublingual, del latín sub, «bajo» + lingua, «lengua»: situada bajo la lengua.',
    tipo: 'Glándula salival mayor (bajo la lengua)',
    funcion: 'Secreta saliva (de predominio mucoso) al suelo de la boca.',
    clinica: 'La obstrucción/extravasación de sus conductos puede formar una ránula (quiste sublingual).',
  },
  'seminal gland': {
    etimologia: 'Glándula seminal (vesícula seminal), del latín semen, seminis, «semilla, simiente».',
    tipo: 'Glándula del aparato reproductor masculino (vesícula seminal)',
    relaciones: 'Detrás de la vejiga, por encima de la próstata.',
    funcion:
      'Aporta la mayor parte del líquido seminal (rico en fructosa, que nutre a los espermatozoides).',
    clinica: 'Sus secreciones forman el grueso del semen; se valoran en el estudio de fertilidad.',
  },
  'seminal vesicle': {
    etimologia: 'Vesícula seminal; vesícula del latín vesicula, «ampollita»; seminal de semen, «simiente».',
    tipo: 'Glándula del aparato reproductor masculino (vesícula seminal)',
    relaciones: 'Detrás de la vejiga, por encima de la próstata.',
    funcion:
      'Aporta la mayor parte del líquido seminal (rico en fructosa, que nutre a los espermatozoides).',
    clinica: 'Sus secreciones forman el grueso del semen; se valoran en el estudio de fertilidad.',
  },
}
