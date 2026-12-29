// ──────────────────────────────────────────────────────────────────────────
// CORPUS · Internacionalización (ES / EN / FR / DE)
// ──────────────────────────────────────────────────────────────────────────
// - ES: diccionario completo en estructuras.js (FRASES + patrones + descripciones).
// - EN: el nombre TA ya es inglés/latín → se deriva del nombre base (título).
// - FR/DE: términos estándar de las estructuras MAYORES (esqueleto, órganos,
//   músculos clave). Lo no cubierto cae al nombre EN/TA. El editor de descripción
//   personalizada (localStorage) permite a la institución completar lo que falte.
// Política: no se inventan términos; son nomenclatura anatómica estándar.
// ──────────────────────────────────────────────────────────────────────────

export const IDIOMAS = [
  { id: 'es', label: 'ES', nombre: 'Español' },
  { id: 'en', label: 'EN', nombre: 'English' },
  { id: 'fr', label: 'FR', nombre: 'Français' },
  { id: 'de', label: 'DE', nombre: 'Deutsch' },
]
export const IDIOMA_DEFAULT = 'es'

// Abreviatura de lateralidad por idioma (neutra en género).
export const LADO_AB = {
  es: { izq: 'izq.', der: 'der.' },
  en: { izq: 'L', der: 'R' },
  fr: { izq: 'g.', der: 'dr.' },
  de: { izq: 'li.', der: 're.' },
}

// Textos de interfaz por idioma.
export const T = {
  es: {
    buscar: 'Buscar estructura (fémur, corazón, colon…)',
    tejido: 'Tejido',
    aislar: 'Aislar estructura',
    verTodo: 'Ver todo',
    examen: '🎓 Examen',
    reiniciar: 'Reiniciar vista',
    modoMesa: 'Modo mesa',
    corte: 'Corte / disección',
    capas: 'Capas / sistemas',
    editarDesc: '✎ Descripción',
    guardar: 'Guardar',
    cancelar: 'Cancelar',
    descPlaceholder: 'Escribe una descripción para esta estructura…',
    descPropia: 'Descripción personalizada',
    idioma: 'Idioma',
    atenuarFoco: 'Atenuar el resto al seleccionar',
    segundoIdioma: 'Mostrar un 2º idioma',
    fijarPin: 'Fijar etiqueta (pin)',
    limpiarPins: 'Limpiar pines',
    verSolo: 'Ver solo este sistema',
    mostrarOcultar: 'Mostrar / ocultar',
    opacidadSistema: 'Opacidad',
    todosSistemas: 'Ver todos',
    subsistemas: 'Sub-sistemas',
    frente: 'Frente',
    espalda: 'Espalda',
    lateral: 'Lateral',
    modelos: 'Modelos',
    marca: 'Anatomía 3D · Atelier',
    cerrar: 'Cerrar',
    quitar: 'Quitar',
    tutorial: 'Tutorial',
    activarCorte: 'Activar corte',
    posCorte: 'Posición del corte',
    sagital: 'Sagital',
    coronal: 'Coronal',
    axial: 'Axial',
    voltear: 'Voltear',
    centrar: 'Centrar',
    cargando: 'Cargando modelo 3D…', sinResultados: 'No hay resultados. Prueba con otro nombre.',
    vista: 'Vista',
    recargar: 'Recargar',
    sinWebglTit: 'Tu navegador no puede mostrar 3D',
    sinWebgl: 'CORPUS necesita WebGL. Prueba con Chrome o Safari actualizado, desactiva el modo de ahorro de batería/datos, o ábrelo en una computadora.',
    glPerdidoTit: 'El visor se quedó sin memoria gráfica',
    glPerdido: 'Suele pasar en celulares con muchas pestañas abiertas. Cierra otras apps/pestañas y recarga.',
    errorTit: 'No se pudo cargar el visor 3D',
    error: 'Puede ser memoria gráfica del dispositivo o una conexión interrumpida. Intenta recargar; si estás en un celular, cierra otras pestañas y vuelve a abrir.',
    detalle: 'Detalle técnico',
  },
  en: {
    buscar: 'Search structure (femur, heart, colon…)',
    tejido: 'Tissue',
    aislar: 'Isolate structure',
    verTodo: 'Show all',
    examen: '🎓 Quiz',
    reiniciar: 'Reset view',
    modoMesa: 'Table mode',
    corte: 'Cut / dissection',
    capas: 'Layers / systems',
    editarDesc: '✎ Description',
    guardar: 'Save',
    cancelar: 'Cancel',
    descPlaceholder: 'Write a description for this structure…',
    descPropia: 'Custom description',
    idioma: 'Language',
    atenuarFoco: 'Dim the rest on selection',
    segundoIdioma: 'Show a 2nd language',
    fijarPin: 'Pin label',
    limpiarPins: 'Clear pins',
    verSolo: 'Show only this system',
    mostrarOcultar: 'Show / hide',
    opacidadSistema: 'Opacity',
    todosSistemas: 'Show all',
    subsistemas: 'Subsystems',
    frente: 'Front',
    espalda: 'Back',
    lateral: 'Side',
    modelos: 'Models',
    marca: '3D Anatomy · Atelier',
    cerrar: 'Close',
    quitar: 'Remove',
    tutorial: 'Tutorial',
    activarCorte: 'Toggle cut',
    posCorte: 'Cut position',
    sagital: 'Sagittal',
    coronal: 'Coronal',
    axial: 'Axial',
    voltear: 'Flip',
    centrar: 'Center',
    cargando: 'Loading 3D model…', sinResultados: 'No results. Try another name.',
    vista: 'View',
    recargar: 'Reload',
    sinWebglTit: 'Your browser cannot display 3D',
    sinWebgl: 'CORPUS needs WebGL. Try an up-to-date Chrome or Safari, turn off battery/data saver, or open it on a computer.',
    glPerdidoTit: 'The viewer ran out of graphics memory',
    glPerdido: 'This usually happens on phones with many open tabs. Close other apps/tabs and reload.',
    errorTit: 'The 3D viewer could not load',
    error: 'The device may be low on graphics memory or the connection was interrupted. Try reloading; on a phone, close other tabs and open it again.',
    detalle: 'Technical details',
  },
  fr: {
    buscar: 'Rechercher (fémur, cœur, côlon…)',
    tejido: 'Tissu',
    aislar: 'Isoler la structure',
    verTodo: 'Tout afficher',
    examen: '🎓 Quiz',
    reiniciar: 'Réinitialiser',
    modoMesa: 'Mode table',
    corte: 'Coupe / dissection',
    capas: 'Couches / systèmes',
    editarDesc: '✎ Description',
    guardar: 'Enregistrer',
    cancelar: 'Annuler',
    descPlaceholder: 'Écrivez une description pour cette structure…',
    descPropia: 'Description personnalisée',
    idioma: 'Langue',
    atenuarFoco: 'Atténuer le reste à la sélection',
    segundoIdioma: 'Afficher une 2ᵉ langue',
    fijarPin: 'Épingler l’étiquette',
    limpiarPins: 'Effacer les épingles',
    verSolo: 'Afficher seulement ce système',
    mostrarOcultar: 'Afficher / masquer',
    opacidadSistema: 'Opacité',
    todosSistemas: 'Tout afficher',
    subsistemas: 'Sous-systèmes',
    frente: 'Face',
    espalda: 'Dos',
    lateral: 'Profil',
    modelos: 'Modèles',
    marca: 'Anatomie 3D · Atelier',
    cerrar: 'Fermer',
    quitar: 'Retirer',
    tutorial: 'Tutoriel',
    activarCorte: 'Activer la coupe',
    posCorte: 'Position de la coupe',
    sagital: 'Sagittal',
    coronal: 'Coronal',
    axial: 'Axial',
    voltear: 'Inverser',
    centrar: 'Centrer',
    cargando: 'Chargement du modèle 3D…', sinResultados: 'Aucun résultat. Essaie un autre nom.',
    vista: 'Vue',
    recargar: 'Recharger',
    sinWebglTit: 'Votre navigateur ne peut pas afficher la 3D',
    sinWebgl: 'CORPUS a besoin de WebGL. Essayez Chrome ou Safari à jour, désactivez l’économie de batterie/données, ou ouvrez-le sur un ordinateur.',
    glPerdidoTit: 'Le visualiseur manque de mémoire graphique',
    glPerdido: 'Cela arrive souvent sur les téléphones avec de nombreux onglets ouverts. Fermez d’autres applis/onglets et rechargez.',
    errorTit: 'Impossible de charger le visualiseur 3D',
    error: 'L’appareil manque peut-être de mémoire graphique ou la connexion a été interrompue. Rechargez ; sur téléphone, fermez les autres onglets puis rouvrez.',
    detalle: 'Détail technique',
  },
  de: {
    buscar: 'Struktur suchen (Femur, Herz, Kolon…)',
    tejido: 'Gewebe',
    aislar: 'Struktur isolieren',
    verTodo: 'Alle anzeigen',
    examen: '🎓 Quiz',
    reiniciar: 'Ansicht zurücksetzen',
    modoMesa: 'Tisch-Modus',
    corte: 'Schnitt / Dissektion',
    capas: 'Schichten / Systeme',
    editarDesc: '✎ Beschreibung',
    guardar: 'Speichern',
    cancelar: 'Abbrechen',
    descPlaceholder: 'Beschreibung für diese Struktur eingeben…',
    descPropia: 'Eigene Beschreibung',
    idioma: 'Sprache',
    atenuarFoco: 'Rest bei Auswahl abdunkeln',
    segundoIdioma: 'Zweite Sprache anzeigen',
    fijarPin: 'Etikett anheften',
    limpiarPins: 'Pins löschen',
    verSolo: 'Nur dieses System zeigen',
    mostrarOcultar: 'Ein- / ausblenden',
    opacidadSistema: 'Deckkraft',
    todosSistemas: 'Alle anzeigen',
    subsistemas: 'Untersysteme',
    frente: 'Vorne',
    espalda: 'Hinten',
    lateral: 'Seite',
    modelos: 'Modelle',
    marca: '3D-Anatomie · Atelier',
    cerrar: 'Schließen',
    quitar: 'Entfernen',
    tutorial: 'Einführung',
    activarCorte: 'Schnitt ein-/ausschalten',
    posCorte: 'Schnittposition',
    sagital: 'Sagittal',
    coronal: 'Koronal',
    axial: 'Axial',
    voltear: 'Umkehren',
    centrar: 'Zentrieren',
    cargando: '3D-Modell wird geladen…', sinResultados: 'Keine Treffer. Versuche einen anderen Namen.',
    vista: 'Ansicht',
    recargar: 'Neu laden',
    sinWebglTit: 'Ihr Browser kann kein 3D anzeigen',
    sinWebgl: 'CORPUS benötigt WebGL. Versuchen Sie ein aktuelles Chrome oder Safari, schalten Sie den Energie-/Datensparmodus aus oder öffnen Sie es am Computer.',
    glPerdidoTit: 'Dem Viewer ist der Grafikspeicher ausgegangen',
    glPerdido: 'Das passiert oft auf Handys mit vielen offenen Tabs. Andere Apps/Tabs schließen und neu laden.',
    errorTit: 'Der 3D-Viewer konnte nicht geladen werden',
    error: 'Vielleicht fehlt Grafikspeicher oder die Verbindung wurde unterbrochen. Neu laden; am Handy andere Tabs schließen und erneut öffnen.',
    detalle: 'Technische Details',
  },
}

