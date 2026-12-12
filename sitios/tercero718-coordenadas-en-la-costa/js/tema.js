/* tema.js · Coordenadas en la costa (3.er año · 718). Usa fmt, al, mezclar, festejar y FRASES de comun.js. */
const NS = "http://www.w3.org/2000/svg";
const NAVY = "#1E3A5F", NAR = "#F59E0B", TEAL = "#0E7C7B", CORAL = "#EF6F6C";
function el(tag, at = {}, txt) { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (txt !== undefined) e.textContent = txt; return e; }
// lee números con coma o punto y con «−» o «-»; devuelve null si no es válido
function num(v) { if (v === undefined || v === null) return null; const s = String(v).trim().replace("−", "-").replace(",", "."); if (s === "" || !/^-?\d+(\.\d+)?$/.test(s)) return null; return parseFloat(s); }
const f2 = v => fmt(Math.round(v * 100) / 100).replace("-", "−");
const par = (x, y) => `(${f2(x)}; ${f2(y)})`;
function cuadrante(x, y) {
  if (x === 0 && y === 0) return "el origen";
  if (x === 0) return "sobre el eje y";
  if (y === 0) return "sobre el eje x";
  return x > 0 ? (y > 0 ? "en el primer cuadrante (I)" : "en el cuarto cuadrante (IV)") : (y > 0 ? "en el segundo cuadrante (II)" : "en el tercer cuadrante (III)");
}

/* ---------- plano cartesiano genérico ---------- */
function plano(svg, xmin, xmax, ymin, ymax, op = {}) {
  const W = +svg.viewBox.baseVal.width, H = +svg.viewBox.baseVal.height, m = op.margen || 30;
  const X = x => m + (x - xmin) * (W - 2 * m) / (xmax - xmin), Y = y => H - m - (y - ymin) * (H - 2 * m) / (ymax - ymin);
  svg.innerHTML = "";
  const g = el("g", { stroke: "#D1D5DB", "stroke-width": 1 });
  for (let x = xmin; x <= xmax; x += (op.dx || 1)) g.appendChild(el("line", { x1: X(x), y1: Y(ymin), x2: X(x), y2: Y(ymax) }));
  for (let y = ymin; y <= ymax; y += (op.dy || 1)) g.appendChild(el("line", { x1: X(xmin), y1: Y(y), x2: X(xmax), y2: Y(y) }));
  svg.appendChild(g);
  const y0 = (ymin <= 0 && ymax >= 0) ? 0 : ymin, x0 = (xmin <= 0 && xmax >= 0) ? 0 : xmin;
  svg.appendChild(el("line", { x1: X(xmin), y1: Y(y0), x2: X(xmax), y2: Y(y0), stroke: NAVY, "stroke-width": 2.2 }));
  svg.appendChild(el("line", { x1: X(x0), y1: Y(ymin), x2: X(x0), y2: Y(ymax), stroke: NAVY, "stroke-width": 2.2 }));
  const fs = op.fs || 11;
  for (let x = xmin; x <= xmax; x += (op.dx || 1)) if (x !== x0 || op.todos) svg.appendChild(el("text", { x: X(x), y: Y(y0) + 14, "font-size": fs, "text-anchor": "middle", fill: NAVY }, op.etqx ? op.etqx(x) : String(x).replace("-", "−")));
  for (let y = ymin; y <= ymax; y += (op.dy || 1)) if (y !== y0 || op.todos) svg.appendChild(el("text", { x: X(x0) - 6, y: Y(y) + 4, "font-size": fs, "text-anchor": "end", fill: NAVY }, String(y).replace("-", "−")));
  if (op.tx) svg.appendChild(el("text", { x: X(xmax), y: Y(y0) - 6, "font-size": 12, "text-anchor": "end", fill: TEAL, "font-weight": 700 }, op.tx));
  if (op.ty) svg.appendChild(el("text", { x: X(x0) + 6, y: Y(ymax) + 4, "font-size": 12, fill: TEAL, "font-weight": 700 }, op.ty));
  return { X, Y, W, H };
}
function punto(svg, P, x, y, color = NAR, r = 7, etq) {
  svg.appendChild(el("circle", { cx: P.X(x), cy: P.Y(y), r, fill: color, stroke: NAVY, "stroke-width": 2 }));
  if (etq) svg.appendChild(el("text", { x: P.X(x) + 9, y: P.Y(y) - 9, "font-size": 13, "font-weight": 800, fill: NAVY }, etq));
}
function poligonal(svg, P, pts, color = NAVY, ancho = 3) {
  svg.appendChild(el("polyline", { points: pts.map(p => `${P.X(p[0])},${P.Y(p[1])}`).join(" "), fill: "none", stroke: color, "stroke-width": ancho, "stroke-linejoin": "round" }));
}
function interp(pts, x) { for (let i = 0; i < pts.length - 1; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1]; if (x >= x1 && x <= x2) return y1 + (y2 - y1) * (x - x1) / (x2 - x1); } return null; }

