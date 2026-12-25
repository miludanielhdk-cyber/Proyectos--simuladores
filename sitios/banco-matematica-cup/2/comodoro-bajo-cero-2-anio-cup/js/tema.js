/* tema.js · \"Comodoro bajo cero\" · números enteros (2° año CUP)
   Usa de comun.js: fmt, al, mezclar, festejar, FRASES. */
const $ = id => document.getElementById(id);
const S = n => (n < 0 ? "−" + Math.abs(n) : String(n));            // entero con signo menos tipográfico
const SP = n => (n < 0 ? "(" + S(n) + ")" : S(n));                  // entre paréntesis si es negativo
function leerEntero(txt, min = -999, max = 999) {                    // acepta -, −, + y espacios
  const t = String(txt).trim().replace(/[−–]/g, "-").replace(/\s+/g, "");
  if (!/^[+-]?\d+$/.test(t)) return null;
  const v = parseInt(t, 10);
  return v >= min && v <= max ? v : null;
}

/* ================= INICIO: termómetro ================= */
function termometro() {
  const r = $("t-rango"); if (!r) return;
  const y = v => 135 - v * 8;                                        // 0 °C en y = 135; 8 px por grado
  const g = $("t-marcas");
  for (let v = -15; v <= 15; v += 5)
    g.innerHTML += `<line x1="75" x2="88" y1="${y(v)}" y2="${y(v)}" stroke="var(--navy)" stroke-width="2"/><text x="92" y="${y(v) + 5}" font-size="14" fill="var(--navy)" font-weight="${v === 0 ? 800 : 600}">${S(v)}</text>`;
  const pintar = () => {
    const v = parseInt(r.value, 10), top = y(v);
    $("t-col").setAttribute("y", top); $("t-col").setAttribute("height", 275 - top);
    $("t-col").setAttribute("fill", v < 0 ? "#0E7C7B" : "#F59E0B"); $("t-bulbo").setAttribute("fill", v < 0 ? "#0E7C7B" : "#F59E0B");
    $("t-valor").textContent = `${S(v)} °C`;
    const como = v < 0 ? `${Math.abs(v)} grados <b>bajo cero</b>` : v > 0 ? `${v} grados <b>sobre cero</b>` : "justo <b>cero grados</b>";
    $("t-desc").innerHTML = `Se lee: ${como}.<br>Opuesto: <b>${S(-v)} °C</b> · Módulo: |${S(v)}| = <b>${Math.abs(v)}</b> (está a ${Math.abs(v)} grados del cero).`;
  };
  r.addEventListener("input", pintar); pintar();
}

function queNumero() {
  if (!$("q-enun")) return;
  const SIT = [
    () => { const n = al(2, 9); return [`Una temperatura de ${n} grados bajo cero`, -n]; },
    () => { const n = al(3, 25); return [`Un buzo a ${n} m de profundidad`, -n]; },
    () => { const n = al(1, 4); return [`El ${n}.º subsuelo de un estacionamiento`, -n]; },
    () => { const n = al(2, 12); return [`El piso ${n} de un edificio`, n]; },
    () => { const n = al(1, 9) * 100; return [`Una deuda de ${fmt(n)} pesos`, -n]; },
    () => { const n = al(2, 18); return [`Una gaviota vuela a ${n} m sobre el nivel del mar`, n]; },
    () => { const n = al(2, 9); return [`El opuesto de ${n}`, -n]; },
  ];
  let actual, pts = 0;
  const nuevo = () => { actual = SIT[al(0, SIT.length - 1)](); $("q-enun").textContent = actual[0]; $("q-x").value = ""; $("q-fb").textContent = ""; };
  $("q-ver").onclick = () => {
    const v = leerEntero($("q-x").value, -9999, 9999);
    if (v === null) { $("q-fb").innerHTML = '<span class="error">Escribí un número entero, por ejemplo -4.</span>'; return; }
    if (v === actual[1]) { pts++; $("q-pts").textContent = pts; $("q-fb").innerHTML = `<span class="ok">${FRASES[al(0, FRASES.length - 1)]} Es ${S(v)}.</span>`; if (pts % 5 === 0) festejar(`¡${pts} aciertos!`); }
    else $("q-fb").innerHTML = `<span class="error">Revisá el signo: ¿está por encima o por debajo del cero?</span>`;
  };
  $("q-nuevo").onclick = nuevo; nuevo();
}

