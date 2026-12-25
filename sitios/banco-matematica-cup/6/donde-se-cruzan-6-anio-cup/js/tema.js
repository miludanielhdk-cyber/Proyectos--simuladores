/* tema.js · Donde se cruzan (CUP 6° año · secuencia 05 · sistemas mixtos) */
const $ = id => document.getElementById(id);
const MENOS = "−";

/* ---------- números exactos ---------- */
function aFrac(v, dmax = 64) {  // aproxima v por n/d con d ≤ dmax (si es exacto)
  for (let d = 1; d <= dmax; d++) { const n = Math.round(v * d); if (Math.abs(v * d - n) < 1e-9) return [n, d]; }
  return null;
}
function frH(n, d) { return `<span class="fr"><span>${n}</span><span>${d}</span></span>`; }
function numH(v) {  // número en HTML: entero, fracción apilada o decimal aproximado
  if (Math.abs(v) < 1e-12) v = 0;
  const f = aFrac(v);
  if (f) { const s = f[0] < 0 ? MENOS : ""; const n = Math.abs(f[0]); return s + (f[1] === 1 ? String(n) : frH(n, f[1])); }
  return "≈ " + (v < 0 ? MENOS : "") + Math.abs(v).toLocaleString("es-AR", { maximumFractionDigits: 3 });
}
const eqH = v => (numH(v).startsWith("≈") ? numH(v) : "= " + numH(v));
const masH = v => (v < 0 ? "− " + numH(-v) : "+ " + numH(v));
function ptH(x, y) { return `(${numH(x)}; ${numH(y)})`; }
/* polinomio en x con coeficientes [a, b, c] (grado 2, 1, 0) */
function polH(cs) {
  const pot = ["x²", "x", ""];
  let s = "";
  cs.forEach((c, i) => {
    if (Math.abs(c) < 1e-12) return;
    const g = pot[i], neg = c < 0, ab = Math.abs(c);
    const coef = (ab === 1 && g) ? "" : numH(ab);
    s += s ? (neg ? " − " : " + ") : (neg ? MENOS : "");
    s += coef + g;
  });
  return s || "0";
}
const leerN = id => { const v = parseFloat(String($(id).value).replace(",", ".")); return Number.isFinite(v) && Math.abs(v) <= 1000 ? v : null; };
const sqrtH = v => `<math class="mat" display="inline" displaystyle="true"><msqrt><mn>${String(v).replace("-", MENOS)}</mn></msqrt></math>`;

/* resuelve el sistema y = ax² + bx + c ; y = mx + n */
function resolver(a, b, c, m, n) {
  const A = a, B = b - m, C = c - n;
  if (Math.abs(A) < 1e-12) return { A, B, C, lineal: true };
  const D = B * B - 4 * A * C;
  let xs = [];
  if (Math.abs(D) < 1e-9) xs = [-B / (2 * A)];
  else if (D > 0) xs = [(-B - Math.sqrt(D)) / (2 * A), (-B + Math.sqrt(D)) / (2 * A)].sort((p, q) => p - q);
  return { A, B, C, D: Math.abs(D) < 1e-9 ? 0 : D, xs, pts: xs.map(x => [x, m * x + n]) };
}

