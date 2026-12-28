/* tema.js · "Divisores bajo llave" (divisibilidad, 1° año). Usa fmt (con espacio de miles), al, mezclar, festejar y FRASES de comun.js. */

/* ---------- utilidades matemáticas ---------- */
const miles = n => fmt(n).replace(/\./g, "\u00a0");   // 7 290, igual que en las actividades
const divisores = n => { const d = []; for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i); return d; };
const esPrimo = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
function factorizar(n) { const f = []; let p = 2; while (n > 1) { let e = 0; while (n % p === 0) { n /= p; e++; } if (e) f.push([p, e]); p++; } return f; }
const conPotencias = f => f.map(([p, e]) => p + (e > 1 ? String(e).split("").map(c => SUP[c]).join("") : "")).join(" · ");
const sumaCifras = n => String(n).split("").reduce((s, c) => s + Number(c), 0);
const $ = id => document.getElementById(id);
function entero(id, min, max) {
  const el = $(id); if (!el) return null;
  const v = Number(el.value);
  return Number.isInteger(v) && v >= min && v <= max ? v : null;
}
const lista = arr => arr.length > 1 ? arr.slice(0, -1).map(miles).join(", ") + " y " + miles(arr[arr.length - 1]) : arr.map(miles).join("");

function iniciarTema() {
  multiploDivisor(); saltos(); rectangulos(); detector(); nueves(); contrarreloj(); criba(); arbol(); escape();
}

/* ---------- Inicio: ¿múltiplo o divisor? ---------- */
function multiploDivisor() {
  const b = $("md-ver"); if (!b) return;
  const ver = () => {
    const x = entero("md-a", 1, 100000), y = entero("md-b", 1, 100000), r = $("md-res");
    if (x === null || y === null) { r.innerHTML = '<p class="error">Escribí dos números naturales entre 1 y 100 000.</p>'; return; }
    const g = Math.max(x, y), c = Math.min(x, y), q = Math.floor(g / c), resto = g % c;
    let h = `<p>Dividimos el mayor por el menor: ${miles(g)} : ${miles(c)} = ${miles(q)}, con resto ${miles(resto)}.</p>`;
    if (x === y) h += `<div class="veredicto">${miles(x)} es múltiplo y divisor de sí mismo. ¡Todo número lo es!</div>`;
    else if (resto === 0) h += `<div class="veredicto">✅ ${miles(g)} es <b>múltiplo</b> de ${miles(c)}, y ${miles(c)} es <b>divisor</b> de ${miles(g)}, porque ${miles(c)} · ${miles(q)} = ${miles(g)}.</div>`;
    else h += `<div class="veredicto">❌ Ninguno es múltiplo del otro: la división no es exacta (sobran ${miles(resto)}).</div>`;
    r.innerHTML = h;
  };
  b.onclick = ver; ver();
}

/* ---------- Página 1: saltos del choique y del guanaco ---------- */
function saltos() {
  const b = $("sa-ver"); if (!b) return;
  const ver = () => {
    const a = entero("sa-a", 1, 20), c = entero("sa-b", 1, 20), h = entero("sa-h", 10, 100), res = $("sa-res"), recta = $("sa-recta");
    if (a === null || c === null || h === null) { res.innerHTML = '<span class="error">Los saltos van de 1 a 20 y el final, de 10 a 100.</span>'; recta.innerHTML = ""; return; }
    let html = "", comunes = [];
    for (let i = 0; i <= h; i++) {
      const ma = i % a === 0, mb = i % c === 0;
      if (ma && mb && i > 0) comunes.push(i);
      html += `<span class="${ma && mb ? "ab" : ma ? "a" : mb ? "b" : ""}">${i}</span>`;
    }
    recta.innerHTML = html;
    res.innerHTML = comunes.length
      ? `Sin contar el 0, coinciden en: <b>${lista(comunes)}</b>. Son múltiplos de ${a} y de ${c} a la vez. El primero es el <b>${comunes[0]}</b>.`
      : `Hasta el ${h} no coinciden (salvo en el 0). Probá con un final más grande.`;
  };
  b.onclick = ver; ver();
}

