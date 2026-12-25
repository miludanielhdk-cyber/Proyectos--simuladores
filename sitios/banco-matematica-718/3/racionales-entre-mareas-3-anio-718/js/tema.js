/* tema.js · Racionales entre mareas (3° año · 718). Usa fmt, al, mezclar, festejar y FRASES de comun.js. */

/* ---------- utilidades de fracciones ---------- */
const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
function frac(n, d) { if (d < 0) { n = -n; d = -d; } const g = mcd(n, d); return { n: n / g, d: d / g }; }
const val = f => f.n / f.d;
const suma = (a, b) => frac(a.n * b.d + b.n * a.d, a.d * b.d);
const fracHTML = f => f.d === 1 ? `${f.n < 0 ? "−" : ""}${Math.abs(f.n)}` : `${f.n < 0 ? "−" : ""}<span class="fr"><span>${Math.abs(f.n)}</span><span>${f.d}</span></span>`;
const coma = s => String(s).replace(".", ",").replace("-", "−");
const per = s => `<span class="per">${s}</span>`;

// expresión decimal de n/d: {entera, ante, periodo, restos, cifras}
function expresion(n, d) {
  const neg = n * d < 0; n = Math.abs(n); d = Math.abs(d);
  const entera = Math.floor(n / d); let r = n % d;
  const cifras = [], restos = [], visto = new Map();
  while (r !== 0 && !visto.has(r) && cifras.length < 400) {
    visto.set(r, cifras.length); restos.push(r); r *= 10; cifras.push(Math.floor(r / d)); r = r % d;
  }
  let ante = cifras.join(""), periodo = "", inicio = -1;
  if (r !== 0 && visto.has(r)) { inicio = visto.get(r); ante = cifras.slice(0, inicio).join(""); periodo = cifras.slice(inicio).join(""); }
  return { neg, entera, ante, periodo, restos, cifras, inicio, final: r };
}
function decHTML(n, d) {
  const e = expresion(n, d);
  let s = (e.neg ? "−" : "") + fmt(e.entera);
  if (e.ante || e.periodo) s += "," + e.ante + (e.periodo ? per(e.periodo) : "");
  return s;
}
function tipoDe(e) { return !e.periodo ? "finita" : (e.ante ? "periódica mixta" : "periódica pura"); }
function factoriza(n) {
  const f = []; let k = 2;
  while (n > 1) { let c = 0; while (n % k === 0) { n /= k; c++; } if (c) f.push(c > 1 ? `${k}<sup>${c}</sup>` : `${k}`); k++; }
  return f.join(" · ") || "1";
}
function soloDosCinco(d) { while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; }
function leerEntero(id) { const v = parseInt(document.getElementById(id).value, 10); return Number.isFinite(v) ? v : null; }
// lee "3/4", "-3/4", "0,75", "2" → fracción
function leerRacional(txt) {
  txt = String(txt).trim().replace(/−/g, "-").replace(/\s/g, "");
  let m = txt.match(/^(-?\d+)\/(\d+)$/);
  if (m) { const d = +m[2]; return d === 0 ? null : frac(+m[1], d); }
  m = txt.match(/^(-?)(\d+)(?:[.,](\d+))?$/);
  if (m) { const dec = m[3] || ""; const f = frac(+(m[2] + dec), 10 ** dec.length); return m[1] ? frac(-f.n, f.d) : f; }
  return null;
}
const $ = id => document.getElementById(id);

