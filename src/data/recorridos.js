// ──────────────────────────────────────────────────────────────────────────
// CORPUS · Recorridos guiados ("lecciones")
// ──────────────────────────────────────────────────────────────────────────
// Una lección es una SECUENCIA de pasos. Cada paso enfoca y resalta una
// estructura mientras muestra una explicación. El motor (enfocar/resaltar/
// región/sistema) ya existe; aquí solo va el guion.
//
// Cada paso referencia su estructura por un TÉRMINO DE BÚSQUEDA que se resuelve
// en runtime contra indice.json (robusto a cambios de nombre de los modelos).
// Texto en ES+EN+FR+DE (los 4 idiomas de la UI; traducción anatómica estándar).
// ──────────────────────────────────────────────────────────────────────────
import indice from './indice.json'

const norm = (s) =>
  (s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')

// Resuelve un término a la mejor estructura del índice: la más corta cuyo nombre
// (crudo o runtime) contiene todos los tokens. `sistema` acota la búsqueda.
export function resolverEstructura(term, sistema) {
  const toks = norm(term).split(/\s+/).filter(Boolean)
  if (!toks.length) return null
  let cands = indice.filter((it) => !sistema || it.s === sistema)
  cands = cands.filter((it) => {
    const t = norm(it.r) + ' ' + norm(it.n)
    return toks.every((k) => t.includes(k))
  })
  if (!cands.length) return null
  cands.sort((a, b) => (a.r || a.n).length - (b.r || b.n).length)
  const m = cands[0]
  return { sistema: m.s, raw: m.n, ta: m.r }
}

export const RECORRIDOS = [
  {
    id: 'msup_huesos',
    titulo: { es: 'Huesos del miembro superior', en: 'Bones of the upper limb', fr: 'Os du membre supérieur', de: 'Knochen der oberen Extremität' },
    icono: '💪',
    sistema: 'esqueletico',
    region: 'miembros_sup',
    pasos: [
      { buscar: 'clavicle', titulo: { es: 'Clavícula', en: 'Clavicle', fr: 'Clavicule', de: 'Schlüsselbein' }, texto: { es: 'Hueso en forma de S que une el esternón con la escápula. Es el hueso que más se fractura y es palpable en toda su longitud bajo la piel.', en: 'S-shaped bone joining the sternum to the scapula. The most commonly fractured bone; palpable along its whole length.', fr: 'Os en forme de S reliant le sternum à la scapula. C’est l’os le plus souvent fracturé ; palpable sur toute sa longueur sous la peau.', de: 'S-förmiger Knochen, der das Brustbein mit dem Schulterblatt verbindet. Der am häufigsten gebrochene Knochen; auf ganzer Länge unter der Haut tastbar.' } },
      { buscar: 'scapula', titulo: { es: 'Escápula', en: 'Scapula', fr: 'Scapula', de: 'Schulterblatt' }, texto: { es: 'Hueso plano triangular de la espalda. Su cavidad glenoidea forma el hombro con la cabeza del húmero.', en: 'Flat triangular bone of the back. Its glenoid cavity forms the shoulder with the head of the humerus.', fr: 'Os plat triangulaire du dos. Sa cavité glénoïde forme l’épaule avec la tête de l’humérus.', de: 'Flacher, dreieckiger Knochen des Rückens. Seine Cavitas glenoidalis bildet mit dem Humeruskopf die Schulter.' } },
      { buscar: 'humerus', titulo: { es: 'Húmero', en: 'Humerus', fr: 'Humérus', de: 'Oberarmknochen' }, texto: { es: 'Hueso del brazo. Su cabeza articula con la escápula (hombro) y su extremo distal con radio y cúbito (codo). El nervio radial corre por su cara posterior.', en: 'Bone of the arm. Its head articulates at the shoulder and its distal end at the elbow. The radial nerve runs along its back.', fr: 'Os du bras. Sa tête s’articule avec la scapula (épaule) et son extrémité distale avec le radius et l’ulna (coude). Le nerf radial longe sa face postérieure.', de: 'Knochen des Oberarms. Sein Kopf artikuliert mit dem Schulterblatt (Schulter), sein distales Ende mit Speiche und Elle (Ellenbogen). Der Radialisnerv verläuft an seiner Rückseite.' } },
      { buscar: 'radius', titulo: { es: 'Radio', en: 'Radius', fr: 'Radius', de: 'Speiche' }, texto: { es: 'Hueso lateral del antebrazo (lado del pulgar). Gira sobre el cúbito en la pronosupinación. En su extremo distal se palpa el pulso radial.', en: 'Lateral forearm bone (thumb side). Rotates over the ulna; the radial pulse is taken at its distal end.', fr: 'Os latéral de l’avant-bras (côté du pouce). Il tourne autour de l’ulna lors de la prono-supination ; le pouls radial se prend à son extrémité distale.', de: 'Seitlicher Unterarmknochen (Daumenseite). Dreht sich bei der Umwendbewegung um die Elle; am distalen Ende wird der Radialispuls getastet.' } },
      { buscar: 'ulna', titulo: { es: 'Cúbito', en: 'Ulna', fr: 'Ulna', de: 'Elle' }, texto: { es: 'Hueso medial del antebrazo. Su olécranon forma la punta del codo.', en: 'Medial forearm bone. Its olecranon forms the point of the elbow.', fr: 'Os médial de l’avant-bras. Son olécrâne forme la pointe du coude.', de: 'Medialer Unterarmknochen (Kleinfingerseite). Sein Olekranon bildet die Spitze des Ellenbogens.' } },
      { buscar: 'metacarpal', titulo: { es: 'Mano', en: 'Hand', fr: 'Main', de: 'Hand' }, texto: { es: 'La mano se compone de carpo (muñeca), metacarpo (palma) y falanges (dedos).', en: 'The hand: carpus (wrist), metacarpus (palm) and phalanges (fingers).', fr: 'La main se compose du carpe (poignet), du métacarpe (paume) et des phalanges (doigts).', de: 'Die Hand besteht aus Handwurzel (Karpus), Mittelhand (Metakarpus) und Fingergliedern (Phalangen).' } },
    ],
  },
  {
    id: 'craneo',
    titulo: { es: 'Huesos del cráneo', en: 'Bones of the skull', fr: 'Os du crâne', de: 'Schädelknochen' },
    icono: '🧠',
    sistema: 'esqueletico',
    region: 'cabeza',
    pasos: [
      { buscar: 'frontal bone', titulo: { es: 'Hueso frontal', en: 'Frontal bone', fr: 'Os frontal', de: 'Stirnbein' }, texto: { es: 'Forma la frente y el techo de las órbitas.', en: 'Forms the forehead and the roof of the orbits.', fr: 'Forme le front et le toit des orbites.', de: 'Bildet die Stirn und das Dach der Augenhöhlen.' } },
      { buscar: 'parietal bone', titulo: { es: 'Hueso parietal', en: 'Parietal bone', fr: 'Os pariétal', de: 'Scheitelbein' }, texto: { es: 'Par de huesos que forman gran parte de la bóveda craneal.', en: 'Paired bones forming much of the cranial vault.', fr: 'Paire d’os formant une grande partie de la voûte crânienne.', de: 'Paariger Knochen, der einen Großteil des Schädeldachs bildet.' } },
      { buscar: 'temporal bone', titulo: { es: 'Hueso temporal', en: 'Temporal bone', fr: 'Os temporal', de: 'Schläfenbein' }, texto: { es: 'Aloja el oído. La apófisis mastoides es palpable detrás de la oreja.', en: 'Houses the ear. The mastoid process is palpable behind the ear.', fr: 'Abrite l’oreille. Le processus mastoïde est palpable derrière l’oreille.', de: 'Beherbergt das Ohr. Der Warzenfortsatz (Mastoid) ist hinter dem Ohr tastbar.' } },
      { buscar: 'occipital bone', titulo: { es: 'Hueso occipital', en: 'Occipital bone', fr: 'Os occipital', de: 'Hinterhauptsbein' }, texto: { es: 'Hueso posterior; su agujero magno deja pasar la médula espinal.', en: 'Posterior bone; its foramen magnum transmits the spinal cord.', fr: 'Os postérieur ; son foramen magnum livre passage à la moelle épinière.', de: 'Hinterer Knochen; sein Foramen magnum lässt das Rückenmark passieren.' } },
      { buscar: 'maxilla', titulo: { es: 'Maxilar', en: 'Maxilla', fr: 'Maxillaire', de: 'Oberkiefer' }, texto: { es: 'Forma el maxilar superior y aloja los dientes superiores.', en: 'Forms the upper jaw and holds the upper teeth.', fr: 'Forme la mâchoire supérieure et porte les dents supérieures.', de: 'Bildet den Oberkiefer und trägt die oberen Zähne.' } },
      { buscar: 'mandible', titulo: { es: 'Mandíbula', en: 'Mandible', fr: 'Mandibule', de: 'Unterkiefer' }, texto: { es: 'Único hueso móvil del cráneo; forma el maxilar inferior y la articulación temporomandibular.', en: 'The only mobile skull bone; forms the lower jaw and the TMJ.', fr: 'Seul os mobile du crâne ; forme la mâchoire inférieure et l’articulation temporo-mandibulaire.', de: 'Einziger beweglicher Schädelknochen; bildet den Unterkiefer und das Kiefergelenk.' } },
      { buscar: 'zygomatic', titulo: { es: 'Hueso cigomático', en: 'Zygomatic bone', fr: 'Os zygomatique', de: 'Jochbein' }, texto: { es: 'El pómulo; da forma a la mejilla y al borde lateral de la órbita.', en: 'The cheekbone; shapes the cheek and lateral orbital rim.', fr: 'La pommette ; donne sa forme à la joue et au bord latéral de l’orbite.', de: 'Der Wangenknochen; formt die Wange und den seitlichen Rand der Augenhöhle.' } },
    ],
  },
  {
    id: 'minf_huesos',
    titulo: { es: 'Huesos del miembro inferior', en: 'Bones of the lower limb', fr: 'Os du membre inférieur', de: 'Knochen der unteren Extremität' },
    icono: '🦵',
    sistema: 'esqueletico',
    region: 'miembros_inf',
    pasos: [
      { buscar: 'femur', titulo: { es: 'Fémur', en: 'Femur', fr: 'Fémur', de: 'Oberschenkelknochen' }, texto: { es: 'El hueso más largo y fuerte del cuerpo. Su cabeza articula con la pelvis (cadera).', en: 'The longest, strongest bone. Its head articulates with the pelvis at the hip.', fr: 'L’os le plus long et le plus solide du corps. Sa tête s’articule avec le bassin (hanche).', de: 'Der längste und stärkste Knochen des Körpers. Sein Kopf artikuliert mit dem Becken (Hüfte).' } },
      { buscar: 'patella', titulo: { es: 'Rótula', en: 'Patella', fr: 'Patella', de: 'Kniescheibe' }, texto: { es: 'Hueso sesamoideo de la rodilla, dentro del tendón del cuádriceps; protege la articulación.', en: 'Sesamoid bone of the knee within the quadriceps tendon; protects the joint.', fr: 'Os sésamoïde du genou, dans le tendon du quadriceps ; il protège l’articulation.', de: 'Sesambein des Knies in der Quadrizepssehne; schützt das Gelenk.' } },
      { buscar: 'tibia', titulo: { es: 'Tibia', en: 'Tibia', fr: 'Tibia', de: 'Schienbein' }, texto: { es: 'Hueso medial de la pierna que soporta el peso. Su cara medial y su borde anterior (la espinilla) son subcutáneos.', en: 'Medial weight-bearing leg bone. Its medial surface and anterior border (the shin) are subcutaneous.', fr: 'Os médial de la jambe qui porte le poids. Sa face médiale et son bord antérieur (la crête tibiale) sont sous-cutanés.', de: 'Medialer, gewichttragender Unterschenkelknochen. Seine mediale Fläche und seine Vorderkante liegen direkt unter der Haut.' } },
      { buscar: 'fibula', titulo: { es: 'Peroné', en: 'Fibula', fr: 'Fibula', de: 'Wadenbein' }, texto: { es: 'Hueso lateral y delgado de la pierna; soporta muy poco peso pero forma el maléolo externo del tobillo.', en: 'Slender lateral leg bone; bears very little weight but forms the lateral malleolus.', fr: 'Os latéral et grêle de la jambe ; il porte très peu de poids mais forme la malléole externe de la cheville.', de: 'Schlanker, seitlicher Unterschenkelknochen; trägt nur sehr wenig Gewicht, bildet aber den Außenknöchel.' } },
      { buscar: 'calcaneus', titulo: { es: 'Calcáneo', en: 'Calcaneus', fr: 'Calcanéus', de: 'Fersenbein' }, texto: { es: 'El hueso del talón; recibe el tendón de Aquiles (calcáneo).', en: 'The heel bone; receives the Achilles (calcaneal) tendon.', fr: 'L’os du talon ; reçoit le tendon d’Achille (calcanéen).', de: 'Der Fersenknochen; nimmt die Achillessehne (Fersensehne) auf.' } },
    ],
  },
  {
    id: 'corazon',
    titulo: { es: 'El corazón y los grandes vasos', en: 'The heart and great vessels', fr: 'Le cœur et les gros vaisseaux', de: 'Herz und große Gefäße' },
    icono: '❤️',
    sistema: 'cardiovascular',
    pasos: [
      { buscar: 'heart', titulo: { es: 'Corazón', en: 'Heart', fr: 'Cœur', de: 'Herz' }, texto: { es: 'Órgano muscular que bombea la sangre. Está en el mediastino, detrás del esternón, ligeramente a la izquierda.', en: 'Muscular pump of the blood, in the mediastinum behind the sternum, slightly left.', fr: 'Organe musculaire qui pompe le sang. Situé dans le médiastin, derrière le sternum, légèrement à gauche.', de: 'Muskulöses Organ, das das Blut pumpt. Liegt im Mediastinum hinter dem Brustbein, leicht links.' } },
      { buscar: 'ascending aorta', titulo: { es: 'Aorta', en: 'Aorta', fr: 'Aorte', de: 'Aorta' }, texto: { es: 'La mayor arteria del cuerpo; nace del ventrículo izquierdo y distribuye sangre oxigenada a todo el organismo.', en: 'The largest artery; arises from the left ventricle and distributes oxygenated blood.', fr: 'La plus grande artère du corps ; elle naît du ventricule gauche et distribue le sang oxygéné à tout l’organisme.', de: 'Die größte Arterie des Körpers; entspringt der linken Herzkammer und verteilt sauerstoffreiches Blut im ganzen Körper.' } },
      { buscar: 'superior vena cava', titulo: { es: 'Vena cava superior', en: 'Superior vena cava', fr: 'Veine cave supérieure', de: 'Obere Hohlvene' }, texto: { es: 'Devuelve al corazón la sangre venosa de cabeza, cuello y miembros superiores.', en: 'Returns venous blood from the head, neck and upper limbs to the heart.', fr: 'Ramène au cœur le sang veineux de la tête, du cou et des membres supérieurs.', de: 'Führt das venöse Blut aus Kopf, Hals und oberen Gliedmaßen zum Herzen zurück.' } },
      { buscar: 'common carotid', titulo: { es: 'Arteria carótida', en: 'Carotid artery', fr: 'Artère carotide', de: 'Halsschlagader' }, texto: { es: 'Lleva sangre a la cabeza y el cuello. Su pulso se palpa a un lado del cuello (pulso carotídeo).', en: 'Supplies the head and neck. Its pulse is felt at the side of the neck.', fr: 'Apporte le sang à la tête et au cou. Son pouls se palpe sur le côté du cou (pouls carotidien).', de: 'Versorgt Kopf und Hals mit Blut. Ihr Puls ist seitlich am Hals tastbar (Karotispuls).' } },
    ],
  },
  {
    id: 'abdomen',
    titulo: { es: 'Órganos del abdomen', en: 'Abdominal organs', fr: 'Organes de l’abdomen', de: 'Bauchorgane' },
    icono: '🍎',
    sistema: 'visceras',
    pasos: [
      { buscar: 'stomach', titulo: { es: 'Estómago', en: 'Stomach', fr: 'Estomac', de: 'Magen' }, texto: { es: 'Órgano hueco donde se inicia la digestión de las proteínas; conecta el esófago con el duodeno.', en: 'Hollow organ where protein digestion begins; connects the esophagus to the duodenum.', fr: 'Organe creux où commence la digestion des protéines ; relie l’œsophage au duodénum.', de: 'Hohlorgan, in dem die Eiweißverdauung beginnt; verbindet die Speiseröhre mit dem Zwölffingerdarm.' } },
      { buscar: 'liver', titulo: { es: 'Hígado', en: 'Liver', fr: 'Foie', de: 'Leber' }, texto: { es: 'La glándula más grande; metaboliza nutrientes, produce bilis y depura la sangre. Ocupa el cuadrante superior derecho.', en: 'The largest gland; metabolizes nutrients, makes bile and filters blood. Upper right quadrant.', fr: 'La plus grande glande ; elle métabolise les nutriments, produit la bile et épure le sang. Occupe le quadrant supérieur droit.', de: 'Die größte Drüse; verstoffwechselt Nährstoffe, bildet Galle und reinigt das Blut. Liegt im rechten Oberbauch.' } },
      { buscar: 'small intestine', titulo: { es: 'Intestino delgado', en: 'Small intestine', fr: 'Intestin grêle', de: 'Dünndarm' }, texto: { es: 'Donde se absorbe la mayor parte de los nutrientes; mide unos 6 metros.', en: 'Where most nutrients are absorbed; about 6 metres long.', fr: 'C’est là que la plupart des nutriments sont absorbés ; il mesure environ 6 mètres.', de: 'Hier werden die meisten Nährstoffe aufgenommen; er ist etwa 6 Meter lang.' } },
      { buscar: 'kidney', titulo: { es: 'Riñón', en: 'Kidney', fr: 'Rein', de: 'Niere' }, texto: { es: 'Filtra la sangre y forma la orina. Son retroperitoneales, a ambos lados de la columna.', en: 'Filters blood and forms urine. Retroperitoneal, on either side of the spine.', fr: 'Filtre le sang et forme l’urine. Rétropéritonéaux, de part et d’autre de la colonne vertébrale.', de: 'Filtert das Blut und bildet den Harn. Retroperitoneal, beidseits der Wirbelsäule.' } },
      { buscar: 'spleen', titulo: { es: 'Bazo', en: 'Spleen', fr: 'Rate', de: 'Milz' }, texto: { es: 'Órgano linfoide del cuadrante superior izquierdo; filtra la sangre y participa en la inmunidad.', en: 'Lymphoid organ in the upper left quadrant; filters blood and aids immunity.', fr: 'Organe lymphoïde du quadrant supérieur gauche ; filtre le sang et participe à l’immunité.', de: 'Lymphatisches Organ im linken Oberbauch; filtert das Blut und unterstützt die Immunabwehr.' } },
    ],
  },
]

export const recorridoDe = (id) => RECORRIDOS.find((r) => r.id === id)
