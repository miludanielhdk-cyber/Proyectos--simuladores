/* tema.js · «Rumbo a Madryn» (porcentaje y proporcionalidad inversa) · 3.er año · Escuela 718
   Usa de comun.js: festejar, FRASES, mezclar, al. Las fracciones se muestran siempre apiladas (span.fr). */

/* ---------- utilidades ---------- */
const nf = (n, dec = 2) => n.toLocaleString("es-AR", { maximumFractionDigits: dec }).replace(/\./g, " ");
const plata = n => "$" + nf(n);
const mcd = (a, b) => (b === 0 ? Math.abs(a) : mcd(b, a % b));
const frH = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
function numero(id) { const v = parseFloat(String(document.getElementById(id).value).replace(",", ".")); return Number.isFinite(v) ? v : null; }
function lista(id) {
  const t = document.getElementById(id).value.split(/[;\s]+/).filter(s => s.trim() !== "");
  const v = t.map(s => parseFloat(s.replace(",", ".")));
  return v.every(Number.isFinite) ? v : null;
}
const cerca = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
// fracción irreducible n:d como HTML (entero si d = 1)
function fraccion(n, d) {
  const g = mcd(n, d); n = n / g; d = d / g;
  return d === 1 ? String(n) : frH(n, d);
}
// cociente k : x con enteros → entero, decimal exacto o fracción apilada
function cocienteBonito(k, x) {
  if (Number.isInteger(k) && Number.isInteger(x)) {
    const g = mcd(k, x); let d = x / g;
    let dd = d; while (dd % 2 === 0) dd = dd / 2; while (dd % 5 === 0) dd = dd / 5;
    if (d === 1 || dd === 1) return nf(k / x, 6);
    return fraccion(k, x);
  }
  return nf(k / x, 3);
}
// convierte {a/b} en fracción apilada (para la autoevaluación)
const apilar = s => String(s).replace(/\{([^{}\/]+)\/([^{}]+)\}/g, (m, a, b) => frH(a, b));

/* ---------- Inicio: cuadrícula del 100 % ---------- */
function cuadricula() {
  const cont = document.getElementById("cien"); if (!cont) return;
  cont.innerHTML = Array.from({ length: 100 }, () => "<span></span>").join("");
  const cel = cont.querySelectorAll("span");
  const calc = () => {
    const p = numero("c-p"), t = numero("c-t"), res = document.getElementById("c-res"), fr = document.getElementById("c-fr");
    if (p === null || t === null || p < 0 || p > 100 || t < 0 || Math.round(p * 2) !== p * 2) {
      res.innerHTML = '<span class="error">Escribí un porcentaje entre 0 y 100 (enteros o terminados en ,5) y una cantidad positiva.</span>'; fr.innerHTML = ""; return;
    }
    cel.forEach((c, i) => { c.className = i < Math.floor(p) ? "on" : (i === Math.floor(p) && p % 1 ? "medio" : ""); });
    res.innerHTML = `${nf(p, 1)} % de ${nf(t)} = <span class="ok">${nf(p * t * 0.01)}</span>`;
    const num = Math.round(p * 10), den = 1000;
    fr.innerHTML = `${nf(p, 1)} % = ${fraccion(num, den)} = ${nf(p * 0.01, 4)}. Por eso multiplicamos ${nf(t)} · ${nf(p * 0.01, 4)}.`;
  };
  document.getElementById("c-calc").onclick = calc;
  ["c-p", "c-t"].forEach(id => document.getElementById(id).addEventListener("change", calc));
  calc();
}

