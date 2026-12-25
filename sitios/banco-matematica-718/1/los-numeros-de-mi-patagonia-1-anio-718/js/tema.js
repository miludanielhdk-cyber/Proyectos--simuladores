/* tema.js · "Los números de mi Patagonia" (718 · 1° año · secuencia 01)
   Simuladores: tablero posicional con canjes, lector de números, ¿cuál es mayor?, recta con zoom,
   modelo de área, cálculo mental contrarreloj, máquina de dividir, completá la división, escape room y división paso a paso (v3).
   Usa de comun.js: fmt, al, mezclar, festejar, FRASES. */

const $ = id => document.getElementById(id);
const puntos = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); // 45892285 → 45.892.285
function leerGrande(id, max = 999999999) {            // acepta puntos o espacios: "45.892.285"
  const t = String($(id).value).replace(/[.\s]/g, "");
  if (!/^\d+$/.test(t)) return null;
  const n = parseInt(t, 10); return n <= max ? n : null;
}
function leerEntero(id, min = 0, max = 1e9) { const v = parseInt($(id).value, 10); return Number.isFinite(v) && v >= min && v <= max ? v : null; }

/* ---------- números en palabras ---------- */
const U = "cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve".split(" ");
const DEC = { 3: "treinta", 4: "cuarenta", 5: "cincuenta", 6: "sesenta", 7: "setenta", 8: "ochenta", 9: "noventa" };
const CEN = ["", "ciento", "doscientos", "trescientos", "cuatrocientos", "quinientos", "seiscientos", "setecientos", "ochocientos", "novecientos"];
function menor1000(n) {
  if (n === 0) return ""; if (n === 100) return "cien";
  const c = Math.floor(n / 100), r = n % 100, s = [];
  if (c) s.push(CEN[c]);
  if (r) s.push(r < 30 ? U[r] : DEC[Math.floor(r / 10)] + (r % 10 ? " y " + U[r % 10] : ""));
  return s.join(" ");
}
const apoc = t => t.endsWith("veintiuno") ? t.slice(0, -9) + "veintiún" : t.endsWith("uno") ? t.slice(0, -3) + "un" : t;
function letras(n) {
  if (n === 0) return "cero";
  const mill = Math.floor(n / 1e6), miles = Math.floor(n % 1e6 / 1000), u = n % 1000, s = [];
  if (mill) s.push(mill === 1 ? "un millón" : apoc(menor1000(mill)) + " millones");
  if (miles) s.push(miles === 1 ? "mil" : apoc(menor1000(miles)) + " mil");
  if (u) s.push(menor1000(u));
  return s.join(" ");
}
const NOMBRES = ["unidades", "decenas", "centenas", "unidades de mil", "decenas de mil", "centenas de mil", "unidades de millón", "decenas de millón", "centenas de millón"];
function descomponer(n) {
  const s = String(n), L = s.length, ad = [], mu = [];
  [...s].forEach((d, i) => { if (d !== "0") { const p = 10 ** (L - 1 - i); ad.push(puntos(d * p)); mu.push(`${d} · ${puntos(p)}`); } });
  return { ad: ad.join(" + ") || "0", mu: mu.join(" + ") || "0" };
}

