/* tema.js · Equilibrio y límites en la costanera (ecuaciones e inecuaciones en ℚ) · 718 · 3° año
   Usa de comun.js: fmt, festejar, FRASES, mezclar, al. Las fracciones se muestran apiladas (span.fr). */

/* ---------- racionales exactos ---------- */
const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
function Q(n, d = 1) { if (d === 0) throw new Error("den0"); if (d < 0) { n = -n; d = -d; } const g = mcd(n, d); return { n: n / g, d: d / g }; }
const qsum = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
const qres = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
const qmul = (a, b) => Q(a.n * b.n, a.d * b.d);
const qdiv = (a, b) => Q(a.n * b.d, a.d * b.n);
const qneg = a => Q(-a.n, a.d);
const qeq = (a, b) => a.n === b.n && a.d === b.d;
const qval = a => a.n / a.d;
const ES0 = a => a.n === 0;

/* lee un racional: entero, decimal con coma o punto, o fracción con barra; devuelve null si no es válido */
function leerQ(id) {
  let s = String(document.getElementById(id).value).trim().replace(/\s+/g, "").replace(/−/g, "-");
  if (!s) return null;
  let m = s.match(/^(-?\d+)\/(-?\d+)$/);
  if (m) { const d = parseInt(m[2], 10); if (d === 0) return null; return Q(parseInt(m[1], 10), d); }
  m = s.match(/^(-?)(\d+)(?:[.,](\d{1,4}))?$/);
  if (m) { const dec = m[3] || ""; const den = Math.pow(10, dec.length); const num = parseInt(m[2] + dec, 10); return Q((m[1] ? -1 : 1) * num, den); }
  return null;
}

const fmtN = v => v.toLocaleString("es-AR").replace(/\./g, "\u202F"); // 15 000 (espacio fino, como en el cuadernillo)
/* paso "sumamos/restamos k en los dos miembros" bien redactado */
const pasoSR = (k, cola) => k.n < 0 ? `Sumamos ${qh(qneg(k))} en los dos miembros${cola}` : `Restamos ${qh(k)} en los dos miembros${cola}`;
/* racional → HTML con fracción apilada */
function fracHTML(n, d) { return `<span class="fr"><span>${n}</span><span>${d}</span></span>`; }
function qh(a) {
  const neg = a.n < 0, n = Math.abs(a.n);
  if (a.d === 1) return (neg ? "−" : "") + fmtN(n);
  const dec = decimalCorto(a);
  if (dec !== null) return (neg ? "−" : "") + dec;
  return (neg ? "−" : "") + fracHTML(n, a.d);
}
function decimalCorto(a) { // muestra 0,5 o 2,25 cuando el denominador solo tiene factores 2 y 5 y es chico
  let d = a.d; while (d % 2 === 0) d = d / 2; while (d % 5 === 0) d = d / 5;
  if (d !== 1 || a.d > 100) return null;
  return String(Math.abs(qval(a))).replace(".", ",");
}
const qp = a => (a.n < 0 ? `(${qh(a)})` : qh(a)); // entre paréntesis si es negativo

/* término c·x bien escrito */
function tx(c, v = "x") {
  if (ES0(c)) return "0";
  if (qeq(c, Q(1))) return v;
  if (qeq(c, Q(-1))) return "−" + v;
  return qh(c) + v;
}
function expr(c, k, v = "x") { // c·x + k
  if (ES0(c)) return qh(k);
  if (ES0(k)) return tx(c, v);
  return tx(c, v) + (k.n < 0 ? " − " + qh(qneg(k)) : " + " + qh(k));
}
const err = t => `<p class="error">${t}</p>`;
const pasos = arr => `<ol class="pasos">${arr.map(p => `<li>${p}</li>`).join("")}</ol>`;

/* ---------- recta numérica en SVG ---------- */
const RX0 = 30, RX1 = 570, RMIN = -10, RMAX = 10;
const px = v => RX0 + (v - RMIN) * (RX1 - RX0) / (RMAX - RMIN);
function rectaBase(extra = "") {
  let s = `<line x1="${RX0 - 15}" y1="50" x2="${RX1 + 15}" y2="50" stroke="#1E3A5F" stroke-width="2.5"/><polygon points="${RX1 + 15},44 ${RX1 + 26},50 ${RX1 + 15},56" fill="#1E3A5F"/>`;
  for (let k = RMIN; k <= RMAX; k++) {
    s += `<line x1="${px(k)}" y1="${k === 0 ? 40 : 44}" x2="${px(k)}" y2="${k === 0 ? 60 : 56}" stroke="#1E3A5F" stroke-width="${k === 0 ? 2.5 : 1.5}"/>`;
    if (k % 2 === 0) s += `<text x="${px(k)}" y="78" text-anchor="middle" font-size="13" fill="#1E3A5F">${k < 0 ? "−" + (-k) : k}</text>`;
  }
  return s + extra;
}
function dibujar(id, extra) { const el = document.getElementById(id); if (el) el.innerHTML = rectaBase(extra); }
const recorte = v => Math.max(RMIN - 0.6, Math.min(RMAX + 0.6, v));
function punto(v, lleno, color = "#0E7C7B", r = 8) {
  if (v < RMIN || v > RMAX) return "";
  return `<circle cx="${px(v)}" cy="50" r="${r}" fill="${lleno ? color : "#fff"}" stroke="${color}" stroke-width="3"/>`;
}
function banda(a, b, color = "#F59E0B") { // a o b pueden ser ±Infinity
  const x1 = px(recorte(a === -Infinity ? RMIN - 1 : a)), x2 = px(recorte(b === Infinity ? RMAX + 1 : b));
  return `<line x1="${x1}" y1="50" x2="${x2}" y2="50" stroke="${color}" stroke-width="9" stroke-linecap="butt" opacity=".9"/>`;
}

