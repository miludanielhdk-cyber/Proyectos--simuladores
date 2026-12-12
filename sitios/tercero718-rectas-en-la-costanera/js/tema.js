/* tema.js · «Rectas en la costanera» (función lineal, 3.er año, Escuela 718).
   Usa de comun.js: fmt, al, mezclar, festejar, FRASES. Las fracciones se muestran apiladas (span.fr). */

/* ---------- utilidades numéricas ---------- */
const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
// fracción n/d → HTML apilado (o entero). Recibe enteros validados.
function frac(n, d = 1) {
  if (d === 0) return "∄";
  if (d < 0) { n = -n; d = -d; }
  const g = mcd(n, d); n /= g; d /= g;
  const s = n < 0 ? "−" : "";
  if (d === 1) return s + Math.abs(n);
  return `${s}<span class="fr"><span>${Math.abs(n)}</span><span>${d}</span></span>`;
}
// número decimal (hasta 2 decimales) → fracción
function aFrac(v) { const d = 100, n = Math.round(v * d); const g = mcd(n, d); return [n / g, d / g]; }
const fx = v => { const [n, d] = aFrac(v); return frac(n, d); };
const num = v => (v < 0 ? "−" : "") + fmt(Math.abs(v));
const par = v => (v < 0 ? `(${num(v)})` : num(v));  // negativos entre paréntesis
const plan = (p, f) => `y = ${fmt(p)}x` + (f ? ` + ${fmt(f)}` : "");
// ecuación y = m·x + b con m = mn/md y b = bn/bd (HTML)
function ecuacion(mn, md, bn, bd = 1) {
  const g = mcd(mn, md); mn /= g; md /= g; if (md < 0) { mn = -mn; md = -md; }
  let s = "y = ";
  if (mn === 0) return s + frac(bn, bd);
  if (md === 1 && Math.abs(mn) === 1) s += (mn < 0 ? "−" : "") + "x";
  else s += frac(mn, md) + "x";
  if (bn !== 0) s += (bn * bd > 0 ? " + " : " − ") + frac(Math.abs(bn), Math.abs(bd));
  return s;
}
function leerNum(id) { const v = parseFloat(String(document.getElementById(id).value).replace(",", ".")); return Number.isFinite(v) ? v : null; }
function leerEnt(id, min = -1e6, max = 1e6) { const v = leerNum(id); return v !== null && Number.isInteger(v) && v >= min && v <= max ? v : null; }

/* ---------- plano cartesiano en SVG ---------- */
const NS = "http://www.w3.org/2000/svg";
function plano(svg, lim = 6) {
  const T = 360, k = T / (2 * lim);
  svg.setAttribute("viewBox", `0 0 ${T} ${T}`);
  const X = x => (x + lim) * k, Y = y => (lim - y) * k;
  let h = "";
  for (let i = -lim; i <= lim; i++) {
    h += `<line x1="${X(i)}" y1="0" x2="${X(i)}" y2="${T}" stroke="#E2E8F0"/><line x1="0" y1="${Y(i)}" x2="${T}" y2="${Y(i)}" stroke="#E2E8F0"/>`;
    if (i && i % 2 === 0 && Math.abs(i) < lim) h += `<text x="${X(i)}" y="${Y(0) + 14}" font-size="10" text-anchor="middle" fill="#64748B">${i < 0 ? "−" + -i : i}</text><text x="${X(0) - 5}" y="${Y(i) + 4}" font-size="10" text-anchor="end" fill="#64748B">${i < 0 ? "−" + -i : i}</text>`;
  }
  h += `<line x1="0" y1="${Y(0)}" x2="${T}" y2="${Y(0)}" stroke="#1E3A5F" stroke-width="2"/><line x1="${X(0)}" y1="0" x2="${X(0)}" y2="${T}" stroke="#1E3A5F" stroke-width="2"/>`;
  h += `<text x="${T - 10}" y="${Y(0) - 6}" font-size="13" font-weight="bold" fill="#1E3A5F">x</text><text x="${X(0) + 6}" y="13" font-size="13" font-weight="bold" fill="#1E3A5F">y</text>`;
  return { h, X, Y, lim, k };
}
function trazo(P, m, b, color, ancho = 3.5, guion = "") {
  const x1 = -P.lim, x2 = P.lim;
  return `<line x1="${P.X(x1)}" y1="${P.Y(m * x1 + b)}" x2="${P.X(x2)}" y2="${P.Y(m * x2 + b)}" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round" ${guion ? `stroke-dasharray="${guion}"` : ""}/>`;
}
const punto = (P, x, y, c, r = 6) => `<circle cx="${P.X(x)}" cy="${P.Y(y)}" r="${r}" fill="${c}" stroke="#fff" stroke-width="2"/>`;

