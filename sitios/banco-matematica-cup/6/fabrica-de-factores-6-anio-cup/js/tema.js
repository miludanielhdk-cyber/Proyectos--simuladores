/* tema.js · Fábrica de factores (CUP 6° año · secuencia 03) */
const SUPS = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
const sup = n => String(n).split("").map(d => SUPS[d]).join("");
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const menos = n => (n < 0 ? "−" + fmt(-n) : fmt(n));

/* Polinomio en notación del cuadernillo. c = {grado: coeficiente}, v = variable */
function pol(c, v = "x") {
  const gs = Object.keys(c).map(Number).filter(g => c[g] !== 0).sort((a, b) => b - a);
  if (!gs.length) return "0";
  return gs.map((g, i) => {
    const k = c[g], ab = Math.abs(k);
    const lit = g === 0 ? "" : v + (g > 1 ? sup(g) : "");
    const num = g === 0 ? fmt(ab) : (ab === 1 ? "" : fmt(ab));
    const s = num + lit;
    if (i === 0) return (k < 0 ? "−" : "") + s;
    return (k < 0 ? " − " : " + ") + s;
  }).join("");
}
const mono = (k, g) => pol({ [g]: k });

/* multiplica polinomios {g:k} */
function mult(p, q) {
  const r = {};
  for (const a in p) for (const b in q) { const g = +a + +b; r[g] = (r[g] || 0) + p[a] * q[b]; }
  return r;
}
const igualesP = (p, q) => { const gs = new Set([...Object.keys(p), ...Object.keys(q)]); for (const g of gs) if ((p[g] || 0) !== (q[g] || 0)) return false; return true; };
const binX = (a, r) => (r === 0 ? "x" : `(x ${r > 0 ? "−" : "+"} ${Math.abs(r)})`); /* factor (x − r) */