/* =========================================================
   INICIO · Resolvedor paso a paso: a·(x + b) + c = d·x + e
   ========================================================= */
function resolverParentesis() {
  const ids = ["p-a", "p-b", "p-c", "p-d", "p-e"], v = ids.map(leerQ);
  const out = document.getElementById("p-res");
  if (v.some(z => z === null)) { out.innerHTML = err("Revisá los datos: escribí enteros, decimales o fracciones con barra."); return; }
  const [a, b, c, d, e] = v;
  if (ES0(a)) { out.innerHTML = err("El número que multiplica al paréntesis no puede ser 0."); return; }
  const P = [];
  const ab = qmul(a, b), k = qsum(ab, c);
  const cTxt = ES0(c) ? "" : (c.n < 0 ? " − " + qh(qneg(c)) : " + " + qh(c));
  P.push(`Aplicamos la propiedad distributiva: ${qh(a)} · x + ${qp(a)} · ${qp(b)}${cTxt} = ${expr(d, e)} → <b>${expr(a, k)} = ${expr(d, e)}</b>`);
  const m = qres(a, d);
  if (!ES0(d)) P.push(`${d.n < 0 ? "Sumamos " + tx(qneg(d)) : "Restamos " + tx(d)} en los dos miembros (juntamos las x a la izquierda): <b>${expr(m, k)} = ${qh(e)}</b>`);
  const r = qres(e, k);
  if (!ES0(k)) P.push(pasoSR(k, `: <b>${tx(m) === "0" ? "0" : tx(m)} = ${qh(r)}</b>`));
  if (ES0(m)) {
    P.push(ES0(r) ? "Llegamos a 0 = 0, una igualdad siempre verdadera: la ecuación tiene <b>infinitas soluciones</b>." : `Llegamos a 0 = ${qh(r)}, una igualdad falsa: la ecuación <b>no tiene solución</b>.`);
    out.innerHTML = pasos(P); return;
  }
  const x = qdiv(r, m);
  P.push(`Dividimos por ${qp(m)} en los dos miembros: <b>x = ${qh(x)}</b>`);
  const izq = qsum(qmul(a, qsum(x, b)), c), der = qsum(qmul(d, x), e);
  P.push(`Verificación: el primer miembro da ${qh(izq)} y el segundo, ${qh(der)} ${qeq(izq, der) ? "✔" : "✘"}`);
  out.innerHTML = pasos(P);
}
function vistaParentesis() {
  const v = ["p-a", "p-b", "p-c", "p-d", "p-e"].map(leerQ), el = document.getElementById("p-vista");
  if (!el) return;
  if (v.some(z => z === null)) { el.textContent = "…"; return; }
  const [a, b, c, d, e] = v;
  el.innerHTML = `${qh(a)} · (x ${b.n < 0 ? "− " + qh(qneg(b)) : "+ " + qh(b)})${ES0(c) ? "" : (c.n < 0 ? " − " + qh(qneg(c)) : " + " + qh(c))} = ${expr(d, e)}`;
}

/* INICIO · ¿Cuántas porciones? (inecuación de la kermés) */
function calcularKermes() {
  const pv = leerQ("k-pv"), co = leerQ("k-co"), ga = leerQ("k-ga"), me = leerQ("k-me"), out = document.getElementById("k-res");
  if ([pv, co, ga, me].some(z => z === null || z.n < 0)) { out.innerHTML = err("Escribí números positivos en todos los casilleros."); return; }
  const gan = qres(pv, co);
  if (gan.n <= 0) { out.innerHTML = err("Si el precio de venta no supera el costo, ¡nunca se gana! Probá con otro precio."); return; }
  const r = qsum(me, ga), lim = qdiv(r, gan), n = Math.ceil(qval(lim) - 1e-12);
  out.innerHTML = pasos([
    `Ganancia por porción: ${qh(pv)} − ${qh(co)} = ${qh(gan)}`,
    `Inecuación: ${qh(gan)} · x − ${qh(ga)} ≥ ${qh(me)}`,
    `${qh(gan)} · x ≥ ${qh(r)} → x ≥ ${qh(lim)}${lim.d !== 1 ? " ≈ " + qval(lim).toFixed(2).replace(".", ",") : ""}`,
    `Como las porciones se cuentan con números naturales, hay que vender <b>como mínimo ${fmt(n)} porciones</b>.`]);
}

/* =========================================================
   PÁGINA 1 · Proporciones: (a·x + b) sobre c = (d·x + e) sobre f
   ========================================================= */