/* ---------- 1. Ubicá el punto ---------- */
function iniciarUbicar() {
  const svg = document.getElementById("up-svg"); if (!svg) return;
  let actual = [3, 2];
  function dibujar() {
    const P = plano(svg, -6, 6, -6, 6, { tx: "x", ty: "y" });
    [["I", 3.5, 5], ["II", -3.5, 5], ["III", -3.5, -5.4], ["IV", 3.5, -5.4]].forEach(([t, x, y]) => svg.appendChild(el("text", { x: P.X(x), y: P.Y(y), "font-size": 22, "font-weight": 800, fill: TEAL, opacity: .35, "text-anchor": "middle" }, t)));
    const [x, y] = actual, sim = document.getElementById("up-sim").checked;
    const chips = document.getElementById("up-chips"); chips.innerHTML = "";
    if (sim) {
      [[x, -y, "eje x", TEAL], [-x, y, "eje y", "#7C5CC4"], [-x, -y, "origen", CORAL]].forEach(([a, b, t, c]) => {
        svg.appendChild(el("line", { x1: P.X(x), y1: P.Y(y), x2: P.X(a), y2: P.Y(b), stroke: c, "stroke-dasharray": "5 4", "stroke-width": 1.5 }));
        punto(svg, P, a, b, c, 6);
        const s = document.createElement("span"); s.className = "chip"; s.textContent = `Simétrico respecto del ${t}: ${par(a, b)}`; chips.appendChild(s);
      });
    }
    svg.appendChild(el("line", { x1: P.X(x), y1: P.Y(0), x2: P.X(x), y2: P.Y(y), stroke: NAR, "stroke-dasharray": "4 3", "stroke-width": 1.5 }));
    svg.appendChild(el("line", { x1: P.X(0), y1: P.Y(y), x2: P.X(x), y2: P.Y(y), stroke: NAR, "stroke-dasharray": "4 3", "stroke-width": 1.5 }));
    punto(svg, P, x, y, NAR, 8, par(x, y));
    document.getElementById("up-res").textContent = `El punto ${par(x, y)} está ${cuadrante(x, y)}. Abscisa: ${f2(x)} · Ordenada: ${f2(y)}.`;
    svg.onclick = ev => {
      const r = svg.getBoundingClientRect(), vx = (ev.clientX - r.left) * P.W / r.width, vy = (ev.clientY - r.top) * P.H / r.height;
      const gx = Math.round(-6 + (vx - 30) * 12 / (P.W - 60)), gy = Math.round(6 - (vy - 30) * 12 / (P.H - 60));
      if (Math.abs(gx) <= 6 && Math.abs(gy) <= 6) { actual = [gx, gy]; document.getElementById("up-x").value = f2(gx); document.getElementById("up-y").value = f2(gy); dibujar(); }
    };
  }
  document.getElementById("up-ubicar").onclick = () => {
    const x = num(document.getElementById("up-x").value), y = num(document.getElementById("up-y").value);
    if (x === null || y === null || Math.abs(x) > 6 || Math.abs(y) > 6) { document.getElementById("up-res").innerHTML = '<span class="error">Escribí dos números entre −6 y 6 (podés usar coma decimal).</span>'; return; }
    actual = [x, y]; dibujar();
  };
  document.getElementById("up-sim").onchange = dibujar;
  dibujar();
  // distancias
  document.getElementById("di-calc").onclick = () => {
    const v = ["di-ax", "di-ay", "di-bx", "di-by"].map(id => num(document.getElementById(id).value)), out = document.getElementById("di-res");
    if (v.some(t => t === null)) { out.innerHTML = '<p class="error">Completá las cuatro coordenadas con números.</p>'; return; }
    const [ax, ay, bx, by] = v, dx = Math.abs(bx - ax), dy = Math.abs(by - ay);
    let h = `<ol class="pasos"><li>Diferencia de abscisas: |${f2(bx)} − (${f2(ax)})| = <b>${f2(dx)}</b></li><li>Diferencia de ordenadas: |${f2(by)} − (${f2(ay)})| = <b>${f2(dy)}</b></li>`;
    if (dx === 0 || dy === 0) h += `<li>Están en la misma ${dx === 0 ? "vertical" : "horizontal"}: la distancia es <b>${f2(dx + dy)}</b>.</li>`;
    else {
      const s = dx * dx + dy * dy, d = Math.sqrt(s);
      h += `<li>Pitágoras: d = <math class="mat" displaystyle="true"><msqrt><msup><mn>${f2(dx)}</mn><mn>2</mn></msup><mo>+</mo><msup><mn>${f2(dy)}</mn><mn>2</mn></msup></msqrt></math> = <math class="mat" displaystyle="true"><msqrt><mn>${f2(s)}</mn></msqrt></math> ${Number.isInteger(d) ? "=" : "≈"} <b>${f2(d)}</b></li>`;
    }
    out.innerHTML = h + "</ol>";
  };
}

