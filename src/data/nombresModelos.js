// Nombres de los nodos originales HRA/Open3D; glTF sustituye espacios por '_'.
const NOMBRES = {
  cervicovaginal_junction: ['Unión cervicovaginal', 'Cervicovaginal junction', 'Jonction cervicovaginale', 'Zervikovaginaler Übergang'],
  abdominal_ostium_of_uterine_tube: ['Orificio abdominal de la trompa uterina', 'Abdominal ostium of uterine tube', 'Ostium abdominal de la trompe utérine', 'Abdominales Ostium der Eileiter'],
  body_of_uterus: ['Cuerpo del útero', 'Body of uterus', 'Corps de l’utérus', 'Gebärmutterkörper'],
  fundus_of_uterus: ['Fondo del útero', 'Fundus of uterus', 'Fond de l’utérus', 'Gebärmutterfundus'],
  cornua: ['Cuernos uterinos', 'Uterine horns', 'Cornes utérines', 'Gebärmutterhörner'],
  lower_uterine_segment: ['Segmento uterino inferior', 'Lower uterine segment', 'Segment utérin inférieur', 'Unteres Uterussegment'],
  posterior_wall_of_uterus: ['Pared posterior del útero', 'Posterior wall of uterus', 'Paroi postérieure de l’utérus', 'Hintere Uteruswand'],
  anterior_wall_of_uterus: ['Pared anterior del útero', 'Anterior wall of uterus', 'Paroi antérieure de l’utérus', 'Vordere Uteruswand'],
  cervix: ['Cuello uterino', 'Cervix', 'Col de l’utérus', 'Gebärmutterhals'],
  internal_cervical_os: ['Orificio cervical interno', 'Internal cervical os', 'Orifice cervical interne', 'Innerer Muttermund'],
  external_cervical_os: ['Orificio cervical externo', 'External cervical os', 'Orifice cervical externe', 'Äußerer Muttermund'],
  ovary: ['Ovario', 'Ovary', 'Ovaire', 'Eierstock'],
  uterine_tube_infundibulum: ['Infundíbulo de la trompa uterina', 'Uterine tube infundibulum', 'Infundibulum de la trompe utérine', 'Eileitertrichter'],
  fibria_of_uterine_tube: ['Fimbrias de la trompa uterina', 'Fimbriae of uterine tube', 'Franges de la trompe utérine', 'Eileiterfimbrien'],
  isthmus_of_fallopian_tube: ['Istmo de la trompa uterina', 'Isthmus of uterine tube', 'Isthme de la trompe utérine', 'Eileiteristhmus'],
  ampulla_of_uterine_tube: ['Ampolla de la trompa uterina', 'Ampulla of uterine tube', 'Ampoule de la trompe utérine', 'Eileiterampulle'],
  sacrum: ['Sacro', 'Sacrum', 'Sacrum', 'Kreuzbein'],
  coccyx: ['Cóccix', 'Coccyx', 'Coccyx', 'Steißbein'],
  pubis: ['Pubis', 'Pubis', 'Pubis', 'Schambein'],
  ilium: ['Ilion', 'Ilium', 'Ilion', 'Darmbein'],
  ischium: ['Isquion', 'Ischium', 'Ischion', 'Sitzbein'],
  ethmoid_bone: ['Etmoides', 'Ethmoid bone', 'Ethmoïde', 'Siebbein'],
  frontal_bone: ['Hueso frontal', 'Frontal bone', 'Os frontal', 'Stirnbein'],
  mandible_bone: ['Mandíbula', 'Mandible', 'Mandibule', 'Unterkiefer'],
  occipital_bone: ['Hueso occipital', 'Occipital bone', 'Os occipital', 'Hinterhauptbein'],
  parietal_bone: ['Hueso parietal', 'Parietal bone', 'Os pariétal', 'Scheitelbein'],
  sphenoid_bone: ['Esfenoides', 'Sphenoid bone', 'Sphénoïde', 'Keilbein'],
  vomer: ['Vómer', 'Vomer', 'Vomer', 'Pflugscharbein'],
  inferior_nasal_concha_bone: ['Cornete nasal inferior', 'Inferior nasal concha', 'Cornet nasal inférieur', 'Untere Nasenmuschel'],
  lacrimal_bone: ['Hueso lagrimal', 'Lacrimal bone', 'Os lacrymal', 'Tränenbein'],
  maxilla_bone: ['Maxilar', 'Maxilla', 'Maxillaire', 'Oberkiefer'],
  nasal_bone: ['Hueso nasal', 'Nasal bone', 'Os nasal', 'Nasenbein'],
  palatine_bone: ['Hueso palatino', 'Palatine bone', 'Os palatin', 'Gaumenbein'],
  temporal_bone: ['Hueso temporal', 'Temporal bone', 'Os temporal', 'Schläfenbein'],
  zygomatic_bone: ['Hueso cigomático', 'Zygomatic bone', 'Os zygomatique', 'Jochbein'],
  canine: ['Canino', 'Canine', 'Canine', 'Eckzahn'],
  first_molar_tooth: ['Primer molar', 'First molar', 'Première molaire', 'Erster Molar'],
  second_molar_tooth: ['Segundo molar', 'Second molar', 'Deuxième molaire', 'Zweiter Molar'],
  first_premolar: ['Primer premolar', 'First premolar', 'Première prémolaire', 'Erster Prämolar'],
  second_premolar: ['Segundo premolar', 'Second premolar', 'Deuxième prémolaire', 'Zweiter Prämolar'],
  lateral_incisor: ['Incisivo lateral', 'Lateral incisor', 'Incisive latérale', 'Seitlicher Schneidezahn'],
  medial_incisor: ['Incisivo central', 'Central incisor', 'Incisive centrale', 'Mittlerer Schneidezahn'],
}

