/* tema.js · "Del grano de arena al viento" (3° año, Escuela 718).
   Simuladores: calculadora de fracciones, ¿qué va primero?, máquina de potencias, probador de raíces,
   zoom de potencias de 10, conversor y operador científico, cazador de raíces, calculadora de etiquetas, escape room y detective de errores.
   Las fracciones se muestran SIEMPRE apiladas con <span class="fr">. Utilidades fmt, festejar y FRASES vienen de comun.js. */

/* ---------- utilidades ---------- */
const $ = id => document.getElementById(id);
const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
function simp(n, d) { if (d < 0) { n = -n; d = -d; } const g = mcd(n, d); return [n / g, d / g]; }
// fracción apilada en HTML (a partir de enteros validados)
function frH(n, d) {
  [n, d] = simp(n, d);
  if (d === 1) return (n < 0 ? "−" : "") + fmt(Math.abs(n));
  return (n < 0 ? "−" : "") + `<span class="fr"><span>${fmt(Math.abs(n))}</span><span>${fmt(d)}</span></span>`;
}

/* Raíz en formato de ecuación (MathML): la barra cubre todo el radicando (revisión final 10/12/2026) */
function mlFr(n, d) { [n, d] = simp(n, d); const s = n < 0 ? "<mo>−</mo>" : ""; if (d === 1) return `<mrow>${s}<mn>${fmt(Math.abs(n))}</mn></mrow>`; return `<mrow>${s}<mfrac><mn>${fmt(Math.abs(n))}</mn><mn>${fmt(d)}</mn></mfrac></mrow>`; }
function raizML(radML, i) { const c = (!i || i === 2) ? `<msqrt>${radML}</msqrt>` : `<mroot>${radML}<mn>${i}</mn></mroot>`; return `<math class="mat" display="inline" displaystyle="true">${c}</math>`; }
function entero(id) { const v = Number($(id).value); return Number.isInteger(v) ? v : null; }
const SUP = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
const sup = n => String(n).split("").map(c => SUP[c] || c).join("");
// número con coma decimal (es-AR), sin ruido de punto flotante
const dec = (x, max = 10) => Number(x.toPrecision(12)).toLocaleString("es-AR", { maximumFractionDigits: max }).replace("-", "−");
// lee un número escrito con coma decimal (y puntos de miles opcionales)
function leerDec(txt) {
  let s = String(txt).trim().replace(/\s/g, "");
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  const v = Number(s);
  return s !== "" && Number.isFinite(v) ? v : null;
}
// notación científica: devuelve {a, e} con 1 ≤ |a| < 10
function cient(x) {
  if (x === 0) return { a: 0, e: 0 };
  let e = Math.floor(Math.log10(Math.abs(x)));
  let a = Number((x * Math.pow(10, -e)).toPrecision(10));
  if (Math.abs(a) >= 10) { a = Number((a * 0.1).toPrecision(10)); e++; }
  return { a, e };
}
const sg = n => (n < 0 ? "−" + Math.abs(n) : String(n));
const cientH = (a, e) => `${dec(a)} · 10${sup(e)}`;