/* ---------- Página 1: porcentajes ---------- */
function porcentajes() {
  const b = document.getElementById("a-calc"); if (!b) return;
  b.onclick = () => {
    const pre = numero("a-pre"), p = numero("a-p"), s = +document.getElementById("a-tipo").value, out = document.getElementById("a-res");
    if (pre === null || p === null || pre < 0 || p < 0 || (s < 0 && p > 100)) { out.innerHTML = '<li class="error">Revisá los datos: el precio y el porcentaje deben ser positivos (un descuento no puede superar el 100 %).</li>'; return; }
    const m = 1 + s * p * 0.01;
    out.innerHTML = `<li>${s > 0 ? "Aumento" : "Descuento"} del ${nf(p)} % → se paga el ${nf(100 + s * p)} %.</li>
      <li>Multiplicador: 1 ${s > 0 ? "+" : "−"} ${nf(p * 0.01, 4)} = <b>${nf(m, 4)}</b></li>
      <li>Precio final: ${plata(pre)} · ${nf(m, 4)} = <b class="ok">${plata(pre * m)}</b></li>`;
  };
  document.getElementById("s-calc").onclick = () => {
    const pre = numero("s-pre"), d1 = numero("s-d1"), d2 = numero("s-d2"), out = document.getElementById("s-res");
    if ([pre, d1, d2].some(v => v === null || v < 0) || d1 > 100 || d2 > 100) { out.innerHTML = '<p class="error">Revisá los datos: valores positivos y descuentos de 0 % a 100 %.</p>'; return; }
    const m = (1 - d1 * 0.01) * (1 - d2 * 0.01), suma = d1 + d2;
    const sumado = suma <= 100 ? `Con un único ${nf(suma)} % pagarías <b>${plata(pre * (1 - suma * 0.01))}</b>.` : "Sumar los descuentos daría más del 100 %: ¡imposible!";
    out.innerHTML = `<ol class="pasos"><li>Después del ${nf(d1)} %: ${plata(pre)} · ${nf(1 - d1 * 0.01, 4)} = ${plata(pre * (1 - d1 * 0.01))}</li>
      <li>Después del ${nf(d2)} %: ${plata(pre * (1 - d1 * 0.01))} · ${nf(1 - d2 * 0.01, 4)} = <b>${plata(pre * m)}</b></li>
      <li>Multiplicador total: ${nf(1 - d1 * 0.01, 4)} · ${nf(1 - d2 * 0.01, 4)} = ${nf(m, 4)} → descuento único del <b class="ok">${nf((1 - m) * 100)} %</b></li></ol>
      <div class="clave">${sumado} ${d1 > 0 && d2 > 0 ? "Los descuentos sucesivos <b>no se suman</b>: el segundo se aplica sobre un precio ya rebajado." : ""}</div>`;
  };
  document.getElementById("o-calc").onclick = () => {
    const pag = numero("o-pag"), p = numero("o-p"), s = +document.getElementById("o-tipo").value, out = document.getElementById("o-res");
    if (pag === null || p === null || pag < 0 || p < 0 || (s < 0 && p >= 100)) { out.innerHTML = '<li class="error">Revisá los datos (un descuento debe ser menor que 100 %).</li>'; return; }
    const m = 1 + s * p * 0.01;
    out.innerHTML = `<li>Multiplicador: ${nf(m, 4)}. Planteo: ${nf(m, 4)} · x = ${plata(pag)}</li>
      <li>Despejo: x = ${plata(pag)} : ${nf(m, 4)}</li><li>Precio original: <b class="ok">${plata(pag * (1 / m))}</b></li>
      <li>Verificación: ${plata(pag * (1 / m))} · ${nf(m, 4)} = ${plata(pag)} ✔</li>`;
  };
  // desafío
  let resp = 0;
  const nuevo = () => {
    const pre = al(2, 18) * 5000, p = mezclar([10, 15, 20, 25, 30, 40])[0], s = Math.random() < .5 ? -1 : 1;
    resp = Math.round(pre * (1 + s * p * 0.01));
    document.getElementById("d-enun").textContent = `${plata(pre)} con ${s > 0 ? "un aumento" : "un descuento"} del ${p} %`;
    document.getElementById("d-x").value = ""; document.getElementById("d-fb").textContent = "";
  };
  document.getElementById("d-nuevo").onclick = nuevo;
  document.getElementById("d-ver").onclick = () => {
    const x = numero("d-x"), fb = document.getElementById("d-fb");
    if (x === null) { fb.innerHTML = '<span class="error">Escribí un número.</span>'; return; }
    if (Math.abs(x - resp) < 0.5) { fb.innerHTML = '<span class="ok">¡Correcto! 🎉</span>'; festejar(mezclar(FRASES)[0]); }
    else fb.innerHTML = '<span class="error">Todavía no. Buscá el multiplicador y probá otra vez.</span>';
  };
  nuevo();
}

