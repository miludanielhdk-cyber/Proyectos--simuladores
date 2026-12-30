/* tema.js · Encuentros y repartos en la costanera (MCM y DCM).
   Usa de comun.js: leer, al, mezclar, festejar, FRASES. */

/* ---------- aritmética ---------- */
const miles = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");   // miles con espacio, como en las actividades
const mcd2 = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
const dcmL = l => l.reduce(mcd2);
const mcmL = l => l.reduce((a, b) => a * b / mcd2(a, b));
const SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const sup = e => String(e).split("").map(c => SUP[c]).join("");
function factorizar(n) {             // devuelve {primo: exponente}
  const f = {}; let p = 2;
  while (n > 1) { while (n % p === 0) { f[p] = (f[p] || 0) + 1; n = n / p; } p++; }
  return f;
}
const escribirF = f => Object.keys(f).map(Number).sort((a, b) => a - b).map(p => p + (f[p] > 1 ? sup(f[p]) : "")).join(" · ") || "1";
const nombre = l => l.join("; ");

/* leer 2 o 3 números (el tercero es opcional: 0 = no se usa) */
function leerNumeros(pref, max) {
  const a = leer(pref + "-a", 2), b = leer(pref + "-b", 2), c = leer(pref + "-c", 0);
  if (a === null || b === null || c === null || c === 1 || a > max || b > max || c > max) return null;
  return c >= 2 ? [a, b, c] : [a, b];
}

/* ---------- calculadoras paso a paso ---------- */
function pasosMCM(l) {
  const fs = l.map(factorizar), P = [];
  P.push("Factorizamos: " + l.map((n, i) => `${n} = ${escribirF(fs[i])}`).join("; &nbsp;"));
  const todos = {}; fs.forEach(f => Object.keys(f).forEach(p => { todos[p] = Math.max(todos[p] || 0, f[p]); }));
  const M = mcmL(l);
  P.push(`Tomamos los factores <b>comunes y no comunes</b> con el <b>mayor exponente</b>: ${escribirF(todos)}`);
  P.push(`MCM(${nombre(l)}) = ${escribirF(todos)} = <b>${miles(M)}</b>`);
  P.push("Control: " + l.map(n => `${miles(M)} : ${n} = ${miles(M / n)}`).join("; ") + " ✔ (división exacta)");
  if (M <= 200 && l.length === 2) P.push("Con listas: " + l.map(n => `múltiplos de ${n}: ` + Array.from({ length: M / n }, (_, k) => (k + 1) * n).join(", ")).join(" | ") + ` → el primero común es ${M}.`);
  return { P, M };
}
function pasosDCM(l) {
  const fs = l.map(factorizar), P = [];
  P.push("Factorizamos: " + l.map((n, i) => `${n} = ${escribirF(fs[i])}`).join("; &nbsp;"));
  const com = {};
  Object.keys(fs[0]).forEach(p => { if (fs.every(f => f[p])) com[p] = Math.min(...fs.map(f => f[p])); });
  const D = dcmL(l);
  if (Object.keys(com).length === 0) P.push("No hay factores primos comunes: el DCM es 1 y los números son <b>coprimos</b>.");
  else P.push(`Tomamos <b>solo los factores comunes</b> con el <b>menor exponente</b>: ${escribirF(com)}`);
  P.push(`DCM(${nombre(l)}) = ${Object.keys(com).length ? escribirF(com) + " = " : ""}<b>${miles(D)}</b>`);
  P.push("Control: " + l.map(n => `${n} : ${D} = ${miles(n / D)}`).join("; ") + " ✔ (división exacta)");
  P.push(`Para comparar: MCM(${nombre(l)}) = ${miles(mcmL(l))}.`);
  return { P, D };
}
function calculadora(pref, tipo) {
  const btn = document.getElementById(pref + "-calc"); if (!btn) return;
  const out = document.getElementById(pref + "-res");
  const f = () => {
    const l = leerNumeros(pref, 999);
    if (!l) { out.innerHTML = '<p class="error">Escribí números naturales entre 2 y 999 (el tercero es opcional: dejalo en 0).</p>'; return; }
    const r = tipo === "mcm" ? pasosMCM(l) : pasosDCM(l);
    out.innerHTML = '<ol class="pasos">' + r.P.map(p => `<li>${p}</li>`).join("") + "</ol>";
  };
  btn.addEventListener("click", f); f();
}