/* ---------- 1. Calculadora de fracciones (index) ---------- */
function calcFracciones() {
  const n1 = entero("c-n1"), d1 = entero("c-d1"), n2 = entero("c-n2"), d2 = entero("c-d2"), op = $("c-op").value, out = $("c-res");
  if ([n1, d1, n2, d2].includes(null) || d1 === 0 || d2 === 0) { out.innerHTML = '<p class="error">Escribí números enteros. Los denominadores no pueden ser 0.</p>'; return; }
  if (op === ":" && n2 === 0) { out.innerHTML = '<p class="error">No se puede dividir por 0.</p>'; return; }
  if ([n1, d1, n2, d2].some(v => Math.abs(v) > 9999)) { out.innerHTML = '<p class="error">Usá números entre −9.999 y 9.999.</p>'; return; }
  // los datos se muestran tal como se escribieron (sin simplificar)
  const num = v => fmt(v).replace("-", "−"), par = h => h.startsWith("−") ? `(${h})` : h; // un número negativo que sigue a un signo va entre paréntesis
  const dato = (n, d) => d < 0 ? dato(-n, -d) : d === 1 ? frH(n, 1) : (n < 0 ? "−" : "") + F(num(Math.abs(n)), num(d));
  const A = dato(n1, d1), B = par(dato(n2, d2)), P = [];
  let n, d;
  if (op === "+" || op === "-") {
    const m = Math.abs(d1 * d2) / mcd(d1, d2), s = op === "+" ? 1 : -1;
    const a = n1 * (m / d1), b = n2 * (m / d2);
    n = a + s * b; d = m;
    P.push(`Buscamos un denominador común: ${num(m)}.`);
    P.push(`${A} ${op === "+" ? "+" : "−"} ${B} = ${F(num(a), num(m))} ${op === "+" ? "+" : "−"} ${F(num(b), num(m))} = ${F(num(n), num(m))}`);
  } else if (op === "*") {
    n = n1 * n2; d = d1 * d2;
    P.push(`Multiplicamos numeradores y denominadores: ${A} · ${B} = <span class="fr"><span>${num(n1)} · ${par(num(n2))}</span><span>${num(d1)} · ${par(num(d2))}</span></span>`);
  } else {
    n = n1 * d2; d = d1 * n2;
    P.push(`Dividir es multiplicar por el inverso: ${A} : ${B} = ${A} · ${par(dato(d2, n2))}`);
  }
  const [sn, sd] = simp(n, d);
  P.push(`Simplificamos: resultado = <b>${frH(sn, sd)}</b>${sd !== 1 ? ` ≈ ${dec(sn / sd, 4)}` : ""}`);
  out.innerHTML = `<ol class="pasos">${P.map(p => `<li>${p}</li>`).join("")}</ol>`;
}

/* ---------- 2. ¿Qué va primero? (index) ---------- */
const F = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
const JERARQUIA = [
  { e: `${F(1, 2)} + ${F(3, 4)} · 8`, ops: ["+", "·"], ok: 1, por: "La multiplicación va antes que la suma." },
  { e: `(${F(2, 3)} − ${F(1, 2)}) : ${F(1, 6)}`, ops: ["−", ":"], ok: 0, por: "Primero se resuelve el paréntesis." },
  { e: `5 − ${F(1, 4)} · ${raizML("<mn>16</mn>")}`, ops: ["−", "·", "raíz"], ok: 2, por: "Las raíces y potencias van antes que la multiplicación." },
  { e: "0,5 + 2³ : 4", ops: ["+", "potencia", ":"], ok: 1, por: "La potencia va antes que la división y la suma." },
  { e: `(1 − ${F(2, 5)})² · 10`, ops: ["−", "potencia", "·"], ok: 0, por: "Lo que está dentro del paréntesis va primero; recién después se eleva al cuadrado." },
  { e: `6 : ${F(2, 3)} − 1`, ops: [":", "−"], ok: 0, por: "La división va antes que la resta." },
];
let jIdx = 0, jPts = 0;
function mostrarJerarquia() {
  const j = JERARQUIA[jIdx % JERARQUIA.length];
  $("j-expr").innerHTML = j.e;
  $("j-ops").innerHTML = j.ops.map((o, i) => `<button class="btn sec" data-j="${i}">${o}</button>`).join("");
  $("j-ops").querySelectorAll("button").forEach(b => b.onclick = () => {
    const bien = Number(b.dataset.j) === j.ok;
    if (bien) { jPts++; $("j-pts").textContent = `Aciertos: ${jPts}`; festejar(FRASES[jPts % FRASES.length]); }
    $("j-fb").innerHTML = (bien ? '<span class="ok">✔ ¡Correcto!</span> ' : '<span class="error">✘ No es esa.</span> ') + j.por + ' <button class="btn navy" id="j-sig">Siguiente</button>';
    $("j-sig").onclick = () => { jIdx++; $("j-fb").innerHTML = ""; mostrarJerarquia(); };
  });
}

