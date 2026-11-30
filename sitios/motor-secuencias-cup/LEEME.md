# Motor de secuencias · módulo común de los sitios (CUP 1.º y 2.º)

`js/comun.js` es el archivo compartido por todos los sitios de secuencias interactivas que genera el «Motor de secuencias»
(autoevaluación, clave de corrección, festejos) y, desde el 30/11/2026, el **registro del estudiante**:

- En **Inicio**: recuadro «Mis datos» (nombre, apellido, fecha y curso).
- En **Actividades** y en el **Examen de práctica**: recuadro «Mi respuesta» por ítem y casilleros en las tablas para completar.
- En **Autoevaluación**: registro de las respuestas elegidas y del puntaje de cada intento.
- Botón **«Descargar PDF»** en todas las páginas: arma un informe con todo y abre la impresión del navegador
  (elegir «Guardar como PDF»).
- Todo queda guardado solo en el navegador del estudiante (localStorage). Botón para borrar los datos en computadoras compartidas.

Se activa solo en los sitios del CUP (logo `logo-cup`) o si la página trae `<html data-registro="1">`.

## Cómo actualizar un sitio ya publicado en Netlify
Reemplazá el archivo `js/comun.js` de la carpeta del sitio por este y volvé a arrastrar la carpeta en «Deploys».

## Sitios que ya lo tienen (artifacts de Claude, 30/11/2026)
1.º año: Comodoro en cifras, Múltiplos y divisores, La feria del Km 3, La torta galesa en fracciones, Rumbo al Chenque,
¿Por qué triángulos?, La plaza del barrio, La encuesta del curso, Mensajes cifrados en el Chenque, La plaza del viento,
Geometría a nuestro alrededor, Figuras que resisten el viento, Rumbo al PER 1.º año.
2.º año: Comodoro bajo cero, El pozo que cambió Comodoro, Letras con viento a favor, Ecuaciones bajo llave,
Atajos en línea recta, Puntos de encuentro, El Paseo del Viento, La fábrica de envases del Golfo,
Promedios y azar en Comodoro, Rumbo al PER 2.º año.