/* ---------- 2. Batalla naval cartesiana ---------- */
function iniciarBatalla() {
  const svg = document.getElementById("bn-svg"); if (!svg) return;
  const NIV = {
    1: { r: [0, 8, 0, 8], n: 3, t: 0, d: "Nivel 1: las ballenas están en el primer cuadrante (x e y entre 0 y 8)." },
    2: { r: [-6, 6, -6, 6], n: 3, t: 0, d: "Nivel 2: las ballenas pueden estar en cualquiera de los cuatro cuadrantes (de −6 a 6)." },
    3: { r: [-6, 6, -6, 6], n: 4, t: 120, d: "Nivel 3: ¡contrarreloj! Encontrá 4 ballenas en 2 minutos, en los cuatro cuadrantes." } };
  let nivel = 1, ballenas = [], tiros = [], encontradas = 0, intentos = 0, reloj = null, resta = 0, fin = false;
  const $ = id => document.getElementById(id);
  function nueva() {
    const c = NIV[nivel]; ballenas = []; tiros = []; encontradas = 0; intentos = 0; fin = false;
    while (ballenas.length < c.n) { const b = [al(c.r[0], c.r[1]), al(c.r[2], c.r[3])]; if (!ballenas.some(o => Math.abs(o[0] - b[0]) <= 1 && Math.abs(o[1] - b[1]) <= 1)) ballenas.push(b); }
    $("bn-desc").textContent = c.d; $("bn-res").textContent = ""; $("bn-hist").innerHTML = ""; clearInterval(reloj); $("bn-tiempo").textContent = "";
    if (c.t) { resta = c.t; $("bn-tiempo").textContent = `⏱️ ${resta} s`; reloj = setInterval(() => { resta--; $("bn-tiempo").textContent = `⏱️ ${resta} s`; if (resta <= 0) { clearInterval(reloj); terminar(false); } }, 1000); }
    dibujar(); estado();
  }
  function estado() { $("bn-quedan").textContent = `Ballenas por encontrar: ${NIV[nivel].n - encontradas}`; $("bn-tiros").textContent = `Intentos: ${intentos}`; }
  function dibujar(mostrar = false) {
    const c = NIV[nivel], P = plano(svg, c.r[0], c.r[1], c.r[2], c.r[3], { tx: "x", ty: "y" });
    tiros.forEach(t => svg.appendChild(el("text", { x: P.X(t.x), y: P.Y(t.y) + 7, "font-size": 20, "text-anchor": "middle" }, t.res === "b" ? "🐋" : t.res === "c" ? "🔊" : "🌊")));
    if (mostrar) ballenas.filter(b => !tiros.some(t => t.x === b[0] && t.y === b[1])).forEach(b => svg.appendChild(el("text", { x: P.X(b[0]), y: P.Y(b[1]) + 7, "font-size": 20, "text-anchor": "middle", opacity: .5 }, "🐋")));
  }
  function terminar(gano) {
    fin = true; clearInterval(reloj); dibujar(true);
    $("bn-res").innerHTML = gano ? `🎉 ¡Encontraste todas las ballenas en ${intentos} intentos!` : `⏱️ Se terminó el tiempo. Las ballenas que faltaban aparecen transparentes. ¡Probá de nuevo!`;
    if (gano) festejar(intentos <= NIV[nivel].n * 4 ? "¡Ojo de capitán! 🐋" : "¡Muy bien! 🐋");
  }
  $("bn-tirar").onclick = () => {
    if (fin) { $("bn-res").textContent = "La partida terminó. Tocá «Nueva partida»."; return; }
    const c = NIV[nivel], x = num($("bn-x").value), y = num($("bn-y").value);
    if (x === null || y === null || !Number.isInteger(x) || !Number.isInteger(y) || x < c.r[0] || x > c.r[1] || y < c.r[2] || y > c.r[3]) {
      $("bn-res").innerHTML = `<span class="error">Escribí números enteros: x entre ${String(c.r[0]).replace("-", "−")} y ${c.r[1]}, y entre ${String(c.r[2]).replace("-", "−")} y ${c.r[3]}.</span>`; return; }
    if (tiros.some(t => t.x === x && t.y === y)) { $("bn-res").textContent = `Ya avistaste en ${par(x, y)}. Probá otro punto.`; return; }
    intentos++;
    const exacta = ballenas.some(b => b[0] === x && b[1] === y), cerca = ballenas.some(b => !tiros.some(t => t.x === b[0] && t.y === b[1]) && Math.abs(b[0] - x) <= 1 && Math.abs(b[1] - y) <= 1);
    const res = exacta ? "b" : cerca ? "c" : "a"; tiros.push({ x, y, res }); if (exacta) encontradas++;
    const msg = exacta ? `🐋 ¡Ballena en ${par(x, y)}!` : cerca ? `🔊 Cerca de ${par(x, y)}: hay una ballena a un paso.` : `🌊 Agua en ${par(x, y)}.`;
    $("bn-res").textContent = `${msg} (El punto está ${cuadrante(x, y)}.)`;
    const li = document.createElement("div"); li.textContent = `${intentos}. ${msg}`; $("bn-hist").prepend(li);
    dibujar(); estado(); $("bn-x").value = ""; $("bn-y").value = ""; $("bn-x").focus();
    if (encontradas === NIV[nivel].n) terminar(true);
  };
  [$("bn-x"), $("bn-y")].forEach(i => i.addEventListener("keydown", e => { if (e.key === "Enter") $("bn-tirar").click(); }));
  $("bn-nuevo").onclick = nueva;
  document.querySelectorAll("[data-nivel]").forEach(b => b.onclick = () => { document.querySelectorAll("[data-nivel]").forEach(o => o.classList.remove("activo")); b.classList.add("activo"); nivel = +b.dataset.nivel; nueva(); });
  nueva();
}