/* ---------- 3. Máquina de potencias (página 1) ---------- */
function potencia() {
  const n = entero("p-n"), d = entero("p-d"), e = Number($("p-e").value), out = $("p-res"), ex = $("p-exp");
  $("p-ev").textContent = e;
  if (n === null || d === null || d === 0 || Math.abs(n) > 99 || Math.abs(d) > 99) { out.innerHTML = '<span class="error">Usá enteros entre −99 y 99 (el denominador no puede ser 0).</span>'; ex.textContent = ""; return; }
  const [bn, bd] = simp(n, d), base = bd === 1 ? frH(bn, 1) : frH(bn, bd), par = (bn < 0 || bd !== 1) ? `(${base})` : base;
  if (bn === 0 && e <= 0) { out.innerHTML = `${par}${sup(e)} <span class="error">no está definido</span>`; ex.textContent = "La base 0 no admite exponente cero ni negativo."; return; }
  let tn = bn, td = bd, k = e, paso = "";
  if (e < 0) { tn = bd; td = bn; k = -e; const inv = frH(tn, td); paso = ` = (${inv})${sup(k)}`; }
  const rn = Math.pow(tn, k), rd = Math.pow(td, k);
  out.innerHTML = `${par}${sup(e)}${paso} = <b>${frH(rn, rd)}</b>`;
  if (e === 0) ex.textContent = "Todo número distinto de 0 elevado a la 0 da 1.";
  else if (e < 0) ex.textContent = "Exponente negativo: invertimos la base y el exponente pasa a ser positivo.";
  else if (bn < 0) ex.textContent = e % 2 === 0 ? "Base negativa con exponente par: el resultado es positivo." : "Base negativa con exponente impar: el resultado es negativo.";
  else ex.textContent = "Elevamos el numerador y el denominador al mismo exponente.";
}

/* ---------- 4. Probador de raíces (página 1) ---------- */
function raizEntera(x, i) { // raíz exacta de un entero o null
  if (x < 0 && i % 2 === 0) return null;
  const r = Math.round(Math.sign(x) * Math.pow(Math.abs(x), 1 / i));
  return Math.pow(r, i) === x ? r : null;
}
function raiz() {
  const i = Number($("r-i").value), n = entero("r-n"), d = entero("r-d"), out = $("r-res");
  if (n === null || d === null || d <= 0 || Math.abs(n) > 100000 || d > 100000) { out.innerHTML = '<p class="error">Escribí enteros (denominador positivo, hasta 100.000).</p>'; return; }
  const [sn, sd] = simp(n, d), R = raizML(mlFr(sn, sd), i), rad = sn < 0 ? `(${frH(sn, sd)})` : frH(sn, sd);
  if (sn < 0 && i % 2 === 0) { out.innerHTML = `<p class="resultado">${R} <span class="error">no tiene solución en ℝ</span></p><p>Índice par y radicando negativo: ningún número elevado a un exponente par da negativo.</p>`; return; }
  const rn = raizEntera(sn, i), rd = raizEntera(sd, i);
  if (rn !== null && rd !== null) {
    out.innerHTML = `<p class="resultado">${R} = <b>${frH(rn, rd)}</b></p><p class="ok">Control: (${frH(rn, rd)})${sup(i)} = ${rad} ✔</p>`;
  } else {
    const v = Math.sign(sn) * Math.pow(Math.abs(sn / sd), 1 / i);
    out.innerHTML = `<p class="resultado">${R} ≈ ${dec(v, 6)}…</p><p>No es una raíz exacta: el numerador y el denominador (ya simplificados) no son los dos potencias perfectas. ¡Es un número <b>irracional</b>!</p>`;
  }
}

