// Bibliografía y fuentes de CORPUS.
// Las CITAS son idioma-neutro (nombres de obra/autor no se traducen); solo se
// localizan los encabezados de sección y las notas. Mantener sincronizado con
// docs/FUENTES_ACADEMICAS.md y ATTRIBUTION.md (misma fuente de verdad).

// Secciones: cada una tiene una clave i18n (titulo) y una lista de entradas.
// Una entrada: { texto, url? }  — texto es la cita (cadena, o por idioma si lleva
// explicación nuestra); url opcional la enlaza.
export const BIBLIO_SECCIONES = [
  {
    id: 'modelos',
    tituloKey: 'modelos',
    entradas: [
      {
        texto: {
          es: 'Z-Anatomy — atlas 3D libre de anatomía humana (Gauthier Kervyn). CC BY-SA 4.0.',
          en: 'Z-Anatomy — open 3D atlas of human anatomy (Gauthier Kervyn). CC BY-SA 4.0.',
          fr: 'Z-Anatomy — atlas 3D libre d’anatomie humaine (Gauthier Kervyn). CC BY-SA 4.0.',
          de: 'Z-Anatomy — freier 3D-Atlas der menschlichen Anatomie (Gauthier Kervyn). CC BY-SA 4.0.',
        },
        url: 'https://github.com/Z-Anatomy',
      },
      {
        texto:
          {
          es: 'BodyParts3D — The Database Center for Life Science (DBCLS), Japón. CC BY-SA 2.1. Dataset base de Z-Anatomy.',
          en: 'BodyParts3D — The Database Center for Life Science (DBCLS), Japan. CC BY-SA 2.1. Base dataset of Z-Anatomy.',
          fr: 'BodyParts3D — The Database Center for Life Science (DBCLS), Japon. CC BY-SA 2.1. Jeu de données de base de Z-Anatomy.',
          de: 'BodyParts3D — The Database Center for Life Science (DBCLS), Japan. CC BY-SA 2.1. Basisdatensatz von Z-Anatomy.',
        },
      },
      {
        texto: {
          es: 'Depósito citable del dataset: Z-Anatomy, Zenodo 10.5281/zenodo.4953712.',
          en: 'Citable dataset repository: Z-Anatomy, Zenodo 10.5281/zenodo.4953712.',
          fr: 'Dépôt citable du jeu de données : Z-Anatomy, Zenodo 10.5281/zenodo.4953712.',
          de: 'Zitierfähiges Datenarchiv: Z-Anatomy, Zenodo 10.5281/zenodo.4953712.',
        },
        url: 'https://zenodo.org/records/4953712',
      },
      {
        texto:
          {
          es: 'Modelos realistas por órgano (corazón, riñones, pulmones) por neshallads (Sketchfab). CC BY 4.0.',
          en: 'Realistic organ models (heart, kidneys, lungs) by neshallads (Sketchfab). CC BY 4.0.',
          fr: 'Modèles réalistes d’organes (cœur, reins, poumons) par neshallads (Sketchfab). CC BY 4.0.',
          de: 'Realistische Organmodelle (Herz, Nieren, Lungen) von neshallads (Sketchfab). CC BY 4.0.',
        },
      },
    ],
  },
  {
    id: 'nomenclatura',
    tituloKey: 'nomenclatura',
    entradas: [
      {
        texto:
          {
          es: 'Federative International Programme for Anatomical Terminology (FIPAT). Terminologia Anatomica (TA2), 2.ª ed., 2019. Nomenclatura anatómica oficial internacional.',
          en: 'Federative International Programme for Anatomical Terminology (FIPAT). Terminologia Anatomica (TA2), 2nd ed., 2019. Official international anatomical nomenclature.',
          fr: 'Federative International Programme for Anatomical Terminology (FIPAT). Terminologia Anatomica (TA2), 2e éd., 2019. Nomenclature anatomique internationale officielle.',
          de: 'Federative International Programme for Anatomical Terminology (FIPAT). Terminologia Anatomica (TA2), 2. Aufl., 2019. Offizielle internationale anatomische Nomenklatur.',
        },
      },
    ],
  },
  {
    id: 'etimologia',
    tituloKey: 'etimologia',
    entradas: [
      {
        texto:
          'Diccionario médico-biológico, histórico y etimológico (Dicciomed). Ediciones Universidad de Salamanca.',
        url: 'https://dicciomed.usal.es',
      },
      {
        texto: 'Real Academia Española. Diccionario de la lengua española, 23.ª ed.',
        url: 'https://dle.rae.es',
      },
    ],
  },
  {
    id: 'anatomia',
    tituloKey: 'anatomia',
    entradas: [
      {
        texto:
          'Carmona Simarro, J. V.; Arévalo Arévalo, G. (coords.) et al. Glosario de Anatomía Humana. Consejo de Enfermería de la Comunidad Valenciana (CECOV), Valencia, 2023. ISBN 978-84-09-54262-8.',
      },
      {
        texto:
          'Moore, K. L.; Dalley, A. F.; Agur, A. M. R. Anatomía con orientación clínica, 8.ª ed. Wolters Kluwer.',
      },
      {
        texto:
          'Rouvière, H.; Delmas, A. Anatomía humana descriptiva, topográfica y funcional, 11.ª ed. Elsevier-Masson.',
      },
      {
        texto: 'Latarjet, M.; Ruiz Liard, A. Anatomía humana, 5.ª ed. Editorial Médica Panamericana.',
      },
    ],
  },
]

