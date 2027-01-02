/* tema.js · Rumbo al Chenque: rectas y ángulos. Utilidades de comun.js: fmt, al, mezclar, festejar, FRASES. */
const NS = "http://www.w3.org/2000/svg";
const NAVY = "#174A86", NAR = "#F59E0B", TEAL = "#0E7C7B", GRIS = "#94A3B8";
const rad = g => g * Math.PI / 180, grad = r => r * 180 / Math.PI;
const $ = id => document.getElementById(id);
function el(svg, tag, at, txt) { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (txt !== undefined) e.textContent = txt; svg.appendChild(e); return e; }
// arrastre con mouse, lápiz o dedo: la manija no se vuelve a crear mientras se mueve
function arrastrable(svg, m, mover) {
  let activo = false;
  m.addEventListener("pointerdown", e => { activo = true; m.setPointerCapture(e.pointerId); e.preventDefault(); });
  m.addEventListener("pointermove", e => { if (activo) mover(punto(svg, e)); });
  ["pointerup", "pointercancel"].forEach(n => m.addEventListener(n, () => activo = false));
}
function punto(svg, e) { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); }
// punto a distancia r y ángulo g (grados, sentido antihorario como en la carpeta)
const pol = (cx, cy, r, g) => [cx + r * Math.cos(rad(g)), cy - r * Math.sin(rad(g))];
// arco de ángulo (sentido antihorario de g1 a g2)
function arcoAng(cx, cy, r, g1, g2) {
  const [x1, y1] = pol(cx, cy, r, g1), [x2, y2] = pol(cx, cy, r, g2), big = (g2 - g1) > 180 ? 1 : 0;
  return `M${x1} ${y1} A${r} ${r} 0 ${big} 0 ${x2} ${y2}`;
}
function clasif(g) { return g === 0 ? "nulo" : g < 90 ? "agudo" : g === 90 ? "recto" : g < 180 ? "obtuso" : g === 180 ? "llano" : g < 360 ? "cóncavo" : "de un giro completo"; }
const clasifSeg = t => t === 0 ? "nulo" : t < 324000 ? "agudo" : t === 324000 ? "recto" : t < 648000 ? "obtuso" : t === 648000 ? "llano" : t < 1296000 ? "cóncavo" : "de un giro completo";
/* ---------- sistema sexagesimal (todo en segundos) ---------- */
const aSeg = (d, m, s) => d * 3600 + m * 60 + s;
function gms(t) { const d = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60; return `${d}° ${m}′ ${s}″`; }
function gmsCorto(t) { const d = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60; return `${d}°` + (m || s ? ` ${m}′` : "") + (s ? ` ${s}″` : ""); }
function num(id, max = 9999) { const v = $(id).value.trim() === "" ? 0 : Number($(id).value); return Number.isInteger(v) && v >= 0 && v <= max ? v : null; }

function iniciarTema() {
  if ($("tr-svg")) { transportador(); ojoPiloto(); }
  if ($("cs-calc")) { calculadora(); canjes(); detective(); }
  if ($("rc-svg")) { rectasCortan(); complemento(); clasifica(); }
  if ($("mz-svg")) { escuadra(); mediatriz(); bisectriz(); tesoro(); }
}

/* ---------- transportador virtual ---------- */
function transportador() {
  const svg = $("tr-svg"), r = $("tr-r"), out = $("tr-out"); svg.setAttribute("viewBox", "0 0 400 330");
  const cx = 200, cy = 175, R = 140;
  const fondo = el(svg, "g", {}), h = el(svg, "circle", { r: 13, fill: NAR, stroke: "#fff", "stroke-width": 3, class: "manija" });
  arrastrable(svg, h, p => { let a = Math.round(grad(Math.atan2(cy - p.y, p.x - cx))); if (a < 0) a += 360; poner(a); });
  function dibujar(g) {
    fondo.innerHTML = "";
    el(fondo, "circle", { cx, cy, r: R, fill: "#FFF8EC", stroke: GRIS, "stroke-width": 1.5 });
    for (let k = 0; k < 360; k += 10) { const [x1, y1] = pol(cx, cy, R, k), [x2, y2] = pol(cx, cy, R - (k % 30 ? 8 : 14), k); el(fondo, "line", { x1, y1, x2, y2, stroke: NAVY, "stroke-width": k % 90 ? 1 : 2.5 }); }
    for (let k = 0; k < 360; k += 30) { const [x, y] = pol(cx, cy, R - 28, k); el(fondo, "text", { x, y: y + 5, "text-anchor": "middle", "font-size": 12, fill: NAVY }, k); }
    if (g > 0 && g < 360) el(fondo, "path", { d: arcoAng(cx, cy, 45, 0, g) + ` L${cx} ${cy}Z`, fill: NAR, opacity: .35 });
    const [x1, y1] = pol(cx, cy, R + 12, 0), [x2, y2] = pol(cx, cy, R + 12, g);
    el(fondo, "line", { x1: cx, y1: cy, x2: x1, y2: y1, stroke: NAVY, "stroke-width": 4 });
    el(fondo, "line", { x1: cx, y1: cy, x2, y2, stroke: TEAL, "stroke-width": 4 });
    el(fondo, "circle", { cx, cy, r: 6, fill: NAVY });
    h.setAttribute("cx", x2); h.setAttribute("cy", y2);
    out.innerHTML = `El ángulo mide <b>${g}°</b>: es ${g === 360 ? "<b>un giro completo</b>" : `un ángulo <b>${clasif(g)}</b>`}.`;
  }
  function poner(g) { r.value = g; dibujar(g); }
  r.addEventListener("input", () => dibujar(Number(r.value)));
  $("tr-90").onclick = () => poner(90); $("tr-180").onclick = () => poner(180);
  dibujar(50);
}

