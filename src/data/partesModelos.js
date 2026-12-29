// Nodos con geometría de los GLB originales (sin incluir grupos contenedores).
export const PARTES_MODELOS = {
  "reproductor_femenino": [
    "VH_F_uterine_tube_infundibulum_L",
    "VH_F_fibria_of_uterine_tube_L",
    "VH_F_isthmus_of_fallopian_tube_L",
    "VH_F_ampulla_of_uterine_tube_L",
    "VH_F_ampulla_of_uterine_tube_R",
    "VH_F_isthmus_of_fallopian_tube_R",
    "VH_F_fibria_of_uterine_tube_R",
    "VH_F_uterine_tube_infundibulum_R",
    "VH_F_left_ovary",
    "VH_F_right_ovary",
    "VH_F_sacrum",
    "VH_F_coccyx",
    "VH_F_pubis_spongy_bone_L",
    "VH_F_pubis_spongy_bone_R",
    "VH_F_pubis_compact_bone_R",
    "VH_F_pubis_compact_bone_L",
    "VH_F_ilium_compact_bone_R",
    "VH_F_ilium_compact_bone_L",
    "VH_F_ilium_spongy_bone_L",
    "VH_F_ilium_spongy_bone_R",
    "VH_F_ischium_compact_bone_R",
    "VH_F_ischium_compact_bone_L",
    "VH_F_ischium_spongy_bone_R",
    "VH_F_ischium_spongy_bone_L",
    "VH_F_cervicovaginal_junction",
    "VH_F_abdominal_ostium_of_uterine_tube",
    "VH_F_body_of_uterus",
    "VH_F_fundus_of_uterus",
    "VH_F_cornua",
    "VH_F_lower_uterine_segment",
    "VH_F_posterior_wall_of_uterus",
    "VH_F_anterior_wall_of_uterus",
    "VH_F_internal_cervical_os",
    "VH_F_external_cervical_os",
    "VH_F_cervix"
  ],
  "craneo": [
    "Ethmoid Bone",
    "Frontal bone",
    "Mandible bone",
    "Occipital bone",
    "Parietal bone.l",
    "Parietal bone.r",
    "Sphenoid bone",
    "Vomer",
    "Inferior nasal concha bone.r",
    "Lacrimal bone.r",
    "Lower canine.r",
    "Lower first molar tooth.r",
    "Lower first premolar.r",
    "Lower lateral incisor.r",
    "Lower medial incisor.r",
    "Lower second molar tooth.r",
    "Lower second premolar.r",
    "Maxilla bone.r",
    "Nasal bone.r",
    "Palatine bone.r",
    "Temporal bone.r",
    "Upper canine.r",
    "Upper first molar tooth.r",
    "Upper first premolar.r",
    "Upper lateral incisor.r",
    "Upper medial incisor.r",
    "Upper second molar tooth.r",
    "Upper second premolar.r",
    "Zygomatic bone.r"
  ]
}


// Las variantes de tejido de la pelvis pertenecen al mismo hueso y lado.
export function parteModelo(raw) {
  return raw.replace(/_(spongy|compact)_bone(?=_[LR]$)/i, '')
}

export function partesAgrupadas(organo) {
  const originales = PARTES_MODELOS[organo] || []
  const raws = organo === 'craneo'
    ? [...originales, ...originales.filter(raw => raw.endsWith('.r')).map(raw => raw.replace(/\.r$/, '.l'))]
    : originales
  return [...new Set(raws.map(parteModelo))].map(raw => ({ raw }))
}
