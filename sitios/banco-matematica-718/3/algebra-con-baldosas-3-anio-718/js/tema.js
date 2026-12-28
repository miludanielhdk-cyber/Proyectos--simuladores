/* tema.js · Álgebra con baldosas (secuencia 03 · 3° año 718).
   Utilidades de comun.js: fmt, leer, al, mezclar, festejar, FRASES. */

/* ---------- utilidades de escritura ---------- */
const MENOS = "−";
const SUP = { 2: "²", 3: "³", 4: "⁴", 5: "⁵" };
const sup = e => (e <= 1 ? "" : (SUP[e] || "^" + e));
const num = n => (n < 0 ? MENOS + miles(-n) : miles(n));                 // −3 con signo tipográfico
const miles = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");      // 1500 → 1 500
const par = n => (n < 0 ? `(${num(n)})` : num(n));                        // negativos entre paréntesis
const fracHTML = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;

/* polinomio a partir de coeficientes c[e] (índice = exponente). completo = muestra los 0 */
function poli(c, completo = false) {
  let s = "", grado = -1;
  for (let e = c.length - 1; e >= 0; e--) if (c[e] !== 0) { grado = e; break; }
  if (grado < 0) return "0";
  for (let e = grado; e >= 0; e--) {
    const k = c[e] || 0;
    if (k === 0 && !completo) continue;
    const abs = Math.abs(k);
    const coef = (abs === 1 && e > 0) ? "" : miles(abs);
    const t = coef + (e > 0 ? "x" + sup(e) : "");
    if (s === "") s = (k < 0 ? MENOS : "") + t;
    else s += (k < 0 ? ` ${MENOS} ` : " + ") + t;
  }
  return s;
}
function leerZ(id, min, max) {   // entero (puede ser negativo) dentro de un rango
  const v = Number(document.getElementById(id).value);
  return Number.isInteger(v) && v >= min && v <= max ? v : null;
}
const $ = id => document.getElementById(id);

/* ---------- 1. calculadora de valor numérico (Inicio) ---------- */
const EXPS = [
  { f: x => x * x + 3 * x, s: p => `${p}² + 3 · ${p}`, pos: "x es el ancho del cantero en metros" },
  { f: x => 4 * x + 6, s: p => `4 · ${p} + 6`, pos: "x es el ancho del cantero en metros" },
  { f: x => 3 * x * x - 5 * x + 1, s: p => `3 · ${p}² ${MENOS} 5 · ${p} + 1` },
  { f: x => -(x ** 3) + 2 * x, s: p => `${MENOS}${p}³ + 2 · ${p}` },
  { f: x => (x + 5) ** 2, s: (p, x) => `(${num(x)} + 5)²` },
  { f: x => 900 * x + 1500, s: p => `900 · ${p} + 1 500`, pos: "x son kilómetros recorridos" },
];
function iniciarVN() {
  if (!$("vn-exp")) return;
  const dibujar = () => {
    const e = EXPS[+$("vn-exp").value], x = +$("vn-x").value;
    $("vn-xv").textContent = num(x);
    let txt = `Reemplazamos: ${e.s(par(x), x)} = <b>${num(e.f(x))}</b>`;
    if (e.pos && x <= 0) txt += `<br><span class="error">⚠️ Ojo: en este problema ${e.pos}; un valor ${x === 0 ? "igual a 0" : "negativo"} no tiene sentido, aunque la cuenta se pueda hacer.</span>`;
    $("vn-res").innerHTML = txt;
    const xs = [-3, -2, -1, 0, 1, 2, 3];
    $("vn-tabla").innerHTML = `<tr><th>x</th>${xs.map(v => `<td class="${v === x ? "sel" : ""}">${num(v)}</td>`).join("")}</tr>` +
      `<tr><th>valor</th>${xs.map(v => `<td class="${v === x ? "sel" : ""}">${num(e.f(v))}</td>`).join("")}</tr>`;
  };
  $("vn-exp").addEventListener("change", dibujar);
  $("vn-x").addEventListener("input", dibujar);
  dibujar();
}