function resolverProporcion() {
  const v = ["r-a", "r-b", "r-c", "r-d", "r-e", "r-f"].map(leerQ), out = document.getElementById("r-res");
  if (v.some(z => z === null)) { out.innerHTML = err("Revisá los datos: escribí enteros, decimales o fracciones con barra."); return; }
  const [a, b, c, d, e, f] = v;
  if (ES0(c) || ES0(f)) { out.innerHTML = err("Los denominadores no pueden ser 0."); return; }
  const P = [`Propiedad fundamental (producto de extremos = producto de medios): <b>${qp(f)} · (${expr(a, b)}) = ${qp(c)} · (${expr(d, e)})</b>`];
  const A = qmul(f, a), B = qmul(f, b), C = qmul(c, d), E = qmul(c, e);
  P.push(`Distributiva: <b>${expr(A, B)} = ${expr(C, E)}</b>`);
  const m = qres(A, C), r = qres(E, B);
  P.push(`Juntamos las x en un miembro y los números en el otro: <b>${tx(m) === "0" ? "0" : tx(m)} = ${qh(r)}</b>`);
  if (ES0(m)) { P.push(ES0(r) ? "Igualdad siempre verdadera: <b>infinitas soluciones</b>." : "Igualdad falsa: <b>no tiene solución</b>."); out.innerHTML = pasos(P); return; }
  const x = qdiv(r, m);
  P.push(`Dividimos por ${qp(m)}: <b>x = ${qh(x)}</b>`);
  const n1 = qsum(qmul(a, x), b), n2 = qsum(qmul(d, x), e);
  P.push(`Verificación: ${fracHTML(qh(n1), qh(c))} y ${fracHTML(qh(n2), qh(f))} → ${qh(qdiv(n1, c))} = ${qh(qdiv(n2, f))} ${qeq(qdiv(n1, c), qdiv(n2, f)) ? "✔" : "✘"}`);
  out.innerHTML = pasos(P);
}
function vistaProporcion() {
  const v = ["r-a", "r-b", "r-c", "r-d", "r-e", "r-f"].map(leerQ), el = document.getElementById("r-vista");
  if (!el) return;
  if (v.some(z => z === null)) { el.textContent = "…"; return; }
  const [a, b, c, d, e, f] = v;
  el.innerHTML = `${fracHTML(expr(a, b), qh(c))} = ${fracHTML(expr(d, e), qh(f))}`;
}
function verProporcion() {
  const v = ["f-a", "f-b", "f-c", "f-d"].map(leerQ), out = document.getElementById("f-res");
  if (v.some(z => z === null) || ES0(v[1]) || ES0(v[3])) { out.innerHTML = err("Completá los cuatro números (los denominadores no pueden ser 0)."); return; }
  const [a, b, c, d] = v, p1 = qmul(a, d), p2 = qmul(b, c), si = qeq(p1, p2);
  out.innerHTML = `<p>${fracHTML(qh(a), qh(b))} y ${fracHTML(qh(c), qh(d))}: extremos ${qp(a)} · ${qp(d)} = <b>${qh(p1)}</b>; medios ${qp(b)} · ${qp(c)} = <b>${qh(p2)}</b>.</p>` +
    (si ? `<p class="ok">✔ Forman proporción.</p>` : `<p class="error">✘ No forman proporción: los productos son distintos.</p>`);
}

/* =========================================================
   PÁGINA 2 · Módulo como distancia
   ========================================================= */
