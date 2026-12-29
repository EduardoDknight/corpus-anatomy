// Pasos del tour guiado. `sel` = selector del control real a resaltar (data-tour);
// sin `sel` = tooltip centrado (intro). `setup` = nombre de acción del store a
// ejecutar antes de medir (revelar un panel colapsado). El texto vive en TOUR_T
// (i18n) bajo la clave `key`.
export const TOUR = [
  { key: 'modelo' },
  { key: 'capas', sel: '[data-tour="capas"]', setup: 'asegurarCapas' },
  { key: 'buscar', sel: '[data-tour="buscar"]' },
  { key: 'organos', sel: '[data-tour="organos"]' },
  { key: 'recorridos', sel: '[data-tour="recorridos"]' },
  { key: 'examen', sel: '[data-tour="examen"]' },
  { key: 'corte', sel: '[data-tour="corte"]' },
  { key: 'ayuda', sel: '[data-tour="ayuda"]' },
]