/* ---------- simulador animado de encuentros ---------- */
function iniciarEncuentros() {
  const svg = document.getElementById("e-svg"); if (!svg) return;
  const res = document.getElementById("e-res"), reloj = document.getElementById("e-tiempo"), ley = document.getElementById("e-leyenda");
  const COL = ["#F59E0B", "#0E7C7B", "#EF6F6C"], NOM = ["A", "B", "C"], NS = "http://www.w3.org/2000/svg";
  const X0 = 40, X1 = 770, EJE = 195;
  let ps = [], M = 0, eventos = [], k = 0, timer = null;
  const el = (t, a) => { const e = document.createElementNS(NS, t); for (const q in a) e.setAttribute(q, a[q]); return e; };
  const xDe = t => X0 + (X1 - X0) * t / M;
  function preparar() {
    parar(); eventos = []; k = 0;
    const a = leer("e-a", 1), b = leer("e-b", 1), c = leer("e-c", 0);
    if (a === null || b === null || c === null || a > 30 || b > 30 || c > 30) { res.innerHTML = '<p class="error">Usá números naturales del 1 al 30 (C puede quedar en 0).</p>'; return false; }
    ps = c > 0 ? [a, b, c] : [a, b]; M = mcmL(ps);
    if (M > 900) { svg.innerHTML = ""; reloj.textContent = "t = 0"; res.innerHTML = `<p class="error">Vuelven a coincidir recién en t = ${miles(M)}: es demasiado largo para dibujarlo. Probá con números más chicos.</p>`; return false; }
    const set = new Set([0]); ps.forEach(p => { for (let t = p; t <= M; t += p) set.add(t); });
    eventos = [...set].sort((x, y) => x - y); k = 0;
    ley.innerHTML = ps.map((p, i) => `<span style="--c:${COL[i]}">${NOM[i]}: cada ${p}</span>`).join("");
    svg.innerHTML = "";
    svg.appendChild(el("line", { x1: X0, y1: EJE, x2: X1 + 10, y2: EJE, stroke: "#1E3A5F", "stroke-width": 3 }));
    const paso = [1, 2, 5, 10, 20, 30, 60, 120].find(s => M / s <= 24);
    for (let t = 0; t <= M; t += paso) {
      svg.appendChild(el("line", { x1: xDe(t), y1: EJE - 5, x2: xDe(t), y2: EJE + 5, stroke: "#1E3A5F", "stroke-width": 2 }));
      const tx = el("text", { x: xDe(t), y: EJE + 20, "text-anchor": "middle", "font-size": 12, fill: "#1E3A5F" }); tx.textContent = t; svg.appendChild(tx);
    }
    ps.forEach((p, i) => { const y = 40 + i * 45; const tx = el("text", { x: 8, y: y + 5, "font-size": 14, "font-weight": 800, fill: COL[i] }); tx.textContent = NOM[i]; svg.appendChild(tx);
      svg.appendChild(el("circle", { cx: xDe(0), cy: y, r: 6, fill: COL[i] })); });
    reloj.textContent = "t = 0"; res.innerHTML = "<p>Todos salen juntos en t = 0. ¡Tocá \"Animar\" o \"Un paso\"!</p>";
    return true;
  }
  function avanzar() {
    if (k >= eventos.length - 1) { parar(); return; }
    const t0 = eventos[k], t = eventos[++k];
    reloj.textContent = "t = " + t;
    ps.forEach((p, i) => {
      if (t % p) return;
      const y = 40 + i * 45, xa = xDe(t - p), xb = xDe(t);
      svg.appendChild(el("path", { d: `M${xa} ${y} Q${(xa + xb) / 2} ${y - 22} ${xb} ${y}`, fill: "none", stroke: COL[i], "stroke-width": 3 }));
      svg.appendChild(el("circle", { cx: xb, cy: y, r: 6, fill: COL[i] }));
      svg.appendChild(el("line", { x1: xb, y1: y + 6, x2: xb, y2: EJE, stroke: COL[i], "stroke-width": 1, "stroke-dasharray": "3 4", opacity: .6 }));
    });
    const juntos = ps.filter(p => t % p === 0).length;
    if (t === M) {
      svg.appendChild(el("circle", { cx: xDe(M), cy: EJE, r: 11, fill: "#EF6F6C" }));
      res.innerHTML = `<div class="clave teal"><strong>¡Coinciden otra vez en t = ${M}!</strong> ${M} es múltiplo de ${ps.join(", de ").replace(/, de ([^,]*)$/, " y de $1")}, y es el menor: <b>MCM(${nombre(ps)}) = ${M}</b>. ` +
        ps.map((p, i) => `${NOM[i]} dio ${M / p} saltos`).join("; ") + ".</div>";
      festejar("¡Se encontraron! 🎉"); parar();
    } else if (ps.length === 3 && juntos === 2) {
      res.innerHTML = `<p>En t = ${t} coinciden dos de los tres, pero falta el otro… ¡seguimos!</p>`;
    } else res.innerHTML = `<p>t = ${t}: pasa ${ps.map((p, i) => t % p === 0 ? NOM[i] : null).filter(Boolean).join(" y ")}.</p>`;
  }
  function parar() { if (timer) { clearInterval(timer); timer = null; } }
  document.getElementById("e-animar").onclick = () => { if (k >= eventos.length - 1 || !eventos.length) { if (!preparar()) return; } parar(); timer = setInterval(avanzar, Math.max(60, Math.min(650, 20000 / eventos.length))); };
  document.getElementById("e-paso").onclick = () => { if (!eventos.length || k >= eventos.length - 1) { if (!preparar()) return; } parar(); avanzar(); };
  document.getElementById("e-reiniciar").onclick = preparar;
  ["e-a", "e-b", "e-c"].forEach(id => document.getElementById(id).addEventListener("change", preparar));
  preparar();
}

