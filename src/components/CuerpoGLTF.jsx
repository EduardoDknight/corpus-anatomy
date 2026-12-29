import { useRef, useMemo, useCallback, useEffect, useLayoutEffect } from 'react'
import * as THREE from 'three'
import { useThree, useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { SISTEMAS, subsistemasDeMalla } from '../data/sistemas'
import { regionDe } from '../data/regiones'
import { organoDe, perteneceAOrgano, MODELOS_PRO } from '../data/organos'
import { useStore } from '../store'
import { nombreAnatomico } from '../utils/anat'
import { esMovil } from '../utils/device'
import { animar, volarCamara } from '../utils/animar'
import { useEstudioStore } from '../estudioStore'
import DentalModelo from './DentalModelo'
import { parteModelo } from '../data/partesModelos'
import { clonarModeloNombrado, completarCraneo, cajaParteModelo, ajusteModelo } from '../utils/modelos'

const MOVIL = esMovil()

// Centro de una malla en coords normalizadas del cuerpo (nx,ny,nz ∈ [-0.5,0.5]).
// El cuerpo está centrado en el origen y mide `size` (mundo), así que n = world/size.
const _SIN_RAYCAST = () => null

// Con el corte activo, lo recortado no se ve pero three.js sí lo toca: se descartan
// esos puntos para que el clic llegue a la estructura que quedó a la vista.
function raycastVisible(rayo, puntos) {
  const desde = puntos.length
  THREE.Mesh.prototype.raycast.call(this, rayo, puntos)
  const planos = this.material.clippingPlanes
  if (!planos) return
  for (let i = puntos.length - 1; i >= desde; i--) {
    if (planos.some((p) => p.distanceToPoint(puntos[i].point) < 0)) puntos.splice(i, 1)
  }
}

// Girar el modelo también termina en un "click" del navegador: más de unos pixeles
// de recorrido es un giro, no una selección.
const esGiro = (e) => e.delta > 6

// Material PBR por sistema → realismo "tejido húmedo". Los GLB de Z-Anatomy traen
// materiales planos/mate y SIN UVs, así que NO se pueden pegar fotos de textura. En
// su lugar: (1) un BARNIZ HÚMEDO físicamente correcto (clearcoat + sheen de
// MeshPhysicalMaterial) que reacciona al Environment como un órgano recién disecado;
// (2) DETALLE procedural proyectado en el espacio del modelo (no necesita UVs):
//   moteado multiescala + RED VASCULAR (ruido celular/worley) + FIBRA muscular
//   (estrías direccionales) + tinte de cavidad. El hueso queda mate (sin clearcoat).
// En móvil se omite la red vascular (worley es lo más caro) y se conserva el barniz.
// det: { norm, col, rough, scale, vein, veinScale, fiber, tint }
const _MAT_SISTEMA = {
  esqueletico: {
    // Hueso: ivory mate con MICRO-RELIEVE y moteado (cortical no uniforme) + un
    // sheen Fresnel cálido muy sutil (espécimen, no plástico). Sin venas ni fibra.
    roughness: 0.58, metalness: 0.0, env: 0.5, wet: '#161009',
    det: { norm: 0.07, col: 0.13, rough: 0.4, scale: 68, vein: 0, fiber: 0, tint: '#b59a6b' },
  },
  cardiovascular: {
    // Red vascular MUY sutil y rojiza (antes #4e0c10 + vein 0.5 leía como telaraña
    // negra/grietas). Las coronarias REALES son geometría aparte; aquí solo un matiz.
    roughness: 0.32, metalness: 0.0, env: 1.0, wet: '#4b525e',
    det: { norm: 0.07, col: 0.15, rough: 0.38, scale: 50, vein: 0.1, veinScale: 1.0, fiber: 0, tint: '#7c2222' },
  },
  visceras: {
    // Cápsula visceral LISA y brillante (como en la realidad). Sin perturbación de
    // normal (norm:0) ni red worley (vein:0): el relieve procedural creaba "picaduras"
    // que se auto-sombreaban. Solo moteado de color + barniz húmedo.
    roughness: 0.42, metalness: 0.0, env: 0.92, wet: '#3f454f',
    det: { norm: 0.0, col: 0.15, rough: 0.4, scale: 44, vein: 0.0, veinScale: 0.95, fiber: 0, tint: '#6e2a30' },
  },
  muscular: {
    roughness: 0.44, metalness: 0.0, env: 0.72, wet: '#373c45',
    det: { norm: 0.09, col: 0.16, rough: 0.45, scale: 60, vein: 0.13, veinScale: 1.6, fiber: 0.55, tint: '#54100f' },
  },
  nervioso: {
    roughness: 0.38, metalness: 0.0, env: 0.85, wet: '#474e58',
    det: { norm: 0.06, col: 0.1, rough: 0.3, scale: 54, vein: 0.07, veinScale: 0.9, fiber: 0, tint: '#a98c63' },
  },
}

// Ajustes por tejido sobre el del sistema (nombre de material del GLB): hueso marfil y
// mate, músculo carmín, arteria y vena con brillo, nervio amarillo mate.
const _MAT_TEJIDO = {
  Bone: { color: '#ecceaa' },
  Cartilage: { roughness: 0.3, env: 0.8 },
  Muscles: { color: '#b4463b' },
  Artery: { color: '#d3221f', roughness: 0.26, env: 1.1 },
  Vein: { color: '#3a55c4', roughness: 0.4, env: 0.8 },
  Nerve: { color: '#efcf5b', roughness: 0.62, env: 0.5 },
  Ligament: { roughness: 0.66, env: 0.45 },
}

// Ruido de valor 3D + fbm + worley celular (GLSL) — prepende al fragment shader.
const _DETALLE_GLSL = `
varying vec3 vDetWorld; varying vec3 vDetModel;
uniform float uDetNorm; uniform float uDetCol; uniform float uDetRough; uniform float uDetScale;
uniform float uVein; uniform float uVeinScale; uniform float uFiber; uniform vec3 uTint; uniform vec3 uWet;
float _h(vec3 p){ p=fract(p*0.3183099+0.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float _vn(vec3 x){ vec3 i=floor(x); vec3 f=fract(x); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(_h(i+vec3(0,0,0)),_h(i+vec3(1,0,0)),f.x),mix(_h(i+vec3(0,1,0)),_h(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(_h(i+vec3(0,0,1)),_h(i+vec3(1,0,1)),f.x),mix(_h(i+vec3(0,1,1)),_h(i+vec3(1,1,1)),f.x),f.y),f.z); }
float _fbm(vec3 p){ float a=0.5,s=0.0; for(int i=0;i<4;i++){ s+=a*_vn(p); p*=2.0; a*=0.5; } return s; }
#ifdef DET_VEIN
vec3 _h3(vec3 p){ p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));
  return fract(sin(p)*43758.5453); }
vec2 _worley(vec3 x){ vec3 p=floor(x), f=fract(x); float f1=9.0,f2=9.0;
  for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
    vec3 gg=vec3(float(i),float(j),float(k)); vec3 o=_h3(p+gg); vec3 r=gg+o-f; float d=dot(r,r);
    if(d<f1){f2=f1;f1=d;}else if(d<f2){f2=d;} }
  return vec2(sqrt(f1),sqrt(f2)); }
#endif
`
const _DETALLE_BODY = `
{
  vec3 P = vDetWorld * uDetScale;
  float n0 = _fbm(P);
  float blotch = _fbm(P * 0.33 + 7.1);
  float e = 0.35;
  // gradiente real (dividido por e) → bump perceptible y controlable con uDetNorm
  vec3 g = vec3(_fbm(P+vec3(e,0.,0.))-n0, _fbm(P+vec3(0.,e,0.))-n0, _fbm(P+vec3(0.,0.,e))-n0) / e;
  normal = normalize(normal - g * uDetNorm);
  float vein = 0.0;
#ifdef DET_VEIN
  // Red vascular fina: bordes de celdas worley a ALTA frecuencia (capilares, no
  // placas grandes), líneas finas, y con máscara fbm para que aparezcan en PARCHES
  // y no como una malla regular cubriendo toda la superficie.
  vec2 w = _worley(P * uVeinScale * 3.5);
  float edge = 1.0 - smoothstep(0.0, 0.028, w.y - w.x);
  float mask = smoothstep(0.42, 0.72, _fbm(P * 0.7 + 3.0));
  vein = edge * mask * uVein;
#endif
  float fiber = 0.0;
#ifdef DET_FIBER
  // Fibra muscular: estrías a lo largo del eje vertical del modelo.
  float fb = sin(vDetModel.y * (uDetScale * 2.4) + _fbm(P) * 5.0) * 0.5 + 0.5;
  fiber = smoothstep(0.45, 0.62, fb) * uFiber;
#endif
  float shade = (n0 - 0.5) * uDetCol + (blotch - 0.5) * uDetCol * 0.55;
  diffuseColor.rgb *= 1.0 + shade;
  diffuseColor.rgb = mix(diffuseColor.rgb, uTint, clamp(vein, 0.0, 0.5));         // venas
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * uTint * 2.2, (1.0 - n0) * 0.13); // cavidad
  diffuseColor.rgb *= 1.0 - fiber * 0.14;
  roughnessFactor = clamp(roughnessFactor * (1.0 + (n0 - 0.5) * uDetRough) - vein * 0.12, 0.04, 1.0);
}
`
const _WET_BODY = `
  {
    // Barniz húmedo: realce especular Fresnel en los ángulos rasantes → el órgano
    // se ve "mojado / recién disecado". Antes del tonemapping (gl_FragColor ya
    // armado, en lineal) para que el realce se procese junto con el resto de la luz.
    float _ndv = clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
    gl_FragColor.rgb += pow(1.0 - _ndv, 4.0) * uWet;
  }
`
function ajustarMaterial(mat, cfg, sistemaId) {
  if (!cfg || !('roughness' in mat)) return
  const { roughness, env, color } = { ...cfg, ..._MAT_TEJIDO[mat.name] }
  if (color) mat.color.set(color)
  mat.roughness = roughness
  mat.metalness = cfg.metalness
  mat.envMapIntensity = env
  mat.forceSinglePass = true // translúcido y de dos caras se dibujaba dos veces por pieza
  mat.userData.color = mat.color.clone() // el resaltado lo tiñe y luego lo restaura
  const d = cfg.det
  if (d) {
    const usarVein = d.vein > 0 && !MOVIL
    const usarFiber = d.fiber > 0
    const tint = new THREE.Color(d.tint || '#000000').convertSRGBToLinear()
    const wet = new THREE.Color(cfg.wet || '#000000').convertSRGBToLinear()
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uDetNorm = { value: d.norm }
      shader.uniforms.uDetCol = { value: d.col }
      shader.uniforms.uDetRough = { value: d.rough }
      shader.uniforms.uDetScale = { value: d.scale }
      shader.uniforms.uVein = { value: d.vein || 0 }
      shader.uniforms.uVeinScale = { value: d.veinScale || 1 }
      shader.uniforms.uFiber = { value: d.fiber || 0 }
      shader.uniforms.uTint = { value: tint }
      shader.uniforms.uWet = { value: wet }
      shader.vertexShader =
        'varying vec3 vDetWorld;\nvarying vec3 vDetModel;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n  vDetWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;\n  vDetModel = transformed;'
        )
      const defines = (usarVein ? '#define DET_VEIN\n' : '') + (usarFiber ? '#define DET_FIBER\n' : '')
      // Detalle: DESPUÉS de normal_fragment_maps (ahí ya existen `normal`,
      // `roughnessFactor` y `diffuseColor`). Barniz: ANTES de tonemapping_fragment
      // (gl_FragColor ya armado; nombre de chunk estable entre versiones de three).
      let fs =
        defines +
        _DETALLE_GLSL +
        shader.fragmentShader.replace(
          '#include <normal_fragment_maps>',
          '#include <normal_fragment_maps>\n' + _DETALLE_BODY
        )
      fs = fs.replace('#include <tonemapping_fragment>', _WET_BODY + '#include <tonemapping_fragment>')
      shader.fragmentShader = fs
    }
    // Una variante de programa por sistema (no por malla). El móvil cambia los
    // #define (sin worley) → distinguir en la clave para no reutilizar el programa.
    mat.customProgramCacheKey = () => 'det2_' + sistemaId + (MOVIL ? '_m' : '')
  }
  mat.needsUpdate = true
}