/* ---------- 5. Zoom de potencias de 10 (página 2) ---------- */
const ESCALAS = {
  "-7": ["🦠", "Un virus grande (unas décimas de micrómetro)."], "-6": ["🧫", "Una bacteria: mide alrededor de 1 · 10⁻⁶ m."],
  "-5": ["🩸", "Un glóbulo rojo: unos 7 · 10⁻⁶ m, cerca de 10⁻⁵ m."], "-4": ["⏳", "Un grano de arena fina de la playa: unos 2 · 10⁻⁴ m. Una hoja de papel tiene 10⁻⁴ m de espesor."],
  "-3": ["🐜", "Una hormiga chica o un grano de arena gruesa: alrededor de 1 milímetro."], "-2": ["🐚", "Una almeja de la costa: unos centímetros."],
  "-1": ["🦀", "Un cangrejo de la restinga: unos 10 cm."], "0": ["🧍", "Vos: alrededor de 1 metro y medio."],
  "1": ["🚌", "Un colectivo: unos 12 m."], "2": ["🌬️", "Un aerogenerador: torre y aspas de alrededor de 100 m."],
  "3": ["🏖️", "La costanera de Rada Tilly: unos 3 km de largo. El cerro Chenque, con unos 200 m de altura, queda entre este paso y el anterior."], "4": ["🏙️", "La distancia de Rada Tilly al centro de Comodoro: unos 10 km."],
  "5": ["🗺️", "Un recorrido por la ruta patagónica: cientos de kilómetros."], "6": ["🇦🇷", "El largo de la Argentina continental: unos 3.700 km."],
  "7": ["🌎", "El diámetro de la Tierra: unos 12.700 km, es decir, 1,27 · 10⁷ m."], "8": ["🌕", "La distancia a la Luna: unos 3,8 · 10⁸ m."],
  "9": ["☀️", "El diámetro del Sol: unos 1,4 · 10⁹ m."], "10": ["🪐", "La distancia a Venus en su máximo acercamiento: unos 4 · 10¹⁰ m."],
  "11": ["🌞", "La distancia de la Tierra al Sol: unos 1,5 · 10¹¹ m (150.000.000 km)."],
};
function zoom() {
  const e = Number($("z-e").value), [em, txt] = ESCALAS[String(e)];
  $("z-emoji").textContent = em; $("z-pot").textContent = `10${sup(e)} m`;
  $("z-dec").innerHTML = e < 0 ? `= ${frH(1, Math.pow(10, -e))} m = ${dec(Math.pow(10, e), 12)} m` : `= ${fmt(Math.pow(10, e))} m`;
  $("z-txt").textContent = txt;
  $("z-regla").innerHTML = Array.from({ length: 19 }, (_, i) => i - 7).map(k => `<span class="${k <= e ? "on" : ""}"></span>`).join("");
}

/* ---------- 6. Conversor a notación científica (página 2) ---------- */
function convertir() {
  const x = leerDec($("n-x").value), out = $("n-res");
  if (x === null || x === 0 || Math.abs(x) > 1e15 || Math.abs(x) < 1e-12) { out.innerHTML = '<p class="error">Escribí un número distinto de 0 (con coma decimal), entre 10⁻¹² y 10¹⁵.</p>'; return; }
  const { a, e } = cient(x), lug = Math.abs(e);
  const mov = e > 0 ? `La coma se corre <b>${lug}</b> lugar${lug === 1 ? "" : "es"} hacia la izquierda: el exponente es <b>positivo</b>.`
    : e < 0 ? `La coma se corre <b>${lug}</b> lugar${lug === 1 ? "" : "es"} hacia la derecha: el exponente es <b>negativo</b>.` : "El número ya está entre 1 y 10: el exponente es 0.";
  out.innerHTML = `<ol class="pasos"><li>Buscamos un número entre 1 y 10: <b>${dec(a)}</b>.</li><li>${mov}</li><li>${dec(x, 12)} = <b>${cientH(a, e)}</b></li></ol>`;
}

