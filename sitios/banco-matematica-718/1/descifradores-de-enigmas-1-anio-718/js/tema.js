/* tema.js · Descifradores de enigmas (1° año · Escuela 718)
   Simuladores: balanza manipulable (inicio), traductor y tarjetas (página 1), taller de pasos, resolvedor y desafíos (página 2),
   explorador de perímetros (página 3), fábrica de enigmas (página 4).
   Usa de comun.js: fmt, al, mezclar, festejar, FRASES. */

const $ = id => document.getElementById(id);
const ax = (a, v = "x") => (a === 1 ? v : `${a}${v}`);
function entero(id, min = 0, max = 1e7) {
  const el = $(id); if (!el) return null;
  const t = String(el.value).trim();
  if (!/^\d+$/.test(t)) return null;
  const v = parseInt(t, 10);
  return v >= min && v <= max ? v : null;
}
const num = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0"); // miles con espacio, como en el resto del sitio
const miles = t => String(t).replace(/\d{4,}/g, num);
function miembro(c, p) { // c cajas y p pesas → texto
  if (c === 0) return String(p);
  return p === 0 ? ax(c) : `${ax(c)} + ${p}`;
}

/* ============ 1. BALANZA MANIPULABLE (index) ============ */
const BAL = { L: { c: 1, p: 1 }, R: { c: 0, p: 6 }, x: 5, pasos: [], inc: 0, bloqueada: false };
function nuevaBalanza() {
  const nivel = $("bal-nivel") ? $("bal-nivel").value : "1";
  let a, b, c, x, d;
  do {
    x = al(1, 6);
    if (nivel === "1") { a = al(1, 4); c = 0; b = a === 1 ? al(1, 8) : al(0, 6); }
    else { a = al(2, 5); c = al(1, a - 1); b = al(0, 6); }
    d = (a - c) * x + b;
  } while (d > 24 || d < 1 || (a === 1 && b === 0 && c === 0));
  BAL.L = { c: a, p: b }; BAL.R = { c, p: d }; BAL.x = x; BAL.pasos = []; BAL.inc = 0; BAL.bloqueada = false;
  $("bal-fb").innerHTML = ""; $("bal-x").value = "";
  dibujarBalanza(0);
}
function pesoLado(s) { return s.c * BAL.x + s.p; }
function filasPlatillo(s, cx, baseY) {
  let h = "", x0 = cx - 72, y = baseY - 2, porPiso = s.c > 3 ? 3 : 4; // con 4 o 5 cajas, pisos de 3: queda lugar para las pesas
  for (let i = 0; i < s.c; i++) {
    const col = i % porPiso, fila = Math.floor(i / porPiso);
    const X = x0 + col * 30, Y = y - 28 - fila * 30;
    h += `<rect x="${X}" y="${Y}" width="27" height="27" rx="3" fill="#F59E0B" stroke="#1E3A5F" stroke-width="2"/><text x="${X + 13.5}" y="${Y + 19}" text-anchor="middle" font-size="16" font-weight="800" fill="#1E3A5F">x</text>`;
  }
  const inicio = s.c ? Math.min(s.c, porPiso) * 30 : 0;
  const porFila = Math.max(1, Math.floor((146 - inicio) / 15));
  for (let k = 0; k < s.p; k++) {
    const col = k % porFila, fila = Math.floor(k / porFila);
    h += `<rect x="${x0 + inicio + col * 15}" y="${y - 14 - fila * 15}" width="13" height="13" fill="#0E7C7B" stroke="#1E3A5F" stroke-width="1"/>`;
  }
  return h;
}
function dibujarBalanza(inclinacion) {
  const ang = Math.max(-12, Math.min(12, inclinacion)); // grados (+ baja la izquierda)
  const rad = ang * Math.PI / 180, dx = 140 * Math.cos(rad), dy = 140 * Math.sin(rad);
  const Lx = 200 - dx, Ly = 70 + dy, Rx = 200 + dx, Ry = 70 - dy;
  $("balanza").innerHTML = `<svg viewBox="-30 0 460 270" role="img" aria-label="Balanza: ${miembro(BAL.L.c, BAL.L.p)} en el platillo izquierdo y ${miembro(BAL.R.c, BAL.R.p)} en el derecho">
    <polygon points="185,250 215,250 200,70" fill="#CBD5E1" stroke="#1E3A5F" stroke-width="3"/>
    <line x1="${Lx}" y1="${Ly}" x2="${Rx}" y2="${Ry}" stroke="#1E3A5F" stroke-width="7" stroke-linecap="round"/>
    <g><path d="M${Lx} ${Ly} L${Lx - 75} ${Ly + 120} M${Lx} ${Ly} L${Lx + 75} ${Ly + 120}" stroke="#94A3B8" stroke-width="1.5"/>
    <rect x="${Lx - 78}" y="${Ly + 120}" width="156" height="6" rx="3" fill="#1E3A5F"/>${filasPlatillo(BAL.L, Lx, Ly + 120)}</g>
    <g><path d="M${Rx} ${Ry} L${Rx - 75} ${Ry + 120} M${Rx} ${Ry} L${Rx + 75} ${Ry + 120}" stroke="#94A3B8" stroke-width="1.5"/>
    <rect x="${Rx - 78}" y="${Ry + 120}" width="156" height="6" rx="3" fill="#1E3A5F"/>${filasPlatillo(BAL.R, Rx, Ry + 120)}</g>
    <circle cx="200" cy="70" r="6" fill="#1E3A5F"/></svg>`;
  $("bal-ec").textContent = `${miembro(BAL.L.c, BAL.L.p)} = ${miembro(BAL.R.c, BAL.R.p)}`;
  $("bal-pasos").innerHTML = BAL.pasos.map(p => `<li>${p}</li>`).join("");
}
function accionBalanza(tipo) {
  if (BAL.bloqueada) return;
  const L = BAL.L, R = BAL.R, fb = $("bal-fb");
  const antes = `${miembro(L.c, L.p)} = ${miembro(R.c, R.p)}`;
  if (tipo === "pesa") {
    if (L.p < 1 || R.p < 1) { fb.innerHTML = `<span class="error">No se puede: algún platillo no tiene pesas sueltas.</span>`; return; }
    L.p--; R.p--; BAL.pasos.push(`Saco 1 pesa de cada platillo: ${miembro(L.c, L.p)} = ${miembro(R.c, R.p)}`);
  } else if (tipo === "caja") {
    if (L.c < 1 || R.c < 1) { fb.innerHTML = `<span class="error">No se puede: algún platillo no tiene cajas.</span>`; return; }
    L.c--; R.c--; BAL.pasos.push(`Saco 1 caja de cada platillo: ${miembro(L.c, L.p)} = ${miembro(R.c, R.p)}`);
  } else if (tipo === "dividir") {
    const n = entero("bal-n", 2, 9);
    if (n === null) { fb.innerHTML = `<span class="error">Escribí un número entre 2 y 9 para repartir.</span>`; return; }
    if ([L.c, L.p, R.c, R.p].some(v => v % n !== 0)) { fb.innerHTML = `<span class="error">No se puede repartir en ${n} grupos iguales: alguna cantidad no es múltiplo de ${n}.</span>`; return; }
    L.c /= n; L.p /= n; R.c /= n; R.p /= n;
    BAL.pasos.push(`Reparto cada platillo en ${n} partes iguales y me quedo con una: ${miembro(L.c, L.p)} = ${miembro(R.c, R.p)}`);
  } else if (tipo === "trampa") { // un solo platillo: se desequilibra y vuelve
    const lado = L.p > 0 ? L : (R.p > 0 ? R : null);
    if (!lado) { fb.innerHTML = `<span class="error">No quedan pesas sueltas para probar.</span>`; return; }
    lado.p--; BAL.bloqueada = true; dibujarBalanza(lado === L ? -10 : 10);
    fb.innerHTML = `<span class="error">⚠️ ¡Se desequilibró! Si sacás algo de un solo platillo, ya no hay igualdad. Por eso, en una ecuación, lo que hacemos en un miembro lo hacemos también en el otro.</span>`;
    setTimeout(() => { lado.p++; BAL.bloqueada = false; dibujarBalanza(0); }, 2200);
    return;
  }
  fb.innerHTML = "";
  dibujarBalanza(0);
  const sola = (L.c === 1 && L.p === 0 && R.c === 0) || (R.c === 1 && R.p === 0 && L.c === 0);
  if (sola) {
    fb.innerHTML = `<span class="ok">🎉 ¡Caja sola! x = ${BAL.x}. Verificá en la ecuación original reemplazando x por ${BAL.x}.</span>`;
    festejar(FRASES[al(0, FRASES.length - 1)]);
  }
  if (antes === $("bal-ec").textContent) BAL.pasos.pop();
}
function adivinarBalanza() {
  const v = entero("bal-x", 0, 100), fb = $("bal-fb");
  if (v === null) { fb.innerHTML = `<span class="error">Escribí un número natural.</span>`; return; }
  fb.innerHTML = v === BAL.x ? `<span class="ok">✔ ¡Correcto! Cada caja pesa ${v} kg.</span>` : `<span class="error">✘ Con x = ${v} los platillos no pesan lo mismo (${pesoLado2(BAL.L, v)} kg y ${pesoLado2(BAL.R, v)} kg). Seguí sacando lo mismo de los dos lados.</span>`;
  if (v === BAL.x) festejar("¡Descifrado! 🔓");
}
function pesoLado2(s, v) { return s.c * v + s.p; }
function iniciarBalanza() {
  if (!$("balanza")) return;
  $("bal-nuevo").onclick = nuevaBalanza;
  $("bal-pesa").onclick = () => accionBalanza("pesa");
  $("bal-caja").onclick = () => accionBalanza("caja");
  $("bal-div").onclick = () => accionBalanza("dividir");
  $("bal-trampa").onclick = () => accionBalanza("trampa");
  $("bal-ver").onclick = adivinarBalanza;
  $("bal-nivel").onchange = nuevaBalanza;
  nuevaBalanza();
}