const _c = new THREE.Vector3()
const _tinte = new THREE.Color()
function centroNormalizado(mesh, size) {
  const g = mesh.geometry
  if (!g) return null
  if (!g.boundingSphere) g.computeBoundingSphere()
  if (!g.boundingSphere) return null
  _c.copy(g.boundingSphere.center).applyMatrix4(mesh.matrixWorld)
  return { x: _c.x / size[0], y: _c.y / size[1], z: _c.z / size[2] }
}

// Plano de corte (disección). Los fragmentos con distancia negativa se recortan.
const EJES = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }
function hacerPlano(eje, pos, invertir) {
  const n = EJES[eje] || EJES.z
  const sign = invertir ? 1 : -1
  const normal = new THREE.Vector3(n[0] * sign, n[1] * sign, n[2] * sign)
  return new THREE.Plane(normal, -sign * pos)
}

const MODELOS_BASE = import.meta.env.BASE_URL + 'models/'
// Cache-busting de los GLB: llevan nombre fijo y se sirven 'immutable', así que sin
// versión el navegador nunca baja un modelo actualizado. SUBIR esta versión cada vez
// que se regenera/comprime un .glb.
// Va también en el preload de index.html (tests/modelos.test.mjs vigila que coincidan).
const MODELOS_VER = '2026-12-28'
export const urlModelo = (archivo) => `${MODELOS_BASE}${archivo}?v=${MODELOS_VER}`