/* ---------- Página 2: rectángulo elástico ---------- */
function rectangulo() {
  const svg = document.getElementById("rect-svg"); if (!svg) return;
  const X0 = 50, Y0 = 380, AN = 440, AL = 350, XMAX = 13;
  let k = 36, x = 4, rastro = [];
  const sx = v => X0 + v * AN / XMAX, sy = v => Y0 - v * AL / (k * 1.08);
  const NS = "http://www.w3.org/2000/svg";
  function dibujar() {
    const y = k / x, paso = k <= 12 ? 2 : k <= 24 ? 4 : 6;
    let g = "";
    for (let i = 0; i <= XMAX; i++) g += `<line x1="${sx(i)}" y1="${Y0}" x2="${sx(i)}" y2="${Y0 - AL}" stroke="#E5E7EB"/><text x="${sx(i)}" y="${Y0 + 18}" font-size="12" text-anchor="middle" fill="#1E3A5F">${i}</text>`;
    for (let j = 0; j <= k * 1.05; j += paso) g += `<line x1="${X0}" y1="${sy(j)}" x2="${X0 + AN}" y2="${sy(j)}" stroke="#E5E7EB"/><text x="${X0 - 8}" y="${sy(j) + 4}" font-size="12" text-anchor="end" fill="#1E3A5F">${j}</text>`;
    let d = "";
    for (let t = k / (k * 1.05); t <= XMAX; t += 0.05) d += (d ? "L" : "M") + sx(t).toFixed(1) + " " + sy(k / t).toFixed(1);
    const pts = rastro.map(p => `<circle cx="${sx(p[0])}" cy="${sy(p[1])}" r="4" fill="#0E7C7B"/>`).join("");
    svg.innerHTML = `${g}<path d="${d}" fill="none" stroke="#0E7C7B" stroke-width="2" stroke-dasharray="5 5" opacity=".45"/>
      <rect x="${X0}" y="${sy(y)}" width="${sx(x) - X0}" height="${Y0 - sy(y)}" fill="#F59E0B" fill-opacity=".35" stroke="#C47F08" stroke-width="2"/>
      <line x1="${X0}" y1="${Y0}" x2="${X0 + AN}" y2="${Y0}" stroke="#1E3A5F" stroke-width="2.5"/><line x1="${X0}" y1="${Y0}" x2="${X0}" y2="${Y0 - AL}" stroke="#1E3A5F" stroke-width="2.5"/>
      <text x="${X0 + AN}" y="${Y0 - 8}" font-size="13" text-anchor="end" fill="#1E3A5F" font-weight="700">base</text><text x="${X0 + 6}" y="${Y0 - AL + 4}" font-size="13" fill="#1E3A5F" font-weight="700">altura</text>
      ${pts}<circle class="tirador" cx="${sx(x)}" cy="${sy(y)}" r="12" fill="#F59E0B" stroke="#1E3A5F" stroke-width="3" tabindex="0"/>`;
    document.getElementById("r-datos").innerHTML = `<span>Base: ${nf(x)} cm</span><span>Altura: ${cocienteBonito(k, x)} cm</span><span>Base · altura = ${nf(x)} · ${cocienteBonito(k, x)} = ${k} cm²</span>`;
  }
  function mover(nx) {
    x = Math.min(12, Math.max(1, Math.round(nx * 2) * 0.5));
    document.getElementById("r-x").value = x;
    if (!rastro.some(p => p[0] === x)) rastro.push([x, k / x]);
    dibujar();
  }
  let arrastrando = false;
  const aX = ev => { const r = svg.getBoundingClientRect(); return ((ev.clientX - r.left) * 520 / r.width - X0) * XMAX / AN; };
  svg.addEventListener("pointerdown", ev => { arrastrando = true; mover(aX(ev)); try { svg.setPointerCapture(ev.pointerId); } catch (e) { /* sin captura */ } });
  svg.addEventListener("pointermove", ev => { if (arrastrando) mover(aX(ev)); });
  svg.addEventListener("pointerup", () => { arrastrando = false; });
  svg.addEventListener("pointercancel", () => { arrastrando = false; });
  svg.addEventListener("keydown", ev => { if (ev.key === "ArrowRight") mover(x + 0.5); if (ev.key === "ArrowLeft") mover(x - 0.5); });
  document.getElementById("r-x").addEventListener("input", e => mover(+e.target.value));
  document.getElementById("r-k").addEventListener("change", e => { k = +e.target.value; rastro = []; mover(x); });
  document.getElementById("r-borrar").onclick = () => { rastro = []; dibujar(); };
  mover(4);
}