/* ============ 2. TRADUCTOR (página 1) ============ */
const OPS = {
  mas: { txt: n => `le sumé ${num(n)}`, sim: (e, n, comp) => `${e} + ${num(n)}`, f: (v, n) => v + n },
  menos: { txt: n => `le resté ${num(n)}`, sim: (e, n) => `${e} − ${num(n)}`, f: (v, n) => v - n },
  por: { txt: n => n === 2 ? "lo dupliqué" : n === 3 ? "lo tripliqué" : `lo multipliqué por ${num(n)}`, sim: (e, n, comp) => comp ? `${num(n)} · (${e})` : ax(n), f: (v, n) => v * n },
  div: { txt: n => n === 2 ? "calculé su mitad" : `lo dividí por ${num(n)}`, sim: (e, n, comp) => comp ? `(${e}) : ${num(n)}` : `x : ${num(n)}`, f: (v, n) => v / n },
};
function construirExpresion(lista) { // lista de [op, n]; devuelve {sim, txt}
  let e = "x", compuesto = false, partes = [];
  lista.forEach(([op, n]) => { e = OPS[op].sim(e, n, compuesto); compuesto = true; partes.push(OPS[op].txt(n)); });
  return { sim: e, txt: "Pensé un número, " + partes.join(" y al resultado ") };
}
function iniciarTraductor() {
  if (!$("tr-calc")) return;
  $("tr-calc").onclick = () => {
    const op1 = $("tr-op1").value, op2 = $("tr-op2").value, n1 = entero("tr-n1", 1, 1000), n2 = entero("tr-n2", 1, 1000), v = entero("tr-v", 0, 10000);
    const out = $("tr-res");
    if (n1 === null || (op2 !== "nada" && n2 === null) || v === null) { out.innerHTML = `<p class="error">Completá los números (naturales, el que opera desde 1).</p>`; return; }
    const lista = [[op1, n1]]; if (op2 !== "nada") lista.push([op2, n2]);
    const E = construirExpresion(lista);
    let r = v, ok = true;
    lista.forEach(([op, n]) => { r = OPS[op].f(r, n); if (!Number.isInteger(r) || r < 0) ok = false; });
    out.innerHTML = `<p><b>Lenguaje coloquial:</b> ${E.txt}.</p><p class="resultado">Lenguaje simbólico: ${E.sim}</p>` +
      (ok ? `<p>Si el número pensado es <b>${num(v)}</b>, se obtiene <b>${num(r)}</b>.</p>` : `<p class="error">Con ${num(v)} el resultado no es un número natural: probá con otro número.</p>`);
  };
  $("tr-calc").click();
  // tarjetas de repaso
  const T = [["El doble de un número", "2x"], ["El triple de un número, aumentado en 4", "3x + 4"], ["La mitad de un número", "x : 2"],
    ["El siguiente de un número", "x + 1"], ["El anterior de un número", "x − 1"], ["Un número disminuido en 10", "x − 10"],
    ["El cuadrado de un número", "x²"], ["El doble del siguiente de un número", "2 · (x + 1)"], ["La suma de un número y su doble", "x + 2x = 3x"],
    ["El triple de la suma entre un número y 5", "3 · (x + 5)"], ["Un número aumentado en su mitad", "x + x : 2"], ["La suma de dos números consecutivos", "x + (x + 1)"]];
  let mazo = mezclar(T), i = 0, sabidas = 0, fin = false;
  const card = $("tj-card");
  const mostrar = () => {
    card.classList.remove("girada");
    card.innerHTML = `<span class="tj-lado">Lenguaje coloquial</span><span class="tj-texto">${mazo[i][0]}</span><span class="tj-ayuda">Pensá cómo se escribe y tocá la tarjeta</span>`;
    $("tj-cont").textContent = `Tarjeta ${i + 1} de ${mazo.length} · Ya sabías ${sabidas}`;
  };
  const girar = () => {
    card.classList.add("girada");
    card.innerHTML = `<span class="tj-lado">Lenguaje simbólico</span><span class="tj-texto">${mazo[i][1]}</span><span class="tj-ayuda">${mazo[i][0]}</span>`;
  };
  card.onclick = () => fin ? null : (card.classList.contains("girada") ? mostrar() : girar());
  card.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); card.onclick(); } };
  const siguiente = sabia => {
    if (fin) return;
    if (!card.classList.contains("girada")) { girar(); return; }
    if (!sabia) mazo.push(mazo[i]); else if (i < T.length) sabidas++; // solo cuenta la primera vuelta
    i++;
    if (i >= mazo.length) {
      fin = true;
      card.innerHTML = `<span class="tj-texto">¡Terminaste el mazo! 🦊</span><span class="tj-ayuda">Las que marcaste \"Repasar\" volvieron a aparecer al final.</span>`;
      $("tj-cont").textContent = `Sabías ${sabidas} de ${T.length} a la primera.`;
      if (sabidas >= 9) festejar("¡Traductor experto! 🗣️");
      return;
    }
    mostrar();
  };
  $("tj-si").onclick = () => siguiente(true);
  $("tj-no").onclick = () => siguiente(false);
  $("tj-otra").onclick = () => { mazo = mezclar(T); i = 0; sabidas = 0; fin = false; mostrar(); };
  mostrar();
}