function SistemaGLTF({ system, onLoaded }) {
  const { scene } = useGLTF(urlModelo(system.archivo))

  const cloned = useMemo(() => {
    const c = scene.clone(true)
    const cfg = _MAT_SISTEMA[system.id]
    c.traverse((o) => {
      if (o.isMesh) {
        o.material = o.material.clone()
        o.material.side = THREE.DoubleSide
        ajustarMaterial(o.material, cfg, system.id)
        o.castShadow = false
        o.receiveShadow = false
        // F2: a qué sub-sistema(s) viscerales pertenece la malla (por su nombre
        // anatómico) → se precomputa una vez para el filtro del riel. Vacío = víscera
        // sin categoría (siempre visible con la capa Vísceras).
        if (system.id === 'visceras') o.userData.subs = subsistemasDeMalla(nombreAnatomico(o))
        // Huellas de inserción muscular (marcas planas sobre el hueso): no capturan
        // el clic, para que al clicar el hueso se identifique el hueso, no la huella.
        const mn = (o.material.name || '').toLowerCase()
        if (mn.includes('muscular origin') || mn.includes('muscular ending')) {
          o.userData.bloqueado = true
          o.raycast = () => null
        }
      }
    })
    return c
  }, [scene, system.id])

  // La primera vez que se atenúa la capa, el navegador compila su variante translúcida y
  // se congela varios segundos: se deja compilada desde que la capa carga.
  const gl = useThree((s) => s.gl)
  const escena = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  useEffect(() => {
    if (system.id === 'esqueletico') return // ya lo hace PrecompilarHueso
    const muestra = new THREE.Group()
    const vistos = new Set()
    cloned.traverse((o) => {
      if (!o.isMesh || vistos.has(o.material.type)) return
      vistos.add(o.material.type)
      const m = o.material.clone()
      m.transparent = true
      m.onBeforeCompile = o.material.onBeforeCompile // clone() no copia estas dos
      m.customProgramCacheKey = o.material.customProgramCacheKey
      muestra.add(new THREE.Mesh(o.geometry, m))
    })
    const listo = gl.compileAsync(muestra, camera, escena).catch(() => {})
    // Liberar antes de que termine de compilar rompe la espera interna de three.
    return () => { listo.then(() => muestra.children.forEach((o) => o.material.dispose())) }
  }, [cloned, system.id, gl, escena, camera])

  const opacidad = useStore((s) => s.opacidades[system.id])
  const seleccion = useStore((s) => s.seleccion)
  const seleccionarEstructura = useStore((s) => s.seleccionarEstructura)
  const corte = useStore((s) => s.corte)
  const quiz = useStore((s) => s.quiz)
  const elegirQuiz = useStore((s) => s.elegirQuiz)
  const aisladoEstructura = useStore((s) => s.aisladoEstructura)
  const region = useStore((s) => s.region)
  const organo = useStore((s) => s.organo)
  const cuerpoSize = useStore((s) => s.cuerpoSize)
  const atenuarFoco = useStore((s) => s.atenuarFoco)
  const subVisibles = useStore((s) => s.subVisibles)
  const multiActivo = useStore((s) => s.multiActivo)
  const multiSel = useStore((s) => s.multiSel)
  const multiAislado = useStore((s) => s.multiAislado)
  const toggleEnMulti = useStore((s) => s.toggleEnMulti)
  const invalidate = useThree((s) => s.invalidate)

  useEffect(() => {
    const planes = corte.activo ? [hacerPlano(corte.eje, corte.pos, corte.invertir)] : null
    cloned.traverse((o) => {
      if (o.isMesh) o.material.clippingPlanes = planes
    })
    invalidate()
  }, [cloned, corte, invalidate])

  // Aislar: por estructura individual (ancestro anatómico) Y/O por región (las
  // mallas cuyo centro cae dentro del segmento). Una malla se muestra si pasa
  // ambos filtros activos.
  useEffect(() => {
    const reg = region ? regionDe(region) : null
    const usarRegion = reg && cuerpoSize
    // Órgano: solo aplica a las mallas de SU sistema (los otros sistemas ya están
    // ocultos por soloSistema, pero protegemos por si acaso).
    const org = organo ? organoDe(organo) : null
    const usarOrgano = org && org.sistemas.includes(system.id)
    // F2: filtro de sub-sistemas viscerales — solo la capa 'visceras' y solo en modo
    // NORMAL (en órgano/región/aislado las mallas ya están filtradas; no estorbar).
    const usarSub = system.id === 'visceras' && !aisladoEstructura && !region && !organo
    // F4: multi-aislar — mostrar SOLO las estructuras del conjunto (precede a todo).
    const multiRaws =
      multiActivo && multiAislado && multiSel.length ? new Set(multiSel.map((m) => m.raw)) : null
    if (usarRegion) cloned.updateWorldMatrix(true, true) // matrices al día para el test espacial
    cloned.traverse((o) => {
      if (!o.isMesh) return
      let vis = true
      if (multiRaws) {
        vis = multiRaws.has(nombreAnatomico(o))
      } else {
        if (aisladoEstructura) vis = nombreAnatomico(o) === aisladoEstructura
        if (vis && usarRegion) {
          const n = centroNormalizado(o, cuerpoSize)
          vis = n ? reg.test(n.x, n.y, n.z) : true
        }
        if (vis && usarOrgano) vis = perteneceAOrgano(org, null, nombreAnatomico(o))
        // Una víscera categorizada se muestra si ALGUNO de sus sub-sistemas está activo;
        // las sin categoría (subs vacío) no se filtran (siguen con la capa Vísceras).
        if (vis && usarSub) {
          const subs = o.userData.subs
          if (subs && subs.length) vis = subs.some((id) => subVisibles[id])
        }
      }
      // Dientes usa un modelo externo: ocultar el grupo no desactiva sus raycasts.
      if (organo === 'dientes') vis = false
      o.visible = vis
      // Blindaje: una malla oculta NUNCA captura clics (algunos navegadores
      // raycastean invisibles). Visible y no-bloqueada → raycast por defecto.
      o.raycast = vis && !o.userData.bloqueado ? raycastVisible : _SIN_RAYCAST
    })
    invalidate()
  }, [cloned, aisladoEstructura, region, organo, cuerpoSize, subVisibles, multiActivo, multiSel, multiAislado, system.id, invalidate])

  // Opacidad por sistema + FOCO: al seleccionar una estructura, el resto se atenúa
  // (semitransparente) para que resalte. La selección activa puede estar en otro
  // sistema; aquí atenuamos las mallas NO seleccionadas de ESTE sistema.
  const DIM_FOCO = 0.14
  // En "avanzado" no hay ninguna pista (ni resaltado ni atenuado) hasta que se responde.
  const localizando = quiz.activo && quiz.nivel === 'avanzado'
  const marcasQuiz = useMemo(() => {
    if (!quiz.activo || quiz.sistema !== system.id || quiz.resumen) return {}
    if (!localizando) return { [quiz.raw]: ['#ffcf4d', 0.35] }
    if (!quiz.estado) return quiz.elegido ? { [quiz.elegido]: ['#38bdf8', 0.5] } : {} // elegida, sin confirmar
    const m = quiz.elegido ? { [quiz.elegido]: ['#ef4444', 0.55] } : {}
    quiz.equivalentes.forEach((raw) => { m[raw] = ['#34d399', 0.5] })
    return m
  }, [quiz, localizando, system.id])
  useLayoutEffect(() => {
    const selRaw = !quiz.activo && seleccion && seleccion.sistema === system.id ? seleccion.estructuraRaw : null
    // El atenuado solo en modo "normal": en órgano/región/aislado las otras mallas
    // ya están ocultas, así que el ghosting solo ensuciaría la vista.
    const hayFoco =
      atenuarFoco && (quiz.activo ? !quiz.resumen && (!localizando || !!quiz.estado) : !!seleccion) && !organo && !region && !aisladoEstructura && !multiActivo
    const cambios = []
    cloned.traverse((o) => {
      if (!o.isMesh) return
      const nm = nombreAnatomico(o)
      const isSel = (selRaw && nm === selRaw) || nm in marcasQuiz
      const op = hayFoco && !isSel ? Math.min(opacidad, DIM_FOCO) : opacidad
      if (o.material.opacity !== op) cambios.push([o.material, o.material.opacity, op])
    })
    if (!cambios.length) return
    return animar(260, (t) => {
      for (const [m, de, a] of cambios) {
        m.opacity = de + (a - de) * t
        const translucida = m.opacity < 0.99
        if (m.transparent !== translucida) {
          m.transparent = translucida
          m.depthWrite = !translucida
          m.needsUpdate = true // cambia de programa (ya compilado al cargar la capa)
        }
      }
      invalidate()
    })
  }, [cloned, opacidad, seleccion, quiz, localizando, marcasQuiz, atenuarFoco, organo, region, aisladoEstructura, multiActivo, system.id, invalidate])

  useLayoutEffect(() => {
    const sel = !quiz.activo && seleccion && seleccion.sistema === system.id ? seleccion.estructuraRaw : null
    // Conjunto multi de ESTE sistema (F4): se resaltan en CIAN; la "actual"
    // (seleccion, último clic) va en cálido para distinguirla del resto del conjunto.
    const multiRaws = multiActivo
      ? new Set(multiSel.filter((m) => m.sistema === system.id).map((m) => m.raw))
      : null
    // Si la estructura ya está SOLA (aislada) o el conjunto multi está aislado, no se
    // pinta → se aprecia su forma real. Resaltado SUTIL (no tapa el relieve).
    const sinResaltado = (!!aisladoEstructura && aisladoEstructura === sel) || (multiActivo && multiAislado)
    cloned.traverse((o) => {
      if (o.isMesh && o.material.emissive) {
        const nm = nombreAnatomico(o)
        const isSel = sel && nm === sel
        const inMulti = multiRaws && multiRaws.has(nm)
        let inten = 0
        let color = '#000000'
        if (!sinResaltado) {
          if (nm in marcasQuiz) {
            ;[color, inten] = marcasQuiz[nm]
          } else if (isSel) {
            inten = 0.2
            color = '#ffcf4d'
          } else if (inMulti) {
            inten = 0.22
            color = '#4dd0ff'
          }
        }
        // Teñir el color además de emitir: sólo con emisión el hueso se quema a blanco.
        const m = o.material
        m.emissive.set(inten > 0 ? color : '#000000')
        m.emissiveIntensity = inten * 0.45
        m.color.copy(m.userData.color)
        if (inten > 0) m.color.lerp(_tinte.set(color), 0.35 + inten * 0.6)
      }
    })
    invalidate()
  }, [cloned, seleccion, quiz.activo, marcasQuiz, aisladoEstructura, multiActivo, multiSel, multiAislado, system.id, invalidate])

  useEffect(() => {
    onLoaded?.()
  }, [cloned, onLoaded])

  return (
    <group
      onClick={(e) => {
        e.stopPropagation()
        if (esGiro(e)) return
        const raw = nombreAnatomico(e.object)
        if (quiz.activo) {
          if (localizando) elegirQuiz(raw)
        } else if (multiActivo) toggleEnMulti(system.id, raw, e.object.material?.name)
        else seleccionarEstructura(system.id, raw, e.object.material?.name)
      }}
    >
      <primitive object={cloned} />
    </group>
  )
}

