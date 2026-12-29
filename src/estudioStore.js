import { create } from 'zustand'
import { CAPAS_DENTALES } from './data/dental'

// Estado exclusivo de los nuevos modelos; no altera los sistemas Z-Anatomy.
export const useEstudioStore = create((set) => ({
  seleccionModelo: null,
  seleccionarModelo: (organo, raw) => set({ seleccionModelo: { organo, raw } }),
  dental: { fdi: null, numeracion: 'fdi', capas: Object.fromEntries(Object.keys(CAPAS_DENTALES).map((k) => [k, true])), corte: false, pos: 0, explosion: 0 },
  setDental: (partial) => set((s) => ({ dental: { ...s.dental, ...partial } })),
}))