/* ============ 3. RESOLVEDOR PASO A PASO (página 2) ============ */
// Forma general: a · (x + b) + c = d · x + e  (con a ≥ 1; si a = 1 no hay paréntesis) - todo natural.
function resolverPaso(a, b, c, d, e) {
  const P = [];
  const cerrar = x => { // solución y verificación en los dos miembros
    P.push(`<b>x = ${x}</b>`);
    const i = a * (x + b) + c, dd = d * x + e;
    const m1 = (a === 1 ? `${x}${b ? " + " + b : ""}` : b ? `${a} · (${x} + ${b})` : `${a} · ${x}`) + (c ? " + " + c : "");
    const m2 = d ? (d === 1 ? `${x}` : `${d} · ${x}`) + (e ? " + " + e : "") : `${e}`;
    const con = (t, v) => (t === `${v}` ? t : `${t} = ${v}`);
    P.push(`Verificación: primer miembro: ${con(m1, i)}; segundo miembro: ${con(m2, dd)} ${i === dd ? "✔" : "✘"}`);
    return { pasos: P, x };
  };
  const izq0 = a === 1 ? (b ? `x + ${b}` : "x") : (b ? `${a} · (x + ${b})` : `${a}x`);
  let ec = `${izq0}${c ? " + " + c : ""} = ${d ? ax(d) + (e ? " + " + e : "") : e}`;
  P.push(`Ecuación: <b>${ec}</b>`);
  let A = a, B = a * b + c; // A·x + B = d·x + e
  if (a !== 1 && b) P.push(`Aplico la propiedad distributiva: ${a} · x + ${a} · ${b} = ${a}x + ${a * b}`);
  if (a !== 1 && b && c) P.push(`Junto los números del primer miembro: ${a * b} + ${c} = ${B}`);
  if ((a !== 1 && b) || (b && c)) P.push(`Queda: ${ax(A)}${B ? " + " + B : ""} = ${d ? ax(d) + (e ? " + " + e : "") : e}`);
  if (d === A) return { error: B === e ? "Los dos miembros son iguales: cualquier número es solución. No es un enigma con una sola respuesta." : "Hay la misma cantidad de x en los dos miembros, pero los números son distintos: esta ecuación no tiene solución." };
  const invertida = d > A; // hay más x en el segundo miembro: las x quedan de ese lado
  if (invertida) {
    if (B < e) return { error: "Con estos números la solución no es un número natural. Probá con otros valores." };
    const C = d - A, N = B - e;
    P.push(`Resto ${ax(A)} en los dos miembros (pasaje de términos): ${B} = ${ax(C)}${e ? " + " + e : ""}`);
    if (e) P.push(`Resto ${e} en los dos miembros: ${N} = ${ax(C)}`);
    if (N % C !== 0) return { error: `${N} no es múltiplo de ${C}: la solución no es un número natural. Probá con otros valores.` };
    if (C !== 1) P.push(`Divido por ${C} en los dos miembros: ${N} : ${C} = x`);
    return cerrar(N / C);
  }
  if (d) { A -= d; P.push(`Resto ${ax(d)} en los dos miembros (pasaje de términos): ${ax(A)}${B ? " + " + B : ""} = ${e}`); }
  if (B > e) return { error: "Con estos números la solución no es un número natural. Probá con otros valores." };
  let R = e;
  if (B) { R = e - B; P.push(`Resto ${B} en los dos miembros: ${ax(A)} = ${R}`); }
  if (R % A !== 0) return { error: `${R} no es múltiplo de ${A}: la solución no es un número natural. Probá con otros valores.` };
  if (A !== 1) P.push(`Divido por ${A} en los dos miembros: x = ${R} : ${A}`);
  return cerrar(R / A);
}
function iniciarResolvedor() {
  if (!$("rs-calc")) return;
  const vista = () => {
    const v = ["a", "b", "c", "d", "e"].map(k => entero("rs-" + k, k === "a" ? 1 : 0, 100000));
    if (v.some(n => n === null)) { $("rs-vista").textContent = "-"; return null; }
    const [a, b, c, d, e] = v;
    const izq = a === 1 ? (b ? `x + ${b}` : "x") : (b ? `${a} · (x + ${b})` : `${a}x`);
    $("rs-vista").textContent = miles(`${izq}${c ? " + " + c : ""} = ${d ? ax(d) + (e ? " + " + e : "") : e}`);
    return v;
  };
  ["a", "b", "c", "d", "e"].forEach(k => $("rs-" + k).addEventListener("input", vista));
  $("rs-calc").onclick = () => {
    const v = vista(), out = $("rs-res");
    if (!v) { out.innerHTML = `<p class="error">Escribí números naturales en todos los casilleros (a desde 1).</p>`; return; }
    const r = resolverPaso(...v);
    out.innerHTML = miles(r.error ? `<p class="error">${r.error}</p>` : `<ol class="pasos">${r.pasos.map(p => `<li>${p}</li>`).join("")}</ol>`);
  };
  vista(); $("rs-calc").click();
  // desafíos con niveles
  let actual = null, racha = 0;
  const generar = () => {
    const nv = $("ds-nivel").value; let a, b, c, d, e, x = al(2, 12), txt;
    if (nv === "1") { const k = al(0, 1); if (k) { a = al(2, 9); txt = `${a}x = ${a * x}`; } else { b = al(5, 40); txt = `x + ${b} = ${x + b}`; } }
    else if (nv === "2") { a = al(2, 8); b = al(1, 20); const m = al(0, 1); txt = m ? `${a}x + ${b} = ${a * x + b}` : `${a}x − ${b} = ${a * x - b}`; if (a * x - b < 0) txt = `${a}x + ${b} = ${a * x + b}`; }
    else if (nv === "3") { a = al(2, 6); b = al(1, 9); txt = `${a} · (x + ${b}) = ${a * (x + b)}`; }
    else { a = al(3, 8); d = al(1, a - 1); b = al(0, 12); e = (a - d) * x + b; txt = `${ax(a)}${b ? " + " + b : ""} = ${ax(d)} + ${e}`; }
    actual = x; $("ds-enun").textContent = txt; $("ds-x").value = ""; $("ds-fb").textContent = "";
  };
  $("ds-nuevo").onclick = generar; $("ds-nivel").onchange = generar;
  $("ds-ver").onclick = () => {
    const v = entero("ds-x", 0, 100000), fb = $("ds-fb");
    if (v === null) { fb.innerHTML = `<span class="error">Escribí un número natural.</span>`; return; }
    if (actual === null) return; // ya acertó: está por aparecer el siguiente
    if (v === actual) { actual = null; racha++; fb.innerHTML = `<span class="ok">✔ ¡Correcto! Racha: ${racha} 🔥</span>`; festejar(FRASES[al(0, FRASES.length - 1)]); setTimeout(() => { if (actual === null) generar(); }, 1600); }
    else { racha = 0; fb.innerHTML = `<span class="error">✘ Reemplazá x por ${v} en la ecuación: los dos miembros no dan lo mismo. Revisá tus pasos.</span>`; }
  };
  generar();
}