/* ---------- juego Ojo de piloto ---------- */
function ojoPiloto() {
  const svg = $("oj-svg"); svg.setAttribute("viewBox", "0 0 400 280"); const fb = $("oj-fb"); let nivel = 1, ang = 0, base = 0, pts = 0, tiempo = 0, timer = null, espera = null, hecho = false;
  function nuevo() {
    hecho = false; $("oj-x").value = ""; fb.textContent = "";
    ang = nivel === 1 ? al(1, 17) * 10 : al(10, 175); base = nivel === 1 ? 0 : al(0, 11) * 15;
    const cx = 200, cy = 140; svg.innerHTML = "";
    const [x1, y1] = pol(cx, cy, 110, base), [x2, y2] = pol(cx, cy, 110, base + ang);
    el(svg, "path", { d: arcoAng(cx, cy, 34, base, base + ang), fill: "none", stroke: NAR, "stroke-width": 4 });
    el(svg, "line", { x1: cx, y1: cy, x2: x1, y2: y1, stroke: NAVY, "stroke-width": 4, "stroke-linecap": "round" });
    el(svg, "line", { x1: cx, y1: cy, x2, y2, stroke: NAVY, "stroke-width": 4, "stroke-linecap": "round" });
    el(svg, "circle", { cx, cy, r: 6, fill: TEAL });
  }
  function comprobar() {
    if (hecho) return; const x = Number($("oj-x").value);
    if ($("oj-x").value === "" || !Number.isFinite(x) || x < 0 || x > 360) { fb.innerHTML = '<span class="error">Escribí un número entre 0 y 360.</span>'; return; }
    const err = Math.abs(x - ang), tol = nivel === 1 ? 10 : 8; hecho = true;
    if (err <= tol) { const p = err <= 3 ? 15 : 10; pts += p; fb.innerHTML = `<span class="ok">¡Buen ojo! Medía ${ang}° y te alejaste ${err}°. +${p} puntos.</span>`; if (err <= 3) festejar(FRASES[al(0, FRASES.length - 1)]); }
    else fb.innerHTML = `Medía <b>${ang}°</b> (${clasif(ang)}). Te alejaste ${err}°. Tip: compará con un ángulo recto (90°) o con uno llano (180°).`;
    $("oj-pts").textContent = `Puntos: ${pts}`;
    if (nivel === 3 && tiempo > 0) espera = setTimeout(() => { if (tiempo > 0) nuevo(); }, 1200);
  }
  function setNivel(n) {
    nivel = n; pts = 0; clearTimeout(espera); $("oj-pts").textContent = "Puntos: 0"; clearInterval(timer); $("oj-reloj").textContent = "⏱️ -";
    document.querySelectorAll("[data-nivel]").forEach(b => b.classList.toggle("on", Number(b.dataset.nivel) === n));
    if (n === 3) { tiempo = 60; $("oj-reloj").textContent = "⏱️ 60 s"; timer = setInterval(() => { tiempo--; $("oj-reloj").textContent = `⏱️ ${tiempo} s`; if (tiempo <= 0) { clearInterval(timer); hecho = true; fb.innerHTML = `<b>¡Tiempo!</b> Hiciste ${pts} puntos. Tocá \"Nivel 3\" para intentarlo de nuevo.`; if (pts >= 60) festejar("¡Ojo de piloto!"); } }, 1000); }
    nuevo();
  }
  document.querySelectorAll("[data-nivel]").forEach(b => b.onclick = () => setNivel(Number(b.dataset.nivel)));
  $("oj-ver").onclick = comprobar; $("oj-otro").onclick = () => { if (nivel !== 3 || tiempo > 0) { clearTimeout(espera); nuevo(); } };
  $("oj-x").addEventListener("keydown", e => { if (e.key === "Enter") comprobar(); });
  nuevo();
}