/* ===== 1. Laboratorio de rectas (Inicio) ===== */
function labRectas() {
  const svg = document.getElementById("lab-svg"); if (!svg) return;
  const im = document.getElementById("lab-m"), ib = document.getElementById("lab-b");
  const dibujar = () => {
    const m = parseFloat(im.value), b = parseFloat(ib.value);
    document.getElementById("lab-mv").innerHTML = fx(m); document.getElementById("lab-bv").textContent = num(b);
    const P = plano(svg);
    let h = P.h + trazo(P, m, b, "#F59E0B") + punto(P, 0, b, "#0E7C7B", 7);
    if (m !== 0 && Math.abs(-b / m) <= 6) h += punto(P, -b / m, 0, "#EF6F6C", 7);
    svg.innerHTML = h;
    const [mn, md] = aFrac(m);
    const tipo = m > 0 ? "creciente ↗ (m > 0)" : m < 0 ? "decreciente ↘ (m < 0)" : "constante → (m = 0)";
    const cero = m === 0 ? (b === 0 ? "todos los x son ceros" : "no tiene ceros") : "x = " + frac(-b * md, mn);
    const filas = [-2, -1, 0, 1, 2].map(x => `<td>${num(x)}</td>`).join(""), ys = [-2, -1, 0, 1, 2].map(x => `<td>${fx(m * x + b)}</td>`).join("");
    document.getElementById("lab-info").innerHTML =
      `<p class="resultado">${ecuacion(mn, md, b)}</p><ul><li>La función es <b>${tipo}</b>.</li><li>Ordenada al origen: <b>${num(b)}</b> → corta al eje y en (0; ${num(b)}) <span style="color:var(--teal)">●</span></li><li>Cero: <b>${cero}</b> <span style="color:var(--coral)">●</span></li></ul>` +
      `<div style="overflow-x:auto"><table class="tabla-act"><tr><th>x</th>${filas}</tr><tr><th>y</th>${ys}</tr></table></div>`;
  };
  im.oninput = ib.oninput = dibujar; dibujar();
}

/* ===== 2. ¿El punto pertenece? (Inicio) ===== */
function pertenece() {
  const b = document.getElementById("pp-ver"); if (!b) return;
  b.onclick = () => {
    const m = leerNum("pp-m"), o = leerNum("pp-b"), x = leerNum("pp-x"), y = leerNum("pp-y"), out = document.getElementById("pp-res");
    if ([m, o, x, y].includes(null)) { out.innerHTML = '<p class="error">Completá los cuatro números (podés usar decimales con coma).</p>'; return; }
    const v = Math.round((m * x + o) * 1e6) / 1e6, si = Math.abs(v - y) < 1e-9;
    out.innerHTML = `<p>Reemplazo x = ${num(x)} en y = ${num(m)}x ${o < 0 ? "−" : "+"} ${num(Math.abs(o))}: ${num(m)} · ${par(x)} ${o < 0 ? "−" : "+"} ${num(Math.abs(o))} = <b>${num(v)}</b></p>` +
      (si ? `<p class="ok">✔ Da ${num(y)}: el punto (${num(x)}; ${num(y)}) <b>pertenece</b> a la recta.</p>` : `<p class="error">✘ Da ${num(v)} y no ${num(y)}: el punto <b>no pertenece</b> a la recta.</p>`);
    if (si) festejar(FRASES[al(0, FRASES.length - 1)]);
  };
}