/* ================= PÁGINA 1: comparador y contrarreloj ================= */
function dibujarRecta(svg, a, b, puntos, alto = 120, y0 = 70) {
  // a..b en 820 px de ancho con márgenes
  const x = v => 30 + (v - a) * (760 / (b - a));
  let h = `<line x1="10" x2="810" y1="${y0}" y2="${y0}" stroke="var(--navy)" stroke-width="3"/>`;
  const paso = (b - a) > 24 ? 5 : 1;
  for (let v = a; v <= b; v++) {
    const largo = v % paso === 0 ? 10 : 5;
    h += `<line x1="${x(v)}" x2="${x(v)}" y1="${y0 - largo}" y2="${y0 + largo}" stroke="var(--navy)" stroke-width="${v === 0 ? 4 : 2}"/>`;
    if (v % paso === 0) h += `<text x="${x(v)}" y="${y0 + 30}" text-anchor="middle" font-size="15" fill="var(--navy)" font-weight="${v === 0 ? 800 : 600}">${S(v)}</text>`;
  }
  (puntos || []).forEach(p => {
    h += `<circle cx="${x(p.v)}" cy="${y0}" r="9" fill="${p.c}" stroke="var(--navy)" stroke-width="2"/><text x="${x(p.v)}" y="${y0 - 18}" text-anchor="middle" font-size="16" font-weight="800" fill="${p.c}">${p.t}</text>`;
  });
  svg.innerHTML = h; return x;
}
function comparador() {
  if (!$("c-ver")) return;
  const ver = () => {
    const a = leerEntero($("c-a").value, -20, 20), b = leerEntero($("c-b").value, -20, 20);
    if (a === null || b === null) { $("c-res").innerHTML = '<p class="error">Escribí dos enteros entre −20 y 20 (usá - para el signo menos).</p>'; return; }
    dibujarRecta($("c-svg"), -20, 20, [{ v: a, c: "#F59E0B", t: "a" }, { v: b, c: "#0E7C7B", t: a === b ? "a = b" : "b" }]);
    const rel = a < b ? "<" : a > b ? ">" : "=";
    const quien = a === b ? "Son iguales." : `${S(Math.max(a, b))} es mayor porque está más a la derecha.`;
    const lejos = Math.abs(a) === Math.abs(b) ? "Los dos están a la misma distancia del cero." : `${S(Math.abs(a) > Math.abs(b) ? a : b)} está más lejos del cero.`;
    $("c-res").innerHTML = `<p class="resultado">${S(a)} ${rel} ${S(b)}</p><ol class="pasos"><li>${quien}</li><li>|${S(a)}| = ${Math.abs(a)} y |${S(b)}| = ${Math.abs(b)}. ${lejos}</li><li>Opuestos: ${S(-a)} y ${S(-b)}. Distancia entre a y b: ${Math.abs(a - b)} unidades.</li></ol>`;
  };
  $("c-ver").onclick = ver; ver();
}
function contrarreloj() {
  if (!$("o-nuevo")) return;
  let orden = [], idx = 0, t0 = 0, extra = 0, timer = null, mejor = null;
  const fin = () => { clearInterval(timer); timer = null; };
  const mostrar = () => { $("o-tiempo").textContent = `Tiempo: ${(((Date.now() - t0) / 1000) + extra).toFixed(1).replace(".", ",")} s`; };
  $("o-nuevo").onclick = () => {
    const set = new Set(); while (set.size < 6) set.add(al(-12, 9));
    orden = [...set].sort((p, q) => p - q); idx = 0; extra = 0; t0 = Date.now();
    $("o-fichas").innerHTML = mezclar([...set]).map(v => `<button class="ficha" data-v="${v}">${S(v)} °C</button>`).join("");
    $("o-fb").textContent = ""; fin(); timer = setInterval(mostrar, 100);
    $("o-fichas").querySelectorAll(".ficha").forEach(b => b.onclick = () => {
      if (b.classList.contains("usada") || !timer) return;
      if (parseInt(b.dataset.v, 10) === orden[idx]) {
        b.classList.add("usada"); b.textContent = `${idx + 1}.º · ${S(orden[idx])} °C`; idx++;
        if (idx === orden.length) {
          fin(); mostrar(); const t = ((Date.now() - t0) / 1000) + extra;
          if (mejor === null || t < mejor) mejor = t;
          $("o-fb").innerHTML = `<span class="ok">¡Listo! ${orden.map(S).join(" < ")}</span> · Mejor tiempo: ${mejor.toFixed(1).replace(".", ",")} s`;
          festejar(FRASES[al(0, FRASES.length - 1)]);
        }
      } else {
        extra += 3; b.classList.remove("mal"); void b.offsetWidth; b.classList.add("mal");
        $("o-fb").innerHTML = `<span class="error">+3 s. Pista: buscá el número que está más a la izquierda en la recta.</span>`;
      }
    });
  };
}