/* ---------- 1) Tablero de valor posicional ---------- */
function iniciarTablero() {
  const tab = $("tab"); if (!tab) return;
  const COL = ["UMi", "CM", "DM", "UM", "C", "D", "U"], TIT = ["unidades de millón", "centenas de mil", "decenas de mil", "unidades de mil", "centenas", "decenas", "unidades"];
  let f = [0, 0, 0, 0, 0, 0, 0], aviso = "";
  tab.innerHTML = COL.map((c, i) => `<div class="col" id="col${i}"><h4 title="${TIT[i]}">${c}</h4><div class="fichas" id="fi${i}"></div><div class="cifra" id="ci${i}">0</div>
    <div class="bts"><button class="btn sec" data-i="${i}" data-d="-1" aria-label="Sacar una ficha de ${TIT[i]}">−</button><button class="btn" data-i="${i}" data-d="1" aria-label="Agregar una ficha en ${TIT[i]}">+</button></div></div>`).join("");
  const valor = () => f.reduce((a, x, i) => a + x * 10 ** (6 - i), 0);
  function pintar() {
    f.forEach((x, i) => { $("fi" + i).innerHTML = '<span class="ficha"></span>'.repeat(x); $("ci" + i).textContent = x; });
    const n = valor(), d = descomponer(n);
    $("tab-salida").innerHTML = `${aviso ? `<p>🔁 ${aviso}</p>` : ""}<p>Número: <b style="font-size:1.4rem">${puntos(n)}</b></p><p>Se lee: <b>${letras(n)}</b></p>
      <p>Aditiva: ${d.ad}<br>Multiplicativa: ${d.mu}</p>`;
    aviso = "";
  }
  function cambiar(i, d) {
    if (d > 0) {
      f[i]++;
      let k = i;
      while (f[k] === 10) {
        if (k === 0) { f[k] = 9; aviso = "¡Llegaste al máximo del tablero (9.999.999)!"; break; }
        f[k] = 0; f[k - 1]++; aviso = `Canje: 10 fichas de ${TIT[k]} se cambiaron por 1 ficha de ${TIT[k - 1]}.`;
        const col = $("col" + (k - 1)); col.classList.remove("canje"); void col.offsetWidth; col.classList.add("canje"); k--;
      }
    } else if (f[i] > 0) f[i]--;
    else {  // pedir prestado: canje inverso
      let k = i - 1; while (k >= 0 && f[k] === 0) k--;
      if (k < 0) { aviso = "No hay fichas para sacar."; pintar(); return; }
      f[k]--; for (let j = k + 1; j < i; j++) f[j] = 9; f[i] = 9;
      aviso = `Desarmamos 1 ficha de ${TIT[k]} en 10 de la columna de la derecha para poder sacar.`;
    }
    pintar();
  }
  tab.addEventListener("click", e => { const b = e.target.closest("button[data-i]"); if (b) cambiar(+b.dataset.i, +b.dataset.d); });
  const cargar = n => { const s = String(n).padStart(7, "0"); f = [...s].map(Number); pintar(); };
  $("tab-azar").onclick = () => cargar(al(1000, 9999999));
  $("tab-cero").onclick = () => cargar(0);
  $("tab-censo").onclick = () => cargar(592621);
  cargar(592621);
}

/* ---------- 2) Lector de números ---------- */
function iniciarLector() {
  if (!$("lec-ver")) return;
  const ver = () => {
    const n = leerGrande("lec-n"), r = $("lec-res");
    if (n === null) { r.innerHTML = '<p class="error">Escribí un número natural de hasta 9 cifras (podés usar puntos).</p>'; return; }
    const s = String(n), d = descomponer(n);
    const filas = [...s].map((c, i) => `<tr><td style="padding:4px 10px"><b>${c}</b></td><td style="padding:4px 10px">${NOMBRES[s.length - 1 - i]}</td><td style="padding:4px 10px">${puntos(c * 10 ** (s.length - 1 - i))}</td></tr>`).join("");
    r.innerHTML = `<div class="clave teal"><strong>${puntos(n)}</strong> se lee: <b>${letras(n)}</b>.<br>Tiene ${s.length} cifra${s.length > 1 ? "s" : ""}.</div>
      <div style="overflow-x:auto"><table class="tabla-act"><thead><tr><th>Cifra</th><th>Lugar</th><th>Valor posicional</th></tr></thead><tbody>${filas}</tbody></table></div>
      <p>Aditiva: ${d.ad}<br>Multiplicativa: ${d.mu}</p>`;
  };
  $("lec-ver").onclick = ver; $("lec-n").addEventListener("keydown", e => { if (e.key === "Enter") ver(); }); ver();
}

