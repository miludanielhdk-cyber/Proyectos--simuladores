# Albus Bot · Asistente de Matemática del CUP

Asistente con IA (Gemini) para el Ciclo Básico del Colegio Universitario Patagónico "Profesora Adriana Librandi" (UNPSJB).
Versión propia de Albus Bot (antes GPT de ChatGPT y cuaderno de Gemini), hecha a partir del Asistente Educativo 718 · CUP · ISET.

## Qué hace

Solo para estudiantes (desde el 14/12/2026 no tiene perfil docente). El estudiante elige 1º, 2º o 3º año y trabaja con los modos de Albus: EXPLICAME, DAME UNA PISTA, PASO A PASO, PRACTIQUEMOS, CORREGÍ MI ACTIVIDAD, PREPARAME PARA LA EVALUACIÓN, DESAFÍO, ¿EN QUÉ MATERIAL ESTÁ? y NO ENTENDÍ (botones de atajo arriba del chat). Al corregir, Albus primero señala dónde está el error y deja que el estudiante lo rehaga.

- **Hablar con Albus (Modo voz):** pantalla completa con Albus en el centro, halo de partículas y ecualizador. Albus respira en reposo, salta suave cuando escucha y se mueve al ritmo de la voz cuando responde. Las fórmulas se leen en lenguaje natural. Funciona mejor en Chrome y Edge (computadora y Android).
- **Fuentes por año (desde el 17/12/2026):** en cada consulta se buscan los fragmentos más relacionados, **solo entre los materiales del año que eligió el estudiante**, y se envían a Gemini junto con las instrucciones de Albus. Un estudiante de 1º nunca recibe material de 2º (y al revés); uno de 3º no recibe material de 1º ni de 2º. Las instrucciones también llevan solo el temario de su año y prohíben mencionar materiales de otros años.
- La clave de Gemini queda guardada en Netlify y **nunca** llega al navegador.
- Fórmulas con formato matemático (fracciones apiladas, raíces con barra).

## Fuentes cargadas (14/12/2026)

- Cuadernillos anuales 2026 completos (14/12/2026): 1º año primera parte (págs. 1 a 49), 1º año segunda parte (págs. 50 a 114) y 2º año (págs. 1 a 81). Como el texto de los PDF está dibujado como imagen, se pasó por OCR (`herramientas/ocr_cuadernillo.py`) con marcas [Página N] para citar la página. El OCR lee mal algunas fórmulas: las instrucciones le piden a Albus no copiarlas tal cual.
- 26 cuadernillos del estudiante de las secuencias didácticas del CUP (Drive, carpeta "Secuencias didácticas – CUP (Matemática)"): 13 de 1º año (CUP-1A) y 13 de 2º año (CUP-2A).
- Síntesis de los cuadernillos anuales 2026 de 1º y 2º año (índice y temas).
- 3º año: todavía sin cuadernillos; Albus explica de forma general y lo aclara.
- No se cargan las secuencias docentes ni las evaluaciones, para que Albus no tenga a mano las resoluciones ni los exámenes.

## Archivos

```
index.html                                   página de Albus (inicio, chat y modo voz)
img/                                         Albus (albus.webp), cabeza de Albus y logo del CUP
vendor/katex/                                fórmulas matemáticas
netlify/functions/chat/chat.mjs              función segura que consulta a Gemini
netlify/functions/chat/buscador.mjs          busca los fragmentos relevantes (solo del año del estudiante)
netlify/functions/chat/base_conocimiento.mjs fragmentos de los materiales (generado)
netlify/functions/chat/instrucciones/albus.md instrucciones de Albus (versión de dic 2026, basada en las del cuaderno de Gemini)
netlify/functions/chat/instrucciones.mjs     instrucciones (generado)
herramientas/textos/                         textos de los cuadernillos + indice.tsv + síntesis
herramientas/construir_base.py               regenera la base y las instrucciones
netlify.toml                                 configuración de Netlify
```

## Publicación en Netlify

Proyecto **albus-bot-cup**, conectado a este repositorio con Base directory `sitios/albus-bot-cup`.
Variables de entorno: `GEMINI_API_KEY` (obligatoria) y `GEMINI_MODEL` (opcional; por defecto `gemini-flash-lite-latest`, que responde en 1 a 3 s).
Al guardar cambios en GitHub, Netlify vuelve a publicar solo.

## Actualizar

- **Instrucciones:** editar `netlify/functions/chat/instrucciones/albus.md` y correr `python3 herramientas/construir_base.py`.
- **Cuadernillo nuevo:** exportarlo como texto (.txt), guardarlo en `herramientas/textos/`, sumar una línea a `indice.tsv` (`archivo.txt<TAB>CUP-1A-10 · Título`) y correr el script.

## Cuadernillos nuevos (por ejemplo, los de 2027)

Hugo comparte los cuadernillos en el chat con Claude y Claude hace todo: OCR o conversión a texto, reemplazo de los textos viejos en `herramientas/textos/`, actualización de `indice.tsv` (con la tercera columna del año: 1, 2 o 3), de la síntesis y del LEEME, `construir_base.py` y subida a GitHub. Netlify publica solo y **la dirección no cambia** (https://albus-bot-cup.netlify.app), así que los QR y los enlaces del campus siguen funcionando.
Cada material tiene que tener su año: si falta, `construir_base.py` se detiene y avisa. Cuando se carguen los de 3º año, sacar de `albus.md` la frase "Para 3º año todavía no hay cuadernillos cargados".

## Cuidados

- Las condiciones de la API de Gemini piden usuarios de 18 años o más; Albus está destinado a estudiantes de 13 años o más. Es una decisión institucional a revisar (Botito718 usa la API de Claude por este motivo).
- Plan gratuito de Gemini: tiene límite de consultas y Google puede usar las conversaciones para mejorar sus productos. Por eso la página pide no escribir datos personales.
- No incluir el archivo `.env` en zips ni en GitHub: contiene la clave.

## Cambios

- 14/12/2026: primera publicación con la clave de Gemini (plan Personal de Netlify).
- 14/12/2026: voz propia de Albus (velocidad 0,92 y tono 1,15) y selectores de velocidad (lenta, normal, rápida) y de voz en español en el modo voz; cada dispositivo recuerda lo elegido.
- 14/12/2026: solo estudiantes (sin perfil docente), leyenda "Sitio cocreado con inteligencia artificial por los docentes del espacio curricular", licencia Creative Commons BY-NC-SA 4.0 en el pie, corrección gradual y cuadernillos anuales completos como fuentes.
- 17/12/2026: cada estudiante trabaja solo con el material de su año (filtro estricto en el buscador, síntesis separada por año, instrucciones con el temario de su año y regla de no mencionar materiales de otros años). La función exige que se indique el año.
- 17/12/2026: los años se escriben 1º, 2º y 3º (sin punto) en el sitio, en las instrucciones y en los nombres de los materiales.