/* ===== 3. Juego «Atrapá la recta» (Pendiente) · puntos arrastrables ===== */
const NIVELES = [
  { t: "Nivel 1 · Pendientes enteras", gen: () => { let m; do m = al(-3, 3); while (!m); return [m, 1, al(-3, 3)]; } },
  { t: "Nivel 2 · Pendientes fraccionarias", gen: () => { const d = al(2, 3); let n; do n = al(-3, 3); while (!n || n % d === 0); return [n, d, al(-3, 3)]; } },
  { t: "Nivel 3 · Contrarreloj (45 s)", gen: () => { const d = al(1, 4); let n; do n = al(-4, 4); while (!n); return [n, d, al(-4, 4)]; } },
];
function atrapa() {
  const svg = document.getElementById("ar-svg"); if (!svg) return;
  let nivel = 0, objetivo, A = { x: -2, y: -2 }, B = { x: 2, y: 2 }, arrastre = null, aciertos = 0, reloj = null, resto = 0, sel = A;
  const P0 = plano(svg);
  const estado = document.getElementById("ar-estado");
  const nuevo = () => {
    const [n, d, b] = NIVELES[nivel].gen(); objetivo = { n, d, b };
    document.getElementById("ar-obj").innerHTML = ecuacion(n, d, b);
    document.getElementById("ar-nivel").textContent = NIVELES[nivel].t;
    clearInterval(reloj); document.getElementById("ar-reloj").textContent = "";
    if (nivel === 2) { resto = 45; reloj = setInterval(() => { resto--; document.getElementById("ar-reloj").textContent = `⏱️ ${resto} s`; if (resto <= 0) { clearInterval(reloj); estado.innerHTML = '<span class="error">¡Se terminó el tiempo! Probá con otra recta.</span>'; nuevo(); } }, 1000); document.getElementById("ar-reloj").textContent = "⏱️ 45 s"; }
    dibujar();
  };
  const dibujar = () => {
    let h = P0.h;
    if (A.x !== B.x) { const m = (B.y - A.y) / (B.x - A.x); h += trazo(P0, m, A.y - m * A.x, "#0E7C7B"); }
    else h += `<line x1="${P0.X(A.x)}" y1="0" x2="${P0.X(A.x)}" y2="360" stroke="#0E7C7B" stroke-width="3.5"/>`;
    h += `<circle class="ar-p" data-p="A" cx="${P0.X(A.x)}" cy="${P0.Y(A.y)}" r="11" fill="#F59E0B" stroke="${sel === A ? "#1E3A5F" : "#fff"}" stroke-width="3" style="cursor:grab"/>`;
    h += `<circle class="ar-p" data-p="B" cx="${P0.X(B.x)}" cy="${P0.Y(B.y)}" r="11" fill="#EF6F6C" stroke="${sel === B ? "#1E3A5F" : "#fff"}" stroke-width="3" style="cursor:grab"/>`;
    svg.innerHTML = h;
    const act = document.getElementById("ar-actual");
    if (A.x === B.x) { act.innerHTML = `Recta vertical x = ${num(A.x)} (no es función)`; return; }
    const mn = B.y - A.y, md = B.x - A.x, g = mcd(mn, md);
    let n = mn / g, d = md / g; if (d < 0) { n = -n; d = -d; }
    // b = A.y − m·A.x = (A.y·d − n·A.x)/d
    const bn = A.y * d - n * A.x;
    act.innerHTML = `Puntos A(${num(A.x)}; ${num(A.y)}) y B(${num(B.x)}; ${num(B.y)}) · pendiente ${frac(mn, md)} · ${ecuacion(n, d, bn, d)}`;
    const o = objetivo, og = mcd(o.n, o.d);
    if (o && n === o.n / og && d === o.d / og && bn === o.b * d) {
      aciertos++; document.getElementById("ar-puntos").textContent = `Rectas atrapadas: ${aciertos}`;
      estado.innerHTML = `<span class="ok">✔ ¡Atrapaste la recta! ${FRASES[al(0, FRASES.length - 1)]}</span>`; festejar("¡Recta atrapada!");
      if (aciertos % 3 === 0 && nivel < 2) { nivel++; estado.innerHTML += " ¡Subiste de nivel!"; }
      setTimeout(nuevo, 1200);
    }
  };
  const aCoord = ev => { const r = svg.getBoundingClientRect(); const px = (ev.clientX - r.left) / r.width * 360, py = (ev.clientY - r.top) / r.height * 360;
    return { x: Math.max(-6, Math.min(6, Math.round(px / P0.k - 6))), y: Math.max(-6, Math.min(6, Math.round(6 - py / P0.k))) }; };
  svg.addEventListener("pointerdown", ev => { const c = ev.target.closest(".ar-p"); if (!c) return; arrastre = sel = c.dataset.p === "A" ? A : B; svg.setPointerCapture(ev.pointerId); ev.preventDefault(); });
  svg.addEventListener("pointermove", ev => { if (!arrastre) return; const q = aCoord(ev); if (q.x !== arrastre.x || q.y !== arrastre.y) { arrastre.x = q.x; arrastre.y = q.y; estado.textContent = ""; dibujar(); } });
  svg.addEventListener("pointerup", () => { arrastre = null; });
  svg.addEventListener("keydown", ev => {  // accesible con teclado: Tab elige el plano, A/B elige punto, flechas lo mueven
    const mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[ev.key];
    if (ev.key === "a" || ev.key === "A") sel = A; else if (ev.key === "b" || ev.key === "B") sel = B;
    else if (mv) { sel.x = Math.max(-6, Math.min(6, sel.x + mv[0])); sel.y = Math.max(-6, Math.min(6, sel.y + mv[1])); ev.preventDefault(); } else return;
    dibujar();
  });
  document.getElementById("ar-otra").onclick = nuevo;
  document.getElementById("ar-nivel-sel").onchange = e => { nivel = +e.target.value; nuevo(); };
  nuevo();
}