/* ---------- 3) ¿Cuál es mayor? ---------- */
function iniciarComparador() {
  if (!$("cmp-a")) return;
  let a, b, racha = 0, mejor = 0;
  function nuevo() {
    const tipo = al(0, 2), base = al(10000, 9999999);
    if (tipo === 0) { a = base; b = parseInt(String(base).slice(0, -1), 10) || 9; }              // distinta cantidad de cifras
    else {                                                                                        // misma cantidad, cambia una cifra
      const s = [...String(base)], k = al(1, s.length - 1); let d = al(0, 9); while (String(d) === s[k]) d = al(0, 9);
      s[k] = String(d); a = base; b = parseInt(s.join(""), 10);
    }
    if (tipo === 2) { const s = [...String(a)]; [s[1], s[2]] = [s[2], s[1]]; b = parseInt(s.join(""), 10); if (b === a) b = a + 10; }
    if (Math.random() < .5) [a, b] = [b, a];
    $("cmp-a").textContent = puntos(a); $("cmp-b").textContent = puntos(b);
  }
  function elegir(x, y) {
    if (x > y) { racha++; mejor = Math.max(mejor, racha); $("cmp-fb").innerHTML = `✅ ${FRASES[al(0, FRASES.length - 1)]} ${puntos(x)} > ${puntos(y)}`; if (racha % 5 === 0) festejar(`¡Racha de ${racha}!`); }
    else { racha = 0; $("cmp-fb").innerHTML = `❌ ${puntos(y)} > ${puntos(x)}. ${String(y).length !== String(x).length ? "Tiene más cifras." : "Compará cifra a cifra desde la izquierda."}`; }
    $("cmp-racha").textContent = `Racha: ${racha} · Mejor racha: ${mejor}`; nuevo();
  }
  $("cmp-a").onclick = () => elegir(a, b); $("cmp-b").onclick = () => elegir(b, a); nuevo();
}

/* ---------- 4) Recta con zoom ---------- */
function iniciarRecta() {
  const svg = $("rz-svg"); if (!svg) return;
  let paso = 100000, meta = 0;
  const X0 = 30, X1 = 730, ns = "http://www.w3.org/2000/svg";
  const valorDe = () => Math.round(+$("rz-pos").value * paso * 10 / 100);
  function dibujar() {
    const v = valorDe(), x = X0 + (X1 - X0) * v / (paso * 10);
    let h = `<line x1="${X0 - 10}" y1="60" x2="${X1 + 18}" y2="60" stroke="#1E3A5F" stroke-width="3"/><polygon points="${X1 + 22},60 ${X1 + 10},54 ${X1 + 10},66" fill="#1E3A5F"/>`;
    for (let k = 0; k <= 10; k++) {
      const xk = X0 + (X1 - X0) * k / 10;
      h += `<line x1="${xk}" y1="50" x2="${xk}" y2="70" stroke="#1E3A5F" stroke-width="3"/>`;
      if (k % 5 === 0) h += `<text x="${xk}" y="95" text-anchor="middle" font-size="15" fill="#1E3A5F" font-family="Arial">${puntos(k * paso)}</text>`;
    }
    h += `<circle cx="${x}" cy="60" r="10" fill="#F59E0B" stroke="#1E3A5F" stroke-width="2"/><text x="${x}" y="35" text-anchor="middle" font-size="15" font-weight="bold" fill="#0E7C7B" font-family="Arial">${puntos(v)}</text>`;
    svg.innerHTML = h; $("rz-val").textContent = puntos(v);
  }
  function nuevo() {
    paso = +$("rz-esc").value; meta = al(1, 19) * paso / 2;                                         // múltiplos de media marca
    $("rz-meta").textContent = puntos(meta); $("rz-fb").textContent = ""; $("rz-pos").value = 50; dibujar();
  }
  $("rz-pos").oninput = dibujar; $("rz-esc").onchange = nuevo; $("rz-otro").onclick = nuevo;
  $("rz-ok").onclick = () => {
    const v = valorDe();
    if (v === meta) { $("rz-fb").innerHTML = `✅ ¡Exacto! ${puntos(meta)} está ${meta % paso ? "justo en el medio entre " + puntos(meta - paso / 2) + " y " + puntos(meta + paso / 2) : "en una marca"}.`; festejar(FRASES[al(0, 4)]); }
    else $("rz-fb").innerHTML = `Todavía no: marcaste ${puntos(v)}. ${v < meta ? "Te falta avanzar" : "Te pasaste"}. Recordá que cada marca vale ${puntos(paso)}.`;
  };
  nuevo();
}