/* ---------- Página 1: rectángulos de baldosas ---------- */
function rectangulos() {
  const b = $("re-ver"); if (!b) return;
  const ver = () => {
    const n = entero("re-n", 1, 60), res = $("re-res"), dib = $("re-dib");
    if (n === null) { res.innerHTML = '<p class="error">Elegí una cantidad de baldosas entre 1 y 60.</p>'; dib.innerHTML = ""; return; }
    const d = divisores(n), pares = d.filter(x => x * x <= n).map(x => [x, n / x]);
    res.innerHTML = `<p>Pares de divisores: ${pares.map(([p, q]) => `<b>${p} · ${q}</b>`).join("; ")}.</p>
      <p class="resultado">Divisores de ${n}: ${lista(d)} (${d.length} divisor${d.length === 1 ? "" : "es"}).</p>
      <p>${n === 1 ? "El 1 tiene un solo divisor: no es primo ni compuesto." : d.length === 2 ? "✨ Solo se puede armar una fila: ¡" + n + " es un número <b>primo</b>!" : n + " es un número <b>compuesto</b>: tiene más de dos divisores."}</p>`;
    dib.innerHTML = pares.map(([f, c]) => {
      const cols = Math.max(f, c), filas = Math.min(f, c);
      return `<figure><div class="rect" style="grid-template-columns:repeat(${cols},var(--t))">${"<i></i>".repeat(n)}</div><figcaption>${filas} por ${cols}</figcaption></figure>`;
    }).join("");
  };
  b.onclick = ver; ver();
}

/* ---------- Página 2: detector de criterios ---------- */
function detector() {
  const b = $("dc-ver"); if (!b) return;
  const ver = () => {
    const n = entero("dc-n", 1, 999999999), out = $("dc-res"), s = $("dc-sum");
    if (n === null) { s.innerHTML = '<span class="error">Escribí un número natural de hasta 9 cifras.</span>'; out.innerHTML = ""; return; }
    const txt = String(n), u = Number(txt.slice(-1)), dos = Number(txt.slice(-2)), sc = sumaCifras(n);
    s.textContent = `Última cifra: ${u} · Dos últimas cifras: ${txt.length > 1 ? txt.slice(-2) : txt} · Suma de cifras: ${txt.split("").join(" + ")} = ${sc}`;
    const casos = [
      [2, u % 2 === 0, `termina en ${u}, ${u % 2 === 0 ? "que es par" : "que es impar"}`],
      [4, dos % 4 === 0, `sus dos últimas cifras forman ${dos}, que ${dos % 4 === 0 ? "es" : "no es"} múltiplo de 4`],
      [5, u === 0 || u === 5, `termina en ${u}`],
      [10, u === 0, `termina en ${u}`],
      [3, sc % 3 === 0, `la suma de cifras (${sc}) ${sc % 3 === 0 ? "es" : "no es"} múltiplo de 3`],
      [9, sc % 9 === 0, `la suma de cifras (${sc}) ${sc % 9 === 0 ? "es" : "no es"} múltiplo de 9`],
      [6, u % 2 === 0 && sc % 3 === 0, `${u % 2 === 0 ? "es" : "no es"} divisible por 2 y ${sc % 3 === 0 ? "es" : "no es"} divisible por 3`],
    ];
    out.innerHTML = casos.map(([k, si, por], i) =>
      `<div class="${si ? "si" : "no"}" style="animation-delay:${i * 0.08}s"><b>${si ? "✅" : "❌"} Divisible por ${k}</b><br>${si ? "Sí" : "No"}: ${por}.` +
      (si ? `<br><small>Comprobación: ${miles(n)} : ${k} = ${miles(n / k)}</small>` : "") + "</div>").join("");
  };
  b.onclick = ver; ver();
}