/* ---------- 3. Temperatura de Comodoro (SMN 1991-2020) ---------- */
const TEMP = [19.8, 18.8, 16.5, 13.3, 10.0, 7.3, 6.7, 8.2, 10.2, 13.1, 15.9, 18.3];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
function iniciarTemp() {
  const svg = document.getElementById("tc-svg"); if (!svg) return;
  let ext = false;
  function dibujar() {
    const m = +document.getElementById("tc-mes").value;
    const P = plano(svg, 0, 13, 0, 22, { dy: 2, margen: 38, etqx: x => (x >= 1 && x <= 12) ? "EFMAMJJASOND"[x - 1] : "", tx: "mes", ty: "°C" });
    poligonal(svg, P, TEMP.map((t, i) => [i + 1, t]));
    TEMP.forEach((t, i) => punto(svg, P, i + 1, t, "#fff", 4));
    if (ext) { punto(svg, P, 1, 19.8, CORAL, 8, "máx."); punto(svg, P, 7, 6.7, TEAL, 8, "mín."); }
    svg.appendChild(el("line", { x1: P.X(m), y1: P.Y(0), x2: P.X(m), y2: P.Y(TEMP[m - 1]), stroke: NAR, "stroke-dasharray": "5 4", "stroke-width": 2 }));
    punto(svg, P, m, TEMP[m - 1], NAR, 8);
    let txt = `En ${MESES[m - 1]}, la temperatura media es ${f2(TEMP[m - 1])} °C → punto (${m}; ${f2(TEMP[m - 1])}).`;
    if (m > 1) { const d = TEMP[m - 1] - TEMP[m - 2]; txt += d > 0 ? ` Respecto del mes anterior, subió ${f2(d)} °C.` : ` Respecto del mes anterior, bajó ${f2(-d)} °C.`; }
    document.getElementById("tc-res").textContent = txt + (ext ? " Máximo: 19,8 °C en enero. Mínimo: 6,7 °C en julio. Decrece de enero a julio y crece de julio a diciembre." : "");
  }
  document.getElementById("tc-mes").oninput = dibujar;
  document.getElementById("tc-ext").onclick = () => { ext = !ext; document.getElementById("tc-ext").textContent = ext ? "Ocultar máximo y mínimo" : "Mostrar máximo y mínimo"; dibujar(); };
  dibujar();
}

