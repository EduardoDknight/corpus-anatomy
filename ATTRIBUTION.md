# Atribución y licencias — CORPUS

## Modelos anatómicos

La versión de producción de CORPUS usa modelos 3D derivados de:

- **Z-Anatomy** — atlas 3D open source de anatomía humana.
  https://github.com/Z-Anatomy · Autor original: Gauthier Kervyn.
  Licencia: **Creative Commons Attribution-ShareAlike 4.0 (CC BY-SA 4.0)**.
- **BodyParts3D** — © The Database Center for Life Science (DBCLS), Japón.
  Licencia: **CC BY-SA 2.1 Japan**. Dataset base del que deriva Z-Anatomy.
- Modelos **realistas por órgano** (UV + PBR: baseColor/normal/metalRough) por **neshallads**
  (Sketchfab), usados en la **vista de órgano en modo "Realista"** (toggle Realista/Partes;
  registro `MODELOS_PRO` en `src/data/organos.js`). Licencia: **Creative Commons Attribution
  4.0 (CC BY 4.0)** — atribución obligatoria (se acredita aquí + en el panel del órgano):
  - **"Realistic Human Heart"** (corazón) — https://sketchfab.com/3d-models/realistic-human-heart-3f8072336ce94d18b3d0d055a1ece089
  - **"Human Kidney"** (riñones) — https://sketchfab.com/3d-models/human-kidney-e1476ceb1e3b4412af5418eee9c5ed08
  - **"Realistic Human Lungs"** (pulmones) — https://sketchfab.com/3d-models/realistic-human-lungs-ce09f4099a68467880f46e61eb9a3531
- Nomenclatura: **Terminologia Anatomica** (estándar internacional).

### Aparato reproductor femenino (HRA)

**Human Reference Atlas, NIH HuBMAP — Browne K., Schlehlein H. 2024 — CC BY 4.0**.
Licencia: **Creative Commons Attribution 4.0 International**
(https://creativecommons.org/licenses/by/4.0/).
Archivos: `public/models/hra/{uterus-female,ovary-female-left,ovary-female-right,fallopian-tube-female-left,fallopian-tube-female-right,pelvis-female}.glb`.
Se conservan las posiciones relativas VH-F; la vista solo centra y escala el conjunto.
Los archivos suministrados están comprimidos con meshopt; no se modifica su geometría.

### Cráneo (Open3DModel)

**Open3DModel — Skull, English labels — Open3D project, G.J.R. Maat, LUMC,
E. Lee et al. — CC BY-SA**. Archivo: `public/models/craneo_open3d.glb`.
Licencia declarada por la fuente suministrada: **Creative Commons
Attribution-ShareAlike (CC BY-SA)**. La versión y jurisdicción no figuran en
los metadatos del GLB ni se especifican en la tarea: deben confirmarse con
la fuente antes de distribuir; no se presupone CC BY-SA 4.0.
Se conservan las texturas y geometrías; CORPUS traduce los nombres de selección.

### Dientes (BodyParts3D + Dental Scope)

Geometría: **BodyParts3D © The Database Center for Life Science (DBCLS)**,
**Creative Commons Attribution-Share Alike 2.1 Japan (CC BY-SA 2.1 JP)**
(https://creativecommons.org/licenses/by-sa/2.1/jp/).
Archivos: `public/models/dientes/tooth-XX.glb`, 32 dientes permanentes FDI.
Los GLB suministrados conservan su geometría; la disposición, materiales,
visibilidad, corte y separación se aplican en tiempo de ejecución.

Código adaptado de `anatomy/notation.ts` y de los conceptos de
`engine/section.ts`, `engine/explode.ts` y `engine/materials.ts` de Dental Scope:
**MIT License — Copyright (c) 2026 Yoseph and Dental Scope contributors**.
Se porta a JavaScript/R3F únicamente la notación permanente, estilos de tejidos,
recorte con plano y separación de capas; no se integra el motor TypeScript.
La copia de consulta `referencia_dental_scope/` queda fuera del build y del índice.

Aviso MIT del código adaptado:

```text
MIT License

Copyright (c) 2026 Yoseph and Dental Scope contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Obligaciones CC BY-SA (se cumplen así)
1. **Atribución:** este archivo + una sección "Créditos" visible en la app.
2. **Share-Alike:** los modelos derivados de Z-Anatomy se publican bajo
   **CC BY-SA 4.0**; los dientes BodyParts3D conservan **CC BY-SA 2.1 JP** y
   el cráneo Open3D conserva el aviso **CC BY-SA** de su fuente. Viven en `public/models/` (no versionados por
   peso; se distribuyen junto a su aviso de licencia).
3. El **código** de CORPUS (este repositorio, sin los modelos) NO queda sujeto al
   share-alike; conserva todos los derechos (ver `LICENSE`), salvo las adaptaciones MIT identificadas arriba.

## Estado actual

CORPUS usa los **modelos reales de Z-Anatomy**, exportados de su archivo Blender
preservando el nombre de cada estructura (Terminologia Anatomica) y optimizados para
web (comprimidos con meshopt, ~19 MB los 5 sistemas). Más de **1,400 estructuras
nombradas** en 5 sistemas (el esqueleto: 267 piezas limpias de hueso/cartílago). Los GLB
viven en `public/models/` (no versionados por su peso; se distribuyen con este aviso de
licencia). Proceso de generación reproducible en `pipeline/SKELETON_NAMED.md` +
`pipeline/build_index.mjs` + `docs/TECNICO.md`.

> Cita académica del dataset: Z-Anatomy, depósito Zenodo
> [10.5281/zenodo.4953712](https://zenodo.org/records/4953712).

## Contenido de las fichas (etimología, descripción, correlación clínica)

El texto de las fichas es de **redacción propia** (no se reproduce ninguna obra).
Se apoya en fuentes de referencia, declaradas en
[`docs/FUENTES_ACADEMICAS.md`](docs/FUENTES_ACADEMICAS.md) §3-bis y visibles en la
app (panel **Bibliografía**):

- **Etimología:** Dicciomed (Universidad de Salamanca), RAE, Terminologia Anatomica
  (FIPAT/TA2 2019).
- **Anatomía y correlación clínica:** Carmona Simarro & Arévalo (coords.), *Glosario
  de Anatomía Humana*, CECOV, Valencia 2023 (ISBN 978-84-09-54262-8) — aportado por
  la coordinación de una escuela de enfermería; Moore *Anatomía con orientación clínica*;
  Rouvière-Delmas; Latarjet-Ruiz Liard.

Estas obras se citan como fuente de verificación; su contenido no se copia.

## Software (dependencias principales)

- React, Vite — MIT
- Three.js — MIT
- @react-three/fiber, @react-three/drei — MIT
- zustand — MIT
- Tailwind CSS — MIT
