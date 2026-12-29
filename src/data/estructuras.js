// ──────────────────────────────────────────────────────────────────────────
// CORPUS · Nombres y descripciones de estructura (Z-Anatomy, Terminologia Anatomica)
// ──────────────────────────────────────────────────────────────────────────
// Los GLB traen el nombre anatómico de cada nodo (inglés/TA) con sufijo .l/.r de
// lateralidad y, a veces, .NNN de duplicado de Blender.
//
// Política académica: mostramos el nombre TA (estándar internacional) SIEMPRE, y
// el español + descripción cuando están en el diccionario curado. NO inventamos
// traducciones ni datos (peligroso en contenido médico). El docente de anatomía
// amplía FRASES/DESCRIPCIONES con el tiempo. Datos anatómicos estándar.
// ──────────────────────────────────────────────────────────────────────────

import indice from './indice.json'
import { LADO_AB as LADO_AB_ML, NOMBRES, DESC, tituloTA } from './i18n'

// three.js sanea los nombres de nodo en runtime (quita puntos, espacios→_): "Tibia.r"
// llega como "Tibiar". El índice guarda ambos (n = saneado runtime, r = crudo TA).
// SAN2RAW recupera el crudo para poder parsear lateralidad y traducir bien.
const SAN2RAW = {}
for (const it of indice) if (it.n && it.r) SAN2RAW[it.n] = it.r