// Centra el cuerpo en el origen midiendo el bounding box REAL en escena (incluye
// transformaciones de nodo del glTF), y lo para vertical si viene acostado.
// Se alinea UNA vez con el primer sistema cargado (esqueleto = cuerpo completo).
// Modelo REALISTA de un órgano héroe (CC-BY/CC0, UV-mapeado + PBR, una sola malla —
// p.ej. "Realistic Human Heart"/"Human Kidney" de neshallads). Genérico: recibe el
// `archivo` GLB y la `escala` objetivo desde MODELOS_PRO. Se centra en el origen y se
// auto-encuadra; OrganoFocoHandler se salta el modo realista y deja que esto mande
// (ver Escena). Para estudiar las partes nombradas, el usuario alterna a la geometría
// Z-Anatomy (proRealista=false). Keyed por `archivo` en el render → remonta y
// re-encuadra al cambiar de órgano.
function OrganoProModelo({ archivo, escalaObjetivo = 0.32, seleccionable = false, organo }) {
  const token = useStore((s) => s.organoToken)
  const archivos = useMemo(() => Array.isArray(archivo) ? archivo : [archivo], [archivo])
  const modelos = useGLTF(archivos.map(urlModelo))
  const seleccionarModelo = useEstudioStore((s) => s.seleccionarModelo)
  const seleccion = useEstudioStore((s) => s.seleccionModelo)
  const grupo = useRef()
  const camera = useThree((s) => s.camera)
  const controls = useThree((s) => s.controls)
  const invalidate = useThree((s) => s.invalidate)
  const ajuste = useMemo(() => {
    // Una sola caja para TODOS los archivos HRA: no recentrar cada órgano.
    const c = new THREE.Group()
    modelos.forEach((modelo) => c.add(clonarModeloNombrado(modelo)))
    if (organo === 'craneo') completarCraneo(c)
    c.traverse((o) => {
      if (o.isMesh) {
        o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone()
        const materiales = Array.isArray(o.material) ? o.material : [o.material]
        materiales.forEach((m) => { m.envMapIntensity = 1.15 }) // reflejo con el Environment del estudio
        o.castShadow = false
        o.receiveShadow = false
      }
    })
    return { c, ...ajusteModelo(c, escalaObjetivo) }
  }, [modelos, escalaObjetivo, organo])
  useEffect(() => () => {
    ajuste.c.traverse((o) => {
      if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose())
    })
  }, [ajuste])
  useEffect(() => {
    ajuste.c.traverse((o) => {
      if (!o.isMesh || !seleccionable) return
      const activo = seleccion?.organo === organo && parteModelo(seleccion.raw) === parteModelo(o.userData.nombreModelo)
      ;(Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
        if (m.emissive) { m.emissive.set(activo ? '#ffcf4d' : '#000000'); m.emissiveIntensity = activo ? 0.2 : 0 }
      })
    })
    invalidate()
  }, [ajuste, seleccion, seleccionable, organo, invalidate])
  // Encuadra la cámara en el modelo CUANDO YA CARGÓ (este componente solo se monta tras
  // resolver el Suspense del GLB) → robusto ante la carga lenta en vivo (~6-7 MB). El
  // OrganoFocoHandler se salta el modo realista y deja que esto mande (ver Escena).
  useEffect(() => {
    if (!controls || !grupo.current) return
    grupo.current.updateWorldMatrix(true, true)
    const box = seleccionable && seleccion?.organo === organo
      ? cajaParteModelo(grupo.current, seleccion.raw)
      : new THREE.Box3().setFromObject(grupo.current)
    if (box.isEmpty()) return
    const center = box.getCenter(new THREE.Vector3())
    const size = box.getSize(new THREE.Vector3())
    const radio = Math.max(size.x / camera.aspect, size.y, size.z) * 0.5
    const fov = (camera.fov * Math.PI) / 180
    const dist = Math.max((radio / Math.tan(fov / 2)) * 1.4, seleccionable ? 0.035 : 0.2)
    const dir = camera.position.clone().sub(controls.target)
    if (dir.lengthSq() < 1e-6) dir.set(0, 0, 1)
    dir.normalize()
    volarCamara(camera, controls, center.clone().add(dir.multiplyScalar(dist)), center, invalidate)
  }, [ajuste, seleccion, seleccionable, organo, token, controls, camera, invalidate])
  // El corte también aplica al modelo realista (antes el panel no hacía nada en él).
  const corte = useStore((s) => s.corte)
  useEffect(() => {
    const planes = corte.activo ? [hacerPlano(corte.eje, corte.pos, corte.invertir)] : null
    ajuste.c.traverse((o) => {
      if (!o.isMesh) return
      ;(Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
        m.clippingPlanes = planes
        if (planes) m.side = THREE.DoubleSide
      })
    })
    invalidate()
  }, [ajuste, corte, invalidate])
  const { c, center, escala } = ajuste
  return (
    <group ref={grupo} scale={escala} onClick={seleccionable ? (e) => {
      e.stopPropagation()
      if (esGiro(e)) return
      seleccionarModelo(organo, parteModelo(e.object.userData.nombreModelo))
    } : undefined}>
      <group position={[-center.x, -center.y, -center.z]}>
        <primitive object={c} />
      </group>
    </group>
  )
}