/* ---------- INICIO: conversor y desafío finita/periódica ---------- */
function iniciarConversor() {
  if (!$("cv-calc")) return;
  const calc = () => {
    const n = leerEntero("cv-n"), d = leerEntero("cv-d"), out = $("cv-res");
    if (n === null || d === null || d <= 0 || n < 0 || n > 9999 || d > 999) { out.innerHTML = `<p class="error">Escribí un numerador entre 0 y 9999 y un denominador entre 1 y 999.</p>`; return; }
    const f = frac(n, d), e = expresion(f.n, f.d), t = tipoDe(e);
    const simpl = (f.d !== d) ? `<li>Simplificamos: ${fracHTML({ n, d })} = ${fracHTML(f)} (fracción irreducible).</li>` : `<li>${fracHTML(f)} ya es irreducible.</li>`;
    out.innerHTML = `<p class="resultado">${fracHTML({ n, d })} = ${decHTML(f.n, f.d)}</p><ol class="pasos">${simpl}
      <li>Denominador factorizado: ${f.d} = ${factoriza(f.d)}.</li>
      <li>${soloDosCinco(f.d) ? "Solo tiene los factores 2 y/o 5: la expresión decimal es <b>finita</b>." : "Tiene un factor primo distinto de 2 y de 5: la expresión decimal es <b>periódica</b>."}</li>
      <li>Tipo: <b>${t}</b>${e.periodo ? ` · período: ${per(e.periodo)} (${e.periodo.length} ${e.periodo.length === 1 ? "cifra" : "cifras"})${e.ante ? ` · anteperíodo: ${e.ante}` : ""}` : ""}.</li></ol>`;
  };
  $("cv-calc").onclick = calc; calc();
  // desafío contrarreloj
  let puntos = 0, racha = 0, actual = null, tiempo = 0, reloj = null;
  const nueva = () => {
    let n, d; do { d = mezclar([3, 4, 5, 6, 7, 8, 9, 11, 12, 15, 16, 20, 24, 25, 30, 40, 50, 60, 75, 80])[0]; n = al(1, d * 2); } while (mcd(n, d) !== 1 && Math.random() < .7);
    actual = { n, d }; $("fp-frac").innerHTML = fracHTML({ n, d }); $("fp-fb").textContent = "";
  };
  const responder = finita => {
    if (!actual || tiempo <= 0) return;
    const f = frac(actual.n, actual.d), ok = soloDosCinco(f.d) === finita;
    const simp = f.d !== actual.d ? ` (primero simplificá: ${f.n}/${f.d})` : "";
    if (ok) { puntos++; racha++; $("fp-fb").innerHTML = `<span class="ok">✔ ¡Bien!</span> ${f.d} = ${factoriza(f.d)}${simp}.`; }
    else { racha = 0; $("fp-fb").innerHTML = `<span class="error">✘ No.</span> ${f.d} = ${factoriza(f.d)}${simp}: es ${soloDosCinco(f.d) ? "finita" : "periódica"}.`; }
    $("fp-pts").textContent = `Puntos: ${puntos} · Racha: ${racha}`;
    setTimeout(nueva, 900);
  };
  $("fp-fin").onclick = () => responder(true); $("fp-per").onclick = () => responder(false);
  $("fp-start").onclick = () => {
    puntos = 0; racha = 0; tiempo = 60; $("fp-pts").textContent = "Puntos: 0 · Racha: 0"; nueva(); clearInterval(reloj);
    $("fp-t").textContent = "⏱️ 60 s";
    reloj = setInterval(() => {
      tiempo--; $("fp-t").textContent = `⏱️ ${tiempo} s`;
      if (tiempo <= 0) { clearInterval(reloj); $("fp-frac").textContent = "¡Tiempo!"; $("fp-fb").innerHTML = `Lograste <b>${puntos}</b> respuestas correctas.`; if (puntos >= 10) festejar(FRASES[al(0, 4)]); }
    }, 1000);
  };
}