/* ---------- desafío relámpago de MCM ---------- */
function iniciarDesafioMCM() {
  const enun = document.getElementById("dm-enun"); if (!enun) return;
  const fb = document.getElementById("dm-fb"); let par = [];
  const nuevo = () => {
    do { par = [al(2, 15), al(2, 20)]; } while (par[0] === par[1] || mcmL(par) > 120 || mcmL(par) === Math.max(...par));
    enun.textContent = `MCM(${nombre(par)}) = ?`; fb.textContent = ""; document.getElementById("dm-x").value = "";
  };
  document.getElementById("dm-nuevo").onclick = nuevo;
  document.getElementById("dm-ver").onclick = () => {
    const x = leer("dm-x", 1), M = mcmL(par);
    if (x === null) { fb.innerHTML = '<span class="error">Escribí un número natural.</span>'; return; }
    if (x === M) { fb.innerHTML = `<span class="ok">✔ ¡Correcto! MCM(${nombre(par)}) = ${M}.</span>`; festejar(FRASES[al(0, FRASES.length - 1)]); }
    else if (x % par[0] === 0 && x % par[1] === 0) fb.innerHTML = `<span class="error">${x} es múltiplo común, pero no el menor. Buscá uno más chico.</span>`;
    else fb.innerHTML = `<span class="error">${x} no es múltiplo de los dos. Revisá con las listas de múltiplos.</span>`;
  };
  nuevo();
}