/* ---------- 2. traductor coloquial → simbólico (Inicio) ---------- */
const FRASES_TR = [
  { f: "El doble de un número, aumentado en 7.", ops: ["2x + 7", "2 · (x + 7)", "x² + 7", "7x + 2"] },
  { f: "El doble de la suma entre un número y 7.", ops: ["2 · (x + 7)", "2x + 7", "(x + 7)²", "x + 2 · 7"] },
  { f: "El cuadrado de un número, disminuido en 4.", ops: [`x² ${MENOS} 4`, `(x ${MENOS} 4)²`, `2x ${MENOS} 4`, `4 ${MENOS} x²`] },
  { f: "El cuadrado de la diferencia entre un número y 4.", ops: [`(x ${MENOS} 4)²`, `x² ${MENOS} 4`, `x² ${MENOS} 4²`, `2 · (x ${MENOS} 4)`] },
  { f: "El triple del cubo de un número.", ops: ["3x³", "(3x)³", "x³ + 3", "3x"] },
  { f: "La mitad del siguiente de un número.", ops: [fracHTML("x + 1", "2"), fracHTML("x", "2") + " + 1", "2 · (x + 1)", fracHTML("x " + MENOS + " 1", "2")] },
  { f: "La suma de dos números consecutivos.", ops: ["x + (x + 1)", "x + x", "x · (x + 1)", "x + 2"] },
  { f: "El producto de un número por su anterior.", ops: [`x · (x ${MENOS} 1)`, "x · (x + 1)", `x ${MENOS} 1`, `x² ${MENOS} x ${MENOS} 1`] },
];
function iniciarTraductor() {
  if (!$("tr-frase")) return;
  let orden = mezclar(FRASES_TR.map((_, i) => i)), pos = 0, aciertos = 0, respondida = false;
  const mostrar = () => {
    if (pos >= orden.length) {
      $("tr-frase").textContent = `¡Terminaste! Acertaste ${aciertos} de ${orden.length}.`;
      $("tr-ops").innerHTML = ""; $("tr-fb").textContent = "";
      $("tr-sig").textContent = "🔄 Empezar de nuevo";
      if (aciertos >= 6) festejar(FRASES[al(0, FRASES.length - 1)]);
      return;
    }
    const F = FRASES_TR[orden[pos]]; respondida = false;
    $("tr-frase").textContent = `${pos + 1}. ${F.f}`;
    $("tr-fb").textContent = "";
    $("tr-ops").innerHTML = mezclar(F.ops.map((o, k) => ({ o, ok: k === 0 })))
      .map(x => `<button type="button" data-ok="${x.ok}">${x.o}</button>`).join("");
    $("tr-ops").querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
      if (respondida) return; respondida = true;
      if (b.dataset.ok === "true") { b.classList.add("bien"); aciertos++; $("tr-fb").innerHTML = '<span class="ok">¡Correcto! ✔</span>'; }
      else { b.classList.add("mal"); $("tr-ops").querySelector('[data-ok="true"]').classList.add("bien"); $("tr-fb").innerHTML = '<span class="error">No es esa. Fijate en el orden: ¿qué se hace primero?</span>'; }
      $("tr-pts").textContent = `Aciertos: ${aciertos}`;
    }));
  };
  $("tr-sig").addEventListener("click", () => {
    if (pos >= orden.length) { orden = mezclar(orden); pos = 0; aciertos = 0; $("tr-pts").textContent = "Aciertos: 0"; $("tr-sig").textContent = "Siguiente frase ➜"; }
    else pos++;
    mostrar();
  });
  mostrar();
}

/* ---------- 3. armá tu polinomio (página 1) ---------- */
function iniciarArmar() {
  if (!$("ap-calc")) return;
  const calc = () => {
    const c = [0, 1, 2, 3, 4].map(e => leerZ("ap-" + e, -20, 20));
    const xv = leerZ("ap-x", -10, 10);
    if (c.includes(null) || xv === null) { $("ap-res").innerHTML = '<p class="error">Usá números enteros: coeficientes entre −20 y 20, y x entre −10 y 10.</p>'; return; }
    let g = -1; for (let e = 4; e >= 0; e--) if (c[e] !== 0) { g = e; break; }
    if (g < 0) { $("ap-res").innerHTML = '<p>Es el <b>polinomio nulo</b> (todos los coeficientes son 0): no tiene grado.</p>'; return; }
    const val = c.reduce((s, k, e) => s + k * xv ** e, 0);
    const reemplazo = [];
    for (let e = g; e >= 0; e--) if (c[e] !== 0) reemplazo.push(e === 0 ? par(c[e]) : `${par(c[e])} · ${par(xv)}${sup(e)}`);
    $("ap-res").innerHTML =
      `<p>Ordenado: <span class="pol">P(x) = ${poli(c)}</span></p>` +
      `<p>Ordenado y completo: <span class="pol">P(x) = ${poli(c, true)}</span></p>` +
      `<div class="ficha"><div>Grado<b>${g}</b></div><div>Coeficiente principal<b>${num(c[g])}</b></div><div>Término independiente<b>${num(c[0])}</b></div></div>` +
      `<p>Valor numérico: P(${num(xv)}) = ${reemplazo.join(" + ")} = <b>${num(val)}</b></p>`;
  };
  $("ap-calc").addEventListener("click", calc);
  calc();
}