// Etiquetas de la ficha clínica estructurada (los campos), por idioma.
export const FICHA_LABELS = {
  tipo: { es: 'Tipo', en: 'Type', fr: 'Type', de: 'Typ' },
  etimologia: { es: 'Etimología', en: 'Etymology', fr: 'Étymologie', de: 'Etymologie' },
  origen: { es: 'Origen', en: 'Origin', fr: 'Origine', de: 'Ursprung' },
  insercion: { es: 'Inserción', en: 'Insertion', fr: 'Insertion', de: 'Ansatz' },
  inervacion: { es: 'Inervación', en: 'Innervation', fr: 'Innervation', de: 'Innervation' },
  accion: { es: 'Acción', en: 'Action', fr: 'Action', de: 'Funktion' },
  irrigacion: { es: 'Irrigación', en: 'Blood supply', fr: 'Vascularisation', de: 'Blutversorgung' },
  articula: { es: 'Se articula con', en: 'Articulates with', fr: "S'articule avec", de: 'Artikuliert mit' },
  relieves: { es: 'Accidentes óseos', en: 'Landmarks', fr: 'Reliefs', de: 'Knochenpunkte' },
  ramas: { es: 'Ramas', en: 'Branches', fr: 'Branches', de: 'Äste' },
  territorio: { es: 'Territorio', en: 'Territory', fr: 'Territoire', de: 'Versorgungsgebiet' },
  raices: { es: 'Raíces', en: 'Roots', fr: 'Racines', de: 'Wurzeln' },
  trayecto: { es: 'Trayecto', en: 'Course', fr: 'Trajet', de: 'Verlauf' },
  funcion: { es: 'Función', en: 'Function', fr: 'Fonction', de: 'Funktion' },
  relaciones: { es: 'Relaciones', en: 'Relations', fr: 'Rapports', de: 'Beziehungen' },
  clinica: { es: 'En la clínica', en: 'Clinical note', fr: 'En clinique', de: 'Klinischer Hinweis' },
}
export const PRONUNCIAR = { es: 'Pronunciar', en: 'Pronounce', fr: 'Prononcer', de: 'Aussprechen' }
// Código BCP-47 para la voz del navegador (SpeechSynthesis).
export const VOZ_LANG = { es: 'es-ES', en: 'en-US', fr: 'fr-FR', de: 'de-DE' }
export const ORDEN_FICHA = [
  'tipo',
  'etimologia',
  'origen',
  'insercion',
  'inervacion',
  'accion',
  'funcion',
  'irrigacion',
  'articula',
  'relieves',
  'ramas',
  'territorio',
  'raices',
  'trayecto',
  'relaciones',
]