/* ---------- PÁGINA 1: reloj de restos ---------- */
function iniciarReloj() {
  if (!$("rr-iniciar")) return;
  let est = null, paso = 0, anim = null;
  const svg = $("rr-svg"), NS = "http://www.w3.org/2000/svg";
  const pos = (r, d) => { const ang = -Math.PI / 2 + (r - 1) * 2 * Math.PI / (d - 1); return [160 + 120 * Math.cos(ang), 160 + 120 * Math.sin(ang)]; };
  function dibujarBase(d) {
    svg.innerHTML = `<defs><marker id="rr-fl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#F59E0B"/></marker></defs>
      <circle cx="160" cy="160" r="120" fill="none" stroke="#1E3A5F" stroke-width="3"/>
      <text x="160" y="155" text-anchor="middle" font-weight="800" fill="#0E7C7B" font-size="14">restos</text>
      <text x="160" y="173" text-anchor="middle" font-weight="800" fill="#0E7C7B" font-size="14">de dividir por ${d}</text><g id="rr-flechas"></g>`;
    const rad = d > 16 ? 10 : 15, fs = d > 16 ? 10 : 14;
    for (let r = 1; r < d; r++) {
      const [x, y] = pos(r, d), g = document.createElementNS(NS, "g");
      g.innerHTML = `<circle id="rr-c${r}" cx="${x}" cy="${y}" r="${rad}" fill="#fff" stroke="#F59E0B" stroke-width="3"/><text x="${x}" y="${y + fs / 3}" text-anchor="middle" font-weight="800" font-size="${fs}" fill="#1E3A5F">${r}</text>`;
      svg.appendChild(g);
    }
  }
  function flecha(a, b, d) {
    const [x1, y1] = pos(a, d), [x2, y2] = pos(b, d), k = d > 16 ? 12 : 17, L = Math.hypot(x2 - x1, y2 - y1) || 1;
    const l = document.createElementNS(NS, "line");
    l.setAttribute("x1", x1 + (x2 - x1) * k / L); l.setAttribute("y1", y1 + (y2 - y1) * k / L);
    l.setAttribute("x2", x2 - (x2 - x1) * k / L); l.setAttribute("y2", y2 - (y2 - y1) * k / L);
    l.setAttribute("stroke", "#F59E0B"); l.setAttribute("stroke-width", "2.5"); l.setAttribute("marker-end", "url(#rr-fl)");
    $("rr-flechas").appendChild(l);
  }
  function iniciar() {
    clearInterval(anim);
    const a = leerEntero("rr-a"), d = leerEntero("rr-d");
    if (a === null || d === null || a < 1 || d < 2 || d > 30 || a > 999) { $("rr-msg").innerHTML = `<span class="error">Usá un dividendo entre 1 y 999 y un divisor entre 2 y 30.</span>`; return false; }
    est = { a, d, ent: Math.floor(a / d), r: a % d, cifras: [], vistos: new Map(), fin: false }; paso = 0;
    dibujarBase(d);
    $("rr-tabla").innerHTML = `<tr><th>Paso</th><th>Resto × 10</th><th>Cifra del cociente</th><th>Nuevo resto</th></tr>`;
    $("rr-cociente").innerHTML = `${a} : ${d} = ${est.ent},`;
    if (est.r === 0) { est.fin = true; $("rr-cociente").innerHTML = `${a} : ${d} = ${est.ent}`; $("rr-msg").innerHTML = "La división es exacta: el cociente es un número entero."; return true; }
    est.vistos.set(est.r, 0); $(`rr-c${est.r}`).setAttribute("fill", "#FFE2A8");
    $("rr-msg").innerHTML = `Primer resto: <b>${est.r}</b>. Tocá \"Siguiente paso\" o \"Animar\".`;
    return true;
  }
  function siguiente() {
    if (!est || est.fin) return false;
    const { d } = est, r0 = est.r, x = r0 * 10, c = Math.floor(x / d), r = x % d;
    est.cifras.push(c); paso++;
    $("rr-tabla").insertAdjacentHTML("beforeend", `<tr><td>${paso}</td><td>${r0} × 10 = ${x}</td><td><b>${c}</b></td><td>${r}</td></tr>`);
    if (r === 0) {
      est.fin = true; $("rr-cociente").innerHTML = `${est.a} : ${d} = ${est.ent},${est.cifras.join("")}`;
      $("rr-msg").innerHTML = `<span class="ok">Apareció el resto 0: la división termina.</span> La expresión decimal es <b>finita</b>.`; return false;
    }
    flecha(r0, r, d);
    if (est.vistos.has(r)) {
      est.fin = true; const i = est.vistos.get(r), ante = est.cifras.slice(0, i).join(""), pe = est.cifras.slice(i).join("");
      $("rr-cociente").innerHTML = `${est.a} : ${d} = ${est.ent},${ante}${per(pe)}`;
      $(`rr-c${r}`).setAttribute("fill", "#0E7C7B");
      $("rr-msg").innerHTML = `<span class="ok">¡El resto ${r} ya había aparecido!</span> Desde acá la división se repite igual: la expresión es <b>periódica ${ante ? "mixta" : "pura"}</b>, con un período de <b>${pe.length}</b> ${pe.length === 1 ? "cifra" : "cifras"} (como máximo podía tener ${d - 1}).`;
      if (pe.length === d - 1) festejar("¡Período máximo! 🔁");
      return false;
    }
    est.vistos.set(r, est.cifras.length); est.r = r; $(`rr-c${r}`).setAttribute("fill", "#FFE2A8");
    $("rr-cociente").innerHTML = `${est.a} : ${d} = ${est.ent},${est.cifras.join("")}…`;
    $("rr-msg").textContent = `Nuevo resto: ${r}.`;
    return true;
  }
  $("rr-iniciar").onclick = iniciar;
  $("rr-sig").onclick = () => { if (!est) iniciar(); siguiente(); };
  $("rr-animar").onclick = () => {
    if (!iniciar()) return;
    const lento = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 650;
    if (!lento) { while (siguiente()); return; }
    anim = setInterval(() => { if (!siguiente()) clearInterval(anim); }, lento);
  };
  iniciar();
}