/* ---------- 4. sumadora de baldosas (página 1) ---------- */
function baldosas(c) {
  const t = (cls, n) => Array.from({ length: Math.min(Math.abs(n), 20) }, () => `<span class="${cls}${n < 0 ? " neg" : ""}"></span>`).join("");
  return `<div class="tiles">${t("t2", c[2])}${t("t1", c[1])}${t("t0", c[0])}</div>`;
}
function iniciarSumadora() {
  if (!$("sp-calc")) return;
  const calc = () => {
    const P = [0, 1, 2].map(e => leerZ("sp-a" + e, -9, 9)), Q = [0, 1, 2].map(e => leerZ("sp-b" + e, -9, 9));
    if (P.includes(null) || Q.includes(null)) { $("sp-res").innerHTML = '<p class="error">Usá números enteros entre −9 y 9.</p>'; return; }
    const resta = $("sp-op").value === "-";
    const Qop = resta ? Q.map(k => -k) : Q;
    const R = P.map((k, e) => k + Qop[e]);
    let h = `<p>P(x) = <b>${poli(P)}</b></p>${baldosas(P)}<p>Q(x) = <b>${poli(Q)}</b></p>${baldosas(Q)}`;
    if (resta) h += `<div class="clave">Restar Q(x) es sumar su <b>opuesto</b>: cambian los signos de <b>todos</b> sus términos.<br>${MENOS}Q(x) = <b>${poli(Qop)}</b></div>`;
    h += `<p>Juntamos los términos semejantes (las baldosas del mismo tipo; una positiva y una negativa se anulan):</p>`;
    h += `<p class="pol">${resta ? `P(x) ${MENOS} Q(x)` : "P(x) + Q(x)"} = ${poli(R)}</p>${baldosas(R)}`;
    $("sp-res").innerHTML = h;
  };
  $("sp-calc").addEventListener("click", calc);
  calc();
}