/* ---------- Página 2: viaje y generador ---------- */
function viaje() {
  const r = document.getElementById("v-vel"); if (!r) return;
  const hm = h => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return mm === 60 ? `${hh + 1} h` : `${hh} h${mm ? " " + mm + " min" : ""}`; };
  const act = () => {
    const v = +r.value, t = 450 / v;
    document.getElementById("v-txt").textContent = `${v} km/h`;
    document.getElementById("v-res").innerHTML = `Tiempo = 450 : ${v} ${Number.isInteger(t * 100) ? "=" : "≈"} ${nf(t)} h → <span class="ok">${hm(t)}</span> · Comprobación: ${v} · ${nf(t)} ${Number.isInteger(t * 100) ? "=" : "≈"} 450 km`;
  };
  r.addEventListener("input", act); act();
  document.getElementById("v-go").onclick = () => {
    const bus = document.getElementById("v-bus"), ruta = bus.parentElement, t = 450 / +r.value;
    bus.style.transition = "none"; bus.style.left = "0px"; void bus.offsetWidth;
    bus.style.transition = `left ${(t * 0.5).toFixed(2)}s linear`; bus.style.left = (ruta.clientWidth - 50) + "px";
  };
  document.getElementById("g-calc").onclick = () => {
    const k = numero("g-k"), xs = lista("g-x"), out = document.getElementById("g-res");
    if (k === null || k <= 0 || !xs || !xs.length || xs.some(v => v <= 0) || xs.length > 10) { out.innerHTML = '<p class="error">Escribí k positivo y hasta 10 valores de x positivos separados por punto y coma.</p>'; return; }
    out.innerHTML = `<table class="tabla-gen"><tr><th>x</th>${xs.map(v => `<td>${nf(v, 3)}</td>`).join("")}</tr>
      <tr><th>y = k : x</th>${xs.map(v => `<td>${cocienteBonito(k, v)}</td>`).join("")}</tr>
      <tr><th>x · y</th>${xs.map(() => `<td class="ok">${nf(k, 3)}</td>`).join("")}</tr></table>
      <p>Si x se duplica, y se reduce a la mitad. Fórmula: y = ${frH(nf(k, 3), "x")}</p>`;
  };
}