/* ---------- 4. Detectives del gráfico ---------- */
function iniciarDetectives() {
  const svg = document.getElementById("dg-svg"); if (!svg) return;
  let pts = [], tramo = 0;
  const $ = id => document.getElementById(id);
  function generar() {
    let ok = false;
    while (!ok) {
      pts = [[0, al(-4, 4)]];
      for (let x = 2; x <= 12; x += 2) { const prev = pts[pts.length - 1][1]; let y = al(-5, 5); if (Math.random() < .2) y = prev; if (prev * y < 0) y = 0; pts.push([x, y]); }
      const ys = pts.map(p => p[1]); ok = Math.max(...ys) !== Math.min(...ys) && ys.filter(y => y === Math.max(...ys)).length === 1;
    }
    tramo = al(0, 5);
    const P = plano(svg, 0, 12, -6, 6, { margen: 34, tx: "x", ty: "y" });
    poligonal(svg, P, pts, NAVY, 3.5); pts.forEach(p => punto(svg, P, p[0], p[1], NAR, 4.5));
    $("dg-int").textContent = `(${pts[tramo][0]}; ${pts[tramo + 1][0]})`;
    ["dg-max", "dg-min", "dg-ceros"].forEach(i => $(i).value = ""); $("dg-tramo").value = "";
    ["dg-fmax", "dg-fmin", "dg-fceros", "dg-ftramo"].forEach(i => $(i).textContent = ""); $("dg-res").textContent = "";
  }
  $("dg-corr").onclick = () => {
    const ys = pts.map(p => p[1]), mx = Math.max(...ys), mn = Math.min(...ys);
    const ceros = pts.filter(p => p[1] === 0).map(p => p[0]);
    const [a, b] = [pts[tramo][1], pts[tramo + 1][1]], tipo = b > a ? "crece" : b < a ? "decrece" : "constante";
    let bien = 0;
    const marca = (id, ok, txt) => { $(id).innerHTML = ok ? '<span class="ok">✔</span>' : `<span class="error">✘ ${txt}</span>`; if (ok) bien++; };
    marca("dg-fmax", num($("dg-max").value) === mx, `Buscá el punto más alto del gráfico.`);
    marca("dg-fmin", num($("dg-min").value) === mn, `Buscá el punto más bajo del gráfico.`);
    const txt = $("dg-ceros").value.trim().toLowerCase();
    let okc;
    if (ceros.length === 0) okc = /no|ning/.test(txt);
    else { const v = txt.split(/[;y]/).map(s => num(s)).filter(s => s !== null).sort((p, q) => p - q); okc = v.length === ceros.length && v.every((c, i) => c === ceros[i]); }
    marca("dg-fceros", okc, "Mirá dónde el gráfico toca o cruza el eje x.");
    marca("dg-ftramo", $("dg-tramo").value === tipo, "Mirá si en ese tramo el gráfico sube, baja o queda horizontal.");
    $("dg-res").innerHTML = bien === 4 ? `<span class="ok">${FRASES[al(0, FRASES.length - 1)]} ¡4 de 4!</span>` :
      `Tenés ${bien} de 4. Respuestas: máximo ${f2(mx)}, mínimo ${f2(mn)}, ceros: ${ceros.length ? ceros.join("; ") : "no tiene"}, en el intervalo la función ${tipo === "constante" ? "es constante" : tipo}. Dominio: [0; 12]. Imagen: [${f2(mn)}; ${f2(mx)}].`;
    if (bien === 4) festejar("¡Detective experto! 🕵️");
  };
  $("dg-nuevo").onclick = generar;
  generar();
}

