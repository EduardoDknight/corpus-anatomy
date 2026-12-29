# Fuentes académicas, nomenclatura y precisión — CORPUS

CORPUS es una herramienta **didáctica**. Este documento declara de dónde provienen los datos,
qué nomenclatura usa, cómo se manejan las traducciones y cuáles son sus límites. La
transparencia sobre las fuentes es parte de su corrección académica.

## 1. Modelos 3D

- **Z-Anatomy** — atlas 3D libre de anatomía humana. https://github.com/Z-Anatomy ·
  https://www.z-anatomy.com · depósito citable: [Zenodo 4953712](https://zenodo.org/records/4953712).
  Autor original: Gauthier Kervyn. El cuerpo está organizado en **colecciones por sistema** y cada
  estructura es un objeto **nombrado** según la Terminologia Anatomica.
- **BodyParts3D** — © The Database Center for Life Science (DBCLS), Japón. Dataset anatómico base
  del que deriva Z-Anatomy.

Para CORPUS, los modelos se exportaron del archivo Blender de Z-Anatomy preservando el nombre de
cada estructura, se optimizaron para web (decimación + glTF) y se cargan por sistema. El proceso
es reproducible: ver [`BLENDER_NOMBRES.md`](BLENDER_NOMBRES.md).

## 2. Nomenclatura

CORPUS usa la **Terminologia Anatomica (TA2, 2ª edición, 2019)** — el estándar internacional
oficial de nomenclatura anatómica del *Federative International Programme on Anatomical
Terminologies (FIPAT)*. Es la nomenclatura que se enseña y se publica internacionalmente.

Los nombres de las estructuras en los modelos están en TA (forma inglesa). En la interfaz:
- Mostramos el **nombre en español** cuando está en el diccionario curado.
- Mostramos el **nombre TA original** siempre que no haya traducción verificada.
- La **lateralidad** (`.l`/`.r`) se traduce a *izquierdo/derecho*.

## 3. Política de traducción y descripciones

> **No se generan traducciones ni descripciones automáticas.** En contenido médico, una
> traducción inventada puede ser incorrecta y peligrosa.

- El diccionario español (`src/data/estructuras.js → FRASES`) está **curado a mano** para las
  estructuras de mayor relevancia docente (huesos, músculos, vasos, nervios y órganos
  principales). Cuando una estructura no está en el diccionario, se muestra su nombre TA
  internacional, que es igualmente válido académicamente.
- Las **descripciones** (`DESCRIPCIONES`) son hechos anatómicos estándar, breves y orientados al
  estudiante. Se irán ampliando.

## 3-bis. Bibliografía del contenido de las fichas

El contenido textual de las fichas (etimología, descripción anatómica y correlación
clínica) es de **redacción propia**, apoyado en las obras de referencia siguientes.
No se reproduce texto de ninguna de ellas: se consultan como fuente de verificación
de hechos anatómicos, raíces grecolatinas y correlación clínica.

**Etimología (raíces grecolatinas de los términos anatómicos):**
- *Diccionario médico-biológico, histórico y etimológico* (**Dicciomed**), Ediciones
  Universidad de Salamanca. https://dicciomed.usal.es
- *Diccionario de la lengua española* (**RAE**), 23.ª ed. https://dle.rae.es
- Federative International Programme for Anatomical Terminology (**FIPAT**),
  *Terminologia Anatomica* (TA2), 2.ª ed., 2019 — nomenclatura oficial de la que
  provienen las formas latinas.

**Anatomía descriptiva y correlación clínica:**
- Carmona Simarro, J. V.; Arévalo Arévalo, G. (coords.) et al. *Glosario de Anatomía
  Humana*. Consejo de Enfermería de la Comunidad Valenciana (**CECOV**), Valencia,
  2023. ISBN 978-84-09-54262-8. — Glosario aportado por la coordinación de Enfermería
  de una escuela de enfermería; usado como referencia de definiciones y correlación clínica.
- Moore, K. L.; Dalley, A. F.; Agur, A. M. R. *Anatomía con orientación clínica*,
  8.ª ed., Wolters Kluwer.
- Rouvière, H.; Delmas, A. *Anatomía humana descriptiva, topográfica y funcional*,
  11.ª ed., Elsevier-Masson.
- Latarjet, M.; Ruiz Liard, A. *Anatomía humana*, 5.ª ed., Editorial Médica
  Panamericana.

> Estas referencias se muestran también dentro de la app (panel **Bibliografía**,
> accesible desde el crédito inferior de la pantalla) para que estudiantes y docentes
> puedan consultarlas.

## 4. Validación clínica (responsabilidad)

La **validación académica final de etiquetas, traducciones y descripciones corresponde a un
docente de anatomía** de la institución. CORPUS facilita la herramienta; la corrección
disciplinar la aporta el especialista. Ampliar/corregir es directo (editar el diccionario).

## 5. Límites conocidos

- Modelo anatómico **adulto** (un cuerpo de referencia). Variantes por sexo, edad o patología no
  están incluidas en esta versión.
- Es un modelo **esquematizado de superficies** (no datos volumétricos de TAC como una Anatomage);
  excelente para topografía y relaciones, no para densitometría ni imagen radiológica.
- No sustituye el estudio con cadáver ni la enseñanza presencial.

## 6. Licencia y atribución

Modelos bajo **Creative Commons Attribution-ShareAlike 4.0 (CC BY-SA 4.0)**. Uso permitido
(incluido educativo y comercial) **con atribución** a Z-Anatomy y BodyParts3D, y compartiendo los
modelos derivados bajo la misma licencia. La atribución es visible en la app (créditos y pantalla
de bienvenida). Detalle en [`ATTRIBUTION.md`](../ATTRIBUTION.md).