/* ---------- 5) Modelo de área ---------- */
function iniciarArea() {
  const svg = $("am-svg"); if (!svg) return;
  function dibujar() {
    const a = +$("am-a").value, b = +$("am-b").value, dec = Math.floor(b / 10) * 10, uni = b % 10;
    $("am-av").textContent = a; $("am-bv").textContent = b;
    const c = Math.min(600 / b, 260 / a), x0 = 20, y0 = 20;
    let h = "";
    for (let i = 0; i < a; i++) for (let j = 0; j < b; j++)
      h += `<rect x="${x0 + j * c}" y="${y0 + i * c}" width="${c - 1}" height="${c - 1}" fill="${j < dec ? "#F59E0B" : "#0E7C7B"}" opacity=".85"/>`;
    h += `<line x1="${x0 + dec * c - .5}" y1="${y0 - 8}" x2="${x0 + dec * c - .5}" y2="${y0 + a * c + 8}" stroke="#1E3A5F" stroke-width="3" stroke-dasharray="6 4"/>`;
    h += `<text x="${x0 + dec * c / 2}" y="${y0 + a * c / 2 + 6}" text-anchor="middle" font-size="18" font-weight="bold" fill="#1E3A5F" font-family="Arial">${a} · ${dec} = ${a * dec}</text>`;
    if (uni) h += `<text x="${x0 + (dec + uni / 2) * c}" y="${y0 + a * c + 26}" text-anchor="middle" font-size="16" font-weight="bold" fill="#0E7C7B" font-family="Arial">${a} · ${uni} = ${a * uni}</text>`;
    svg.setAttribute("viewBox", `0 0 640 ${Math.max(120, y0 + a * c + 40)}`); svg.innerHTML = h;
    $("am-res").innerHTML = uni ? `${a} · ${b} = ${a} · (${dec} + ${uni}) = ${a} · ${dec} + ${a} · ${uni} = ${a * dec} + ${a * uni} = <b>${a * b}</b>` : `${a} · ${b} = <b>${a * b}</b> (no hay unidades sueltas)`;
  }
  $("am-a").oninput = dibujar; $("am-b").oninput = dibujar; dibujar();
}

/* ---------- 6) Cálculo mental contrarreloj ---------- */
function iniciarContrarreloj() {
  if (!$("cm-start")) return;
  let t = 0, pts = 0, resp = 0, timer = null;
  const gen = [
    () => { const a = al(12, 99), p = [10, 100, 1000][al(0, 2)]; return [`${a} · ${puntos(p)}`, a * p]; },
    () => { const a = al(3, 9), b = al(2, 9) * 100 + al(1, 5); return [`${a} · ${b}`, a * b]; },          // distributiva con la suma
    () => { const a = al(3, 9), b = al(2, 9) * 10 - 1; return [`${a} · ${b}`, a * b]; },                // distributiva con la resta
    () => { const k = al(3, 19); return mezclar([[`25 · ${k} · 4`, 100 * k], [`5 · ${k} · 2`, 10 * k]])[0]; },
    () => { const a = al(100, 9999); return mezclar([[`${puntos(a)} · 0`, 0], [`1 · ${puntos(a)}`, a]])[0]; },
  ];
  function nueva() { const [q, r] = gen[al(0, gen.length - 1)](); resp = r; $("cm-q").textContent = q + " = ?"; $("cm-r").value = ""; $("cm-r").focus(); }
  function fin() { clearInterval(timer); timer = null; $("cm-r").disabled = $("cm-ok").disabled = true; $("cm-q").textContent = "⏰ ¡Tiempo!";
    $("cm-fb").innerHTML = `Lograste <b>${pts}</b> acierto${pts === 1 ? "" : "s"}. ${pts >= 8 ? "¡Sos un rayo! ⚡" : "¡Probá de nuevo para superarte!"}`; if (pts >= 8) festejar("¡Calculadora humana!"); }
  function responder() {
    if (!timer) return; const v = parseInt($("cm-r").value, 10);
    if (!Number.isFinite(v)) { $("cm-fb").textContent = "Escribí un número."; return; }
    if (v === resp) { pts++; $("cm-fb").textContent = "✅ ¡Bien!"; } else $("cm-fb").textContent = `❌ Era ${puntos(resp)}.`;
    $("cm-pts").textContent = `Aciertos: ${pts}`; nueva();
  }
  $("cm-start").onclick = () => {
    if (timer) clearInterval(timer); t = 60; pts = 0; $("cm-pts").textContent = "Aciertos: 0"; $("cm-fb").textContent = ""; $("cm-reloj").textContent = t;
    $("cm-r").disabled = $("cm-ok").disabled = false; nueva();
    timer = setInterval(() => { t--; $("cm-reloj").textContent = t; if (t <= 0) fin(); }, 1000);
  };
  $("cm-ok").onclick = responder; $("cm-r").addEventListener("keydown", e => { if (e.key === "Enter") responder(); });
}