/* ===== 4. Recta que pasa por dos puntos (Pendiente) ===== */
function dosPuntos() {
  const b = document.getElementById("dp-calc"); if (!b) return;
  b.onclick = () => {
    const x1 = leerEnt("dp-x1", -99, 99), y1 = leerEnt("dp-y1", -99, 99), x2 = leerEnt("dp-x2", -99, 99), y2 = leerEnt("dp-y2", -99, 99), out = document.getElementById("dp-res");
    if ([x1, y1, x2, y2].includes(null)) { out.innerHTML = '<p class="error">Escribí cuatro números enteros entre −99 y 99.</p>'; return; }
    if (x1 === x2) { out.innerHTML = `<p class="error">Los dos puntos tienen la misma x: la recta es vertical (x = ${num(x1)}) y no es una función lineal.</p>`; return; }
    const mn = y2 - y1, md = x2 - x1, g = mcd(mn, md); let n = mn / g, d = md / g; if (d < 0) { n = -n; d = -d; }
    const bn = y1 * d - n * x1;
    out.innerHTML = `<ol class="pasos"><li>Pendiente: m = <span class="fr"><span>${num(y2)} − ${par(y1)}</span><span>${num(x2)} − ${par(x1)}</span></span> = ${frac(mn, md)}</li>` +
      `<li>Reemplazo (${num(x1)}; ${num(y1)}) en y = m · x + b: ${num(y1)} = ${frac(n, d)} · ${par(x1)} + b → b = ${frac(bn, d)}</li>` +
      `<li>Ecuación: <b>${ecuacion(n, d, bn, d)}</b></li>` +
      `<li>Verificación con (${num(x2)}; ${num(y2)}): ${frac(n, d)} · ${par(x2)} + ${frac(bn, d)} = ${frac(n * x2 + bn, d)} ✔</li></ol>`;
  };
}