// Textos del modo examen por idioma.
export const QUIZ = {
  es: { titulo: 'Examen', pregunta: '¿Qué estructura está resaltada en amarillo?', correcto: '✓ ¡Correcto!', era: 'Era:', siguiente: 'Siguiente →', salir: 'Salir', dominadas: 'Dominadas', racha: 'Racha', nuevo: 'Nueva', repaso: 'Repaso', porRepasar: 'por repasar', reiniciarProg: 'Reiniciar progreso', confirmaReinicio: '¿Borrar tu avance en este sistema?', sistema: 'Sistema', progresoTit: 'Tu progreso',
    nivel: 'Nivel', basico: 'Básico', intermedio: 'Intermedio', avanzado: 'Avanzado', localiza: 'Localiza:', tocaModelo: 'Tócala en el modelo. Puedes girarlo y acercarte.', cualquierLado: 'Vale cualquiera de los dos lados.', ladoCuerpo: 'Izquierda y derecha son las del cuerpo, no las de la pantalla.', noEncuentro: 'No la encuentro', tocaste: 'Tocaste:', aqui: 'Está marcada en verde.',
    seguridad: '¿Qué tanta seguridad tienes?', seguro: 'Lo sé', inseguro: 'Tengo dudas', enganosa: 'La diste por segura. Volverá a salir pronto.', resultados: 'Tus resultados', calibracion: 'De las respuestas que marcaste como seguras, acertaste {a} de {b}.', sinSeguras: 'Esta vez no marcaste ninguna respuesta como segura.', repasaPrimero: 'Repasa primero las que dabas por seguras', otrasFalladas: 'También fallaste', elegiste: 'elegiste', sinHallar: 'no la encontraste', seguir: 'Seguir practicando', cerrar: 'Cerrar', sinFallas: 'No fallaste ninguna.' },
  en: { titulo: 'Quiz', pregunta: 'Which structure is highlighted in yellow?', correcto: '✓ Correct!', era: 'It was:', siguiente: 'Next →', salir: 'Exit', dominadas: 'Mastered', racha: 'Streak', nuevo: 'New', repaso: 'Review', porRepasar: 'to review', reiniciarProg: 'Reset progress', confirmaReinicio: 'Erase your progress in this system?', sistema: 'System', progresoTit: 'Your progress',
    nivel: 'Level', basico: 'Basic', intermedio: 'Intermediate', avanzado: 'Advanced', localiza: 'Locate:', tocaModelo: 'Tap or click it on the model. You can rotate and zoom.', cualquierLado: 'Either side counts.', ladoCuerpo: 'Left and right are the body’s, not the screen’s.', noEncuentro: 'I can’t find it', tocaste: 'You chose:', aqui: 'It is marked in green.',
    seguridad: 'How sure are you?', seguro: 'I’m sure', inseguro: 'I’m not sure', enganosa: 'You were sure about this one. It will come back soon.', resultados: 'Your results', calibracion: 'Of the answers you were sure about, {a} of {b} were right.', sinSeguras: 'You didn’t mark any answer as sure this time.', repasaPrimero: 'Review first: you were sure, and it was something else', otrasFalladas: 'You also missed', elegiste: 'you chose', sinHallar: 'you didn’t find it', seguir: 'Keep practising', cerrar: 'Close', sinFallas: 'You didn’t miss any.' },
  fr: { titulo: 'Quiz', pregunta: 'Quelle structure est surlignée en jaune ?', correcto: '✓ Correct !', era: 'C’était :', siguiente: 'Suivant →', salir: 'Quitter', dominadas: 'Maîtrisées', racha: 'Série', nuevo: 'Nouvelle', repaso: 'Révision', porRepasar: 'à réviser', reiniciarProg: 'Réinit. progrès', confirmaReinicio: 'Effacer ta progression dans ce système ?', sistema: 'Système', progresoTit: 'Ta progression',
    nivel: 'Niveau', basico: 'Débutant', intermedio: 'Intermédiaire', avanzado: 'Avancé', localiza: 'Localise :', tocaModelo: 'Clique dessus sur le modèle. Tu peux le tourner et zoomer.', cualquierLado: 'Les deux côtés sont acceptés.', ladoCuerpo: 'La gauche et la droite sont celles du corps, pas de l’écran.', noEncuentro: 'Je ne la trouve pas', tocaste: 'Tu as cliqué sur :', aqui: 'Elle est marquée en vert.',
    seguridad: 'Quel est ton degré de certitude ?', seguro: 'Je le sais', inseguro: 'J’ai un doute', enganosa: 'Tu pensais le savoir. Elle reviendra bientôt.', resultados: 'Tes résultats', calibracion: 'Quand tu pensais savoir, {a} réponses sur {b} étaient justes.', sinSeguras: 'Cette fois, tu n’as marqué aucune réponse comme sûre.', repasaPrimero: 'À revoir d’abord : tu pensais les connaître', otrasFalladas: 'Autres erreurs', elegiste: 'tu as choisi', sinHallar: 'tu ne l’as pas trouvée', seguir: 'Continuer', cerrar: 'Fermer', sinFallas: 'Aucune erreur.' },
  de: { titulo: 'Quiz', pregunta: 'Welche Struktur ist gelb markiert?', correcto: '✓ Richtig!', era: 'Es war:', siguiente: 'Weiter →', salir: 'Beenden', dominadas: 'Gemeistert', racha: 'Serie', nuevo: 'Neu', repaso: 'Wiederholung', porRepasar: 'zu wiederholen', reiniciarProg: 'Fortschritt zurücksetzen', confirmaReinicio: 'Deinen Fortschritt in diesem System löschen?', sistema: 'System', progresoTit: 'Dein Fortschritt',
    nivel: 'Stufe', basico: 'Einfach', intermedio: 'Mittel', avanzado: 'Schwer', localiza: 'Finde:', tocaModelo: 'Klicke sie im Modell an. Du kannst drehen und zoomen.', cualquierLado: 'Beide Seiten zählen.', ladoCuerpo: 'Links und rechts gelten für den Körper, nicht für den Bildschirm.', noEncuentro: 'Ich finde sie nicht', tocaste: 'Angeklickt:', aqui: 'Sie ist grün markiert.',
    seguridad: 'Wie sicher bist du?', seguro: 'Ich bin sicher', inseguro: 'Ich bin nicht sicher', enganosa: 'Du warst dir sicher. Sie kommt bald wieder.', resultados: 'Deine Ergebnisse', calibracion: 'Als du dir sicher warst, waren {a} von {b} Antworten richtig.', sinSeguras: 'Diesmal hast du keine Antwort als sicher markiert.', repasaPrimero: 'Zuerst wiederholen: hier warst du dir sicher', otrasFalladas: 'Weitere Fehler', elegiste: 'gewählt:', sinHallar: 'nicht gefunden', seguir: 'Weiter üben', cerrar: 'Schließen', sinFallas: 'Keine Fehler.' },
}

// Nombres de sistema por idioma (id de sistema → nombre).
export const SISTEMA_NOMBRE = {
  esqueletico: { es: 'Sistema esquelético', en: 'Skeletal system', fr: 'Système squelettique', de: 'Skelettsystem' },
  muscular: { es: 'Sistema muscular', en: 'Muscular system', fr: 'Système musculaire', de: 'Muskelsystem' },
  cardiovascular: { es: 'Sistema cardiovascular', en: 'Cardiovascular system', fr: 'Système cardiovasculaire', de: 'Herz-Kreislauf-System' },
  nervioso: { es: 'Sistema nervioso', en: 'Nervous system', fr: 'Système nerveux', de: 'Nervensystem' },
  visceras: { es: 'Vísceras (órganos)', en: 'Viscera (organs)', fr: 'Viscères (organes)', de: 'Eingeweide (Organe)' },
}

// Sub-sistemas viscerales (F2) — nombre por idioma.
export const SUBSISTEMA_NOMBRE = {
  respiratorio: { es: 'Respiratorio', en: 'Respiratory', fr: 'Respiratoire', de: 'Atmungssystem' },
  digestivo: { es: 'Digestivo', en: 'Digestive', fr: 'Digestif', de: 'Verdauungssystem' },
  urinario: { es: 'Urinario', en: 'Urinary', fr: 'Urinaire', de: 'Harnsystem' },
  endocrino: { es: 'Endócrino', en: 'Endocrine', fr: 'Endocrinien', de: 'Endokrines System' },
}