/* ---------- 7) Máquina de dividir ---------- */
function iniciarMaquina() {
  if (!$("md-ok")) return;
  const calc = () => {
    const D = leerEntero("md-D", 0, 999), d = leerEntero("md-d", 1, 30), r0 = $("md-res");
    if (D === null || d === null) { r0.innerHTML = '<p class="error">Usá hasta 999 personas y combis de 1 a 30 asientos.</p>'; $("md-combis").innerHTML = ""; return; }
    const c = Math.floor(D / d), r = D % d, total = c + (r > 0 ? 1 : 0);
    r0.innerHTML = `<div class="grid2"><div><div class="galera"><span>${D}</span><span class="dv">${d}</span><span class="re">${r}</span><span class="co">${c}</span></div>
      <p>Cociente: <b>${c}</b> · Resto: <b>${r}</b><br>Comprobación: ${d} · ${c} + ${r} = ${d * c + r} ✔</p></div>
      <div class="clave ${r ? "" : "teal"}"><strong>¿Qué significa?</strong><br>${r ? `Se llenan ${c} combi${c === 1 ? "" : "s"} y quedan ${r} persona${r === 1 ? "" : "s"} sin lugar: hace falta <b>1 combi más</b>. En total, <b>${total} combis</b>, y en la última sobran ${d - r} asiento${d - r === 1 ? "" : "s"}.` : `La división es <b>exacta</b>: ${c} combi${c === 1 ? "" : "s"} completa${c === 1 ? "" : "s"} y no sobra ningún asiento.`}</div></div>`;
    $("md-combis").innerHTML = total > 70 ? "<p>(Son muchas combis para dibujarlas: probá con menos personas.)</p>" :
      Array.from({ length: total }, (_, k) => { const oc = k < c ? d : r; return `<div class="combi ${k < c ? "" : "inc"}">${Array.from({ length: d }, (_, j) => `<span class="asiento ${j < oc ? "ocu" : ""}"></span>`).join("")}</div>`; }).join("");
  };
  $("md-ok").onclick = calc; calc();
}

/* ---------- 8) Completá la división ---------- */
function iniciarCompletar() {
  if (!$("cd-ver")) return;
  let D, d;
  const nuevo = () => { d = al(3, 25); D = d * al(10, 120) + al(0, d - 1); $("cd-enun").textContent = `${puntos(D)} : ${d}`; $("cd-c").value = ""; $("cd-r").value = ""; $("cd-fb").textContent = ""; };
  $("cd-nuevo").onclick = nuevo;
  $("cd-ver").onclick = () => {
    const c = leerEntero("cd-c"), r = leerEntero("cd-r"), cc = Math.floor(D / d), rr = D % d;
    if (c === null || r === null) { $("cd-fb").textContent = "Completá el cociente y el resto con números naturales."; return; }
    if (c === cc && r === rr) { $("cd-fb").innerHTML = `✅ ¡Correcto! ${d} · ${cc} + ${rr} = ${puntos(D)}`; festejar(FRASES[al(0, 4)]); }
    else if (r >= d) $("cd-fb").innerHTML = `❌ El resto tiene que ser menor que el divisor (${d}). ¿Podés agregar uno más al cociente?`;
    else $("cd-fb").innerHTML = `❌ Comprobá: ${d} · ${c} + ${r} = ${puntos(d * c + r)}, y debería dar ${puntos(D)}.`;
  };
  nuevo();
}