function explorarModulo() {
  const a = parseFloat(document.getElementById("m-a").value), d = parseFloat(document.getElementById("m-d").value);
  const fa = v => (v < 0 ? "−" : "") + String(Math.abs(v)).replace(".", ",");
  document.getElementById("m-a-v").textContent = fa(a); document.getElementById("m-d-v").textContent = fa(d);
  const ec = a === 0 ? "|x|" : (a > 0 ? `|x − ${fa(a)}|` : `|x + ${fa(-a)}|`);
  document.getElementById("m-ec").textContent = `${ec} = ${fa(d)}`;
  let extra = `<polygon points="${px(a) - 7},22 ${px(a) + 7},22 ${px(a)},34" fill="#F59E0B"/><text x="${px(a)}" y="16" text-anchor="middle" font-size="12" font-weight="700" fill="#B45309">centro</text>`, txt;
  if (d < 0) txt = `<p class="error">Un módulo es una distancia y nunca es negativo: <b>no hay solución</b>.</p>`;
  else if (d === 0) { extra += punto(a, true); txt = `<p>Distancia 0: el único número es el centro. <b>Una solución: x = ${fa(a)}</b>.</p>`; }
  else {
    const s1 = a - d, s2 = a + d;
    extra += `<path d="M${px(a)} 50 Q${(px(a) + px(s2)) / 2} 6 ${px(s2)} 50" fill="none" stroke="#7C5CC4" stroke-width="2" stroke-dasharray="5 4"/>`;
    extra += `<path d="M${px(a)} 50 Q${(px(a) + px(s1)) / 2} 6 ${px(s1)} 50" fill="none" stroke="#7C5CC4" stroke-width="2" stroke-dasharray="5 4"/>`;
    extra += punto(s1, true) + punto(s2, true);
    const fuera = s1 < RMIN || s2 > RMAX ? " (alguna queda fuera del dibujo)" : "";
    txt = `<p>Los números que están a ${fa(d)} unidades de ${fa(a)}: <b>x = ${fa(s1)}</b> y <b>x = ${fa(s2)}</b>${fuera}. ¡Dos soluciones!</p>`;
  }
  dibujar("m-svg", extra);
  document.getElementById("m-res").innerHTML = txt;
}
function resolverModulo() {
  const v = ["g-m", "g-b", "g-d"].map(leerQ), out = document.getElementById("g-res");
  if (v.some(z => z === null)) { out.innerHTML = err("Revisá los datos: escribí enteros, decimales o fracciones con barra."); return; }
  const [m, b, d] = v;
  if (ES0(m)) { out.innerHTML = err("El número que multiplica a x no puede ser 0."); return; }
  const E = expr(m, b);
  if (d.n < 0) { out.innerHTML = pasos([`|${E}| = ${qh(d)}`, "Un módulo nunca da un número negativo: la ecuación <b>no tiene solución</b>."]); return; }
  if (ES0(d)) { const x = qdiv(qneg(b), m); out.innerHTML = pasos([`|${E}| = 0 solo si ${E} = 0`, `x = <b>${qh(x)}</b> (una sola solución)`]); return; }
  const x1 = qdiv(qres(d, b), m), x2 = qdiv(qres(qneg(d), b), m);
  out.innerHTML = pasos([
    `Caso 1: ${E} = ${qh(d)} → ${tx(m)} = ${qh(qres(d, b))} → <b>x = ${qh(x1)}</b>`,
    `Caso 2: ${E} = ${qh(qneg(d))} → ${tx(m)} = ${qh(qres(qneg(d), b))} → <b>x = ${qh(x2)}</b>`,
    `Verificación: |${qh(qsum(qmul(m, x1), b))}| = ${qh(d)} ✔ y |${qh(qsum(qmul(m, x2), b))}| = ${qh(d)} ✔`]);
}

/* =========================================================
   PÁGINA 3 · Laboratorio de la recta (NOVEDAD) y constructor de intervalos
   ========================================================= */
let LAB = { probados: [] };
function datosLab() {
  const a = leerQ("l-a"), b = leerQ("l-b"), c = leerQ("l-c"), op = document.getElementById("l-op").value;
  if ([a, b, c].some(z => z === null)) return null;
  return { a, b, c, op };
}
function vistaLab() {
  const D = datosLab(), el = document.getElementById("l-vista");
  el.innerHTML = D ? `${expr(D.a, D.b)} ${D.op} ${qh(D.c)}` : "…";
}
function dibujarLab(sol) {
  let extra = "";
  if (sol) extra += banda(sol.izq, sol.der, "#F59E0B");
  LAB.probados.forEach(p => { extra += `<circle cx="${px(p.x)}" cy="${p.ok ? 28 : 72}" r="5" fill="${p.ok ? "#2E9E5B" : "#B42318"}" opacity=".85"/>`; });
  if (sol && sol.extremo !== null) extra += punto(sol.extremo, sol.cerrado, "#1E3A5F");
  dibujar("l-svg", extra);
}
const cumpleQ = (dif, op) => op === "<" ? dif.n < 0 : op === "≤" ? dif.n <= 0 : op === ">" ? dif.n > 0 : dif.n >= 0;
function evalLab(D, xv) { // valor exacto del primer miembro (x es múltiplo de 0,5) y si cumple la inecuación
  const izq = qsum(qmul(D.a, Q(Math.round(xv * 2), 2)), D.b);
  return { izq, ok: cumpleQ(qres(izq, D.c), D.op) };
}
function probarValor(xv) {
  const D = datosLab(), out = document.getElementById("l-fb");
  if (!D) { out.innerHTML = err("Revisá los números de la inecuación."); return; }
  const { izq, ok } = evalLab(D, xv);
  LAB.probados = LAB.probados.filter(p => p.x !== xv); LAB.probados.push({ x: xv, ok });
  const fx = String(xv).replace(".", ",").replace("-", "−");
  out.innerHTML = `Con x = ${fx}, el primer miembro vale ${qh(izq)}. ¿Es cierto que ${qh(izq)} ${D.op} ${qh(D.c)}? ` +
    (ok ? `<span class="ok">Sí ✔ (punto verde arriba)</span>` : `<span class="error">No ✘ (punto rojo abajo)</span>`);
  dibujarLab(null);
}
function barrerLab() {
  const D = datosLab(); if (!D) { document.getElementById("l-fb").innerHTML = err("Revisá los números de la inecuación."); return; }
  LAB.probados = [];
  for (let k = RMIN * 2; k <= RMAX * 2; k++) { const xv = k * 0.5; LAB.probados.push({ x: xv, ok: evalLab(D, xv).ok }); }
  document.getElementById("l-fb").innerHTML = "Probé 41 valores, de −10 a 10 de medio en medio. ¿Ves dónde cambian de color?";
  dibujarLab(null);
}
function solucionLab() {
  const D = datosLab(), out = document.getElementById("l-res");
  if (!D) { out.innerHTML = err("Revisá los números de la inecuación."); return; }
  const P = [];
  const r = qres(D.c, D.b);
  if (!ES0(D.b)) P.push(pasoSR(D.b, `: <b>${tx(D.a) === "0" ? "0" : tx(D.a)} ${D.op} ${qh(r)}</b>`));
  if (ES0(D.a)) {
    const siempre = cumpleQ(qneg(r), D.op);
    P.push(siempre ? `0 ${D.op} ${qh(r)} es verdadero: <b>todos los números son solución</b>, (−∞; +∞).` : `0 ${D.op} ${qh(r)} es falso: <b>no hay solución</b>.`);
    out.innerHTML = pasos(P); dibujarLab(siempre ? { izq: -Infinity, der: Infinity, extremo: null } : null); return;
  }
  let op = D.op; const neg = D.a.n < 0;
  const inv = { "<": ">", ">": "<", "≤": "≥", "≥": "≤" };
  if (neg) op = inv[op];
  const lim = qdiv(r, D.a);
  P.push(`Dividimos por ${qp(D.a)} en los dos miembros${neg ? ' <b style="color:#B42318">¡y como es negativo, invertimos el sentido!</b>' : ""}: <b>x ${op} ${qh(lim)}</b>`);
  const cerrado = op === "≤" || op === "≥", L = qh(lim);
  const intervalo = (op === "<" || op === "≤") ? `(−∞; ${L}${cerrado ? "]" : ")"}` : `${cerrado ? "[" : "("}${L}; +∞)`;
  P.push(`Conjunto solución: <b>${intervalo}</b> ${cerrado ? "(punto lleno: el extremo pertenece)" : "(punto vacío: el extremo no pertenece)"}`);
  const lv = qval(lim);
  out.innerHTML = pasos(P) + (lv < RMIN || lv > RMAX ? "<p>El extremo queda fuera del dibujo, que va de −10 a 10.</p>" : "");
  dibujarLab({ izq: (op === "<" || op === "≤") ? -Infinity : lv, der: (op === "<" || op === "≤") ? lv : Infinity, extremo: lv, cerrado });
}