/* ---------- gráfico en canvas ---------- */
function plot(cv, o) {
  const dpr = window.devicePixelRatio || 1, W = Math.min(cv.parentElement.clientWidth || 600, +cv.getAttribute("width")), H = Math.round(W * (+cv.getAttribute("height")) / (+cv.getAttribute("width")));
  cv.style.width = W + "px"; cv.style.height = H + "px"; cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  const [x0, x1] = o.xr, [y0, y1] = o.yr, X = x => (x - x0) * W / (x1 - x0), Y = y => H - (y - y0) * H / (y1 - y0);
  g.lineWidth = 1; g.strokeStyle = "#E2E8F0";
  const px = o.paso || 1, py = o.pasoY || px;
  for (let x = Math.ceil(x0 / px) * px; x <= x1; x += px) { g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), H); g.stroke(); }
  for (let y = Math.ceil(y0 / py) * py; y <= y1; y += py) { g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(W, Y(y)); g.stroke(); }
  g.strokeStyle = "#334155"; g.lineWidth = 1.5;
  if (y0 <= 0 && y1 >= 0) { g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(W, Y(0)); g.stroke(); }
  if (x0 <= 0 && x1 >= 0) { g.beginPath(); g.moveTo(X(0), 0); g.lineTo(X(0), H); g.stroke(); }
  g.fillStyle = "#475569"; g.font = "12px Nunito, sans-serif";
  const ex = o.etiq || px * 2, ey = o.etiqY || py * 2;
  for (let x = Math.ceil(x0 / ex) * ex; x <= x1; x += ex) if (Math.abs(x) > 1e-9) g.fillText(String(x).replace("-", MENOS), X(x) + 3, Math.min(H - 4, Math.max(14, Y(0) + 14)));
  for (let y = Math.ceil(y0 / ey) * ey; y <= y1; y += ey) if (Math.abs(y) > 1e-9) g.fillText(String(y).replace("-", MENOS), Math.min(W - 26, Math.max(3, X(0) + 4)), Y(y) - 3);
  if (o.relleno) {  // zona entre dos funciones
    const { f1, f2, desde, hasta, color } = o.relleno;
    g.beginPath(); const N = 80;
    for (let i = 0; i <= N; i++) { const x = desde + (hasta - desde) * i / N; i ? g.lineTo(X(x), Y(f1(x))) : g.moveTo(X(x), Y(f1(x))); }
    for (let i = N; i >= 0; i--) { const x = desde + (hasta - desde) * i / N; g.lineTo(X(x), Y(f2(x))); }
    g.closePath(); g.fillStyle = color; g.fill();
  }
  (o.fns || []).forEach(({ f, color }) => {
    g.beginPath(); g.strokeStyle = color; g.lineWidth = 3; let dentro = false;
    for (let i = 0; i <= 400; i++) {
      const x = x0 + (x1 - x0) * i / 400, y = f(x);
      if (!Number.isFinite(y) || y < y0 - (y1 - y0) || y > y1 + (y1 - y0)) { dentro = false; continue; }
      dentro ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)); dentro = true;
    }
    g.stroke();
  });
  (o.pts || []).forEach(([x, y]) => { g.beginPath(); g.arc(X(x), Y(y), 6.5, 0, 7); g.fillStyle = "#0E7C7B"; g.fill(); g.lineWidth = 2; g.strokeStyle = "#fff"; g.stroke(); });
}
const AZUL = "#174A86", NAR = "#F59E0B";