/* ---------- PÁGINA 2: decimal → fracción y detective de errores ---------- */
function iniciarPasaje() {
  if (!$("df-calc")) return;
  const calc = () => {
    const E = $("df-e").value.trim(), A = $("df-a").value.trim(), P = $("df-p").value.trim(), out = $("df-res");
    if (!/^\d{1,4}$/.test(E) || !/^\d{0,4}$/.test(A) || !/^\d{0,4}$/.test(P) || (!A && !P)) {
      out.innerHTML = `<p class="error">Escribí la parte entera (hasta 4 cifras) y al menos el anteperíodo o el período (hasta 4 cifras cada uno; solo dígitos).</p>`; return;
    }
    const num = E + A + P, sinPer = E + A, pasos = [];
    const escrito = `${+E},${A}${P ? per(P) : ""}`;
    let n, d;
    if (!P) { n = +num; d = 10 ** A.length; pasos.push(`Es finita: se lee \"${+A} ${["", "décimos", "centésimos", "milésimos", "diezmilésimos"][A.length]}\" y se escribe ${fracHTML({ n, d })}.`); }
    else {
      n = +num - +sinPer; d = +("9".repeat(P.length) + "0".repeat(A.length));
      pasos.push(`Período de ${P.length} ${P.length === 1 ? "cifra" : "cifras"} → ${P.length} ${P.length === 1 ? "nueve" : "nueves"} en el denominador${A ? `; anteperíodo de ${A.length} ${A.length === 1 ? "cifra" : "cifras"} → ${A.length} ${A.length === 1 ? "cero" : "ceros"}` : ""}.`);
      pasos.push(`Numerador: el número sin coma menos la parte que no se repite: ${+num} − ${+sinPer} = ${n}.`);
      pasos.push(`Queda ${fracHTML({ n, d })}.`);
      const m10 = 10 ** (A.length + P.length), m2 = 10 ** A.length;
      pasos.push(`¿Por qué? Si x = ${escrito}, entonces ${fmt(m10)} · x − ${fmt(m2)} · x = ${+num} − ${+sinPer}, porque las colas periódicas se cancelan: ${fmt(m10 - m2)} · x = ${n}.`);
    }
    const f = frac(n, d);
    if (f.d !== d) pasos.push(`Simplificamos (dividimos por ${d / f.d}): ${fracHTML(f)}.`);
    pasos.push(`Verificación: ${fracHTML(f)} = ${decHTML(f.n, f.d)} ✔`);
    out.innerHTML = `<p class="resultado">${escrito} = ${fracHTML(f)}</p><ol class="pasos">${pasos.map(p => `<li>${p}</li>`).join("")}</ol>`;
  };
  $("df-calc").onclick = calc; calc();

  // Detective de errores
  const CASOS = [
    { t: `0,${per("6")}`, pasos: [`Es periódica pura con 1 cifra de período.`, `Entonces 0,${per("6")} = ${fracHTML({ n: 6, d: 10 })}.`, `Simplificando: ${fracHTML({ n: 3, d: 5 })}.`], mal: 1, porque: `Un período de una cifra va sobre <b>9</b>, no sobre 10: 0,${per("6")} = ${fracHTML({ n: 6, d: 9 })} = ${fracHTML({ n: 2, d: 3 })}.` },
    { t: `0,3${per("5")}`, pasos: [`Es periódica mixta: anteperíodo 3, período 5.`, `Denominador: un 9 y un 0 → 90.`, `Numerador: 35 → ${fracHTML({ n: 35, d: 90 })} = ${fracHTML({ n: 7, d: 18 })}.`], mal: 2, porque: `Faltó restar la parte que no se repite: 35 − 3 = 32 → ${fracHTML({ n: 32, d: 90 })} = ${fracHTML({ n: 16, d: 45 })}.` },
    { t: `2,${per("7")}`, pasos: [`Parte entera 2 y período 7.`, `0,${per("7")} = ${fracHTML({ n: 7, d: 9 })}.`, `Entonces 2,${per("7")} = ${fracHTML({ n: 27, d: 9 })} = 3.`], mal: 2, porque: `Hay que sumar la parte entera: 2 + ${fracHTML({ n: 7, d: 9 })} = ${fracHTML({ n: 25, d: 9 })} (o <span class="fr"><span>27 − 2</span><span>9</span></span>).` },
    { t: "0,125", pasos: [`Es finita: 125 milésimos.`, `0,125 = ${fracHTML({ n: 125, d: 1000 })}.`, `Simplificando: ${fracHTML({ n: 1, d: 6 })}.`], mal: 2, porque: `La simplificación está mal: ${fracHTML({ n: 125, d: 1000 })} = ${fracHTML({ n: 1, d: 8 })} (dividimos por 125).` },
    { t: `0,1${per("2")}`, pasos: [`Es periódica mixta: anteperíodo 1, período 2.`, `Numerador: 12 − 1 = 11.`, `Denominador: 99 → ${fracHTML({ n: 11, d: 99 })} = ${fracHTML({ n: 1, d: 9 })}.`], mal: 2, porque: `Con 1 cifra de período y 1 de anteperíodo el denominador es <b>90</b>: ${fracHTML({ n: 11, d: 90 })}.` },
    { t: fracHTML({ n: 7, d: 14 }), pasos: [`El denominador 14 = 2 · 7.`, `Como tiene el factor 7, la expresión decimal es periódica.`, `Por eso ${fracHTML({ n: 7, d: 14 })} no se puede escribir como decimal finito.`], mal: 1, porque: `Antes hay que simplificar: ${fracHTML({ n: 7, d: 14 })} = ${fracHTML({ n: 1, d: 2 })} = 0,5, que es <b>finita</b>.` },
  ];
  let orden = [], i = 0, aciertos = 0;
  const mostrar = () => {
    const c = CASOS[orden[i]];
    $("de-num").textContent = `Caso ${i + 1} de ${CASOS.length}`;
    $("de-caso").innerHTML = `<p class="resultado">Pasar a fracción: ${c.t}</p>` + c.pasos.map((p, k) => `<button class="opcion paso-btn" data-k="${k}" style="width:100%;text-align:left;background:#fff">Paso ${k + 1}: ${p}</button>`).join("");
    $("de-fb").innerHTML = ""; $("de-sig").style.display = "none";
    document.querySelectorAll(".paso-btn").forEach(b => b.onclick = () => {
      if ($("de-caso").dataset.hecho === "1") return; $("de-caso").dataset.hecho = "1";
      const k = +b.dataset.k, ok = k === c.mal;
      document.querySelectorAll(".paso-btn")[c.mal].classList.add(ok ? "bien" : "mal");
      if (ok) { aciertos++; b.classList.add("bien"); }
      $("de-fb").innerHTML = `${ok ? '<span class="ok">✔ ¡Lo encontraste!</span>' : `<span class="error">✘ El error estaba en el paso ${c.mal + 1}.</span>`} ${c.porque}`;
      $("de-pts").textContent = `Casos resueltos: ${aciertos} de ${i + 1}`;
      $("de-sig").style.display = "inline-block";
      $("de-sig").textContent = i + 1 < CASOS.length ? "Siguiente caso ➜" : "Ver resultado final";
    });
    $("de-caso").dataset.hecho = "0";
  };
  const empezar = () => { orden = mezclar(CASOS.map((_, k) => k)); i = 0; aciertos = 0; $("de-pts").textContent = "Casos resueltos: 0"; mostrar(); };
  $("de-sig").onclick = () => {
    if (i + 1 < CASOS.length) { i++; mostrar(); return; }
    $("de-caso").innerHTML = `<div class="clave teal"><strong>Fin de la investigación 🕵️</strong> Encontraste ${aciertos} de ${CASOS.length} errores. ${aciertos === CASOS.length ? "¡Detective de primera!" : "Volvé a jugar: los casos cambian de orden."}</div>`;
    $("de-fb").innerHTML = ""; $("de-sig").style.display = "none"; if (aciertos >= 5) festejar("¡Detective de primera! 🕵️");
  };
  $("de-reini").onclick = empezar; empezar();
}