/* ===== 5. Paralela y perpendicular por un punto ===== */
function paraPerp() {
  const svg = document.getElementById("pq-svg"); if (!svg) return;
  const calc = () => {
    const n = leerEnt("pq-mn", -9, 9), d = leerEnt("pq-md", 1, 9), b = leerEnt("pq-b", -6, 6), px = leerEnt("pq-px", -6, 6), py = leerEnt("pq-py", -6, 6), out = document.getElementById("pq-res");
    if ([n, d, b, px, py].includes(null) || n === 0) { out.innerHTML = '<p class="error">Usá enteros: numerador de la pendiente entre −9 y 9 (distinto de 0), denominador entre 1 y 9, y ordenada y punto entre −6 y 6.</p>'; return; }
    const m = n / d, P = plano(svg);
    const bp = py - m * px, mp = -d / n, bq = py - mp * px;
    svg.innerHTML = P.h + trazo(P, m, b, "#1E3A5F") + trazo(P, m, bp, "#F59E0B", 3.5, "8 6") + trazo(P, mp, bq, "#0E7C7B") + punto(P, px, py, "#EF6F6C", 8);
    // b paralela = (py·d − n·px)/d ; b perpendicular = py + d·px/n = (py·n + d·px)/n
    out.innerHTML = `<ul><li><span style="color:var(--navy)">■</span> Recta dada: <b>${ecuacion(n, d, b)}</b></li>` +
      `<li><span style="color:var(--naranja)">■</span> Paralela por (${num(px)}; ${num(py)}): misma pendiente → <b>${ecuacion(n, d, py * d - n * px, d)}</b></li>` +
      `<li><span style="color:var(--teal)">■</span> Perpendicular por (${num(px)}; ${num(py)}): pendiente ${frac(-d, n)} → <b>${ecuacion(-d, n, py * n + d * px, n)}</b></li>` +
      `<li>Control: ${frac(n, d)} · (${frac(-d, n)}) = −1 ✔</li></ul>`;
  };
  document.getElementById("pq-calc").onclick = calc; calc();
}

/* ===== 6. ¿Paralelas, perpendiculares o ninguna? ===== */
function clasifica() {
  const enun = document.getElementById("cl-enun"); if (!enun) return;
  let actual, bien = 0, total = 0;
  const nuevo = () => {
    const d = al(1, 4); let n; do n = al(-4, 4); while (!n);
    const tipo = al(0, 2); let n2, d2;
    if (tipo === 0) { n2 = n * 2; d2 = d * 2; }          // paralelas (fracción equivalente)
    else if (tipo === 1) { n2 = -d; d2 = n; }             // perpendiculares
    else { n2 = -n; d2 = d; if (n * n === d * d) { n2 = n * 2; d2 = d; } } // ninguna
    if (d2 < 0) { n2 = -n2; d2 = -d2; }
    let b1 = al(-5, 5), b2; do b2 = al(-5, 5); while (b2 === b1);
    actual = ["par", "perp", "nin"][tipo];
    enun.innerHTML = `${ecuacion(n, d, b1)} &nbsp;y&nbsp; ${ecuacion(n2, d2, b2)}`;
    document.getElementById("cl-fb").textContent = "";
  };
  document.querySelectorAll("[data-cl]").forEach(b => b.onclick = () => {
    total++; const fb = document.getElementById("cl-fb");
    if (b.dataset.cl === actual) { bien++; fb.innerHTML = `<span class="ok">✔ ${FRASES[al(0, FRASES.length - 1)]}</span>`; if (bien % 5 === 0) festejar("¡Cinco aciertos!"); }
    else fb.innerHTML = `<span class="error">✘ Era «${{ par: "paralelas", perp: "perpendiculares", nin: "ninguna" }[actual]}». Compará las pendientes: iguales → paralelas; producto −1 → perpendiculares.</span>`;
    document.getElementById("cl-marcador").textContent = `Aciertos: ${bien} de ${total}`;
    setTimeout(nuevo, 1500);
  });
  nuevo();
}