/* constructor de intervalos */
let RETO_INT = null;
function leerConstructor() {
  const ti = document.getElementById("c-ti").value, td = document.getElementById("c-td").value;
  const vi = parseFloat(document.getElementById("c-vi").value), vd = parseFloat(document.getElementById("c-vd").value);
  const ci = document.getElementById("c-ci").value === "c", cd = document.getElementById("c-cd").value === "c";
  return { izq: ti === "inf" ? -Infinity : vi, der: td === "inf" ? Infinity : vd, ci: ti !== "inf" && ci, cd: td !== "inf" && cd };
}
const fn = v => (v < 0 ? "−" : "") + String(Math.abs(v)).replace(".", ",");
function notacion(I) {
  const a = I.izq === -Infinity ? "(−∞" : (I.ci ? "[" : "(") + fn(I.izq);
  const b = I.der === Infinity ? "+∞)" : fn(I.der) + (I.cd ? "]" : ")");
  return `${a}; ${b}`;
}
function desigualdad(I) {
  if (I.izq === -Infinity && I.der === Infinity) return "todos los números reales";
  if (I.izq === -Infinity) return `x ${I.cd ? "≤" : "<"} ${fn(I.der)}`;
  if (I.der === Infinity) return `x ${I.ci ? "≥" : ">"} ${fn(I.izq)}`;
  return `${fn(I.izq)} ${I.ci ? "≤" : "<"} x ${I.cd ? "≤" : "<"} ${fn(I.der)}`;
}
function construir() {
  const I = leerConstructor(), out = document.getElementById("c-res");
  document.getElementById("c-vi").disabled = document.getElementById("c-ci").disabled = document.getElementById("c-ti").value === "inf";
  document.getElementById("c-vd").disabled = document.getElementById("c-cd").disabled = document.getElementById("c-td").value === "inf";
  if (Number.isNaN(I.izq) || Number.isNaN(I.der)) { out.innerHTML = err("Escribí un número en cada extremo (o elegí infinito)."); dibujar("c-svg", ""); return null; }
  if (Number.isFinite(I.izq) && Number.isFinite(I.der) && I.izq >= I.der) { out.innerHTML = err("El extremo izquierdo tiene que ser menor que el derecho."); dibujar("c-svg", ""); return null; }
  let extra = banda(I.izq, I.der, "#0E7C7B");
  if (Number.isFinite(I.izq)) extra += punto(I.izq, I.ci, "#1E3A5F");
  if (Number.isFinite(I.der)) extra += punto(I.der, I.cd, "#1E3A5F");
  dibujar("c-svg", extra);
  out.innerHTML = `<p class="resultado">Intervalo: ${notacion(I)} &nbsp;·&nbsp; Desigualdad: ${desigualdad(I)}</p>`;
  return I;
}
function nuevoRetoIntervalo() {
  const t = al(0, 2); let I;
  if (t === 0) { const a = al(-7, 2), b = a + al(2, 6); I = { izq: a, der: b, ci: Math.random() < 0.5, cd: Math.random() < 0.5 }; }
  else if (t === 1) I = { izq: -Infinity, der: al(-6, 6), ci: false, cd: Math.random() < 0.5 };
  else I = { izq: al(-6, 6), der: Infinity, ci: Math.random() < 0.5, cd: false };
  RETO_INT = I;
  document.getElementById("c-reto").innerHTML = `🎯 Construí el intervalo que corresponde a: <b>${desigualdad(I)}</b>`;
  document.getElementById("c-fb").textContent = "";
}
function comprobarReto() {
  const fb = document.getElementById("c-fb");
  if (!RETO_INT) { fb.textContent = "Primero pedí un reto."; return; }
  const I = construir(); if (!I) return;
  const R = RETO_INT, ok = I.izq === R.izq && I.der === R.der && I.ci === R.ci && I.cd === R.cd;
  if (ok) { fb.innerHTML = `<span class="ok">¡Correcto! ${notacion(R)} ✔</span>`; festejar(mezclar(FRASES)[0]); }
  else fb.innerHTML = `<span class="error">Todavía no. Revisá los extremos y si cada uno es lleno (≤, ≥) o vacío (<, >).</span>`;
}

