/* tema.js · Sombras en la costanera (Teorema de Thales) · 3.er año 718
   Utilidades de comun.js: fmt, leer, al, mezclar, festejar, FRASES. */

/* ---------- utilidades del tema ---------- */
const NS = "http://www.w3.org/2000/svg";
const dec = (n, d = 2) => Number(n.toFixed(d)).toLocaleString("es-AR");            // 7.5 → "7,5"
const frac = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`; // fracción apilada
function leerDec(id, min = 0) {          // acepta coma o punto decimal
  const el = document.getElementById(id); if (!el) return null;
  const v = parseFloat(String(el.value).replace(",", "."));
  return Number.isFinite(v) && v > min ? v : null;
}
function svgEl(tag, attrs, padre) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (padre) padre.appendChild(e);
  return e;
}
function texto(padre, x, y, t, attrs = {}) {
  const e = svgEl("text", Object.assign({ x, y, "font-family": "Nunito, sans-serif", "font-weight": 800, "font-size": 16, fill: "#1E3A5F" }, attrs), padre);
  e.textContent = t; return e;
}
const dist = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }

/* ---------- 1. calculadora de sombras (inicio) ---------- */
function iniciarSombras() {
  const svg = document.getElementById("s-svg"); if (!svg) return;
  const out = document.getElementById("s-res");
  const f = () => {
    const h = leerDec("s-h"), s = leerDec("s-s"), so = leerDec("s-o");
    if (h === null || s === null || so === null) { out.innerHTML = `<p class="error">Escribí números positivos en los tres casilleros.</p>`; return; }
    const H = so * h / s;
    out.innerHTML = `<ol class="pasos"><li>${frac("x", dec(so))} = ${frac(dec(h), dec(s))}</li><li>Propiedad fundamental: x · ${dec(s)} = ${dec(h)} · ${dec(so)}</li><li>x = ${dec(h * so)} : ${dec(s)} = <b>${dec(H)} m</b></li></ol>`;
    // dibujo a escala
    svg.innerHTML = "";
    const piso = 220, maxH = Math.max(h, H), maxS = Math.max(s, so), esc = Math.min(180 / maxH, 230 / maxS);
    svgEl("rect", { x: 0, y: piso, width: 640, height: 40, fill: "#F3E3C3" }, svg);
    texto(svg, 600, 46, "☀", { "font-size": 40, fill: "#F59E0B", "text-anchor": "middle" });
    const dibujar = (x0, alto, sombra, color, rot) => {
      svgEl("line", { x1: x0, y1: piso, x2: x0 + sombra * esc, y2: piso, stroke: "#555", "stroke-width": 9, opacity: .5 }, svg);
      svgEl("line", { x1: x0, y1: piso, x2: x0, y2: piso - alto * esc, stroke: color, "stroke-width": 7, "stroke-linecap": "round" }, svg);
      svgEl("line", { x1: x0, y1: piso - alto * esc, x2: x0 + sombra * esc, y2: piso, stroke: "#F59E0B", "stroke-width": 2.5, "stroke-dasharray": "7 5" }, svg);
      texto(svg, x0 - 8, piso - alto * esc / 2, rot, { "text-anchor": "end", "font-size": 14 });
      texto(svg, x0 + sombra * esc / 2, piso + 24, dec(sombra) + " m", { "text-anchor": "middle", "font-size": 13, fill: "#374151" });
    };
    dibujar(60, h, s, "#1E3A5F", dec(h) + " m");
    dibujar(330, H, so, "#0E7C7B", dec(H) + " m");
  };
  document.getElementById("s-calc").addEventListener("click", f);
  ["s-h", "s-s", "s-o"].forEach(id => document.getElementById(id).addEventListener("input", f));
  f();
}

/* ---------- 2. simulador arrastrable de Thales ---------- */
function iniciarThales() {
  const svg = document.getElementById("th-svg"); if (!svg) return;
  const out = document.getElementById("th-res"), incl = document.getElementById("th-incl");
  const W = 680, X0 = 20, X1 = 640;
  const st = { ya: 50, yb: 140, yc: 290, t1: [150, 260], t2: [380, 590] }; // t = x arriba (en a) y x abajo (en c)
  let arrastre = null;
  const ptoSobreT = (t, y) => { const k = (y - st.ya) / (st.yc - st.ya); return { x: t[0] + k * (t[1] - t[0]), y }; };
  // recta b: horizontal o inclinada (pendiente 0,25)
  const yb = x => st.yb + (incl.checked ? 0.25 * (x - W * 0.5) : 0);
  function corteB(t) { // intersección de la transversal con b (iterativa: es una recta)
    let y = st.yb;
    for (let i = 0; i < 30; i++) { const p = ptoSobreT(t, y); y = yb(p.x); }
    return ptoSobreT(t, y);
  }
  function dibujar() {
    svg.innerHTML = "";
    // paralelas
    svgEl("line", { x1: X0, y1: st.ya, x2: X1, y2: st.ya, stroke: "#1E3A5F", "stroke-width": 3 }, svg);
    svgEl("line", { x1: X0, y1: yb(X0), x2: X1, y2: yb(X1), stroke: incl.checked ? "#EF6F6C" : "#1E3A5F", "stroke-width": 3 }, svg);
    svgEl("line", { x1: X0, y1: st.yc, x2: X1, y2: st.yc, stroke: "#1E3A5F", "stroke-width": 3 }, svg);
    texto(svg, X1 + 8, st.ya + 5, "a", { "font-style": "italic" }); texto(svg, X1 + 8, yb(X1) + 5, "b", { "font-style": "italic" }); texto(svg, X1 + 8, st.yc + 5, "c", { "font-style": "italic" });
    const P = [st.t1, st.t2].map(t => [ptoSobreT(t, st.ya), corteB(t), ptoSobreT(t, st.yc)]);
    const nombres = [["A", "B", "C"], ["A′", "B′", "C′"]];
    P.forEach((ps, i) => {
      svgEl("line", { x1: ps[0].x, y1: ps[0].y - 25, x2: ps[2].x + (ps[2].x - ps[0].x) * 0.1, y2: ps[2].y + 25, stroke: "#0E7C7B", "stroke-width": 3 }, svg);
      ps.forEach((p, j) => { svgEl("circle", { cx: p.x, cy: p.y, r: 4, fill: "#1E3A5F" }, svg); texto(svg, p.x + 8, p.y - 8, nombres[i][j], { "font-size": 15 }); });
    });
    // mangos de arrastre: transversales (círculos) y paralelas b y c (cuadrados)
    [["t1", 0, st.ya], ["t1", 1, st.yc], ["t2", 0, st.ya], ["t2", 1, st.yc]].forEach(([t, k, y]) => {
      svgEl("circle", { cx: st[t][k], cy: y, r: 12, fill: "#F59E0B", opacity: .85, class: "mango" }, svg);
    });
    [["yb", 40], ["yc", 40]].forEach(([y, x]) => {
      const yy = y === "yb" ? yb(x) : st.yc;
      svgEl("rect", { x: x - 11, y: yy - 11, width: 22, height: 22, rx: 4, fill: "#0E7C7B", class: "mango" }, svg);
    });
    // medidas (1 unidad = 20 px → cm)
    const L = (p, q) => dist(p, q) / 20;
    const AB = L(P[0][0], P[0][1]), BC = L(P[0][1], P[0][2]), A2B2 = L(P[1][0], P[1][1]), B2C2 = L(P[1][1], P[1][2]);
    const r1 = AB / BC, r2 = A2B2 / B2C2, iguales = Math.abs(r1 - r2) < 0.01;
    out.innerHTML = `<table class="tabla-raz"><tr><td>AB = ${dec(AB, 1)} cm</td><td>BC = ${dec(BC, 1)} cm</td><td>${frac("AB", "BC")} ≈ <b>${dec(r1)}</b></td></tr>
      <tr><td>A′B′ = ${dec(A2B2, 1)} cm</td><td>B′C′ = ${dec(B2C2, 1)} cm</td><td>${frac("A′B′", "B′C′")} ≈ <b>${dec(r2)}</b></td></tr></table>
      <p class="${iguales ? "ok" : "error"}">${iguales ? "✔ Las razones son iguales: las paralelas determinan segmentos proporcionales." : "✘ Las razones son distintas: la recta b no es paralela a las otras, y el teorema ya no se cumple."}</p>`;
  }
  const pos = e => { const r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * 340 / r.height }; };
  // se toma el mango más cercano al punto tocado (más cómodo en celulares)
  svg.addEventListener("pointerdown", e => {
    const p = pos(e);
    const mangos = [{ tipo: "t", t: "t1", k: 0, x: st.t1[0], y: st.ya }, { tipo: "t", t: "t1", k: 1, x: st.t1[1], y: st.yc },
      { tipo: "t", t: "t2", k: 0, x: st.t2[0], y: st.ya }, { tipo: "t", t: "t2", k: 1, x: st.t2[1], y: st.yc },
      { tipo: "y", y: "yb", x: 40, y0: yb(40) }, { tipo: "y", y: "yc", x: 40, y0: st.yc }];
    let mejor = null, dm = 32;
    mangos.forEach(m => { const d = Math.hypot(p.x - m.x, p.y - (m.tipo === "t" ? m.y : m.y0)); if (d < dm) { dm = d; mejor = m; } });
    if (mejor) { arrastre = mejor; svg.setPointerCapture(e.pointerId); e.preventDefault(); }
  });
  svg.addEventListener("pointermove", e => {
    if (!arrastre) return;
    const p = pos(e);
    if (arrastre.tipo === "t") st[arrastre.t][arrastre.k] = Math.min(X1 - 30, Math.max(X0 + 30, p.x));
    else if (arrastre.y === "yb") st.yb = Math.min(st.yc - 40, Math.max(st.ya + 40, p.y));
    else st.yc = Math.min(320, Math.max(st.yb + 40, p.y));
    dibujar();
  });
  const soltar = () => { arrastre = null; };
  svg.addEventListener("pointerup", soltar); svg.addEventListener("pointercancel", soltar);
  incl.addEventListener("change", dibujar);
  dibujar();
}

/* ---------- 3. calculadora de Thales ---------- */
function iniciarCalcThales() {
  const b = document.getElementById("c-calc"); if (!b) return;
  const out = document.getElementById("c-res");
  const f = () => {
    const ab = leerDec("c-ab"), bc = leerDec("c-bc"), ab2 = leerDec("c-ab2");
    if (ab === null || bc === null || ab2 === null) { out.innerHTML = `<li class="error">Escribí tres medidas positivas.</li>`; return; }
    const x = bc * ab2 / ab;
    out.innerHTML = `<li>Escribimos la proporción: ${frac("AB", "BC")} = ${frac("A′B′", "B′C′")} → ${frac(dec(ab), dec(bc))} = ${frac(dec(ab2), "x")}</li>
      <li>Propiedad fundamental: ${dec(ab)} · x = ${dec(bc)} · ${dec(ab2)} = ${dec(bc * ab2)}</li>
      <li>x = ${dec(bc * ab2)} : ${dec(ab)} = <b>${dec(x)}</b></li>
      <li>Control: ${frac(dec(ab), dec(bc))} ≈ ${dec(ab / bc, 3)} y ${frac(dec(ab2), dec(x))} ≈ ${dec(ab2 / x, 3)} ✔</li>`;
  };
  b.addEventListener("click", f); f();
}

/* ---------- 4. desafío rápido ---------- */
function iniciarDesafio() {
  const en = document.getElementById("d-enun"); if (!en) return;
  const fb = document.getElementById("d-fb"); let sol = 0;
  const nuevo = () => {
    const k = mezclar([1.5, 2, 2.5, 3, 0.5])[0], ab = al(2, 9), bc = al(2, 9);
    const ab2 = ab * k; sol = bc * k;
    en.innerHTML = `a ∥ b ∥ c · AB = ${dec(ab)} cm, BC = ${dec(bc)} cm, A′B′ = ${dec(ab2)} cm, B′C′ = x`;
    fb.textContent = ""; document.getElementById("d-x").value = "";
  };
  document.getElementById("d-ver").addEventListener("click", () => {
    const v = leerDec("d-x");
    if (v === null) { fb.innerHTML = `<span class="error">Escribí un número.</span>`; return; }
    if (Math.abs(v - sol) < 0.01) { fb.innerHTML = `<span class="ok">¡Correcto! x = ${dec(sol)} cm</span>`; festejar(mezclar(FRASES)[0]); }
    else fb.innerHTML = `<span class="error">Todavía no. Planteá ${frac("AB", "BC")} = ${frac("A′B′", "x")} y aplicá la propiedad fundamental.</span>`;
  });
  document.getElementById("d-nuevo").addEventListener("click", nuevo);
  nuevo();
}

/* ---------- 5. triángulo con DE paralelo a BC ---------- */
function iniciarTriangulo() {
  const svg = document.getElementById("tr-svg"); if (!svg) return;
  const sl = document.getElementById("tr-k"), out = document.getElementById("tr-res"), kv = document.getElementById("tr-kv");
  const A = { x: 220, y: 30 }, B = { x: 40, y: 300 }, C = { x: 520, y: 300 };
  const AB = 6, AC = 8, BC = 10; // medidas en cm
  const f = () => {
    const p = parseInt(sl.value, 10), k = p / 100;
    const D = { x: A.x + k * (B.x - A.x), y: A.y + k * (B.y - A.y) }, E = { x: A.x + k * (C.x - A.x), y: A.y + k * (C.y - A.y) };
    svg.innerHTML = "";
    svgEl("polygon", { points: `${A.x},${A.y} ${D.x},${D.y} ${E.x},${E.y}`, fill: "#F59E0B", opacity: .22 }, svg);
    svgEl("polygon", { points: `${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`, fill: "none", stroke: "#1E3A5F", "stroke-width": 3 }, svg);
    svgEl("line", { x1: D.x, y1: D.y, x2: E.x, y2: E.y, stroke: "#0E7C7B", "stroke-width": 4 }, svg);
    [[A, "A", -6, -10], [B, "B", -22, 18], [C, "C", 8, 18], [D, "D", -24, 4], [E, "E", 10, 4]].forEach(([q, n, dx, dy]) => {
      svgEl("circle", { cx: q.x, cy: q.y, r: 5, fill: "#F59E0B" }, svg); texto(svg, q.x + dx, q.y + dy, n);
    });
    const g = mcd(p, 100);
    kv.innerHTML = `razón = ${frac(p / g, 100 / g)}`;
    out.innerHTML = `<table class="tabla-act"><thead><tr><th></th><th>AD</th><th>AE</th><th>DE</th></tr></thead><tbody>
      <tr><td><b>ADE</b></td><td>${dec(AB * k)} cm</td><td>${dec(AC * k)} cm</td><td>${dec(BC * k)} cm</td></tr>
      <tr><td><b>ABC</b></td><td>${AB} cm</td><td>${AC} cm</td><td>${BC} cm</td></tr></tbody></table>
      <p>${frac("AD", "AB")} = ${frac("AE", "AC")} = ${frac("DE", "BC")} = ${dec(k)}. ¡La razón es la misma para los tres lados!</p>`;
  };
  sl.addEventListener("input", f); f();
}

/* ---------- 6. divisor de segmentos paso a paso ---------- */
function iniciarDivisor() {
  const svg = document.getElementById("dv-svg"); if (!svg) return;
  const txt = document.getElementById("dv-txt"); let paso = 0;
  const PASOS = ["Dibujamos el segmento AB.", "1) Desde A trazamos una semirrecta auxiliar con cualquier inclinación.",
    "2) Con el compás marcamos sobre ella segmentos iguales (tantos como partes).", "3) Unimos la última marca con B.",
    "4) Por las otras marcas trazamos paralelas a ese segmento (con escuadra y regla).", "¡Listo! Por el teorema de Thales, AB quedó dividido en partes iguales."];
  const dibujar = () => {
    const n = Math.min(10, Math.max(2, leer("dv-n", 2) || 5)), L = leerDec("dv-l") || 7;
    svg.innerHTML = "";
    const A = { x: 40, y: 220 }, B = { x: 500, y: 220 }, ang = 0.5, paso0 = 380 / n;
    const M = []; for (let i = 0; i <= n; i++) M.push({ x: A.x + i * paso0 * Math.cos(ang), y: A.y - i * paso0 * Math.sin(ang) });
    svgEl("line", { x1: A.x, y1: A.y, x2: B.x, y2: B.y, stroke: "#1E3A5F", "stroke-width": 4 }, svg);
    texto(svg, A.x - 22, A.y + 6, "A"); texto(svg, B.x + 8, B.y + 6, "B");
    if (paso >= 1) svgEl("line", { x1: A.x, y1: A.y, x2: M[n].x + 30 * Math.cos(ang), y2: M[n].y - 30 * Math.sin(ang), stroke: "#0E7C7B", "stroke-width": 2.5 }, svg);
    if (paso >= 2) M.slice(1).forEach((m, i) => { svgEl("circle", { cx: m.x, cy: m.y, r: 5, fill: "#0E7C7B" }, svg); texto(svg, m.x - 4, m.y - 10, String(i + 1), { "font-size": 13, fill: "#0E7C7B" }); });
    if (paso >= 3) svgEl("line", { x1: M[n].x, y1: M[n].y, x2: B.x, y2: B.y, stroke: "#F59E0B", "stroke-width": 3 }, svg);
    if (paso >= 4) for (let i = 1; i < n; i++) {
      const Q = { x: A.x + (B.x - A.x) * i / n, y: A.y };
      svgEl("line", { x1: M[i].x, y1: M[i].y, x2: Q.x, y2: Q.y, stroke: "#F59E0B", "stroke-width": 2, "stroke-dasharray": "6 4" }, svg);
      svgEl("circle", { cx: Q.x, cy: Q.y, r: 5, fill: "#F59E0B" }, svg);
    }
    txt.innerHTML = PASOS[paso] + (paso === 5 ? ` Cada parte mide ${frac(dec(L), n)} = ${dec(L / n, 3)} cm.` : "");
  };
  document.getElementById("dv-paso").addEventListener("click", () => { paso = Math.min(5, paso + 1); dibujar(); if (paso === 5) festejar("¡Construcción lista!"); });
  document.getElementById("dv-reini").addEventListener("click", () => { paso = 0; dibujar(); });
  ["dv-n", "dv-l"].forEach(id => document.getElementById(id).addEventListener("input", () => { paso = 0; dibujar(); }));
  dibujar();
}

/* ---------- 7. escape room «El secreto del faro» ---------- */
function iniciarEscape() {
  const cont = document.getElementById("er-cand"); if (!cont) return;
  const CANDADOS = [
    { t: "Candado 1 · Las calles", q: `Tres calles paralelas cortan dos avenidas. Sobre la primera avenida, AB = 60 m y BC = 80 m. Sobre la segunda, A′B′ = 90 m. ¿Cuántos metros mide B′C′?`, r: 120, pista: `${frac("60", "80")} = ${frac("90", "x")}` },
    { t: "Candado 2 · El triángulo", q: `En el triángulo ABC, DE ∥ BC. AD = 4 m, AB = 10 m y BC = 25 m. ¿Cuántos metros mide DE?`, r: 10, pista: `${frac("AD", "AB")} = ${frac("DE", "BC")}` },
    { t: "Candado 3 · La sombra del faro", q: `Una varilla de 2 m proyecta una sombra de 1,5 m. A la misma hora, la sombra del faro mide 18 m. ¿Cuántos metros mide el faro?`, r: 24, pista: `${frac("x", "18")} = ${frac("2", "1,5")}` },
    { t: "Candado 4 · La baranda", q: `Una baranda de 36 m se divide en tres tramos proporcionales a 2, 3 y 4. ¿Cuántos metros mide el tramo más largo?`, r: 16, pista: `36 : (2 + 3 + 4) = 4 m por parte` },
  ];
  let abiertos = 0, seg = 0, timer = null;
  const reloj = document.getElementById("er-reloj"), prog = document.getElementById("er-prog"), fin = document.getElementById("er-fin");
  const mostrarReloj = () => { reloj.textContent = `⏱️ ${String(Math.floor(seg / 60)).padStart(2, "0")}:${String(seg % 60).padStart(2, "0")}`; };
  const armar = () => {
    abiertos = 0; fin.innerHTML = ""; prog.textContent = "Candados abiertos: 0 de 4";
    const luz = document.getElementById("faro-luz"); if (luz) luz.setAttribute("fill", "#9CA3AF");
    cont.innerHTML = CANDADOS.map((c, i) => `<div class="candado" id="cd${i}"><span class="estado" aria-hidden="true">🔒</span><h3>${c.t}</h3><p>${c.q}</p>
      <div class="control"><label for="cd${i}-x">Código:</label><input id="cd${i}-x" inputmode="decimal" type="text"><button class="btn navy" data-i="${i}">Abrir</button><button class="btn sec" data-p="${i}">💡 Pista</button></div>
      <p id="cd${i}-fb" aria-live="polite"></p></div>`).join("");
    cont.querySelectorAll("button[data-i]").forEach(b => b.addEventListener("click", () => {
      const i = +b.dataset.i, caja = document.getElementById("cd" + i), fbk = document.getElementById(`cd${i}-fb`);
      if (caja.classList.contains("abierto")) return;
      const v = leerDec(`cd${i}-x`);
      if (v === null) { fbk.innerHTML = `<span class="error">Escribí un número.</span>`; return; }
      if (Math.abs(v - CANDADOS[i].r) < 0.01) {
        caja.classList.add("abierto"); caja.querySelector(".estado").textContent = "🔓"; abiertos++;
        fbk.innerHTML = `<span class="ok">¡Candado abierto!</span>`;
        prog.textContent = `Candados abiertos: ${abiertos} de 4`;
        if (abiertos === 4) {
          clearInterval(timer); timer = null;
          const luz = document.getElementById("faro-luz"); if (luz) luz.setAttribute("fill", "#FDE047");
          fin.innerHTML = `<div class="clave teal"><strong>🗼 ¡El faro volvió a encenderse!</strong> Lo lograron en ${reloj.textContent.replace("⏱️ ", "")}. Ahora expliquen al resto de la clase cómo resolvieron cada candado.</div>`;
          festejar("¡Faro encendido! 🗼");
        } else festejar(mezclar(FRASES)[0]);
      } else fbk.innerHTML = `<span class="error">El candado no cede. Revisá la proporción y volvé a intentar.</span>`;
    }));
    cont.querySelectorAll("button[data-p]").forEach(b => b.addEventListener("click", () => {
      const i = +b.dataset.p; document.getElementById(`cd${i}-fb`).innerHTML = `💡 ${CANDADOS[i].pista}`;
    }));
  };
  document.getElementById("er-inicio").addEventListener("click", () => { if (!timer) timer = setInterval(() => { seg++; mostrarReloj(); }, 1000); });
  document.getElementById("er-reini").addEventListener("click", () => { clearInterval(timer); timer = null; seg = 0; mostrarReloj(); armar(); });
  armar(); mostrarReloj();
}

function iniciarTema() {
  iniciarSombras(); iniciarThales(); iniciarCalcThales(); iniciarDesafio();
  iniciarTriangulo(); iniciarDivisor(); iniciarEscape();
}