/* ============ 4. EXPLORADOR DE PERÍMETROS (página 3) ============ */
const FIG = {
  tri: { nombre: "Triángulo", lados: [[1, 0], [1, 3], [2, 0]], ec: "x + (x + 3) + 2x", red: "4x + 3", min: 4 },
  rect: { nombre: "Rectángulo", lados: [[2, 1], [1, 0], [2, 1], [1, 0]], ec: "2 · (2x + 1) + 2 · x", red: "6x + 2", min: 1 },
  cua: { nombre: "Cuadrado", lados: [[1, 4], [1, 4], [1, 4], [1, 4]], ec: "4 · (x + 4)", red: "4x + 16", min: 1 },
  iso: { nombre: "Triángulo isósceles", lados: [[3, 0], [3, 0], [1, 2]], ec: "3x + 3x + (x + 2)", red: "7x + 2", min: 1 },
};
const lado = ([k, m], x) => k * x + m;
const ladoTxt = ([k, m]) => (m ? `${ax(k)} + ${m}` : ax(k));
function dibujarFigura(id, x) {
  const F = FIG[id], L = F.lados.map(l => lado(l, x)), s = 200 / Math.max(...L, 1);
  let svg = "";
  if (id === "rect" || id === "cua") {
    const w = L[0] * s, h = L[1] * s, X = 200 - w / 2, Y = 130 - h / 2;
    svg = `<rect x="${X}" y="${Y}" width="${w}" height="${h}" fill="#FFF4DC" stroke="#1E3A5F" stroke-width="3"/>
      <text x="200" y="${Y + h + 24}" text-anchor="middle" class="et">${ladoTxt(F.lados[0])} = ${L[0]}</text>
      <text x="${X - 10}" y="${130}" text-anchor="end" class="et">${ladoTxt(F.lados[1])} = ${L[1]}</text>`;
  } else {
    const [a, b, c] = id === "tri" ? [L[2], L[1], L[0]] : [L[2], L[0], L[1]]; // base a; izquierda b; derecha c
    const valido = b + c > a && a + b > c && a + c > b;
    if (!valido) return `<p class="error" style="margin:40px 0;text-align:center">Con x = ${x} los lados (${L.join(", ")}) no cumplen la propiedad triangular: ¡no se puede construir el triángulo!</p>`;
    const px = (b * b - c * c + a * a) / (2 * a), py = Math.sqrt(Math.max(0, b * b - px * px)), k = Math.min(260 / a, 170 / Math.max(py, 1));
    const X0 = 200 - a * k / 2, Y0 = 220;
    const P = [[X0, Y0], [X0 + a * k, Y0], [X0 + px * k, Y0 - py * k]];
    const tb = id === "tri" ? F.lados[2] : F.lados[2], tl = id === "tri" ? F.lados[1] : F.lados[0], tr = id === "tri" ? F.lados[0] : F.lados[1];
    svg = `<polygon points="${P.map(p => p.join(",")).join(" ")}" fill="#FFF4DC" stroke="#1E3A5F" stroke-width="3"/>
      <text x="200" y="${Y0 + 24}" text-anchor="middle" class="et">${ladoTxt(tb)} = ${a}</text>
      <text x="${(P[0][0] + P[2][0]) / 2 - 8}" y="${(P[0][1] + P[2][1]) / 2}" text-anchor="end" class="et">${ladoTxt(tl)} = ${b}</text>
      <text x="${(P[1][0] + P[2][0]) / 2 + 8}" y="${(P[1][1] + P[2][1]) / 2}" text-anchor="start" class="et">${ladoTxt(tr)} = ${c}</text>`;
  }
  return `<svg viewBox="-40 0 480 260" role="img" aria-label="${F.nombre} con x = ${x}">${svg}</svg>`;
}
function iniciarPerimetros() {
  if (!$("pe-fig")) return;
  let objetivo = 0;
  const act = () => {
    const id = $("pe-fig").value, x = parseInt($("pe-x").value, 10), F = FIG[id];
    $("pe-xv").textContent = x;
    $("pe-dibujo").innerHTML = dibujarFigura(id, x);
    const P = F.lados.reduce((s, l) => s + lado(l, x), 0);
    $("pe-res").innerHTML = `Perímetro = ${F.ec} = ${F.red} → con x = ${x}: <b>${P} cm</b>` + (P === objetivo ? ` <span class="ok">🎯 ¡Es el perímetro buscado!</span>` : "");
    if (P === objetivo && !$("pe-res").dataset.f) { $("pe-res").dataset.f = 1; festejar("¡Perímetro encontrado! 📐"); }
  };
  const nuevoObj = () => {
    const F = FIG[$("pe-fig").value], xs = al(Math.max(F.min, 2), 12);
    objetivo = F.lados.reduce((s, l) => s + lado(l, xs), 0);
    $("pe-obj").textContent = `${objetivo} cm`; delete $("pe-res").dataset.f; $("pe-sol").value = ""; $("pe-fb").textContent = "";
    act();
  };
  $("pe-x").oninput = act; $("pe-fig").onchange = nuevoObj; $("pe-nuevo").onclick = nuevoObj;
  $("pe-ver").onclick = () => {
    const F = FIG[$("pe-fig").value], v = entero("pe-sol", 0, 1000), fb = $("pe-fb");
    if (v === null) { fb.innerHTML = `<span class="error">Escribí un número natural.</span>`; return; }
    const P = F.lados.reduce((s, l) => s + lado(l, v), 0);
    fb.innerHTML = P === objetivo ? `<span class="ok">✔ ¡Bien! ${F.red} = ${objetivo} → x = ${v}.</span>` : `<span class="error">✘ Con x = ${v} el perímetro es ${P} cm, no ${objetivo} cm. Planteá ${F.red} = ${objetivo}.</span>`;
    if (P === objetivo) { festejar("¡Correcto! 📐"); $("pe-x").value = Math.min(v, 15); act(); }
  };
  nuevoObj();
}