/* ---------- Página 3: clasificador ---------- */
function clasificador() {
  const b = document.getElementById("t-calc"); if (!b) return;
  b.onclick = () => {
    const xs = lista("t-x"), ys = lista("t-y"), out = document.getElementById("t-res");
    if (!xs || !ys || xs.length !== ys.length || xs.length < 2 || xs.length > 10 || xs.some(v => v === 0)) {
      out.innerHTML = '<p class="error">Escribí la misma cantidad de valores en x y en y (entre 2 y 10), separados por punto y coma, sin x = 0.</p>'; return;
    }
    const coc = xs.map((x, i) => ys[i] / x), pro = xs.map((x, i) => ys[i] * x);
    const dir = coc.every(c => cerca(c, coc[0])), inv = pro.every(p => cerca(p, pro[0]));
    const veredicto = dir ? `<span class="ok">Directa</span>: el cociente y : x vale siempre ${nf(coc[0], 4)} (constante de proporcionalidad directa).`
      : inv ? `<span class="ok">Inversa</span>: el producto x · y vale siempre ${nf(pro[0], 4)} (constante de proporcionalidad inversa).`
      : `<span class="error">Ninguna</span>: ni el cociente ni el producto se mantienen constantes.`;
    out.innerHTML = `<table class="tabla-gen" style="border-collapse:collapse"><tr><th>x</th>${xs.map(v => `<td style="border:2px solid var(--borde);padding:6px">${nf(v, 4)}</td>`).join("")}</tr>
      <tr><th>y</th>${ys.map(v => `<td style="border:2px solid var(--borde);padding:6px">${nf(v, 4)}</td>`).join("")}</tr>
      <tr><th>y : x</th>${coc.map(v => `<td style="border:2px solid var(--borde);padding:6px">${nf(v, 4)}</td>`).join("")}</tr>
      <tr><th>x · y</th>${pro.map(v => `<td style="border:2px solid var(--borde);padding:6px">${nf(v, 4)}</td>`).join("")}</tr></table><p class="resultado">${veredicto}</p>`;
    if (dir || inv) festejar("¡Clasificada! 🔬");
  };
}