/* ---------- Página 2: la máquina de los nueves (por qué funcionan los criterios del 3 y del 9) ---------- */
function nueves() {
  const bA = $("mn-armar"); if (!bA) return;
  const dib = $("mn-dib"), msg = $("mn-msg"), bP = $("mn-paso");
  const NOMBRE = { 1000: "Cajas de 1 000", 100: "Cajas de 100", 10: "Cajas de 10", 1: "Alfajores sueltos" };
  let n = 243, paso = 0;
  const caja = v => v === 1 ? '<div class="cj"><span class="r">1</span></div>'
    : paso === 0 ? `<div class="cj"><span>${miles(v)}</span></div>`
    : `<div class="cj sep${paso >= 2 ? " ido" : ""}"><span class="g">${v - 1}</span><span class="r">1</span></div>`;
  const pintar = () => {
    const cif = String(n).split("").map(Number), sc = sumaCifras(n);
    dib.innerHTML = cif.map((c, i) => { const v = 10 ** (cif.length - 1 - i);
      return c ? `<div class="fila-c"><h4>${NOMBRE[v]}: ${c}</h4><div class="cs">${caja(v).repeat(c)}</div></div>` : ""; }).join("");
    const cuenta = cif.join(" + ") + " = " + sc, veces = (a, b) => `${miles(a)} : ${b} = ${miles(a / b)}`;
    msg.innerHTML = [
      `${miles(n)} alfajores en cajas. Tocá "Siguiente paso" para abrirlas.`,
      `Separamos cada caja en dos partes: lo que se reparte justo entre 9 y <b>1 que sobra</b>.`,
      `Repartimos los 9, 99 o 999. Quedan los verdes: <b>${cuenta}</b>. ¡Es la suma de las cifras!`,
      `${sc % 9 === 0 ? `✅ ${sc} es múltiplo de 9, entonces ${miles(n)} es divisible por 9 (${veces(n, 9)}) y también por 3.`
        : sc % 3 === 0 ? `${sc} es múltiplo de 3, pero no de 9: ${miles(n)} es divisible por 3 (${veces(n, 3)}) y no por 9.`
        : `❌ ${sc} no es múltiplo de 3: ${miles(n)} no es divisible por 3 ni por 9.`}`,
    ][paso];
    bP.disabled = paso === 3;
  };
  const armar = () => {
    const v = entero("mn-n", 10, 9999);
    if (v === null) { dib.innerHTML = ""; bP.disabled = true; msg.innerHTML = '<span class="error">Escribí un número natural entre 10 y 9 999.</span>'; return; }
    n = v; paso = 0; pintar();
  };
  bA.onclick = armar; bP.onclick = () => { if (paso < 3) { paso++; pintar(); } };
  document.querySelectorAll("[data-mn]").forEach(b => b.onclick = () => { $("mn-n").value = b.dataset.mn; armar(); });
  armar();
}

/* ---------- Página 2: contrarreloj ---------- */
function contrarreloj() {
  const bE = $("cr-empezar"); if (!bE) return;
  const bS = $("cr-si"), bN = $("cr-no"), preg = $("cr-preg"), fb = $("cr-fb"), reloj = $("cr-reloj"), pts = $("cr-puntos");
  let t = 0, puntos = 0, total = 0, actual = null, timer = null;
  const nueva = () => {
    const k = mezclar([2, 3, 4, 5, 6, 9, 10])[0];
    let n = al(100, 9999);
    if (Math.random() < 0.5) n = n - (n % k) || k * 20;   // la mitad de las veces, un múltiplo
    actual = { n, k, si: n % k === 0 };
    preg.textContent = `¿${miles(n)} es divisible por ${k}?`;
  };
  const responder = r => {
    if (!actual) return;
    total++;
    if (r === actual.si) { puntos++; fb.innerHTML = '<span class="ok">¡Bien!</span>'; }
    else fb.innerHTML = `<span class="error">No: ${miles(actual.n)} ${actual.si ? "sí" : "no"} es divisible por ${actual.k}.</span>`;
    pts.textContent = `Puntos: ${puntos}`; nueva();
  };
  const fin = () => {
    clearInterval(timer); timer = null; actual = null; bS.disabled = bN.disabled = true; bE.disabled = false;
    preg.textContent = `¡Tiempo! Acertaste ${puntos} de ${total}.`;
    const bien = puntos >= 10 && puntos >= total * 0.8;   // sin premio por responder al azar
    fb.innerHTML = bien ? "🏆 ¡Sos una máquina de criterios!" : puntos >= 10 ? "Muchos aciertos, pero también varios errores. Probá pensar cada criterio con calma." : "Repasá la tabla de criterios y volvé a intentarlo.";
    if (bien) festejar("¡Récord! 🏆");
  };
  bE.onclick = () => {
    t = 60; puntos = 0; total = 0; pts.textContent = "Puntos: 0"; fb.textContent = ""; reloj.textContent = "60 s";
    bS.disabled = bN.disabled = false; bE.disabled = true; nueva();
    timer = setInterval(() => { t--; reloj.textContent = t + " s"; if (t <= 0) fin(); }, 1000);
  };
  bS.onclick = () => responder(true); bN.onclick = () => responder(false);
}