/* ---------- PÁGINA 3: ubicar en la recta y zoom (densidad) ---------- */
function iniciarRecta() {
  if (!$("ub-svg")) return;
  const svg = $("ub-svg"), X0 = 40, X1 = 680, MIN = -2, MAX = 2, px = v => X0 + (v - MIN) * (X1 - X0) / (MAX - MIN);
  let objetivo = null, intentos = 0, total = 0;
  const base = () => {
    let s = `<line x1="20" y1="70" x2="700" y2="70" stroke="#1E3A5F" stroke-width="3"/>`;
    for (let k = MIN; k <= MAX; k++) s += `<line x1="${px(k)}" y1="58" x2="${px(k)}" y2="82" stroke="#1E3A5F" stroke-width="3"/><text x="${px(k)}" y="106" text-anchor="middle" font-weight="800" fill="#1E3A5F" font-size="18">${k < 0 ? "−" + (-k) : k}</text>`;
    svg.innerHTML = s + `<g id="ub-marcas"></g>`;
  };
  const nuevo = () => {
    const d = mezclar([2, 3, 4, 5, 6, 8, 10])[0]; let n; do { n = al(-2 * d + 1, 2 * d - 1); } while (n === 0 || mcd(n, d) !== 1);
    const f = frac(n, d), usarDec = soloDosCinco(f.d) && Math.random() < .5;
    objetivo = f; base();
    $("ub-obj").innerHTML = usarDec ? decHTML(f.n, f.d) : fracHTML(f); $("ub-fb").textContent = "Tocá la recta donde creés que está el número.";
  };
  svg.addEventListener("click", ev => {
    if (!objetivo) return;
    const r = svg.getBoundingClientRect(), x = (ev.clientX - r.left) * 720 / r.width, v = MIN + (x - X0) * (MAX - MIN) / (X1 - X0);
    const err = Math.abs(v - val(objetivo)); total++;
    $("ub-marcas").innerHTML = `<circle cx="${x}" cy="70" r="8" fill="#EF6F6C" opacity=".85"/><circle cx="${px(val(objetivo))}" cy="70" r="9" fill="#F59E0B" stroke="#1E3A5F" stroke-width="3"/>`;
    const ok = err < 0.08; if (ok) intentos++;
    $("ub-fb").innerHTML = (ok ? `<span class="ok">✔ ¡Muy cerca!</span>` : `<span class="error">Te alejaste un poco.</span>`) + ` El punto naranja es ${fracHTML(objetivo)} = ${decHTML(objetivo.n, objetivo.d)}. Tu marca quedó a ${coma(err.toFixed(2))} de distancia.`;
    $("ub-pts").textContent = `Aciertos: ${intentos} de ${total}`; objetivo = null;
    if (ok && intentos % 5 === 0) festejar(FRASES[al(0, 4)]);
  });
  $("ub-nuevo").onclick = nuevo; nuevo();

  // zoom
  let a = null, b = null, zooms = 0;
  const dibZoom = m => {
    const s = $("zm-svg"), L = 60, R = 660;
    s.innerHTML = `<line x1="30" y1="60" x2="690" y2="60" stroke="#0E7C7B" stroke-width="3"/>
      <line x1="${L}" y1="46" x2="${L}" y2="74" stroke="#1E3A5F" stroke-width="3"/><line x1="${R}" y1="46" x2="${R}" y2="74" stroke="#1E3A5F" stroke-width="3"/>
      <text x="${L}" y="100" text-anchor="middle" font-weight="800" fill="#1E3A5F" font-size="16">${fmtR(a)}</text>
      <text x="${R}" y="100" text-anchor="middle" font-weight="800" fill="#1E3A5F" font-size="16">${fmtR(b)}</text>` +
      (m ? `<circle cx="360" cy="60" r="9" fill="#F59E0B" stroke="#1E3A5F" stroke-width="3"/><text x="360" y="34" text-anchor="middle" font-weight="800" fill="#B45309" font-size="16">${fmtR(m)}</text>` : "");
  };
  const fmtR = f => f.d === 1 ? coma(f.n) : (soloDosCinco(f.d) ? coma(+val(f).toFixed(12)) : `${f.n}/${f.d}`);
  const empezar = () => {
    const A = leerRacional($("zm-a").value), B = leerRacional($("zm-b").value);
    if (!A || !B || val(A) === val(B)) { $("zm-res").innerHTML = `<span class="error">Escribí dos números distintos (por ejemplo 1,2 y 1,25, o 1/5 y 1/4).</span>`; return false; }
    [a, b] = val(A) < val(B) ? [A, B] : [B, A]; zooms = 0; dibZoom(null);
    $("zm-res").innerHTML = "Tocá \"Buscar uno en el medio\".";
    return true;
  };
  $("zm-ok").onclick = empezar;
  $("zm-medio").onclick = () => {
    if (!a && !empezar()) return;
    const m = frac(suma(a, b).n, suma(a, b).d * 2); dibZoom(m);
    $("zm-res").innerHTML = `Entre ${fmtR(a)} y ${fmtR(b)} está su promedio: <b>${fmtR(m)}</b>${!soloDosCinco(m.d) ? ` = ${decHTML(m.n, m.d)}` : ""}. Zoom número ${zooms + 1}: la recta se acerca al tramo entre ${fmtR(a)} y ${fmtR(m)}.`;
    b = m; zooms++;
    if (zooms === 10) { festejar("¡10 zooms y siempre hay otro!"); $("zm-res").innerHTML += `<div class="clave teal"><strong>¡Diez zooms!</strong> Y todavía hay infinitos racionales entre ${fmtR(a)} y ${fmtR(b)}. Eso es la <b>densidad</b>.</div>`; }
  };
  empezar();
}