/* ================= PÁGINA 2: recta animada y detective ================= */
// Convierte una suma algebraica con paréntesis en la lista de términos con signo (supresión de paréntesis).
function terminos(txt) {
  const s = txt.replace(/[−–]/g, "-").replace(/\s+/g, "");
  if (!s || /[^0-9+\-()]/.test(s)) return null;
  let i = 0;
  function expr(signo) {                       // devuelve lista de enteros ya afectados por el signo exterior
    const out = []; let sig = 1, hay = false;
    while (i < s.length && s[i] !== ")") {
      if (s[i] === "+" || s[i] === "-") { let k = 1; while (s[i] === "+" || s[i] === "-") { if (s[i] === "-") k = -k; i++; } sig = k; }
      if (s[i] === "(") { i++; const inner = expr(signo * sig); if (inner === null || s[i] !== ")") return null; i++; out.push(...inner); }
      else if (/\d/.test(s[i])) { let n = ""; while (i < s.length && /\d/.test(s[i])) n += s[i++]; out.push(signo * sig * parseInt(n, 10)); }
      else return null;
      hay = true; sig = 1;
      if (i < s.length && s[i] !== ")" && s[i] !== "+" && s[i] !== "-") return null;
    }
    return hay ? out : null;
  }
  const r = expr(1);
  return r && i === s.length && r.length <= 8 && r.every(v => Math.abs(v) <= 40) ? r : null;
}
function rectaAnimada() {
  if (!$("r-anim")) return;
  let pasos = [], k = 0, timer = null;
  const preparar = () => {
    clearInterval(timer);
    const t = terminos($("r-exp").value);
    if (!t) { $("r-res").innerHTML = '<p class="error">No pude leer el cálculo. Usá enteros (hasta 40), +, - y paréntesis. Ejemplo: -3 + 8 - (2 - 5)</p>'; $("r-svg").innerHTML = ""; return null; }
    const parciales = []; let acc = 0; t.forEach(v => { acc += v; parciales.push(acc); });
    const todos = [0, ...parciales, ...t.slice(0, 1)];
    let a = Math.min(...todos, -5), b = Math.max(...todos, 5);
    a = Math.floor(a / 5) * 5; b = Math.ceil(b / 5) * 5;
    pasos = { t, parciales, a, b }; k = 0;
    dibujar(0);
    const sinPar = t.map((v, j) => j === 0 ? S(v) : (v < 0 ? " − " + Math.abs(v) : " + " + v)).join("");
    $("r-res").innerHTML = `<p>Sin paréntesis: <b>${sinPar}</b></p><ol class="pasos" id="r-lista"></ol>`;
    return pasos;
  };
  const dibujar = n => {
    const { t, parciales, a, b } = pasos;
    const x = dibujarRecta($("r-svg"), a, b, [], 170, 120);
    let h = "";
    for (let j = 0; j < n; j++) {
      const desde = j === 0 ? 0 : parciales[j - 1], hasta = parciales[j];
      const x1 = x(desde), x2 = x(hasta), alto = 26 + 12 * (j % 4), col = t[j] >= 0 ? "#0E7C7B" : "#F59E0B";
      h += `<path d="M${x1} 112 Q ${(x1 + x2) / 2} ${112 - alto * 2} ${x2} 112" fill="none" stroke="${col}" stroke-width="4" marker-end="url(#fl${t[j] >= 0 ? "t" : "n"})"/>`;
      h += `<text x="${(x1 + x2) / 2}" y="${112 - alto - 6}" text-anchor="middle" font-size="15" font-weight="800" fill="${col}">${t[j] >= 0 ? "+" + t[j] : S(t[j])}</text>`;
    }
    const fin = n === 0 ? 0 : parciales[n - 1];
    h += `<circle cx="${x(0)}" cy="120" r="7" fill="var(--navy)"/><circle cx="${x(fin)}" cy="120" r="10" fill="#F59E0B" stroke="var(--navy)" stroke-width="3"/>`;
    $("r-svg").insertAdjacentHTML("beforeend", `<defs><marker id="flt" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#0E7C7B"/></marker><marker id="fln" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#F59E0B"/></marker></defs>` + h);
  };
  const avanzar = () => {
    const { t, parciales } = pasos;
    if (k >= t.length) return false;
    k++; dibujar(k);
    const v = t[k - 1], desde = k === 1 ? 0 : parciales[k - 2];
    const txt = k === 1 ? `Empezamos en 0 y saltamos ${v >= 0 ? v + " a la derecha" : Math.abs(v) + " a la izquierda"}: llegamos a <b>${S(v)}</b>.`
      : `${S(desde)} + ${SP(v)} = <b>${S(parciales[k - 1])}</b> (salto de ${Math.abs(v)} hacia la ${v >= 0 ? "derecha" : "izquierda"}).`;
    $("r-lista").insertAdjacentHTML("beforeend", `<li>${txt}</li>`);
    if (k === t.length) { $("r-res").insertAdjacentHTML("beforeend", `<p class="resultado">Resultado: ${S(parciales[k - 1])}</p>`); return false; }
    return true;
  };
  $("r-anim").onclick = () => { if (!preparar()) return; timer = setInterval(() => { if (!avanzar()) clearInterval(timer); }, 900); };
  $("r-paso").onclick = () => { if (!pasos.t || k >= pasos.t.length || !$("r-lista")) { if (!preparar()) return; } avanzar(); };
  $("r-exp").addEventListener("input", () => { pasos = {}; });
  document.querySelectorAll("[data-ej]").forEach(b => b.onclick = () => { $("r-exp").value = b.dataset.ej; $("r-anim").onclick(); });
  preparar();
}
function detective() {
  if (!$("d-pasos")) return;
  const CASOS = [
    { tit: "8 − (5 − 2)", pasos: ["8 − (5 − 2)", "= 8 − 5 − 2", "= 3 − 2", "= 1"], mal: 1, exp: "El − delante del paréntesis cambia TODOS los signos: 8 − 5 + 2 = 5." },
    { tit: "(−9) + 5 + (−3)", pasos: ["(−9) + 5 + (−3)", "= −14 + (−3)", "= −17"], mal: 1, exp: "(−9) + 5 tiene distinto signo: se restan los módulos → −4. Resultado: −4 + (−3) = −7." },
    { tit: "4 − (−7) − 6", pasos: ["4 − (−7) − 6", "= 4 + 7 − 6", "= 11 − 6", "= −5"], mal: 3, exp: "11 − 6 = 5, no −5. El resultado correcto es 5." },
    { tit: "−(−2 + 6) + 3", pasos: ["−(−2 + 6) + 3", "= 2 + 6 + 3", "= 11"], mal: 1, exp: "Hay que cambiar el signo de los dos términos: 2 − 6 + 3 = −1." },
    { tit: "−3 − 4 + 10", pasos: ["−3 − 4 + 10", "= 1 + 10", "= 11"], mal: 1, exp: "−3 − 4 = (−3) + (−4) = −7. Resultado: −7 + 10 = 3." },
    { tit: "15 − 8 + 3 − 12", pasos: ["15 − 8 + 3 − 12", "= (15 + 3) − (8 + 12)", "= 18 − 20", "= 2"], mal: 3, exp: "18 − 20 = −2: el 20 tiene mayor módulo, el resultado es negativo." },
  ];
  let orden = mezclar(CASOS.map((_, i) => i)), n = 0, resueltos = 0;
  const mostrar = () => {
    const c = CASOS[orden[n % orden.length]]; let hecho = false;
    $("d-tit").textContent = `Caso ${n % orden.length + 1}: ${c.tit}`; $("d-fb").textContent = "";
    $("d-pasos").innerHTML = c.pasos.map((p, i) => `<button class="paso-det" data-i="${i}">${p}</button>`).join("");
    $("d-pasos").querySelectorAll(".paso-det").forEach(b => b.onclick = () => {
      if (hecho) return;
      const i = parseInt(b.dataset.i, 10);
      if (i === c.mal) { hecho = true; b.classList.add("bien"); resueltos++; $("d-pts").textContent = `Casos resueltos: ${resueltos}`; $("d-fb").innerHTML = `<span class="ok">¡Encontraste el error!</span> ${c.exp}`; if (resueltos % 3 === 0) festejar("¡Gran detective! 🔎"); }
      else if (i === 0) { b.classList.add("mal"); $("d-fb").innerHTML = '<span class="error">Ese es el cálculo original: el error está en algún paso posterior.</span>'; }
      else { b.classList.add("mal"); $("d-fb").innerHTML = '<span class="error">Ese paso está bien hecho a partir del anterior. Seguí buscando.</span>'; }
    });
  };
  $("d-sig").onclick = () => { n++; mostrar(); }; mostrar();
}