// Tejidos por idioma: [nombre, descripción genérica] (respaldo cuando la estructura
// no tiene descripción propia). Clave = nombre de material del GLB.
const TEJIDO_INFO = {
  Bone: {
    es: ['Hueso', 'Tejido óseo rígido que forma el esqueleto y protege los órganos.'],
    en: ['Bone', 'Rigid osseous tissue that forms the skeleton and protects the organs.'],
    fr: ['Os', 'Tissu osseux rigide qui forme le squelette et protège les organes.'],
    de: ['Knochen', 'Festes Knochengewebe, das das Skelett bildet und die Organe schützt.'],
  },
  Cartilage: {
    es: ['Cartílago', 'Tejido conectivo flexible que recubre articulaciones y da forma a ciertas estructuras.'],
    en: ['Cartilage', 'Flexible connective tissue that lines joints and shapes certain structures.'],
    fr: ['Cartilage', 'Tissu conjonctif souple qui recouvre les articulations.'],
    de: ['Knorpel', 'Flexibles Bindegewebe, das Gelenke auskleidet und Strukturen formt.'],
  },
  Ligament: {
    es: ['Ligamento', 'Banda de tejido fibroso que une huesos y estabiliza articulaciones.'],
    en: ['Ligament', 'Band of fibrous tissue connecting bones and stabilising joints.'],
    fr: ['Ligament', 'Bande de tissu fibreux qui relie les os et stabilise les articulations.'],
    de: ['Band', 'Faserband, das Knochen verbindet und Gelenke stabilisiert.'],
  },
  Muscles: {
    es: ['Músculo', 'Tejido contráctil responsable del movimiento.'],
    en: ['Muscle', 'Contractile tissue responsible for movement.'],
    fr: ['Muscle', 'Tissu contractile responsable du mouvement.'],
    de: ['Muskel', 'Kontraktiles Gewebe, das für Bewegung sorgt.'],
  },
  Artery: {
    es: ['Arteria', 'Vaso que lleva sangre desde el corazón hacia los tejidos.'],
    en: ['Artery', 'Vessel carrying blood from the heart to the tissues.'],
    fr: ['Artère', 'Vaisseau qui transporte le sang du cœur vers les tissus.'],
    de: ['Arterie', 'Gefäß, das Blut vom Herzen zu den Geweben führt.'],
  },
  Vein: {
    es: ['Vena', 'Vaso que devuelve la sangre desde los tejidos al corazón.'],
    en: ['Vein', 'Vessel returning blood from the tissues to the heart.'],
    fr: ['Veine', 'Vaisseau qui ramène le sang des tissus vers le cœur.'],
    de: ['Vene', 'Gefäß, das Blut aus den Geweben zum Herzen zurückführt.'],
  },
  Nerve: {
    es: ['Nervio', 'Haz de fibras que transmite señales entre el sistema nervioso y el cuerpo.'],
    en: ['Nerve', 'Bundle of fibres transmitting signals between the nervous system and the body.'],
    fr: ['Nerf', 'Faisceau de fibres transmettant les signaux nerveux.'],
    de: ['Nerv', 'Faserbündel, das Signale zwischen Nervensystem und Körper überträgt.'],
  },
  Brain: { es: ['Encéfalo', null], en: ['Brain', null], fr: ['Cerveau', null], de: ['Gehirn', null] },
  Organ: { es: ['Órgano', null], en: ['Organ', null], fr: ['Organe', null], de: ['Organ', null] },
  Lung: { es: ['Pulmón', null], en: ['Lung', null], fr: ['Poumon', null], de: ['Lunge', null] },
  Mucosa: { es: ['Mucosa', null], en: ['Mucosa', null], fr: ['Muqueuse', null], de: ['Schleimhaut', null] },
  Gland: { es: ['Glándula', null], en: ['Gland', null], fr: ['Glande', null], de: ['Drüse', null] },
  Cornea: { es: ['Córnea', null], en: ['Cornea', null], fr: ['Cornée', null], de: ['Hornhaut', null] },
  Eye: { es: ['Ojo', null], en: ['Eye', null], fr: ['Œil', null], de: ['Auge', null] },
  Nucleus: { es: ['Núcleo', null], en: ['Nucleus', null], fr: ['Noyau', null], de: ['Kern', null] },
  LCR: { es: ['Líquido cefalorraquídeo', null], en: ['Cerebrospinal fluid', null], fr: ['Liquide cérébrospinal', null], de: ['Liquor', null] },
  'White matter': { es: ['Sustancia blanca', null], en: ['White matter', null], fr: ['Substance blanche', null], de: ['Weiße Substanz', null] },
  Cerebellum: { es: ['Cerebelo', null], en: ['Cerebellum', null], fr: ['Cervelet', null], de: ['Kleinhirn', null] },
  Ductus: { es: ['Conducto', null], en: ['Duct', null], fr: ['Conduit', null], de: ['Gang', null] },
  Bronchi: { es: ['Bronquios', null], en: ['Bronchi', null], fr: ['Bronches', null], de: ['Bronchien', null] },
  Peritoneum: { es: ['Peritoneo', null], en: ['Peritoneum', null], fr: ['Péritoine', null], de: ['Peritoneum', null] },
  'Muscular ending': { es: ['Inserción muscular', null], en: ['Muscle attachment', null], fr: ['Insertion musculaire', null], de: ['Muskelansatz', null] },
  Default: { es: ['—', null], en: ['—', null], fr: ['—', null], de: ['—', null] },
  Intestine: { es: ['Intestino', null], en: ['Intestine', null], fr: ['Intestin', null], de: ['Darm', null] },
}

// Z-Anatomy etiqueta fascias, aponeurosis, tendones, ligamentos y membranas con el
// material "Muscles" → salían como "Músculo". Si el NOMBRE indica tejido conectivo,
// eso manda. Usa límites de palabra: "\bfascia\b" NO matchea "tensor fasciae latae"
// (que SÍ es un músculo).
const TEJIDO_NOMBRE = [
  [/\bfascia\b/i, { es: ['Fascia', 'Lámina de tejido conectivo que envuelve músculos y órganos.'], en: ['Fascia', 'Sheet of connective tissue investing muscles and organs.'], fr: ['Fascia', 'Feuillet de tissu conjonctif.'], de: ['Faszie', 'Bindegewebshülle der Muskeln.'] }],
  [/\baponeuros/i, { es: ['Aponeurosis', 'Lámina tendinosa que une músculo a hueso o a otro músculo.'], en: ['Aponeurosis', null], fr: ['Aponévrose', null], de: ['Aponeurose', null] }],
  [/\btendon\b/i, { es: ['Tendón', 'Banda fibrosa que une el músculo al hueso.'], en: ['Tendon', null], fr: ['Tendon', null], de: ['Sehne', null] }],
  [/\bligament/i, { es: ['Ligamento', 'Banda fibrosa que une huesos y estabiliza articulaciones.'], en: ['Ligament', null], fr: ['Ligament', null], de: ['Band', null] }],
  [/\bretinacul/i, { es: ['Retináculo', null], en: ['Retinaculum', null], fr: ['Rétinaculum', null], de: ['Retinaculum', null] }],
  [/\bmembrane\b/i, { es: ['Membrana', null], en: ['Membrane', null], fr: ['Membrane', null], de: ['Membran', null] }],
  [/\braphe\b/i, { es: ['Rafe', null], en: ['Raphe', null], fr: ['Raphé', null], de: ['Raphe', null] }],
]
function tejidoPorNombre(base, lang) {
  const b = base || ''
  for (const [re, info] of TEJIDO_NOMBRE) {
    if (re.test(b)) {
      const x = info[lang] || info.es
      return { nombre: x[0], desc: x[1] }
    }
  }
  return null
}

// Devuelve { nombre, desc } del tejido. `base` = nombre de la estructura (para
// corregir fascias/tendones mal etiquetados como músculo).
export function traducirTejido(material, lang = 'es', base = '') {
  const porNombre = tejidoPorNombre(base, lang)
  if (porNombre) return porNombre
  const m = (material || '').replace(/\.\d+$/, '').trim()
  const info = TEJIDO_INFO[m] || TEJIDO_INFO[m.charAt(0).toUpperCase() + m.slice(1)]
  if (!info) return { nombre: m || '—', desc: null }
  const x = info[lang] || info.es
  return { nombre: x[0], desc: x[1] }
}