/* ============ 6. TALLER DE PASOS (página 2) ============
   Cada miembro: k · (x + m) + p  (m puede ser negativo), o  x : q + p,  o  c · x + p. Todo paso se aplica a los dos miembros. */
const TP = { L: null, R: null, x: 0, hist: [], ini: "" };
const sg = p => (p === 0 ? "" : p > 0 ? ` + ${p}` : ` − ${-p}`);
const tpTxt = s => s.k ? `${s.k === 1 ? "" : s.k + " · "}(x${sg(s.m)})${sg(s.p)}` : s.q ? `x : ${s.q}${sg(s.p)}` : s.c ? ax(s.c) + sg(s.p) : `${s.p}`;
const tpVal = (s, x) => s.k ? s.k * (x + s.m) + s.p : s.q ? x / s.q + s.p : s.c * x + s.p;
const tpEc = (L, R) => `${tpTxt(L)} = ${tpTxt(R)}`;
const tpLargo = (L, R) => [L, R].reduce((t, s) => t + (s.c || s.q || s.k ? 1 : 0) + (s.c > 1 || s.q ? 1 : 0) + (s.k ? 2 : 0) + (s.p !== 0 && (s.c || s.q || s.k) ? 1 : 0), 0);
function tpNueva() {
  const nv = $("tp-nivel").value, x = al(3, 12); let L, R;
  if (nv === "1") {
    const t = al(1, 3), a = al(2, 7), b = al(2, 15);
    if (t === 3) { const q = al(2, 5); TP.x = q * x; L = { q, p: b }; R = { c: 0, p: x + b }; }
    else { TP.x = x; const p = t === 1 || a * x - b < 1 ? b : -b; L = { c: a, p }; R = { c: 0, p: a * x + p }; }
  } else if (nv === "2") {
    const k = al(2, 6), m = al(0, 1) ? al(1, 9) : -al(1, 2); TP.x = x;
    L = { k, m, p: 0 }; R = { c: 0, p: k * (x + m) };
  } else {
    const d = al(1, 4), a = d + al(1, 4), b = al(1, 12); TP.x = x;
    L = { c: a, p: b }; R = { c: d, p: (a - d) * x + b };
  }
  TP.L = L; TP.R = R; TP.hist = []; TP.ini = tpEc(L, R); tpVer(); $("tp-fb").textContent = "";
}
function tpVer() {
  $("tp-ec").textContent = tpEc(TP.L, TP.R);
  $("tp-pasos").innerHTML = TP.hist.map(h => `<li>${h.txt}</li>`).join("");
}
function tpPaso(s, op, n, conX) { // devuelve el nuevo miembro, o un texto si el paso no se puede
  const t = { ...s };
  if (op === "suma" || op === "resta") {
    const v = op === "suma" ? n : -n;
    if (!conX) { t.p += v; if (!t.c && !t.k && !t.q && t.p < 0) return `En un miembro quedaría ${s.p} − ${n}, que no es un número natural. Probá con otro número.`; return t; }
    if (t.k || t.q) return "Acá todavía no conviene sumar ni restar x: primero sacá el paréntesis o la división.";
    t.c = (t.c || 0) + v;
    if (t.c < 0) return `No se pueden restar ${ax(n)}: en un miembro hay ${s.c ? "solo " + ax(s.c) : "cero x"}.`;
    if (t.c === 0 && t.p < 0) return "En un miembro quedaría una resta que no es un número natural. Probá primero con otro paso.";
    return t;
  }
  if (op === "mult") {
    t.p *= n;
    if (t.k) t.k *= n;
    else if (t.q) { if (n % t.q) return `Multiplicar por ${n} no deshace la división por ${t.q}. ¿Cuál es la operación inversa?`; t.c = n / t.q; delete t.q; }
    else t.c = (t.c || 0) * n;
    return t;
  }
  if (t.q) return "La x ya está dividida. ¿Qué operación deshace una división?";
  if (t.p % n || (t.k ? t.k % n : (t.c || 0) % n)) return `No se puede dividir por ${n}: en ${tpTxt(s)} no todos los términos son múltiplos de ${n}. ${t.p && (t.c || t.k) ? "Fijate si conviene sacar antes el término que suma o resta." : ""}`;
  t.p /= n; if (t.k) { t.k /= n; if (t.k === 1) { t.c = 1; t.p += t.m; delete t.k; delete t.m; } } else t.c = (t.c || 0) / n;
  return t;
}
function tpAplicar() {
  const fb = $("tp-fb"), n = entero("tp-n", 1, 1000), op = $("tp-op").value, conX = $("tp-tipo").value === "x";
  if (tpLista()) { fb.innerHTML = `<span class="ok">Esta ecuación ya está resuelta. Tocá "Otra ecuación" para seguir.</span>`; return; }
  if (n === null) { fb.innerHTML = `<span class="error">Escribí un número natural desde 1.</span>`; return; }
  if (conX && (op === "div" || op === "mult")) { fb.innerHTML = `<span class="error">Para multiplicar o dividir, elegí "número solo".</span>`; return; }
  if (n === 1 && (op === "div" || op === "mult")) { fb.innerHTML = `<span class="error">Multiplicar o dividir por 1 no cambia nada. Probá con otro número.</span>`; return; }
  const L = tpPaso(TP.L, op, n, conX), R = tpPaso(TP.R, op, n, conX);
  const err = typeof L === "string" ? L : typeof R === "string" ? R : "";
  if (err) { fb.innerHTML = `<span class="error">${err}</span>`; return; }
  const q = conX ? ax(n) : `${n}`, signo = { suma: "+", resta: "−", mult: "·", div: ":" }[op];
  const verbo = { suma: "Sumo", resta: "Resto", mult: "Multiplico por", div: "Divido por" }[op];
  const env = s => { const t = tpTxt(s), simple = op === "suma" || op === "resta" || !/ [+−:] /.test(t) || (s.k && !s.p); return `${simple ? t : "(" + t + ")"} ${signo} ${q}`; };
  tpRegistrar(L, R, `${verbo} ${q} en los dos miembros: ${env(TP.L)} = ${env(TP.R)} → <b>${tpEc(L, R)}</b>`);
}
function tpDistribuir() {
  const s = TP.L, fb = $("tp-fb");
  if (!s.k) { fb.innerHTML = `<span class="error">No hay ningún paréntesis para distribuir en esta ecuación.</span>`; return; }
  const L = { c: s.k, p: s.k * s.m + s.p };
  tpRegistrar(L, { ...TP.R }, `Propiedad distributiva: ${s.k} · x ${s.m < 0 ? "−" : "+"} ${s.k} · ${Math.abs(s.m)}${sg(s.p)} = ${TP.R.p} → <b>${tpEc(L, TP.R)}</b>`, true);
}
const tpLista = () => [[TP.L, TP.R], [TP.R, TP.L]].some(([a, b]) => a.c === 1 && a.p === 0 && !b.c && !b.q && !b.k);
function tpRegistrar(L, R, txt, neutro) {
  const fb = $("tp-fb"), antes = tpLargo(TP.L, TP.R);
  TP.hist.push({ L: TP.L, R: TP.R, txt }); TP.L = L; TP.R = R; tpVer();
  if (tpLista()) {
    const [l0, r0] = [TP.hist[0].L, TP.hist[0].R], k = TP.hist.length;
    fb.innerHTML = `<span class="ok">🎉 ¡x = ${TP.x}! Lo resolviste en ${k} ${k === 1 ? "paso" : "pasos"}. Verificación en ${TP.ini}: con x = ${TP.x}, el primer miembro da ${tpVal(l0, TP.x)} y el segundo, ${tpVal(r0, TP.x)} ✔</span>`;
    festejar("¡Dejaste la x sola! 🔓"); return;
  }
  fb.innerHTML = neutro || tpLargo(L, R) < antes ? `<span class="ok">✔ Buen paso. Seguí.</span>` : `<span>👉 El paso es válido: la igualdad se mantiene. Pero ¿te acerca a dejar la x sola? Podés seguir o deshacerlo.</span>`;
}
function iniciarTaller() {
  if (!$("tp-ec")) return;
  $("tp-nueva").onclick = tpNueva; $("tp-nivel").onchange = tpNueva;
  $("tp-hacer").onclick = tpAplicar; $("tp-dist").onclick = tpDistribuir;
  $("tp-n").onkeydown = e => { if (e.key === "Enter") tpAplicar(); };
  $("tp-volver").onclick = () => {
    const h = TP.hist.pop(); if (!h) { $("tp-fb").textContent = "Todavía no hay pasos para deshacer."; return; }
    TP.L = h.L; TP.R = h.R; $("tp-fb").textContent = ""; tpVer();
  };
  tpNueva();
}