function datosNombre(raw) {
  let n = raw.replace(/\.\d+$/, '').replace(/^VH_F_/i, '').replace(/ /g, '_').toLowerCase()
  const lado = /(?:[._](l|r)|^(left|right)_)/.exec(n)
  const izquierda = lado && (lado[1] === 'l' || lado[2] === 'left')
  n = n.replace(/[._](l|r)$/, '').replace(/^(left|right)_/, '')
  const tipoHueso = /_(spongy|compact)_bone$/.exec(n)
  n = n.replace(/_(spongy|compact)_bone$/, '')
  const arcada = Object.hasOwn(NOMBRES, n) ? null : /^(upper|lower)_/.exec(n)
  if (arcada) n = n.replace(/^(upper|lower)_/, '')
  return { n, lado, izquierda, tipoHueso, arcada }
}

export function tieneNombreModelo(raw, idioma = 'es') {
  const { n } = datosNombre(raw)
  const i = ['es', 'en', 'fr', 'de'].indexOf(idioma)
  return Object.hasOwn(NOMBRES, n) && typeof NOMBRES[n][i] === 'string' && NOMBRES[n][i].trim().length > 0
}

export function nombreModelo(raw, idioma = 'es') {
  const i = Math.max(0, ['es', 'en', 'fr', 'de'].indexOf(idioma))
  const { n, lado, izquierda, tipoHueso, arcada } = datosNombre(raw)
  let nombre = NOMBRES[n]?.[i] || n.replace(/_/g, ' ')
  if (tipoHueso) nombre += ' — ' + (tipoHueso[1] === 'spongy' ? ['hueso esponjoso', 'spongy bone', 'os spongieux', 'Spongiosa'] : ['hueso compacto', 'compact bone', 'os compact', 'Kompakta'])[i]
  if (arcada) nombre += ' — ' + (arcada[1] === 'upper' ? ['superior', 'upper', 'supérieure', 'Oberkiefer'] : ['inferior', 'lower', 'inférieure', 'Unterkiefer'])[i]
  if (lado) nombre += ' (' + (izquierda ? ['izq.', 'left', 'gauche', 'links'] : ['der.', 'right', 'droite', 'rechts'])[i] + ')'
  return nombre
}