/* =========================================================
   PÁGINA 3 · La balanza de las ofertas (NOVEDAD v3): A cobra fa + pa·x y B cobra fb + pb·x, el de menor precio por unidad tiene el mayor monto fijo
   ========================================================= */
const OFERTAS = [
  { t: "Imprimir los talonarios de la rifa", u: "Talonarios", s: "talonarios", fa: 2000, pa: 900, fb: 6000, pb: 500, max: 20 },
  { t: "Alquilar el equipo de sonido", u: "Horas", s: "horas", fa: 11000, pa: 1500, fb: 5000, pb: 3000, max: 10 },
  { t: "Un flete para llevar las mesas", u: "Kilómetros", s: "kilómetros", fa: 1500, pa: 800, fb: 3300, pb: 500, max: 14 },
  { t: "Estampar las remeras del curso", u: "Remeras", s: "remeras", fa: 30000, pa: 7500, fb: 0, pb: 9000, max: 40 },
];
let OF = 0;
const pesos = n => "$" + fmtN(n);
const totalA = (o, x) => o.fa + o.pa * x, totalB = (o, x) => o.fb + o.pb * x;
const kOferta = o => (o.fb - o.fa) / (o.pa - o.pb);
const ganaOferta = o => (o.pa < o.pb ? "A" : "B"); // conviene cuando la cantidad es grande
const tarifa = (f, p) => (f ? pesos(f) + " fijos más " : "") + pesos(p) + " por unidad" + (f ? "" : ", sin monto fijo");
function mostrarOferta() {
  const o = OFERTAS[OF], r = document.getElementById("o-x");
  document.getElementById("o-caso").innerHTML = `${o.t}<br>A: ${tarifa(o.fa, o.pa)}<br>B: ${tarifa(o.fb, o.pb)}`;
  document.getElementById("o-uni").textContent = o.u;
  r.max = o.max; r.value = 1;
  document.getElementById("o-k").value = ""; document.getElementById("o-c").value = "";
  document.getElementById("o-cfb").textContent = ""; document.getElementById("o-res").innerHTML = "";
  moverOferta();
}
function moverOferta() {
  const o = OFERTAS[OF], x = parseInt(document.getElementById("o-x").value, 10), a = totalA(o, x), b = totalB(o, x);
  document.getElementById("o-x-v").textContent = x;
  document.getElementById("o-ta").textContent = pesos(a); document.getElementById("o-tb").textContent = pesos(b);
  const ext = Math.max(Math.abs(o.fa - o.fb), Math.abs(totalA(o, o.max) - totalB(o, o.max)));
  const ang = a === b ? 0 : Math.sign(b - a) * (3 + 11 * Math.abs(b - a) / ext); // positivo: baja el plato de B
  const g = ang * Math.PI / 180, L = 120, cx = 200, cy = 48;
  const plato = (lado, letra, color) => {
    const X = cx + lado * L * Math.cos(g), Y = cy + lado * L * Math.sin(g);
    return `<path d="M${X} ${Y} L${X - 38} ${Y + 62} M${X} ${Y} L${X + 38} ${Y + 62}" stroke="#64748B" stroke-width="2" fill="none"/>` +
      `<path d="M${X - 46} ${Y + 62} H${X + 46} Q${X} ${Y + 90} ${X - 46} ${Y + 62}Z" fill="${color}"/>` +
      `<text x="${X}" y="${Y + 54}" text-anchor="middle" font-size="26" font-weight="800" fill="#1E3A5F">${letra}</text>`;
  };
  document.getElementById("o-svg").innerHTML =
    `<path d="M200 48 V172 M150 174 H250" stroke="#1E3A5F" stroke-width="7" stroke-linecap="round"/>` +
    `<line x1="${cx - L * Math.cos(g)}" y1="${cy - L * Math.sin(g)}" x2="${cx + L * Math.cos(g)}" y2="${cy + L * Math.sin(g)}" stroke="#1E3A5F" stroke-width="6" stroke-linecap="round"/>` +
    `<circle cx="200" cy="48" r="8" fill="#1E3A5F"/>` + plato(-1, "A", "#F59E0B") + plato(1, "B", "#0E7C7B");
  document.getElementById("o-fb").innerHTML = a === b
    ? `<b>Equilibrio:</b> ${pesos(a)} = ${pesos(b)}. Los dos cobran lo mismo.`
    : `La balanza baja del lado más caro: ${pesos(a)} ${a > b ? "&gt;" : "&lt;"} ${pesos(b)}. <b>Conviene ${a > b ? "B" : "A"}</b>.`;
}
function comprobarOferta() {
  const o = OFERTAS[OF], k = leerQ("o-k"), c = document.getElementById("o-c").value, fb = document.getElementById("o-cfb");
  if (k === null || !c) { fb.innerHTML = err("Escribí un número y elegí un comercio."); return; }
  const bienK = qval(k) === kOferta(o), bienC = c === ganaOferta(o);
  if (bienK && bienC) { fb.innerHTML = `<span class="ok">¡Correcto! Con ${kOferta(o)} cobran lo mismo y con más conviene ${ganaOferta(o)} ✔</span>`; festejar(mezclar(FRASES)[0]); return; }
  fb.innerHTML = `<span class="error">${bienK ? "El equilibrio está bien. Mové la cantidad un lugar más y mirá qué plato baja: ese es el más caro." : "Todavía no: con esa cantidad los dos no cobran lo mismo. Probala en la balanza o planteá la ecuación."}</span>`;
}
function planteoOferta() {
  const o = OFERTAS[OF], k = kOferta(o), W = ganaOferta(o), Z = W === "A" ? "B" : "A";
  const caro = W === "A" ? [o.fb, o.pb] : [o.fa, o.pa], gana = W === "A" ? [o.fa, o.pa] : [o.fb, o.pb]; // [fijo, por unidad]
  const ex = t => `${t[0] ? fmtN(t[0]) + " + " : ""}${fmtN(t[1])}x`, dp = fmtN(caro[1] - gana[1]), df = fmtN(gana[0] - caro[0]);
  document.getElementById("o-res").innerHTML = pasos([
    `<b>Equilibrio (ecuación):</b> ${ex(caro)} = ${ex(gana)}`,
    `Restamos ${fmtN(gana[1])}x${caro[0] ? " y " + fmtN(caro[0]) : ""} en los dos miembros: ${dp}x = ${df} → <b>x = ${k}</b>`,
    `<b>Conviene ${W} (inecuación):</b> ${Z} tiene que ser más caro que ${W}: ${ex(caro)} &gt; ${ex(gana)} → ${dp}x &gt; ${df} → <b>x &gt; ${k}</b>, es decir, (${k}; +∞)`,
    `Interpretación: con menos de ${k} ${o.s} conviene ${Z}, con ${k} da lo mismo y con más de ${k} conviene ${W}.`]);
}