/* ---------- Página 3: detective de errores ---------- */
const CASOS = [
  { n: 1, enun: "Calcular el precio de $40 000 con 15 % de descuento.", pasos: ["15 % = 0,15", "Multiplicador del descuento: 1 − 0,15 = 0,85", "Precio final: 40 000 · 0,85 = $3 400"], mal: 2, exp: "La cuenta está mal: 40 000 · 0,85 = $34 000." },
  { n: 1, enun: "¿Qué porcentaje de 80 es 20?", pasos: ["Planteo: 20 : 80", "20 : 80 = 4", "Entonces 20 es el 4 % de 80"], mal: 1, exp: "20 : 80 = 0,25 (no 4). Multiplicando por 100: 20 es el 25 % de 80." },
  { n: 1, enun: "Aumentar un 8 % un precio de $12 500.", pasos: ["Multiplicador: 1 + 0,8 = 1,8", "Precio final: 12 500 · 1,8 = $22 500"], mal: 0, exp: "8 % = 0,08, no 0,8. El multiplicador es 1,08 y el precio final, $13 500." },
  { n: 2, enun: "Descuentos sucesivos del 20 % y del 10 % sobre $50 000.", pasos: ["Primer descuento: 50 000 · 0,8 = 40 000", "Segundo descuento: 40 000 · 0,9 = 36 000", "Descuento total: 20 % + 10 % = 30 %"], mal: 2, exp: "Los descuentos sucesivos no se suman: 0,8 · 0,9 = 0,72, el descuento total es del 28 %." },
  { n: 2, enun: "Pagué $42 000 con un 30 % de descuento. ¿Cuál era el precio original?", pasos: ["Se pagó el 70 %: multiplicador 0,7", "Precio original: 42 000 · 1,3 = $54 600"], mal: 1, exp: "Hay que deshacer el multiplicador dividiendo: 42 000 : 0,7 = $60 000." },
  { n: 2, enun: "La entrada pasó de $16 000 a $20 000. ¿Qué porcentaje aumentó?", pasos: ["Aumentó 20 000 − 16 000 = 4 000", "Comparo con el precio nuevo: 4 000 : 20 000 = 0,2", "Aumentó el 20 %"], mal: 1, exp: "El aumento se compara con el precio anterior: 4 000 : 16 000 = 0,25. Aumentó el 25 %." },
  { n: 3, enun: "4 obreros tardan 6 días. ¿Cuánto tardan 8 obreros?", pasos: ["Es proporcionalidad directa", "4 obreros → 6 días; 8 obreros → x", "x = 6 · 8 : 4 = 12 días"], mal: 0, exp: "Es inversa: más obreros tardan menos. 4 · 6 = 24; 24 : 8 = 3 días." },
  { n: 3, enun: "¿La tabla x: 2; 3; 6 · y: 12; 8; 4 es de proporcionalidad inversa?", pasos: ["2 · 12 = 24", "3 · 8 = 24", "6 · 4 = 26", "El producto no es constante: no es inversa"], mal: 2, exp: "6 · 4 = 24. El producto siempre es 24: sí es inversa, con k = 24." },
  { n: 3, enun: "En y = 36 : x, ¿cuánto vale y si x = 9?", pasos: ["Reemplazo: y = 36 : 9", "y = 3", "Verifico: x · y = 36"], mal: 1, exp: "36 : 9 = 4. Verificación: 9 · 4 = 36 ✔." },
];
function detective() {
  const caja = document.getElementById("det-caso"); if (!caja) return;
  let orden = [], i = 0, puntos = 0, intentos = 0, resuelto = false;
  const armar = () => { orden = [1, 2, 3].flatMap(n => mezclar(CASOS.filter(c => c.n === n))); i = 0; puntos = 0; mostrar(); };
  function mostrar() {
    const fb = document.getElementById("det-fb"), sig = document.getElementById("det-sig");
    document.getElementById("det-puntos").textContent = `Puntos: ${puntos} de ${CASOS.length * 2}`;
    if (i >= orden.length) {
      document.getElementById("det-nivel").textContent = "¡Fin!";
      caja.innerHTML = `<p class="resultado">🕵️ Caso cerrado: obtuviste ${puntos} de ${CASOS.length * 2} puntos.</p><p>${puntos >= 14 ? "¡Sos un detective de primera!" : "Volvé a jugar: los casos cambian de orden."}</p>`;
      fb.innerHTML = ""; sig.disabled = true; if (puntos >= 14) festejar("¡Detective de primera! 🕵️"); return;
    }
    const c = orden[i]; intentos = 0; resuelto = false; sig.disabled = true; fb.innerHTML = "";
    document.getElementById("det-nivel").textContent = `Nivel ${c.n} · Caso ${i + 1} de ${orden.length}`;
    caja.innerHTML = `<p><b>${c.enun}</b></p>${c.pasos.map((p, k) => `<button class="paso-btn" data-k="${k}">Paso ${k + 1}: ${p}</button>`).join("")}`;
    caja.querySelectorAll(".paso-btn").forEach(btn => btn.onclick = () => {
      if (resuelto) return;
      const k = +btn.dataset.k; intentos++;
      if (k === c.mal) {
        resuelto = true; btn.classList.add("bien"); const g = intentos === 1 ? 2 : intentos === 2 ? 1 : 0; puntos += g;
        fb.innerHTML = `<div class="clave teal"><strong>¡Lo encontraste! (+${g})</strong> ${c.exp}</div>`; sig.disabled = false;
        document.getElementById("det-puntos").textContent = `Puntos: ${puntos} de ${CASOS.length * 2}`;
        if (g === 2) festejar(mezclar(FRASES)[0]);
      } else {
        btn.classList.add("mal");
        fb.innerHTML = `<p class="error">Ese paso está bien. Revisá los otros con la calculadora en la mano.</p>`;
      }
    });
  }
  document.getElementById("det-sig").onclick = () => { i++; mostrar(); };
  document.getElementById("det-reiniciar").onclick = armar;
  armar();
}

/* ---------- arranque ---------- */
function iniciarTema() {
  if (window.QUIZ) window.QUIZ = QUIZ.map(p => ({ q: apilar(p.q), ops: p.ops.map(apilar), pista: apilar(p.pista) }));
  cuadricula(); porcentajes(); rectangulo(); viaje(); clasificador(); detective();
}
