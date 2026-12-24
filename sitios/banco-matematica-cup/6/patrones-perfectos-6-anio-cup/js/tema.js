/* tema.js · Patrones perfectos (CUP 6° año · secuencia 04) */
const SUPS = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
const sup = n => String(n).split("").map(d => SUPS[d]).join("");
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const leerZ = id => { const v = parseInt(document.getElementById(id).value, 10); return Number.isFinite(v) && Math.abs(v) <= 100000 ? v : null; };
const raizEntera = n => { if (n < 0) return null; const r = Math.round(n ** 0.5); return r * r === n ? r : null; };
const cbrtEntera = n => { const r = Math.round(Math.cbrt(n)); return r * r * r === n ? r : null; };
const neg = n => (n < 0 ? "−" + fmt(-n) : fmt(n));
const mml = n => `<math class="mat" display="inline" displaystyle="true"><msqrt><mn>${n}</mn></msqrt></math>`;

/* Polinomio en notación del cuadernillo. c = {grado: coeficiente} */
function pol(c, v = "x") {
  const gs = Object.keys(c).map(Number).filter(g => c[g] !== 0).sort((a, b) => b - a);
  if (!gs.length) return "0";
  return gs.map((g, i) => {
    const k = c[g], ab = Math.abs(k);
    const lit = g === 0 ? "" : v + (g > 1 ? sup(g) : "");
    const num = g === 0 ? fmt(ab) : (ab === 1 ? "" : fmt(ab));
    if (i === 0) return (k < 0 ? "−" : "") + num + lit;
    return (k < 0 ? " − " : " + ") + num + lit;
  }).join("");
}
const base = p => (p === 1 ? "x" : fmt(p) + "x");                     /* base px */
const binom = (p, q) => `(${base(p)} ${q < 0 ? "−" : "+"} ${fmt(Math.abs(q))})`; /* (px ± q) */