// Encabezados y notas localizados. Los 4 idiomas que ya soporta la app.
export const BIBLIO_T = {
  es: {
    boton: 'Fuentes',
    titulo: 'Bibliografía y fuentes',
    intro:
      'CORPUS es una herramienta didáctica. El contenido de las fichas (etimología, descripción y correlación clínica) es de redacción propia, verificado con las obras de referencia siguientes; su texto no se reproduce.',
    modelos: 'Modelos 3D',
    nomenclatura: 'Nomenclatura',
    etimologia: 'Etimología',
    anatomia: 'Anatomía y correlación clínica',
    nota: 'La validación académica final corresponde a un docente de anatomía. El glosario CECOV fue aportado por la coordinación de una escuela de enfermería.',
    cerrar: 'Cerrar',
  },
  en: {
    boton: 'Sources',
    titulo: 'Bibliography and sources',
    intro:
      'CORPUS is a teaching tool. The card content (etymology, description and clinical correlation) is originally written, verified against the reference works below; their text is not reproduced.',
    modelos: '3D models',
    nomenclatura: 'Nomenclature',
    etimologia: 'Etymology',
    anatomia: 'Anatomy and clinical correlation',
    nota: 'Final academic validation is the responsibility of an anatomy instructor. The CECOV glossary was provided by the coordinators of a nursing school.',
    cerrar: 'Close',
  },
  fr: {
    boton: 'Sources',
    titulo: 'Bibliographie et sources',
    intro:
      'CORPUS est un outil pédagogique. Le contenu des fiches (étymologie, description et corrélation clinique) est rédigé en propre, vérifié à partir des ouvrages de référence ci-dessous ; leur texte n’est pas reproduit.',
    modelos: 'Modèles 3D',
    nomenclatura: 'Nomenclature',
    etimologia: 'Étymologie',
    anatomia: 'Anatomie et corrélation clinique',
    nota: 'La validation académique finale incombe à un enseignant d’anatomie. Le glossaire CECOV a été fourni par la coordination d’une école d’infirmiers.',
    cerrar: 'Fermer',
  },
  de: {
    boton: 'Quellen',
    titulo: 'Bibliografie und Quellen',
    intro:
      'CORPUS ist ein Lehrmittel. Der Inhalt der Karten (Etymologie, Beschreibung und klinische Korrelation) ist selbst verfasst und anhand der folgenden Referenzwerke geprüft; deren Text wird nicht wiedergegeben.',
    modelos: '3D-Modelle',
    nomenclatura: 'Nomenklatur',
    etimologia: 'Etymologie',
    anatomia: 'Anatomie und klinische Korrelation',
    nota: 'Die abschließende akademische Validierung obliegt einer Anatomie-Lehrkraft. Das CECOV-Glossar wurde von der Koordination einer Pflegeschule bereitgestellt.',
    cerrar: 'Schließen',
  },
}