function iniciarTema() {
  const $ = id => document.getElementById(id);

  /* ---------- Modelo de áreas (Inicio) ---------- */
  if ($("ar-ver")) {
    const dib = () => {
      const m = leer("ar-m", 1), b = leer("ar-b", 1), c = leer("ar-c", 1), res = $("ar-res");
      if (m === null || b === null || c === null || m > 6 || b > 6 || c > 9) { res.textContent = "Usá números enteros: m y b entre 1 y 6, c entre 1 y 9."; return; }
      const X = 46, U = 14; /* largo de x y de la unidad en el dibujo */
      const h = m * X * 0.55 + 10, w1 = b * X, w2 = c * U, W = w1 + w2, esc = Math.min(1, 470 / W);
      const H = h * esc, A = w1 * esc, B = w2 * esc, x0 = 70, y0 = 40;
      $("ar-dib").innerHTML = `<svg class="area-svg" viewBox="0 0 ${x0 + A + B + 30} ${y0 + H + 30}">
        <rect x="${x0}" y="${y0}" width="${A}" height="${H}" fill="#174A86" opacity=".88" rx="4"/>
        <rect x="${x0 + A}" y="${y0}" width="${B}" height="${H}" fill="#F59E0B" rx="4"/>
        <text x="${x0 + A / 2}" y="${y0 + H / 2 + 7}" text-anchor="middle" fill="#fff" font-size="20" font-weight="bold">${mono(m * b, 2)}</text>
        <text x="${x0 + A + B / 2}" y="${y0 + H / 2 + 7}" text-anchor="middle" fill="#1F2937" font-size="${B < 50 ? 13 : 18}" font-weight="bold">${mono(m * c, 1)}</text>
        <text x="${x0 + A / 2}" y="${y0 - 10}" text-anchor="middle" fill="#0E7C7B" font-size="18" font-weight="bold">${mono(b, 1)}</text>
        <text x="${x0 + A + B / 2}" y="${y0 - 10}" text-anchor="middle" fill="#0E7C7B" font-size="18" font-weight="bold">${c}</text>
        <text x="${x0 - 12}" y="${y0 + H / 2 + 6}" text-anchor="end" fill="#0E7C7B" font-size="18" font-weight="bold">${mono(m, 1)}</text></svg>`;
      res.textContent = `${mono(m, 1)} · (${pol({ 1: b, 0: c })}) = ${pol({ 2: m * b, 1: m * c })}`;
    };
    $("ar-ver").onclick = dib; ["ar-m", "ar-b", "ar-c"].forEach(i => $(i).oninput = dib); dib();
    let P = {};
    const nuevo = () => {
      do { P = { m: al(2, 6), b: al(1, 5), c: al(1, 9) }; } while (gcd(P.b, P.c) !== 1);
      $("ar2-enun").textContent = `Área = ${pol({ 2: P.m * P.b, 1: P.m * P.c })}`;
      ["ar2-m", "ar2-b", "ar2-c"].forEach(i => $(i).value = ""); $("ar2-fb").textContent = "";
    };
    $("ar2-ver").onclick = () => {
      const m = leer("ar2-m", 1), b = leer("ar2-b", 1), c = leer("ar2-c", 1), fb = $("ar2-fb");
      if (m === null || b === null || c === null) { fb.textContent = "Completá m, b y c con números enteros positivos."; return; }
      if (m * b !== P.m * P.b || m * c !== P.m * P.c) { fb.textContent = `❌ ${mono(m, 1)} · (${pol({ 1: b, 0: c })}) = ${pol({ 2: m * b, 1: m * c })}. No da el área: revisá la división.`; return; }
      if (m !== P.m) { fb.textContent = `🟡 La igualdad es correcta, pero ${m} no es el mayor factor común: todavía se puede sacar algo de ${b} y ${c}.`; return; }
      fb.textContent = "✅ " + FRASES[al(0, FRASES.length - 1)] + " Es el mayor factor común."; festejar("¡Factorizado! 🧩");
    };
    $("ar2-otro").onclick = nuevo; nuevo();
  }

  /* ---------- Máquina factorizadora (Factor común) ---------- */
  if ($("mq-ir")) {
    const ir = () => {
      const c = {}, pasos = $("mq-pasos"); let ok = true;
      for (let g = 0; g <= 5; g++) { const v = parseInt($("mq-" + g).value, 10); if (!Number.isFinite(v) || Math.abs(v) > 999) ok = false; else if (v) c[g] = v; }
      const gs = Object.keys(c).map(Number).sort((a, b) => b - a);
      if (!ok) { $("mq-pol").textContent = "Escribí números enteros (entre −999 y 999) en todos los casilleros."; pasos.innerHTML = ""; return; }
      if (gs.length < 2) { $("mq-pol").textContent = "Escribí al menos dos términos distintos de cero."; pasos.innerHTML = ""; return; }
      $("mq-pol").textContent = "P(x) = " + pol(c);
      let d = gs.reduce((a, g) => gcd(a, c[g]), 0); const e = Math.min(...gs);
      if ($("mq-neg").checked && c[gs[0]] < 0) d = -d;
      const fc = mono(d, e) === "" ? fmt(d) : mono(d, e), q = {};
      gs.forEach(g => q[g - e] = c[g] / d);
      const L = [];
      L.push(`Mayor divisor común de los coeficientes: ${Math.abs(d)}${d < 0 ? " (tomamos " + menos(d) + " porque el primer coeficiente es negativo)" : ""}.`);
      L.push(e === 0 ? "No hay una potencia de x en todos los términos (hay término independiente): la x no sale como factor." : `Menor potencia de x presente en todos los términos: x${e > 1 ? sup(e) : ""}.`);
      if (Math.abs(d) === 1 && e === 0) { L.push("El único factor común es 1: este polinomio no admite factor común. Probá agrupar (página \"Por grupos\")."); pasos.innerHTML = L.map(t => `<li>${t}</li>`).join(""); return; }
      const fcTxt = e === 0 ? menos(d) : (Math.abs(d) === 1 ? (d < 0 ? "−" : "") + "x" + (e > 1 ? sup(e) : "") : fc);
      L.push(`Factor común: <b>${fcTxt}</b>.`);
      const div = /x|−/.test(fcTxt) ? `(${fcTxt})` : fcTxt;
      L.push("Dividimos cada término por el factor común: " + gs.map(g => `${mono(c[g], g)} : ${div} = ${q[g - e] === 1 && g - e === 0 ? "1" : (g - e === 0 ? menos(q[0]) : mono(q[g - e], g - e))}`).join(" ; "));
      L.push(`Resultado: <b>${pol(c)} = ${fcTxt} · (${pol(q)})</b>`);
      const back = mult({ [e]: d }, q);
      L.push(`Verificación con la distributiva: ${fcTxt} · (${pol(q)}) = ${pol(back)} ${igualesP(back, c) ? "✔" : "✘"}`);
      pasos.innerHTML = L.map(t => `<li>${t}</li>`).join("");
    };
    $("mq-ir").onclick = ir;
    $("mq-azar").onclick = () => {
      const d = al(2, 6) * (Math.random() < .3 ? -1 : 1), e = al(0, 2), n = al(2, 3);
      for (let g = 0; g <= 5; g++) $("mq-" + g).value = 0;
      const gs = mezclar([0, 1, 2, 3].map(k => k)).slice(0, n).map(k => k + e).filter(g => g <= 5);
      if (!gs.includes(e)) gs[0] = e;
      gs.forEach(g => $("mq-" + g).value = d * al(1, 5) * (Math.random() < .3 ? -1 : 1));
      ir();
    };
    ir();
  }

  /* ---------- Generador de desafíos por grupos ---------- */
  if ($("gr-ver")) {
    let G = {};
    const nz = (a, b) => { let v; do { v = al(a, b); } while (v === 0); return v; };
    const objetivo = () => mult({ 1: G.p, 0: G.q }, { 2: G.r, 0: G.s });
    const nuevo = () => {
      G = { p: al(1, 3), q: nz(-6, 6), r: al(1, 3), s: nz(-5, 5) };
      if (gcd(G.p, G.q) !== 1 || gcd(G.r, G.s) !== 1) return nuevo();
      $("gr-enun").textContent = "P(x) = " + pol(objetivo());
      ["gr-p", "gr-q", "gr-r", "gr-s"].forEach(i => $(i).value = ""); $("gr-fb").textContent = ""; $("gr-pasos").innerHTML = "";
    };
    $("gr-ver").onclick = () => {
      const v = ["gr-p", "gr-q", "gr-r", "gr-s"].map(i => parseInt($(i).value, 10)), fb = $("gr-fb");
      if (v.some(n => !Number.isFinite(n))) { fb.textContent = "Completá los cuatro casilleros con números enteros."; return; }
      const prod = mult({ 1: v[0], 0: v[1] }, { 2: v[2], 0: v[3] });
      if (igualesP(prod, objetivo())) { fb.textContent = "✅ " + FRASES[al(0, FRASES.length - 1)] + " Al multiplicar volvés a " + pol(prod) + "."; festejar("¡Grupos dominados! 🧩"); }
      else fb.textContent = `❌ Tu producto da ${pol(prod)}. Revisá el factor común de cada grupo y los signos.`;
    };
    $("gr-pasos-b").onclick = () => {
      const { p, q, r, s } = G, b1 = pol({ 1: p, 0: q });
      $("gr-pasos").innerHTML = [
        `Agrupamos: (${pol({ 3: p * r, 2: q * r })}) ${p * s < 0 ? "−" : "+"} (${pol({ 1: Math.abs(p * s), 0: p * s < 0 ? -q * s : q * s })})`,
        `Factor común en cada grupo: ${mono(r, 2)} · (${b1}) ${s < 0 ? "−" : "+"} ${Math.abs(s)} · (${b1})`,
        `Sacamos el binomio común: <b>(${b1}) · (${pol({ 2: r, 0: s })})</b>`,
      ].map(t => `<li>${t}</li>`).join("");
    };
    $("gr-otro").onclick = nuevo; nuevo();
  }
  document.querySelectorAll("[data-det]").forEach(b => b.onclick = () => { const d = b.closest(".det"); d.classList.toggle("abierta"); b.textContent = d.classList.contains("abierta") ? "Ocultar" : "Ver el error"; });

  /* ---------- Explorador de raíces ---------- */
  if ($("ex-cv")) {
    const cv = $("ex-cv"), ctx = cv.getContext("2d");
    const dib = () => {
      const a = +$("ex-a").value || 1, r1 = +$("ex-r1").value, r2 = +$("ex-r2").value, t = $("ex-t").value, sl = $("ex-r3");
      if (t === "cuad") { sl.min = 1; sl.max = 9; if (+sl.value < 1) sl.value = 1; } else { sl.min = -5; sl.max = 5; }
      sl.disabled = t === "nada";
      const r3 = +sl.value;
      if (+$("ex-a").value === 0) $("ex-a").value = 1;
      ["ex-a", "ex-r1", "ex-r2", "ex-r3"].forEach(i => $(i + "-v").textContent = menos(+$(i).value));
      let P = mult({ 0: a }, mult({ 1: 1, 0: -r1 }, { 1: 1, 0: -r2 }));
      let fact = (a === 1 ? "" : a === -1 ? "−" : menos(a) + " · ") + binX(1, r1) + " · " + binX(1, r2);
      let raices = [r1, r2];
      if (t === "raiz") { P = mult(P, { 1: 1, 0: -r3 }); fact += " · " + binX(1, r3); raices.push(r3); }
      if (t === "cuad") { P = mult(P, { 2: 1, 0: r3 }); fact += ` · (x² + ${r3})`; }
      const f = x => Object.keys(P).reduce((s, g) => s + P[g] * x ** g, 0);
      $("ex-fact").textContent = "P(x) = " + fact.replace(/^x · /, "x · ");
      $("ex-des").textContent = "P(x) = " + pol(P);
      const uni = [...new Set(raices)].sort((p, q) => p - q);
      $("ex-raices").textContent = uni.map(r => menos(r) + (raices.filter(z => z === r).length > 1 ? " (doble)" : "")).join(" ; ") + (t === "cuad" ? ` · x² + ${r3} no tiene raíces reales` : "");
      /* dibujo */
      const W = cv.width, H = cv.height, xm = -6, xM = 6;
      let ys = []; for (let i = 0; i <= 240; i++) ys.push(f(xm + (xM - xm) * i / 240));
      let lim = Math.max(10, ...ys.filter(y => Math.abs(y) < 400).map(Math.abs)); lim = Math.min(lim, 120);
      const X = x => (x - xm) / (xM - xm) * W, Y = y => H / 2 - y / lim * (H / 2 - 12);
      ctx.clearRect(0, 0, W, H); ctx.lineWidth = 1; ctx.strokeStyle = "#E5E7EB";
      for (let x = xm; x <= xM; x++) { ctx.beginPath(); ctx.moveTo(X(x), 0); ctx.lineTo(X(x), H); ctx.stroke(); }
      ctx.strokeStyle = "#94A3B8"; ctx.beginPath(); ctx.moveTo(0, Y(0)); ctx.lineTo(W, Y(0)); ctx.moveTo(X(0), 0); ctx.lineTo(X(0), H); ctx.stroke();
      ctx.fillStyle = "#6B7280"; ctx.font = "12px sans-serif"; for (let x = xm + 1; x < xM; x++) if (x) ctx.fillText(menos(x), X(x) - 5, Y(0) + 14);
      ctx.strokeStyle = "#174A86"; ctx.lineWidth = 3; ctx.beginPath(); let pen = false;
      for (let i = 0; i <= 600; i++) { const x = xm + (xM - xm) * i / 600, y = f(x); if (Math.abs(y) > lim * 1.3) { pen = false; continue; } if (!pen) { ctx.moveTo(X(x), Y(y)); pen = true; } else ctx.lineTo(X(x), Y(y)); }
      ctx.stroke();
      uni.forEach(r => { ctx.fillStyle = "#F59E0B"; ctx.beginPath(); ctx.arc(X(r), Y(0), 7, 0, 7); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke(); });
    };
    ["ex-a", "ex-r1", "ex-r2", "ex-r3", "ex-t"].forEach(i => $(i).oninput = dib); $("ex-t").onchange = dib; dib();
  }

  /* ---------- Cohete de agua ---------- */
  if ($("co-cv")) {
    const cv = $("co-cv"), ctx = cv.getContext("2d"); let anim = null;
    const fondo = (v, T, hM) => {
      const W = cv.width, H = cv.height; ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#E8F4FB"; ctx.fillRect(0, 0, W, H - 30); ctx.fillStyle = "#C9A66B"; ctx.fillRect(0, H - 30, W, 30);
      ctx.fillStyle = "#1F2937"; ctx.font = "13px sans-serif"; ctx.fillText(`altura máxima ≈ ${fmt(Math.round(hM * 10) / 10)} m`, 10, 18);
    };
    const lanzar = () => {
      const v = +$("co-v").value, T = v / 5, hM = v * v / 20;
      $("co-fact").textContent = `h(t) = ${v}t − 5t² = 5t · (${fmt(T)} − t): vale 0 en t = 0 s y en t = ${fmt(T)} s.`;
      if (anim) cancelAnimationFrame(anim);
      const W = cv.width, H = cv.height, t0 = performance.now(), dur = 2600;
      const paso = now => {
        const k = Math.min(1, (now - t0) / dur), t = k * T, h = v * t - 5 * t * t;
        fondo(v, T, hM);
        ctx.strokeStyle = "#F59E0B"; ctx.setLineDash([5, 5]); ctx.lineWidth = 2; ctx.beginPath();
        for (let i = 0; i <= 100 * k; i++) { const tt = T * i / 100, hh = v * tt - 5 * tt * tt; const px = 40 + (W - 80) * i / 100, py = H - 30 - hh / hM * (H - 70); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
        ctx.stroke(); ctx.setLineDash([]);
        const px = 40 + (W - 80) * k, py = H - 30 - h / hM * (H - 70);
        ctx.font = "26px sans-serif"; ctx.fillText("🚀", px - 13, py);
        ctx.fillStyle = "#174A86"; ctx.font = "bold 14px sans-serif"; ctx.fillText(`t = ${fmt(Math.round(t * 10) / 10)} s · h = ${fmt(Math.round(h * 10) / 10)} m`, W - 220, 18);
        if (k < 1) anim = requestAnimationFrame(paso); else festejar(`¡Aterrizó a los ${fmt(T)} s! 🚀`);
      };
      anim = requestAnimationFrame(paso);
    };
    $("co-ir").onclick = lanzar; $("co-v").onchange = () => { const v = +$("co-v").value; $("co-fact").textContent = `h(t) = ${v}t − 5t² = 5t · (${fmt(v / 5)} − t)`; fondo(v, v / 5, v * v / 20); };
    $("co-v").onchange();
  }

  /* ---------- Escape room ---------- */
  if ($("er-empezar")) {
    const COD = { 1: 35, 2: 72, 3: -1, 4: 8 };
    const PISTA = { 1: "Dividí cada término por 3x²: −9x³ : 3x² y 15x² : 3x².", 2: "Agrupá: x² · (x − 7) + 2 · (x − 7).", 3: "Por grupos: (x + 1) · (x² − 4) = 0. ¿Qué números al cuadrado dan 4?", 4: "Sacá factor común 5t y usá el producto nulo. t = 0 es el despegue." };
    let t0 = null, reloj = null, abiertos = 0;
    const mm = s => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
    const reiniciar = () => {
      clearInterval(reloj); t0 = null; abiertos = 0; $("er-reloj").textContent = "00:00"; $("er-fin").innerHTML = "";
      for (let i = 1; i <= 4; i++) { const c = $("er-c" + i); c.className = "candado bloq"; c.querySelector("h3").textContent = c.querySelector("h3").textContent.replace("🔓", "🔒"); $("er-i" + i).value = ""; $("er-f" + i).textContent = ""; }
    };
    $("er-empezar").onclick = () => {
      if (t0) return; reiniciar(); t0 = Date.now(); $("er-c1").classList.remove("bloq");
      reloj = setInterval(() => $("er-reloj").textContent = mm(Math.floor((Date.now() - t0) / 1000)), 500);
      $("er-i1").focus();
    };
    $("er-reiniciar").onclick = reiniciar;
    document.querySelectorAll("[data-pista]").forEach(b => b.onclick = () => { $("er-f" + b.dataset.pista).textContent = "💡 " + PISTA[b.dataset.pista]; });
    document.querySelectorAll("[data-er]").forEach(b => b.onclick = () => {
      const i = +b.dataset.er, v = parseInt($("er-i" + i).value, 10), fb = $("er-f" + i);
      if (!Number.isFinite(v)) { fb.textContent = "Escribí un número entero."; return; }
      if (v !== COD[i]) { fb.textContent = "❌ Código incorrecto. Revisá la factorización (podés pedir una pista)."; return; }
      const c = $("er-c" + i); c.classList.add("abierto"); c.querySelector("h3").textContent = c.querySelector("h3").textContent.replace("🔒", "🔓");
      fb.textContent = "✅ ¡Candado abierto!"; abiertos++;
      if (i < 4) { $("er-c" + (i + 1)).classList.remove("bloq"); $("er-i" + (i + 1)).focus(); }
      else {
        clearInterval(reloj); const s = Math.floor((Date.now() - t0) / 1000);
        $("er-fin").innerHTML = `<div class="clave teal"><strong>🎉 ¡Abriste la sala de control!</strong><br>Tiempo: ${mm(s)}. Los aerogeneradores vuelven a girar gracias a tus factorizaciones. Anotá tu tiempo y desafiá a tu grupo.</div>`;
        festejar("¡Sala de control abierta! 🌬️"); t0 = null;
      }
    });
  }

  /* ---------- Lista de cotejo del estudiante ---------- */
  const lcT = document.querySelector("#lc-tabla tbody");
  if (lcT) {
    const CRIT = [
      ["Encuentro el mayor factor común: divisor común de los coeficientes y menor potencia de x.", "pagina1.html", "Factor común"],
      ["Saco factor común con signo negativo y con coeficientes fraccionarios o decimales.", "pagina1.html", "Factor común"],
      ["Reconozco y saco un binomio que se repite (factor común polinómico).", "pagina1.html", "Factor común"],
      ["Factorizo por grupos polinomios de cuatro términos, cuidando los signos.", "pagina2.html", "Por grupos"],
      ["Combino factor común y grupos para factorizar al máximo.", "pagina2.html", "Por grupos"],
      ["Verifico cada factorización aplicando la distributiva.", "index.html", "Inicio (modelo de áreas)"],
      ["Leo las raíces de un polinomio en su forma factorizada y relaciono cada raíz con un factor (x − a).", "pagina3.html", "Raíces y ecuaciones"],
      ["Escribo un polinomio a partir de sus raíces y su coeficiente principal.", "pagina3.html", "Raíces y ecuaciones"],
      ["Resuelvo ecuaciones con el producto nulo sin dividir por x ni perder soluciones.", "pagina3.html", "Raíces y ecuaciones"],
      ["Resuelvo problemas factorizando e interpreto las soluciones en el contexto.", "pagina4.html", "Escape room"],
    ];
    const NIV = ["Lo logré", "Casi", "Todavía no"], CLAVE = "lc-fabrica-de-factores";
    let guardado = {};
    try { guardado = JSON.parse(localStorage.getItem(CLAVE) || "{}"); } catch (e) { guardado = {}; }
    lcT.innerHTML = CRIT.map((c, i) => `<tr><td style="text-align:left">${i + 1}. ${c[0]}</td>` + NIV.map((n, j) => `<td><label style="display:inline-flex;gap:4px;align-items:center;justify-content:center;cursor:pointer"><input type="radio" name="lc${i}" value="${j}" ${guardado[i] == j ? "checked" : ""} aria-label="${n}"><span class="no-print" style="font-size:.85rem">${["🟢", "🟡", "🔴"][j]}</span></label></td>`).join("") + "</tr>").join("");
    lcT.addEventListener("change", e => { const m = e.target.name.match(/lc(\d+)/); if (!m) return; guardado[m[1]] = e.target.value; try { localStorage.setItem(CLAVE, JSON.stringify(guardado)); } catch (er) { } });
    $("lc-ver").onclick = () => {
      const cont = [0, 0, 0], repasar = [];
      CRIT.forEach((c, i) => { const v = guardado[i]; if (v !== undefined) cont[v]++; if (v == 1 || v == 2) repasar.push(c); });
      const faltan = CRIT.length - cont[0] - cont[1] - cont[2], res = $("lc-res");
      let h = `<div class="clave teal"><strong>Mi resumen</strong><br>🟢 Lo logré: ${cont[0]} · 🟡 Casi: ${cont[1]} · 🔴 Todavía no: ${cont[2]}${faltan ? ` · Sin marcar: ${faltan}` : ""}</div>`;
      if (repasar.length) {
        const pags = [...new Map(repasar.map(c => [c[1], c[2]])).entries()];
        h += `<p>Te sugerimos repasar: ${pags.map(([u, n]) => `<a href="${u}">${n}</a>`).join(" · ")}. Después volvé a marcar.</p>`;
      } else if (!faltan) { h += "<p>¡Excelente! Marcaste todos los criterios como logrados. Probá la autoevaluación para confirmarlo.</p>"; festejar("¡A la evaluación! 💪"); }
      res.innerHTML = h;
    };
    $("lc-borrar").onclick = () => { guardado = {}; try { localStorage.removeItem(CLAVE); } catch (e) { } lcT.querySelectorAll("input").forEach(i => i.checked = false); $("lc-res").innerHTML = ""; };
  }
}