/* ---------- calculadora sexagesimal paso a paso ---------- */
function calculadora() {
  const op = $("cs-op"), res = $("cs-res");
  op.onchange = () => { const n = op.value === "*" || op.value === ":"; $("cs-wb").hidden = n; $("cs-wn").hidden = !n; res.innerHTML = ""; };
  $("cs-calc").onclick = () => {
    const A = [num("cs-ad", 999), num("cs-am", 59), num("cs-as", 59)], B = [num("cs-bd", 999), num("cs-bm", 59), num("cs-bs", 59)], n = num("cs-n", 99);
    if (A.includes(null) || (["+", "-"].includes(op.value) && B.includes(null))) { res.innerHTML = '<p class="error">Revisá los datos: números naturales; minutos y segundos menores que 60.</p>'; return; }
    const [ad, am, as] = A, [bd, bm, bs] = B, p = [];
    let t;
    if (op.value === "+") {
      let s = as + bs, m = am + bm, d = ad + bd; p.push(`Sumamos cada unidad: ${d}° ${m}′ ${s}″`);
      if (s >= 60) { m += Math.floor(s / 60); s %= 60; p.push(`Canjeamos 60″ por 1′: ${d}° ${m}′ ${s}″`); }
      if (m >= 60) { d += Math.floor(m / 60); m %= 60; p.push(`Canjeamos 60′ por 1°: ${d}° ${m}′ ${s}″`); }
      t = aSeg(d, m, s);
    } else if (op.value === "-") {
      if (aSeg(ad, am, as) < aSeg(bd, bm, bs)) { res.innerHTML = '<p class="error">Para restar, el ángulo A tiene que ser mayor o igual que B.</p>'; return; }
      let d = ad, m = am, s = as;
      if (s < bs) {
        if (m === 0) { d -= 1; m = 60; p.push(`Como ${as}″ no alcanza y no hay minutos para pedir, primero canjeamos 1° = 60′: ${d}° ${m}′ ${s}″`); }
        m -= 1; s += 60; p.push(`${as ? `Como ${as}″ no alcanza, p` : "P"}edimos 1′ = 60″: ${d}° ${m}′ ${s}″`);
      }
      if (m < bm) { d -= 1; m += 60; p.push(`Como los minutos no alcanzan, pedimos 1° = 60′: ${d}° ${m}′ ${s}″`); }
      p.push(`Restamos cada unidad: (${d} − ${bd})° (${m} − ${bm})′ (${s} − ${bs})″`);
      t = aSeg(d - bd, m - bm, s - bs);
    } else if (op.value === "*") {
      if (n === null || n < 1) { res.innerHTML = '<p class="error">Escribí un número natural n entre 1 y 99.</p>'; return; }
      let s = as * n, m = am * n, d = ad * n; p.push(`Multiplicamos cada unidad por ${n}: ${d}° ${m}′ ${s}″`);
      if (s >= 60) { m += Math.floor(s / 60); s %= 60; p.push(`Canjeamos los segundos: ${d}° ${m}′ ${s}″`); }
      if (m >= 60) { d += Math.floor(m / 60); m %= 60; p.push(`Canjeamos los minutos: ${d}° ${m}′ ${s}″`); }
      t = aSeg(d, m, s);
    } else {
      if (n === null || n < 1) { res.innerHTML = '<p class="error">Escribí un número natural n entre 1 y 99.</p>'; return; }
      const d = Math.floor(ad / n), rd = ad % n; p.push(`${ad}° : ${n} = ${d}° y sobran ${rd}°`);
      const mm = rd * 60 + am, m = Math.floor(mm / n), rm = mm % n; p.push(`${rd}° = ${rd * 60}′; ${rd * 60}′ + ${am}′ = ${mm}′; ${mm}′ : ${n} = ${m}′ y sobran ${rm}′`);
      const ss = rm * 60 + as, s = Math.floor(ss / n), rs = ss % n; p.push(`${rm}′ = ${rm * 60}″; ${rm * 60}″ + ${as}″ = ${ss}″; ${ss}″ : ${n} = ${s}″` + (rs ? ` y sobran ${rs}″` : ""));
      t = aSeg(d, m, s);
      if (rs) p.push(`La división no es exacta: queda un resto de ${rs}″.`);
    }
    res.innerHTML = `<ol class="pasos">${p.map(x => `<li>${x}</li>`).join("")}</ol><p class="resultado">Resultado: ${gmsCorto(t)}</p>`;
  };
}
/* ---------- práctica de canjes ---------- */
function canjes() {
  let esperado = null;
  function nuevo() {
    const tipo = al(0, 2); ["cj-d", "cj-m", "cj-s"].forEach(i => $(i).value = ""); $("cj-fb").textContent = "";
    if (tipo === 0) { const m = al(61, 400); esperado = [Math.floor(m / 60), m % 60, 0]; $("cj-q").textContent = `Expresá ${m}′ en grados y minutos.`; }
    else if (tipo === 1) { const s = al(3601, 9000); esperado = [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60]; $("cj-q").textContent = `Expresá ${String(s).replace(/\B(?=(\d{3})+(?!\d))/g, " ")}″ en grados, minutos y segundos.`; }
    else { const d = al(1, 5), m = al(1, 59); esperado = [0, d * 60 + m, 0]; $("cj-q").textContent = `¿Cuántos minutos son ${d}° ${m}′? (usá solo el casillero de minutos)`; }
  }
  $("cj-ver").onclick = () => {
    const v = [num("cj-d"), num("cj-m"), num("cj-s")];
    if (v.includes(null)) { $("cj-fb").innerHTML = '<span class="error">Escribí números naturales.</span>'; return; }
    if (v.every((x, i) => x === esperado[i])) { $("cj-fb").innerHTML = '<span class="ok">¡Correcto!</span>'; festejar(FRASES[al(0, FRASES.length - 1)]); }
    else $("cj-fb").innerHTML = "Todavía no. Recordá: 1° = 60′ y 1′ = 60″. Dividí por 60 y fijate el resto.";
  };
  $("cj-otro").onclick = nuevo; nuevo();
}