/* ================= PÁGINA 3: sala de escape ================= */
function salaEscape() {
  if (!$("e-candados")) return;
  let candados = [], actual = 0, temp = 2, reloj = null;
  const GEN = [
    () => { const a = -al(1, 6), b = al(5, 12), c = al(6, 14); return { tit: "🚪 Candado 1 · La puerta del frente", txt: `El termómetro marcaba ${S(a)} °C. Subió ${b} °C y después bajó ${c} °C. El código es la temperatura final.`, r: a + b - c, pista: `Calculá ${S(a)} + ${b} − ${c}.` }; },
    () => { const a = al(3, 7), b = al(a + 1, a + 4); let s = 0; for (let v = -a; v <= b; v++) s += v; return { tit: "🧰 Candado 2 · El baúl", txt: `El código es la suma de todos los enteros desde ${S(-a)} hasta ${b} (incluidos).`, r: s, pista: `Los opuestos se cancelan: de ${S(-a)} a ${a} la suma da 0. Sumá lo que sobra.` }; },
    () => { const a = al(8, 15), b = al(2, 9), c = al(2, 7); return { tit: "📦 Candado 3 · La caja de herramientas", txt: `Código = |${S(-a)}| − |${b}| + (−(${S(-c)}))`, r: a - b + c, pista: `|${S(-a)}| = ${a} y −(${S(-c)}) = ${c}.` }; },
    () => { const a = al(2, 6), b = al(a + 4, 14), c = al(2, 6), d = al(c + 3, 12), e = al(2, 6); return { tit: "🪟 Candado 4 · La ventana", txt: `Código = −(${a} − ${b}) − (${S(-c)} + ${d}) + (${S(-e)})`, r: -(a - b) - (-c + d) - e, pista: `Suprimí los paréntesis: −${a} + ${b} + ${c} − ${d} − ${e}.` }; },
  ];
  const tick = () => {
    temp--; $("e-temp").textContent = `${S(temp)} °C`; $("e-marca").style.left = `${Math.max(0, ((temp + 10) / 12) * 100)}%`;
    if (temp <= -10) { clearInterval(reloj); reloj = null; $("e-fin").innerHTML = '<div class="clave"><b>¡Brrr! Llegó a −10 °C.</b> No pasa nada: tocá \"Empezar\" para intentar con otros números. Los candados abiertos te muestran lo que ya sabés hacer.</div>'; document.querySelectorAll(".candado input,.candado button").forEach(x => x.disabled = true); }
  };
  const pintar = () => {
    $("e-candados").innerHTML = candados.map((c, i) => `<div class="candado ${i < actual ? "abierto" : i === actual ? "activo" : ""}" id="cand${i}"><h3>${i < actual ? "🔓" : "🔒"} ${c.tit}</h3><p>${c.txt}</p>` +
      (i === actual ? `<div class="control"><label for="e-x">Código:</label><input class="ent" id="e-x" type="text" inputmode="numeric" autocomplete="off"><button class="btn navy" id="e-prob">Probar</button><button class="btn sec" id="e-pista">💡 Pista</button></div><p id="e-fb" aria-live="polite"></p>` : i < actual ? `<p class="ok">Código: ${S(c.r)} ✔</p>` : "") + "</div>").join("");
    if (actual >= candados.length) {
      clearInterval(reloj); reloj = null;
      $("e-fin").innerHTML = `<div class="clave teal"><b>¡Escaparon de la cabaña! 🎉</b> La temperatura adentro era de ${S(temp)} °C. Diferencia con los −10 °C del límite: ${S(temp)} − (−10) = ${temp + 10} grados de ventaja.</div>`;
      festejar("¡Escaparon! 🏔️"); return;
    }
    $("e-prob").onclick = () => {
      const v = leerEntero($("e-x").value, -999, 999);
      if (v === null) { $("e-fb").innerHTML = '<span class="error">El código es un número entero (usá - para el signo menos).</span>'; return; }
      if (v === candados[actual].r) { actual++; pintar(); if (actual < candados.length) $("e-x").focus(); }
      else $("e-fb").innerHTML = '<span class="error">El candado no se abre. Revisá los signos y probá de nuevo.</span>';
    };
    $("e-pista").onclick = () => { $("e-fb").innerHTML = `💡 ${candados[actual].pista}`; };
    $("e-x").addEventListener("keydown", e => { if (e.key === "Enter") $("e-prob").click(); });
  };
  const empezar = () => {
    candados = GEN.map(g => g()); actual = 0; temp = 2; $("e-temp").textContent = "2 °C"; $("e-marca").style.left = "100%"; $("e-fin").innerHTML = "";
    clearInterval(reloj); reloj = setInterval(tick, 30000); pintar();
  };
  $("e-empezar").onclick = empezar;
  candados = GEN.map(g => g()); pintar();
  // sin reloj hasta que tocan \"Empezar\": pueden leer tranquilos
  document.querySelector("#e-prob") && ($("e-prob").addEventListener("click", () => { if (!reloj && actual < candados.length && temp > -10) reloj = setInterval(tick, 30000); }, { once: true }));
}