function iniciarTema() {
  /* ---------- Explorador en vivo (index) ---------- */
  if ($("ex-canvas")) {
    const ids = ["a", "b", "c", "m", "n"], INI = { a: 1, b: -2, c: -3, m: 1, n: 1 };
    const val = k => parseFloat($("ex-" + k).value);
    const dibujar = () => {
      const [a, b, c, m, n] = ids.map(val);
      ids.forEach(k => { $("ex-" + k + "-v").textContent = String(val(k)).replace(".", ",").replace("-", MENOS); });
      const r = resolver(a, b, c, m, n);
      plot($("ex-canvas"), { xr: [-8, 8], yr: [-10, 10], fns: [{ f: x => a * x * x + b * x + c, color: AZUL }, { f: x => m * x + n, color: NAR }], pts: r.pts || [] });
      let h = `<p class="resultado" style="text-align:center">y = ${polH([a, b, c])} &nbsp;;&nbsp; y = ${polH([0, m, n])}</p>`;
      if (r.lineal) h += `<div class="clave">Con a = 0 la "parábola" es una recta: el sistema deja de ser mixto. Probá con a distinto de 0.</div>`;
      else {
        const tipo = r.D > 0 ? ["Secante", "dos soluciones"] : r.D === 0 ? ["Tangente", "una solución"] : ["Exterior", "ninguna solución real"];
        h += `<div class="clave teal"><strong>Al igualar:</strong> ${polH([r.A, r.B, r.C])} = 0 &nbsp;·&nbsp; <strong>Δ</strong> = ${numH(r.D)}<br><strong>${tipo[0]}:</strong> ${tipo[1]}${r.pts.length ? ": " + r.pts.map(p => ptH(...p)).join(" y ") : "."}</div>`;
      }
      $("ex-res").innerHTML = h;
    };
    ids.forEach(k => $("ex-" + k).addEventListener("input", dibujar));
    $("ex-tan").onclick = () => {  // n para que Δ = 0: (b − m)² − 4a(c − n) = 0 → n = c − (b − m)² : (4a)
      const [a, b, c, m] = ["a", "b", "c", "m"].map(val);
      if (a === 0) return;
      const n = c - (b - m) * (b - m) / (4 * a);
      if (n < -8 || n > 8) { $("ex-res").insertAdjacentHTML("beforeend", "<p>El valor de n necesario queda fuera del deslizador: cambiá m o la parábola.</p>"); return; }
      $("ex-n").step = "any"; $("ex-n").value = n; dibujar(); festejar("¡Tangente! 🎯");
    };
    $("ex-ini").onclick = () => { ids.forEach(k => { $("ex-" + k).value = INI[k]; }); $("ex-n").step = "0.5"; dibujar(); };
    dibujar(); window.addEventListener("resize", dibujar);
  }

  /* ---------- Juego ¿cuántos cortes? (página 1) ---------- */
  if ($("jc-canvas")) {
    let actual = null, puntos = 0, t = 60, reloj = null;
    const nuevo = () => {
      const s = Math.random() < .5 ? 1 : -1, h = al(-2, 2), k = s > 0 ? al(-4, 0) : al(0, 4);
      const f = x => s * (x - h) * (x - h) + k, df = x => 2 * s * (x - h);
      const caso = al(0, 2); let m, n;
      if (caso === 2) { let x1 = al(-3, 2), x2 = al(x1 + 1, 4); m = (f(x2) - f(x1)) / (x2 - x1); n = f(x1) - m * x1; }
      else { const xt = al(-2, 2); m = df(xt); n = f(xt) - m * xt; if (caso === 0) n -= s * al(2, 4); }
      const b = -2 * s * h, c = s * h * h + k;
      actual = { caso, f, m, n, txt: `y = ${polH([s, b, c])} &nbsp;;&nbsp; y = ${polH([0, m, n])}` };
      $("jc-sis").innerHTML = actual.txt;
      plot($("jc-canvas"), { xr: [-7, 7], yr: [-10, 10], fns: [{ f, color: AZUL }, { f: x => m * x + n, color: NAR }] });
    };
    const botones = [...document.querySelectorAll("[data-jc]")];
    $("jc-empezar").onclick = () => {
      puntos = 0; t = 60; $("jc-puntos").textContent = "Aciertos: 0"; $("jc-fb").textContent = ""; botones.forEach(b => b.disabled = false); nuevo();
      clearInterval(reloj);
      reloj = setInterval(() => {
        t--; $("jc-tiempo").textContent = `⏱️ ${t} s`;
        if (t <= 0) { clearInterval(reloj); botones.forEach(b => b.disabled = true); $("jc-fb").textContent = `¡Tiempo! Acertaste ${puntos}.`; if (puntos >= 10) festejar("¡Ojo de águila! 🦅"); }
      }, 1000);
    };
    botones.forEach(b => b.onclick = () => {
      if (!actual) return;
      const ok = +b.dataset.jc === actual.caso;
      if (ok) { puntos++; $("jc-puntos").textContent = `Aciertos: ${puntos}`; $("jc-fb").textContent = "✔ ¡Bien!"; }
      else $("jc-fb").textContent = `✘ Era ${["ninguna", "una", "dos"][actual.caso]}. Mirá bien si la recta toca, corta o pasa lejos.`;
      nuevo();
    });
    plot($("jc-canvas"), { xr: [-7, 7], yr: [-10, 10], fns: [{ f: x => x * x - 2 * x - 3, color: AZUL }, { f: x => x + 1, color: NAR }] });
    $("jc-sis").innerHTML = "Tocá ▶ Empezar";
  }

  /* ---------- Resolvedor paso a paso (página 2) ---------- */
  if ($("rs-ok")) {
    const resolverPasos = () => {
      const v = ["a", "b", "c", "m", "n"].map(k => leerN("rs-" + k));
      if (v.some(x => x === null)) { $("rs-res").innerHTML = '<p class="clave">Revisá los datos: todos los coeficientes deben ser números.</p>'; return; }
      const [a, b, c, m, n] = v;
      if (a === 0) { $("rs-res").innerHTML = '<p class="clave">Con a = 0 no hay parábola. Elegí a distinto de 0.</p>'; return; }
      const r = resolver(a, b, c, m, n);
      let h = '<ol class="pasos">';
      h += `<li>Sistema: y = ${polH([a, b, c])} ; y = ${polH([0, m, n])}</li>`;
      h += `<li>Igualamos: ${polH([a, b, c])} = ${polH([0, m, n])}</li>`;
      h += `<li>Ordenamos: ${polH([r.A, r.B, r.C])} = 0</li>`;
      h += `<li>Discriminante: Δ = (${numH(r.B)})² − 4 · (${numH(r.A)}) · (${numH(r.C)}) ${eqH(r.D)}</li>`;
      if (r.D < 0) h += "<li>Como Δ &lt; 0, la ecuación no tiene soluciones reales: la recta es <b>exterior</b> y el sistema no tiene solución.</li>";
      else {
        const raiz = aFrac(Math.sqrt(r.D), 400);
        if (r.D > 0 && !raiz) h += `<li>x = ${frH(`${numH(-r.B)} ± ${sqrtH(numH(r.D))}`, numH(2 * r.A))} (raíces irracionales: las aproximamos)</li>`;
        h += `<li>${r.xs.length === 2 ? "Dos soluciones (recta <b>secante</b>)" : "Una solución (recta <b>tangente</b>)"}: ${r.xs.map(x => "x " + eqH(x)).join(" o ")}</li>`;
        h += `<li>Calculamos y en la recta: ${r.xs.map(x => `y = ${numH(m)} · (${numH(x)}) ${masH(n)} ${eqH(m * x + n)}`).join(" ; ")}</li>`;
        const ver = r.pts.every(([x, y]) => Math.abs(a * x * x + b * x + c - y) < 1e-7);
        h += `<li>Soluciones: <b>${r.pts.map(p => ptH(...p)).join(" y ")}</b> ${ver ? "✔ verificadas en las dos ecuaciones" : ""}</li>`;
      }
      $("rs-res").innerHTML = h + "</ol>";
    };
    $("rs-ok").onclick = resolverPasos;
    $("rs-azar").onclick = () => {  // sistema con soluciones enteras o sin solución
      const a = mezclar([1, 1, -1, 2])[0], x1 = al(-4, 3), x2 = al(-3, 4), m = al(-3, 3), n = al(-5, 5);
      // a(x − x1)(x − x2) = ax² + bx + c − (mx + n)
      const b = -a * (x1 + x2) + m, c = a * x1 * x2 + n;
      const extra = Math.random() < .2 ? -a * al(1, 3) * 4 : 0;  // a veces se aleja la recta
      [["a", a], ["b", b], ["c", c - extra], ["m", m], ["n", n]].forEach(([k, v]) => { $("rs-" + k).value = v; });
      resolverPasos();
    };
    resolverPasos();
  }

  /* ---------- Buscador de tangencia (página 2) ---------- */
  if ($("tg-enun")) {
    let T = null;
    const otro = () => {
      const b = al(-4, 4), c = al(-5, 5), m = mezclar([-4, -2, 0, 2, 4, 6])[0];
      T = { b, c, m, k: c - (b - m) * (b - m) * 0.25 };
      $("tg-enun").innerHTML = `y = ${polH([1, b, c])} &nbsp;;&nbsp; y = ${polH([0, m, 0])} + k`;
      $("tg-k").value = ""; $("tg-fb").textContent = "";
    };
    $("tg-ver").onclick = () => {
      const k = leerN("tg-k");
      if (k === null) { $("tg-fb").textContent = "Escribí un número."; return; }
      if (Math.abs(k - T.k) < 1e-6) { const xt = (T.m - T.b) * 0.5; $("tg-fb").innerHTML = `✔ ¡Correcto! k = ${numH(T.k)} y el punto de tangencia es ${ptH(xt, T.m * xt + T.k)}.`; festejar("¡Tangente! 🎯"); }
      else $("tg-fb").innerHTML = `✘ Todavía no. Igualá: ${polH([1, T.b - T.m, T.c])} − k = 0 y pedí Δ = 0.`;
    };
    $("tg-otro").onclick = otro; otro();
  }

  /* ---------- Punto de equilibrio (página 3) ---------- */
  if ($("eq-canvas")) {
    const dib = () => {
      const p = +$("eq-p").value, q = +$("eq-q").value, r = +$("eq-r").value;
      $("eq-p-v").textContent = p; $("eq-q-v").textContent = q; $("eq-r-v").textContent = r;
      const I = x => -x * x + p * x, C = x => q * x + r, s = resolver(-1, p, 0, q, r);
      const pos = s.pts.filter(([x]) => x >= 0);
      const o = { xr: [0, 20], yr: [0, 110], paso: 1, pasoY: 10, etiq: 2, etiqY: 20, fns: [{ f: I, color: AZUL }, { f: C, color: NAR }], pts: pos };
      if (s.xs.length === 2) o.relleno = { f1: I, f2: C, desde: Math.max(0, s.xs[0]), hasta: s.xs[1], color: "rgba(14,124,123,.18)" };
      plot($("eq-canvas"), o);
      const xv = (p - q) * 0.5, gmax = -xv * xv + (p - q) * xv - r;
      let h = `<div class="clave teal">I(x) = ${polH([-1, p, 0])} ; C(x) = ${polH([0, q, r])} → al igualar: ${polH([1, q - p, r])} = 0 (Δ = ${numH(s.D)})<br>`;
      if (s.D < 0) h += "<b>No hay punto de equilibrio:</b> el costo siempre supera al ingreso. La cooperativa pierde con cualquier cantidad de kits.";
      else if (s.D === 0) h += `<b>Un único punto de equilibrio</b> en x = ${numH(s.xs[0])}: no hay ganancia para ninguna cantidad.`;
      else h += `<b>Puntos de equilibrio:</b> x = ${s.xs.map(numH).join(" y x = ")}. Hay ganancia entre esos valores. <b>Ganancia máxima:</b> ${numH(gmax)} con x = ${numH(xv)} kits.`;
      $("eq-res").innerHTML = h + "</div>";
    };
    ["p", "q", "r"].forEach(k => $("eq-" + k).addEventListener("input", dib)); dib(); window.addEventListener("resize", dib);
  }

  /* ---------- Rectángulos (página 3) ---------- */
  if ($("rc-ok")) {
    const calc = () => {
      const P = leerN("rc-p"), A = leerN("rc-a");
      if (P === null || A === null || P <= 0 || A <= 0) { $("rc-res").innerHTML = '<p class="clave">Escribí valores positivos para P y A.</p>'; return; }
      const s = P * 0.5, D = s * s - 4 * A;
      let h = `<div class="clave teal">x + y = ${numH(s)} ; x · y = ${numH(A)} → x² − ${numH(s)}x + ${numH(A)} = 0 (Δ = ${numH(D)})<br>`;
      if (D < -1e-9) h += "No existe un rectángulo con esas medidas: el sistema no tiene solución.";
      else { const x1 = (s - Math.sqrt(Math.max(D, 0))) * 0.5, x2 = s - x1; h += D < 1e-9 ? `Es un cuadrado de lado ${numH(x1)}.` : `Los lados miden ${numH(x1)} y ${numH(x2)}.`; }
      $("rc-res").innerHTML = h + "</div>";
    };
    $("rc-ok").onclick = calc; calc();
  }

  /* ---------- Detective de errores (página 3) ---------- */
  if ($("de-casos")) {
    const DE = [
      { t: "Juli resolvió y = x² − 1 ; y = x + 1", pasos: ["x² − 1 = x + 1", "x² − x − 2 = 0", "x = 2 o x = −1", "Soluciones: x = 2 y x = −1"], mal: 3,
        exp: "Faltan las coordenadas y. Las soluciones son los pares (2; 3) y (−1; 0)." },
      { t: "Tomás resolvió y = x² + 3 ; y = 2x + 2", pasos: ["x² + 3 = 2x + 2", "x² − 2x + 5 = 0", "Δ = 4 − 20 < 0", "No tiene solución"], mal: 1,
        exp: "Al ordenar, 3 − 2 = 1: queda x² − 2x + 1 = 0, Δ = 0 y la solución es (1; 4). La recta es tangente." },
      { t: "Ana resolvió y = x² ; y = x + 6", pasos: ["x² = x + 6", "x² − x − 6 = 0", "(x − 3) · (x + 2) = 0", "x = −3 o x = 2"], mal: 3,
        exp: "Cada factor se anula en x = 3 y x = −2. Las soluciones son (3; 9) y (−2; 4)." },
    ];
    let hechas = 0, ok = 0;
    $("de-casos").innerHTML = DE.map((c, i) => `<div class="caso-det" data-i="${i}"><h4>${i + 1}. ${c.t}</h4>${c.pasos.map((p, j) => `<label class="opcion"><input type="radio" name="de${i}" value="${j}"> Paso ${j + 1}: ${p}</label>`).join("")}<p class="de-fb" aria-live="polite"></p></div>`).join("");
    $("de-casos").addEventListener("change", e => {
      const caja = e.target.closest(".caso-det"); if (!caja || caja.dataset.hecha) return;
      const c = DE[+caja.dataset.i], bien = +e.target.value === c.mal;
      caja.dataset.hecha = 1; hechas++; if (bien) ok++;
      caja.querySelectorAll("input").forEach(x => x.disabled = true);
      caja.querySelector(".de-fb").innerHTML = (bien ? "✔ ¡Exacto! " : `✘ El error está en el paso ${c.mal + 1}. `) + c.exp;
      $("de-tot").textContent = `Resueltas: ${hechas} de ${DE.length} · Aciertos: ${ok}`;
      if (hechas === DE.length && ok === DE.length) festejar("¡Detective de primera! 🕵️");
    });
  }

  /* ---------- Lista de cotejo del estudiante ---------- */
  const lcT = document.querySelector("#lc-tabla tbody");
  if (lcT) {
    const CRIT = [
      ["Reconozco un sistema mixto y decido si un par ordenado es solución, verificando en las dos ecuaciones.", "index.html", "Inicio"],
      ["Leo en un gráfico los puntos de intersección de una recta y una parábola.", "pagina1.html", "Resolver con el gráfico"],
      ["Distingo recta secante, tangente y exterior.", "pagina1.html", "Juego ¿cuántos cortes?"],
      ["Resuelvo sistemas mixtos por sustitución o igualación y escribo las soluciones como pares (x; y).", "pagina2.html", "Sustitución"],
      ["Despejo y cuando la recta está escrita en forma implícita (por ejemplo 2x + y = 0).", "pagina2.html", "Sustitución"],
      ["Uso el discriminante para anticipar cuántas soluciones tiene el sistema.", "pagina2.html", "Discriminante"],
      ["Encuentro el valor de un parámetro para que la recta sea tangente.", "pagina2.html", "Buscador de tangencia"],
      ["Planteo y resuelvo problemas (números, rectángulos, punto de equilibrio, trayectorias) y respondo en contexto.", "pagina3.html", "Problemas y punto de equilibrio"],
      ["Detecto y corrijo errores frecuentes en la resolución.", "pagina3.html", "Detective de errores"],
    ];
    const NIV = ["Lo logré", "Casi", "Todavía no"], CLAVE = "lc-donde-se-cruzan";
    let guardado = {};
    try { guardado = JSON.parse(localStorage.getItem(CLAVE) || "{}"); } catch (e) { guardado = {}; }
    lcT.innerHTML = CRIT.map((c, i) => `<tr><td style="text-align:left">${i + 1}. ${c[0]}</td>` + NIV.map((n, j) => `<td><label style="display:inline-flex;gap:4px;align-items:center;justify-content:center;cursor:pointer"><input type="radio" name="lc${i}" value="${j}" ${guardado[i] == j ? "checked" : ""} aria-label="${n}"><span class="no-print" style="font-size:.85rem">${["🟢", "🟡", "🔴"][j]}</span></label></td>`).join("") + "</tr>").join("");
    lcT.addEventListener("change", e => { const m = e.target.name.match(/lc(\d+)/); if (!m) return; guardado[m[1]] = e.target.value; try { localStorage.setItem(CLAVE, JSON.stringify(guardado)); } catch (er) { } });
    $("lc-ver").onclick = () => {
      const cont = [0, 0, 0], repasar = [];
      CRIT.forEach((c, i) => { const v = guardado[i]; if (v !== undefined) cont[v]++; if (v == 1 || v == 2) repasar.push(c); });
      const faltan = CRIT.length - cont[0] - cont[1] - cont[2];
      let h = `<div class="clave teal"><strong>Mi resumen</strong><br>🟢 Lo logré: ${cont[0]} · 🟡 Casi: ${cont[1]} · 🔴 Todavía no: ${cont[2]}${faltan ? ` · Sin marcar: ${faltan}` : ""}</div>`;
      if (repasar.length) {
        const pags = [...new Map(repasar.map(c => [c[1], c[2]])).entries()];
        h += `<p>Te sugerimos repasar: ${pags.map(([u, n]) => `<a href="${u}">${n}</a>`).join(" · ")}. Después volvé a marcar.</p>`;
      } else if (!faltan) { h += "<p>¡Excelente! Marcaste todos los criterios como logrados. Probá la autoevaluación para confirmarlo.</p>"; festejar("¡A la evaluación! 💪"); }
      $("lc-res").innerHTML = h;
    };
    $("lc-borrar").onclick = () => { guardado = {}; try { localStorage.removeItem(CLAVE); } catch (e) { } lcT.querySelectorAll("input").forEach(i => i.checked = false); $("lc-res").innerHTML = ""; };
  }
}