// Nombres FR/DE de estructuras mayores (clave = base en minúsculas).
export const NOMBRES_FR = {
  // cráneo
  'frontal bone': 'Os frontal', 'parietal bone': 'Os pariétal', 'left parietal bone': 'Os pariétal gauche',
  'occipital bone': 'Os occipital', 'temporal bone': 'Os temporal', 'sphenoid bone': 'Os sphénoïde',
  'ethmoid bone': 'Os ethmoïde', 'nasal bone': 'Os nasal', 'zygomatic bone': 'Os zygomatique',
  'maxilla': 'Maxillaire', 'mandible': 'Mandibule', 'vomer': 'Vomer', 'palatine bone': 'Os palatin',
  'lacrimal bone': 'Os lacrymal', 'hyoid bone': 'Os hyoïde', 'inferior nasal concha bone': 'Cornet nasal inférieur',
  // columna y tórax
  'vertebral column': 'Colonne vertébrale', 'sacrum': 'Sacrum', 'coccyx': 'Coccyx',
  'sternum': 'Sternum', 'manubrium': 'Manubrium sternal', 'body of sternum': 'Corps du sternum',
  'xiphoid process': 'Processus xiphoïde', 'rib': 'Côte', 'costal cartilage': 'Cartilage costal',
  // extremidades
  'scapula': 'Scapula (omoplate)', 'clavicle': 'Clavicule', 'humerus': 'Humérus', 'radius': 'Radius',
  'ulna': 'Ulna (cubitus)', 'hip bone': 'Os coxal', 'femur': 'Fémur', 'patella': 'Patella (rotule)',
  'tibia': 'Tibia', 'fibula': 'Fibula (péroné)', 'talus': 'Talus', 'calcaneus': 'Calcanéus',
  'scaphoid bone': 'Scaphoïde', 'lunate bone': 'Semi-lunaire', 'navicular bone': 'Os naviculaire',
  'cuboid bone': 'Os cuboïde',
  // cartílagos
  'thyroid cartilage': 'Cartilage thyroïde', 'epiglottis': 'Épiglotte', 'nasal cartilages': 'Cartilages nasaux',
  // órganos
  'heart': 'Cœur', 'right atrium': 'Oreillette droite', 'left atrium': 'Oreillette gauche',
  'right ventricle': 'Ventricule droit', 'left ventricle': 'Ventricule gauche',
  'aorta': 'Aorte', 'liver': 'Foie', 'stomach': 'Estomac', 'spleen': 'Rate', 'pancreas': 'Pancréas',
  'kidney': 'Rein', 'lung': 'Poumon', 'trachea': 'Trachée', 'oesophagus': 'Œsophage', 'esophagus': 'Œsophage',
  'urinary bladder': 'Vessie', 'bladder': 'Vessie', 'tongue': 'Langue', 'prostate': 'Prostate',
  'suprarenal gland': 'Glande surrénale', 'gallbladder': 'Vésicule biliaire',
  // músculos clave
  'masseter': 'Masséter', 'deltoid muscle': 'Deltoïde', 'pectoralis major muscle': 'Grand pectoral',
  'biceps brachii muscle': 'Biceps brachial', 'triceps brachii muscle': 'Triceps brachial',
  'rectus abdominis muscle': 'Droit de l’abdomen', 'gluteus maximus muscle': 'Grand fessier',
  'sartorius muscle': 'Sartorius (couturier)', 'gastrocnemius muscle': 'Gastrocnémien', 'soleus muscle': 'Soléaire',
  'diaphragm': 'Diaphragme', 'trapezius muscle': 'Trapèze', 'sternocleidomastoid muscle': 'Sterno-cléido-mastoïdien',
  'cornea': 'Cornée', 'sclera': 'Sclère',
  // nervioso
  'cerebellum': 'Cervelet', 'spinal cord': 'Moelle épinière', 'sciatic nerve': 'Nerf sciatique',
  'median nerve': 'Nerf médian', 'ulnar nerve': 'Nerf ulnaire', 'radial nerve': 'Nerf radial',
  // partes de órganos (vistas de órganos)
  'anterior semilunar leaflet of pulmonary valve': 'Valvule semi-lunaire antérieure (valve pulmonaire)',
  'left semilunar leaflet of pulmonary valve': 'Valvule semi-lunaire gauche (valve pulmonaire)',
  'right semilunar leaflet of pulmonary valve': 'Valvule semi-lunaire droite (valve pulmonaire)',
  'inferior leaflet of right atrioventricular valve': 'Cuspide inférieure de la valve tricuspide',
  'septal leaflet of right atrioventricular valve': 'Cuspide septale de la valve tricuspide',
  'posterior leaflet of left atrioventricular valve': 'Cuspide postérieure de la valve mitrale',
  'inferior papillary muscle of left ventricle': 'Muscle papillaire inférieur (ventricule gauche)',
  'anterior lateral segment of liver (vi)': 'Segment latéral antérieur du foie (VI)',
  'anterior medial segment of liver (v)': 'Segment médial antérieur du foie (V)',
  'left anterior lateral segment of liver (iii)': 'Segment latéral antérieur gauche du foie (III)',
  'left medial segment of liver': 'Segment médial gauche du foie',
  'left posterior lateral segment of liver (ii)': 'Segment latéral postérieur gauche du foie (II)',
  'posterior lateral segment of liver (vii)': 'Segment latéral postérieur du foie (VII)',
  'posterior medial segment of liver (viii)': 'Segment médial postérieur du foie (VIII)',
  'posterior segment of liver (i)': 'Segment postérieur du foie (I)',
  'apical segmental bronchus of right lung (bi)': 'Bronche segmentaire apicale du poumon droit (B I)',
  'superior left lobar bronchus': 'Bronche lobaire supérieure gauche',
  'anterior commissure': 'Commissure antérieure', 'posterior commissure': 'Commissure postérieure',
  'hippocampal commissure': 'Commissure de l’hippocampe',
  'aqueduct of midbrain (cerebral aqueduct)': 'Aqueduc du mésencéphale (aqueduc cérébral)',
  'superior frontal gyrus': 'Gyrus frontal supérieur', 'middle frontal gyrus': 'Gyrus frontal moyen',
  'inferior frontal gyrus': 'Gyrus frontal inférieur',
  'orbital part of inferior frontal gyrus': 'Partie orbitaire du gyrus frontal inférieur',
  'superior temporal gyrus': 'Gyrus temporal supérieur', 'middle temporal gyrus': 'Gyrus temporal moyen',
  'inferior temporal gyrus': 'Gyrus temporal inférieur', 'parahippocampal gyrus': 'Gyrus parahippocampique',
  'supramarginal gyrus': 'Gyrus supramarginal', 'stria medullaris thalami': 'Stria medullaris du thalamus',
  'stria terminalis': 'Strie terminale', 'superior cerebellar peduncle': 'Pédoncule cérébelleux supérieur',
  // ojo y glándulas
  'short ciliary nerves': 'Nerfs ciliaires courts', 'suspensory ligament of eyeball': 'Ligament suspenseur du globe oculaire',
  'lacrimal canaliculus': 'Canalicule lacrymal', 'ampulla of lacrimal canaliculus': 'Ampoule du canalicule lacrymal',
}
export const NOMBRES_DE = {
  // cráneo
  'frontal bone': 'Stirnbein', 'parietal bone': 'Scheitelbein', 'left parietal bone': 'Linkes Scheitelbein',
  'occipital bone': 'Hinterhauptbein', 'temporal bone': 'Schläfenbein', 'sphenoid bone': 'Keilbein',
  'ethmoid bone': 'Siebbein', 'nasal bone': 'Nasenbein', 'zygomatic bone': 'Jochbein',
  'maxilla': 'Oberkiefer', 'mandible': 'Unterkiefer', 'vomer': 'Pflugscharbein', 'palatine bone': 'Gaumenbein',
  'lacrimal bone': 'Tränenbein', 'hyoid bone': 'Zungenbein', 'inferior nasal concha bone': 'Untere Nasenmuschel',
  // columna y tórax
  'vertebral column': 'Wirbelsäule', 'sacrum': 'Kreuzbein', 'coccyx': 'Steißbein',
  'sternum': 'Brustbein', 'manubrium': 'Handgriff des Brustbeins', 'body of sternum': 'Körper des Brustbeins',
  'xiphoid process': 'Schwertfortsatz', 'rib': 'Rippe', 'costal cartilage': 'Rippenknorpel',
  // extremidades
  'scapula': 'Schulterblatt', 'clavicle': 'Schlüsselbein', 'humerus': 'Oberarmknochen', 'radius': 'Speiche',
  'ulna': 'Elle', 'hip bone': 'Hüftbein', 'femur': 'Oberschenkelknochen', 'patella': 'Kniescheibe',
  'tibia': 'Schienbein', 'fibula': 'Wadenbein', 'talus': 'Sprungbein', 'calcaneus': 'Fersenbein',
  'scaphoid bone': 'Kahnbein', 'lunate bone': 'Mondbein', 'navicular bone': 'Kahnbein (Fuß)',
  'cuboid bone': 'Würfelbein',
  // cartílagos
  'thyroid cartilage': 'Schildknorpel', 'epiglottis': 'Kehldeckel', 'nasal cartilages': 'Nasenknorpel',
  // órganos
  'heart': 'Herz', 'right atrium': 'Rechter Vorhof', 'left atrium': 'Linker Vorhof',
  'right ventricle': 'Rechte Herzkammer', 'left ventricle': 'Linke Herzkammer',
  'aorta': 'Aorta', 'liver': 'Leber', 'stomach': 'Magen', 'spleen': 'Milz', 'pancreas': 'Bauchspeicheldrüse',
  'kidney': 'Niere', 'lung': 'Lunge', 'trachea': 'Luftröhre', 'oesophagus': 'Speiseröhre', 'esophagus': 'Speiseröhre',
  'urinary bladder': 'Harnblase', 'bladder': 'Harnblase', 'tongue': 'Zunge', 'prostate': 'Prostata',
  'suprarenal gland': 'Nebenniere', 'gallbladder': 'Gallenblase',
  // músculos clave
  'masseter': 'Kaumuskel (Masseter)', 'deltoid muscle': 'Deltamuskel', 'pectoralis major muscle': 'Großer Brustmuskel',
  'biceps brachii muscle': 'Bizeps (Armbeuger)', 'triceps brachii muscle': 'Trizeps (Armstrecker)',
  'rectus abdominis muscle': 'Gerader Bauchmuskel', 'gluteus maximus muscle': 'Großer Gesäßmuskel',
  'sartorius muscle': 'Schneidermuskel', 'gastrocnemius muscle': 'Zwillingswadenmuskel', 'soleus muscle': 'Schollenmuskel',
  'diaphragm': 'Zwerchfell', 'trapezius muscle': 'Trapezmuskel', 'sternocleidomastoid muscle': 'Kopfwender',
  'cornea': 'Hornhaut', 'sclera': 'Lederhaut',
  // nervioso
  'cerebellum': 'Kleinhirn', 'spinal cord': 'Rückenmark', 'sciatic nerve': 'Ischiasnerv',
  'median nerve': 'Mittelnerv (N. medianus)', 'ulnar nerve': 'Ellennerv (N. ulnaris)', 'radial nerve': 'Speichennerv (N. radialis)',
  // partes de órganos (vistas de órganos)
  'anterior semilunar leaflet of pulmonary valve': 'Vordere Taschenklappe (Pulmonalklappe)',
  'left semilunar leaflet of pulmonary valve': 'Linke Taschenklappe (Pulmonalklappe)',
  'right semilunar leaflet of pulmonary valve': 'Rechte Taschenklappe (Pulmonalklappe)',
  'inferior leaflet of right atrioventricular valve': 'Hinteres Segel der Trikuspidalklappe',
  'septal leaflet of right atrioventricular valve': 'Septales Segel der Trikuspidalklappe',
  'posterior leaflet of left atrioventricular valve': 'Hinteres Segel der Mitralklappe',
  'inferior papillary muscle of left ventricle': 'Unterer Papillarmuskel (linke Herzkammer)',
  'anterior lateral segment of liver (vi)': 'Anterolaterales Lebersegment (VI)',
  'anterior medial segment of liver (v)': 'Anteromediales Lebersegment (V)',
  'left anterior lateral segment of liver (iii)': 'Linkes anterolaterales Lebersegment (III)',
  'left medial segment of liver': 'Linkes mediales Lebersegment',
  'left posterior lateral segment of liver (ii)': 'Linkes posterolaterales Lebersegment (II)',
  'posterior lateral segment of liver (vii)': 'Posterolaterales Lebersegment (VII)',
  'posterior medial segment of liver (viii)': 'Posteromediales Lebersegment (VIII)',
  'posterior segment of liver (i)': 'Posteriores Lebersegment (I)',
  'apical segmental bronchus of right lung (bi)': 'Apikaler Segmentbronchus der rechten Lunge (B I)',
  'superior left lobar bronchus': 'Linker oberer Lappenbronchus',
  'anterior commissure': 'Vordere Kommissur', 'posterior commissure': 'Hintere Kommissur',
  'hippocampal commissure': 'Hippocampus-Kommissur',
  'aqueduct of midbrain (cerebral aqueduct)': 'Mittelhirnaquädukt (Aquaeductus cerebri)',
  'superior frontal gyrus': 'Obere Stirnwindung', 'middle frontal gyrus': 'Mittlere Stirnwindung',
  'inferior frontal gyrus': 'Untere Stirnwindung',
  'orbital part of inferior frontal gyrus': 'Orbitalteil der unteren Stirnwindung',
  'superior temporal gyrus': 'Obere Schläfenwindung', 'middle temporal gyrus': 'Mittlere Schläfenwindung',
  'inferior temporal gyrus': 'Untere Schläfenwindung', 'parahippocampal gyrus': 'Gyrus parahippocampalis',
  'supramarginal gyrus': 'Gyrus supramarginalis', 'stria medullaris thalami': 'Stria medullaris thalami',
  'stria terminalis': 'Stria terminalis', 'superior cerebellar peduncle': 'Oberer Kleinhirnstiel',
  // ojo y glándulas
  'short ciliary nerves': 'Kurze Ziliarnerven', 'suspensory ligament of eyeball': 'Aufhängeband des Augapfels',
  'lacrimal canaliculus': 'Tränenkanälchen', 'ampulla of lacrimal canaliculus': 'Ampulle des Tränenkanälchens',
}

