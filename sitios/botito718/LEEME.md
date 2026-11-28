# Botito718

Tu asistente para aprender Matemática e Inglés paso a paso. Asistente educativo para estudiantes de 1.º y 3.º año de la Escuela Provincial N.º 718 "Libertad" de Rada Tilly.

Proyecto: Prof. y Mg. Hugo D. Karlau y Mg. Lorena R. D'Andrea.
Sitio: https://botito718.netlify.app

Reemplaza al GPT personalizado de ChatGPT (los GPT se retiran). Funciona con la API de Claude (Anthropic), que permite productos educativos para menores con resguardos. La API de Gemini no se usa porque sus condiciones prohíben sitios dirigidos a menores de 18 años.

## Qué tiene

- Chat con las instrucciones originales de Botito718 y las 10 frases de inicio.
- Respuestas en tiempo real, con fórmulas como en los libros (fracciones apiladas, raíces con barra completa).
- Foto del ejercicio desde el celular (se achica antes de enviarse).
- Base de conocimiento: los 16 cuadernillos de Matemática de 1.º y 3.º año de la 718 (y los PDF que se agreguen). En cada consulta se envían solo los fragmentos relacionados.
- Resguardos para menores: aviso permanente de que es una IA, ingreso con confirmación de edad (13 años o más) y autorización adulta, código del curso, reglas de cuidado, botón "Reportar" en cada respuesta, página de uso responsable y privacidad, límite de 20 consultas por minuto por dispositivo. No se guardan conversaciones.

## Archivos

```
index.html                               página del asistente
img/escudo718.png                        escudo de la escuela
vendor/katex/                            fórmulas matemáticas
netlify/functions/chat/chat.mjs          función segura que consulta a Claude
netlify/functions/chat/buscador.mjs      elige los fragmentos relevantes
netlify/functions/chat/base.mjs          base de conocimiento (generada)
netlify/functions/chat/instrucciones.mjs instrucciones (generadas)
herramientas/instrucciones_botito718.md  instrucciones de Botito718 (editables)
herramientas/cuadernillos_718.json       fragmentos de los cuadernillos
herramientas/pdfs/                       carpeta para PDF nuevos
herramientas/construir_base.py           regenera instrucciones y base
netlify.toml                             configuración de Netlify
```

## Configuración en Netlify (una sola vez)

En **Project configuration > Environment variables**:

- `ANTHROPIC_API_KEY`: clave creada en https://console.anthropic.com (obligatoria). Conviene fijar un tope de gasto mensual en la consola.
- `CODIGO_CURSO`: código que se comparte con los cursos, por ejemplo `libertad718` (recomendado; sin código, entra cualquiera con el enlace). No distingue mayúsculas.
- `ANTHROPIC_MODEL`: opcional, por defecto `claude-haiku-5-5`.

Después de cargar o cambiar una variable hay que volver a publicar (**Deploys > Trigger deploy**).

## Actualizar

- **Instrucciones:** editar `herramientas/instrucciones_botito718.md` y correr `python3 herramientas/construir_base.py`.
- **PDF nuevos:** copiarlos en `herramientas/pdfs/`, correr `pip install pypdf` y `python3 herramientas/construir_base.py`. Los PDF escaneados (sin texto) se omiten.
- **Reportes de estudiantes:** Netlify > proyecto botito718 > **Forms > reporte**.