/* ---------- Página 3: criba de Eratóstenes ---------- */
function criba() {
  const tab = $("cb-tablero"); if (!tab) return;
  const msg = $("cb-msg"), listaEl = $("cb-lista");
  let estado, p, botones;
  const pintar = () => botones.forEach((b, i) => {
    const n = i + 1; b.className = estado[n] === "x" ? "tachado" : estado[n] === "p" ? "primo" : "";
    b.setAttribute("aria-label", `${n}${estado[n] === "x" ? ", tachado" : estado[n] === "p" ? ", primo" : ""}`);
  });
  const armar = () => {
    estado = Array(101).fill(""); estado[1] = "x"; p = 1;
    tab.innerHTML = Array.from({ length: 100 }, (_, i) => `<button type="button">${i + 1}</button>`).join("");
    botones = [...tab.querySelectorAll("button")];
    botones.forEach((b, i) => b.onclick = () => { const n = i + 1; if (n === 1) return; estado[n] = estado[n] === "x" ? "" : "x"; pintar(); });
    pintar(); msg.textContent = "Empezamos: el 1 no es primo, por eso ya está tachado."; listaEl.textContent = "";
  };
  $("cb-paso").onclick = () => {
    let q = p + 1; while (!esPrimo(q)) q++;   // aunque el estudiante haya tachado un primo por error
    if (q > 10) {   // 11 · 11 = 121 > 100: lo que queda sin tachar es primo
      for (let n = 2; n <= 100; n++) if (esPrimo(n)) estado[n] = "p"; else estado[n] = "x";
      pintar(); const pr = []; for (let n = 2; n <= 100; n++) if (esPrimo(n)) pr.push(n);
      msg.textContent = "¡Listo! Como 11 · 11 = 121 es mayor que 100, todo lo que quedó sin tachar es primo.";
      listaEl.innerHTML = `Hay <b>${pr.length}</b> primos menores que 100: ${lista(pr)}.`; festejar("¡Criba completa! 🎉"); return;
    }
    p = q; estado[p] = "p";
    const tachados = [];
    for (let m = 2 * p; m <= 100; m += p) if (estado[m] !== "x") { estado[m] = "x"; tachados.push(m); }
    pintar(); botones[p - 1].classList.add("foco"); setTimeout(() => botones[p - 1].classList.remove("foco"), 900);
    msg.textContent = `El ${p} es primo. Tachamos sus múltiplos: ${tachados.length ? tachados.slice(0, 6).join(", ") + (tachados.length > 6 ? "…" : "") : "ya estaban todos tachados"}.`;
  };
  $("cb-comprobar").onclick = () => {
    const mal = []; for (let n = 2; n <= 100; n++) { const t = estado[n] === "x"; if (t === esPrimo(n)) mal.push(n); }
    msg.textContent = mal.length ? `Revisá estos números: ${mal.slice(0, 8).join(", ")}${mal.length > 8 ? "…" : ""} (${mal.length} en total).` : "¡Perfecto! Tachaste exactamente los compuestos.";
    if (!mal.length) festejar(FRASES[al(0, FRASES.length - 1)]);
  };
  $("cb-reiniciar").onclick = armar; armar();
}

/* ---------- Página 3: árbol de factores ---------- */
function arbol() {
  const bN = $("ar-nuevo"); if (!bN) return;
  const dib = $("ar-dib"), msg = $("ar-msg"), res = $("ar-res");
  let raiz = null;
  const hoja = n => ({ n, h: null });
  const pendiente = nodo => { if (!nodo.h) return esPrimo(nodo.n) ? null : nodo; return pendiente(nodo.h[0]) || pendiente(nodo.h[1]); };
  const dibujar = (nodo, act) => `<div class="nodo"><div class="val ${esPrimo(nodo.n) ? "primo" : ""} ${nodo === act ? "actual" : ""}">${nodo.n}</div>` +
    (nodo.h ? `<div class="hijos">${dibujar(nodo.h[0], act)}${dibujar(nodo.h[1], act)}</div>` : "") + "</div>";
  const hojas = nodo => nodo.h ? hojas(nodo.h[0]).concat(hojas(nodo.h[1])) : [nodo.n];
  const actualizar = () => {
    const act = pendiente(raiz); dib.innerHTML = dibujar(raiz, act);
    if (act) { res.textContent = ""; msg.innerHTML = `Partí el <b>${act.n}</b>: escribí un divisor distinto de 1 y de ${act.n}.`; }
    else {
      const hs = hojas(raiz).sort((a, b) => a - b);
      res.textContent = `${raiz.n} = ${hs.join(" · ")} = ${conPotencias(factorizar(raiz.n))}`;
      msg.innerHTML = "🌳 ¡Árbol terminado! Todas las hojas son primos."; festejar(FRASES[al(0, FRASES.length - 1)]);
    }
  };
  const partir = d => {
    const act = pendiente(raiz); if (!act) return;
    if (!Number.isInteger(d) || d <= 1 || d >= act.n || act.n % d) { msg.innerHTML = `<span class="error">${Number.isInteger(d) ? d : "Ese valor"} no sirve: tiene que ser divisor de ${act.n}, distinto de 1 y de ${act.n}.</span>`; return; }
    act.h = [hoja(d), hoja(act.n / d)]; $("ar-d").value = ""; actualizar();
  };
  bN.onclick = () => {
    const n = entero("ar-n", 4, 9999);
    if (n === null) { msg.innerHTML = '<span class="error">Elegí un número entre 4 y 9 999.</span>'; return; }
    if (esPrimo(n)) { msg.innerHTML = `<span class="error">${n} es primo: su árbol es una sola hoja. Probá con un número compuesto.</span>`; return; }
    raiz = hoja(n); actualizar();
  };
  $("ar-partir").onclick = () => partir(Number($("ar-d").value));
  $("ar-pista").onclick = () => { const act = pendiente(raiz); if (!act) return; let p = 2; while (act.n % p) p++; partir(p); };
  bN.onclick();
}