/* ===== 7. Comparador de planes (Modelizar) ===== */
function comparador() {
  const svg = document.getElementById("cp-svg"); if (!svg) return;
  const calc = () => {
    const fa = leerEnt("cp-fa", 0, 50000), pa = leerEnt("cp-pa", 0, 50000), fb = leerEnt("cp-fb", 0, 50000), pb = leerEnt("cp-pb", 0, 50000), out = document.getElementById("cp-res");
    if ([fa, pa, fb, pb].includes(null)) { out.innerHTML = '<p class="error">Escribí montos enteros entre 0 y 50.000.</p>'; return; }
    const H = 8, ymax = Math.max(fa + pa * H, fb + pb * H, 1) * 1.1, W = 360, Ht = 260, L = 50, Bm = 30;
    const X = h => L + h / H * (W - L - 10), Y = v => Ht - Bm - v / ymax * (Ht - Bm - 10);
    let s = `<rect width="${W}" height="${Ht}" fill="#fff"/>`;
    for (let h = 0; h <= H; h++) s += `<line x1="${X(h)}" y1="${Y(0)}" x2="${X(h)}" y2="10" stroke="#E2E8F0"/><text x="${X(h)}" y="${Y(0) + 16}" font-size="11" text-anchor="middle" fill="#475569">${h}</text>`;
    s += `<line x1="${L}" y1="${Y(0)}" x2="${W - 10}" y2="${Y(0)}" stroke="#1E3A5F" stroke-width="2"/><line x1="${L}" y1="${Y(0)}" x2="${L}" y2="10" stroke="#1E3A5F" stroke-width="2"/>`;
    s += `<text x="${W - 10}" y="${Ht - 4}" font-size="11" text-anchor="end" fill="#1E3A5F">horas</text><text x="4" y="14" font-size="11" fill="#1E3A5F">$</text>`;
    s += `<line x1="${X(0)}" y1="${Y(fa)}" x2="${X(H)}" y2="${Y(fa + pa * H)}" stroke="#F59E0B" stroke-width="4"/><line x1="${X(0)}" y1="${Y(fb)}" x2="${X(H)}" y2="${Y(fb + pb * H)}" stroke="#0E7C7B" stroke-width="4"/>`;
    let txt = `<ul><li><span style="color:var(--naranja)">■</span> Plan A: ${plan(pa, fa)}</li><li><span style="color:var(--teal)">■</span> Plan B: ${plan(pb, fb)}</li></ul>`;
    if (pa === pb) txt += fa === fb ? "<p>Los dos planes son iguales: las rectas coinciden.</p>" : `<p>Las rectas son <b>paralelas</b> (igual pendiente): nunca cuestan lo mismo. Siempre conviene el plan ${fa < fb ? "A" : "B"}.</p>`;
    else {
      const hn = fb - fa, hd = pa - pb; const h = hn / hd;
      if (h < 0) txt += `<p>Las rectas se cortarían en un tiempo negativo: para cualquier cantidad de horas conviene el plan ${pa < pb ? "A" : "B"}.</p>`;
      else {
        const v = fa + pa * h;
        if (h <= H) s += `<circle cx="${X(h)}" cy="${Y(v)}" r="7" fill="#EF6F6C" stroke="#fff" stroke-width="2"/>`;
        txt += `<p>Igualo: ${plan(pa, fa).slice(4)} = ${plan(pb, fb).slice(4)} → x = ${frac(hn, hd)} ${Number.isInteger(h) ? "" : "≈ " + h.toLocaleString("es-AR", { maximumFractionDigits: 2 })} ${h === 1 ? "hora" : "horas"}.</p>` +
          `<p class="resultado">Cuestan lo mismo con ${Number.isInteger(h) ? h : h.toLocaleString("es-AR", { maximumFractionDigits: 2 })} h ($${Math.round(v).toLocaleString("es-AR")}). Antes conviene el plan ${pa > pb ? "A" : "B"}; después, el plan ${pa < pb ? "A" : "B"}.</p>`;
      }
    }
    svg.setAttribute("viewBox", `0 0 ${W} ${Ht}`); svg.innerHTML = s; out.innerHTML = txt;
  };
  document.getElementById("cp-calc").onclick = calc; calc();
}