// Compila el programa del hueso mientras se descarga el modelo: con el shader ya
// listo, el esqueleto aparece en cuanto llega el archivo.
export function PrecompilarHueso() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const camera = useThree((s) => s.camera)
  useEffect(() => {
    const mats = []
    const compilar = (transparent) => {
      const muestra = new THREE.Group()
      // El GLB trae las dos clases (las mallas sin material asignado usan Standard).
      for (const Material of [THREE.MeshPhysicalMaterial, THREE.MeshStandardMaterial]) {
        const m = new Material({ side: THREE.DoubleSide, transparent })
        ajustarMaterial(m, _MAT_SISTEMA.esqueletico, 'esqueletico')
        mats.push(m)
        muestra.add(new THREE.Mesh(new THREE.BoxGeometry(), m))
      }
      return gl.compileAsync(muestra, camera, scene)
    }
    // Después, la variante translúcida: la usa el primer clic al atenuar el resto.
    compilar(false).then(() => compilar(true)).catch(() => {})
    return () => mats.forEach((m) => m.dispose())
  }, [gl, scene, camera])
  return null
}

export default function CuerpoGLTF() {
  const outer = useRef() // recibe la posición de centrado
  const inner = useRef() // recibe la rotación de eje vertical
  const aligned = useRef(false)
  const basePos = useRef(new THREE.Vector3()) // posición base de centrado (para restaurar tras el latido)
  const invalidate = useThree((s) => s.invalidate)
  const visibles = useStore((s) => s.visibles)
  const aislado = useStore((s) => s.aisladoSistema)
  const setCuerpoSize = useStore((s) => s.setCuerpoSize)
  const capaCargada = useStore((s) => s.capaCargada)
  const latido = useStore((s) => s.latido)
  const organo = useStore((s) => s.organo)
  const organoCentro = useStore((s) => s.organoCentro)
  const proRealista = useStore((s) => s.proRealista)

  const alinear = useCallback(() => {
    capaCargada()
    invalidate() // frameloop="demand": forzar un render cada vez que carga una capa
    if (aligned.current || !inner.current || !outer.current) return
    const g = inner.current
    g.rotation.set(0, 0, 0)
    g.updateWorldMatrix(true, true)
    let box = new THREE.Box3().setFromObject(g)
    if (box.isEmpty()) return
    let size = box.getSize(new THREE.Vector3())
    // Eje vertical: en un humano de pie la altura es el eje más largo. Si Z es el
    // más largo (modelo acostado / datos Z-up), rotar -90° en X para pararlo.
    if (size.z > size.y && size.z >= size.x) {
      g.rotation.set(-Math.PI / 2, 0, 0)
      g.updateWorldMatrix(true, true)
      box = new THREE.Box3().setFromObject(g)
      size = box.getSize(new THREE.Vector3())
    }
    const center = box.getCenter(new THREE.Vector3())
    outer.current.position.set(-center.x, -center.y, -center.z)
    basePos.current.set(-center.x, -center.y, -center.z) // base para restaurar tras el latido
    // Guardar el tamaño REAL del cuerpo (mundo) para derivar las cajas de región.
    setCuerpoSize([size.x, size.y, size.z])
    aligned.current = true
    invalidate()
  }, [invalidate, setCuerpoSize, capaCargada])

  // Latido del corazón (procedural): pulsa la escala del cuerpo en torno al CENTRO
  // del corazón (organoCentro). Como en modo órgano solo el corazón está visible,
  // visualmente solo late el corazón. Escalar en torno a un pivote P con base B:
  // pos = (1-s)·P + s·B, scale = s. Autosostiene el render (frameloop="demand")
  // llamando invalidate() mientras late; al apagar, restaura escala 1 y para.
  const animaLatido = latido && organo === 'corazon' && !!organoCentro
  const setFrameloop = useThree((s) => s.setFrameloop)
  // Render continuo SOLO mientras late; en reposo el visor vuelve a "demand" (perf).
  // (invalidate() dentro de useFrame NO se autosostiene en demand → hay que usar 'always'.)
  useEffect(() => {
    if (animaLatido) {
      setFrameloop('always')
    } else {
      setFrameloop('demand')
      invalidate() // un frame para restaurar la escala
    }
    return () => setFrameloop('demand') // por si se desmonta latiendo
  }, [animaLatido, setFrameloop, invalidate])
  useFrame((state) => {
    const g = outer.current
    if (!g) return
    if (animaLatido) {
      const t = state.clock.getElapsedTime()
      const f = (t * Math.PI * 2) / 0.88 // ~68 lpm
      const lub = Math.pow(Math.max(0, Math.sin(f)), 6)
      const dub = 0.45 * Math.pow(Math.max(0, Math.sin(f - 0.95)), 6) // segundo ruido (dub)
      const beat = Math.min(1, lub + dub)
      const s = 1 - 0.06 * beat // contrae hasta -6% en la sístole
      const P = organoCentro
      const B = basePos.current
      g.scale.setScalar(s)
      g.position.set((1 - s) * P[0] + s * B.x, (1 - s) * P[1] + s * B.y, (1 - s) * P[2] + s * B.z)
    } else if (g.scale.x !== 1) {
      g.scale.setScalar(1) // restaurar
      g.position.copy(basePos.current)
    }
  })

  // En modo realista mostramos SOLO el modelo CC-BY del órgano. Los sistemas siguen
  // MONTADOS (y ya alineados) pero OCULTOS (visible=false): así, al pasar a "Partes"
  // (panel o búsqueda) la geometría ya está residente y el enfoque encuadra la estructura
  // al instante. Si los desmontáramos, su montaje en frío correría contra los reintentos
  // del FocoHandler y dejaba pegado el frame realista (bug 2026-06-15).
  const proCfg = organo ? MODELOS_PRO[organo] : null
  const proActivo = !!proCfg && proRealista
  const activos = SISTEMAS.filter((s) => (aislado ? aislado === s.id : visibles[s.id]))

  return (
    <>
      <group ref={outer}>
        <group ref={inner} visible={!proActivo && organo !== 'dientes'}>
          {activos.map((s) => (
            <SistemaGLTF key={s.id} system={s} onLoaded={alinear} />
          ))}
        </group>
      </group>
      {organo === 'dientes' && <DentalModelo />}
      {proActivo && <OrganoProModelo key={proCfg.archivo} archivo={proCfg.archivo} escalaObjetivo={proCfg.escala} seleccionable={proCfg.seleccionable} organo={organo} />}
    </>
  )
}

useGLTF.preload(urlModelo('esqueletico-2.glb'))
