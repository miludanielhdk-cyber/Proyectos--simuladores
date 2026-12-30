/* tema.js · La torta galesa en fracciones (CUP · 1° año · secuencia 04)
   Usa de comun.js: fmt, leer, al, mezclar, festejar, FRASES.
   Toda fracción visible se muestra apilada con frH(numerador, denominador). */

/* ---------- utilidades de fracciones ---------- */
const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const mcm = (a, b) => (a * b) / mcd(a, b);
function simp(n, d) { const g = mcd(n, d); return [n / g, d / g]; }
function frH(n, d) {  // HTML de una fracción apilada (o entero si d = 1)
  if (d === 1) return String(n);
  return `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
}
function mixtoH(n, d) {  // fracción simplificada y, si es impropia, también como número mixto
  [n, d] = simp(n, d);
  if (d === 1) return String(n);
  if (n > d) return `${frH(n, d)} = ${Math.floor(n / d)} ${frH(n % d, d)}`;
  return frH(n, d);
}
const leerN = (id, min, max) => { const v = parseInt(document.getElementById(id).value, 10); return Number.isFinite(v) && v >= min && v <= max ? v : null; };
const $ = id => document.getElementById(id);
const conEspacio = t => { const [e, d] = t.split(","); const m = e.replace(/\./g, ""); return (m.length > 4 ? m.replace(/\B(?=(\d{3})+$)/g, "\u00a0") : m) + (d ? "," + d : ""); };
const decAR = (x, dec = 2, min = 0) => conEspacio(x.toLocaleString("es-AR", { minimumFractionDigits: min, maximumFractionDigits: dec }));
function leerDec(txt) {  // coma decimal; el punto solo se acepta como separador de miles (20.000)
  let t = String(txt).replace(/[\s\u00a0$]/g, "");
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, "");
  return /^\d+(,\d+)?$/.test(t) ? Number(t.replace(",", ".")) : null;
}

/* raíz en formato de ecuación (MathML): la barra cubre todo el radicando. d = null: radicando entero */
function raizH(k, n, d = null) {
  const r = d === null || d === 1 ? `<mn>${n}</mn>` : `<mfrac><mn>${n}</mn><mn>${d}</mn></mfrac>`;
  return `<math class="mat" display="inline" displaystyle="true">${k === 3 ? `<mroot><mrow>${r}</mrow><mn>3</mn></mroot>` : `<msqrt>${r}</msqrt>`}</math>`;
}

/* ---------- barras para sumar y restar (index) ---------- */
function barrasSuma() {
  const a = leerN("s-a", 0, 20), b = leerN("s-b", 1, 12), c = leerN("s-c", 0, 20), d = leerN("s-d", 1, 12), op = $("s-op").value;
  const P = $("s-pasos"), B = $("s-barras");
  if ([a, b, c, d].includes(null)) { P.innerHTML = '<li class="error">Usá numeradores de 0 a 20 y denominadores de 1 a 12.</li>'; B.innerHTML = ""; return; }
  const m = mcm(b, d), a2 = a * (m / b), c2 = c * (m / d);
  if (op === "-" && a2 < c2) { P.innerHTML = '<li class="error">Con estos números la resta da negativa. Probá poniendo primero la fracción mayor.</li>'; B.innerHTML = ""; return; }
  const r = op === "+" ? a2 + c2 : a2 - c2;
  const enteros = Math.max(1, Math.ceil(Math.max(a2, c2, r) / m));
  const barra = (k, cls) => Array.from({ length: enteros }, (_, e) => `<div class="barra ${cls}" style="height:34px">${Array.from({ length: m }, (_, i) => `<span class="${e * m + i < k ? "on" : ""}"></span>`).join("")}</div>`).join("");
  if (m <= 24) {
    B.innerHTML = `<div class="fila"><span class="rot">${frH(a2, m)}</span><div>${barra(a2, "")}</div></div>
      <div class="fila"><span class="rot">${frH(c2, m)}</span><div>${barra(c2, "b2")}</div></div>
      <div class="fila"><span class="rot">${op === "+" ? "suma" : "resta"}</span><div>${barra(r, "b3")}</div></div>`;
  } else B.innerHTML = '<p>El denominador común es muy grande para dibujarlo, pero el cálculo sigue abajo.</p>';
  const s = op === "+" ? "+" : "−";
  P.innerHTML = `<li>Denominador común: MCM(${b}, ${d}) = <b>${m}</b></li>
    <li>Fracciones equivalentes: ${frH(a, b)} = ${frH(a2, m)} y ${frH(c, d)} = ${frH(c2, m)}</li>
    <li>${frH(a2, m)} ${s} ${frH(c2, m)} = ${frH(r, m)}</li>
    <li>Resultado simplificado: <b>${mixtoH(r, m)}</b></li>`;
}

/* ---------- contrarreloj de sumas (index) ---------- */
let cuenta = null, racha = 0, juego = null;   // juego = {fin, ok, mal, timer} mientras corre el reloj
function nuevaCuenta() {
  const dens = [2, 3, 4, 5, 6, 8, 10, 12];
  let b, d; do { b = dens[al(0, 7)]; d = dens[al(0, 7)]; } while (b === d);
  const a = al(1, b - 1), c = al(1, d - 1), op = Math.random() < .5 ? "+" : "-";
  const m = mcm(b, d), x = a * m / b, y = c * m / d;
  if (mcd(a, b) > 1 || mcd(c, d) > 1 || (op === "-" && x <= y)) return nuevaCuenta();
  cuenta = { r: simp(op === "+" ? x + y : x - y, m), m, hecha: false };
  $("c-enun").innerHTML = `${frH(a, b)} ${op === "+" ? "+" : "−"} ${frH(c, d)} = ?`;
  $("c-n").value = ""; $("c-d").value = ""; $("c-fb").textContent = "";
}
function marcador() { $("c-racha").textContent = juego ? `Correctas: ${juego.ok}` : `Racha: ${racha}`; }
function verCuenta() {
  if (!cuenta || cuenta.hecha) return;
  const n = leerN("c-n", 0, 9999), d = leerN("c-d", 1, 9999), fb = $("c-fb");
  if (n === null || d === null) { fb.innerHTML = '<span class="error">Completá numerador y denominador (si da un entero, escribí 1 abajo).</span>'; return; }
  const [rn, rd] = cuenta.r;
  if (n === rn && d === rd) {
    cuenta.hecha = true; racha++; if (juego) juego.ok++;
    fb.innerHTML = `<span class="ok">${FRASES[al(0, FRASES.length - 1)]}</span>`;
    if (!juego && racha % 5 === 0) festejar(`¡Racha de ${racha}!`);
    setTimeout(nuevaCuenta, juego ? 500 : 1200);
  } else if (n * rd === rn * d) fb.innerHTML = `<span class="error">¡Es equivalente! Pero falta simplificar: dividí por ${mcd(n, d)}.</span>`;
  else { racha = 0; if (juego) juego.mal++; fb.innerHTML = `<span class="error">Todavía no. Pista: el MCM de los denominadores es ${cuenta.m}.</span>`; }
  marcador();
}
function jugar() {
  if (juego) clearInterval(juego.timer);
  racha = 0; juego = { fin: Date.now() + 120000, ok: 0, mal: 0, timer: 0 };
  $("c-fin").innerHTML = ""; $("c-jugar").textContent = "🔄 Empezar de nuevo"; marcador(); nuevaCuenta(); $("c-n").focus();
  const tic = () => {
    const q = Math.max(0, Math.ceil((juego.fin - Date.now()) / 1000));
    $("c-tiempo").textContent = `⏱️ ${Math.floor(q / 60)}:${String(q % 60).padStart(2, "0")}`;
    if (q > 0) return;
    const { ok, mal, timer } = juego; clearInterval(timer); juego = null; racha = 0;
    $("c-fin").innerHTML = `<div class="clave teal"><strong>¡Tiempo!</strong> Resolviste bien ${ok} ${ok === 1 ? "cuenta" : "cuentas"} y tuviste ${mal} ${mal === 1 ? "intento equivocado" : "intentos equivocados"}. Anotalo en la carpeta e intentá superarlo.</div>`;
    $("c-jugar").textContent = "⏱️ Jugar 2 minutos"; $("c-tiempo").textContent = "Sin reloj"; marcador(); if (ok >= 5) festejar("¡Muy buen ritmo!");
  };
  juego.timer = setInterval(tic, 250); tic();
}

/* ---------- modelo de área (página 1) ---------- */
function modeloArea() {
  const n1 = +$("a-n1").value, d1 = +$("a-d1").value, n2 = +$("a-n2").value, d2 = +$("a-d2").value;
  const N1 = Math.min(n1, d1), N2 = Math.min(n2, d2);  // en el modelo, fracciones de 0 a 1
  $("a-n1").max = d1; $("a-n2").max = d2;
  $("a-v1").innerHTML = frH(N1, d1); $("a-v2").innerHTML = frH(N2, d2);
  const W = 300, H = 240, x0 = 10, y0 = 10, cw = W / d1, rh = H / d2;
  let s = "";
  for (let c = 0; c < d1; c++) for (let r = 0; r < d2; r++) {
    const o = c < N1, v = r >= d2 - N2;
    const fill = o && v ? "#B7791F" : o ? "#F9C784" : v ? "#7FBDBC" : "#fff";
    s += `<rect x="${x0 + c * cw}" y="${y0 + r * rh}" width="${cw}" height="${rh}" fill="${fill}" stroke="#174A86" stroke-width="1.5"/>`;
    if (o && v && cw > 18 && rh > 18) s += `<text x="${x0 + c * cw + cw / 2}" y="${y0 + r * rh + rh / 2 + 6}" text-anchor="middle" font-size="16" fill="#fff" font-weight="800">✓</text>`;
  }
  s += `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="none" stroke="#174A86" stroke-width="4"/>`;
  $("a-svg").innerHTML = s;
  const p = N1 * N2, t = d1 * d2;
  $("a-res").innerHTML = `${frH(N1, d1)} · ${frH(N2, d2)} = ${frH(p, t)}${p && mcd(p, t) > 1 ? " = " + frH(...simp(p, t)) : ""} &nbsp;<small style="font-weight:600">(${p} casillas de ${t} pintadas dos veces)</small>`;
}

/* ---------- ¿cuántas veces entra? (página 1) ---------- */
function division() {
  const a = leerN("d-a", 0, 12), b = leerN("d-b", 1, 12), c = leerN("d-c", 1, 12), d = leerN("d-d", 1, 12), P = $("d-pasos"), T = $("d-tira");
  if ([a, b, c, d].includes(null)) { P.innerHTML = '<li class="error">Usá números del 0 al 12 (el divisor no puede ser 0).</li>'; T.innerHTML = ""; $("d-ley").textContent = ""; return; }
  const n = a * d, m = b * c, [rn, rd] = simp(n, m);
  // dibujo: el dividendo en unidades del divisor (si es chico)
  const m2 = mcm(b, d), dividendo = a * (m2 / b), porcion = c * (m2 / d), entr = Math.ceil(a / b);
  if (entr <= 6 && m2 <= 12 && dividendo <= 72) {
    let h = "", k = 0, w = Math.max(14, Math.floor(560 / Math.max(1, entr * m2)));
    for (let i = 0; i < entr * m2; i++) {
      const dentro = i < dividendo, completo = Math.floor(i / porcion) < Math.floor(dividendo / porcion);
      const cls = !dentro ? "r" : (completo ? (Math.floor(i / porcion) % 2 ? "q" : "p") : "s");
      h += `<span class="${cls}" style="width:${w}px;${i % m2 === m2 - 1 ? "border-right-width:4px" : ""}"></span>`;
      k++;
    }
    T.innerHTML = h;
    $("d-ley").textContent = dividendo % porcion ? "Color entero: porciones completas. Rayado: la parte que sobra y no llega a una porción." : "";
  } else { T.innerHTML = ""; $("d-ley").textContent = ""; }
  P.innerHTML = `<li>Pregunta: ¿cuántas veces entra ${frH(c, d)} en ${frH(a, b)}?</li>
    <li>Multiplicamos por el inverso del divisor: ${frH(a, b)} · ${frH(d, c)} = ${frH(n, m)}</li>
    <li>Resultado: <b>${mixtoH(n, m)}</b>${rd === 1 ? ` → entra exactamente ${rn} ${rn === 1 ? "vez" : "veces"}.` :  (rn < rd ? ` → no llega a entrar una vez entera: hay solo ${frH(rn, rd)} de una porción.` : ` → entra ${Math.floor(rn / rd)} ${Math.floor(rn / rd) === 1 ? "vez entera" : "veces enteras"} y sobra ${frH(rn % rd, rd)} de porción.`)}</li>`;
}

/* ---------- escalador de recetas (página 1) ---------- */
const RECETA = [["Harina (kg)", 1, 2], ["Azúcar negra (kg)", 1, 4], ["Manteca (kg)", 1, 5], ["Miel (kg)", 1, 8], ["Frutas secas (g)", 600, 1], ["Huevos", 3, 1]];
function escalar() {
  const [fn, fd] = $("r-f").value.split(",").map(Number);
  $("r-tabla").innerHTML = `<thead><tr><th>Ingrediente</th><th>Receta completa</th><th>Multiplicamos por ${frH(fn, fd)}</th><th>Cantidad</th></tr></thead><tbody>` +
    RECETA.map(([ing, n, d]) => {
      const [rn, rd] = simp(n * fn, d * fd);
      const nota = ing === "Huevos" && rd !== 1 ? " (redondeá)" : "";
      return `<tr><td>${ing}</td><td>${frH(n, d)}</td><td>${frH(n, d)} · ${frH(fn, fd)}</td><td><b>${mixtoH(rn, rd)}</b>${nota}</td></tr>`;
    }).join("") + "</tbody>";
}

/* ---------- potencias y raíces (página 2) ---------- */
function raizExacta(x, k) { const r = Math.round(Math.pow(x, 1 / k)); return Math.pow(r, k) === x ? r : null; }
function potencias() {
  const n = leerN("p-n", 0, 30), d = leerN("p-d", 1, 30), op = $("p-op").value, P = $("p-pasos");
  if (n === null || d === null) { P.innerHTML = '<li class="error">Usá un numerador de 0 a 30 y un denominador de 1 a 30.</li>'; return; }
  const base = frH(n, d);
  if (op.startsWith("r")) {
    const k = +op[1], rn = raizExacta(n, k), rd = raizExacta(d, k);
    if (rn === null || rd === null) { P.innerHTML = `<li class="error">${raizH(k, n, d)} no da una fracción exacta: ${rn === null ? n : d} no es un ${k === 2 ? "cuadrado perfecto. Probá con 1, 4, 9, 16 o 25" : "cubo perfecto. Probá con 1, 8 o 27"}.</li>`; return; }
    P.innerHTML = `<li>Raíz del numerador: ${raizH(k, n)} = ${rn}</li><li>Raíz del denominador: ${raizH(k, d)} = ${rd}</li><li>${raizH(k, n, d)} = <b>${mixtoH(rn, rd)}</b></li><li>Control: (${frH(rn, rd)})${k === 2 ? "²" : "³"} = ${frH(n, d)} ✔</li>`;
  } else {
    const e = +op, sup = ["⁰", "¹", "²", "³"][e];
    if (e === 0) { P.innerHTML = n === 0 ? '<li class="error">La potencia de base 0 y exponente 0 no está definida. Probá con otro numerador.</li>' : `<li>Toda fracción distinta de cero elevada a la cero da 1.</li><li>(${base})⁰ = <b>1</b></li>`; return; }
    const pn = n ** e, pd = d ** e;
    P.innerHTML = `<li>Elevamos el numerador: ${n}${sup} = ${pn}</li><li>Elevamos el denominador: ${d}${sup} = ${pd}</li><li>(${base})${sup} = <b>${mixtoH(pn, pd)}</b></li>
      <li>${n === 0 ? "Cero multiplicado por sí mismo da cero." : n < d ? "Como la base es menor que 1, la potencia es más chica que la base." : n > d ? "Como la base es mayor que 1, la potencia es más grande que la base." : "La base es 1, así que la potencia también."}</li>`;
  }
}

/* ---------- ticket del almacén (página 2) ---------- */
const TICKET = [["Harina (kg)", 2, 1250.5], ["Manteca (paquete)", 3, 2380.75], ["Azúcar negra (kg)", 1.5, 1960], ["Pasas de uva (kg)", 0.5, 6450.8]];
function armarTicket() {
  $("t-tabla").innerHTML = "<tr><th style='text-align:left'>Producto</th><th>Cant.</th><th>$ x unidad</th><th>Subtotal</th></tr>" +
    TICKET.map((p, i) => `<tr><td>${p[0]}</td><td><input type="text" inputmode="decimal" id="t-q${i}" value="${decAR(p[1])}" aria-label="Cantidad de ${p[0]}"></td><td>${decAR(p[2], 2, 2)}</td><td id="t-s${i}" style="text-align:right"></td></tr>`).join("") +
    "<tr><td colspan='3'><b>TOTAL</b></td><td id='t-tot' style='text-align:right;font-weight:800'></td></tr>";
  TICKET.forEach((_, i) => $("t-q" + i).addEventListener("input", calcTicket));
  calcTicket();
}
function calcTicket() {
  let tot = 0, ok = true;
  TICKET.forEach((p, i) => {
    const q = leerDec($("t-q" + i).value);
    if (q === null) { $("t-s" + i).innerHTML = '<span class="error">?</span>'; ok = false; return; }
    const s = Math.round(q * p[2] * 100) / 100; tot += s; $("t-s" + i).textContent = decAR(s, 2, 2);
  });
  tot = Math.round(tot * 100) / 100;
  $("t-tot").textContent = ok ? "$" + decAR(tot, 2, 2) : "revisá las cantidades";
  return ok ? tot : null;
}
function vuelto() {
  const tot = calcTicket(), paga = leerDec($("t-paga").value), R = $("t-res");
  if (tot === null || paga === null) { R.innerHTML = '<span class="error">Revisá los números: para los decimales usá coma (1,5), no punto.</span>'; return; }
  if (paga < tot) { R.innerHTML = `<span class="error">No alcanza: faltan $${decAR(Math.round((tot - paga) * 100) / 100)}.</span>`; return; }
  R.innerHTML = `Vuelto: $${decAR(paga)} − $${decAR(tot)} = <b>$${decAR(Math.round((paga - tot) * 100) / 100)}</b>`;
}

/* ---------- escape room (página 3) ---------- */
const CANDADOS = [
  { t: "Candado 1 · La alacena", e: `Para la masa se mezclan ${frH(2, 3)} kg de harina con ${frH(1, 6)} kg de harina integral. ¿Cuántos kilos hay en total?`, tipo: "fr", r: [5, 6], pista: "Pasá todo a sextos: " + frH(4, 6) + " + " + frH(1, 6) + "." },
  { t: "Candado 2 · El horno", e: `Hay 32 scones y ya se sirvieron ${frH(3, 4)} de ellos. ¿Cuántos scones se sirvieron?`, tipo: "n", r: 24, pista: "Dividí 32 en 4 partes y tomá 3." },
  { t: "Candado 3 · Las porciones", e: `¿Cuántas porciones de ${frH(1, 2)} kg salen de 4 kg de torta galesa?`, tipo: "n", r: 8, pista: "4 : " + frH(1, 2) + " = 4 · 2." },
  { t: "Candado 4 · El mantel", e: `Un individual cuadrado mide ${frH(1, 3)} m de lado. ¿Cuál es su área en m²? (escribila como fracción)`, tipo: "fr", r: [1, 9], pista: "(" + frH(1, 3) + ")² : elevá numerador y denominador." },
  { t: "Candado 5 · La bandeja", e: "Una bandeja rectangular mide 2,5 dm de largo y 1,2 dm de ancho. ¿Cuál es su área en dm²?", tipo: "n", r: 3, pista: "25 · 12 = 300 y hay dos cifras decimales." },
  { t: "🚪 La puerta", e: "El código se forma con: el <b>numerador</b> del candado 1, el resultado del candado 3, el <b>denominador</b> del candado 4 y el resultado del candado 5.", tipo: "cod", r: "5893", pista: "Buscá en tu carpeta los resultados de los candados 1, 3, 4 y 5, y respetá el orden." },
];
let eIdx = 0, eSeg = 0, eTimer = null, eEspera = false;
function dibujarCandados() {
  $("e-candados").innerHTML = CANDADOS.map((c, i) => `<div class="candado ${i < eIdx ? "abierto" : i === eIdx ? "actual" : ""}" title="${c.t.replace(/<[^>]+>/g, "")}">${i < eIdx ? "🔓" : i === CANDADOS.length - 1 ? "🚪" : "🔒"}</div>`).join("");
}
function reloj() { const m = String(Math.floor(eSeg / 60)).padStart(2, "0"), s = String(eSeg % 60).padStart(2, "0"); $("e-reloj").textContent = `${m}:${s}`; }
function mostrarCandado() {
  const c = CANDADOS[eIdx];
  $("e-titulo").innerHTML = c.t; $("e-enun").innerHTML = c.e; $("e-fb").innerHTML = "";
  $("e-entrada").innerHTML = c.tipo === "fr"
    ? '<span class="frin"><input type="number" id="e-n" min="0" aria-label="Numerador"><hr><input type="number" id="e-d" min="1" aria-label="Denominador"></span>'
    : c.tipo === "n" ? '<label for="e-x">Resultado:</label> <input type="number" id="e-x" min="0" style="width:110px">'
    : '<span class="codigo">' + [0, 1, 2, 3].map(i => `<input type="text" maxlength="1" inputmode="numeric" id="e-c${i}" aria-label="Cifra ${i + 1} del código">`).join(" ") + "</span>";
  dibujarCandados();
  const primero = $("e-entrada").querySelector("input"); if (primero) primero.focus();
}
function probar() {
  if (eEspera || eIdx >= CANDADOS.length) return;   // evita que un doble clic pruebe el candado siguiente
  const c = CANDADOS[eIdx], fb = $("e-fb"); let ok = false;
  if (c.tipo === "fr") {
    const n = parseInt($("e-n").value, 10), d = parseInt($("e-d").value, 10);
    if (!Number.isFinite(n) || !Number.isFinite(d) || d <= 0) { fb.innerHTML = '<span class="error">Completá numerador y denominador.</span>'; return; }
    if (n * c.r[1] === d * c.r[0] && (n !== c.r[0] || d !== c.r[1])) { fb.innerHTML = '<span class="error">¡Casi! Es equivalente, pero el candado pide la fracción simplificada.</span>'; return; }
    ok = n === c.r[0] && d === c.r[1];
  } else if (c.tipo === "n") {
    const x = Number($("e-x").value); if ($("e-x").value === "") { fb.innerHTML = '<span class="error">Escribí un resultado.</span>'; return; }
    ok = x === c.r;
  } else ok = [0, 1, 2, 3].map(i => $("e-c" + i).value.trim()).join("") === c.r;
  if (ok) {
    eIdx++;
    if (eIdx === CANDADOS.length) {
      clearInterval(eTimer); dibujarCandados();
      $("e-titulo").innerHTML = "🎉 ¡Escapaste!"; $("e-entrada").innerHTML = ""; $("e-probar").hidden = true;
      $("e-enun").innerHTML = `Tu tiempo: <b>${$("e-reloj").textContent}</b>. Anotalo en la carpeta y comparalo con el de tus compañeros. ¿Se animan a bajarlo?`;
      $("e-fb").innerHTML = ""; $("e-empezar").textContent = "🔄 Jugar de nuevo"; $("e-empezar").hidden = false;
      festejar("¡Escapaste! 🫖");
    } else { fb.innerHTML = `<span class="ok">${FRASES[al(0, FRASES.length - 1)]} Candado abierto.</span>`; eEspera = true; setTimeout(() => { eEspera = false; mostrarCandado(); }, 900); }
  } else { eSeg += 30; reloj(); fb.innerHTML = `<span class="error">El candado no abre (+30 s). 💡 ${c.pista}</span>`; }
}
function empezarEscape() {
  eIdx = 0; eSeg = 0; reloj(); clearInterval(eTimer);
  eTimer = setInterval(() => { eSeg++; reloj(); }, 1000);
  $("e-caja").hidden = false; $("e-probar").hidden = false; $("e-empezar").hidden = true;
  mostrarCandado();
}

/* ---------- separador de términos (página 3) ----------
   Cada cálculo es una lista: texto HTML | {s: signo, sep: true si separa términos}. "t" = valor de cada término; "r" = resultado. */
const f_ = frH, sg = (s, sep) => ({ s, sep });
const SEPARADOR = [
  { c: [f_(1, 4), sg("+", true), `${f_(1, 2)} · ${f_(3, 2)}`], t: [[1, 4], [3, 4]], r: [1, 1] },
  { c: [f_(7, 8), sg("−", true), `${f_(3, 4)} : 2`], t: [[7, 8], [3, 8]], r: [1, 2] },
  { c: ["(", f_(1, 3), sg("+", false), f_(1, 6), `) · ${f_(4, 5)}`, sg("+", true), f_(1, 10)], t: [[2, 5], [1, 10]], r: [1, 2] },
  { c: [`(${f_(3, 2)})²`, sg("−", true), raizH(2, 1, 16)], t: [[9, 4], [1, 4]], r: [2, 1] },
  { c: ["0,5 · 5", sg("−", true), "(1", sg("−", false), `${f_(2, 3)}) : ${f_(2, 9)}`], t: [[5, 2], [3, 2]], r: [1, 1] },
];
let xk = 0;
const cajaFr = (id, rot) => `<span class="frin"><input type="number" id="${id}-n" min="0" aria-label="Numerador: ${rot}"><hr><input type="number" id="${id}-d" min="1" placeholder="1" aria-label="Denominador: ${rot} (vacío si es entero)"></span>`;
function leerFr(id) {  // denominador vacío = número entero
  const n = leerN(id + "-n", 0, 9999), dt = $(id + "-d").value.trim(), d = dt === "" ? 1 : leerN(id + "-d", 1, 9999);
  return n === null || d === null ? null : [n, d];
}
function mostrarCalculo() {
  const e = SEPARADOR[xk];
  $("x-calc").innerHTML = e.c.map((p, i) => typeof p === "string" ? `<span>${p}</span>` : `<button type="button" data-i="${i}" aria-pressed="false" aria-label="Signo ${p.s === "+" ? "más" : "menos"}">${p.s}</button>`).join("");
  $("x-calc").querySelectorAll("button").forEach(b => b.onclick = () => b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true"));
  $("x-sep").disabled = false; $("x-fb").innerHTML = ""; $("x-term").innerHTML = ""; $("x-fb2").innerHTML = "";
}
function verificarSeparacion() {
  const e = SEPARADOR[xk], bs = [...$("x-calc").querySelectorAll("button")], marc = b => b.getAttribute("aria-pressed") === "true";
  const demas = bs.some(b => marc(b) && !e.c[b.dataset.i].sep), faltan = bs.some(b => !marc(b) && e.c[b.dataset.i].sep);
  if (demas) { $("x-fb").innerHTML = '<span class="error">Marcaste un signo que está dentro de un paréntesis: ese no separa términos.</span>'; return; }
  if (faltan) { $("x-fb").innerHTML = '<span class="error">Falta marcar un signo. Buscá los + y − que están fuera de los paréntesis.</span>'; return; }
  bs.forEach(b => b.disabled = true); $("x-sep").disabled = true;
  $("x-fb").innerHTML = '<span class="ok">¡Bien separado! Ahora resolvé cada término. Si da un número entero, dejá vacío el denominador.</span>';
  const terminos = [""]; e.c.forEach(p => { if (typeof p === "string") terminos[terminos.length - 1] += " " + p; else if (p.sep) terminos.push(""); else terminos[terminos.length - 1] += ` ${p.s} `; });
  $("x-term").innerHTML = terminos.map((t, i) => `<div class="termino" id="x-c${i}"><b>${i + 1}° término:</b> <span>${t} =</span> ${cajaFr("x-t" + i, `término ${i + 1}`)}</div>`).join("") + '<button class="btn" id="x-ver">Verificar términos</button>';
  $("x-ver").onclick = verificarTerminos;
}
function verificarTerminos() {
  const e = SEPARADOR[xk]; let bien = 0;
  e.t.forEach((v, i) => { const x = leerFr("x-t" + i), ok = x !== null && x[0] * v[1] === v[0] * x[1]; $("x-c" + i).classList.toggle("hecho", ok); if (ok) bien++; });
  if (bien < e.t.length) { $("x-fb2").innerHTML = `<span class="error">${bien ? "El término en verde está bien; revisá el otro." : "Revisá los dos términos."} Recordá: paréntesis, después potencias y raíces, y después multiplicaciones y divisiones.</span>`; return; }
  $("x-ver").remove(); $("x-fb2").innerHTML = "";
  const signo = e.c.find(p => p.sep).s;
  $("x-term").insertAdjacentHTML("beforeend", `<div class="termino" id="x-cr"><b>Resultado:</b> <span>${f_(...e.t[0])} ${signo} ${f_(...e.t[1])} =</span> ${cajaFr("x-r", "resultado")} <button class="btn navy" id="x-fin">Verificar</button></div>`);
  $("x-fin").onclick = () => {
    const x = leerFr("x-r"), fb = $("x-fb2");
    if (x === null) { fb.innerHTML = '<span class="error">Completá el resultado.</span>'; return; }
    if (x[0] * e.r[1] !== e.r[0] * x[1]) { fb.innerHTML = '<span class="error">Todavía no. Buscá un denominador común para los dos términos.</span>'; return; }
    if (x[0] !== e.r[0] || x[1] !== e.r[1]) { fb.innerHTML = '<span class="error">¡Es equivalente! Falta simplificar.</span>'; return; }
    $("x-cr").classList.add("hecho"); $("x-fin").remove(); fb.innerHTML = `<span class="ok">${FRASES[al(0, FRASES.length - 1)]} Elegí otro cálculo para seguir.</span>`;
  };
}

/* ---------- inicio ---------- */
function iniciarTema() {
  if ($("s-calc")) { $("s-calc").onclick = barrasSuma; barrasSuma(); $("c-ver").onclick = verCuenta; $("c-otro").onclick = () => { racha = 0; marcador(); nuevaCuenta(); }; $("c-jugar").onclick = jugar; ["c-n", "c-d"].forEach(id => $(id).addEventListener("keydown", ev => { if (ev.key === "Enter") verCuenta(); })); nuevaCuenta(); }
  if ($("a-svg")) { ["a-n1", "a-d1", "a-n2", "a-d2"].forEach(id => $(id).addEventListener("input", modeloArea)); modeloArea(); $("d-calc").onclick = division; division(); $("r-f").onchange = escalar; escalar(); }
  if ($("p-calc")) { $("p-calc").onclick = potencias; potencias(); armarTicket(); $("t-calc").onclick = vuelto; }
  if ($("x-sel")) { $("x-sel").innerHTML = SEPARADOR.map((_, i) => `<option value="${i}">N° ${i + 1}</option>`).join(""); $("x-sel").onchange = () => { xk = +$("x-sel").value; mostrarCalculo(); }; $("x-sep").onclick = verificarSeparacion; mostrarCalculo(); }
  if ($("e-empezar")) { dibujarCandados(); $("e-empezar").onclick = empezarEscape; $("e-probar").onclick = probar; $("e-caja").addEventListener("keydown", ev => { if (ev.key === "Enter") probar(); }); }
}