// Descripciones por idioma (clave = base). ES vive en estructuras.js; aquí EN (las
// principales) y FR/DE (las más usadas). Lo demás cae a EN o queda sin descripción
// (el docente la agrega con el editor personalizado).
export const DESC = {
  en: {
    'femur': 'The longest and strongest bone in the body; forms the thigh. Its head articulates with the acetabulum (hip) and its distal end with the tibia and patella (knee).',
    'tibia': 'Main bone of the leg; bears body weight. Articulates above with the femur and below with the talus (ankle).',
    'fibula': 'Slender lateral bone of the leg; bears little weight. Its distal end forms the lateral malleolus of the ankle.',
    'humerus': 'Bone of the arm. Its head articulates with the scapula (shoulder) and its distal end with the radius and ulna (elbow).',
    'patella': 'Sesamoid bone within the quadriceps tendon; protects the knee and improves extension leverage.',
    'mandible': 'The only mobile bone of the skull; holds the lower teeth and forms the temporomandibular joint.',
    'sternum': 'Flat bone in the center of the chest; articulates with the clavicles and costal cartilages. CPR landmark.',
    'rib': 'Flat curved bone protecting the thorax. There are 12 pairs: true, false and floating.',
    'vertebral column': 'Bony axis of the trunk formed by 33 vertebrae; protects the spinal cord and supports the body.',
    'sacrum': 'Triangular bone of 5 fused vertebrae; connects the spine to the pelvis.',
    'scapula': 'Flat bone of the shoulder; its glenoid cavity receives the head of the humerus.',
    'clavicle': 'Connects the sternum to the scapula. The most frequently fractured bone.',
    'hip bone': 'Formed by the fused ilium, ischium and pubis; with the sacrum it forms the pelvis.',
    'heart': 'Muscular four-chambered organ that pumps blood throughout the body. Located in the mediastinum, behind the sternum, shifted to the left.',
    'aorta': 'The largest artery in the body; arises from the left ventricle and distributes oxygenated blood.',
    'liver': 'The largest gland in the body; metabolises nutrients, produces bile and filters blood.',
    'stomach': 'Hollow J-shaped organ where digestion begins through acid and pepsin.',
    'kidney': 'Filters blood, produces urine and regulates fluid, electrolyte and blood-pressure balance.',
    'lung': 'Organ of respiration where gas exchange occurs. The right has 3 lobes and the left 2.',
    'diaphragm': 'Main muscle of respiration; separates thorax from abdomen. Innervated by the phrenic nerve.',
    'spinal cord': 'Nerve cord running in the vertebral canal, connecting the brain with the rest of the body.',
  },
  fr: {
    'femur': 'Os le plus long et le plus solide du corps ; forme la cuisse. Sa tête s’articule avec l’acétabulum (hanche).',
    'heart': 'Organe musculaire à quatre cavités qui pompe le sang dans tout le corps. Situé dans le médiastin, derrière le sternum.',
    'liver': 'La plus grande glande du corps ; métabolise les nutriments, produit la bile et filtre le sang.',
    'lung': 'Organe de la respiration où se font les échanges gazeux. Le droit a 3 lobes, le gauche 2.',
    'vertebral column': 'Axe osseux du tronc formé de 33 vertèbres ; protège la moelle épinière.',
  },
  de: {
    'femur': 'Der längste und stärkste Knochen des Körpers; bildet den Oberschenkel. Sein Kopf artikuliert mit der Hüftpfanne.',
    'heart': 'Muskuläres Organ mit vier Kammern, das Blut durch den Körper pumpt. Liegt im Mediastinum hinter dem Brustbein.',
    'liver': 'Die größte Drüse des Körpers; verstoffwechselt Nährstoffe, bildet Galle und filtert das Blut.',
    'lung': 'Atmungsorgan, in dem der Gasaustausch stattfindet. Die rechte hat 3, die linke 2 Lappen.',
    'vertebral column': 'Knöcherne Achse des Rumpfes aus 33 Wirbeln; schützt das Rückenmark.',
  },
}

export const NOMBRES = { fr: NOMBRES_FR, de: NOMBRES_DE }