/* ---------- detective de canjes ---------- */
const CASOS = [
  { q: "35° 50′ + 12° 30′ = 47° 80′ = 48° 20′", ok: true, x: "80′ = 60′ + 20′, es decir, 1° 20′. El canje está bien hecho." },
  { q: "80° − 24° 15′ = 79° 100′ − 24° 15′ = 55° 85′", ok: false, x: "Canjeó 1° por 100′, pero 1° = 60′. Lo correcto: 79° 60′ − 24° 15′ = <b>55° 45′</b>." },
  { q: "(10° 25′) · 4 = 40° 100′ = 41° 0′", ok: false, x: "100′ no es 1°: es 60′ + 40′. Lo correcto: 40° 100′ = <b>41° 40′</b>." },
  { q: "65° : 2 = 32° 30′", ok: true, x: "65° : 2 = 32° y sobra 1°, que son 60′. Y 60′ : 2 = 30′." },
  { q: "90° − 41° 20′ = 49° 40′", ok: false, x: "Pidió prestado 1° para tener 60′, pero no lo descontó. Lo correcto: 89° 60′ − 41° 20′ = <b>48° 40′</b>." },
  { q: "50° 30′ : 4 = 12° 7′ (y sobran 2′)", ok: false, x: "50° : 4 = 12° y sobran 2°: se olvidó de pasarlos a minutos. 120′ + 30′ = 150′; 150′ : 4 = 37′ y sobran 2′ = 120″; 120″ : 4 = 30″. Lo correcto: <b>12° 37′ 30″</b>." }];
function detective() {
  let orden = mezclar(CASOS.slice()), i = 0, pts = 0;
  function ver() { $("dt-q").textContent = orden[i].q; $("dt-fb").textContent = ""; $("dt-si").disabled = $("dt-no").disabled = false; $("dt-sig").hidden = true; $("dt-pts").textContent = `Caso ${i + 1} de ${orden.length} · Aciertos: ${pts}`; }
  function responder(r) {
    const c = orden[i], bien = r === c.ok; if (bien) pts++; $("dt-si").disabled = $("dt-no").disabled = true;
    $("dt-fb").innerHTML = (bien ? '<span class="ok">¡Bien visto!</span> ' : '<span class="error">Mirá de nuevo.</span> ') + c.x;
    $("dt-pts").textContent = `Caso ${i + 1} de ${orden.length} · Aciertos: ${pts}`; $("dt-sig").textContent = i + 1 < orden.length ? "Siguiente caso ▶" : "🔄 Jugar otra vez"; $("dt-sig").hidden = false;
    if (i + 1 === orden.length && pts === orden.length) festejar("¡Detective experto!");
  }
  $("dt-si").onclick = () => responder(true); $("dt-no").onclick = () => responder(false);
  $("dt-sig").onclick = () => { if (i + 1 < orden.length) i++; else { orden = mezclar(CASOS.slice()); i = 0; pts = 0; } ver(); };
  ver();
}
/* ---------- dos rectas que se cortan ---------- */
function rectasCortan() {
  const svg = $("rc-svg"), r = $("rc-r"), cx = 200, cy = 130;
  function dib() {
    const a = Number(r.value), b = 180 - a; svg.innerHTML = "";
    const arcos = [[0, a, NAR, 46, "α"], [a, 180, TEAL, 36, "β"], [180, 180 + a, NAR, 46, "γ"], [180 + a, 360, TEAL, 36, "δ"]];
    arcos.forEach(([g1, g2, c, rr, n]) => { el(svg, "path", { d: arcoAng(cx, cy, rr, g1, g2), fill: "none", stroke: c, "stroke-width": 4 }); const [x, y] = pol(cx, cy, rr + 20, (g1 + g2) * 0.5); el(svg, "text", { x, y: y + 6, "text-anchor": "middle", "font-size": 18, fill: c, "font-style": "italic" }, n); });
    let [x1, y1] = pol(cx, cy, 180, 0), [x2, y2] = pol(cx, cy, 180, 180); el(svg, "line", { x1, y1, x2, y2, stroke: NAVY, "stroke-width": 4 });
    [x1, y1] = pol(cx, cy, 150, a); [x2, y2] = pol(cx, cy, 150, a + 180); el(svg, "line", { x1, y1, x2, y2, stroke: NAVY, "stroke-width": 4 });
    el(svg, "text", { x: 375, y: 122, "font-size": 16, "font-weight": 800, fill: NAVY }, "M"); el(svg, "text", { x: x1 + 6, y: y1, "font-size": 16, "font-weight": 800, fill: NAVY }, "N");
    $("rc-out").innerHTML = `α = γ = <b>${a}°</b> &nbsp;·&nbsp; β = δ = <b>${b}°</b> &nbsp;·&nbsp; α + β = ${a}° + ${b}° = 180°`;
  }
  r.addEventListener("input", dib); dib();
}
function complemento() {
  $("cp-calc").onclick = () => {
    const d = num("cp-d", 180), m = num("cp-m", 59), s = num("cp-s", 59);
    if ([d, m, s].includes(null) || aSeg(d, m, s) > 648000) { $("cp-res").innerHTML = '<p class="error">Escribí un ángulo de hasta 180°, con números naturales; los minutos y los segundos, menores que 60.</p>'; return; }
    const t = aSeg(d, m, s), out = [`<li>El ángulo ${gmsCorto(t)} es <b>${clasifSeg(t)}</b>.</li>`];
    out.push(t <= 324000 ? `<li>Complemento: 90° − ${gmsCorto(t)} = <b>${gmsCorto(324000 - t)}</b></li>` : "<li>No tiene complemento: es mayor que 90°.</li>");
    out.push(`<li>Suplemento: 180° − ${gmsCorto(t)} = <b>${gmsCorto(648000 - t)}</b></li>`);
    $("cp-res").innerHTML = `<ol class="pasos">${out.join("")}</ol>`;
  };
  $("cp-calc").click();
}
function clasifica() {
  const tipos = ["nulo", "agudo", "recto", "obtuso", "llano", "cóncavo"]; let racha = 0, ok = "", resuelto = false;
  function nuevo() {
    ok = tipos[al(0, 5)]; resuelto = false;
    const g = { nulo: 0, agudo: al(1, 89), recto: 90, obtuso: al(91, 179), llano: 180, "cóncavo": al(181, 359) }[ok];
    $("cl-q").textContent = `${g}°`; $("cl-fb").textContent = "";
    $("cl-ops").innerHTML = tipos.map(t => `<button class="btn sec" data-t="${t}">${t}</button>`).join("");
    $("cl-ops").querySelectorAll("button").forEach(b => b.onclick = () => {
      if (resuelto) return; resuelto = true;
      if (b.dataset.t === ok) { racha++; $("cl-fb").innerHTML = `<span class="ok">¡Bien! Racha: ${racha}</span>`; if (racha % 5 === 0) festejar(`¡Racha de ${racha}!`); setTimeout(nuevo, 800); }
      else { racha = 0; $("cl-fb").innerHTML = `No: ${$("cl-q").textContent} es <b>${ok}</b>. Agudo: menor que 90°; obtuso: entre 90° y 180°; cóncavo: entre 180° y 360°.`; setTimeout(nuevo, 4000); }
    });
  }
  nuevo();
}

