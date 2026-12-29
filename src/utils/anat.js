// Helpers de nombres anatómicos en el grafo de three.
//
// Z-Anatomy trae mallas multi-primitiva: three.js las explota en un Group con el
// NOMBRE anatómico (p. ej. "Tibiar") cuyos hijos Mesh llevan un nombre genérico
// ("Generated_Mesh_From_X3D248"). Para identificar/aislar/resaltar hay que SUBIR
// desde la malla clicada hasta el primer ancestro con nombre anatómico real.

export const esGenerico = (n) =>
  !n || /Generated_Mesh|X3D|^Cube($|\.|\d)|^Cone($|\.|\d)/i.test(n)

// Sube por el árbol hasta el primer nodo con nombre anatómico (no genérico).
export function nombreAnatomico(obj) {
  let p = obj
  while (p && esGenerico(p.name)) p = p.parent
  return (p && p.name) || obj.name || ''
}