/* ===== 8. Escape room «El faro de Punta del Marqués» ===== */
const CANDADOS = [
  { q: "🔒 Candado 1 · La puerta del faro: ¿cuál es la pendiente de la recta que pasa por (1; 1) y (3; 5)?", r: 2, pista: "m = diferencia de las y dividida por la diferencia de las x." },
  { q: "🔒 Candado 2 · La escalera: ¿cuál es el cero de la función y = 3x − 15?", r: 5, pista: "Igualá a 0: 3x − 15 = 0." },
  { q: "🔒 Candado 3 · La sala de mapas: en y = {3/2}x + 2, ¿cuánto vale y cuando x = 4?", r: 8, pista: "Reemplazá x por 4 y resolvé." },
  { q: "🔒 Candado 4 · La linterna: ¿cuál es la ordenada al origen de la recta perpendicular a y = −{1/2}x que pasa por (1; 8)?", r: 6, pista: "La perpendicular tiene pendiente 2 (inversa y opuesta). Reemplazá el punto para hallar b." },
];
function escape() {
  const cont = document.getElementById("es-candados"); if (!cont) return;
  let paso = 0, codigo = "";
  const conFr = t => t.replace(/\{(\d+)\/(\d+)\}/g, (_, a, b) => frac(+a, +b));
  const mostrar = () => {
    if (paso >= CANDADOS.length) {
      cont.innerHTML = `<div class="clave teal"><strong>🗝️ ¡Abriste los cuatro candados!</strong><br>El código del faro es <b style="font-size:1.4rem;letter-spacing:4px">${codigo}</b>. La luz del faro de Punta del Marqués vuelve a girar. ¡El zorro te espera arriba con la vista de toda la costa! 🦊</div>`;
      festejar("¡Escapaste del faro!"); return;
    }
    const c = CANDADOS[paso];
    cont.innerHTML = `<p><b>${conFr(c.q)}</b></p><div class="control"><label for="es-r">Respuesta:</label><input type="number" id="es-r" step="any"><button class="btn navy" id="es-ver">Probar</button></div><p id="es-fb" aria-live="polite"></p>`;
    document.getElementById("es-ver").onclick = () => {
      const v = leerNum("es-r"), fb = document.getElementById("es-fb");
      if (v === null) { fb.innerHTML = '<span class="error">Escribí un número.</span>'; return; }
      if (v === c.r) { codigo += c.r; paso++; document.getElementById("es-cod").textContent = codigo.padEnd(4, "•"); fb.innerHTML = '<span class="ok">✔ ¡Clic! Se abrió el candado.</span>'; setTimeout(mostrar, 900); }
      else fb.innerHTML = `<span class="error">✘ El candado no abre. 💡 ${c.pista}</span>`;
    };
  };
  document.getElementById("es-reiniciar").onclick = () => { paso = 0; codigo = ""; document.getElementById("es-cod").textContent = "••••"; mostrar(); };
  mostrar();
}

function iniciarTema() { labRectas(); pertenece(); atrapa(); dosPuntos(); paraPerp(); clasifica(); comparador(); escape(); }