/* =========================================================
   PÁGINA 4 · Tarjetas de repaso con cajas (sistema de Leitner)
   ========================================================= */
const F = fracHTML;
const TARJETAS = [
  ["¿Qué dice la propiedad uniforme?", "Si hacemos la misma operación en los dos miembros de una igualdad, la igualdad se mantiene."],
  ["Resolvé: 2 · (x − 3) = 8", "x − 3 = 4 → <b>x = 7</b>"],
  [`¿Por qué número conviene multiplicar en ${F("x", "4")} + ${F("x", "6")} = 5?`, "Por 12, el mínimo común múltiplo de 4 y 6: 3x + 2x = 60 → <b>x = 12</b>"],
  [`Propiedad fundamental de ${F("a", "b")} = ${F("c", "d")}`, "El producto de los extremos es igual al producto de los medios: <b>a · d = b · c</b>"],
  [`Resolvé: ${F("x", "6")} = ${F("4", "8")}`, "8x = 24 → <b>x = 3</b>"],
  ["¿Qué significa |x − 4| = 6?", "Buscamos los números que están a 6 unidades del 4: <b>x = 10 y x = −2</b>"],
  ["¿Cuántas soluciones tiene |x| = −1?", "<b>Ninguna</b>: el módulo es una distancia y nunca es negativo."],
  ["¿Cuándo se invierte el sentido de una desigualdad?", "Cuando multiplicamos o dividimos los dos miembros por un <b>número negativo</b>."],
  ["Resolvé: −3x ≤ 12", "Dividimos por −3 e invertimos: <b>x ≥ −4</b>, es decir, [−4; +∞)"],
  ["¿Qué indica un punto vacío en la recta?", "Que ese extremo <b>no pertenece</b> al intervalo (se usa paréntesis)."],
  ["Escribí como intervalo: −2 < x ≤ 5", "<b>(−2; 5]</b>"],
  ["\"Como mínimo 30\" se escribe…", "<b>x ≥ 30</b> (30 incluido)"],
];
let CAJAS = [], ACTUAL = -1;
function iniciarTarjetas() { CAJAS = TARJETAS.map(() => 1); ACTUAL = -1; siguienteTarjeta(); }
function siguienteTarjeta() {
  const min = Math.min(...CAJAS);
  const cont = document.getElementById("t-carta");
  actualizarCajas();
  if (min === 3) { cont.innerHTML = `<div class="cara">🏆 ¡Todas las tarjetas llegaron a la caja 3! Repasaste todo el tema.</div>`; festejar("¡Tema repasado! 🏆"); document.getElementById("t-botones").style.display = "none"; return; }
  let cand = CAJAS.map((c, i) => [c, i]).filter(p => p[0] === min && p[1] !== ACTUAL).map(p => p[1]);
  if (!cand.length) cand = CAJAS.map((c, i) => [c, i]).filter(p => p[0] === min).map(p => p[1]);
  ACTUAL = mezclar(cand)[0];
  cont.classList.remove("girada");
  cont.innerHTML = `<div class="cara frente"><small>Caja ${CAJAS[ACTUAL]} · Pregunta</small><p>${TARJETAS[ACTUAL][0]}</p><button class="btn sec" id="t-girar">🔄 Girar la tarjeta</button></div>`;
  document.getElementById("t-girar").onclick = girarTarjeta;
  document.getElementById("t-botones").style.display = "none";
}
function girarTarjeta() {
  const cont = document.getElementById("t-carta");
  cont.classList.add("girada");
  cont.innerHTML = `<div class="cara dorso"><small>Respuesta</small><p>${TARJETAS[ACTUAL][1]}</p></div>`;
  document.getElementById("t-botones").style.display = "flex";
}
function responderTarjeta(sabia) {
  CAJAS[ACTUAL] = sabia ? Math.min(3, CAJAS[ACTUAL] + 1) : 1;
  siguienteTarjeta();
}
function actualizarCajas() {
  for (let k = 1; k <= 3; k++) { const el = document.getElementById("t-caja" + k); if (el) el.textContent = CAJAS.filter(c => c === k).length; }
}