/* ---------- 5. La bici y su gráfico (animación sincronizada) ---------- */
const BICI = [[0, 0], [20, 4], [30, 4], [40, 6], [60, 6], [90, 0]];
function narrar(t) {
  if (t < 20) return "De 0 a 20 minutos Tomi se aleja de su casa: la distancia CRECE de 0 a 4 km.";
  if (t < 30) return "De 20 a 30 minutos se detiene a mirar el mar: la distancia es CONSTANTE (4 km). El gráfico queda horizontal.";
  if (t < 40) return "De 30 a 40 minutos sigue pedaleando: la distancia CRECE de 4 a 6 km.";
  if (t < 60) return "De 40 a 60 minutos está en Punta del Marqués: la distancia es CONSTANTE y es el MÁXIMO (6 km).";
  if (t < 90) return "De 60 a 90 minutos vuelve a su casa sin parar: la distancia DECRECE de 6 a 0 km.";
  return "A los 90 minutos llega a su casa: la distancia es 0. ¡El gráfico tiene ceros en x = 0 y en x = 90!";
}
function iniciarBici() {
  const svg = document.getElementById("bc-svg"), ruta = document.getElementById("bc-ruta"); if (!svg) return;
  const rango = document.getElementById("bc-t"), boton = document.getElementById("bc-play");
  let anim = null;
  function dibujar(t) {
    const P = plano(svg, 0, 90, 0, 7, { dx: 10, margen: 38, tx: "tiempo (min)", ty: "km" });
    poligonal(svg, P, BICI, "#E5E7EB", 3);
    const hecho = BICI.filter(p => p[0] <= t); hecho.push([t, interp(BICI, t)]);
    poligonal(svg, P, hecho, NAVY, 4);
    const d = interp(BICI, t); punto(svg, P, t, d, CORAL, 8);
    // camino por la costa
    ruta.innerHTML = "";
    const x0 = 60, x1 = 580, X = k => x0 + (x1 - x0) * k / 6;
    ruta.appendChild(el("path", { d: "M0,95 Q160,80 320,95 T640,95 L640,110 L0,110 Z", fill: "#BFE3F2" }));
    ruta.appendChild(el("line", { x1: x0, y1: 70, x2: x1, y2: 70, stroke: "#9CA3AF", "stroke-width": 6, "stroke-linecap": "round" }));
    for (let k = 0; k <= 6; k++) { ruta.appendChild(el("line", { x1: X(k), y1: 64, x2: X(k), y2: 76, stroke: NAVY, "stroke-width": 2 })); ruta.appendChild(el("text", { x: X(k), y: 92, "font-size": 11, "text-anchor": "middle", fill: NAVY }, `${k} km`)); }
    ruta.appendChild(el("text", { x: x0, y: 30, "font-size": 24, "text-anchor": "middle" }, "🏠"));
    ruta.appendChild(el("text", { x: x1, y: 30, "font-size": 24, "text-anchor": "middle" }, "⛰️"));
    ruta.appendChild(el("text", { x: x1, y: 48, "font-size": 10, "text-anchor": "middle", fill: NAVY }, "Punta del Marqués"));
    const vuelta = t > 60;
    ruta.appendChild(el("text", { x: X(d), y: 62, "font-size": 30, "text-anchor": "middle", transform: vuelta ? `translate(${2 * X(d)},0) scale(-1,1)` : "" }, "🚴"));
    document.getElementById("bc-lect").textContent = `t = ${t} min · distancia = ${f2(d)} km`;
    document.getElementById("bc-narra").textContent = narrar(t);
  }
  rango.oninput = () => { parar(); dibujar(+rango.value); };
  function parar() { clearInterval(anim); anim = null; boton.textContent = "▶ Reproducir"; }
  boton.onclick = () => {
    if (anim) { parar(); return; }
    if (+rango.value >= 90) rango.value = 0;
    boton.textContent = "⏸ Pausa";
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    anim = setInterval(() => { const t = Math.min(90, +rango.value + (reducido ? 10 : 1)); rango.value = t; dibujar(t); if (t >= 90) parar(); }, reducido ? 600 : 110);
  };
  dibujar(0);
}

