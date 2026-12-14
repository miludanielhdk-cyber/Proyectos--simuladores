# Albus Bot · Asistente de Matemática del CUP

Asistente con IA (Gemini) para el Ciclo Básico del Colegio Universitario Patagónico "Profesora Adriana Librandi" (UNPSJB).
Versión propia de Albus Bot (antes GPT de ChatGPT y cuaderno de Gemini), hecha a partir del Asistente Educativo 718 · CUP · ISET.

## Qué hace

Solo para estudiantes (desde el 14/12/2026 no tiene perfil docente). El estudiante elige 1.º, 2.º o 3.º año y trabaja con los modos de Albus: EXPLICAME, DAME UNA PISTA, PASO A PASO, PRACTIQUEMOS, CORREGÍ MI ACTIVIDAD, PREPARAME PARA LA EVALUACIÓN, DESAFÍO, ¿EN QUÉ MATERIAL ESTÁ? y NO ENTENDÍ (botones de atajo arriba del chat). Al corregir, Albus primero señala dónde está el error y deja que el estudiante lo rehaga.

- **Hablar con Albus (Modo voz):** pantalla completa con Albus en el centro, halo de partículas y ecualizador. Albus respira en reposo, salta suave cuando escucha y se mueve al ritmo de la voz cuando responde. Las fórmulas se leen en lenguaje natural. Funciona mejor en Chrome y Edge (computadora y Android).
- **Fuentes:** en cada consulta se buscan los fragmentos más relacionados de los materiales del CUP (dando prioridad al año que eligió el estudiante) y se envían a Gemini junto con las instrucciones de Albus.
- La clave de Gemini queda guardada en Netlify y **nunca** llega al navegador.
- Fórmulas con formato matemático (fracciones apiladas, raíces con barra).

## Fuentes cargadas (14/12/2026)

- Cuadernillos anuales 2026 completos (14/12/2026): 1.º año primera parte (págs. 1 a 49), 1.º año segunda parte (págs. 50 a 114) y 2.º año (págs. 1 a 81). Como el texto de los PDF está dibujado como imagen, se pasó por OCR (`herramientas/ocr_cuadernillo.py`) con marcas [Página N] para citar la página. El OCR lee mal algunas fórmulas: las instrucciones le piden a Albus no copiarlas tal cual.
- 26 cuadernillos del estudiante de las secuencias didácticas del CUP (Drive, carpeta "Secuencias didácticas – CUP (Matemática)"): 13 de 1.º año (CUP-1A) y 13 de 2.º año (CUP-2A).
- Síntesis de los cuadernillos anuales 2026 de 1.º y 2.º año (índice y temas).
- 3.º año: todavía sin cuadernillos; Albus explica de forma general y lo aclara.
- No se cargan las secuencias docentes ni las evaluaciones, para que Albus no tenga a mano las resoluciones ni los exámenes.

## Archivos

```
index.html                                   página de Albus (inicio, chat y modo voz)
img/                                         Albus (albus.webp), cabeza de Albus y logo del CUP
vendor/katex/                                fórmulas matemáticas
netlify/functions/chat/chat.mjs              función segura que consulta a Gemini
netlify/functions/chat/buscador.mjs          busca los fragmentos relevantes (prioriza el año del estudiante)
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

## Cuidados

- Las condiciones de la API de Gemini piden usuarios de 18 años o más; Albus está destinado a estudiantes de 13 años o más. Es una decisión institucional a revisar (Botito718 usa la API de Claude por este motivo).
- Plan gratuito de Gemini: tiene límite de consultas y Google puede usar las conversaciones para mejorar sus productos. Por eso la página pide no escribir datos personales.
- No incluir el archivo `.env` en zips ni en GitHub: contiene la clave.

## Cambios

- 14/12/2026: primera publicación con la clave de Gemini (plan Personal de Netlify).
- 14/12/2026: voz propia de Albus (velocidad 0,92 y tono 1,15) y selectores de velocidad (lenta, normal, rápida) y de voz en español en el modo voz; cada dispositivo recuerda lo elegido.
- 14/12/2026: solo estudiantes (sin perfil docente), leyenda "Sitio cocreado con inteligencia artificial por los docentes del espacio curricular", licencia Creative Commons BY-NC-SA 4.0 en el pie, corrección gradual y cuadernillos anuales completos como fuentes.