// ──────────────────────────────────────────────────────────────────────────
// Deslizador de PROFUNDIDAD (peel) — textos de UI + etiquetas de nivel.
// Inspirado en el "pelado de capas" de Essential Anatomy: un control que
// cruza-funde los sistemas de externo a interno (músculo→vasos→nervios→
// vísceras→hueso). El orden anatómico vive en ORDEN_PROFUNDIDAD (sistemas.js).
// ──────────────────────────────────────────────────────────────────────────
export const PROFUNDIDAD_T = {
  es: { titulo: 'Profundidad', activar: 'Pelar capas', salir: 'Salir', ayuda: 'Desliza para pelar de la superficie al hueso', completo: 'Todo' },
  en: { titulo: 'Depth', activar: 'Peel layers', salir: 'Exit', ayuda: 'Slide to peel from surface to bone', completo: 'All' },
  fr: { titulo: 'Profondeur', activar: 'Peler les couches', salir: 'Quitter', ayuda: 'Glissez pour peler de la surface à l’os', completo: 'Tout' },
  de: { titulo: 'Tiefe', activar: 'Schichten abtragen', salir: 'Schließen', ayuda: 'Schieben, um von der Oberfläche zum Knochen abzutragen', completo: 'Alle' },
}

// Etiqueta corta de cada nivel de profundidad (por id de sistema). Es la capa
// MÁS EXTERNA que queda visible en esa posición del deslizador.
export const NIVEL_PROFUNDIDAD = {
  muscular:       { es: 'Músculo', en: 'Muscle', fr: 'Muscle', de: 'Muskel' },
  cardiovascular: { es: 'Vasos', en: 'Vessels', fr: 'Vaisseaux', de: 'Gefäße' },
  nervioso:       { es: 'Nervios', en: 'Nerves', fr: 'Nerfs', de: 'Nerven' },
  visceras:       { es: 'Vísceras', en: 'Viscera', fr: 'Viscères', de: 'Eingeweide' },
  esqueletico:    { es: 'Hueso', en: 'Bone', fr: 'Os', de: 'Knochen' },
}

// Textos del navegador de REGIONES (estudio por segmentos).
export const REGION_T = {
  es: { titulo: 'Regiones', verTodo: 'Ver cuerpo completo', ayuda: 'Aísla y enfoca un segmento' },
  en: { titulo: 'Regions', verTodo: 'Show full body', ayuda: 'Isolate and focus a segment' },
  fr: { titulo: 'Régions', verTodo: 'Corps entier', ayuda: 'Isoler et cadrer un segment' },
  de: { titulo: 'Regionen', verTodo: 'Ganzer Körper', ayuda: 'Segment isolieren und fokussieren' },
}

// Textos de los RECORRIDOS guiados (lecciones).
export const RECORRIDO_T = {
  es: { boton: 'Recorridos', titulo: 'Recorridos guiados', elige: 'Elige una lección para estudiar paso a paso', paso: 'Paso', de: 'de', anterior: 'Anterior', siguiente: 'Siguiente', terminar: 'Terminar', salir: 'Salir', pasos: 'pasos' },
  en: { boton: 'Tours', titulo: 'Guided tours', elige: 'Pick a lesson to study step by step', paso: 'Step', de: 'of', anterior: 'Back', siguiente: 'Next', terminar: 'Finish', salir: 'Exit', pasos: 'steps' },
  fr: { boton: 'Parcours', titulo: 'Parcours guidés', elige: 'Choisis une leçon à étudier pas à pas', paso: 'Étape', de: 'sur', anterior: 'Précédent', siguiente: 'Suivant', terminar: 'Terminer', salir: 'Quitter', pasos: 'étapes' },
  de: { boton: 'Touren', titulo: 'Geführte Touren', elige: 'Wähle eine Lektion zum Schritt-für-Schritt-Lernen', paso: 'Schritt', de: 'von', anterior: 'Zurück', siguiente: 'Weiter', terminar: 'Fertig', salir: 'Schließen', pasos: 'Schritte' },
}

// Textos de las VISTAS DE ÓRGANOS.
export const ORGANO_T = {
  es: { boton: 'Órganos', titulo: 'Vistas de órganos', elige: 'Estudia un órgano y sus partes en detalle', partes: 'partes', verOrgano: 'Ver órgano completo', verTodo: 'Ver cuerpo completo' },
  en: { boton: 'Organs', titulo: 'Organ views', elige: 'Study an organ and its parts in detail', partes: 'parts', verOrgano: 'Frame whole organ', verTodo: 'Show full body' },
  fr: { boton: 'Organes', titulo: 'Vues d’organes', elige: 'Étudie un organe et ses parties en détail', partes: 'parties', verOrgano: 'Cadrer l’organe', verTodo: 'Corps entier' },
  de: { boton: 'Organe', titulo: 'Organansichten', elige: 'Studiere ein Organ und seine Teile im Detail', partes: 'Teile', verOrgano: 'Ganzes Organ', verTodo: 'Ganzer Körper' },
}

// Multi-selección (F4)
export const MULTI_T = {
  es: { boton: 'Multi', titulo: 'Multi-selección', hint: 'Toca estructuras para añadir o quitar', sel: 'seleccionadas', aislar: 'Aislar', verTodo: 'Ver todo', limpiar: 'Limpiar', vacio: 'Toca el modelo para añadir estructuras', salir: 'Salir de multi' },
  en: { boton: 'Multi', titulo: 'Multi-select', hint: 'Tap structures to add or remove', sel: 'selected', aislar: 'Isolate', verTodo: 'Show all', limpiar: 'Clear', vacio: 'Tap the model to add structures', salir: 'Exit multi' },
  fr: { boton: 'Multi', titulo: 'Multi-sélection', hint: 'Touchez des structures pour ajouter/retirer', sel: 'sélectionnées', aislar: 'Isoler', verTodo: 'Tout afficher', limpiar: 'Effacer', vacio: 'Touchez le modèle pour ajouter', salir: 'Quitter multi' },
  de: { boton: 'Multi', titulo: 'Mehrfachauswahl', hint: 'Strukturen antippen zum Hinzufügen/Entfernen', sel: 'ausgewählt', aislar: 'Isolieren', verTodo: 'Alle zeigen', limpiar: 'Leeren', vacio: 'Modell antippen, um hinzuzufügen', salir: 'Multi beenden' },
}

// Bookmarks / vistas guardadas (F3)
export const BOOKMARK_T = {
  es: { boton: 'Vistas', titulo: 'Vistas guardadas', guardar: 'Guardar vista actual', vacio: 'Aún no guardas ninguna vista. Encuadra el modelo y guárdala.', restaurar: 'Restaurar esta vista', eliminar: 'Eliminar', renombrar: 'Renombrar' },
  en: { boton: 'Views', titulo: 'Saved views', guardar: 'Save current view', vacio: 'No saved views yet. Frame the model and save it.', restaurar: 'Restore this view', eliminar: 'Delete', renombrar: 'Rename' },
  fr: { boton: 'Vues', titulo: 'Vues enregistrées', guardar: 'Enregistrer la vue', vacio: 'Aucune vue enregistrée. Cadrez le modèle et enregistrez.', restaurar: 'Restaurer cette vue', eliminar: 'Supprimer', renombrar: 'Renommer' },
  de: { boton: 'Ansichten', titulo: 'Gespeicherte Ansichten', guardar: 'Aktuelle Ansicht speichern', vacio: 'Noch keine Ansichten. Modell einrichten und speichern.', restaurar: 'Diese Ansicht laden', eliminar: 'Löschen', renombrar: 'Umbenennen' },
}