function iniciarTema() {
  termometro(); queNumero();
  comparador(); contrarreloj();
  rectaAnimada(); detective();
  salaEscape(); amplitudTermica();
}


/* ---------- Termómetro de la amplitud térmica (revisión v3) ---------- */
function amplitudTermica() {
  const svg = document.getElementById("amp-svg"); if (!svg) return;
  const res = document.getElementById("amp-res");
  const ent = id => { const v = Number(document.getElementById(id).value); return Number.isInteger(v) && v >= -30 && v <= 40 ? v : null; };
  const s = n => (n < 0 ? "\u2212" + Math.abs(n) : String(n));          // signo menos tipográfico
  const p = n => (n < 0 ? "(" + s(n) + ")" : s(n));                        // negativos entre paréntesis
  const Y = t => 300 - (t + 30) * 4;                                       // escala: -30 °C abajo, 40 °C arriba
  function dibujar(mx, mn) {
    let g = '<rect x="95" y="16" width="30" height="288" rx="15" fill="#fff" stroke="#1E3A5F" stroke-width="3"/>';
    for (let t = -30; t <= 40; t += 10) {
      g += `<line x1="125" y1="${Y(t)}" x2="140" y2="${Y(t)}" stroke="#1E3A5F" stroke-width="2"/><text x="146" y="${Y(t) + 5}" font-size="14" fill="#1E3A5F">${s(t)}</text>`;
    }
    g += `<line x1="80" y1="${Y(0)}" x2="140" y2="${Y(0)}" stroke="#0E7C7B" stroke-width="2" stroke-dasharray="4 3"/>`;
    g += `<rect x="102" y="${Y(mx)}" width="16" height="${Y(mn) - Y(mx)}" fill="#F59E0B" opacity=".85"/>`;
    g += `<line x1="40" y1="${Y(mx)}" x2="118" y2="${Y(mx)}" stroke="#C2410C" stroke-width="3"/><text x="4" y="${Y(mx) - 4}" font-size="13" fill="#C2410C">máx ${s(mx)}</text>`;
    g += `<line x1="40" y1="${Y(mn)}" x2="118" y2="${Y(mn)}" stroke="#174A86" stroke-width="3"/><text x="4" y="${Y(mn) + 16}" font-size="13" fill="#174A86">mín ${s(mn)}</text>`;
    svg.innerHTML = g;
  }
  function calcular() {
    const mx = ent("amp-max"), mn = ent("amp-min");
    if (mx === null || mn === null) { res.textContent = "Escribí dos números enteros entre \u221230 y 40."; return; }
    if (mx < mn) { res.textContent = "La máxima no puede ser menor que la mínima. Revisá los datos."; return; }
    dibujar(mx, mn);
    const a = mx - mn;
    res.textContent = `Amplitud = ${s(mx)} \u2212 ${p(mn)} = ${s(mx)} + ${p(-mn)} = ${s(a)} °C. Entre las dos marcas hay ${a} grados.`;
  }
  document.getElementById("amp-btn").addEventListener("click", calcular);
  document.getElementById("amp-otro").addEventListener("click", () => {
    const mn = Math.floor(Math.random() * 15) - 10, mx = mn + Math.floor(Math.random() * 14) + 2;
    document.getElementById("amp-max").value = mx; document.getElementById("amp-min").value = mn; calcular();
  });
  calcular();
}
