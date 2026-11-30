/**
 * Receptor de "Enviar a mi docente" · Sitios de secuencias de Matemática (CUP y Escuela 718)
 * Recibe los datos que manda cada sitio y los guarda en la planilla de la institución,
 * en la pestaña del año del estudiante. Una fila por estudiante y por secuencia:
 * si vuelve a enviar, se actualiza la misma fila y suma 1 en "Cantidad de envíos".
 */

// Clave simple que mandan los sitios (evita envíos que no vengan de ellos)
const CLAVE = 'secuencias-matematica-2026';

// Planillas de destino (una por institución)
const PLANILLAS = {
  'CUP': 'ID_DE_LA_PLANILLA_DEL_CUP',
  '718': 'ID_DE_LA_PLANILLA_DE_LA_718'
};

// Orden de las columnas (igual que en las planillas)
const COLUMNAS = ['Último envío', 'Curso', 'Apellido', 'Nombre', 'Fecha (del estudiante)', 'Secuencia',
  'Autoevaluación', '% autoevaluación', 'Intentos de autoevaluación', 'Actividades con respuesta',
  'Examen de práctica', 'Respuestas', 'Cantidad de envíos', 'Dirección del sitio'];

// Recibe el envío (POST desde el sitio)
function doPost(e) {
  let d;
  try {
    // El sitio manda JSON como texto; el plan B manda un formulario con el campo "datos"
    const crudo = (e.parameter && e.parameter.datos) ? e.parameter.datos : e.postData.contents;
    d = JSON.parse(crudo);
  } catch (err) {
    return respuesta({ ok: false, error: 'formato' });
  }
  if (d.clave !== CLAVE || !PLANILLAS[d.inst]) return respuesta({ ok: false, error: 'clave' });
  if (!d.apellido || !d.nombre || !d.curso || !d.sitio) return respuesta({ ok: false, error: 'faltan datos' });

  const lock = LockService.getScriptLock();
  lock.waitLock(20000); // evita que dos envíos simultáneos se pisen
  try {
    const libro = SpreadsheetApp.openById(PLANILLAS[d.inst]);
    // Pestaña del año ("1.º año", "2.º año", "3.º año"); si no existe, va a "Otros"
    let hoja = libro.getSheetByName(texto(d.anio, 20)) || libro.getSheetByName('Otros');
    if (!hoja) { hoja = libro.insertSheet('Otros'); hoja.appendRow(COLUMNAS); hoja.setFrozenRows(1); }

    const fila = [
      new Date(),
      texto(d.curso, 20), texto(d.apellido, 60), texto(d.nombre, 60), texto(d.fecha, 12), texto(d.sitio, 150),
      texto(d.auto, 20), d.autoPct === '' || d.autoPct == null ? '' : Number(d.autoPct) / 100,
      Number(d.intentos) || 0, texto(d.acts, 20), texto(d.examen, 20),
      texto(d.respuestas, 45000), 1, texto(d.url, 300)
    ];

    // ¿Ya hay una fila de este estudiante para esta secuencia? (mismo curso, apellido, nombre y secuencia)
    const clave = [fila[1], fila[2], fila[3], fila[5]].map(normalizar).join('|');
    const n = hoja.getLastRow();
    let destino = 0;
    if (n > 1) {
      const datos = hoja.getRange(2, 1, n - 1, 13).getValues();
      for (let i = 0; i < datos.length; i++) {
        if ([datos[i][1], datos[i][2], datos[i][3], datos[i][5]].map(normalizar).join('|') === clave) {
          destino = i + 2; fila[12] = (Number(datos[i][12]) || 1) + 1; break;
        }
      }
    }
    if (!destino) destino = n + 1;
    hoja.getRange(destino, 1, 1, fila.length).setValues([fila]);
    hoja.getRange(destino, 1).setNumberFormat('dd/mm/yyyy hh:mm');
    hoja.getRange(destino, 8).setNumberFormat('0%');
    return respuesta({ ok: true, fila: destino });
  } finally {
    lock.releaseLock();
  }
}

// Para comprobar que la app web está publicada (abrir la URL en el navegador)
function doGet() {
  return respuesta({ ok: true, mensaje: 'Receptor de "Enviar a mi docente" activo.' });
}

// Texto seguro: recorta el largo y evita que algo se interprete como fórmula
function texto(v, max) {
  let s = String(v == null ? '' : v).trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

// Para comparar sin importar mayúsculas, tildes ni espacios de más
function normalizar(v) {
  return String(v || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function respuesta(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Ejecutá esta función una vez desde el editor para dar los permisos (escribe y borra una fila de prueba)
function probar() {
  const e = { parameter: {}, postData: { contents: JSON.stringify({
    clave: CLAVE, inst: 'CUP', anio: '1.º año', curso: 'PRUEBA', apellido: 'Prueba', nombre: 'Borrar',
    fecha: '30/11/2026', sitio: 'Prueba de instalación', auto: '0 de 10', autoPct: 0, intentos: 0,
    acts: '0 de 0', examen: '', respuestas: 'Prueba', url: '' }) } };
  const r = JSON.parse(doPost(e).getContent());
  const hoja = SpreadsheetApp.openById(PLANILLAS.CUP).getSheetByName('1.º año');
  hoja.deleteRow(r.fila);
  Logger.log('Todo bien: la planilla del CUP recibió y borró la fila de prueba.');
}