/* ============ 5. FÁBRICA DE ENIGMAS (página 4) ============ */
function iniciarFabrica() {
  if (!$("fb-crear")) return;
  let secreto = null;
  $("fb-crear").onclick = () => {
    const n = entero("fb-num", 1, 500), op1 = $("fb-op1").value, n1 = entero("fb-n1", 1, 50), op2 = $("fb-op2").value, n2 = entero("fb-n2", 1, 200), out = $("fb-res");
    if ([n, n1, n2].some(v => v === null)) { out.innerHTML = `<p class="error">Completá los tres números (naturales desde 1).</p>`; return; }
    const lista = [[op1, n1], [op2, n2]];
    let r = n, ok = true; lista.forEach(([op, k]) => { r = OPS[op].f(r, k); if (!Number.isInteger(r) || r < 0) ok = false; });
    if (!ok) { out.innerHTML = `<p class="error">Con esas operaciones el resultado no es un número natural (por ejemplo, una división que no es exacta o una resta que \"no alcanza\"). Cambiá algún número.</p>`; return; }
    const E = construirExpresion(lista);
    secreto = n;
    out.innerHTML = `<div class="clave"><strong>🧩 Tu enigma</strong><br>\"${E.txt}. Obtuve ${num(r)}. ¿Qué número pensé?\"</div>
      <details class="resp"><summary>🔒 Ecuación (solo para quien inventó el enigma)</summary><div class="resp-cuerpo"><p class="resultado">${E.sim} = ${num(r)}</p><p>Solución: x = ${num(n)}</p></div></details>
      <p>Ahora pasale la compu o el celular a un compañero: que escriba su respuesta abajo sin abrir el candado.</p>`;
    $("fb-modo").hidden = false; $("fb-resp").value = ""; $("fb-fb").textContent = "";
  };
  $("fb-probar").onclick = () => {
    const v = entero("fb-resp", 0, 100000), fb = $("fb-fb");
    if (secreto === null) return;
    if (v === null) { fb.innerHTML = `<span class="error">Escribí un número natural.</span>`; return; }
    fb.innerHTML = v === secreto ? `<span class="ok">✔ ¡Enigma descifrado!</span>` : `<span class="error">✘ No es ese. Pista: escribí la ecuación y deshacé las operaciones en orden inverso.</span>`;
    if (v === secreto) festejar("¡Descifrado! 🔓");
  };
}

function iniciarTema() {
  iniciarBalanza();
  iniciarTraductor();
  iniciarResolvedor();
  iniciarTaller();
  iniciarPerimetros();
  iniciarFabrica();
}