/* ---------- embaldosador ---------- */
function iniciarEmbaldosador() {
  const svg = document.getElementById("b-svg"); if (!svg) return;
  const res = document.getElementById("b-res"), NS = "http://www.w3.org/2000/svg";
  const el = (t, a) => { const e = document.createElementNS(NS, t); for (const q in a) e.setAttribute(q, a[q]); return e; };
  function dibujar(L, W, s) {
    svg.innerHTML = "";
    const k = Math.min(500 / L, 320 / W), x0 = 30, y0 = 20, ancho = L * k, alto = W * k;
    const nx = Math.floor(L / s), ny = Math.floor(W / s);
    svg.appendChild(el("rect", { x: x0, y: y0, width: ancho, height: alto, fill: "#FDE2E1", stroke: "#1E3A5F", "stroke-width": 3 }));
    if (nx * ny <= 3000) {
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++)
        svg.appendChild(el("rect", { x: x0 + i * s * k, y: y0 + j * s * k, width: s * k, height: s * k, fill: (i + j) % 2 ? "#FFE7B3" : "#CDEDEC", stroke: "#1E3A5F", "stroke-width": .8 }));
    }
    const t1 = el("text", { x: x0 + ancho / 2, y: y0 + alto + 22, "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: "#1E3A5F" }); t1.textContent = L + " cm"; svg.appendChild(t1);
    const t2 = el("text", { x: x0 - 8, y: y0 + alto / 2, "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: "#1E3A5F", transform: `rotate(-90 ${x0 - 8} ${y0 + alto / 2})` }); t2.textContent = W + " cm"; svg.appendChild(t2);
    return [nx, ny];
  }
  function probar(sForzado) {
    const L = leer("b-l", 10), W = leer("b-w", 10);
    if (L === null || W === null || L > 900 || W > 900) { res.innerHTML = '<p class="error">Las medidas tienen que ser números naturales entre 10 y 900.</p>'; return; }
    const D = dcmL([L, W]);
    if (sForzado) document.getElementById("b-s").value = sForzado;
    const s = leer("b-s", 1);
    if (s === null || s > Math.min(L, W)) { res.innerHTML = '<p class="error">El lado de la baldosa tiene que ser un número natural que no supere el lado más corto del rectángulo.</p>'; return; }
    const [nx, ny] = dibujar(L, W, s);
    if (L % s === 0 && W % s === 0) {
      const mejor = s === D;
      res.innerHTML = `<div class="clave ${mejor ? "teal" : ""}"><strong>✔ Entran justas.</strong> ${s} divide a ${L} y a ${W}: es un divisor común. Hacen falta ${nx} · ${ny} = <b>${miles(nx * ny)} baldosas</b>. ` +
        (mejor ? `<b>¡Y es la más grande posible!</b> DCM(${L}; ${W}) = ${D}.` : `Pero hay baldosas más grandes que también entran justas… ¿cuál será la mayor?`) + "</div>";
      if (mejor) festejar("¡La baldosa más grande! 🧱");
    } else {
      const falla = [L % s ? `${L} : ${s} da resto ${L % s}` : "", W % s ? `${W} : ${s} da resto ${W % s}` : ""].filter(Boolean).join(" y ");
      res.innerHTML = `<p class="error">✘ No entran justas: ${falla}. La parte rosada quedaría sin cubrir (habría que cortar baldosas).</p>`;
    }
  }
  document.getElementById("b-probar").onclick = () => probar();
  document.getElementById("b-mejor").onclick = () => { const L = leer("b-l", 10), W = leer("b-w", 10); if (L && W && L <= 900 && W <= 900) probar(dcmL([L, W])); else probar(); };
  probar();
}

/* ---------- detectives de errores ---------- */
const CASOS = [
  { quien: "Juli", texto: "12 = 2² · 3 y 18 = 2 · 3². Para el MCM tomé los factores comunes con el menor exponente: MCM(12; 18) = 2 · 3 = 6.",
    ops: [["Usó la regla del DCM: para el MCM van los factores comunes y no comunes con el mayor exponente.", true], ["Factorizó mal el 12.", false], ["El MCM siempre es el producto de los números.", false]],
    expl: "MCM(12; 18) = 2² · 3² = 36. Además, 6 no puede ser múltiplo de 12: ¡es más chico!" },
  { quien: "Tomi", texto: "DCM(8; 15) = 0, porque 8 y 15 no tienen factores comunes.",
    ops: [["El DCM nunca es 0: el 1 divide a todos los números, así que DCM(8; 15) = 1.", true], ["Tendría que haber hecho 8 · 15 = 120.", false], ["8 y 15 sí tienen factores comunes.", false]],
    expl: "Cuando no hay factores primos comunes, el DCM es 1. Decimos que 8 y 15 son coprimos." },
  { quien: "Valen", texto: "MCM(4; 6) = 24, porque 4 · 6 = 24.",
    ops: [["24 es múltiplo común, pero no el menor: MCM(4; 6) = 12.", true], ["El MCM de 4 y 6 es 2.", false], ["Está bien: el MCM siempre es el producto.", false]],
    expl: "Multiplicar da un múltiplo común, pero no siempre el menor. Solo coincide cuando los números son coprimos (como 5 y 7)." },
  { quien: "Fran", texto: "Tengo 30 caramelos y 45 chupetines para armar la mayor cantidad de bolsitas iguales. MCM(30; 45) = 90, así que armo 90 bolsitas.",
    ops: [["Es un reparto: corresponde el DCM. Se arman 15 bolsitas.", true], ["Calculó mal el MCM: da 135.", false], ["Tendría que haber sumado 30 + 45.", false]],
    expl: "¡No se pueden armar 90 bolsitas con 75 golosinas! DCM(30; 45) = 15: cada bolsita lleva 2 caramelos y 3 chupetines." },
  { quien: "Ema", texto: "Una luz titila cada 6 segundos y otra cada 10. DCM(6; 10) = 2, así que vuelven a titilar juntas a los 2 segundos.",
    ops: [["Es un encuentro: corresponde el MCM. Titilan juntas a los 30 segundos.", true], ["El DCM de 6 y 10 es 3.", false], ["Titilan juntas a los 16 segundos (6 + 10).", false]],
    expl: "A los 2 segundos ninguna de las dos luces titiló todavía. MCM(6; 10) = 30." },
];
function iniciarDetective() {
  const cont = document.getElementById("detective"); if (!cont) return;
  const marc = document.getElementById("det-marcador"); let hechos = 0;
  cont.innerHTML = CASOS.map((c, i) => `<div class="caso" data-i="${i}"><h3>Caso ${i + 1} · ${c.quien} escribió:</h3><p>\"${c.texto}\"</p><p><b>¿Cuál es el error?</b></p>` +
    mezclar(c.ops.map((o, k) => ({ o, k }))).map(x => `<label class="opcion"><input type="radio" name="det${i}" value="${x.k}"> ${x.o[0]}</label>`).join("") +
    `<div class="fb" aria-live="polite"></div></div>`).join("");
  cont.querySelectorAll(".caso").forEach(div => {
    const c = CASOS[div.dataset.i], fb = div.querySelector(".fb");
    div.querySelectorAll("input").forEach(inp => inp.addEventListener("change", () => {
      const ok = c.ops[inp.value][1];
      div.querySelectorAll(".opcion").forEach(l => l.classList.remove("bien", "mal"));
      inp.closest(".opcion").classList.add(ok ? "bien" : "mal");
      if (ok) {
        fb.innerHTML = `<span class="ok">✔ ¡Caso resuelto!</span> ${c.expl}`;
        div.querySelectorAll("input").forEach(x => x.disabled = true);
        hechos++; marc.textContent = `Casos resueltos: ${hechos} de ${CASOS.length}`;
        if (hechos === CASOS.length) festejar("¡Detective experto! 🕵️");
      } else fb.innerHTML = '<span class="error">Mmm… esa no es la falla. Volvé a leer la resolución.</span>';
    }));
  });
  marc.textContent = `Casos resueltos: 0 de ${CASOS.length}`;
}

/* ---------- clasificador ¿MCM o DCM? ---------- */
const ENUNCIADOS = [
  ["Dos colectivos pasan cada 15 y cada 20 minutos. ¿Cuándo vuelven a pasar juntos?", "MCM"],
  ["Hay 36 globos rojos y 48 azules para armar ramos iguales, la mayor cantidad posible.", "DCM"],
  ["Se cortan dos sogas de 120 cm y 180 cm en trozos iguales, lo más largos posible.", "DCM"],
  ["Sofi entrena cada 3 días y Nico, cada 5. Hoy entrenaron juntos. ¿Cuándo vuelven a coincidir?", "MCM"],
  ["Un patio de 450 cm por 300 cm se cubre con baldosas cuadradas lo más grandes posible.", "DCM"],
  ["Los vasos vienen de a 10 y los platos de a 12. ¿Cuántos paquetes hay que comprar, como mínimo, para tener igual cantidad?", "MCM", "buscamos la menor cantidad que se puede armar con los dos tipos de paquete: un múltiplo común."],
  ["Tres faros destellan cada 8, 12 y 20 segundos. ¿Cuándo destellan juntos otra vez?", "MCM"],
  ["Se reparten 60 figuritas y 84 stickers en sobres iguales sin que sobre nada, la mayor cantidad de sobres.", "DCM"],
];
function iniciarClasificador() {
  const enun = document.getElementById("c-enun"); if (!enun) return;
  const fb = document.getElementById("c-fb"), marc = document.getElementById("c-marcador");
  let orden = [], i = 0, bien = 0, esperando = false;
  const mostrar = () => { enun.textContent = i < orden.length ? `${i + 1}. ${orden[i][0]}` : "¡Terminaste!"; };
  const empezar = () => { orden = mezclar(ENUNCIADOS); i = 0; bien = 0; esperando = false; fb.textContent = ""; marc.textContent = "Aciertos: 0 de 0"; mostrar(); };
  const responder = r => {
    if (esperando || i >= orden.length) return;
    const ok = r === orden[i][1];
    if (ok) bien++;
    fb.innerHTML = ok ? `<span class="ok">✔ ¡Bien! Es ${orden[i][1]}.</span>` : `<span class="error">✘ Es ${orden[i][1]}: ${orden[i][2] ? orden[i][2] : orden[i][1] === "MCM" ? "algo se repite y buscamos cuándo coincide." : "repartimos o cortamos en partes iguales."}</span>`;
    i++; marc.textContent = `Aciertos: ${bien} de ${i}`; esperando = true;
    setTimeout(() => { esperando = false; mostrar();
      if (i === orden.length) { fb.innerHTML += ` <b>Resultado final: ${bien} de ${orden.length}.</b>`; if (bien >= 7) festejar(bien === orden.length ? "¡Perfecto! 🌟" : "¡Muy bien! 😊"); } }, 1100);
  };
  document.getElementById("c-mcm").onclick = () => responder("MCM");
  document.getElementById("c-dcm").onclick = () => responder("DCM");
  document.getElementById("c-reiniciar").onclick = empezar;
  empezar();
}

/* ---------- diagrama de factores: por qué MCM · DCM = a · b ---------- */
function iniciarDiagrama() {
  const za = document.getElementById("f-za"); if (!za) return;
  const $ = id => document.getElementById(id), zm = $("f-zm"), zb = $("f-zb"), msj = $("f-msj"), res = $("f-res"), preg = $("f-preg");
  const EJ = [[12, 18], [36, 60], [8, 20], [8, 15]];
  let a = 12, b = 18, A = [], B = [], C = [], sel = null, cerrado = false;
  const prod = l => l.reduce((x, y) => x * y, 1);
  const lista = n => { const f = factorizar(n); return Object.keys(f).map(Number).sort((x, y) => x - y).flatMap(p => Array(f[p]).fill(p)); };
  const mult = l => l.length ? l.join(" · ") : "1";
  function ficha(zona, donde, p, i) {
    const e = document.createElement("button"); e.type = "button"; e.className = "ficha"; e.textContent = p; e.disabled = cerrado;
    if (donde === "m") e.setAttribute("aria-label", `Factor común ${p}. Tocá para separarlo`);
    else { e.setAttribute("aria-label", `Factor ${p} de ${donde === "a" ? a : b}`); e.setAttribute("aria-pressed", sel && sel.donde === donde && sel.i === i ? "true" : "false"); }
    e.onclick = () => tocar(donde, i); zona.appendChild(e);
  }
  function dibujar() {
    [za, zm, zb].forEach(z => { z.innerHTML = ""; });
    A.forEach((p, i) => ficha(za, "a", p, i)); C.forEach((p, i) => ficha(zm, "m", p, i)); B.forEach((p, i) => ficha(zb, "b", p, i));
    $("f-ta").textContent = `Solo de ${a}`; $("f-tb").textContent = `Solo de ${b}`;
  }
  function tocar(donde, i) {
    if (cerrado) return;
    if (donde === "m") { const p = C.splice(i, 1)[0]; A.push(p); B.push(p); A.sort((x, y) => x - y); B.sort((x, y) => x - y); sel = null; msj.textContent = `Separaste el ${p}: volvió una ficha a cada número.`; dibujar(); return; }
    if (!sel || sel.donde === donde) {
      sel = sel && sel.i === i ? null : { donde, i };
      msj.textContent = sel ? `Elegiste un ${(donde === "a" ? A : B)[i]} de ${donde === "a" ? a : b}. Buscá una ficha igual en ${donde === "a" ? b : a}.` : "";
      dibujar(); return;
    }
    const ia = donde === "a" ? i : sel.i, ib = donde === "b" ? i : sel.i;
    if (A[ia] === B[ib]) {
      const p = A[ia]; A.splice(ia, 1); B.splice(ib, 1); C.push(p); C.sort((x, y) => x - y);
      msj.innerHTML = `<span class="ok">✔ El ${p} es factor de los dos.</span> Va una sola ficha al medio.`;
    } else msj.innerHTML = `<span class="error">${A[ia]} y ${B[ib]} no son iguales: esas fichas no se juntan.</span>`;
    sel = null; dibujar();
  }
  function armar(x, y) {
    if (x !== undefined) { $("f-a").value = x; $("f-b").value = y; }
    const n = leer("f-a", 2), m = leer("f-b", 2);
    if (n === null || m === null || n > 200 || m > 200) { msj.innerHTML = '<span class="error">Escribí dos números naturales entre 2 y 200.</span>'; return; }
    a = n; b = m; A = lista(a); B = lista(b); C = []; sel = null; cerrado = false;
    preg.hidden = true; res.innerHTML = ""; $("f-listo").hidden = false; $("f-d").value = ""; $("f-m").value = "";
    msj.textContent = `${a} = ${mult(A)}; ${b} = ${mult(B)}. Tocá una ficha para empezar.`; dibujar();
  }
  $("f-listo").onclick = () => {
    const p = A.find(q => B.includes(q));
    if (p) { msj.innerHTML = `<span class="error">Todavía hay un ${p} de cada lado: ¡juntalos!</span>`; return; }
    cerrado = true; sel = null; dibujar(); preg.hidden = false; $("f-listo").hidden = true;
    msj.innerHTML = C.length ? '<span class="ok">✔ ¡Bien! Ya no quedan fichas iguales.</span>' : `<span class="ok">✔ ¡Bien! No hay fichas comunes: ${a} y ${b} son coprimos.</span> Cuando el medio queda vacío, el DCM es 1.`;
    $("f-d").focus();
  };
  $("f-ver").onclick = () => {
    const d = leer("f-d", 1), m = leer("f-m", 1), D = prod(C), T = prod(A) * D * prod(B);
    if (d === null || m === null) { res.innerHTML = '<p class="error">Completá los dos resultados con números naturales.</p>'; return; }
    if (d !== D || m !== T) {
      const e = [];
      if (d !== D) e.push("para el DCM, multiplicá solo las fichas del medio" + (C.length ? "" : " (si no hay ninguna, es 1)"));
      if (m !== T) e.push(m === a * b ? "para el MCM, contá las fichas del medio una sola vez" : "para el MCM, multiplicá todas las fichas del diagrama");
      res.innerHTML = `<p class="error">Revisá: ${e.join("; ")}.</p>`; return;
    }
    res.innerHTML = `<div class="clave teal"><strong>✔ DCM(${a}; ${b}) = ${mult(C)}${C.length > 1 ? " = " + D : ""} y MCM(${a}; ${b}) = ${mult(A.concat(C, B).sort((x, y) => x - y))}${A.length + B.length + C.length > 1 ? " = " + miles(T) : ""}</strong><br>` +
      `<b>¿Por qué MCM · DCM = a · b?</b> Para armar ${a} y ${b} por separado hacen falta todas las fichas, y las del medio se usan <b>dos veces</b>: una en cada número. El MCM usa todo el diagrama una vez y el DCM vuelve a usar el medio. Son las mismas fichas:<br>` +
      `MCM · DCM = ${miles(T)} · ${D} = <b>${miles(T * D)}</b> &nbsp;y&nbsp; a · b = ${a} · ${b} = <b>${miles(a * b)}</b></div>`;
    festejar("¡Diagrama resuelto! 🧩");
  };
  $("f-armar").onclick = () => armar();
  EJ.forEach(([x, y]) => { const e = document.createElement("button"); e.type = "button"; e.className = "btn sec"; e.textContent = `${x} y ${y}`; e.onclick = () => armar(x, y); $("f-ejemplos").appendChild(e); });
  armar();
}

function iniciarTema() {
  iniciarDiagrama();
  iniciarEncuentros();
  calculadora("m", "mcm");
  calculadora("d", "dcm");
  iniciarDesafioMCM();
  iniciarEmbaldosador();
  iniciarDetective();
  iniciarClasificador();
}