/* ---------- 7. Operador científico (página 2) ---------- */
function operar() {
  const a = leerDec($("o-a").value), b = leerDec($("o-b").value), m = entero("o-m"), n = entero("o-n"), op = $("o-op").value, out = $("o-res");
  if (a === null || b === null || m === null || n === null || Math.abs(m) > 30 || Math.abs(n) > 30) { out.innerHTML = '<p class="error">Completá los cuatro casilleros (exponentes enteros entre −30 y 30).</p>'; return; }
  if (op === ":" && b === 0) { out.innerHTML = '<p class="error">No se puede dividir por 0.</p>'; return; }
  const r = op === "*" ? Number((a * b).toPrecision(10)) : Number((a / b).toPrecision(10)), k = op === "*" ? m + n : m - n;
  const P = [op === "*" ? `Multiplicamos ${dec(a)} · ${dec(b)} = ${dec(r)} y sumamos los exponentes: ${sg(m)} + (${sg(n)}) = ${sg(k)}.`
    : `Dividimos ${dec(a)} : ${dec(b)} = ${dec(r)} y restamos los exponentes: ${sg(m)} − (${sg(n)}) = ${sg(k)}.`];
  P.push(`Queda ${dec(r)} · 10${sup(k)}.`);
  if (r === 0) { P.push("El resultado es 0."); }
  else {
    const c = cient(r), E = c.e + k;
    if (c.e !== 0) P.push(`Ajustamos para que el primer número quede entre 1 y 10: ${dec(r)} = ${cientH(c.a, c.e)}.`);
    P.push(`Resultado: <b>${cientH(c.a, E)}</b>`);
  }
  out.innerHTML = `<ol class="pasos">${P.map(p => `<li>${p}</li>`).join("")}</ol>`;
}

/* ---------- 8. Cazador de raíces (página 3) ---------- */
let kAbajo = null, kArriba = null;
function reiniciarCaza() { kAbajo = null; kArriba = null; $("k-hist").innerHTML = ""; $("k-int").textContent = "-"; $("k-fb").textContent = ""; }
function cazar() {
  const obj = Number((document.querySelector('input[name="kobj"]:checked') || { value: 2 }).value), x = leerDec($("k-x").value), fb = $("k-fb");
  if (x === null || x <= 0 || x > 100) { fb.innerHTML = '<span class="error">Escribí un número positivo (con coma decimal).</span>'; return; }
  const c = Number((x * x).toPrecision(12));
  // ninguna de estas raíces es exacta: con muchos decimales la calculadora redondea, pero nunca se llega
  if (c === obj) { fb.innerHTML = `${dec(x, 12)}² da casi ${obj}: la calculadora ya no puede mostrar la diferencia. ¡Pero no es exacto! La raíz es <b>irracional</b>: sus decimales no terminan nunca.`; return; }
  let msg;
  if (c < obj) { msg = `${dec(x)}² = ${dec(c)} → <span class="error">te quedaste corto</span> (menor que ${obj})`; if (kAbajo === null || x > kAbajo) kAbajo = x; }
  else { msg = `${dec(x)}² = ${dec(c)} → <span class="error">te pasaste</span> (mayor que ${obj})`; if (kArriba === null || x < kArriba) kArriba = x; }
  fb.innerHTML = msg;
  $("k-hist").insertAdjacentHTML("beforeend", `<li>${msg}</li>`);
  if (kAbajo !== null && kArriba !== null) {
    $("k-int").innerHTML = `${dec(kAbajo)} &lt; ${raizML(`<mn>${obj}</mn>`)} &lt; ${dec(kArriba)}`;
    if (Number((kArriba - kAbajo).toPrecision(6)) <= 0.0001) festejar("¡Cazador experto! 🎯");
  }
}

/* ---------- 9. Calculadora de etiquetas (página 3) ---------- */
function etiqueta() {
  const p = Number($("e-p").value), q = Number($("e-q").value), t = $("e-t").value, out = $("e-res");
  if (!Number.isFinite(p) || p <= 0 || !Number.isFinite(q) || q < 0 || (t === "d" && q > 100) || q > 1000) { out.innerHTML = '<p class="error">Revisá los datos: precio positivo y porcentaje válido (un descuento no puede superar el 100 %).</p>'; return; }
  const f = Number((t === "a" ? 1 + q * 0.01 : 1 - q * 0.01).toPrecision(10)), fin = Number((p * f).toPrecision(12)), dif = Number((fin - p).toPrecision(12));
  out.innerHTML = `<ol class="pasos"><li>${t === "a" ? "Aumento" : "Descuento"} del ${dec(q)} %: queda el ${dec(t === "a" ? 100 + q : 100 - q)} % del precio.</li>
    <li>Factor: <b>${dec(f)}</b></li><li>$${dec(p, 2)} · ${dec(f)} = <b>$${dec(fin, 2)}</b> (${dif >= 0 ? "aumenta" : "baja"} $${dec(Math.abs(dif), 2)})</li></ol>
    <button class="btn sec" id="e-usar">Usar $${dec(fin, 2)} como nuevo precio</button>`;
  $("e-usar").onclick = () => { $("e-p").value = Number(fin.toFixed(2)); out.innerHTML = '<p>Listo: ahora elegí otra variación y calculá de nuevo.</p>'; };
}