/* ---------- 6. Constructor de historias ---------- */
function iniciarConstructor() {
  const svg = document.getElementById("ch-svg"); if (!svg) return;
  const $ = id => document.getElementById(id);
  let pts = [[0, 0]];
  const VERBO = { ale: "me alejé", que: "me quedé quieto", vue: "me acerqué a casa" };
  let frases = [];
  function dibujar() {
    const tmax = Math.max(30, Math.ceil(pts[pts.length - 1][0] / 10) * 10), dmax = Math.max(4, Math.ceil(Math.max(...pts.map(p => p[1]))) + 1);
    const P = plano(svg, 0, tmax, 0, dmax, { dx: tmax > 100 ? 20 : 10, margen: 38, tx: "tiempo (min)", ty: "km" });
    poligonal(svg, P, pts, TEAL, 4); pts.forEach(p => punto(svg, P, p[0], p[1], NAR, 5));
    $("ch-hist").innerHTML = frases.map(f => `<li>${f}</li>`).join("") || "<li>Todavía no agregaste tramos: empezás en tu casa, a 0 km.</li>";
    if (frases.length) {
      const ys = pts.map(p => p[1]), mx = Math.max(...ys), fin = pts[pts.length - 1];
      $("ch-res").textContent = `Dominio: [0; ${f2(fin[0])}] · Imagen: [${f2(Math.min(...ys))}; ${f2(mx)}] · Máximo: ${f2(mx)} km${fin[1] === 0 ? " · ¡Volviste a casa!" : ""}`;
    } else $("ch-res").textContent = "";
  }
  $("ch-tipo").onchange = () => { $("ch-wkm").style.display = $("ch-tipo").value === "que" ? "none" : ""; };
  $("ch-add").onclick = () => {
    const tipo = $("ch-tipo").value, m = num($("ch-min").value), km = tipo === "que" ? 0 : num($("ch-km").value);
    const [t, d] = pts[pts.length - 1];
    $("ch-err").textContent = "";
    if (m === null || m <= 0 || m > 120) { $("ch-err").textContent = "Escribí los minutos con un número entre 1 y 120."; return; }
    if (km === null || km < 0 || km > 20 || (tipo !== "que" && km === 0)) { $("ch-err").textContent = "Escribí los kilómetros con un número mayor que 0 y hasta 20."; return; }
    if (tipo === "vue" && km > d) { $("ch-err").textContent = `No podés acercarte ${f2(km)} km si estás a ${f2(d)} km de tu casa. ¡Te pasarías!`; return; }
    if (t + m > 300) { $("ch-err").textContent = "El recorrido no puede durar más de 300 minutos."; return; }
    if (pts.length > 10) { $("ch-err").textContent = "Llegaste al máximo de 10 tramos."; return; }
    const nd = tipo === "ale" ? d + km : tipo === "vue" ? d - km : d;
    pts.push([t + m, nd]);
    const vel = tipo === "que" ? "" : ` (a ${f2(km * 60 / m)} km/h)`;
    frases.push(`Entre los minutos ${f2(t)} y ${f2(t + m)} ${VERBO[tipo]}${tipo === "que" ? "" : " " + f2(km) + " km"}${vel}: la distancia ${tipo === "ale" ? "crece" : tipo === "vue" ? "decrece" : "es constante"} en el intervalo (${f2(t)}; ${f2(t + m)}).`);
    dibujar();
  };
  $("ch-borrar").onclick = () => { pts = [[0, 0]]; frases = []; $("ch-err").textContent = ""; dibujar(); };
  dibujar();
}

function iniciarTema() { iniciarUbicar(); iniciarBatalla(); iniciarTemp(); iniciarDetectives(); iniciarBici(); iniciarConstructor(); }