export function parseEstructura(raw) {
  if (!raw) return { base: 'Estructura', lado: null }
  let n = String(SAN2RAW[raw] || raw).trim()
  n = n.replace(/\.\d{3,}$/, '') // sufijo duplicado Blender (.001, .1726)
  let lado = null
  const m = n.match(/\.(l|r)$/i)
  if (m) {
    lado = m[1].toLowerCase() === 'l' ? 'izq' : 'der'
    n = n.replace(/\.(l|r)$/i, '')
  }
  n = n.replace(/[*'’`?]+$/, '').trim() // limpia sufijos basura (apóstrofo/asterisco/interrogación) del crudo Z-Anatomy
  // Dos piezas izquierdas traen el lado en el nombre y las derechas en el sufijo.
  const izq = lado ? null : n.match(/^left (parietal bone|renal artery)$/i)
  if (izq) return { base: izq[1][0].toUpperCase() + izq[1].slice(1), lado: 'izq' }
  return { base: n, lado }
}

// (La abreviatura de lateralidad por idioma vive en i18n.js → LADO_AB_ML)

// ── Traducciones EN/TA → español (base en minúsculas) ──────────────────────
const FRASES = {
  // ── Esquelético: cráneo ──
  'cranium': 'Cráneo', 'frontal bone': 'Hueso frontal', 'parietal bone': 'Hueso parietal',
  'occipital bone': 'Hueso occipital', 'temporal bone': 'Hueso temporal',
  'sphenoid bone': 'Hueso esfenoides', 'ethmoid bone': 'Hueso etmoides',
  'nasal bone': 'Hueso nasal', 'lacrimal bone': 'Hueso lagrimal',
  'zygomatic bone': 'Hueso cigomático', 'palatine bone': 'Hueso palatino',
  'inferior nasal concha bone': 'Cornete nasal inferior', 'vomer': 'Vómer',
  'maxilla': 'Maxilar', 'mandible': 'Mandíbula', 'hyoid bone': 'Hueso hioides',
  'malleus': 'Martillo', 'incus': 'Yunque', 'stapes': 'Estribo',
  // ── Esquelético: columna y tórax ──
  'vertebral column': 'Columna vertebral', 'cervical vertebra': 'Vértebra cervical',
  'thoracic vertebra': 'Vértebra torácica', 'lumbar vertebra': 'Vértebra lumbar',
  'atlas': 'Atlas', 'axis': 'Axis', 'sacrum': 'Sacro', 'coccyx': 'Cóccix',
  'sternum': 'Esternón', 'manubrium of sternum': 'Manubrio del esternón',
  'rib': 'Costilla', 'costal cartilage': 'Cartílago costal', 'intervertebral disc': 'Disco intervertebral',
  // ── Esquelético: extremidades ──
  'scapula': 'Escápula', 'clavicle': 'Clavícula', 'humerus': 'Húmero', 'radius': 'Radio',
  'ulna': 'Cúbito', 'carpal bones': 'Huesos del carpo', 'scaphoid bone': 'Escafoides',
  'lunate bone': 'Semilunar', 'metacarpal bone': 'Hueso metacarpiano', 'phalanx of hand': 'Falange de la mano',
  'hip bone': 'Hueso coxal', 'ilium': 'Ilion', 'ischium': 'Isquion', 'pubis': 'Pubis',
  'femur': 'Fémur', 'patella': 'Rótula', 'tibia': 'Tibia', 'fibula': 'Peroné',
  'talus': 'Astrágalo', 'calcaneus': 'Calcáneo', 'navicular bone': 'Hueso navicular',
  'cuboid bone': 'Hueso cuboides', 'metatarsal bone': 'Hueso metatarsiano', 'phalanx of foot': 'Falange del pie',
  // ── Cartílagos / laringe ──
  'thyroid cartilage': 'Cartílago tiroides', 'cricoid cartilage': 'Cartílago cricoides',
  'epiglottic cartilage': 'Cartílago epiglótico', 'arytenoid cartilage': 'Cartílago aritenoides',
  // ── Muscular ──
  'masseter': 'Masetero', 'temporalis muscle': 'Músculo temporal',
  'orbicularis oculi muscle': 'Orbicular de los ojos', 'orbicularis oris muscle': 'Orbicular de la boca',
  'sternocleidomastoid muscle': 'Esternocleidomastoideo', 'trapezius muscle': 'Trapecio',
  'deltoid muscle': 'Deltoides', 'pectoralis major muscle': 'Pectoral mayor',
  'pectoralis minor muscle': 'Pectoral menor', 'serratus anterior muscle': 'Serrato anterior',
  'biceps brachii muscle': 'Bíceps braquial', 'triceps brachii muscle': 'Tríceps braquial',
  'brachialis muscle': 'Braquial', 'brachioradialis': 'Braquiorradial',
  'rectus abdominis muscle': 'Recto del abdomen', 'external abdominal oblique muscle': 'Oblicuo externo del abdomen',
  'internal abdominal oblique muscle': 'Oblicuo interno del abdomen', 'transversus abdominis muscle': 'Transverso del abdomen',
  'latissimus dorsi muscle': 'Dorsal ancho', 'erector spinae': 'Erector de la columna',
  'diaphragm': 'Diafragma', 'iliopsoas muscle': 'Iliopsoas', 'gluteus maximus': 'Glúteo mayor',
  'gluteus medius': 'Glúteo medio', 'sartorius muscle': 'Sartorio',
  'quadriceps femoris muscle': 'Cuádriceps femoral', 'rectus femoris muscle': 'Recto femoral',
  'biceps femoris muscle': 'Bíceps femoral', 'semitendinosus': 'Semitendinoso', 'semimembranosus': 'Semimembranoso',
  'gastrocnemius muscle': 'Gastrocnemio', 'soleus muscle': 'Sóleo', 'tibialis anterior': 'Tibial anterior',
  'masticatory muscles': 'Músculos masticadores',
  // ── Cardiovascular: corazón ──
  'heart': 'Corazón', 'right atrium': 'Aurícula derecha', 'left atrium': 'Aurícula izquierda',
  'right ventricle': 'Ventrículo derecho', 'left ventricle': 'Ventrículo izquierdo',
  'aortic valve': 'Válvula aórtica', 'pulmonary valve': 'Válvula pulmonar',
  'interventricular septum': 'Tabique interventricular', 'interatrial septum': 'Tabique interauricular',
  // ── Cardiovascular: arterias ──
  'aorta': 'Aorta', 'aortic arch': 'Arco aórtico', 'thoracic aorta': 'Aorta torácica',
  'abdominal aorta': 'Aorta abdominal', 'pulmonary trunk': 'Tronco pulmonar',
  'right coronary artery': 'Arteria coronaria derecha', 'left coronary artery': 'Arteria coronaria izquierda',
  'common carotid artery': 'Arteria carótida común', 'internal carotid artery': 'Arteria carótida interna',
  'external carotid artery': 'Arteria carótida externa', 'subclavian artery': 'Arteria subclavia',
  'axillary artery': 'Arteria axilar', 'brachial artery': 'Arteria braquial',
  'radial artery': 'Arteria radial', 'ulnar artery': 'Arteria cubital',
  'renal artery': 'Arteria renal', 'splenic artery': 'Arteria esplénica',
  'hepatic artery': 'Arteria hepática', 'common hepatic artery': 'Arteria hepática común',
  'superior mesenteric artery': 'Arteria mesentérica superior', 'inferior mesenteric artery': 'Arteria mesentérica inferior',
  'celiac trunk': 'Tronco celíaco', 'coeliac trunk': 'Tronco celíaco',
  'common iliac artery': 'Arteria ilíaca común', 'internal iliac artery': 'Arteria ilíaca interna',
  'external iliac artery': 'Arteria ilíaca externa', 'femoral artery': 'Arteria femoral',
  'vertebral artery': 'Arteria vertebral', 'basilar artery': 'Arteria basilar',
  'middle cerebral artery': 'Arteria cerebral media', 'anterior cerebral artery': 'Arteria cerebral anterior',
  // ── Cardiovascular: venas ──
  'superior vena cava': 'Vena cava superior', 'inferior vena cava': 'Vena cava inferior',
  'pulmonary vein': 'Vena pulmonar', 'jugular vein': 'Vena yugular', 'portal vein': 'Vena porta',
  // ── Nervioso ──
  'brachial plexus': 'Plexo braquial', 'lumbar plexus': 'Plexo lumbar', 'lumbal plexus': 'Plexo lumbar',
  'sacral plexus': 'Plexo sacro', 'cervical plexus': 'Plexo cervical',
  'sciatic nerve': 'Nervio ciático', 'femoral nerve': 'Nervio femoral', 'tibial nerve': 'Nervio tibial',
  'common fibular nerve': 'Nervio peroneo común', 'median nerve': 'Nervio mediano',
  'ulnar nerve': 'Nervio cubital', 'radial nerve': 'Nervio radial', 'axillary nerve': 'Nervio axilar',
  'musculocutaneous nerve': 'Nervio musculocutáneo', 'vagus nerve': 'Nervio vago',
  'phrenic nerve': 'Nervio frénico', 'intercostal nerve': 'Nervio intercostal',
  'spinal cord': 'Médula espinal', 'spinal nerve': 'Nervio espinal',
  // ── Vísceras ──
  'liver': 'Hígado', 'gallbladder': 'Vesícula biliar', 'stomach': 'Estómago',
  'duodenum': 'Duodeno', 'small intestine': 'Intestino delgado', 'large intestine': 'Intestino grueso',
  'jejunum': 'Yeyuno', 'ileum': 'Íleon', 'ascending colon': 'Colon ascendente',
  'transverse colon': 'Colon transverso', 'descending colon': 'Colon descendente',
  'sigmoid colon': 'Colon sigmoides', 'rectum': 'Recto', 'caecum': 'Ciego', 'cecum': 'Ciego',
  'vermiform appendix': 'Apéndice vermiforme', 'pancreas': 'Páncreas', 'spleen': 'Bazo',
  'kidney': 'Riñón', 'ureter': 'Uréter', 'urinary bladder': 'Vejiga urinaria', 'urethra': 'Uretra',
  'oesophagus': 'Esófago', 'esophagus': 'Esófago', 'trachea': 'Tráquea', 'larynx': 'Laringe',
  'pharynx': 'Faringe', 'lung': 'Pulmón', 'bronchus': 'Bronquio', 'diaphragm muscle': 'Diafragma',
  'external anal sphincter': 'Esfínter anal externo', 'omental taenia': 'Tenia omental',
  'free taenia': 'Tenia libre', 'thyroid gland': 'Glándula tiroides', 'adrenal gland': 'Glándula suprarrenal',
}

// ── Descripciones breves (base en minúsculas) — datos anatómicos estándar ───
const DESCRIPCIONES = {
  'femur': 'Hueso más largo y resistente del cuerpo; forma el muslo. Su cabeza se articula con el acetábulo (cadera) y su extremo distal con la tibia y la rótula (rodilla).',
  'tibia': 'Hueso principal de la pierna; soporta el peso corporal. Se articula arriba con el fémur y abajo con el astrágalo (tobillo).',
  'fibula': 'Hueso lateral y delgado de la pierna; no soporta peso significativo. Su extremo distal forma el maléolo lateral del tobillo.',
  'humerus': 'Hueso del brazo. Su cabeza se articula con la escápula (hombro) y su extremo distal con radio y cúbito (codo). El nervio radial lo rodea en su cara posterior.',
  'patella': 'Hueso sesamoideo dentro del tendón del cuádriceps; protege la rodilla y mejora la palanca de extensión.',
  'frontal bone': 'Forma la frente y el techo de las órbitas. Contiene los senos frontales.',
  'parietal bone': 'Hueso par que forma gran parte de la bóveda craneal (techo y lados del cráneo).',
  'temporal bone': 'Aloja el oído medio e interno. Contiene el conducto auditivo y la apófisis mastoides.',
  'occipital bone': 'Hueso posterior del cráneo; rodea el foramen magno, por donde pasa la médula espinal.',
  'mandible': 'Único hueso móvil del cráneo; aloja los dientes inferiores y forma la articulación temporomandibular.',
  'maxilla': 'Forma el maxilar superior, el paladar duro y parte de las órbitas y fosas nasales. Aloja los dientes superiores.',
  'sternum': 'Hueso plano del centro del tórax; se articula con las clavículas y los cartílagos costales. Referencia para RCP.',
  'rib': 'Hueso plano y curvo que protege el tórax. Hay 12 pares: verdaderas, falsas y flotantes.',
  'vertebral column': 'Eje óseo del tronco formado por 33 vértebras; protege la médula espinal y soporta el cuerpo.',
  'sacrum': 'Hueso triangular formado por 5 vértebras fusionadas; conecta la columna con la pelvis.',
  'scapula': 'Hueso plano del hombro; su cavidad glenoidea recibe la cabeza del húmero.',
  'clavicle': 'Conecta el esternón con la escápula. Es el hueso que se fractura con más frecuencia.',
  'hip bone': 'Formado por ilion, isquion y pubis fusionados; junto al sacro forma la pelvis.',
  'heart': 'Órgano muscular de cuatro cámaras que bombea sangre a todo el cuerpo. Situado en el mediastino, detrás del esternón, desviado a la izquierda.',
  'right atrium': 'Cámara que recibe la sangre venosa del cuerpo por las venas cavas y la pasa al ventrículo derecho.',
  'left atrium': 'Cámara que recibe sangre oxigenada de los pulmones por las venas pulmonares y la pasa al ventrículo izquierdo.',
  'right ventricle': 'Bombea sangre venosa hacia los pulmones a través del tronco pulmonar.',
  'left ventricle': 'Cámara de pared más gruesa; impulsa la sangre oxigenada a todo el cuerpo a través de la aorta.',
  'aorta': 'Arteria más grande del cuerpo; nace del ventrículo izquierdo y distribuye sangre oxigenada a todo el organismo.',
  'pulmonary trunk': 'Lleva sangre venosa del ventrículo derecho a los pulmones para oxigenarse.',
  'common carotid artery': 'Asciende por el cuello e irriga la cabeza; se divide en carótida interna (cerebro) y externa (cara y cuello).',
  'right coronary artery': 'Irriga la aurícula derecha, el ventrículo derecho y parte del sistema de conducción del corazón.',
  'superior vena cava': 'Devuelve al corazón la sangre venosa de cabeza, cuello y miembros superiores.',
  'inferior vena cava': 'Devuelve al corazón la sangre venosa de abdomen, pelvis y miembros inferiores.',
  'liver': 'Glándula más grande del cuerpo; metaboliza nutrientes, produce bilis y depura la sangre. Ocupa el hipocondrio derecho.',
  'gallbladder': 'Almacena y concentra la bilis producida por el hígado y la libera al duodeno durante la digestión.',
  'stomach': 'Órgano hueco en J donde se inicia la digestión por acción del ácido y la pepsina. Ocupa el hipocondrio izquierdo y epigastrio.',
  'duodenum': 'Primera porción del intestino delgado; recibe el quimo del estómago y las secreciones de páncreas e hígado.',
  'small intestine': 'Porción del tubo digestivo (duodeno, yeyuno e íleon) donde se absorbe la mayoría de los nutrientes.',
  'pancreas': 'Glándula mixta: secreta enzimas digestivas (exocrina) e insulina y glucagón (endocrina).',
  'spleen': 'Órgano linfoide en el hipocondrio izquierdo; filtra la sangre y participa en la respuesta inmune.',
  'kidney': 'Filtra la sangre, produce orina y regula el equilibrio hidroelectrolítico y la presión arterial.',
  'urinary bladder': 'Órgano hueco que almacena la orina antes de su eliminación por la uretra.',
  'lung': 'Órgano de la respiración donde ocurre el intercambio de gases. El derecho tiene 3 lóbulos y el izquierdo 2.',
  'trachea': 'Conducto cartilaginoso que lleva el aire desde la laringe a los bronquios.',
  'oesophagus': 'Conducto muscular que transporta el alimento desde la faringe al estómago.',
  'esophagus': 'Conducto muscular que transporta el alimento desde la faringe al estómago.',
  'sciatic nerve': 'Nervio más grueso del cuerpo; inerva la parte posterior del muslo y casi toda la pierna y el pie.',
  'median nerve': 'Inerva músculos del antebrazo y la mano; su compresión en la muñeca causa el síndrome del túnel carpiano.',
  'brachial plexus': 'Red de nervios (C5–T1) que inerva el miembro superior.',
  'spinal cord': 'Cordón nervioso que recorre el conducto vertebral y comunica el encéfalo con el resto del cuerpo.',
  'diaphragm': 'Músculo principal de la respiración; separa el tórax del abdomen. Inervado por el nervio frénico.',
}

// Términos óseos estándar (Terminologia Anatomica) — NO son invenciones, son la
// nomenclatura aceptada en español. Cubren el resto del esqueleto (carpo, tarso,
// esternón, etc.) que no estaba en FRASES.
Object.assign(FRASES, {
  'scaphoid bone': 'Escafoides', 'lunate bone': 'Semilunar', 'triquetrum bone': 'Piramidal',
  'pisiform bone': 'Pisiforme', 'trapezium bone': 'Trapecio', 'trapezoid bone': 'Trapezoide',
  'capitate bone': 'Hueso grande', 'hamate bone': 'Hueso ganchoso',
  'cuboid bone': 'Cuboides', 'navicular bone': 'Navicular',
  'medial cuneiform bone': 'Cuña medial', 'intermediate cuneiform bone': 'Cuña intermedia',
  'lateral cuneiform bone': 'Cuña lateral', 'sesamoid bones of foot': 'Huesos sesamoideos del pie',
  'manubrium': 'Manubrio del esternón', 'body of sternum': 'Cuerpo del esternón',
  'xiphoid process': 'Apófisis xifoides', 'pubic symphysis': 'Sínfisis del pubis',
  'interpubic disc': 'Disco interpúbico', 'glenoid labrum': 'Rodete glenoideo',
  'nasal cartilages': 'Cartílagos nasales', 'left parietal bone': 'Hueso parietal izquierdo',
  'inferior nasal concha bone': 'Cornete nasal inferior', 'epiglottis': 'Epiglotis',
})

// ── Muscular (nomenclatura estándar; términos seguros, los valida un anatomista) ──
Object.assign(FRASES, {
  'abductor digiti minimi': 'Abductor del meñique',
  'abductor digiti minimi of foot': 'Abductor del meñique del pie',
  'abductor hallucis': 'Abductor del dedo gordo',
  'abductor pollicis brevis': 'Abductor corto del pulgar',
  'adductor brevis': 'Aductor corto', 'adductor longus': 'Aductor largo',
  'adductor magnus': 'Aductor mayor', 'adductor minimus': 'Aductor mínimo',
  'anconeus muscle': 'Ancóneo', 'brachioradialis muscle': 'Braquiorradial',
  'bucinator': 'Buccinador', 'calcaneal tendon': 'Tendón calcáneo (de Aquiles)',
  'coccygeus muscle': 'Coccígeo', 'coracobrachialis muscle': 'Coracobraquial',
  'corrugator supercilii': 'Corrugador superciliar',
  'acromial part of deltoid muscle': 'Porción acromial del deltoides',
  'clavicular part of deltoid muscle': 'Porción clavicular del deltoides',
  'scapular part of deltoid uscle': 'Porción escapular del deltoides',
  'depressor anguli oris': 'Depresor del ángulo de la boca',
  'depressor septi nasi': 'Depresor del tabique nasal',
  'anterior belly of digastric muscle': 'Vientre anterior del digástrico',
  'posterior belly of digastric muscle': 'Vientre posterior del digástrico',
  'extensor carpi radialis brevis': 'Extensor radial corto del carpo',
  'extensor carpi radialis longus': 'Extensor radial largo del carpo',
  'extensor digiti minimi': 'Extensor del meñique',
  'extensor digitorum': 'Extensor de los dedos',
  'extensor digitorum brevis': 'Extensor corto de los dedos',
  'extensor digitorum longus': 'Extensor largo de los dedos',
  'extensor hallucis brevis': 'Extensor corto del dedo gordo',
  'extensor hallucis longus': 'Extensor largo del dedo gordo',
  'extensor indicis': 'Extensor del índice',
  'extensor pollicis brevis': 'Extensor corto del pulgar',
  'extensor pollicis longus': 'Extensor largo del pulgar',
  'external abdominal oblique': 'Oblicuo externo del abdomen',
  'internal abdominal oblique': 'Oblicuo interno del abdomen',
  'external intercostal muscles': 'Intercostales externos',
  'internal intercosatlis muscles': 'Intercostales internos',
  'innermost intercostal muscles': 'Intercostales íntimos',
  'fascia lata': 'Fascia lata', 'fibularis brevis': 'Peroneo corto',
  'fibularis longus': 'Peroneo largo', 'fibularis tertius': 'Peroneo anterior',
  'flexor carpi radialis': 'Flexor radial del carpo',
  'flexor digiti minimi of foot': 'Flexor del meñique del pie',
  'flexor digiti minimi of hand': 'Flexor del meñique de la mano',
  'flexor digitorum brevis': 'Flexor corto de los dedos',
  'flexor digitorum longus': 'Flexor largo de los dedos',
  'flexor digitorum profundus': 'Flexor profundo de los dedos',
  'flexor digitorum superficialis': 'Flexor superficial de los dedos',
  'flexor hallucis longus': 'Flexor largo del dedo gordo',
  'flexor pollicis longus': 'Flexor largo del pulgar',
  'frontalis': 'Frontal (occipitofrontal)', 'geniohyoid muscle': 'Geniohioideo',
  'gluteus maximus muscle': 'Glúteo mayor', 'gluteus medius muscle': 'Glúteo medio',
  'gluteus minimus muscle': 'Glúteo menor', 'gracilis muscle': 'Grácil (recto interno)',
  'iliacus muscle': 'Ilíaco', 'inferior gemellus muscle': 'Gemelo inferior',
  'superior gemellus muscle': 'Gemelo superior',
  'inferior oblique muscle': 'Oblicuo inferior (ojo)',
  'superior oblique muscle': 'Oblicuo superior (ojo)',
  'inferior rectus muscle': 'Recto inferior (ojo)',
  'superior rectus muscle': 'Recto superior (ojo)',
  'lateral rectus muscle': 'Recto lateral (ojo)',
  'medial rectus muscle': 'Recto medial (ojo)',
  'levator palpebrae superioris': 'Elevador del párpado superior',
  'infraspinatus muscle': 'Infraespinoso', 'supraspinatus muscle': 'Supraespinoso',
  'inguinal ligament': 'Ligamento inguinal',
  'lateral head of gastrocnemius': 'Cabeza lateral del gastrocnemio',
  'medial head of gastrocnemius': 'Cabeza medial del gastrocnemio',
  'lateral head of triceps brachii muscle': 'Cabeza lateral del tríceps braquial',
  'levator anguli oris': 'Elevador del ángulo de la boca',
  'levator labii superioris': 'Elevador del labio superior',
  'levator scapulae': 'Elevador de la escápula',
  'linea alba': 'Línea alba',
  'long head of biceps brachii': 'Cabeza larga del bíceps braquial',
  'long head of biceps brachii muscle': 'Cabeza larga del bíceps braquial',
  'short head of biceps brachii': 'Cabeza corta del bíceps braquial',
  'long head of biceps femoris muscle': 'Cabeza larga del bíceps femoral',
  'short head of biceps femoris muscle': 'Cabeza corta del bíceps femoral',
  'longissimus capitis': 'Longísimo de la cabeza',
  'longissimus thoracis': 'Longísimo del tórax',
  'longissimus thoracis muscle': 'Longísimo del tórax',
  'longus capitis muscle': 'Largo de la cabeza', 'longus colli muscle': 'Largo del cuello',
  'masseter': 'Masetero', 'deep part of masseter': 'Porción profunda del masetero',
  'superficial part of masseter': 'Porción superficial del masetero',
  'medial pterygoid muscle': 'Pterigoideo medial',
  'inferior head of lateral pterygoid muscle': 'Cabeza inferior del pterigoideo lateral',
  'superior head of lateral pterygoid muscle': 'Cabeza superior del pterigoideo lateral',
  'mentalis muscle': 'Mentoniano', 'mylohyoid muscle': 'Milohioideo',
  'nasalis muscle': 'Nasal', 'obturator externus': 'Obturador externo',
  'obturator internus': 'Obturador interno', 'occipitalis': 'Occipital (occipitofrontal)',
  'omohyoid muscle': 'Omohioideo', 'opponens pollicis muscle': 'Oponente del pulgar',
  'orbicularis oris': 'Orbicular de la boca',
  'orbital part of orbicularis oculi': 'Porción orbitaria del orbicular del ojo',
  'palpebral part of orbicularis oculi': 'Porción palpebral del orbicular del ojo',
  'palmaris longus muscle': 'Palmar largo', 'pectineus muscle': 'Pectíneo',
  'piriformis muscle': 'Piriforme', 'plantaris muscle': 'Plantar delgado',
  'platysma': 'Platisma (cutáneo del cuello)', 'popliteus muscle': 'Poplíteo',
  'procerus': 'Prócer', 'pronator quadratus': 'Pronador cuadrado',
  'psoas muscle': 'Psoas', 'pyramidalis muscle': 'Piramidal del abdomen',
  'quadratus femoris muscle': 'Cuadrado femoral',
  'quadratus lumborum muscle': 'Cuadrado lumbar', 'quadratus plantae muscle': 'Cuadrado plantar',
  'rhomboid major muscle': 'Romboides mayor', 'rhomboid minor muscle': 'Romboides menor',
  'risorius': 'Risorio', 'scalene anterior muscle': 'Escaleno anterior',
  'scalenus posterior': 'Escaleno posterior',
  'semimembranosus muscle': 'Semimembranoso', 'semitendinosus muscle': 'Semitendinoso',
  'serratus posterior inferior muscle': 'Serrato posterior inferior',
  'serratus posterior superior muscle': 'Serrato posterior superior',
  'splenius capitis muscle': 'Esplenio de la cabeza',
  'splenius colli muscle': 'Esplenio del cuello',
  'sternohyoid muscle': 'Esternohioideo', 'sternothyroid muscle': 'Esternotiroideo',
  'stylohyoid muscle': 'Estilohioideo', 'subclavius muscle': 'Subclavio',
  'subscapular muscle': 'Subescapular', 'supinator': 'Supinador',
  'temporoparietalis muscle': 'Temporoparietal', 'teres major muscle': 'Redondo mayor',
  'teres minor muscle': 'Redondo menor', 'thyrohyoid muscle': 'Tirohioideo',
  'tibialis anterior muscle': 'Tibial anterior', 'tibialis posterior muscle': 'Tibial posterior',
  'transversus thoracis muscle': 'Transverso del tórax',
  'tensor fasciae latae': 'Tensor de la fascia lata',
  'vastus intermedius muscle': 'Vasto intermedio', 'vastus lateralis muscle': 'Vasto lateral',
  'vastus medialis muscle': 'Vasto medial', 'zygomaticus major muscle': 'Cigomático mayor',
  'zygomaticus minor muscle': 'Cigomático menor', 'cornea': 'Córnea', 'sclera': 'Esclerótica',
})

// ── Músculos padre que aparecen como cabezas/porciones (incluye typos del PDF) ──
Object.assign(FRASES, {
  'pronator teres muscle': 'Pronador redondo',
  'prontaor teres muscle': 'Pronador redondo',
  'flexor carpi ulnaris': 'Flexor cubital del carpo',
  'extensor carpi ulnaris': 'Extensor cubital del carpo',
  'flexor pollicis brevis': 'Flexor corto del pulgar',
  'adductor hallucis': 'Aductor del dedo gordo',
  'adductor pollicis brevis': 'Aductor corto del pulgar',
  'adductor policis brevis': 'Aductor corto del pulgar',
  'flexor hallucis brevis': 'Flexor corto del dedo gordo',
  'digastric muscle': 'Digástrico',
  'lateral pterygoid muscle': 'Pterigoideo lateral',
  'orbicularis oculi': 'Orbicular del ojo',
})

// ── Cardiovascular (arterias, venas, válvulas) ──
Object.assign(FRASES, {
  'ascending aorta': 'Aorta ascendente', 'anterior tibial artery': 'Arteria tibial anterior',
  'posterior tibial artery': 'Arteria tibial posterior', 'fibular artery': 'Arteria peronea',
  'dorsalis pedis artery': 'Arteria dorsal del pie', 'popliteal artery': 'Arteria poplítea',
  'deep femoral artery': 'Arteria femoral profunda',
  'medial circumflex femoral artery': 'Arteria circunfleja femoral medial',
  'lateral circumflex femoral artery': 'Arteria circunfleja femoral lateral',
  'left common carotid artery': 'Arteria carótida común izquierda',
  'right common carotid artery': 'Arteria carótida común derecha',
  'left subclavian artery': 'Arteria subclavia izquierda',
  'right subclavian artery': 'Arteria subclavia derecha',
  'brachiocephalic trunk': 'Tronco braquiocefálico', 'thyrocervical trunk': 'Tronco tirocervical',
  'subscapular artery': 'Arteria subescapular', 'suprascapular artery': 'Arteria supraescapular',
  'circumflex scapular artery': 'Arteria circunfleja de la escápula',
  'anterior circumflex humeral artery': 'Arteria circunfleja humeral anterior',
  'posterior circumflex humeral artery': 'Arteria circunfleja humeral posterior',
  'deep brachial artery': 'Arteria braquial profunda',
  'lateral thoracic artery': 'Arteria torácica lateral',
  'internal thoracic artery': 'Arteria torácica interna',
  'thoraco-acromial artery': 'Arteria toracoacromial', 'thoracodorsal artery': 'Arteria toracodorsal',
  'transverse cervical artery': 'Arteria cervical transversa',
  'deep cervical artery': 'Arteria cervical profunda',
  'inferior thyroid artery': 'Arteria tiroidea inferior',
  'superficial palmar arch': 'Arco palmar superficial', 'deep palmar arch': 'Arco palmar profundo',
  'plantar arch': 'Arco plantar', 'medial plantar artery': 'Arteria plantar medial',
  'lateral plantar artery': 'Arteria plantar lateral',
  'inferior epigastric artery': 'Arteria epigástrica inferior',
  'superior epigastric artery': 'Arteria epigástrica superior',
  'superficial epigastric artery': 'Arteria epigástrica superficial',
  'internal pudendal artery': 'Arteria pudenda interna', 'lumbar arteries': 'Arterias lumbares',
  'intercostal arteries': 'Arterias intercostales',
  'left renal artery': 'Arteria renal izquierda',
  'inferior phrenic artery': 'Arteria frénica inferior',
  'inferior suprarenal artery': 'Arteria suprarrenal inferior',
  'right testicular artery': 'Arteria testicular derecha',
  'ileocolic artery': 'Arteria ileocólica', 'right colic artery': 'Arteria cólica derecha',
  'left colic artery': 'Arteria cólica izquierda', 'sigmoid arteries': 'Arterias sigmoideas',
  'gastroduodenal artery': 'Arteria gastroduodenal', 'appendicular artery': 'Arteria apendicular',
  'marginal artery': 'Arteria marginal del colon',
  'circumflex artery of heart': 'Arteria circunfleja (coronaria)',
  'posterior cerebral artery': 'Arteria cerebral posterior',
  'superior cerebellar artery': 'Arteria cerebelosa superior',
  'anterior inferior cerebellar artery': 'Arteria cerebelosa anteroinferior',
  'posterior communicating artery': 'Arteria comunicante posterior',
  'anterior spinal artery': 'Arteria espinal anterior',
  'central retinal artery': 'Arteria central de la retina',
  'lacrimal artery': 'Arteria lagrimal', 'supra-orbital artery': 'Arteria supraorbitaria',
  'supratrochlear artery': 'Arteria supratroclear',
  // venas
  'inferior vena cava': 'Vena cava inferior',
  'great saphenous vein': 'Vena safena mayor', 'small saphenous vein': 'Vena safena menor',
  'femoral vein': 'Vena femoral', 'deep femoral vein': 'Vena femoral profunda',
  'popliteal vein': 'Vena poplítea', 'anterior tibial veins': 'Venas tibiales anteriores',
  'posterior tibial veins': 'Venas tibiales posteriores', 'fibular veins': 'Venas peroneas',
  'external iliac vein': 'Vena ilíaca externa', 'internal iliac vein': 'Vena ilíaca interna',
  'common iliac vein': 'Vena ilíaca común', 'axillary vein': 'Vena axilar',
  'subclavian vein': 'Vena subclavia', 'cephalic vein': 'Vena cefálica',
  'basilic vein': 'Vena basílica', 'brachial vein': 'Vena braquial',
  'median cubital vein': 'Vena mediana cubital', 'median antebrachial vein': 'Vena mediana antebraquial',
  'azygos vein': 'Vena ácigos', 'hemi-azygos vein': 'Vena hemiácigos',
  'accessory hemi-azygos vein': 'Vena hemiácigos accesoria',
  'left brachiocephalic vein': 'Vena braquiocefálica izquierda',
  'right brachiocephalic vein': 'Vena braquiocefálica derecha',
  'left internal jugular vein': 'Vena yugular interna izquierda',
  'right internal jugular vein': 'Vena yugular interna derecha',
  'splenic vein': 'Vena esplénica', 'superior mesenteric vein': 'Vena mesentérica superior',
  'coronary sinus': 'Seno coronario', 'great cardiac vein': 'Vena cardíaca magna',
  'middle cardiac vein': 'Vena cardíaca media', 'left renal vein': 'Vena renal izquierda',
  'right renal vein': 'Vena renal derecha', 'right testicular vein': 'Vena testicular derecha',
  'left testicular vein': 'Vena testicular izquierda',
  'lumbar veins': 'Venas lumbares', 'intercostal veins': 'Venas intercostales',
  // válvulas / valvas
  'right coronary leaflet': 'Valva coronaria derecha (válvula aórtica)',
  'left coronary leaflet': 'Valva coronaria izquierda (válvula aórtica)',
  'non-coronary leaflet': 'Valva no coronaria (válvula aórtica)',
  'anterior papillary muscle of right ventricle': 'Músculo papilar anterior (ventrículo derecho)',
  'inferior papillary muscle of right ventricle': 'Músculo papilar inferior (ventrículo derecho)',
  'septal papillary muscle of right ventricle': 'Músculo papilar septal (ventrículo derecho)',
})

// ── Nervioso (nervios, plexo braquial, encéfalo) ──
Object.assign(FRASES, {
  'ulnar nerve': 'Nervio cubital', 'radial nerve': 'Nervio radial',
  'deep branch of radial nerve': 'Rama profunda del nervio radial',
  'superficial branch of radial nerve': 'Rama superficial del nervio radial',
  'deep branch of ulnar nerve': 'Rama profunda del nervio cubital',
  'superficial branch of ulnar nerve': 'Rama superficial del nervio cubital',
  'dorsal branch of ulnar nerve': 'Rama dorsal del nervio cubital',
  'palmar branch of median nerve': 'Rama palmar del nervio mediano',
  'palmar branch of ulnar nerve': 'Rama palmar del nervio cubital',
  'anterior interosseus nerve of forearm': 'Nervio interóseo anterior del antebrazo',
  'posterior interosseus nerve of forearm': 'Nervio interóseo posterior del antebrazo',
  'lateral antebrachial cutaneous nerve': 'Nervio cutáneo antebraquial lateral',
  'medial antebrachial cutaneous nerve': 'Nervio cutáneo antebraquial medial',
  'medial brachial cutaneous nerve': 'Nervio cutáneo braquial medial',
  'long thoracic nerve': 'Nervio torácico largo', 'dorsal scapular nerve': 'Nervio dorsal de la escápula',
  'suprascapular nerve': 'Nervio supraescapular', 'subclavian nerve': 'Nervio subclavio',
  'lateral pectoral nerve': 'Nervio pectoral lateral',
  'superior trunk of brachial plexus': 'Tronco superior del plexo braquial',
  'middle trunk of brachial plexus': 'Tronco medio del plexo braquial',
  'inferior trunk of brachial plexus': 'Tronco inferior del plexo braquial',
  'lateral cord of brachial plexus': 'Fascículo lateral del plexo braquial',
  'medial cord of brachial plexus': 'Fascículo medial del plexo braquial',
  'posterior cord of brachial plexus': 'Fascículo posterior del plexo braquial',
  'anterior cord of brachial plexus': 'Fascículo anterior del plexo braquial',
  'optic nerve (ii)': 'Nervio óptico (II)', 'optic chiasm': 'Quiasma óptico', 'optic tract': 'Cintilla óptica',
  // encéfalo
  'cerebellum': 'Cerebelo', 'midbrain': 'Mesencéfalo', 'pons': 'Puente (protuberancia)',
  'medulla oblongata': 'Bulbo raquídeo', 'thalamus': 'Tálamo', 'hypothalamus': 'Hipotálamo',
  'hypophysis': 'Hipófisis', 'corpus callosum': 'Cuerpo calloso', 'fornix': 'Trígono (fórnix)',
  'caudate nucleus': 'Núcleo caudado', 'putamen': 'Putamen', 'globus pallidus': 'Globo pálido',
  'amygdaloid body': 'Cuerpo amigdalino', 'hippocampus': 'Hipocampo',
  'internal capsule': 'Cápsula interna', 'insula': 'Ínsula',
  'lateral ventricle': 'Ventrículo lateral', 'third ventricle': 'Tercer ventrículo',
  'fourth ventricle': 'Cuarto ventrículo', 'choroid plexus': 'Plexo coroideo',
  'septum pellucidum': 'Septum pellucidum', 'central canal': 'Conducto central (médula)',
  'superior colliculus': 'Colículo superior', 'inferior colliculus': 'Colículo inferior',
  'precentral gyrus': 'Circunvolución precentral', 'postcentral gyrus': 'Circunvolución poscentral',
  'cingulate gyrus': 'Circunvolución del cíngulo', 'occipital lobe': 'Lóbulo occipital',
  'mamillary body': 'Cuerpo mamilar', 'tentorium cerebelli': 'Tienda del cerebelo',
  'lacrimal gland': 'Glándula lagrimal', 'ciliary ganglion': 'Ganglio ciliar',
  'nasolacrimal duct': 'Conducto nasolagrimal', 'lacrimal sac': 'Saco lagrimal',
})

// ── Vísceras (digestivo, respiratorio, urinario, reproductor) ──
Object.assign(FRASES, {
  'tongue': 'Lengua', 'uvula of palate': 'Úvula (campanilla)',
  'gingiva of upper jaw': 'Encía superior', 'gingiva of lower jaw': 'Encía inferior',
  'gingiva (superior)': 'Encía superior', 'gingiva (inferior)': 'Encía inferior',
  'sublingual gland': 'Glándula sublingual', 'submandibular gland': 'Glándula submandibular',
  'pancreatic duct': 'Conducto pancreático', 'bladder': 'Vejiga urinaria',
  'male urethra': 'Uretra masculina', 'bronchi': 'Bronquios', 'main bronchus': 'Bronquio principal',
  'superior lobe of right lung': 'Lóbulo superior del pulmón derecho',
  'middle lobe of right lung': 'Lóbulo medio del pulmón derecho',
  'inferior lobe of right lung': 'Lóbulo inferior del pulmón derecho',
  'superior lobe of left lung': 'Lóbulo superior del pulmón izquierdo',
  'inferior lobe of left lung': 'Lóbulo inferior del pulmón izquierdo',
  'left inferior lobar bronchus': 'Bronquio lobar inferior izquierdo',
  'suprarenal gland': 'Glándula suprarrenal', 'prostate': 'Próstata',
  'seminal gland': 'Vesícula seminal', 'ductus deferens': 'Conducto deferente',
  'epididymis': 'Epidídimo', 'testis': 'Testículo', 'testicle': 'Testículo',
  'glans penis': 'Glande', 'corpus cavernosum of penis': 'Cuerpo cavernoso del pene',
  'corpus spongiosum of penis': 'Cuerpo esponjoso del pene',
  'left lobe of thymus': 'Lóbulo izquierdo del timo', 'right lobe of thymus': 'Lóbulo derecho del timo',
  'mesocolon': 'Mesocolon', 'meso-appendix': 'Mesoapéndice',
})

// ── Partes de órganos (vistas de órganos): segmentos hepáticos (Couinaud),
//    valvas cardíacas, circunvoluciones/comisuras encefálicas, bronquios.
//    Términos estándar Terminologia Anatomica. ──
Object.assign(FRASES, {
  // Corazón — valvas y músculos papilares
  'anterior semilunar leaflet of pulmonary valve': 'Valva semilunar anterior (válvula pulmonar)',
  'left semilunar leaflet of pulmonary valve': 'Valva semilunar izquierda (válvula pulmonar)',
  'right semilunar leaflet of pulmonary valve': 'Valva semilunar derecha (válvula pulmonar)',
  'inferior leaflet of right atrioventricular valve': 'Valva inferior de la válvula tricúspide',
  'septal leaflet of right atrioventricular valve': 'Valva septal de la válvula tricúspide',
  'posterior leaflet of left atrioventricular valve': 'Valva posterior de la válvula mitral',
  'inferior papillary muscle of left ventricle': 'Músculo papilar inferior (ventrículo izquierdo)',
  // Hígado — segmentos de Couinaud
  'anterior lateral segment of liver (vi)': 'Segmento lateral anterior del hígado (VI)',
  'anterior medial segment of liver (v)': 'Segmento medial anterior del hígado (V)',
  'left anterior lateral segment of liver (iii)': 'Segmento lateral anterior izquierdo del hígado (III)',
  'left medial segment of liver': 'Segmento medial izquierdo del hígado',
  'left posterior lateral segment of liver (ii)': 'Segmento lateral posterior izquierdo del hígado (II)',
  'posterior lateral segment of liver (vii)': 'Segmento lateral posterior del hígado (VII)',
  'posterior medial segment of liver (viii)': 'Segmento medial posterior del hígado (VIII)',
  'posterior segment of liver (i)': 'Segmento posterior del hígado (I)',
  // Pulmones — bronquios
  'apical segmental bronchus of right lung (bi)': 'Bronquio segmentario apical del pulmón derecho (B I)',
  'superior left lobar bronchus': 'Bronquio lobar superior izquierdo',
  // Encéfalo — circunvoluciones, comisuras, acueducto, pedúnculo
  'anterior commissure': 'Comisura anterior',
  'posterior commissure': 'Comisura posterior',
  'hippocampal commissure': 'Comisura del hipocampo',
  'aqueduct of midbrain (cerebral aqueduct)': 'Acueducto del mesencéfalo (acueducto cerebral)',
  'superior frontal gyrus': 'Circunvolución frontal superior',
  'middle frontal gyrus': 'Circunvolución frontal media',
  'inferior frontal gyrus': 'Circunvolución frontal inferior',
  'orbital part of inferior frontal gyrus': 'Porción orbitaria de la circunvolución frontal inferior',
  'superior temporal gyrus': 'Circunvolución temporal superior',
  'middle temporal gyrus': 'Circunvolución temporal media',
  'inferior temporal gyrus': 'Circunvolución temporal inferior',
  'parahippocampal gyrus': 'Circunvolución parahipocampal',
  'supramarginal gyrus': 'Circunvolución supramarginal',
  'stria medullaris thalami': 'Estría medular del tálamo',
  'stria terminalis': 'Estría terminal',
  'superior cerebellar peduncle': 'Pedúnculo cerebeloso superior',
  // Ojo y aparato lagrimal
  'cornea': 'Córnea',
  'sclera': 'Esclerótica',
  'short ciliary nerves': 'Nervios ciliares cortos',
  'suspensory ligament of eyeball': 'Ligamento suspensorio del globo ocular',
  'lacrimal canaliculus': 'Canalículo lagrimal',
  'ampulla of lacrimal canaliculus': 'Ampolla del canalículo lagrimal',
  // Glándulas
  'pancreas': 'Páncreas',
})

// ── Cierre de huecos ES (auditoría 2026-06-16) — estructuras que caían al inglés TA.
//    Términos de Terminologia Anatomica estándar en español (NO inventados); se validan
//    igual que el resto con un anatomista. Cubre ramas vasculares finas, músculos
//    profundos del dorso/suboccipitales, ramas nerviosas y núcleos/circunvoluciones.
//    Incluye claves con erratas del crudo Z-Anatomy (ophtalmic, cereballar, sucostal,
//    potserior, lumbal) mapeadas a su nombre correcto. ──
Object.assign(FRASES, {
  // Cardiovascular — arterias, venas y ramas
  'acromial branch of thoraco-acromial artery': 'Rama acromial de la arteria toracoacromial',
  'anterior branch of renal artery': 'Rama anterior de la arteria renal',
  'anterior circumflex humeral vein': 'Vena circunfleja humeral anterior',
  'anterior ethmoidal artery': 'Arteria etmoidal anterior',
  'anterior inferior pancreaticoduodenal artery': 'Arteria pancreaticoduodenal inferior anterior',
  'anterolateral central arteries': 'Arterias centrales anterolaterales',
  'arcuate artery': 'Arteria arqueada del pie',
  'ascending branch of left colic artery': 'Rama ascendente de la arteria cólica izquierda',
  'calcaneal branches of fibular artery': 'Ramas calcáneas de la arteria peronea',
  'calcaneal branches of posterior tibial artery': 'Ramas calcáneas de la arteria tibial posterior',
  'callosomarginal artery': 'Arteria callosomarginal',
  'circumflex fibular branch of posterior tibial artery': 'Rama circunfleja peronea de la arteria tibial posterior',
  'circumflex scapular vein': 'Vena circunfleja de la escápula',
  'colic branch of ileocolic artery': 'Rama cólica de la arteria ileocólica',
  'common palmar digital arteries': 'Arterias digitales palmares comunes',
  'common plantar digital arteries': 'Arterias digitales plantares comunes',
  'deep artery of penis': 'Arteria profunda del pene',
  'deep branch of transverse cervical artery': 'Rama profunda de la arteria cervical transversa',
  'deep dorsal vein of penis': 'Vena dorsal profunda del pene',
  'deep plantar artery': 'Arteria plantar profunda',
  'deep venous palmar arch': 'Arco venoso palmar profundo',
  'deltoid branch of thoraco-acromial artery': 'Rama deltoidea de la arteria toracoacromial',
  'descending branch of left colic artery': 'Rama descendente de la arteria cólica izquierda',
  'dorsal artery of penis': 'Arteria dorsal del pene',
  'dorsal carpal branch of radial artery': 'Rama carpiana dorsal de la arteria radial',
  'dorsal carpal branch of ulnar artery': 'Rama carpiana dorsal de la arteria cubital',
  'dorsal digital arteries of foot': 'Arterias digitales dorsales del pie',
  'dorsal digital veins of foot': 'Venas digitales dorsales del pie',
  'dorsal digital veins of hand': 'Venas digitales dorsales de la mano',
  'dorsal metacarpal arteries': 'Arterias metacarpianas dorsales',
  'dorsal metatarsal veins of foot': 'Venas metatarsianas dorsales del pie',
  'dorsal venous arch of foot': 'Arco venoso dorsal del pie',
  'dorsal venous network of hand': 'Red venosa dorsal de la mano',
  'first posterior intercostal artery': 'Primera arteria intercostal posterior',
  'frontal branches of callosomarginal artery': 'Ramas frontales de la arteria callosomarginal',
  'frontal branches of middle cerebral artery': 'Ramas frontales de la arteria cerebral media',
  'genicular veins': 'Venas geniculares (de la rodilla)',
  'ileal branch of ileocolic artery': 'Rama ileal de la arteria ileocólica',
  'iliolumbar vein': 'Vena iliolumbar',
  'inferior epigastric vein': 'Vena epigástrica inferior',
  'inferior gluteal veins': 'Venas glúteas inferiores',
  'inferior medial genicular artery': 'Arteria genicular medial inferior',
  'inferior ulnar collateral artery': 'Arteria colateral cubital inferior',
  'insular branches of middle cerebral artery': 'Ramas insulares de la arteria cerebral media',
  'intercapitular veins of foot': 'Venas intercapitulares del pie',
  'internal pudendal vein': 'Vena pudenda interna',
  'internal thoracic veins': 'Venas torácicas internas',
  'intrarenal arteries of left kidney': 'Arterias intrarrenales del riñón izquierdo',
  'intrarenal arteries of right kidney': 'Arterias intrarrenales del riñón derecho',
  'intrarenal veins of left kidney': 'Venas intrarrenales del riñón izquierdo',
  'intrarenal veins of right kidney': 'Venas intrarrenales del riñón derecho',
  'lateral circumflex femoral veins': 'Venas circunflejas femorales laterales',
  'lateral occipital artery': 'Arteria occipital lateral',
  'lateral plantar vein': 'Vena plantar lateral',
  'lateral pontine branches of basilar artery': 'Ramas pontinas laterales de la arteria basilar',
  'lateral sacral veins': 'Venas sacras laterales',
  'lateral tarsal artery': 'Arteria tarsiana lateral',
  'lateral thoracic vein': 'Vena torácica lateral',
  'left ascending lumbal vein': 'Vena lumbar ascendente izquierda',
  'left subcostal vein': 'Vena subcostal izquierda',
  'long posterior ciliary arteries': 'Arterias ciliares posteriores largas',
  'medial circumflex femoral veins': 'Venas circunflejas femorales mediales',
  'medial occipital artery': 'Arteria occipital medial',
  'medial palpebral arteries': 'Arterias palpebrales mediales',
  'medial plantar veins': 'Venas plantares mediales',
  'medial pontine branches of basilar artery': 'Ramas pontinas mediales de la arteria basilar',
  'median sacral artery': 'Arteria sacra media',
  'middle colic vein': 'Vena cólica media',
  'middle collateral artery': 'Arteria colateral media',
  'middle genicular artery': 'Arteria genicular media',
  'muscular arteries': 'Arterias musculares',
  'musculophrenic artery': 'Arteria musculofrénica',
  'musculophrenic veins': 'Venas musculofrénicas',
  'olfactory nerve (i)': 'Nervio olfatorio (I)',
  'ophtalmic artery': 'Arteria oftálmica',
  'orbitofrontal branches of anterior cerebral artery': 'Ramas orbitofrontales de la arteria cerebral anterior',
  'orbitofrontal branches of middle cerebral artery': 'Ramas orbitofrontales de la arteria cerebral media',
  'palmar digital veins': 'Venas digitales palmares',
  'palmar metacarpal arteries': 'Arterias metacarpianas palmares',
  'parietal branches of middle cerebral artery': 'Ramas parietales de la arteria cerebral media',
  'parieto-occipital artery': 'Arteria parietooccipital',
  'patellar anastomosis': 'Anastomosis rotuliana',
  'pectoral branches of thoraco-acromial artery': 'Ramas pectorales de la arteria toracoacromial',
  'perforating branch of posterior interosseus artery': 'Rama perforante de la arteria interósea posterior',
  'perforating branches of plantar metatarsal arteries': 'Ramas perforantes de las arterias metatarsianas plantares',
  'perforating femoral arteries': 'Arterias perforantes femorales',
  'perforating femoral veins': 'Venas perforantes femorales',
  'pericallosal artery': 'Arteria pericallosa',
  'plantar digital veins': 'Venas digitales plantares',
  'plantar metatarsal arteries': 'Arterias metatarsianas plantares',
  'plantar metatarsal veins': 'Venas metatarsianas plantares',
  'plantar venous arch': 'Arco venoso plantar',
  'posterior branch of renal artery': 'Rama posterior de la arteria renal',
  'posterior branch of ulnar recurrent artery': 'Rama posterior de la arteria recurrente cubital',
  'posterior circumflex humeral vein': 'Vena circunfleja humeral posterior',
  'posterior ethmoidal artery': 'Arteria etmoidal posterior',
  'posterior inferior cereballar artery': 'Arteria cerebelosa posteroinferior',
  'posterior interosseus artery': 'Arteria interósea posterior',
  'potserior branch of renal artery': 'Rama posterior de la arteria renal',
  'proper palmar digital arteries': 'Arterias digitales palmares propias',
  'proper plantar digital arteries': 'Arterias digitales plantares propias',
  'radial collateral artery': 'Arteria colateral radial',
  'radial veins': 'Venas radiales',
  'recurrent interosseus artery': 'Arteria interósea recurrente',
  'right ascending lumbar vein': 'Vena lumbar ascendente derecha',
  'right colic vein': 'Vena cólica derecha',
  'right gastro-omental vein': 'Vena gastroomental derecha',
  'right subcostal vein': 'Vena subcostal derecha',
  'right superior phrenic vein': 'Vena frénica superior derecha',
  'second posterior intercostal artery': 'Segunda arteria intercostal posterior',
  'septal branches of inferior interventricular artery': 'Ramas septales de la arteria interventricular inferior',
  'septal branches': 'Ramas septales',
  'short posterior ciliary arteries': 'Arterias ciliares posteriores cortas',
  'sigmoid veins': 'Venas sigmoideas',
  'sucostal artery': 'Arteria subcostal',
  'superficial branch of medial plantar artery': 'Rama superficial de la arteria plantar medial',
  'superficial branch of transverse cervical artery': 'Rama superficial de la arteria cervical transversa',
  'superficial dorsal veins of penis': 'Venas dorsales superficiales del pene',
  'superficial epigastric vein': 'Vena epigástrica superficial',
  'superficial venous palmar arch': 'Arco venoso palmar superficial',
  'superior gluteal veins': 'Venas glúteas superiores',
  'superior lateral genicular artery': 'Arteria genicular lateral superior',
  'superior medial genicular artery': 'Arteria genicular medial superior',
  'superior phrenic arteries': 'Arterias frénicas superiores',
  'superior ulnar collateral artery': 'Arteria colateral cubital superior',
  'suprascapular vein': 'Vena supraescapular',
  'supreme intercostal artery': 'Arteria intercostal suprema',
  'temporal branches of middle cerebral artery': 'Ramas temporales de la arteria cerebral media',
  'thoracodorsal vein': 'Vena toracodorsal',
  'ulnar recurrent artery': 'Arteria recurrente cubital',
  'ulnar veins': 'Venas cubitales',
  'vascular system-blue': 'Sistema venoso',
  'vascular system-red': 'Sistema arterial',
  '[right posterolateral branch]': 'Rama posterolateral derecha (coronaria)',
  'grp1': 'Sistema vascular',
  // Esquelético — articulaciones, discos, inserciones
  'articular cartilages of humerus': 'Cartílagos articulares del húmero',
  'articular disc of acromioclavicular joint': 'Disco articular de la articulación acromioclavicular',
  'articular disc of sternoclavicular joint': 'Disco articular de la articulación esternoclavicular',
  'articular surface of scapula': 'Superficie articular de la escápula',
  'extensor digitorum on 5th middle phalanx': 'Extensor de los dedos (falange media del 5.º dedo)',
  'latissimus dorsi on apex of the scapula': 'Dorsal ancho (ángulo de la escápula)',
  // Muscular — dorso profundo, suboccipitales, intrínsecos de mano/pie, periné, mímica
  'adductor pollicis longus': 'Aductor largo del pulgar',
  'common tendinous ring': 'Anillo tendinoso común (de Zinn)',
  'depressor labii superioris': 'Depresor del labio superior',
  'dorsal interossei muscles of foot': 'Músculos interóseos dorsales del pie',
  'dorsal interossei muscles of hand': 'Músculos interóseos dorsales de la mano',
  'dorsal parts of lateral intertransversarii lumborum muscles': 'Porciones dorsales de los músculos intertransversos laterales lumbares',
  'epicranial aponeurosis': 'Aponeurosis epicraneal (gálea)',
  'fibrous loop for intermediate digastric tendon': 'Asa fibrosa para el tendón intermedio del digástrico',
  'iliococcygeus muscle': 'Iliococcígeo',
  'iliocostalis colli muscle': 'Iliocostal del cuello',
  'iliocostalis lumborum muscle': 'Iliocostal lumbar',
  'iliocostalis thoracis muscle': 'Iliocostal del tórax',
  'inferior tarsus': 'Tarso inferior (párpado)',
  'interspinales colli muscles': 'Interespinosos del cuello',
  'interspinales lumborum muscles': 'Interespinosos lumbares',
  'interspinales thoracis muscle': 'Interespinosos del tórax',
  'levator nasolabialis': 'Elevador nasolabial',
  'levatores breves costarum': 'Elevadores cortos de las costillas',
  'levatores longi costarum': 'Elevadores largos de las costillas',
  'long plantar ligament': 'Ligamento plantar largo',
  'longissimus colli muscle': 'Longísimo del cuello',
  'lumbrical muscles of foot': 'Músculos lumbricales del pie',
  'lumbricals muscles of hand': 'Músculos lumbricales de la mano',
  'multifidus colli muscle': 'Multífido del cuello',
  'multifidus lumborum': 'Multífido lumbar',
  'multifidus thoracis': 'Multífido del tórax',
  'obliquus inferior capitis muscle': 'Oblicuo inferior de la cabeza',
  'obliquus superior capitis muscle': 'Oblicuo superior de la cabeza',
  'opponens digiti minimi of foot': 'Oponente del meñique del pie',
  'opponens digiti minimi of hand': 'Oponente del meñique de la mano',
  'palmar interossei muscles of hand': 'Músculos interóseos palmares de la mano',
  'plantar interossei muscles': 'Músculos interóseos plantares',
  'pubococcygeus muscle': 'Pubococcígeo',
  'puborectalis muscle': 'Puborrectal',
  'rectus anterior capitis muscle': 'Recto anterior de la cabeza',
  'rectus lateralis capitis muscle': 'Recto lateral de la cabeza',
  'rectus posterior major capitis muscle': 'Recto posterior mayor de la cabeza',
  'rectus posterior minor capitis muscle': 'Recto posterior menor de la cabeza',
  'scalenus anterior and medius': 'Escalenos anterior y medio',
  'semispinalis colli muscle': 'Semiespinoso del cuello',
  'semispinalis thoracis': 'Semiespinoso del tórax',
  'spinalis capitis muscle': 'Espinoso de la cabeza',
  'spinalis colli muscle': 'Espinoso del cuello',
  'spinalis thoracis muscle': 'Espinoso del tórax',
  'superior tarsus': 'Tarso superior (párpado)',
  'trochlea of superior oblique muscle': 'Tróclea del oblicuo superior',
  'ventral parts of lateral intertransversarii lumborum muscles': 'Porciones ventrales de los músculos intertransversos laterales lumbares',
  // Nervioso — ramas cutáneas/musculares, núcleos, lóbulos, circunvoluciones, senos
  'anterior branch of medial antebrachial cutaneous nerve': 'Rama anterior del nervio cutáneo antebraquial medial',
  'anterior communicating artery': 'Arteria comunicante anterior',
  'cavernous sinus': 'Seno cavernoso',
  'common palmar digital branches of median nerve': 'Ramas digitales palmares comunes del nervio mediano',
  'common palmar digital branches of ulnar nerve': 'Ramas digitales palmares comunes del nervio cubital',
  'communicating branch of median nerve with ulnar nerve': 'Rama comunicante del nervio mediano con el nervio cubital',
  'dorsal digital branches of ulnar nerve': 'Ramas digitales dorsales del nervio cubital',
  'epiphysis': 'Epífisis (glándula pineal)',
  'habenula': 'Habénula',
  'inferior lateral brachial cutaneous nerve': 'Nervio cutáneo braquial lateral inferior',
  'inferior parietal lobule': 'Lobulillo parietal inferior',
  'interpeduncular fossa': 'Fosa interpeduncular',
  'lateral geniculate body': 'Cuerpo geniculado lateral',
  'medial geniculate body': 'Cuerpo geniculado medial',
  'muscular branches of axillary nerve': 'Ramas musculares del nervio axilar',
  'muscular branches of median nerve': 'Ramas musculares del nervio mediano',
  'muscular branches of radial nerve': 'Ramas musculares del nervio radial',
  'muscular branches of ulnar nerve': 'Ramas musculares del nervio cubital',
  'occipitotemporal gyri': 'Circunvoluciones occipitotemporales',
  'posterior antebrachial cutaneous nerve': 'Nervio cutáneo antebraquial posterior',
  'posterior branch of medial antebrachial cutaneous nerve': 'Rama posterior del nervio cutáneo antebraquial medial',
  'proper palmar digital branches of median nerve': 'Ramas digitales palmares propias del nervio mediano',
  'proper palmar digital branches of ulnar nerve': 'Ramas digitales palmares propias del nervio cubital',
  'septal nuclei': 'Núcleos septales',
  'superior lateral brachial cutaneous nerve': 'Nervio cutáneo braquial lateral superior',
  'superior parietal lobule': 'Lobulillo parietal superior',
  'temporal operculum': 'Opérculo temporal',
  'white matter of telencephalon': 'Sustancia blanca del telencéfalo',
  // Vísceras
  'mesocolic taenia': 'Tenia mesocólica',
})

// Traducción por patrón para estructuras numeradas/seriadas (costillas, vértebras,
// metacarpianos/metatarsianos, falanges, discos). Devuelve string o null.
function traducirPatron(key) {
  let m
  if ((m = key.match(/^(\d+)\w* rib$/))) return `${m[1]}.ª costilla`
  if ((m = key.match(/^(\d+)\w* costal cartilage$/))) return `Cartílago costal ${m[1]}`
  if ((m = key.match(/^(\d+)\w* metacarpal bone$/))) return `${m[1]}.º metacarpiano`
  if ((m = key.match(/^(\d+)\w* metatarsal bone$/))) return `${m[1]}.º metatarsiano`
  if ((m = key.match(/^(distal|middle|proximal) phalanx of (\d+)\w* finger( of foot)?$/))) {
    const t = { distal: 'distal', middle: 'media', proximal: 'proximal' }[m[1]]
    return `Falange ${t} del ${m[2]}.º dedo${m[3] ? ' del pie' : ''}`
  }
  if ((m = key.match(/^c(\d+)$/)))
    return `Vértebra cervical C${m[1]}` + (m[1] === '1' ? ' (Atlas)' : m[1] === '2' ? ' (Axis)' : '')
  if ((m = key.match(/^t(\d+)$/))) return `Vértebra torácica T${m[1]}`
  if ((m = key.match(/^l(\d+)$/))) return `Vértebra lumbar L${m[1]}`
  if ((m = key.match(/^intervertebral disc (.+)$/))) return `Disco intervertebral ${m[1].toUpperCase()}`
  return null
}

// Nombres compuestos ES: "lateral head of X" → "Cabeza lateral del <X traducido>".
// Cubre muchas mallas (cabezas/porciones de músculos) que si no caen al inglés.
const PREFIJOS_ES = {
  'long head of': 'Cabeza larga del',
  'short head of': 'Cabeza corta del',
  'lateral head of': 'Cabeza lateral del',
  'medial head of': 'Cabeza medial del',
  'superficial head of': 'Cabeza superficial del',
  'deep head of': 'Cabeza profunda del',
  'oblique head of': 'Cabeza oblicua del',
  'transverse head of': 'Cabeza transversa del',
  'humeral head of': 'Cabeza humeral del',
  'ulnar head of': 'Cabeza cubital del',
  'radial head of': 'Cabeza radial del',
  'clavicular head of': 'Cabeza clavicular del',
  'sternocostal head of': 'Cabeza esternocostal del',
  'inferior head of': 'Cabeza inferior del',
  'superior head of': 'Cabeza superior del',
  'anterior belly of': 'Vientre anterior del',
  'posterior belly of': 'Vientre posterior del',
  'acromial part of': 'Porción acromial del',
  'clavicular part of': 'Porción clavicular del',
  'scapular part of': 'Porción escapular del',
  'sternocostal part of': 'Porción esternocostal del',
  'sternal part of': 'Porción esternal del',
  'costal part of': 'Porción costal del',
  'abdominal part of': 'Porción abdominal del',
  'descending part of': 'Porción descendente del',
  'ascending part of': 'Porción ascendente del',
  'transverse part of': 'Porción transversa del',
  'orbital part of': 'Porción orbitaria del',
  'palpebral part of': 'Porción palpebral del',
  'deep part of': 'Porción profunda del',
  'superficial part of': 'Porción superficial del',
}
function nombreCompuestoEs(key) {
  for (const pre in PREFIJOS_ES) {
    if (key.startsWith(pre + ' ')) {
      const resto = key.slice(pre.length + 1)
      const padreEs =
        FRASES[resto] ||
        FRASES[resto + ' muscle'] ||
        FRASES[resto.replace(/ muscle$/, '')] ||
        traducirPatron(resto)
      const padre = padreEs || tituloTA(resto)
      const p = padre.charAt(0).toLowerCase() + padre.slice(1)
      return `${PREFIJOS_ES[pre]} ${p}`
    }
  }
  return null
}

// Expansión MULTILINGÜE de abreviaturas seriadas (vértebras C/T/L). Z-Anatomy las
// nombra solo con la abreviatura ("L2"), así que sin esto se ven incompletas en
// EN/FR/DE (en ES ya lo cubre traducirPatron). Devuelve nombre completo o null.
const _VERT = {
  c: { es: 'Vértebra cervical', en: 'Cervical vertebra', fr: 'Vertèbre cervicale', de: 'Halswirbel' },
  t: { es: 'Vértebra torácica', en: 'Thoracic vertebra', fr: 'Vertèbre thoracique', de: 'Brustwirbel' },
  l: { es: 'Vértebra lumbar', en: 'Lumbar vertebra', fr: 'Vertèbre lombaire', de: 'Lendenwirbel' },
}
function vertebraML(key, lang) {
  const m = key.match(/^([ctl])(\d{1,2})$/)
  if (!m) return null
  const tipo = _VERT[m[1]][lang] || _VERT[m[1]].en
  const extra = m[1] === 'c' && m[2] === '1' ? ' (Atlas)' : m[1] === 'c' && m[2] === '2' ? ' (Axis)' : ''
  return `${tipo} ${m[1].toUpperCase()}${m[2]}${extra}`
}

// Erratas y ordinales viejos del crudo Z-Anatomy ("2d rib"): se corrigen sólo al
// mostrar; la clave conserva el texto original porque FRASES/NOMBRES dependen de ella.
const _CORRIGE = [
  [/\b2d\b/g, '2nd'], [/\b3d\b/g, '3rd'], [/ophtalmic/gi, 'ophthalmic'], [/cereballar/gi, 'cerebellar'],
  [/(\d(?:st|nd|rd|th)) finger of foot/gi, '$1 toe'],
  [/^LAcrimal/, 'Lacrimal'], [/sucostal/gi, 'subcostal'], [/potserior/gi, 'posterior'], [/lumbal\b/gi, 'lumbar'],
]
const corregirTA = (s) => _CORRIGE.reduce((t, [re, bien]) => t.replace(re, bien), s)

// Mallas que Z-Anatomy dejó sin nombre ("?.l", "???????", "grp1"): se ven, pero no se
// preguntan en el examen ni salen en el buscador.
export function tieneNombre(raw) {
  const { base } = parseEstructura(raw)
  return /[a-z]/i.test(base) && !/^grp\d*$/i.test(base)
}

// Nombre en el idioma pedido. EN = nombre TA (título, casi 100% cobertura);
// FR/DE = diccionario de estructuras mayores con respaldo a EN; ES = FRASES + patrón + compuestos.
// Las vértebras (abreviaturas puras) se expanden en TODOS los idiomas.
const _GENERICO = { es: 'Estructura sin nombre', en: 'Unnamed structure', fr: 'Structure sans nom', de: 'Unbenannte Struktur' }
function nombreDe(base, key, lang) {
  if (!tieneNombre(base)) return _GENERICO[lang] || _GENERICO.es
  const en = tituloTA(corregirTA(base))
  if (lang === 'es') return FRASES[key] || traducirPatron(key) || nombreCompuestoEs(key) || en
  const vert = vertebraML(key, lang)
  if (vert) return vert
  if (lang === 'fr' || lang === 'de') return (NOMBRES[lang] && NOMBRES[lang][key]) || en
  return en // en
}
function descripcionDe(key, lang) {
  if (lang === 'es') return DESCRIPCIONES[key] || null
  return (DESC[lang] && DESC[lang][key]) || DESC.en[key] || null // fr/de caen a EN
}
function hayTraduccion(key, lang) {
  if (lang === 'es') return !!(FRASES[key] || traducirPatron(key))
  if (lang === 'fr' || lang === 'de') return !!(NOMBRES[lang] && NOMBRES[lang][key])
  return false // en: el nombre mostrado YA es el término TA
}

// Devuelve { nombre, ta, base, key, lado, hayTrad, descripcion } en el idioma dado.
export function traducirEstructura(raw, lang = 'es') {
  const { base, lado } = parseEstructura(raw)
  const key = base.toLowerCase()
  const ab = LADO_AB_ML[lang] || LADO_AB_ML.es
  const ladoTxt = lado ? ' (' + ab[lado] + ')' : ''
  const nombreBase = nombreDe(base, key, lang)
  return {
    nombre: nombreBase + ladoTxt,
    nombreBase, // sin (izq)/(der)
    ta: corregirTA(base) + (lado ? (lado === 'der' ? ' (right)' : ' (left)') : ''),
    base,
    key,
    lado,
    hayTrad: hayTraduccion(key, lang),
    descripcion: descripcionDe(key, lang),
  }
}