/* ---------- 10. Escape room (página 4) ---------- */
const X = { 1: -2, 2: 3, 4: 40000 };
const PISTAS = {
  1: () => `(−${F(1, 2)})⁻³ = (−2)³ = −8. Después multiplicá por (${F(1, 2)})².`,
  2: () => "Multiplicá 2,5 · 4 y sumá los exponentes −3 + 5. Ojo: 10 · 10² no está en notación científica.",
  3: () => `Calculá cada uno: ${raizML("<mfrac><mn>25</mn><mn>4</mn></mfrac>")} da un número exacto; 0,1212… es periódico; ${F(314, 100)} es una fracción.`,
  4: () => "Multiplicá 40.000 por 1,25 y el resultado por 0,8.",
};
let xAbiertos = new Set(), xSeg = 0, xTimer = null;
const MAREA = 900; // segundos (15 minutos)
function xTick() {
  xSeg++;
  $("x-tiempo").textContent = `Tiempo: ${Math.floor(xSeg / 60)}:${String(xSeg % 60).padStart(2, "0")}`;
  $("x-marea").style.width = Math.min(100, xSeg * 100 / MAREA) + "%";
  if (xSeg === MAREA) $("x-fin").innerHTML = '<div class="clave coral">🌊 ¡La marea llenó la sala! Seguí intentando: cada candado que abras cuenta.</div>';
}
function xIniciar() { if (!xTimer) xTimer = setInterval(xTick, 1000); }
function xAbrir(k) {
  const c = $("x-c" + k); xAbiertos.add(k);
  c.classList.add("abierto"); c.querySelector(".estado").textContent = "🔓";
  c.querySelector(".fb").innerHTML = '<span class="ok">✔ ¡Candado abierto!</span>';
  c.querySelectorAll("input,button").forEach(b => b.disabled = true);
  $("x-cont").textContent = `Candados abiertos: ${xAbiertos.size} de 4`;
  if (xAbiertos.size === 4) {
    clearInterval(xTimer); xTimer = null;
    const t = `${Math.floor(xSeg / 60)}:${String(xSeg % 60).padStart(2, "0")}`;
    $("x-fin").innerHTML = `<div class="clave teal salida">🚪 ¡Saliste de la sala de máquinas en ${t}! ${xSeg <= MAREA ? "Le ganaste a la marea. 🌊" : "La marea te mojó los pies, pero lo lograste. 💪"}<br><span style="font-size:1rem;font-weight:600">Curiosidad del candado 4: un aumento del 25 % y un descuento del 20 % se compensan, porque 1,25 · 0,8 = 1.</span></div>`;
    festejar("¡Escapaste! 🗝️");
  } else festejar(FRASES[xAbiertos.size % FRASES.length]);
}
function xArmar() {
  xAbiertos = new Set(); xSeg = 0; clearInterval(xTimer); xTimer = null;
  $("x-tiempo").textContent = "Tiempo: 0:00"; $("x-marea").style.width = "0"; $("x-cont").textContent = "Candados abiertos: 0 de 4"; $("x-fin").innerHTML = "";
  [1, 2, 3, 4].forEach(k => { const c = $("x-c" + k); c.classList.remove("abierto"); c.querySelector(".estado").textContent = "🔒"; c.querySelector(".fb").innerHTML = ""; c.querySelectorAll("input,button").forEach(b => { b.disabled = false; if (b.tagName === "INPUT") b.value = ""; }); });
  const ops = mezclar([
    { h: raizML("<mfrac><mn>25</mn><mn>4</mn></mfrac>"), ok: false }, { h: "0,1212…", ok: false }, { h: raizML("<mn>12</mn>"), ok: true }, { h: F(314, 100), ok: false },
  ]);
  $("x-opc3").innerHTML = ops.map(o => `<button class="btn sec" data-ok="${o.ok}">${o.h}</button>`).join("");
  $("x-opc3").querySelectorAll("button").forEach(b => b.onclick = () => {
    xIniciar();
    if (b.dataset.ok === "true") xAbrir(3);
    else $("x-c3").querySelector(".fb").innerHTML = '<span class="error">✘ Ese es racional. Probá con otro.</span>';
  });
}
function iniciarEscape() {
  xArmar();
  $("x-start").onclick = xIniciar;
  $("x-reset").onclick = xArmar;
  document.querySelectorAll("[data-x]").forEach(b => b.onclick = () => {
    xIniciar();
    const k = Number(b.dataset.x), v = Number($("x-r" + k).value), fb = $("x-c" + k).querySelector(".fb");
    if ($("x-r" + k).value === "" || !Number.isFinite(v)) { fb.innerHTML = '<span class="error">Escribí un número.</span>'; return; }
    if (v === X[k]) xAbrir(k); else fb.innerHTML = '<span class="error">✘ El candado no se abre. Revisá el cálculo o pedí una pista.</span>';
  });
  document.querySelectorAll("[data-pista]").forEach(b => b.onclick = () => { $("x-c" + b.dataset.pista).querySelector(".fb").innerHTML = "💡 " + PISTAS[b.dataset.pista](); });
}

