/* ===== Primeros pasos en la 718 · preguntas del diagnóstico (A) y del cierre (B) =====
   Las dos formas son equivalentes: la pregunta 1 de A y la 1 de B evalúan lo mismo.
   t:"op"  -> opciones; la primera es la correcta (se muestran mezcladas). err: qué puede indicar cada opción incorrecta.
   t:"num" -> se escribe un número. v: respuesta. err: {valor: qué puede indicar}. */
const F = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
const EJES = [
  { id: "num", n: "Números", c: "#F59E0B", d: "leer, escribir, ordenar y ubicar números" },
  { id: "ope", n: "Operaciones", c: "#0E7C7B", d: "resolver cuentas y cálculos combinados" },
  { id: "pro", n: "Problemas", c: "#7C5CC4", d: "elegir qué cuentas hacer e interpretar el resultado" },
  { id: "fra", n: "Fracciones y decimales", c: "#EF6F6C", d: "representar, comparar y sumar" },
  { id: "geo", n: "Geometría y medida", c: "#2B5283", d: "perímetros, ángulos y unidades" },
  { id: "inf", n: "Lectura de información", c: "#2E9E5B", d: "interpretar gráficos y tablas" },
];
/* ---- figuras ---- */
function recta(ini, fin, k) { // 10 divisiones; flecha en la división k
  let s = `<svg viewBox="0 0 520 96" role="img" aria-label="Recta numérica de ${ini} a ${fin} dividida en 10 partes iguales, con una flecha en la marca número ${k} contando desde ${ini}"><line x1="20" y1="58" x2="500" y2="58" stroke="#1E3A5F" stroke-width="3"/>`;
  for (let i = 0; i <= 10; i++) { const x = 30 + i * 46; s += `<line x1="${x}" y1="${i % 10 ? 50 : 44}" x2="${x}" y2="${i % 10 ? 66 : 72}" stroke="#1E3A5F" stroke-width="2.5"/>`; }
  const x = 30 + k * 46;
  return s + `<text x="30" y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#1F2937">${ini}</text><text x="490" y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#1F2937">${fin}</text><path d="M${x} 46 l-8 -15 h16z" fill="#C2410C"/><text x="${x}" y="25" text-anchor="middle" font-size="19" font-weight="800" fill="#C2410C">?</text></svg>`;
}
function barraFr(n, d) {
  const w = 480 / d; let s = `<svg viewBox="0 0 500 70" role="img" aria-label="Rectángulo dividido en ${d} partes iguales, con ${n} pintadas">`;
  for (let i = 0; i < d; i++) s += `<rect x="${10 + i * w}" y="8" width="${w}" height="52" fill="${i < n ? "#F59E0B" : "#fff"}" stroke="#1E3A5F" stroke-width="2.5"/>`;
  return s + "</svg>";
}
function rectangulo(a, b) {
  return `<svg viewBox="0 0 420 190" role="img" aria-label="Rectángulo de ${a} metros de largo y ${b} metros de ancho"><rect x="50" y="14" width="300" height="130" fill="#E7F5F4" stroke="#1E3A5F" stroke-width="3"/><text x="200" y="172" text-anchor="middle" font-size="18" font-weight="700" fill="#1F2937">${a} m</text><text x="360" y="85" font-size="18" font-weight="700" fill="#1F2937">${b} m</text></svg>`;
}
function angulo(g) {
  const r = g * Math.PI / 180, x = 210 + 150 * Math.cos(r), y = 160 - 150 * Math.sin(r), ax = 210 + 40 * Math.cos(r), ay = 160 - 40 * Math.sin(r);
  return `<svg viewBox="0 0 420 180" role="img" aria-label="Ángulo ${g > 90 ? "más abierto" : "más cerrado"} que un ángulo recto"><path d="M210 160 L250 160 A40 40 0 0 0 ${ax.toFixed(1)} ${ay.toFixed(1)} Z" fill="#FFE2A8"/><path d="M370 160 L210 160 L${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="#1E3A5F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function barras(tit, datos, max) { // eje de 2 en 2
  const H = 190, y = v => 20 + H - v * H / max; let s = `<svg viewBox="0 0 520 270" role="img" aria-label="Gráfico de barras: ${tit}. Hay que leer la altura de cada barra en la escala, que va de 2 en 2."><text x="290" y="12" text-anchor="middle" font-size="14" font-weight="800" fill="#1E3A5F">${tit}</text>`;
  for (let v = 0; v <= max; v += 2) s += `<line x1="50" y1="${y(v)}" x2="510" y2="${y(v)}" stroke="#CBD5E1" stroke-width="1.3"/><text x="42" y="${y(v) + 5}" text-anchor="end" font-size="14" fill="#1F2937">${v}</text>`;
  const w = 460 / datos.length;
  datos.forEach(([n, v], i) => { s += `<rect x="${50 + i * w + w * .22}" y="${y(v)}" width="${w * .56}" height="${y(0) - y(v)}" fill="#2B5283"/><text x="${50 + i * w + w / 2}" y="${y(0) + 20}" text-anchor="middle" font-size="14" font-weight="700" fill="#1F2937">${n}</text>`; });
  return s + "</svg>";
}
const horarios = (f) => `<table class="tabla-hor"><thead><tr><th>Sale</th><th>Llega</th></tr></thead><tbody>${f.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("")}</tbody></table>`;
const DEP = [["Fútbol", 12], ["Vóley", 8], ["Natación", 5], ["Atletismo", 10]], MAS = [["Perro", 14], ["Gato", 9], ["Pez", 4], ["Ave", 7]];

const FORMAS = {
  A: [
    { e: "num", q: "¿Cuál es el número <b>cuatrocientos siete mil treinta y dos</b>?", t: "op", ops: ["407.032", "47.032", "407.320", "400.732"], err: ["", "omite un cero intermedio", "ubica mal decenas y centenas", "escribe por partes, sin valor posicional"] },
    { e: "num", q: "En el número 583.214, ¿cuánto vale la cifra <b>8</b>?", t: "op", ops: ["80.000", "8", "8.000", "800.000"], err: ["", "mira la cifra y no su posición", "confunde el orden de la posición", "confunde el orden de la posición"] },
    { e: "num", q: "¿Qué número señala la flecha?", fig: recta("2.000", "4.000", 7), t: "num", v: 3400, err: { 2700: "cuenta de 100 en 100 sin calcular la escala", 2007: "cuenta marcas de 1 en 1" } },
    { e: "ope", q: "Calculá: 4.052 − 1.678", t: "num", v: 2374, err: { 3626: "resta la cifra menor de la mayor, sin desagrupar" } },
    { e: "ope", q: "Calculá: 236 · 14", t: "num", v: 3304, err: { 1180: "no desplaza el segundo producto" } },
    { e: "ope", q: "Al hacer 1.256 : 6, ¿cuáles son el cociente y el resto?", t: "op", ops: ["Cociente 209 y resto 2", "Cociente 29 y resto 2", "Cociente 209 y resto 0", "Cociente 200 y resto 56"], err: ["", "omite el cero en el cociente", "no considera el resto", "deja un resto mayor que el divisor"] },
    { e: "ope", q: "¿Cuál es el resultado de 8 + 4 · 5 − 3?", t: "op", ops: ["25", "57", "16", "24"], err: ["", "resuelve de izquierda a derecha", "resta antes de multiplicar", "suma y resta antes de multiplicar"] },
    { e: "pro", q: "En el kiosco de la escuela, Mora compra 3 alfajores de $ 850 cada uno y paga con $ 5.000. ¿Cuánto le dan de vuelto?", t: "num", pre: "$", v: 2450, err: { 2550: "calcula el gasto y no el vuelto", 4150: "considera un solo alfajor" } },
    { e: "pro", q: "130 personas van de excursión a Punta del Marqués en combis. En cada combi entran 16 pasajeros. ¿Cuántas combis se necesitan, como mínimo, para que viajen todos?", t: "num", pos: "combis", v: 9, err: { 8: "no interpreta qué significa el resto" } },
    { e: "pro", q: "4 entradas para el cine cuestan $ 6.000. Todas las entradas tienen el mismo precio. ¿Cuánto cuestan 10 entradas?", t: "num", pre: "$", v: 15000, err: { 6006: "suma en lugar de usar proporcionalidad", 60000: "multiplica sin buscar el valor de una", 12000: "duplica, pero no completa" } },
    { e: "fra", q: "¿Qué fracción del rectángulo está pintada?", fig: barraFr(3, 8), t: "op", ops: [F(3, 8), F(3, 5), F(5, 8), F(8, 3)], txt: ["3/8", "3/5", "5/8", "8/3"], err: ["", "compara pintadas con no pintadas", "toma la parte sin pintar", "invierte numerador y denominador"] },
    { e: "fra", q: "¿Cuál de estas fracciones es la <b>mayor</b>?", t: "op", ops: [F(1, 3), F(1, 8), F(1, 5), F(1, 4)], txt: ["1/3", "1/8", "1/5", "1/4"], err: ["", "cree que a mayor denominador, mayor fracción", "no ordena por el denominador", "no ordena por el denominador"] },
    { e: "fra", q: `¿Cuál es el resultado de ${F(1, 2)} + ${F(1, 4)}?`, t: "op", ops: [F(3, 4), F(2, 6), F(1, 6), F(2, 4)], txt: ["3/4", "2/6", "1/6", "2/4"], err: ["", "suma numeradores y denominadores entre sí", "suma solo los denominadores", "no busca fracciones equivalentes"] },
    { e: "fra", q: "¿Cuál de estos números es el <b>mayor</b>?", t: "op", ops: ["0,7", "0,125", "0,65", "0,25"], err: ["", "cree que con más cifras es mayor", "compara las cifras como números enteros", "no compara por posición"] },
    { e: "geo", q: "Una cancha rectangular mide 12 m de largo y 7 m de ancho. ¿Cuántos metros tiene su <b>perímetro</b>?", fig: rectangulo(12, 7), t: "num", pos: "m", v: 38, err: { 84: "calcula el área", 19: "suma solo dos lados" } },
    { e: "geo", q: "¿Qué clase de ángulo es?", fig: angulo(130), t: "op", ops: ["Obtuso", "Agudo", "Recto", "Llano"], err: ["", "confunde agudo y obtuso", "no reconoce el ángulo recto como referencia", "no reconoce el ángulo llano"] },
    { e: "geo", q: "¿Cuántos metros son 2,5 km?", t: "op", ops: ["2.500 m", "250 m", "25 m", "25.000 m"], err: ["", "multiplica por 100", "multiplica por 10", "multiplica por 10.000"] },
    { e: "inf", q: "El gráfico muestra cuántos votos tuvo cada deporte. ¿Cuántos votos tuvieron, en total, <b>Vóley y Natación</b>?", fig: barras("Votos por deporte", DEP, 14), t: "num", pos: "votos", v: 13, err: { 12: "lee mal un valor entre dos marcas", 14: "lee mal un valor entre dos marcas" } },
    { e: "inf", q: "En la misma votación, cada estudiante votó una sola vez. ¿Cuántos estudiantes votaron?", fig: barras("Votos por deporte", DEP, 14), t: "num", pos: "estudiantes", v: 35, err: { 12: "toma solo el valor más alto", 4: "cuenta las barras", 34: "lee mal un valor entre dos marcas", 36: "lee mal un valor entre dos marcas" } },
    { e: "inf", q: "Estos son los horarios de un colectivo. ¿Cuántos minutos tarda el que sale a las <b>7:40</b>?", fig: horarios([["7:10", "7:50"], ["7:40", "8:25"], ["8:15", "8:55"]]), t: "num", pos: "minutos", v: 45, err: { 85: "resta las horas como si fueran decimales", 40: "lee otra fila de la tabla" } },
  ],
  B: [
    { e: "num", q: "¿Cuál es el número <b>doscientos seis mil cuarenta y cinco</b>?", t: "op", ops: ["206.045", "26.045", "206.450", "200.645"], err: ["", "omite un cero intermedio", "ubica mal decenas y centenas", "escribe por partes, sin valor posicional"] },
    { e: "num", q: "En el número 746.193, ¿cuánto vale la cifra <b>4</b>?", t: "op", ops: ["40.000", "4", "4.000", "400.000"], err: ["", "mira la cifra y no su posición", "confunde el orden de la posición", "confunde el orden de la posición"] },
    { e: "num", q: "¿Qué número señala la flecha?", fig: recta("3.000", "5.000", 4), t: "num", v: 3800, err: { 3400: "cuenta de 100 en 100 sin calcular la escala", 3004: "cuenta marcas de 1 en 1" } },
    { e: "ope", q: "Calculá: 6.031 − 2.457", t: "num", v: 3574, err: { 4426: "resta la cifra menor de la mayor, sin desagrupar" } },
    { e: "ope", q: "Calculá: 325 · 13", t: "num", v: 4225, err: { 1300: "no desplaza el segundo producto" } },
    { e: "ope", q: "Al hacer 2.136 : 7, ¿cuáles son el cociente y el resto?", t: "op", ops: ["Cociente 305 y resto 1", "Cociente 35 y resto 1", "Cociente 305 y resto 0", "Cociente 300 y resto 36"], err: ["", "omite el cero en el cociente", "no considera el resto", "deja un resto mayor que el divisor"] },
    { e: "ope", q: "¿Cuál es el resultado de 6 + 5 · 4 − 2?", t: "op", ops: ["24", "42", "16", "22"], err: ["", "resuelve de izquierda a derecha", "resta antes de multiplicar", "suma y resta antes de multiplicar"] },
    { e: "pro", q: "En el kiosco de la escuela, Teo compra 4 jugos de $ 750 cada uno y paga con $ 5.000. ¿Cuánto le dan de vuelto?", t: "num", pre: "$", v: 2000, err: { 3000: "calcula el gasto y no el vuelto", 4250: "considera un solo jugo" } },
    { e: "pro", q: "115 estudiantes van a acampar. En cada carpa entran 14. ¿Cuántas carpas se necesitan, como mínimo, para que entren todos?", t: "num", pos: "carpas", v: 9, err: { 8: "no interpreta qué significa el resto" } },
    { e: "pro", q: "6 cuadernos iguales cuestan $ 7.200. ¿Cuánto cuestan 10 cuadernos?", t: "num", pre: "$", v: 12000, err: { 7204: "suma en lugar de usar proporcionalidad", 72000: "multiplica sin buscar el valor de uno", 14400: "duplica sin controlar la cantidad" } },
    { e: "fra", q: "¿Qué fracción del rectángulo está pintada?", fig: barraFr(7, 10), t: "op", ops: [F(7, 10), F(7, 3), F(3, 10), F(10, 7)], txt: ["7/10", "7/3", "3/10", "10/7"], err: ["", "compara pintadas con no pintadas", "toma la parte sin pintar", "invierte numerador y denominador"] },
    { e: "fra", q: "¿Cuál de estas fracciones es la <b>mayor</b>?", t: "op", ops: [F(1, 4), F(1, 9), F(1, 7), F(1, 6)], txt: ["1/4", "1/9", "1/7", "1/6"], err: ["", "cree que a mayor denominador, mayor fracción", "no ordena por el denominador", "no ordena por el denominador"] },
    { e: "fra", q: `¿Cuál es el resultado de ${F(1, 2)} + ${F(1, 8)}?`, t: "op", ops: [F(5, 8), F(2, 10), F(1, 10), F(2, 8)], txt: ["5/8", "2/10", "1/10", "2/8"], err: ["", "suma numeradores y denominadores entre sí", "suma solo los denominadores", "no busca fracciones equivalentes"] },
    { e: "fra", q: "¿Cuál de estos números es el <b>mayor</b>?", t: "op", ops: ["0,8", "0,375", "0,75", "0,45"], err: ["", "cree que con más cifras es mayor", "compara las cifras como números enteros", "no compara por posición"] },
    { e: "geo", q: "Un patio rectangular mide 15 m de largo y 8 m de ancho. ¿Cuántos metros tiene su <b>perímetro</b>?", fig: rectangulo(15, 8), t: "num", pos: "m", v: 46, err: { 120: "calcula el área", 23: "suma solo dos lados" } },
    { e: "geo", q: "¿Qué clase de ángulo es?", fig: angulo(50), t: "op", ops: ["Agudo", "Obtuso", "Recto", "Llano"], err: ["", "confunde agudo y obtuso", "no reconoce el ángulo recto como referencia", "no reconoce el ángulo llano"] },
    { e: "geo", q: "¿Cuántos gramos son 3,4 kg?", t: "op", ops: ["3.400 g", "340 g", "34 g", "34.000 g"], err: ["", "multiplica por 100", "multiplica por 10", "multiplica por 10.000"] },
    { e: "inf", q: "El gráfico muestra las mascotas de un grupo de estudiantes. ¿Cuántos <b>gatos y aves</b> hay en total?", fig: barras("Mascotas", MAS, 14), t: "num", pos: "mascotas", v: 16, err: { 15: "lee mal un valor entre dos marcas", 17: "lee mal un valor entre dos marcas", 14: "lee mal un valor entre dos marcas", 18: "lee mal un valor entre dos marcas" } },
    { e: "inf", q: "En el mismo grupo, ¿cuántas mascotas hay en total?", fig: barras("Mascotas", MAS, 14), t: "num", pos: "mascotas", v: 34, err: { 14: "toma solo el valor más alto", 4: "cuenta las barras", 33: "lee mal un valor entre dos marcas", 35: "lee mal un valor entre dos marcas" } },
    { e: "inf", q: "Estos son los horarios de un colectivo. ¿Cuántos minutos tarda el que sale a las <b>9:35</b>?", fig: horarios([["9:05", "9:45"], ["9:35", "10:25"], ["10:10", "10:55"]]), t: "num", pos: "minutos", v: 50, err: { 90: "resta las horas como si fueran decimales", 40: "lee otra fila de la tabla" } },
  ],
};
