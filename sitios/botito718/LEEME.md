# Botito718 · Asistente de Matemática e Inglés de la Escuela N° 718

Asistente con IA para 1ro 1ra, 3ro 1ra y 3ro 2da de la Escuela Provincial N° 718 "Libertad" de Rada Tilly.
Proyecto: Prof. y Mg. Hugo D. Karlau y Mg. Lorena R. D'Andrea. Reemplaza al GPT de ChatGPT.
Sitio: https://botito718.netlify.app

## Qué hace (misma lógica que Albus Bot)

- El estudiante marca el aviso de uso, elige su curso y la materia, y trabaja con botones: EXPLICAME, DAME UNA PISTA, PASO A PASO, PRACTIQUEMOS, CORREGÍ MI ACTIVIDAD, PREPARAME PARA LA EVALUACIÓN, DESAFÍO, DESAFÍO BILINGÜE, ¿EN QUÉ MATERIAL ESTÁ? y NO ENTENDÍ.
- **Hablar con Botito:** modo voz con Botito animado, ecualizador y selectores de velocidad y de voz. En Inglés se puede hablar en español o en inglés, y las palabras en inglés se leen con voz inglesa.
- **Material por año y materia:** cada estudiante recibe solo fragmentos de su año y de la materia elegida.
- Foto del ejercicio, respuestas en tiempo real, fórmulas como en los libros, botón "Reportar esta respuesta" (Netlify > Forms > reporte), página de uso responsable. No se guardan conversaciones.

## Fuentes cargadas (21/12/2026)

- Matemática 1° año: 12 cuadernillos del estudiante (718-1A-01 a 12, versión revisada cuando existe) y 3 de las secuencias de octubre.
- Matemática 3° año: 10 cuadernillos (718-3A-01 a 10) y 4 de las secuencias de octubre.
- Guía por temas y páginas (sin copiar consignas, porque reproducen manuales editoriales) del cuadernillo 2026 de 1° (1er bimestre) y de 3° (Unidades 1 y 2). Completo: cuadernillo 2026 de 3° "Funciones y función lineal".
- Pendiente: "Cuadernillo de Matemática - 1er Año 718 - 2026.pdf" (89 MB, no se pudo bajar).
- Inglés: **todavía sin cuadernillos**; Botito ayuda de forma general y lo aclara.
- No se cargan secuencias docentes ni evaluaciones.

## Inteligencia artificial

Usa Claude (Anthropic) a través de AI Gateway de Netlify: no hace falta clave propia, descuenta créditos del plan. Variables opcionales:

- `ANTHROPIC_API_KEY`: clave propia de Anthropic (reemplaza a la de Netlify).
- `ANTHROPIC_MODEL`: por defecto `claude-haiku-5-5`.
- `CODIGO_CURSO`: si se carga, la página pide ese código para entrar.

No usa Gemini porque sus condiciones no permiten sitios dirigidos a menores de 18 años. Límite: 20 consultas por minuto por conexión (varios equipos en la misma red de la escuela pueden compartir ese límite).

## Actualizar

- **Instrucciones:** editar `netlify/functions/chat/instrucciones/botito.md` y correr `python3 herramientas/construir_base.py`.
- **Cuadernillo nuevo:** guardar el texto en `herramientas/textos/`, sumar una línea en `indice.tsv` (`archivo<TAB>título<TAB>1 o 3<TAB>matematica o ingles`) y correr el script. Al cargar los de Inglés, sacar de `botito.md` la frase "Todavía no hay cuadernillos de Inglés cargados".
- **Cursos:** la lista está en `index.html` (botones `data-curso`) y en `chat.mjs` (`CURSOS`).

La dirección del sitio no cambia, así que los QR y enlaces siguen funcionando.