/* ---------- 9) Escape room ---------- */
function iniciarEscape() {
  if (!$("er-start")) return;
  let codigo = [], abiertos = [], timer = null, t = 0;
  const POS = ["unidades", "decenas", "centenas", "unidades de mil", "decenas de mil", "centenas de mil", "unidades de millón"];
  function armar() {
    // Candado 1 · valor posicional: qué cifra ocupa un lugar
    const n1 = al(1000000, 9999999), k1 = al(0, 6), d1 = Math.floor(n1 / 10 ** k1) % 10;
    // Candado 2 · orden: cuántos números son mayores que M
    const M = al(200, 800) * 1000, lista = mezclar(Array.from({ length: 8 }, () => al(M / 1000 - 60, M / 1000 + 60) * 1000 + al(0, 999))).filter(x => x !== M);
    const d2 = lista.filter(x => x > M).length % 10;
    // Candado 3 · multiplicación con distributiva: la cifra de las unidades del resultado... se pide el resultado completo
    const a3 = al(3, 9), b3 = al(2, 9) * 100 + al(1, 9), r3 = a3 * b3, d3 = r3 % 10;
    // Candado 4 · división: el resto
    const dv = al(5, 9), D4 = dv * al(20, 99) + al(0, dv - 1), d4 = D4 % dv;
    codigo = [d1, d2, d3, d4]; abiertos = [false, false, false, false];
    const C = [
      { t: "🔢 Candado 1 · Valor posicional", q: `¿Qué cifra ocupa el lugar de las <b>${POS[k1]}</b> en <b>${puntos(n1)}</b>?`, r: d1, ayuda: `Contá los lugares desde la derecha: unidades, decenas, centenas…`, cifra: d1 },
      { t: "📏 Candado 2 · Orden", q: `¿Cuántos de estos números son <b>mayores que ${puntos(M)}</b>?<br>${lista.map(puntos).join(" · ")}`, r: d2, ayuda: `Compará la clase de los miles primero.`, cifra: d2, nota: lista.filter(x => x > M).length >= 10 ? " (la cifra es la de las unidades)" : "" },
      { t: "✖️ Candado 3 · Multiplicación", q: `Calculá <b>${a3} · ${b3}</b> (usá la distributiva: ${a3} · ${Math.floor(b3 / 100) * 100} + ${a3} · ${b3 % 100}). La cifra del código es la de las <b>unidades</b> del resultado.`, r: r3, ayuda: `${a3} · ${Math.floor(b3 / 100) * 100} = ${puntos(a3 * Math.floor(b3 / 100) * 100)}`, cifra: d3 },
      { t: "➗ Candado 4 · División", q: `¿Cuál es el <b>resto</b> de ${puntos(D4)} : ${dv}?`, r: d4, ayuda: `El resto es menor que ${dv}. Buscá el múltiplo de ${dv} más cercano por debajo.`, cifra: d4 },
    ];
    $("er-candados").innerHTML = C.map((c, i) => `<div class="candado" id="cand${i}"><h3>${c.t}</h3><p>${c.q}${c.nota || ""}</p>
      <div class="control"><label for="er-r${i}">Respuesta:</label><input type="number" id="er-r${i}" min="0" style="width:110px"><button class="btn" data-c="${i}">Probar</button><button class="btn sec" data-pista="${i}">Pista</button></div>
      <p id="er-fb${i}" aria-live="polite"></p></div>`).join("");
    $("er-candados").onclick = e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.pista !== undefined) { const i = +b.dataset.pista; $("er-fb" + i).textContent = "💡 " + C[i].ayuda + " (la pista cuesta 30 segundos)"; t = Math.max(0, t - 30); return; }
      const i = +b.dataset.c; if (abiertos[i] || !timer) return;
      const v = leerEntero("er-r" + i);
      if (v === null) { $("er-fb" + i).textContent = "Escribí un número natural."; return; }
      if (v === C[i].r) { abiertos[i] = true; $("cand" + i).classList.add("abierto"); $("er-fb" + i).innerHTML = `🔓 ¡Abierto! La cifra ${i + 1} del código es <b>${C[i].cifra}</b>.`; $("er-c" + i).textContent = C[i].cifra; }
      else $("er-fb" + i).textContent = "🔒 No abre. Revisá tu cálculo.";
    };
  }
  function pintarReloj() { const m = Math.floor(t / 60), s = t % 60; $("er-reloj").textContent = `${m}:${String(s).padStart(2, "0")}`; $("er-marea").style.width = (100 - t / 6) + "%"; }
  $("er-start").onclick = () => {
    if (timer) clearInterval(timer); t = 600; armar(); pintarReloj(); $("er-fin").textContent = ""; $("er-cod").value = ""; $("er-cofre").textContent = "🧰";
    [0, 1, 2, 3].forEach(i => $("er-c" + i).textContent = "?");
    timer = setInterval(() => { t--; pintarReloj(); if (t <= 0) { clearInterval(timer); timer = null; $("er-fin").innerHTML = "🌊 ¡Subió la marea! Empezá otra partida: las preguntas cambian."; } }, 1000);
  };
  $("er-abrir").onclick = () => {
    if (!codigo.length) { $("er-fin").textContent = "Primero empezá una partida."; return; }
    const v = $("er-cod").value.trim();
    if (!/^\d{4}$/.test(v)) { $("er-fin").textContent = "El código tiene 4 cifras."; return; }
    if (v === codigo.join("") && timer) {
      clearInterval(timer); timer = null; const usado = 600 - t;
      $("er-cofre").textContent = "💰"; $("er-fin").innerHTML = `🎉 ¡Abriste el cofre en ${Math.floor(usado / 60)} min ${usado % 60} s! Adentro hay un mensaje del zorro: \"El valor de una cifra depende de su lugar… ¡como el tuyo en este equipo!\"`;
      festejar("¡Cofre abierto!");
    } else if (!timer) $("er-fin").textContent = "La partida terminó. Empezá otra.";
    else $("er-fin").textContent = "🔒 Código incorrecto. ¿Abriste los cuatro candados?";
  };
}