/* ---------- 5. taller de baldosas (página 2) · NOVEDAD ---------- */
const TB = { a: 2, b: 3, x: 5 };
const LADO = 380, MAXU = 15; // lado útil del dibujo y unidades máximas (x ≤ 9, a ≤ 6)
function factor(k) { return k === 0 ? "x" : `(x + ${k})`; }
function trinomio(a, b) { return poli([a * b, a + b, 1]); }
function iniciarTaller() {
  if (!$("tb-svg")) return;
  const svg = $("tb-svg"), NS = "http://www.w3.org/2000/svg";
  const rect = (x, y, w, h, fill, txt, tc = "#fff", fs = 16) => {
    let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="#fff" stroke-width="2" rx="3"/>`;
    if (txt) s += `<text x="${x + w / 2}" y="${y + h / 2 + fs * 0.35}" fill="${tc}" font-size="${fs}" font-weight="800" text-anchor="middle">${txt}</text>`;
    return s;
  };
  const dibujar = () => {
    const modo = $("tb-modo").value;
    TB.a = +$("tb-a").value; TB.x = +$("tb-x").value;
    if (modo === "c") { TB.b = TB.a; $("tb-b").value = TB.a; $("tb-bfila").style.display = "none"; }
    else { TB.b = +$("tb-b").value; $("tb-bfila").style.display = ""; }
    $("tb-av").textContent = TB.a; $("tb-bv").textContent = TB.b; $("tb-xv").textContent = TB.x;
    const { a, b, x } = TB, u = Math.floor(LADO / MAXU), X = x * u, o = 44;
    let s = "";
    s += rect(o, o, X, X, "#1E3A5F", "x²", "#fff", 26);
    for (let i = 0; i < b; i++) s += rect(o + X + i * u, o, u, X, "#0E7C7B", "x", "#fff", 13);
    for (let j = 0; j < a; j++) s += rect(o, o + X + j * u, X, u, "#0E7C7B", "x", "#fff", 13);
    for (let i = 0; i < b; i++) for (let j = 0; j < a; j++) s += rect(o + X + i * u, o + X + j * u, u, u, "#F59E0B", "", "#1E3A5F");
    const W = X + b * u, H = X + a * u;
    s += `<text x="${o + W / 2}" y="${o - 14}" font-size="20" font-weight="800" fill="#1E3A5F" text-anchor="middle">${b ? "x + " + b : "x"}</text>`;
    s += `<text x="${o - 14}" y="${o + H / 2}" font-size="20" font-weight="800" fill="#1E3A5F" text-anchor="middle" transform="rotate(-90 ${o - 14} ${o + H / 2})">${a ? "x + " + a : "x"}</text>`;
    svg.innerHTML = s;
    svg.setAttribute("viewBox", `0 0 ${o + W + 16} ${o + H + 16}`); // el dibujo ocupa todo el recuadro
    svg.setAttribute("aria-label", `Rectángulo de ${factor(a)} por ${factor(b)} armado con 1 baldosa grande, ${a + b} rectangulares y ${a * b} chicas`);
    $("tb-prod").textContent = modo === "c" ? `Área = ${factor(a)}²` : `Área = ${factor(a)} · ${factor(b)}`;
    $("tb-res").innerHTML = "";
  };
  ["tb-a", "tb-b", "tb-x"].forEach(id => $(id).addEventListener("input", dibujar));
  $("tb-modo").addEventListener("change", dibujar);
  $("tb-ver").addEventListener("click", () => {
    const n2 = leerZ("tb-n2", 0, 99), n1 = leerZ("tb-n1", 0, 99), n0 = leerZ("tb-n0", 0, 99);
    if ([n2, n1, n0].includes(null)) { $("tb-res").innerHTML = '<p class="error">Escribí las tres cantidades con números enteros (0 o más).</p>'; return; }
    const { a, b } = TB, ok = n2 === 1 && n1 === a + b && n0 === a * b;
    if (ok) { $("tb-res").innerHTML = `<p class="ok">¡Exacto! ✔ ${$("tb-prod").textContent.replace("Área = ", "")} = ${trinomio(a, b)}</p>`; festejar(FRASES[al(0, FRASES.length - 1)]); }
    else {
      const pistas = [];
      if (n2 !== 1) pistas.push("Baldosas grandes: hay una sola x · x.");
      if (n1 !== a + b) pistas.push("Rectangulares: contá las de la derecha y las de abajo.");
      if (n0 !== a * b) pistas.push("Chicas: forman un rectángulo de a por b.");
      $("tb-res").innerHTML = `<p class="error">Todavía no. ${pistas.join(" ")}</p>`;
    }
  });
  $("tb-mostrar").addEventListener("click", () => {
    const { a, b, x } = TB, izq = (x + a) * (x + b), der = x * x + (a + b) * x + a * b;
    const prod = $("tb-modo").value === "c" ? `${factor(a)}²` : `${factor(a)} · ${factor(b)}`;
    $("tb-res").innerHTML = `<p class="pol">${prod} = ${trinomio(a, b)}</p>` +
      `<p>Prueba con el largo elegido, x = ${x}: ${prod.replaceAll("x", x)} = <b>${izq}</b> y ${trinomio(a, b).replace("x²", x + "²").replace(/(\d*)x/, (m, k) => (k ? k + " · " : "") + x)} = <b>${der}</b>. ${izq === der ? "✔ ¡Dan lo mismo!" : ""}</p>`;
  });
  dibujar();

  /* reto al revés: dado x² + sx + p, armar el rectángulo */
  let obj = null;
  const nuevo = () => {
    let a = al(1, 6), b = al(1, 6); obj = { s: a + b, p: a * b };
    $("rr-obj").textContent = trinomio(a, b); $("rr-fb").textContent = "";
  };
  $("rr-nuevo").addEventListener("click", nuevo);
  $("rr-ver").addEventListener("click", () => {
    const { a, b } = TB;
    if (a + b === obj.s && a * b === obj.p) { $("rr-fb").innerHTML = `<span class="ok">¡Lo armaste! ✔ ${trinomio(a, b)} = ${factor(a)} · ${factor(b)}</span>`; festejar("¡Rectángulo perfecto! 🧱"); }
    else $("rr-fb").innerHTML = `<span class="error">Todavía no: tu rectángulo tiene ${a + b} rectangulares y ${a * b} chicas. Buscá dos números que sumen ${obj.s} y multiplicados den ${obj.p}.</span>`;
  });
  nuevo();
}

/* ---------- 6. desarrollador de productos notables (página 3) ---------- */
function iniciarDesarrollador() {
  if (!$("pn-calc")) return;
  const calc = () => {
    const m = leerZ("pn-m", 1, 5), n = leerZ("pn-n", 1, 9), t = $("pn-tipo").value;
    if (m === null || n === null) { $("pn-pasos").innerHTML = '<li class="error">Elegí m entre 1 y 5 y n entre 1 y 9 (enteros).</li>'; return; }
    const mx = m === 1 ? "x" : `${m}x`, A = m === 1 ? "x" : `(${m}x)`;
    const P = [];
    let vista = "";
    if (t === "c+" || t === "c-") {
      const sg = t === "c+" ? "+" : MENOS, k = t === "c+" ? 1 : -1;
      vista = `(${mx} ${sg} ${n})²`;
      P.push(`Cuadrado del primero ${sg === "+" ? "más" : "menos"} el doble del primero por el segundo, más el cuadrado del segundo:`);
      P.push(`${vista} = ${A}² ${sg} 2 · ${mx} · ${n} + ${n}²`);
      P.push(`= <b>${poli([n * n, k * 2 * m * n, m * m])}</b>`);
    } else if (t === "k+" || t === "k-") {
      const sg = t === "k+" ? "+" : MENOS, k = t === "k+" ? 1 : -1;
      vista = `(${mx} ${sg} ${n})³`;
      P.push(`Usamos (a ${sg} b)³ = a³ ${sg} 3a²b + 3ab² ${sg} b³ con a = ${mx} y b = ${n}:`);
      P.push(`${vista} = ${A}³ ${sg} 3 · ${A}² · ${n} + 3 · ${mx} · ${n}² ${sg} ${n}³`);
      P.push(`= <b>${poli([k * n ** 3, 3 * m * n * n, k * 3 * m * m * n, m ** 3])}</b>`);
    } else {
      vista = `(${mx} + ${n}) · (${mx} ${MENOS} ${n})`;
      P.push(`Aplicamos la distributiva: ${vista} = ${A}² ${MENOS} ${mx} · ${n} + ${n} · ${mx} ${MENOS} ${n}²`);
      P.push("Los términos del medio se cancelan: queda el cuadrado del primero menos el cuadrado del segundo.");
      P.push(`${vista} = <b>${poli([-n * n, 0, m * m])}</b>`);
    }
    $("pn-vista").textContent = vista;
    $("pn-pasos").innerHTML = P.map(p => `<li>${p}</li>`).join("");
  };
  $("pn-calc").addEventListener("click", calc);
  $("pn-tipo").addEventListener("change", calc);
  calc();
}

/* ---------- 7. detective de errores (página 3) · NOVEDAD ---------- */
const CASOS = [
  [ // nivel 1
    { t: "Valor numérico de x² − 3x para x = −2", l: ["x² − 3x, con x = −2", "= −2² − 3 · (−2)", "= −4 + 6", "= 2"], e: 1,
      x: "Falta el paréntesis: hay que elevar (−2)², que da 4. Correcto: (−2)² − 3 · (−2) = 4 + 6 = 10." },
    { t: "Reducir 4x² + 3x − x² + 2x", l: ["4x² + 3x − x² + 2x", "= 4x² − x² + 3x + 2x", "= 3x⁴ + 5x"], e: 2,
      x: "Al sumar términos semejantes el exponente NO cambia: 4x² − x² = 3x². Correcto: 3x² + 5x." },
    { t: "Reducir 2x + 3 + 4x", l: ["2x + 3 + 4x", "= 2x + 4x + 3", "= 6x + 3", "= 9x"], e: 3,
      x: "6x y 3 no son semejantes: no se pueden juntar. El resultado es 6x + 3." },
  ],
  [ // nivel 2
    { t: "Restar (4x² + x − 3) − (x² − 2x + 1)", l: ["(4x² + x − 3) − (x² − 2x + 1)", "= 4x² + x − 3 − x² − 2x + 1", "= 3x² − x − 2"], e: 1,
      x: "Al restar cambian TODOS los signos: −(x² − 2x + 1) = −x² + 2x − 1. Correcto: 3x² + 3x − 4." },
    { t: "Multiplicar 2x · (3x − 4)", l: ["2x · (3x − 4)", "= 6x − 8x", "= −2x"], e: 1,
      x: "x · x = x², entonces 2x · 3x = 6x². Correcto: 6x² − 8x (y no se pueden juntar)." },
    { t: "Multiplicar (x − 3) · (x + 4)", l: ["(x − 3) · (x + 4)", "= x² + 4x − 3x + 12", "= x² + x + 12"], e: 1,
      x: "(−3) · 4 = −12. Correcto: x² + 4x − 3x − 12 = x² + x − 12." },
  ],
  [ // nivel 3
    { t: "Desarrollar (x + 5)²", l: ["(x + 5)²", "= x² + 25"], e: 1,
      x: "Falta el doble producto 2 · x · 5 = 10x (los dos rectángulos del cuadrado). Correcto: x² + 10x + 25." },
    { t: "Desarrollar (x − 4)²", l: ["(x − 4)²", "= x² − 2 · x · 4 + 4²", "= x² − 8x − 16"], e: 2,
      x: "El cuadrado del segundo es (−4)² = 16, positivo. Correcto: x² − 8x + 16." },
    { t: "Desarrollar (x + 2)³", l: ["(x + 2)³", "= x³ + 3 · x² · 2 + 3 · x · 2² + 2³", "= x³ + 6x² + 6x + 8"], e: 2,
      x: "3 · x · 2² = 3 · x · 4 = 12x. Correcto: x³ + 6x² + 12x + 8." },
    { t: "Multiplicar (x + 6) · (x − 6)", l: ["(x + 6) · (x − 6)", "= x² − 6x + 6x − 36", "= x² − 12x − 36"], e: 2,
      x: "−6x + 6x = 0: se cancelan. Es una diferencia de cuadrados. Correcto: x² − 36." },
  ],
];
function iniciarDetective() {
  if (!$("dt-lineas")) return;
  let nivel = 0, idx = 0, resueltos = 0;
  const hechos = CASOS.map(c => c.map(() => false));
  const mostrar = () => {
    const C = CASOS[nivel][idx];
    $("dt-tit").textContent = `Caso ${idx + 1} de ${CASOS[nivel].length}: ${C.t}`;
    $("dt-fb").innerHTML = "";
    $("dt-lineas").innerHTML = C.l.map((t, i) => `<button type="button" class="linea" data-i="${i}">${t}</button>`).join("");
    $("dt-lineas").querySelectorAll(".linea").forEach(b => b.addEventListener("click", () => {
      const i = +b.dataset.i;
      if (i === C.e) {
        b.classList.add("mal");
        $("dt-lineas").querySelectorAll(".linea").forEach(x => { x.disabled = true; if (+x.dataset.i < C.e) x.classList.add("bien"); });
        $("dt-fb").innerHTML = `<div class="clave teal"><strong>🔎 ¡Error encontrado!</strong><br>${C.x}</div>`;
        if (!hechos[nivel][idx]) { hechos[nivel][idx] = true; resueltos++; $("dt-pts").textContent = `Casos resueltos: ${resueltos}`; }
        if (hechos[nivel].every(Boolean)) {
          $("dt-fb").innerHTML += `<p class="ok">🏅 ¡Placa de detective del nivel ${nivel + 1}!</p>`;
          festejar(`🏅 ¡Detective nivel ${nivel + 1}!`);
        }
      } else if (i === 0) {
        $("dt-fb").innerHTML = '<p class="error">Esa línea es el enunciado: está bien copiada. Buscá en los pasos.</p>';
      } else if (i > C.e) {   // la cuenta sigue a la línea anterior, pero el valor ya no es el del enunciado
        $("dt-fb").innerHTML = '<p class="error">Este paso arrastra un error que viene de más arriba. Buscá la primera línea que no es igual a la anterior.</p>';
      } else {
        b.classList.add("bien");
        $("dt-fb").innerHTML = '<p class="error">Ese paso está bien hecho. ¡Seguí investigando!</p>';
      }
    }));
  };
  document.querySelectorAll("[data-nivel]").forEach(b => b.addEventListener("click", () => {
    nivel = +b.dataset.nivel; idx = 0;
    document.querySelectorAll("[data-nivel]").forEach(x => x.classList.toggle("on", x === b));
    mostrar();
  }));
  $("dt-sig").addEventListener("click", () => { idx = (idx + 1) % CASOS[nivel].length; mostrar(); });
  mostrar();
}

/* ---------- fracciones apiladas en la autoevaluación (si hubiera) ---------- */
function apilarQuiz() {
  if (!window.QUIZ) return;
  const ap = s => String(s).replace(/\{([^{}\/]+)\/([^{}]+)\}/g, (m, a, b) => fracHTML(a, b));
  window.QUIZ = window.QUIZ.map(p => ({ q: ap(p.q), ops: p.ops.map(ap), pista: ap(p.pista) }));
}

/* ---------- 8. la caja sin tapa (página 2) · volumen como polinomio de grado 3 ---------- */
const CARTONES = [{ L: 24, A: 16 }, { L: 40, A: 25 }];
const coma = n => miles(Math.trunc(n)) + (Number.isInteger(n) ? "" : "," + String(Math.round((n % 1) * 1000) / 1000).slice(2));
const volCaja = (C, x) => x * (C.L - 2 * x) * (C.A - 2 * x);
function mejorCorte(C) { let m = 0.5; for (let x = 0.5; x < C.A / 2; x += 0.5) if (volCaja(C, x) > volCaja(C, m)) m = x; return m; }
function iniciarCaja() {
  if (!$("cj-x")) return;
  let C = CARTONES[0], vistos = new Set();
  const txt = (x, y, t, o = "") => `<text x="${x}" y="${y}" fill="#1E3A5F" font-size="16" font-weight="800" text-anchor="middle" ${o}>${t}</text>`;
  const dibujar = () => {
    const x = +$("cj-x").value, l = C.L - 2 * x, a = C.A - 2 * x, V = volCaja(C, x);
    vistos.add(x);
    $("cj-xv").textContent = coma(x) + " cm";
    // plano del cartón, a escala
    const e = Math.min(320 / C.L, 220 / C.A), W = C.L * e, H = C.A * e, ox = 55 + (320 - W) / 2, oy = 45 + (220 - H) / 2, c = x * e;
    let s = `<rect x="${ox}" y="${oy}" width="${W}" height="${H}" fill="#FFF4DC" stroke="#1E3A5F" stroke-width="3"/>`;
    s += `<rect x="${ox + c}" y="${oy + c}" width="${W - 2 * c}" height="${H - 2 * c}" fill="#CFEAE8" stroke="#0E7C7B" stroke-width="2.5" stroke-dasharray="7 5"/>`;
    [[0, 0], [W - c, 0], [0, H - c], [W - c, H - c]].forEach(([p, q]) => { s += `<rect x="${ox + p}" y="${oy + q}" width="${c}" height="${c}" fill="#F59E0B" stroke="#1E3A5F" stroke-width="2"/>`; });
    s += txt(ox + W / 2, oy - 12, C.L + " cm") + txt(ox - 14, oy + H / 2, C.A + " cm", `transform="rotate(-90 ${ox - 14} ${oy + H / 2})"`);
    if (H - 2 * c > 24 && W - 2 * c > 60) s += txt(ox + W / 2, oy + H / 2 + 6, "base");
    $("cj-plano").innerHTML = s;
    $("cj-plano").setAttribute("aria-label", `Cartón de ${C.L} por ${C.A} centímetros con cuadrados de ${coma(x)} centímetros recortados en las esquinas`);
    // gráfico: solo los valores que el estudiante ya probó
    const tope = C.L === 24 ? 600 : 2500, paso = tope / 5, X = v => 62 + v / (C.A / 2) * 315, Y = v => 240 - v / tope * 205;
    let g = "";
    for (let v = 0; v <= tope; v += paso) g += `<line x1="62" x2="380" y1="${Y(v)}" y2="${Y(v)}" stroke="#D5DCE5"/><text x="56" y="${Y(v) + 5}" font-size="14" fill="#374151" text-anchor="end">${miles(v)}</text>`;
    for (let v = 0; v <= C.A / 2; v += 2) g += `<text x="${X(v)}" y="258" font-size="14" fill="#374151" text-anchor="middle">${v}</text>`;
    g += `<line x1="62" x2="62" y1="28" y2="240" stroke="#1E3A5F" stroke-width="2"/><line x1="62" x2="382" y1="240" y2="240" stroke="#1E3A5F" stroke-width="2"/>`;
    g += txt(72, 20, "Volumen (cm³)", 'style="text-anchor:start"') + txt(220, 280, "Recorte x (cm)");
    vistos.forEach(v => { if (v !== x) g += `<circle cx="${X(v)}" cy="${Y(volCaja(C, v))}" r="5" fill="#0E7C7B"/>`; });
    g += `<circle cx="${X(x)}" cy="${Y(V)}" r="8" fill="#F59E0B" stroke="#1E3A5F" stroke-width="2"/>`;
    $("cj-graf").innerHTML = g;
    $("cj-graf").setAttribute("aria-label", `Gráfico del volumen según el recorte: para x igual a ${coma(x)} centímetros, ${coma(V)} centímetros cúbicos`);
    const k2 = 2 * (C.L + C.A), k1 = C.L * C.A, p = Number.isInteger(x) ? coma(x) : `(${coma(x)})`;
    $("cj-res").innerHTML =
      `<p>Largo: ${C.L} ${MENOS} 2 · ${coma(x)} = <b>${coma(l)} cm</b> · Ancho: ${C.A} ${MENOS} 2 · ${coma(x)} = <b>${coma(a)} cm</b> · Altura: <b>${coma(x)} cm</b></p>` +
      `<p>Como producto: V = x · (${C.L} ${MENOS} 2x) · (${C.A} ${MENOS} 2x) = ${coma(x)} · ${coma(l)} · ${coma(a)} = <b>${coma(V)} cm³</b></p>` +
      `<p>Como polinomio: V = 4x³ ${MENOS} ${k2}x² + ${miles(k1)}x = 4 · ${p}³ ${MENOS} ${k2} · ${p}² + ${miles(k1)} · ${coma(x)} = <b>${coma(4 * x ** 3 - k2 * x * x + k1 * x)} cm³</b></p>`;
  };
  $("cj-x").addEventListener("input", dibujar);
  $("cj-carton").addEventListener("change", () => {
    C = CARTONES[+$("cj-carton").value]; vistos = new Set();
    $("cj-x").max = Math.ceil(C.A / 2 * 2) / 2 - 0.5; $("cj-x").value = 1;
    $("cj-resp").value = ""; $("cj-fb").textContent = ""; dibujar();
  });
  $("cj-ver").addEventListener("click", () => {
    const t = $("cj-resp").value.trim().replace(",", "."), v = Number(t), m = mejorCorte(C);
    if (t === "" || !Number.isFinite(v)) { $("cj-fb").innerHTML = '<span class="error">Escribí un número, por ejemplo 2 o 2,5.</span>'; return; }
    if (v <= 0 || v >= C.A / 2) { $("cj-fb").innerHTML = `<span class="error">Con ese recorte no se puede armar la caja: x tiene que ser mayor que 0 y menor que ${coma(C.A / 2)} cm, la mitad del lado más corto.</span>`; return; }
    if (v === m) { $("cj-fb").innerHTML = `<span class="ok">¡Exacto! ✔ Con x = ${coma(m)} cm el volumen es ${coma(volCaja(C, m))} cm³, el mayor entre los recortes del control. Después de ese valor la caja es más alta, pero su base se achica y el volumen baja.</span>`; festejar("¡Caja óptima! 📦"); }
    else $("cj-fb").innerHTML = `<span class="error">Todavía no: ese recorte da ${coma(volCaja(C, v))} cm³. Probá con recortes cercanos y compará la altura de los puntos del gráfico.</span>`;
  });
  dibujar();
}

function iniciarTema() {
  apilarQuiz();
  iniciarVN(); iniciarTraductor(); iniciarArmar(); iniciarSumadora();
  iniciarTaller(); iniciarDesarrollador(); iniciarDetective();
  iniciarCaja();
}