/* ---------- 11. Detective de errores (autoevaluación · revisión v3, 26/12/2026) ----------
   Cada caso es una resolución con pasos: hay que tocar el PRIMER paso incorrecto, o "Está todo bien". mal = índice del paso (o -1). */
const DET = [
  { t: "Cálculo combinado", e: `(1 − ${F(1, 3)}) : ${F(2, 9)} + ${F(1, 2)}`, p: [`${F(2, 3)} : ${F(2, 9)} + ${F(1, 2)}`, `${F(2, 3)} · ${F(9, 2)} + ${F(1, 2)}`, `3 + ${F(1, 2)}`, `${F(4, 2)}`], mal: 3,
    por: `Se sumó el entero con el numerador. Lo correcto: 3 + ${F(1, 2)} = ${F(6, 2)} + ${F(1, 2)} = ${F(7, 2)}.` },
  { t: "Exponente negativo", e: `(${F(2, 3)})⁻²`, p: [`−(${F(2, 3)})²`, `−${F(4, 9)}`], mal: 0,
    por: `El exponente negativo invierte la base, no cambia el signo del resultado. Lo correcto: (${F(3, 2)})² = ${F(9, 4)}.` },
  { t: "Raíz de una suma", e: raizML(`<mfrac><mn>9</mn><mn>25</mn></mfrac><mo>+</mo><mfrac><mn>16</mn><mn>25</mn></mfrac>`), p: [`${raizML("<mfrac><mn>9</mn><mn>25</mn></mfrac>")} + ${raizML("<mfrac><mn>16</mn><mn>25</mn></mfrac>")}`, `${F(3, 5)} + ${F(4, 5)}`, `${F(7, 5)}`], mal: 0,
    por: `La raíz no es distributiva respecto de la suma: primero se suma adentro. Lo correcto: ${raizML("<mfrac><mn>25</mn><mn>25</mn></mfrac>")} = ${raizML("<mn>1</mn>")} = 1.` },
  { t: "Dos aumentos seguidos", e: "Un precio de $20.000 aumenta un 10 % y después otro 10 %. Precio final:", texto: true, p: ["Factor de cada aumento: 1 + 0,1 = 1,1", "Factor de los dos aumentos: 1,1 · 1,1 = 1,21", "$20.000 · 1,21 = $24.200"], mal: -1,
    por: "Está bien resuelto. Dos aumentos del 10 % no son un aumento del 20 %, sino del 21 %." },
  { t: "Notación científica", e: "(6 · 10⁵) · (5 · 10⁻²)", p: ["(6 · 5) · (10⁵ · 10⁻²)", "30 · 10³", "3 · 10²"], mal: 2,
    por: "Al pasar de 30 a 3 · 10 el exponente sube, no baja. Lo correcto: 30 · 10³ = 3 · 10 · 10³ = 3 · 10⁴." },
  { t: "Propiedades de la potenciación", e: `[(${F(1, 2)})³]² · ${F(1, 2)}`, p: [`(${F(1, 2)})⁶ · ${F(1, 2)}`, `(${F(1, 2)})⁶`, `${F(1, 64)}`], mal: 1,
    por: `El factor ${F(1, 2)} tiene exponente 1 y también se suma. Lo correcto: (${F(1, 2)})⁶⁺¹ = (${F(1, 2)})⁷ = ${F(1, 128)}.` },
];
let dIdx = 0, dPts = 0;
function mostrarCaso() {
  const c = DET[dIdx];
  $("d-num").textContent = `Caso ${dIdx + 1} de ${DET.length} · ${c.t}`;
  $("d-enun").innerHTML = c.e; $("d-fb").innerHTML = "";
  $("d-pasos").innerHTML = c.p.map((p, i) => `<button type="button" class="det-paso" data-d="${i}"><span class="det-n">Paso ${i + 1}</span><span>${c.texto ? "" : "= "}${p}</span></button>`).join("") + '<button type="button" class="det-paso det-bien" data-d="-1">👍 Está todo bien</button>';
  const bs = [...$("d-pasos").querySelectorAll("button")];
  bs.forEach(b => b.onclick = () => {
    const bien = Number(b.dataset.d) === c.mal;
    bs.forEach(x => { x.disabled = true; if (Number(x.dataset.d) === c.mal) x.classList.add("si"); });
    if (bien) { dPts++; festejar(FRASES[dPts % FRASES.length]); } else b.classList.add("no");
    $("d-pts").textContent = `Casos resueltos: ${dPts}`;
    const res = c.mal < 0 ? "No había error." : `El primer error está en el paso ${c.mal + 1}.`;
    $("d-fb").innerHTML = `<div class="clave ${bien ? "teal" : ""}"><strong>${bien ? "🔎 ¡Bien visto!" : "🤔 Mirá de nuevo."}</strong> ${res} ${c.por}</div><button type="button" class="btn navy" id="d-sig">${dIdx + 1 < DET.length ? "Siguiente caso" : "Ver resultado"}</button>`;
    $("d-sig").onclick = () => { if (++dIdx < DET.length) mostrarCaso(); else finCasos(); };
  });
}
function finCasos() {
  $("d-num").textContent = "Investigación terminada"; $("d-enun").innerHTML = ""; $("d-pasos").innerHTML = "";
  $("d-fb").innerHTML = `<div class="clave teal"><strong>🕵️ Resolviste ${dPts} de ${DET.length} casos.</strong> ${dPts === DET.length ? "¡Ningún error se te escapa!" : "Volvé a leer las explicaciones y probá otra vez: encontrar errores ajenos ayuda a evitar los propios."}</div><button type="button" class="btn" id="d-otra">🔄 Investigar de nuevo</button>`;
  $("d-otra").onclick = () => { dIdx = 0; dPts = 0; $("d-pts").textContent = "Casos resueltos: 0"; mostrarCaso(); };
}

/* ---------- arranque según la página ---------- */
function iniciarTema() {
  if ($("c-calc")) { $("c-calc").onclick = calcFracciones; calcFracciones(); mostrarJerarquia(); }
  if ($("p-e")) { ["p-e", "p-n", "p-d"].forEach(id => $(id).addEventListener("input", potencia)); potencia(); $("r-calc").onclick = raiz; raiz(); }
  if ($("z-e")) { $("z-e").addEventListener("input", zoom); zoom(); $("n-conv").onclick = convertir; convertir(); $("o-calc").onclick = operar; operar(); }
  if ($("k-prob")) { $("k-prob").onclick = cazar; $("k-reini").onclick = reiniciarCaza; document.querySelectorAll('input[name="kobj"]').forEach(r => r.onchange = reiniciarCaza); $("e-calc").onclick = etiqueta; etiqueta(); }
  if ($("x-c1")) iniciarEscape();
  if ($("d-pasos")) mostrarCaso();
}