/* ---------- taller de regla y compás ---------- */
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
// arco de circunferencia de centro c que pasa cerca del punto p (span en grados a cada lado)
function arcoHacia(c, r, p, span = 22) {
  const t = Math.atan2(p[1] - c[1], p[0] - c[0]), t1 = t - rad(span), t2 = t + rad(span);
  return `M${c[0] + r * Math.cos(t1)} ${c[1] + r * Math.sin(t1)} A${r} ${r} 0 0 1 ${c[0] + r * Math.cos(t2)} ${c[1] + r * Math.sin(t2)}`;
}
function cortes(c1, c2, r) { // intersección de dos circunferencias de igual radio
  const m = [(c1[0] + c2[0]) * 0.5, (c1[1] + c2[1]) * 0.5], d = dist(c1, c2), h = Math.sqrt(Math.max(r * r - d * d * 0.25, 0));
  const ux = (c2[0] - c1[0]) / d, uy = (c2[1] - c1[1]) / d; return [[m[0] - uy * h, m[1] + ux * h], [m[0] + uy * h, m[1] - ux * h]];
}
function etiqueta(svg, p, t, dx = 8, dy = -8, c = NAVY) { el(svg, "text", { x: p[0] + dx, y: p[1] + dy, "font-size": 16, "font-style": "italic", "font-weight": 700, fill: c }, t); }
function pasoAPaso(prefijo, total, textos, dibujar) {
  let paso = 0; const ir = k => { paso = Math.max(0, Math.min(total - 1, k)); $(prefijo + "-txt").innerHTML = `<b>Paso ${paso + 1} de ${total}.</b> ${textos[paso]}`; dibujar(paso); };
  $(prefijo + "-sig").onclick = () => ir(paso + 1); $(prefijo + "-ant").onclick = () => ir(paso - 1); $(prefijo + "-rei").onclick = () => ir(0);
  ir(0); return () => dibujar(paso);
}
function mediatriz() {
  const svg = $("mz-svg"); let A = [120, 168], B = [320, 152]; svg.setAttribute("viewBox", "0 0 440 360");
  const T = ["Trazamos el segmento ab. Podés mover a y b.", "Abrimos el compás <b>más que la mitad</b> de ab y, con centro en a, trazamos un arco arriba y otro abajo.",
    "Sin cambiar la abertura, trazamos los arcos con centro en b.", "Los arcos se cortan en dos puntos: p y q.", "Unimos p y q con la regla: esa recta es la <b>mediatriz</b> de ab.",
    "La mediatriz pasa por el punto medio m y es perpendicular a ab. Mové a o b: p sigue a la misma distancia de a y de b."];
  const capa = el(svg, "g", {}), manijas = [0, 1].map(() => el(svg, "circle", { r: 11, fill: NAVY, stroke: "#fff", "stroke-width": 3, class: "mov" }));
  function dib(k) {
    capa.innerHTML = ""; const r = dist(A, B) * 0.6, [p, q] = cortes(A, B, r), m = [(A[0] + B[0]) * 0.5, (A[1] + B[1]) * 0.5];
    if (k >= 1) [p, q].forEach(x => el(capa, "path", { d: arcoHacia(A, r, x), class: "arco" + (k === 1 ? " dib" : "") }));
    if (k >= 2) [p, q].forEach(x => el(capa, "path", { d: arcoHacia(B, r, x), class: "arco" + (k === 2 ? " dib" : "") }));
    if (k >= 4) { const ux = q[0] - p[0], uy = q[1] - p[1]; el(capa, "line", { x1: p[0] - ux * 0.12, y1: p[1] - uy * 0.12, x2: q[0] + ux * 0.12, y2: q[1] + uy * 0.12, stroke: NAR, "stroke-width": 4, class: k === 4 ? "dib" : "" }); }
    el(capa, "line", { x1: A[0], y1: A[1], x2: B[0], y2: B[1], stroke: NAVY, "stroke-width": 4 });
    if (k >= 3) { [[p, "p"], [q, "q"]].forEach(([x, n]) => { el(capa, "circle", { cx: x[0], cy: x[1], r: 5, fill: TEAL }); etiqueta(capa, x, n, 8, -8, TEAL); }); }
    if (k >= 5) {
      el(capa, "line", { x1: p[0], y1: p[1], x2: A[0], y2: A[1], stroke: TEAL, "stroke-width": 2, "stroke-dasharray": "4 4" }); el(capa, "line", { x1: p[0], y1: p[1], x2: B[0], y2: B[1], stroke: TEAL, "stroke-width": 2, "stroke-dasharray": "4 4" });
      el(capa, "circle", { cx: m[0], cy: m[1], r: 5, fill: NAR }); etiqueta(capa, m, "m", 8, 20, NAR);
      const cm = x => (x * 0.025).toFixed(1).replace(".", ",");
      el(capa, "text", { x: 12, y: 350, "font-size": 14, fill: NAVY, "font-weight": 700 }, `pa = ${cm(dist(p, A))} cm · pb = ${cm(dist(p, B))} cm · am = ${cm(dist(A, m))} cm · mb = ${cm(dist(m, B))} cm`);
    }
    [[A, "a"], [B, "b"]].forEach(([x, n], i) => { manijas[i].setAttribute("cx", x[0]); manijas[i].setAttribute("cy", x[1]); etiqueta(capa, x, n, -6, 30); });
  }
  manijas.forEach((c, i) => arrastrable(svg, c, pt => { const nx = [Math.max(30, Math.min(410, pt.x)), Math.max(150, Math.min(175, pt.y))]; if (dist(nx, i ? A : B) < 80) return; if (i) B = nx; else A = nx; redib(); }));
  const redib = pasoAPaso("mz", 6, T, dib);
}
/* ---------- perpendicular y paralela con escuadra ---------- */
function escuadra() {
  const svg = $("es-svg"), t = rad(6), u = [Math.cos(t), -Math.sin(t)], n = [-Math.sin(t), -Math.cos(t)], O = [30, 262]; let p = [190, 120];
  const mas = (q, a, v, b = 0, w = n) => [q[0] + a * v[0] + b * w[0], q[1] + a * v[1] + b * w[1]];
  const T = ["Tenemos una recta M y un punto p que no pertenece a M. Podés mover p.", "Apoyamos un lado del <b>ángulo recto</b> de la escuadra sobre la recta M.",
    "Deslizamos la escuadra sobre M hasta que el otro lado llegue a p.", "Trazamos la recta N por p. N es <b>perpendicular</b> a M: se cortan formando cuatro ángulos rectos.",
    "Ahora apoyamos la escuadra sobre N, con el ángulo recto en p.", "Trazamos la recta P por p. Como M y P son perpendiculares a N, P es <b>paralela</b> a M: no se cortan nunca."];
  const capa = el(svg, "g", {}), h = el(svg, "circle", { r: 10, fill: NAR, stroke: "#fff", "stroke-width": 3, class: "mov" });
  const recta = (a, b, c, x) => el(capa, "line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: c, "stroke-width": 4, class: x ? "dib" : "" });
  const cartabon = (q, v, lv, w, lw) => { const a = mas(q, lv, v), b = mas(q, lw, w); el(capa, "path", { d: `M${q} L${a} L${b}Z`, fill: NAR, "fill-opacity": .28, stroke: "#B45309", "stroke-width": 2, class: "dib" }); };
  const recto = (q, v, w) => { const a = mas(q, 14, v), b = mas(a, 14, w), c = mas(q, 14, w); el(capa, "path", { d: `M${a} L${b} L${c}`, fill: "none", stroke: TEAL, "stroke-width": 2.5 }); };
  function dib(k) {
    capa.innerHTML = ""; const a = (p[0] - O[0]) * u[0] + (p[1] - O[1]) * u[1], d = (p[0] - O[0]) * n[0] + (p[1] - O[1]) * n[1], f = mas(O, a, u), ab = [-n[0], -n[1]];
    if (k === 1) cartabon(mas(f, Math.min(90, 285 - a), u), u, 85, n, d + 20);
    if (k === 2) cartabon(f, u, 85, n, d + 20);
    if (k === 4) cartabon(p, u, 105, ab, Math.min(70, d - 8));
    recta(mas(O, -10, u), mas(O, 375, u), NAVY); etiqueta(capa, mas(O, 380, u), "M", 0, 5);
    if (k >= 3) { recta(mas(f, -26, n), mas(f, d + 55, n), TEAL, k === 3); etiqueta(capa, mas(f, d + 55, n), "N", 8, 8, TEAL); recto(f, u, n); }
    if (k >= 5) { recta(mas(O, -10, u, d), mas(O, 375, u, d), "#7C5CC4", true); etiqueta(capa, mas(O, 380, u, d), "P", 0, 5, "#7C5CC4"); recto(p, u, ab); }
    h.setAttribute("cx", p[0]); h.setAttribute("cy", p[1]); etiqueta(capa, p, "p", -24, -8, "#B45309");
  }
  const redib = pasoAPaso("es", 6, T, dib);
  arrastrable(svg, h, q => { p = [Math.max(70, Math.min(300, q.x)), Math.max(85, Math.min(175, q.y))]; redib(); });
}
function bisectriz() {
  const svg = $("bz-svg"), sl = $("bz-r"), V = [170, 255], R = 90;
  const T = ["Este es el ángulo de vértice v. Elegí su amplitud con el deslizador.", "Con centro en v trazamos un arco que corta a los dos lados: los puntos c y d.",
    "Con centro en c y una abertura mayor que la mitad de cd, trazamos un arco dentro del ángulo.", "Con la misma abertura y centro en d, trazamos otro arco. Se cortan en e.",
    "Trazamos la semirrecta ve: es la <b>bisectriz</b>. Divide al ángulo en dos ángulos iguales."];
  function dib(k) {
    const g = Number(sl.value); svg.innerHTML = ""; $("bz-v").textContent = `${g}°`;
    const L1 = pol(V[0], V[1], 320, 0), L2 = pol(V[0], V[1], 260, g), C = pol(V[0], V[1], R, 0), Dd = pol(V[0], V[1], R, g);
    const r2 = dist(C, Dd) * 0.62, E = cortes(C, Dd, r2).sort((u, w) => dist(w, V) - dist(u, V))[0];
    el(svg, "path", { d: arcoAng(V[0], V[1], 34, 0, g), fill: "none", stroke: NAR, "stroke-width": 3 });
    if (k >= 1) { el(svg, "path", { d: arcoAng(V[0], V[1], R, -8, g + 8), class: "arco" + (k === 1 ? " dib" : "") }); [[C, "c"], [Dd, "d"]].forEach(([x, n]) => { el(svg, "circle", { cx: x[0], cy: x[1], r: 5, fill: TEAL }); etiqueta(svg, x, n, 6, 18, TEAL); }); }
    if (k >= 2) el(svg, "path", { d: arcoHacia(C, r2, E, 18), class: "arco" + (k === 2 ? " dib" : "") });
    if (k >= 3) { el(svg, "path", { d: arcoHacia(Dd, r2, E, 18), class: "arco" + (k === 3 ? " dib" : "") }); el(svg, "circle", { cx: E[0], cy: E[1], r: 5, fill: NAR }); etiqueta(svg, E, "e", 10, 18, NAR); }
    if (k >= 4) { const F = pol(V[0], V[1], 300, g * 0.5); el(svg, "line", { x1: V[0], y1: V[1], x2: F[0], y2: F[1], stroke: NAR, "stroke-width": 4, class: k === 4 ? "dib" : "" });
      const mitad = g % 2 ? `${(g - 1) * 0.5}° 30′` : `${g * 0.5}°`; el(svg, "text", { x: 12, y: 24, "font-size": 15, "font-weight": 700, fill: NAVY }, `${g}° : 2 = ${mitad} en cada parte`); }
    el(svg, "line", { x1: V[0], y1: V[1], x2: L1[0], y2: L1[1], stroke: NAVY, "stroke-width": 4 }); el(svg, "line", { x1: V[0], y1: V[1], x2: L2[0], y2: L2[1], stroke: NAVY, "stroke-width": 4 });
    el(svg, "circle", { cx: V[0], cy: V[1], r: 6, fill: NAVY }); etiqueta(svg, V, "v", -22, 6);
  }
  const redib = pasoAPaso("bz", 5, T, dib); sl.addEventListener("input", redib);
}
/* ---------- el tesoro del Chenque ---------- */
function tesoro() {
  const svg = $("ts-svg"), V = [40, 240], A = [220, 50], B = [350, 150], ANG = 50; let verMz = false, verBz = false, marca = null, intentos = 0, hallado = false;
  // solución: intersección de la bisectriz (semirrecta desde V a ANG·0.5) con la mediatriz de AB
  const u = [Math.cos(rad(ANG * 0.5)), -Math.sin(rad(ANG * 0.5))], M = [(A[0] + B[0]) * 0.5, (A[1] + B[1]) * 0.5], w = [-(B[1] - A[1]), B[0] - A[0]];
  const det = u[0] * (-w[1]) - u[1] * (-w[0]), t = ((M[0] - V[0]) * (-w[1]) - (M[1] - V[1]) * (-w[0])) / det, SOL = [V[0] + u[0] * t, V[1] + u[1] * t];
  const dRecta = (p, g) => Math.abs((p[0] - V[0]) * Math.sin(rad(g)) + (p[1] - V[1]) * Math.cos(rad(g)));
  function dib() {
    svg.innerHTML = ""; el(svg, "rect", { x: 2, y: 2, width: 446, height: 276, rx: 14, fill: "#FFF8EC", stroke: NAVY, "stroke-width": 2 });
    el(svg, "text", { x: 14, y: 24, "font-size": 14, "font-weight": 800, fill: NAVY }, "Cerro Chenque · mapa del tesoro");
    [0, ANG].forEach((g, i) => { const F = pol(V[0], V[1], i ? 260 : 390, g); el(svg, "line", { x1: V[0], y1: V[1], x2: F[0], y2: F[1], stroke: TEAL, "stroke-width": 6, opacity: .7 }); const Tt = pol(V[0], V[1], 150, g); el(svg, "text", { x: Tt[0] + (i ? -70 : 0), y: Tt[1] + (i ? 0 : -10), "font-size": 13, fill: TEAL }, `Camino ${i + 1}`); });
    etiqueta(svg, V, "v", -18, 18, TEAL);
    if (verMz) { el(svg, "line", { x1: M[0] - w[0] * 2, y1: M[1] - w[1] * 2, x2: M[0] + w[0] * 2, y2: M[1] + w[1] * 2, stroke: NAR, "stroke-width": 3, "stroke-dasharray": "8 6" }); el(svg, "line", { x1: A[0], y1: A[1], x2: B[0], y2: B[1], stroke: NAR, "stroke-width": 1.5 }); }
    if (verBz) { const F = pol(V[0], V[1], 450, ANG * 0.5); el(svg, "line", { x1: V[0], y1: V[1], x2: F[0], y2: F[1], stroke: "#7C5CC4", "stroke-width": 3, "stroke-dasharray": "8 6" }); }
    [[A, "a (antena)"], [B, "b (mirador)"]].forEach(([p, n], i) => { el(svg, "path", { d: `M${p[0]} ${p[1] - 12} L${p[0] - 10} ${p[1] + 6} L${p[0] + 10} ${p[1] + 6}Z`, fill: NAR, stroke: NAVY, "stroke-width": 2 }); el(svg, "text", { x: p[0] + (i ? 0 : 14), y: p[1] + (i ? 26 : 4), "text-anchor": i ? "middle" : "start", "font-size": 13, fill: NAVY }, n); });
    if (marca) el(svg, "text", { x: marca[0], y: marca[1] + 8, "text-anchor": "middle", "font-size": 24, fill: "#B42318", "font-weight": 800 }, "✗");
  }
  svg.addEventListener("click", e => {
    const p = punto(svg, e); if (hallado) return; marca = [p.x, p.y]; intentos++; dib();
    const da = dist(marca, A), db = dist(marca, B), d1 = dRecta(marca, 0), d2 = dRecta(marca, ANG), cm = x => (x * 0.025).toFixed(1).replace(".", ",");
    if (dist(marca, SOL) <= 14) { hallado = true; $("ts-fb").innerHTML = `<span class="ok">¡Encontraste el tesoro en ${intentos} ${intentos === 1 ? "intento" : "intentos"}! 🏆 Está en el cruce de la mediatriz de ab con la bisectriz del ángulo de vértice v.</span>`; el(svg, "text", { x: SOL[0], y: SOL[1] - 14, "text-anchor": "middle", "font-size": 26 }, "💰"); festejar("¡Tesoro encontrado!"); }
    else $("ts-fb").innerHTML = `Todavía no. Desde tu ✗: distancia a la antena ${cm(da)} cm y al mirador ${cm(db)} cm (${Math.abs(da - db) < 10 ? "¡casi iguales!" : "no son iguales"}); distancia al camino 1 ${cm(d1)} cm y al camino 2 ${cm(d2)} cm (${Math.abs(d1 - d2) < 10 ? "¡casi iguales!" : "no son iguales"}).`;
  });
  $("ts-mz").onclick = () => { verMz = !verMz; dib(); }; $("ts-bz").onclick = () => { verBz = !verBz; dib(); };
  $("ts-rei").onclick = () => { verMz = verBz = false; marca = null; intentos = 0; hallado = false; $("ts-fb").textContent = ""; dib(); };
  window.__tesoro = SOL; dib();
}