function iniciarTema() {
  const $ = id => document.getElementById(id);

  /* ---------- Inicio: modelo de áreas ---------- */
  if ($("ar-svg")) {
    let menos = false;
    const dib = () => {
      const b = +$("ar-b").value, X = 170, B = b * 12, o = 30;
      $("ar-bv").textContent = b;
      let s = "";
      if (!menos) {
        s += `<rect x="${o}" y="${o}" width="${X}" height="${X}" fill="#DBEAFE" stroke="#1E3A5F" stroke-width="2"/>`;
        s += `<rect x="${o + X}" y="${o}" width="${B}" height="${X}" fill="#FDE68A" stroke="#1E3A5F" stroke-width="2"/>`;
        s += `<rect x="${o}" y="${o + X}" width="${X}" height="${B}" fill="#FDE68A" stroke="#1E3A5F" stroke-width="2"/>`;
        s += `<rect x="${o + X}" y="${o + X}" width="${B}" height="${B}" fill="#99F6E4" stroke="#1E3A5F" stroke-width="2"/>`;
        s += `<text x="${o + X / 2}" y="${o + X / 2 + 8}" text-anchor="middle" font-size="24" font-weight="700" fill="#1E3A5F">x²</text>`;
        s += `<text x="${o + X / 2}" y="${o - 8}" text-anchor="middle" font-size="16" fill="#0E7C7B">x</text><text x="${o + X + B / 2}" y="${o - 8}" text-anchor="middle" font-size="16" fill="#0E7C7B">${b}</text>`;
        if (B >= 30) s += `<text x="${o + X + B / 2}" y="${o + X / 2 + 6}" text-anchor="middle" font-size="14" font-weight="700" fill="#1E3A5F">${b}x</text><text x="${o + X / 2}" y="${o + X + B / 2 + 6}" text-anchor="middle" font-size="14" font-weight="700" fill="#1E3A5F">${b}x</text>`;
        $("ar-res").textContent = `(x + ${b})² = x² + ${2 * b}x + ${b * b}`;
      } else {
        s += `<rect x="${o}" y="${o}" width="${X}" height="${X}" fill="#fff" stroke="#1E3A5F" stroke-width="2" stroke-dasharray="6 4"/>`;
        s += `<rect x="${o}" y="${o}" width="${X - B}" height="${X - B}" fill="#DBEAFE" stroke="#1E3A5F" stroke-width="2"/>`;
        s += `<rect x="${o + X - B}" y="${o}" width="${B}" height="${X}" fill="#F59E0B" fill-opacity=".35" stroke="#B45309" stroke-width="2"/>`;
        s += `<rect x="${o}" y="${o + X - B}" width="${X}" height="${B}" fill="#F59E0B" fill-opacity=".35" stroke="#B45309" stroke-width="2"/>`;
        s += `<text x="${o + (X - B) / 2}" y="${o + (X - B) / 2 + 8}" text-anchor="middle" font-size="20" font-weight="700" fill="#1E3A5F">(x − ${b})²</text>`;
        s += `<text x="${o + X / 2}" y="${o - 8}" text-anchor="middle" font-size="16" fill="#0E7C7B">x</text>`;
        s += `<text x="${o + X + 8}" y="${o + X + 4}" font-size="13" fill="#1E3A5F">Al restar las dos tiras de ${b} por x,</text><text x="${o + X + 8}" y="${o + X + 22}" font-size="13" fill="#1E3A5F">la esquina se resta dos veces:</text><text x="${o + X + 8}" y="${o + X + 40}" font-size="13" fill="#1E3A5F">por eso se vuelve a sumar ${b * b}.</text>`;
        $("ar-res").textContent = `(x − ${b})² = x² − ${2 * b}x + ${b * b}`;
      }
      $("ar-svg").innerHTML = s;
    };
    $("ar-b").addEventListener("input", dib);
    $("ar-signo").onclick = () => { menos = !menos; $("ar-signo").textContent = menos ? "Cambiar a (x + b)²" : "Cambiar a (x − b)²"; $("ar-signo").setAttribute("aria-pressed", menos); dib(); };
    dib();
  }

  /* ---------- Página 1: detector de TCP ---------- */
  if ($("tc-ir")) {
    const analizar = (fiesta = true) => {
      const a = leerZ("tc-a"), b = leerZ("tc-b"), c = leerZ("tc-c"), res = $("tc-res");
      if (a === null || b === null || c === null || a === 0) { res.innerHTML = '<p class="error">Escribí tres números enteros (a distinto de 0).</p>'; return; }
      $("tc-vista").textContent = pol({ 2: a, 1: b, 0: c });
      if (a < 0) { res.innerHTML = '<p class="error">El primer término es negativo: sacá primero factor común −1 y analizá lo que queda.</p>'; return; }
      const p = raizEntera(a), q = raizEntera(c);
      if (c <= 0) { res.innerHTML = `<p class="error">No es TCP: ${neg(c)} no es un cuadrado positivo.</p>`; return; }
      if (p === null || q === null) { res.innerHTML = `<p class="error">No es TCP con coeficientes enteros: ${p === null ? fmt(a) : fmt(c)} no es el cuadrado de un número entero.</p>`; return; }
      const dp = 2 * p * q;
      let h = `<ol class="pasos"><li>Cuadrados: ${pol({ 2: a })} = (${base(p)})² y ${fmt(c)} = ${fmt(q)}². Bases: ${base(p)} y ${fmt(q)}.</li><li>Doble producto: 2 · ${base(p)} · ${fmt(q)} = ${fmt(dp)}x.</li>`;
      if (Math.abs(b) === dp) {
        h += `<li>Coincide con el término ${pol({ 1: b })}. <span class="ok">¡Es trinomio cuadrado perfecto!</span></li></ol><p class="resultado">${pol({ 2: a, 1: b, 0: c })} = ${binom(p, b < 0 ? -q : q)}²</p>`;
        if (fiesta) festejar(FRASES[al(0, FRASES.length - 1)]);
      } else h += `<li>El término del medio es ${pol({ 1: b }) || "0"}, no ±${fmt(dp)}x. <span class="error">No es trinomio cuadrado perfecto.</span></li></ol>`;
      res.innerHTML = h;
    };
    $("tc-ir").onclick = () => analizar();
    $("tc-otro").onclick = () => {
      const p = al(1, 6), q = al(1, 9), s = Math.random() < 0.5 ? -1 : 1, roto = Math.random() < 0.35;
      $("tc-a").value = p * p; $("tc-b").value = s * 2 * p * q + (roto ? s * p * q : 0); $("tc-c").value = q * q; analizar();
    };
    analizar(false);
    let resp = 0;
    const nuevo = () => {
      const p = al(1, 5), q = al(1, 8), s = Math.random() < 0.5 ? -1 : 1, tipo = al(0, 1);
      if (tipo === 0) { $("tq-enun").textContent = `${pol({ 2: p * p })} ${s < 0 ? "−" : "+"} □x + ${q * q}`; resp = 2 * p * q; }
      else { $("tq-enun").textContent = `${pol({ 2: p * p, 1: s * 2 * p * q })} + □`; resp = q * q; }
      $("tq-x").value = ""; $("tq-fb").textContent = "";
    };
    $("tq-ver").onclick = () => {
      const v = leerZ("tq-x");
      if (v === null) { $("tq-fb").innerHTML = '<span class="error">Escribí un número entero.</span>'; return; }
      if (v === resp) { $("tq-fb").innerHTML = '<span class="ok">¡Correcto!</span>'; festejar(FRASES[al(0, FRASES.length - 1)]); }
      else $("tq-fb").innerHTML = '<span class="error">Todavía no. Pista: el término del medio es 2 · (base 1) · (base 2).</span>';
    };
    $("tq-nuevo").onclick = nuevo; nuevo();
  }

  /* ---------- Página 2: rompecabezas de la diferencia de cuadrados ---------- */
  if ($("dc-svg")) {
    let anim = null;
    const dib = () => {
      const a = +$("dc-a").value, b = +$("dc-b").value, t = +$("dc-t").value / 100, s = 30, o = 20;
      $("dc-av").innerHTML = `<b>${a}</b>`; $("dc-bv").innerHTML = `<b>${b}</b>`;
      const wP = (a - b) * s, hP = b * s;
      const c0x = o + wP / 2, c0y = o + hP / 2, c1x = o + a * s + hP / 2, c1y = o + b * s + wP / 2;
      const cx = c0x + (c1x - c0x) * t, cy = c0y + (c1y - c0y) * t, ang = 90 * t;
      let g = `<rect x="${o}" y="${o}" width="${a * s}" height="${a * s}" fill="none" stroke="#94A3B8" stroke-dasharray="5 4"/>`;
      g += `<rect x="${o + (a - b) * s}" y="${o}" width="${b * s}" height="${b * s}" fill="#fff" stroke="#F59E0B" stroke-width="2" stroke-dasharray="5 4"/>`;
      g += `<text x="${o + (a - b / 2) * s}" y="${o + b * s / 2 + 5}" text-anchor="middle" font-size="13" fill="#B45309">b²</text>`;
      g += `<rect x="${o}" y="${o + b * s}" width="${a * s}" height="${(a - b) * s}" fill="#DBEAFE" stroke="#1E3A5F" stroke-width="2"/>`;
      g += `<text x="${o + a * s / 2}" y="${o + b * s + (a - b) * s / 2 + 6}" text-anchor="middle" font-size="16" font-weight="700" fill="#1E3A5F">a · (a − b)</text>`;
      g += `<g transform="translate(${cx} ${cy}) rotate(${ang}) translate(${-wP / 2} ${-hP / 2})"><rect width="${wP}" height="${hP}" fill="#99F6E4" stroke="#0E7C7B" stroke-width="2"/><text x="${wP / 2}" y="${hP / 2 + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#0E7C7B">b · (a − b)</text></g>`;
      if (t > 0.98) g += `<text x="${o + (a + b) * s / 2}" y="${o + a * s + 24}" text-anchor="middle" font-size="14" font-weight="700" fill="#F59E0B">base a + b = ${a + b}</text>`;
      $("dc-svg").innerHTML = g;
      $("dc-res").textContent = t > 0.98 ? `${a}² − ${b}² = ${a * a - b * b} = (${a} + ${b}) · (${a} − ${b}) = ${a + b} · ${a - b}` : `Área sombreada: ${a}² − ${b}² = ${a * a} − ${b * b} = ${a * a - b * b}`;
    };
    ["dc-a", "dc-b", "dc-t"].forEach(id => $(id).addEventListener("input", dib));
    $("dc-play").onclick = () => {
      clearInterval(anim); let v = 0; $("dc-t").value = 0;
      anim = setInterval(() => { v += 4; $("dc-t").value = Math.min(v, 100); dib(); if (v >= 100) { clearInterval(anim); festejar("¡Un rectángulo! 📐"); } }, 40);
    };
    dib();
  }
  if ($("df-ir")) {
    const factorizar = (fiesta = true) => {
      const m = leerZ("df-m"), n = leerZ("df-n"), res = $("df-res");
      if (m === null || n === null || m < 1 || n < 1) { res.innerHTML = '<p class="error">Escribí dos números enteros positivos.</p>'; return; }
      const g = gcd(m, n), pm = raizEntera(m), pn = raizEntera(n);
      let h = `<p class="resultado">${pol({ 2: m, 0: -n })}</p>`;
      if (pm !== null && pn !== null) {
        h += `<p>Bases: ${base(pm)} y ${fmt(pn)}.</p><p class="resultado">${pol({ 2: m, 0: -n })} = ${binom(pm, pn)} · ${binom(pm, -pn)}</p>`;
        if (g > 1 && raizEntera(g) === null) h += `<p>Observá que también podías sacar factor común ${fmt(g)} primero; las dos formas son equivalentes.</p>`;
        if (fiesta) festejar(FRASES[al(0, FRASES.length - 1)]);
      } else if (g > 1 && raizEntera(m / g) !== null && raizEntera(n / g) !== null) {
        const p = raizEntera(m / g), q = raizEntera(n / g);
        h += `<p>Primero sacamos factor común ${fmt(g)}: ${fmt(g)} · (${pol({ 2: m / g, 0: -n / g })}).</p><p class="resultado">${pol({ 2: m, 0: -n })} = ${fmt(g)} · ${binom(p, q)} · ${binom(p, -q)}</p>`;
      } else if (pm !== null) {
        h += `<p>${fmt(n)} no es un cuadrado perfecto, pero en los reales ${fmt(n)} = (${mml(n)})²:</p><p class="resultado">${pol({ 2: m, 0: -n })} = (${base(pm)} + ${mml(n)}) · (${base(pm)} − ${mml(n)})</p>`;
      } else h += `<p class="error">${fmt(m)} no es un cuadrado perfecto. Probá sacar factor común o elegí otros números.</p>`;
      res.innerHTML = h;
    };
    $("df-ir").onclick = () => factorizar(); factorizar(false);
  }

  /* ---------- Página 3: verificador de cubos y asistente ---------- */
  if ($("cu-ir")) {
    const analizar = (fiesta = true) => {
      const a = leerZ("cu-a"), b = leerZ("cu-b"), c = leerZ("cu-c"), d = leerZ("cu-d"), res = $("cu-res");
      if ([a, b, c, d].includes(null) || a === 0) { res.innerHTML = '<p class="error">Escribí cuatro números enteros (a distinto de 0).</p>'; return; }
      $("cu-vista").textContent = pol({ 3: a, 2: b, 1: c, 0: d });
      const p = cbrtEntera(a), q = cbrtEntera(d);
      if (p === null || q === null || q === 0) { res.innerHTML = `<p class="error">No es cubo perfecto con coeficientes enteros: ${p === null ? fmt(a) : neg(d)} no es el cubo de un número entero (distinto de 0).</p>`; return; }
      const t1 = 3 * p * p * q, t2 = 3 * p * q * q;
      let h = `<ol class="pasos"><li>Cubos: ${pol({ 3: a })} = (${base(p)})³ y ${neg(d)} = (${neg(q)})³.</li><li>3 · (${base(p)})² · (${neg(q)}) = ${pol({ 2: t1 })} y 3 · ${base(p)} · (${neg(q)})² = ${pol({ 1: t2 })}.</li>`;
      if (b === t1 && c === t2) { h += `<li><span class="ok">Coinciden: es cuatrinomio cubo perfecto.</span></li></ol><p class="resultado">${pol({ 3: a, 2: b, 1: c, 0: d })} = ${binom(p, q)}³</p>`; if (fiesta) festejar("¡Cubo perfecto! 🧊"); }
      else h += `<li><span class="error">No coinciden con ${pol({ 2: b }) || "0"} y ${pol({ 1: c }) || "0"}: no es cubo perfecto.</span> Probá factor común o grupos.</li></ol>`;
      res.innerHTML = h;
    };
    $("cu-ir").onclick = () => analizar(); analizar(false);
  }
  if ($("as-sel")) {
    const AS = [
      ["2x³ − 18x", ["¿Factor común? Sí: 2x. Queda 2x · (x² − 9).", "Dentro del paréntesis hay dos términos: x² − 9 es diferencia de cuadrados, (x + 3) · (x − 3).", "¿Algún factor se descompone más? No.", "Resultado: 2x · (x + 3) · (x − 3)"]],
      ["3x⁴ − 48", ["¿Factor común? Sí: 3. Queda 3 · (x⁴ − 16).", "x⁴ − 16 es diferencia de cuadrados (x⁴ = (x²)²): (x² + 4) · (x² − 4).", "x² − 4 es otra diferencia de cuadrados: (x + 2) · (x − 2). x² + 4 es suma de cuadrados: no se descompone en los reales.", "Resultado: 3 · (x² + 4) · (x + 2) · (x − 2)"]],
      ["5x³ − 20x² + 20x", ["¿Factor común? Sí: 5x. Queda 5x · (x² − 4x + 4).", "Tres términos: x² y 4 = 2² son cuadrados; 2 · x · 2 = 4x, con signo −. Es TCP: (x − 2)².", "Resultado: 5x · (x − 2)²"]],
      ["x³ + 2x² − 9x − 18", ["¿Factor común en los cuatro términos? No.", "Cuatro términos: ¿cubo perfecto? No (−18 no es un cubo entero). Probamos grupos: x² · (x + 2) − 9 · (x + 2) = (x + 2) · (x² − 9).", "x² − 9 es diferencia de cuadrados: (x + 3) · (x − 3).", "Resultado: (x + 2) · (x + 3) · (x − 3)"]],
      ["x⁴ − 2x² + 1", ["¿Factor común? No.", "Tres términos: x⁴ = (x²)² y 1 = 1²; 2 · x² · 1 = 2x², con signo −. Es TCP: (x² − 1)².", "x² − 1 es diferencia de cuadrados: (x + 1) · (x − 1). Entonces (x² − 1)² = (x + 1)² · (x − 1)².", "Resultado: (x + 1)² · (x − 1)²"]],
      ["2x⁴ − 12x³ + 24x² − 16x", ["¿Factor común? Sí: 2x. Queda 2x · (x³ − 6x² + 12x − 8).", "Cuatro términos: x³ y −8 = (−2)³ son cubos; 3 · x² · (−2) = −6x² y 3 · x · (−2)² = 12x. Es cubo perfecto: (x − 2)³.", "Resultado: 2x · (x − 2)³"]],
    ];
    const sel = $("as-sel"), lista = $("as-pasos"); let k = 0;
    sel.innerHTML = AS.map((p, i) => `<option value="${i}">${p[0]}</option>`).join("");
    const rein = () => { k = 0; lista.innerHTML = ""; $("as-paso").disabled = false; };
    sel.onchange = rein; $("as-rein").onclick = rein;
    $("as-paso").onclick = () => {
      const pasos = AS[+sel.value][1];
      if (k < pasos.length) { lista.insertAdjacentHTML("beforeend", `<li>${k === pasos.length - 1 ? "<b>" + pasos[k] + "</b>" : pasos[k]}</li>`); k++; }
      if (k === pasos.length) { $("as-paso").disabled = true; festejar("¡Factorizado al máximo! 🌳"); }
    };
  }

  /* ---------- Página 4: juego "¿Qué caso es?" ---------- */
  if ($("qc-ir")) {
    const CASOS = { C: "Factor común", T: "Trinomio cuadrado perfecto", D: "Diferencia de cuadrados", K: "Cuatrinomio cubo perfecto", G: "Por grupos", N: "No se factoriza en ℝ" };
    const NIVELES = [
      [["x² + 8x + 16", "T"], ["x² − 64", "D"], ["x³ + 3x² + 3x + 1", "K"], ["4x² − 12x + 9", "T"], ["25x² − 1", "D"], ["x³ − 6x² + 12x − 8", "K"], ["9x² + 6x + 1", "T"], ["49 − x²", "D"], ["x³ + 12x² + 48x + 64", "K"], ["x² − 2x + 1", "T"]],
      [["x² + 16", "N"], ["x² + 6x + 36", "N"], ["x⁴ − 9", "D"], ["x⁴ + 2x² + 1", "T"], ["16x² − 9", "D"], ["x³ + 3x² + 9x + 27", "G"], ["x³ − 3x² + 3x − 1", "K"], ["x² − 10x − 25", "N"], ["4x⁶ − 1", "D"], ["x³ + 2x² + 3x + 6", "G"], ["9x² − 24x + 16", "T"]],
      [["3x² − 27", "C"], ["2x² + 4x + 2", "C"], ["x³ − 4x", "C"], ["x³ + 5x² − x − 5", "G"], ["5x³ + 10x² + 5x", "C"], ["x⁴ − 81", "D"], ["x³ − 9x² + 27x − 27", "K"], ["8x³ + 12x² + 6x + 1", "K"], ["4x² − 20x + 25", "T"], ["x³ − x² − 4x + 4", "G"], ["7x² − 7", "C"]],
    ];
    let nivel = 0, ronda = [], i = 0, aciertos = 0, t0 = null, extra = 0, tick = null, bloqueo = false;
    const mm = s => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
    const seg = () => Math.floor((Date.now() - t0) / 1000) + extra;
    $("qc-ops").innerHTML = Object.entries(CASOS).map(([k, v]) => `<button class="btn sec" data-caso="${k}" disabled>${v}</button>`).join("");
    const mostrar = () => {
      $("qc-pol").textContent = ronda[i][0];
      $("qc-marc").textContent = `Nivel ${nivel + 1} · ${i + 1} de ${ronda.length} · Aciertos: ${aciertos}`;
      bloqueo = false;
    };
    const empezar = () => {
      ronda = mezclar(NIVELES[nivel]).slice(0, 8); i = 0; aciertos = 0; extra = 0; t0 = Date.now();
      clearInterval(tick); tick = setInterval(() => { $("qc-reloj").textContent = mm(seg()); }, 500);
      $("qc-ops").querySelectorAll("button").forEach(b => b.disabled = false); $("qc-ir").disabled = true; $("qc-fb").textContent = ""; mostrar();
    };
    $("qc-ir").onclick = empezar;
    $("qc-ops").addEventListener("click", e => {
      const b = e.target.closest("button[data-caso]"); if (!b || bloqueo || !ronda.length) return;
      bloqueo = true;
      const ok = b.dataset.caso === ronda[i][1];
      if (ok) { aciertos++; $("qc-fb").innerHTML = '<span class="ok">¡Bien!</span>'; }
      else { extra += 5; $("qc-fb").innerHTML = `<span class="error">No: ${ronda[i][0]} → ${CASOS[ronda[i][1]]} (+5 s)</span>`; }
      setTimeout(() => {
        i++;
        if (i < ronda.length) { mostrar(); return; }
        clearInterval(tick); const s = seg(); $("qc-reloj").textContent = mm(s);
        $("qc-ops").querySelectorAll("button").forEach(x => x.disabled = true); ronda = []; $("qc-ir").disabled = false;
        if (aciertos >= 6 && nivel < 2) { nivel++; $("qc-fb").innerHTML = `<div class="clave teal"><strong>¡Nivel superado!</strong> ${aciertos} de 8 en ${mm(s)}. Ahora el nivel ${nivel + 1}.</div>`; $("qc-ir").textContent = `▶️ Empezar nivel ${nivel + 1}`; festejar("¡Nivel superado! 🎮"); }
        else if (aciertos >= 6) { $("qc-fb").innerHTML = `<div class="clave teal"><strong>🏆 ¡Completaste los tres niveles!</strong> Último nivel: ${aciertos} de 8 en ${mm(s)}. Desafiá a tu grupo a mejorar tu tiempo.</div>`; $("qc-ir").textContent = "▶️ Jugar de nuevo el nivel 3"; festejar("¡Campeón de los casos! 🏆"); }
        else { $("qc-fb").innerHTML = `<div class="clave"><strong>${aciertos} de 8.</strong> Necesitás 6 para pasar. Repasá las páginas 1 a 3 y volvé a intentarlo.</div>`; $("qc-ir").textContent = `▶️ Reintentar nivel ${nivel + 1}`; }
      }, ok ? 500 : 1600);
    });
  }

  /* ---------- Página 4: detective de errores ---------- */
  if ($("de-lista")) {
    const FR = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
    const DE = [
      ["x² + 25 = (x + 5) · (x + 5)", false, "(x + 5) · (x + 5) = x² + 10x + 25. Una suma de cuadrados no se factoriza en los reales."],
      ["x² − 6x + 9 = (x − 3)²", true, "Bases x y 3; doble producto 6x con signo −."],
      ["4x² − 1 = (2x − 1)²", false, "(2x − 1)² = 4x² − 4x + 1. Lo correcto es (2x + 1) · (2x − 1)."],
      ["x³ − 8 = (x − 2)³", false, "(x − 2)³ = x³ − 6x² + 12x − 8: faltan los triples productos."],
      ["x⁴ − 16 = (x² + 4) · (x + 2) · (x − 2)", true, "Diferencia de cuadrados dos veces; x² + 4 no se descompone en los reales."],
      [`${FR("x + 5", "x + 10")} = ${FR("1", "2")}`, false, "Solo se simplifican factores, no términos. Con x = 10 la expresión vale " + FR("15", "20") + ", no " + FR("1", "2") + "."],
    ];
    let ok = 0, hechas = 0;
    $("de-lista").innerHTML = DE.map((d, i) => `<div class="det"><p class="resultado" style="margin:4px 0">${d[0]}</p><div class="control"><button class="btn sec" data-de="${i}" data-v="1">✔ Correcta</button><button class="btn sec" data-de="${i}" data-v="0">✘ Incorrecta</button></div><p id="de-fb${i}" aria-live="polite"></p></div>`).join("");
    $("de-lista").addEventListener("click", e => {
      const b = e.target.closest("button[data-de]"); if (!b) return;
      const i = +b.dataset.de, d = DE[i], bien = (b.dataset.v === "1") === d[1];
      b.parentElement.querySelectorAll("button").forEach(x => x.disabled = true);
      hechas++; if (bien) ok++;
      $("de-fb" + i).innerHTML = `${bien ? '<span class="ok">¡Bien visto!</span>' : '<span class="error">Revisalo.</span>'} ${d[1] ? "Es correcta." : "Es incorrecta."} ${d[2]}`;
      $("de-tot").textContent = `Resueltas: ${hechas} de ${DE.length} · Aciertos: ${ok}`;
      if (hechas === DE.length && ok === DE.length) festejar("¡Detective de primera! 🕵️");
    });
  }

  /* ---------- Lista de cotejo del estudiante ---------- */
  const lcT = document.querySelector("#lc-tabla tbody");
  if (lcT) {
    const CRIT = [
      ["Reconozco un trinomio cuadrado perfecto: identifico las bases y controlo el doble producto.", "pagina1.html", "Trinomio cuadrado perfecto"],
      ["Factorizo trinomios cuadrados perfectos eligiendo bien el signo del binomio.", "pagina1.html", "Trinomio cuadrado perfecto"],
      ["Factorizo diferencias de cuadrados, también con fracciones y potencias pares.", "pagina2.html", "Diferencia de cuadrados"],
      ["Distingo una suma de cuadrados (no se factoriza en los reales) de una diferencia.", "pagina2.html", "Diferencia de cuadrados"],
      ["Reconozco un cuatrinomio cubo perfecto con sus dos triples productos y lo factorizo.", "pagina3.html", "Cubo perfecto"],
      ["Factorizo al máximo combinando factor común, grupos y los casos especiales.", "pagina3.html", "Asistente: factorizar al máximo"],
      ["Verifico cada factorización desarrollando el producto.", "index.html", "Inicio (modelo de áreas)"],
      ["Resuelvo ecuaciones por factorización y reconozco raíces dobles y triples.", "pagina4.html", "Ecuaciones"],
      ["Simplifico expresiones racionales e indico los valores excluidos.", "pagina4.html", "Expresiones racionales"],
      ["Detecto y corrijo errores de factorización y de simplificación.", "pagina4.html", "Detective de errores"],
    ];
    const NIV = ["Lo logré", "Casi", "Todavía no"], CLAVE = "lc-patrones-perfectos";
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