/* ---------- autoevaluación: convierte {a/b} en fracciones apiladas antes de armar el quiz ---------- */
function apilarQuiz() {
  if (!window.QUIZ) return;
  const re = /\{([^{}\/]+)\/([^{}]+)\}/g, f = s => String(s).replace(re, (m, a, b) => fracHTML(a, b));
  window.QUIZ = window.QUIZ.map(p => ({ q: f(p.q), ops: p.ops.map(f), pista: f(p.pista) }));
}

/* ---------- arranque ---------- */
function on(id, ev, fnc) { const el = document.getElementById(id); if (el) el.addEventListener(ev, fnc); }
function iniciarTema() {
  apilarQuiz();
  if (document.getElementById("p-calc")) {
    ["p-a", "p-b", "p-c", "p-d", "p-e"].forEach(id => on(id, "input", vistaParentesis));
    on("p-calc", "click", resolverParentesis); vistaParentesis();
    on("k-calc", "click", calcularKermes);
  }
  if (document.getElementById("r-calc")) {
    ["r-a", "r-b", "r-c", "r-d", "r-e", "r-f"].forEach(id => on(id, "input", vistaProporcion));
    on("r-calc", "click", resolverProporcion); vistaProporcion();
    on("f-calc", "click", verProporcion);
  }
  if (document.getElementById("m-svg")) {
    on("m-a", "input", explorarModulo); on("m-d", "input", explorarModulo); explorarModulo();
    on("g-calc", "click", resolverModulo);
  }
  if (document.getElementById("l-svg")) {
    ["l-a", "l-b", "l-c", "l-op"].forEach(id => on(id, "input", () => { LAB.probados = []; vistaLab(); dibujarLab(null); document.getElementById("l-res").innerHTML = ""; }));
    on("l-x", "input", () => { document.getElementById("l-x-v").textContent = String(document.getElementById("l-x").value).replace(".", ",").replace("-", "−"); });
    on("l-probar", "click", () => probarValor(parseFloat(document.getElementById("l-x").value)));
    on("l-barrer", "click", barrerLab); on("l-sol", "click", solucionLab);
    on("l-limpiar", "click", () => { LAB.probados = []; dibujarLab(null); document.getElementById("l-res").innerHTML = ""; document.getElementById("l-fb").textContent = ""; });
    vistaLab(); dibujarLab(null);
    ["c-ti", "c-td", "c-vi", "c-vd", "c-ci", "c-cd"].forEach(id => on(id, "input", construir));
    on("c-nuevo", "click", nuevoRetoIntervalo); on("c-comprobar", "click", comprobarReto); construir();
  }
  if (document.getElementById("o-svg")) {
    on("o-x", "input", moverOferta); on("o-ok", "click", comprobarOferta); on("o-sol", "click", planteoOferta);
    on("o-otro", "click", () => { OF = (OF + 1) % OFERTAS.length; mostrarOferta(); }); mostrarOferta();
  }
  if (document.getElementById("t-carta")) {
    on("t-si", "click", () => responderTarjeta(true)); on("t-no", "click", () => responderTarjeta(false));
    on("t-reiniciar", "click", () => { document.getElementById("t-botones").style.display = "none"; iniciarTarjetas(); });
    iniciarTarjetas();
  }
}
