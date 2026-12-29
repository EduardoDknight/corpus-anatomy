import { useMemo, useRef, useLayoutEffect, useEffect } from 'react'
import { useGLTF } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { PERMANENT_FDI, desplazamientoDental } from '../data/dental'
import { useEstudioStore } from '../estudioStore'
import { useStore } from '../store'
import { volarCamara } from '../utils/animar'
import { prepararDiente, aplicarCorteDental } from '../utils/modelos'

const ARCHIVOS = PERMANENT_FDI.map((fdi) => import.meta.env.BASE_URL + `models/dientes/tooth-${fdi}.glb`)

// Adaptación JS/R3F de section, explode y materials de Dental Scope (MIT).
// Los GLB conservan la arcada original en cm; el grupo la convierte a metros.
export default function DentalModelo() {
  const modelos = useGLTF(ARCHIVOS)
  const grupo = useRef()
  const dental = useEstudioStore((s) => s.dental)
  const setDental = useEstudioStore((s) => s.setDental)
  const token = useStore((s) => s.organoToken)
  const { camera, controls, invalidate } = useThree()
  const dientes = useMemo(() => modelos.map(({ scene }, i) => prepararDiente(scene, PERMANENT_FDI[i])), [modelos])

  useEffect(() => () => {
    dientes.forEach((c) => c.traverse((o) => { if (o.isMesh) { o.material.dispose(); o.geometry.dispose() } }))
  }, [dientes])

  useLayoutEffect(() => {
    dientes.forEach((c, i) => {
      const fdi = PERMANENT_FDI[i]
      c.traverse((o) => {
        if (!o.isMesh) return
        const capa = o.userData.capaDental
        o.visible = !!capa && dental.capas[capa]
        o.raycast = o.visible ? THREE.Mesh.prototype.raycast : () => null
        o.position.copy(o.userData.posDental)
        // Distancias originales en cm; arriba/abajo según el eje del diente.
        const off = desplazamientoDental(o.name, fdi)
        o.position.addScaledVector(new THREE.Vector3(...off), dental.explosion)
        o.material.emissive.set(fdi === dental.fdi ? '#ffcf4d' : '#000000')
        o.material.emissiveIntensity = fdi === dental.fdi ? 0.15 : 0
      })
    })
    // El plano trabaja en coordenadas MUNDO, después del escalado cm → m.
    grupo.current.updateWorldMatrix(true, true)
    const objeto = dental.fdi ? dientes[PERMANENT_FDI.indexOf(dental.fdi)] : grupo.current
    const box = new THREE.Box3().setFromObject(objeto)
    const center = box.getCenter(new THREE.Vector3())
    const size = box.getSize(new THREE.Vector3())
    const plano = new THREE.Plane(new THREE.Vector3(0, 0, -1), center.z + dental.pos * size.z * 0.5)
    aplicarCorteDental(dientes, dental.corte, dental.fdi, plano)
    invalidate()
  }, [dientes, dental, invalidate])

  useLayoutEffect(() => {
    if (!controls || !grupo.current) return
    grupo.current.updateWorldMatrix(true, true)
    const objeto = dental.fdi ? dientes[PERMANENT_FDI.indexOf(dental.fdi)] : grupo.current
    const box = new THREE.Box3().setFromObject(objeto)
    if (box.isEmpty()) return
    const center = box.getCenter(new THREE.Vector3())
    const size = box.getSize(new THREE.Vector3())
    const radio = Math.max(size.x / camera.aspect, size.y, size.z) * 0.5
    const dist = Math.max(radio / Math.tan(camera.fov * Math.PI / 360) * 1.5, 0.035)
    const dir = camera.position.clone().sub(controls.target).normalize()
    if (!dir.lengthSq()) dir.set(0, 0, 1)
    volarCamara(camera, controls, center.clone().addScaledVector(dir, dist), center, invalidate)
  }, [dientes, dental.fdi, token, camera, controls, invalidate])

  return (
    <group ref={grupo} scale={0.01} onClick={(e) => {
      e.stopPropagation()
      if (e.delta > 6) return // giro, no clic
      const fdi = e.object.userData.fdi
      if (fdi) setDental({ fdi })
    }}>
      {dientes.map((c, i) => <primitive key={PERMANENT_FDI[i]} object={c} />)}
    </group>
  )
}
