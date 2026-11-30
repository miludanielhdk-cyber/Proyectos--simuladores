# Motor de secuencias · módulo común de los sitios (CUP 1.º y 2.º · Escuela 718 1.º y 3.º)

`js/comun.js` es el archivo compartido por los sitios de secuencias interactivas que genera el "Motor de secuencias"
(autoevaluación, clave de corrección, festejos) y, desde el 30/11/2026, el **registro del estudiante**:

- En **Inicio**: recuadro "Mis datos" (nombre, apellido, fecha y curso).
- En **Actividades** y en el **Examen de práctica**: recuadro "Mi respuesta" por ítem y casilleros en las tablas para completar.
- En **Autoevaluación**: registro de las respuestas elegidas y del puntaje de cada intento.
- Botón **"Descargar PDF"**: arma un informe con todo y abre la impresión del navegador ("Guardar como PDF").
- Botón **"Enviar a mi docente"**: manda datos, puntaje y respuestas a la planilla de la institución
  (una fila por estudiante y por secuencia; si vuelve a enviar, se actualiza la misma fila).
- Los datos quedan guardados en el navegador del estudiante y solo salen de ahí con "Enviar a mi docente".

Se activa en los sitios del CUP y de la Escuela 718 (por el logo) o si la página trae `<html data-registro="1">`.

## Envío a la planilla
- `registro.json`: dirección de la app web de Apps Script. Los sitios la leen al enviar, así que cambiarla aquí
  actualiza todos los sitios sin volver a publicarlos. Si está vacía, el botón avisa que el envío no está habilitado.
- `apps-script/Codigo.gs`: código del receptor (en este repositorio, con los ID de las planillas reemplazados).
- Planillas (privadas, en el Drive de Hugo): "Registro de práctica · Secuencias Matemática CUP" y
  "Registro de práctica · Secuencias Matemática Escuela 718", con una pestaña por año.

## Variantes
`variantes/` tiene el mismo módulo agregado a versiones anteriores de `comun.js` que usan algunos sitios
(v4732: Rada Tilly a medida, A escala patagónica; v3642: El cofre de la costanera, Al revés también es proporcional,
Comodoro en datos; v4422: Instancia de Recuperación de Saberes 3.er año 718).

## Cómo actualizar un sitio ya publicado en Netlify
Reemplazá el archivo `js/comun.js` de la carpeta del sitio por este (o por su variante) y volvé a arrastrar la carpeta en "Deploys".