// Onboarding / bienvenida (F6) — antes solo en español.
export const BIENVENIDA_T = {
  es: {
    sub: 'Anatomía 3D interactiva',
    intro:
      'Un atlas te dice el nombre de lo que tocas. Aquí también puedes hacer lo contrario: lees el nombre y buscas la estructura en el cuerpo, sin etiquetas.',
    reto: 'Localiza un hueso sin etiquetas',
    controles: [
      ['🖱️ Arrastrar', 'Rotar el cuerpo'],
      ['🔍 Rueda / pellizco', 'Acercar y alejar'],
      ['👆 Tocar o hacer clic', 'Ver nombre y descripción'],
      ['🗂️ Capas', 'Mostrar y combinar sistemas'],
      ['🔎 Buscar', 'Ir a cualquier estructura por nombre'],
      ['✂️ Corte', 'Disección por planos (sagital/coronal/axial)'],
      ['🎓 Examen', 'Tres niveles; en Avanzado no hay etiquetas'],
    ],
  },
  en: {
    sub: 'Interactive 3D anatomy',
    intro:
      'An atlas names whatever you click. Here you can also do the reverse: read a name and find the structure on the body, with no labels.',
    reto: 'Find a bone without labels',
    controles: [
      ['🖱️ Drag', 'Rotate the body'],
      ['🔍 Wheel / pinch', 'Zoom in and out'],
      ['👆 Tap or click', 'See its name and description'],
      ['🗂️ Layers', 'Show and combine systems'],
      ['🔎 Search', 'Jump to any structure by name'],
      ['✂️ Cut', 'Dissection by planes (sagittal/coronal/axial)'],
      ['🎓 Quiz', 'Three levels; Advanced has no labels'],
    ],
  },
  fr: {
    sub: 'Anatomie 3D interactive',
    intro:
      'Un atlas te donne le nom de ce que tu touches. Ici, tu peux aussi faire l’inverse : lire un nom et trouver la structure sur le corps, sans étiquettes.',
    reto: 'Trouve un os sans étiquettes',
    controles: [
      ['🖱️ Glisser', 'Faire pivoter le corps'],
      ['🔍 Molette / pincer', 'Zoomer et dézoomer'],
      ['👆 Toucher ou cliquer', 'Voir le nom et la description'],
      ['🗂️ Couches', 'Afficher et combiner les systèmes'],
      ['🔎 Rechercher', 'Aller à une structure par son nom'],
      ['✂️ Coupe', 'Dissection par plans (sagittal/coronal/axial)'],
      ['🎓 Quiz', 'Trois niveaux ; Avancé, sans étiquettes'],
    ],
  },
  de: {
    sub: 'Interaktive 3D-Anatomie',
    intro:
      'Ein Atlas nennt dir, was du anklickst. Hier geht es auch umgekehrt: Du liest einen Namen und suchst die Struktur am Körper, ohne Beschriftung.',
    reto: 'Finde einen Knochen ohne Beschriftung',
    controles: [
      ['🖱️ Ziehen', 'Körper drehen'],
      ['🔍 Rad / Pinch', 'Hinein- und herauszoomen'],
      ['👆 Tippen oder klicken', 'Name und Beschreibung ansehen'],
      ['🗂️ Schichten', 'Systeme zeigen und kombinieren'],
      ['🔎 Suchen', 'Zu einer Struktur per Name springen'],
      ['✂️ Schnitt', 'Dissektion nach Ebenen (sagittal/koronal/axial)'],
      ['🎓 Quiz', 'Drei Stufen; „Schwer“ ohne Beschriftung'],
    ],
  },
}

// Título del nombre TA (inglés/latín) — usado como nombre EN y como respaldo universal.
export function tituloTA(base) {
  if (!base) return ''
  return base.charAt(0).toUpperCase() + base.slice(1)
}

// ── Tour guiado de primer uso (4 idiomas) ──────────────────────────────────
export const TOUR_T = {
  es: {
    ui: { siguiente: 'Siguiente', anterior: 'Anterior', saltar: 'Saltar', terminar: 'Entendido', de: 'de', hacerTour: 'Hacer el tour guiado', explorar: 'Explorar por mi cuenta' },
    pasos: {
      modelo: { t: 'El modelo 3D', d: 'Arrastra para rotar · rueda o pellizco para acercar · haz clic en cualquier estructura para identificarla.' },
      capas: { t: 'Capas y sistemas', d: 'Muestra, combina y gradúa la opacidad de cada sistema. Aquí también pelas por profundidad, del músculo al hueso.' },
      buscar: { t: 'Buscar', d: 'Encuentra cualquier estructura por su nombre y la cámara vuela hasta ella.' },
      organos: { t: 'Órganos', d: 'Vistas detalladas órgano por órgano, con sus partes y disección.' },
      recorridos: { t: 'Recorridos', d: 'Lecciones guiadas que enfocan y explican las estructuras paso a paso.' },
      examen: { t: 'Examen', d: 'Ponte a prueba con repaso espaciado: prioriza lo que más te cuesta.' },
      corte: { t: 'Corte y disección', d: 'Corta el cuerpo por planos (sagital, coronal, axial) para ver el interior.' },
      ayuda: { t: '¿Repetir el tour?', d: 'Pulsa este botón cuando quieras volver a ver esta guía.' },
    },
  },
  en: {
    ui: { siguiente: 'Next', anterior: 'Back', saltar: 'Skip', terminar: 'Got it', de: 'of', hacerTour: 'Take the guided tour', explorar: 'Explore on my own' },
    pasos: {
      modelo: { t: 'The 3D model', d: 'Drag to rotate · wheel or pinch to zoom · click any structure to identify it.' },
      capas: { t: 'Layers and systems', d: 'Show, combine and fade the opacity of each system. Here you also peel by depth, from muscle to bone.' },
      buscar: { t: 'Search', d: 'Find any structure by name and the camera flies to it.' },
      organos: { t: 'Organs', d: 'Detailed organ-by-organ views, with their parts and dissection.' },
      recorridos: { t: 'Guided tours', d: 'Lessons that focus and explain structures step by step.' },
      examen: { t: 'Quiz', d: 'Test yourself with spaced repetition that prioritizes your weak spots.' },
      corte: { t: 'Cut and dissection', d: 'Slice the body by planes (sagittal, coronal, axial) to see inside.' },
      ayuda: { t: 'Replay the tour?', d: 'Press this button whenever you want to see this guide again.' },
    },
  },
  fr: {
    ui: { siguiente: 'Suivant', anterior: 'Retour', saltar: 'Passer', terminar: 'Compris', de: 'sur', hacerTour: 'Faire la visite guidée', explorar: 'Explorer par moi-même' },
    pasos: {
      modelo: { t: 'Le modèle 3D', d: 'Faites glisser pour pivoter · molette ou pincement pour zoomer · cliquez sur une structure pour l’identifier.' },
      capas: { t: 'Couches et systèmes', d: 'Affichez, combinez et réglez l’opacité de chaque système. Ici vous pelez aussi par profondeur, du muscle à l’os.' },
      buscar: { t: 'Rechercher', d: 'Trouvez toute structure par son nom et la caméra y vole.' },
      organos: { t: 'Organes', d: 'Vues détaillées organe par organe, avec leurs parties et la dissection.' },
      recorridos: { t: 'Parcours guidés', d: 'Des leçons qui ciblent et expliquent les structures étape par étape.' },
      examen: { t: 'Examen', d: 'Testez-vous avec répétition espacée : priorité à vos points faibles.' },
      corte: { t: 'Coupe et dissection', d: 'Coupez le corps par plans (sagittal, coronal, axial) pour voir l’intérieur.' },
      ayuda: { t: 'Refaire la visite ?', d: 'Appuyez sur ce bouton quand vous voulez revoir ce guide.' },
    },
  },
  de: {
    ui: { siguiente: 'Weiter', anterior: 'Zurück', saltar: 'Überspringen', terminar: 'Verstanden', de: 'von', hacerTour: 'Geführte Tour starten', explorar: 'Selbst erkunden' },
    pasos: {
      modelo: { t: 'Das 3D-Modell', d: 'Ziehen zum Drehen · Rad oder Pinch zum Zoomen · auf eine Struktur klicken, um sie zu identifizieren.' },
      capas: { t: 'Schichten und Systeme', d: 'Systeme ein-/ausblenden, kombinieren und ihre Deckkraft regeln. Hier blätterst du auch nach Tiefe, vom Muskel bis zum Knochen.' },
      buscar: { t: 'Suche', d: 'Finde jede Struktur per Name; die Kamera fliegt dorthin.' },
      organos: { t: 'Organe', d: 'Detaillierte Ansichten Organ für Organ, mit ihren Teilen und Dissektion.' },
      recorridos: { t: 'Geführte Touren', d: 'Lektionen, die Strukturen Schritt für Schritt fokussieren und erklären.' },
      examen: { t: 'Prüfung', d: 'Teste dich mit verteiltem Wiederholen: deine Schwächen zuerst.' },
      corte: { t: 'Schnitt und Dissektion', d: 'Schneide den Körper nach Ebenen (sagittal, koronal, axial), um hineinzusehen.' },
      ayuda: { t: 'Tour wiederholen?', d: 'Drücke diese Taste, wann immer du diese Anleitung erneut sehen willst.' },
    },
  },
}