/* ---------- PÁGINA 4: truncamiento, redondeo y error; repartir la cuenta ---------- */
function iniciarAprox() {
  if (!$("ap-calc")) return;
  const NOM = ["unidades", "décimos", "centésimos", "milésimos"];
  const calc = () => {
    const txt = $("ap-x").value.trim().replace(/−/g, "-").replace(",", "."), n = +$("ap-o").value, out = $("ap-res");
    if (!/^-?\d+(\.\d+)?$/.test(txt) || txt.replace("-", "").length > 14) { out.innerHTML = `<p class="error">Escribí un número decimal, por ejemplo 4,738.</p>`; return; }
    const [e, dd = ""] = txt.replace("-", "").split("."), neg = txt.startsWith("-");
    if (neg) { out.innerHTML = `<p class="error">Para este simulador usá números positivos.</p>`; return; }
    // aritmética exacta con enteros grandes (BigInt) en unidades de 10^-k
    const k = Math.max(dd.length, n + 1), X = BigInt(e + dd.padEnd(k, "0")), u = 10n ** BigInt(k - n);
    const T = (X / u) * u, R = (X % u) * 2n >= u ? T + u : T;
    const s = v => { const t = v.toString().padStart(k + 1, "0"); const ent = t.slice(0, -k).replace(/^0+(?=\d)/, ""), dec = t.slice(-k).replace(/0+$/, ""); return ent + (dec ? "," + dec : ""); };
    const sOrden = v => { const str = (v / u).toString().padStart(n + 1, "0"); return n ? str.slice(0, -n) + "," + str.slice(-n) : str; };
    const eT = X - T, eR = R > X ? R - X : X - R;
    out.innerHTML = `<div class="grid2"><div class="clave"><strong>✂️ Truncamiento a los ${NOM[n]}</strong><br><span class="resultado">${sOrden(T)}</span><br>Error: ${s(X)} − ${sOrden(T)} = <b>${s(eT)}</b></div>
      <div class="clave teal"><strong>🎯 Redondeo a los ${NOM[n]}</strong><br><span class="resultado">${sOrden(R)}</span><br>Error: |${s(X)} − ${sOrden(R)}| = <b>${s(eR)}</b></div></div>
      <p>${eT === eR ? "Las dos aproximaciones coinciden." : eR < eT ? "En este caso <b>aproxima mejor el redondeo</b>." : "En este caso aproxima mejor el truncamiento."} ${n < k ? `La cifra que decide el redondeo es la de los ${NOM[n + 1] || "siguientes lugares"}: <b>${(X / (u / 10n)) % 10n}</b>${(X / (u / 10n)) % 10n >= 5n ? " (5 o más: se suma 1)" : " (menos de 5: queda igual)"}.` : ""}</p>`;
  };
  $("ap-calc").onclick = calc; calc();
  // repartir la cuenta
  const rep = () => {
    const tot = leerEntero("rc-t"), p = leerEntero("rc-p"), out = $("rc-res");
    if (tot === null || p === null || tot < 1 || tot > 10000000 || p < 2 || p > 30) { out.innerHTML = `<p class="error">Total entre $1 y $10 000 000; personas entre 2 y 30.</p>`; return; }
    const cent = tot * 100, tr = Math.floor(cent / p), rd = Math.round(cent / p);
    const m = c => "$" + fmt(Math.floor(c / 100)) + "," + String(c % 100).padStart(2, "0");
    const dif = c => c * p - cent;
    out.innerHTML = `<p class="resultado">${fmt(tot)} : ${p} = ${decHTML(tot, p)}</p>
      <ol class="pasos"><li>Truncando a centavos, cada persona pone ${m(tr)}: se juntan ${m(tr * p)} → ${dif(tr) === 0 ? "justo." : `faltan ${m(-dif(tr))}.`}</li>
      <li>Redondeando a centavos, cada persona pone ${m(rd)}: se juntan ${m(rd * p)} → ${dif(rd) === 0 ? "justo." : dif(rd) > 0 ? `sobran ${m(dif(rd))}.` : `faltan ${m(-dif(rd))}.`}</li></ol>
      <p>${cent % p === 0 ? "¡La división es exacta en centavos: no hay error!" : "Como la división no es exacta, alguien tiene que poner (o recibir) unos centavos de diferencia."}</p>`;
  };
  $("rc-calc").onclick = rep; rep();
}

function iniciarTema() { iniciarConversor(); iniciarReloj(); iniciarPasaje(); iniciarRecta(); iniciarAprox(); }