/* ---------- Página 4: escape room ---------- */
function escape() {
  const cands = [...document.querySelectorAll(".candado")]; if (!cands.length) return;
  // Los códigos se calculan con matemática (no están escritos en el sitio).
  const c1 = (() => { let n = 100; while (n % 2 || n % 3 || n % 5) n++; return n; })();
  const c2 = (() => { let s = 0; for (let n = 31; n < 50; n++) if (esPrimo(n)) s += n; return s; })();
  const c3 = divisores(60).length;
  const c4 = 2 ** 2 * 3 * 7 ** 2;
  const codigos = { 1: c1, 2: c2, 3: c3, 4: c4, 5: c1 + c2 + c3 + c4 };
  let abiertos = 0, inicio = null, timer = null;
  const bloquear = (c, si) => { c.classList.toggle("bloq", si); c.querySelectorAll("input,button").forEach(e => { e.disabled = si; }); };
  cands.forEach((c, i) => bloquear(c, i > 0));
  const arrancar = () => { if (!inicio) { inicio = Date.now(); timer = setInterval(tic, 1000); } };
  $("er-c1").addEventListener("input", arrancar);
  const crono = $("er-crono"), estado = $("er-estado");
  const tic = () => { const s = Math.floor((Date.now() - inicio) / 1000); crono.textContent = `⏱️ ${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
  document.querySelectorAll("[data-probar]").forEach(b => b.onclick = () => {
    const k = Number(b.dataset.probar), caja = cands[k - 1], fb = caja.querySelector(".fb");
    arrancar();
    const v = Number($("er-c" + k).value);
    if (!Number.isInteger(v) || $("er-c" + k).value === "") { fb.innerHTML = '<span class="error">Escribí un número.</span>'; return; }
    if (v !== codigos[k]) { fb.innerHTML = '<span class="error">🔒 Ese código no abre. Revisá tus cálculos o pedí una pista.</span>'; return; }
    if (caja.classList.contains("abierto")) return;
    caja.classList.add("abierto"); caja.querySelector(".ico").textContent = "🔓";
    if (k < 5) {
      abiertos++; estado.textContent = `Candados abiertos: ${abiertos} de 4`;
      fb.innerHTML = '<span class="ok">¡Abierto! Anotá el código y la justificación.</span>';
      if (abiertos === 4) bloquear(cands[4], false); else bloquear(cands[k], false);
      festejar(FRASES[al(0, FRASES.length - 1)]);
    } else {
      clearInterval(timer); tic();
      $("er-caja").textContent = "🏆"; $("er-caja").classList.add("abre");
      fb.innerHTML = `<span class="ok">¡Abrieron la caja fuerte! El código ${miles(v)} además es un número primo: no es divisible por ningún primo menor que 31 (y 31 · 31 = 961 ya es mayor). Tiempo: ${crono.textContent.replace("⏱️ ", "")}.</span>`;
      estado.textContent = "¡Caja abierta! 🏆"; festejar("¡Caja abierta! 🏆");
    }
  });
  document.querySelectorAll("[data-pista]").forEach(b => b.onclick = () => { cands[Number(b.dataset.pista) - 1].querySelector(".pista-er").hidden = false; });
  $("er-reiniciar").onclick = () => {
    clearInterval(timer); timer = null; inicio = null; abiertos = 0; crono.textContent = "⏱️ 00:00"; estado.textContent = "Candados abiertos: 0 de 4";
    cands.forEach((c, i) => { c.classList.remove("abierto"); bloquear(c, i > 0); c.querySelector(".fb").innerHTML = ""; c.querySelector("input").value = "";
      const p = c.querySelector(".pista-er"); if (p) p.hidden = true; c.querySelector(".ico").textContent = i === 4 ? "🧰" : "🔒"; });
    $("er-caja").textContent = "🧰"; $("er-caja").classList.remove("abre");
  };
}