/* ---------- 10) División paso a paso (revisión v3, 23/12/2026) ---------- */
function pasosDivision(D, d) {                 // devuelve los pasos de la cuenta de dividir, cifra por cifra
  const cifras = String(D).split("").map(Number), pasos = [];
  if (D < d) return { pasos: [`${puntos(D)} es menor que ${d}: el divisor no entra ninguna vez. El cociente es 0 y el resto es ${puntos(D)}.`], q: 0, r: D };
  let i = 0, p = 0, q = "";
  while (i < cifras.length && p < d) { p = p * 10 + cifras[i]; i++; }
  pasos.push(`Tomamos <b>${puntos(p)}</b>: son las primeras cifras del dividendo que alcanzan para dividir por ${d}.`);
  while (true) {
    const c = Math.floor(p / d), prod = c * d, r = p - prod;
    const sig = (c + 1) * d;
    pasos.push(c === 0
      ? `${puntos(p)} : ${d} → el ${d} <b>no entra</b> en ${puntos(p)}. Escribimos <b>0</b> en el cociente y el resto sigue siendo ${puntos(p)}.`
      : `${puntos(p)} : ${d} → entra <b>${c}</b> ${c === 1 ? "vez" : "veces"}, porque ${d} · ${c} = ${puntos(prod)} y ${d} · ${c + 1} = ${puntos(sig)} ya se pasa. Escribimos <b>${c}</b> en el cociente. Restamos: ${puntos(p)} − ${puntos(prod)} = <b>${puntos(r)}</b>.`);
    q += c;
    if (i >= cifras.length) { p = r; break; }
    p = r * 10 + cifras[i];
    pasos.push(`Bajamos la cifra siguiente (<b>${cifras[i]}</b>): ahora tenemos <b>${puntos(p)}</b>.`);
    i++;
  }
  const Q = parseInt(q, 10);
  pasos.push(`✅ Cociente <b>${puntos(Q)}</b> y resto <b>${puntos(p)}</b>. Comprobación: ${d} · ${puntos(Q)} + ${puntos(p)} = ${puntos(d * Q + p)} ✔`);
  return { pasos, q: Q, r: p };
}
function iniciarPasos() {
  if (!$("dp-ok")) return;
  let pasos = [], k = 0;
  const pintar = () => {
    $("dp-lista").innerHTML = pasos.slice(0, k).map((t, j) => `<li>${t}</li>`).join("");
    $("dp-sig").disabled = $("dp-todo").disabled = k >= pasos.length;
    $("dp-estado").textContent = pasos.length ? `Paso ${k} de ${pasos.length}` : "";
  };
  $("dp-ok").onclick = () => {
    const D = leerGrande("dp-D", 99999), d = leerEntero("dp-d", 1, 99);
    if (D === null || d === null) { pasos = []; k = 0; pintar(); $("dp-estado").textContent = "⚠️ Escribí un dividendo de 0 a 99.999 y un divisor de 1 a 99."; return; }
    pasos = pasosDivision(D, d).pasos; k = 1; pintar();
  };
  $("dp-sig").onclick = () => { if (k < pasos.length) { k++; pintar(); if (k === pasos.length) festejar("¡Cuenta terminada!"); } };
  $("dp-todo").onclick = () => { k = pasos.length; pintar(); };
  $("dp-ok").onclick();
}

function iniciarTema() {
  iniciarTablero(); iniciarLector(); iniciarComparador(); iniciarRecta(); iniciarArea();
  iniciarContrarreloj(); iniciarMaquina(); iniciarCompletar(); iniciarEscape(); iniciarPasos();
}
