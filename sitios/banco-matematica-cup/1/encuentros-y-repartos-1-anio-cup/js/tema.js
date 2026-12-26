/* tema.js · Encuentros y repartos en Comodoro (CUP · 1° año). Usa fmt (con espacio en los miles), leer, al, mezclar, festejar y FRASES de comun.js. */
const $ = id => document.getElementById(id);
const num = n => fmt(n).replace(/\./g, "\u00a0"); // 1 000, como en el cuadernillo
const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = n => String(n).split("").map(c => SUPS[+c]).join("");
const ok = t => `<p class="ok">✔ ${t}</p>`, err = t => `<p class="error">✘ ${t}</p>`;
const mcd = (a, b) => (b ? mcd(b, a % b) : a);
const mcm = (a, b) => (a / mcd(a, b)) * b;
const divisores = n => { const d = []; for (let i = 1; i <= n; i++) if (n % i === 0) d.push(i); return d; };
function factorizar(n) { const f = {}; let p = 2; while (n > 1) { while (n % p === 0) { f[p] = (f[p] || 0) + 1; n /= p; } p++; } return f; }
const escribirF = f => Object.keys(f).map(p => f[p] > 1 ? `${p}${sup(f[p])}` : `${p}`).join(" · ") || "1";
function leerLista(id) {
  const v = $(id).value.split(/[,;\s]+/).filter(Boolean).map(Number);
  return v.length >= 2 && v.length <= 4 && v.every(x => Number.isInteger(x) && x >= 1 && x <= 10000) ? v : null;
}

/* ===== INICIO: buscador de divisores ===== */
function buscador() {
  if (!$("bd-ver")) return;
  const ir = () => {
    const n = leer("bd-n", 1);
    if (n === null || n > 1000) { $("bd-res").innerHTML = err("Escribí un número natural entre 1 y 1 000."); return; }
    const d = divisores(n), parejas = d.filter(x => x * x <= n).map(x => `${num(x)} · ${num(n / x)}`);
    const mult = Array.from({ length: 10 }, (_, k) => num(n * k));
    $("bd-res").innerHTML = `<p><b>Divisores de ${num(n)}</b> (${d.length}):</p><div class="chips">${d.map(x => `<span class="chip">${num(x)}</span>`).join("")}</div>
      <p>En parejas: ${parejas.join(" &nbsp;|&nbsp; ")}</p>
      <p><b>Primeros múltiplos de ${num(n)}:</b> ${mult.join(", ")}…</p>
      <p>${n === 1 ? "El 1 no es primo ni compuesto." : d.length === 2 ? "🧱 Tiene solo dos divisores: <b>es primo</b>." : "Tiene más de dos divisores: <b>es compuesto</b>."}</p>`;
  };
  $("bd-ver").onclick = ir; $("bd-n").addEventListener("keydown", e => { if (e.key === "Enter") ir(); }); ir();
}

/* ===== INICIO: contrarreloj de criterios ===== */
function contrarreloj() {
  if (!$("cc-empezar")) return;
  let t = 0, pts = 0, reloj = null, actual = null;
  const nueva = () => {
    const d = [2, 3, 4, 5, 6, 9, 10][al(0, 6)];
    const n = Math.random() < .5 ? d * al(12, 999) : al(100, 9999);
    actual = { n, d, si: n % d === 0 };
    $("cc-preg").textContent = `¿${num(n)} es divisible por ${d}?`;
  };
  const fin = () => {
    clearInterval(reloj); reloj = null; $("cc-si").disabled = $("cc-no").disabled = true;
    $("cc-preg").textContent = "¡Tiempo!";
    $("cc-fb").innerHTML = `<b>Lograste ${pts} aciertos.</b> ${pts >= 10 ? "¡Sos experta/o en criterios!" : "Repasá el cuadro de criterios y volvé a intentarlo."}`;
    if (pts >= 10) festejar("¡Crack de los criterios! 🔎");
  };
  const responder = si => {
    if (!actual) return;
    if (si === actual.si) { pts++; $("cc-puntos").textContent = "Aciertos: " + pts; $("cc-fb").innerHTML = ok("¡Bien!"); }
    else $("cc-fb").innerHTML = err(`${num(actual.n)} ${actual.si ? "sí" : "no"} es divisible por ${actual.d}.`);
    nueva();
  };
  $("cc-empezar").onclick = () => {
    clearInterval(reloj); t = 45; pts = 0; $("cc-puntos").textContent = "Aciertos: 0"; $("cc-fb").innerHTML = ""; $("cc-tiempo").textContent = "45 s";
    $("cc-si").disabled = $("cc-no").disabled = false; nueva();
    reloj = setInterval(() => { t--; $("cc-tiempo").textContent = t + " s"; if (t <= 0) fin(); }, 1000);
  };
  $("cc-si").onclick = () => responder(true); $("cc-no").onclick = () => responder(false);
}

/* ===== PRIMOS: criba de Eratóstenes ===== */
function criba() {
  if (!$("cr")) return;
  const estado = Array(101).fill(""); // "", "primo", "tachado"
  const pintar = () => {
    $("cr").innerHTML = Array.from({ length: 100 }, (_, k) => k + 1).map(n => `<button data-n="${n}" class="${estado[n]}" aria-label="${n}${estado[n] ? " " + estado[n] : ""}">${n}</button>`).join("");
    $("cr").querySelectorAll("button").forEach(b => b.onclick = () => tocar(+b.dataset.n));
  };
  const tocar = n => {
    if (n === 1) { estado[1] = "tachado"; $("cr-fb").innerHTML = "El 1 no es primo ni compuesto: lo tachamos."; pintar(); return; }
    if (estado[n] === "tachado") { $("cr-fb").innerHTML = err(`${n} ya está tachado: es múltiplo de un número menor.`); return; }
    if (estado[n] === "primo") return;
    const menorLibre = [...Array(n).keys()].slice(2).find(k => estado[k] === "");
    if (menorLibre) { $("cr-fb").innerHTML = err(`Primero tocá el ${menorLibre}, que es el menor número sin marcar.`); return; }
    estado[n] = "primo"; let c = 0;
    for (let m = 2 * n; m <= 100; m += n) if (estado[m] === "") { estado[m] = "tachado"; c++; }
    pintar();
    const sig = estado.findIndex((e, k) => k > 1 && e === "");
    if (sig < 0 || sig * sig > 100) {
      for (let k = 2; k <= 100; k++) if (estado[k] === "") estado[k] = "primo";
      pintar(); const total = estado.filter(e => e === "primo").length;
      $("cr-fb").innerHTML = ok(`¡Listo! El siguiente sin marcar es ${sig}, y ${sig}² = ${sig * sig} ya es mayor que 100. Entonces todos los que quedaron sin tachar son primos. Hay <b>${total}</b> primos menores que 100.`);
      festejar("¡Criba completa! 🕸️");
    } else $("cr-fb").innerHTML = ok(`${n} es primo. Se tacharon ${c} múltiplos nuevos. Tocá el siguiente número sin marcar.`);
  };
  $("cr-reiniciar").onclick = () => { estado.fill(""); $("cr-fb").innerHTML = ""; pintar(); };
  pintar();
}

/* ===== PRIMOS: árbol de factorización ===== */
function arbol() {
  if (!$("af-empezar")) return;
  let resto = 0, factores = [], n0 = 0, terminado = false;
  const empezar = () => {
    const n = leer("af-n", 2);
    $("af-pasos").innerHTML = ""; $("af-res").textContent = "";
    if (n === null || n > 10000) { $("af-res").innerHTML = err("Escribí un número natural entre 2 y 10 000."); resto = 0; return; }
    n0 = resto = n; factores = []; terminado = false;
    $("af-pasos").innerHTML = `<li>Empezamos con <b>${num(n)}</b>.</li>`;
  };
  const paso = () => {
    if (terminado) return;
    if (!resto) empezar();
    if (resto <= 1) return;
    let p = 2; while (resto % p) p++;
    factores.push(p); const antes = resto; resto /= p;
    $("af-pasos").insertAdjacentHTML("beforeend", `<li>${num(antes)} : <b>${p}</b> = ${num(resto)} ${resto === 1 ? "" : `(${p} es el menor primo que divide a ${num(antes)})`}</li>`);
    if (resto === 1) {
      const f = factorizar(n0);
      $("af-res").innerHTML = `${num(n0)} = ${factores.join(" · ")} = <b>${escribirF(f)}</b>`;
      if (factores.length === 1) $("af-res").innerHTML += " → ¡es primo!";
      terminado = true;
    }
  };
  $("af-n").addEventListener("input", () => { terminado = false; resto = 0; });
  $("af-empezar").onclick = empezar; $("af-paso").onclick = paso; empezar();
}

/* ===== MCM: laboratorio de encuentros (animación) ===== */
function encuentros() {
  if (!$("le-ir")) return;
  let t = 0, A = 12, B = 18, fin = 36, reloj = null;
  const W = () => $("le-pista").clientWidth - 40;
  const x = m => 20 + (m / fin) * W();
  const preparar = () => {
    A = leer("le-a", 2); B = leer("le-b", 2);
    if (A === null || B === null || A > 30 || B > 30) { $("le-res").innerHTML = err("Elegí frecuencias entre 2 y 30 minutos."); return false; }
    fin = mcm(A, B); t = 0; clearInterval(reloj); reloj = null;
    $("le-pista").innerHTML = `<div class="carril" style="top:48px"></div><div class="carril" style="top:110px"></div>
      <span style="position:absolute;left:12px;top:8px;font-weight:800;color:#B45309">Línea A · cada ${A} min</span>
      <span style="position:absolute;left:12px;top:70px;font-weight:800;color:#0E7C7B">Línea B · cada ${B} min</span>
      <span class="bus" id="le-ba" style="top:28px;left:${x(0) - 14}px">🚌</span><span class="bus" id="le-bb" style="top:90px;left:${x(0) - 14}px">🚍</span>`;
    $("le-res").innerHTML = ""; marcar(0); $("le-reloj").textContent = "7:00 · salen juntas";
    return true;
  };
  const marcar = m => {
    if (m % A === 0) $("le-pista").insertAdjacentHTML("beforeend", `<span class="marca" style="left:${x(m)}px;top:48px;background:#F59E0B" title="${m}"></span>`);
    if (m % B === 0) $("le-pista").insertAdjacentHTML("beforeend", `<span class="marca" style="left:${x(m)}px;top:110px;background:#0E7C7B" title="${m}"></span>`);
  };
  const hora = m => `${7 + Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
  const avanzar = () => {
    if (t >= fin) return;
    t++; $("le-ba").style.left = x(t) - 14 + "px"; $("le-bb").style.left = x(t) - 14 + "px"; marcar(t);
    const sa = t % A === 0, sb = t % B === 0;
    $("le-reloj").textContent = `${hora(t)} (minuto ${t})${sa && sb ? " · ¡salen juntas!" : sa ? " · sale la línea A" : sb ? " · sale la línea B" : ""}`;
    if (t === fin) {
      clearInterval(reloj); reloj = null;
      const fa = factorizar(A), fb = factorizar(B);
      $("le-res").innerHTML = `<div class="clave teal"><strong>¡Coinciden en el minuto ${fin}!</strong> (a las ${hora(fin)})<br>
        Múltiplos de ${A}: ${Array.from({ length: fin / A + 1 }, (_, k) => k * A).join(", ")}<br>
        Múltiplos de ${B}: ${Array.from({ length: fin / B + 1 }, (_, k) => k * B).join(", ")}<br>
        ${A} = ${escribirF(fa)} &nbsp;|&nbsp; ${B} = ${escribirF(fb)} → MCM (${A}; ${B}) = <b>${escribirF(factorizar(fin))} = ${fin}</b></div>`;
      festejar("¡Encuentro! 🚌🚍");
    }
  };
  $("le-ir").onclick = () => { if (!preparar()) return; reloj = setInterval(avanzar, Math.max(60, 4000 / fin)); };
  $("le-paso").onclick = () => { if (t === 0 || t >= fin || $("le-pista").innerHTML === "") { if (!preparar()) return; } clearInterval(reloj); reloj = null; avanzar(); };
  preparar();
}

/* ===== Calculadoras MCM / DCM ===== */
function calculadora(idIn, idBtn, idOut, tipo) {
  if (!$(idBtn)) return;
  const ir = () => {
    const v = leerLista(idIn);
    if (!v) { $(idOut).innerHTML = err("Escribí entre 2 y 4 números naturales (del 1 al 10 000), separados por coma."); return; }
    const fs = v.map(factorizar), primos = [...new Set(fs.flatMap(f => Object.keys(f).map(Number)))].sort((a, b) => a - b);
    const res = {}; let expl = [];
    primos.forEach(p => {
      const ex = fs.map(f => f[p] || 0);
      if (tipo === "mcm") { res[p] = Math.max(...ex); expl.push(`${p}: mayor exponente ${res[p]}`); }
      else if (ex.every(e => e > 0)) { res[p] = Math.min(...ex); expl.push(`${p}: es común, menor exponente ${res[p]}`); }
      else expl.push(`${p}: no es común a todos, no va`);
    });
    const valor = tipo === "mcm" ? v.reduce(mcm) : v.reduce(mcd);
    $(idOut).innerHTML = `<ol class="pasos"><li>${v.map((n, k) => `${num(n)} = ${escribirF(fs[k])}`).join(" &nbsp;|&nbsp; ")}</li><li>${expl.join("; ")}</li>
      <li>${tipo === "mcm" ? "MCM" : "DCM"} (${v.join("; ")}) = ${Object.keys(res).length ? escribirF(res) + " = " : ""}<b>${num(valor)}</b>${tipo === "dcm" && valor === 1 ? " → son coprimos" : ""}</li></ol>`;
  };
  $(idBtn).onclick = ir; ir();
}

/* ===== DCM: laboratorio de baldosas ===== */
function baldosas() {
  if (!$("lb-probar")) return;
  const dibujar = (a, b, l, encaja) => {
    const esc = Math.min(480 / a, 360 / b), W = a * esc, H = b * esc;
    let s = `<rect x="10" y="10" width="${W}" height="${H}" fill="#F3F4F6" stroke="#174A86" stroke-width="3"/>`;
    const na = Math.floor(a / l), nb = Math.floor(b / l), lim = 400;
    if (na * nb <= lim) for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++)
      s += `<rect x="${10 + i * l * esc}" y="${10 + j * l * esc}" width="${l * esc}" height="${l * esc}" fill="${(i + j) % 2 ? "#F59E0B" : "#FDE7B5"}" stroke="#fff" stroke-width="1.5"/>`;
    if (!encaja) {
      if (a % l) s += `<rect x="${10 + na * l * esc}" y="10" width="${(a % l) * esc}" height="${H}" fill="#FAD4D3" opacity=".9"/>`;
      if (b % l) s += `<rect x="10" y="${10 + nb * l * esc}" width="${W}" height="${(b % l) * esc}" fill="#FAD4D3" opacity=".9"/>`;
    }
    $("lb-svg").setAttribute("viewBox", `0 0 ${W + 20} ${H + 20}`); $("lb-svg").innerHTML = s;
  };
  const datos = () => {
    const a = leer("lb-a", 10), b = leer("lb-b", 10), l = leer("lb-l", 1);
    if (a === null || b === null || l === null || a > 900 || b > 900) { $("lb-res").innerHTML = err("Usá medidas entre 10 y 900 cm y un lado de baldosa natural."); return null; }
    return [a, b, l];
  };
  const probar = () => {
    const d = datos(); if (!d) return; const [a, b, l] = d;
    if (l > Math.min(a, b)) { $("lb-res").innerHTML = err("La baldosa es más grande que el patio."); return; }
    const encaja = a % l === 0 && b % l === 0;
    dibujar(a, b, l, encaja);
    $("lb-res").innerHTML = encaja
      ? ok(`Encaja: ${l} es divisor común de ${a} y ${b}. Hacen falta ${a / l} · ${b / l} = ${(a / l) * (b / l)} baldosas. ${l === mcd(a, b) ? "¡Y es la más grande posible! 🎉" : "¿Habrá una más grande?"}`)
      : err(`No encaja sin cortar: ${l} no divide ${a % l ? a : b} (quedan franjas rojas). Probá con otro divisor común.`);
    if (encaja && l === mcd(a, b)) festejar("¡Baldosa perfecta! 🧱");
  };
  $("lb-probar").onclick = probar;
  $("lb-mejor").onclick = () => { const d = datos(); if (!d) return; $("lb-l").value = mcd(d[0], d[1]); probar(); };
  probar();
}

/* ===== ¿MCM o DCM?: clasificador ===== */
const PROBLEMAS = [
  { q: "Dos alarmas suenan juntas; una cada 5 minutos y la otra cada 8. ¿Cuándo vuelven a sonar juntas?", t: "mcm", r: "MCM (5; 8) = 40: a los 40 minutos" },
  { q: "Con 24 rosas y 36 claveles se arman ramos iguales, la mayor cantidad posible, sin que sobre ninguna flor. ¿Cuántos ramos?", t: "dcm", r: "DCM (24; 36) = 12 ramos (2 rosas y 3 claveles cada uno)" },
  { q: "Un faro titila cada 6 segundos y otro cada 9. ¿Cada cuánto titilan juntos?", t: "mcm", r: "MCM (6; 9) = 18: cada 18 segundos" },
  { q: "Dos tablas de 120 cm y 150 cm se cortan en trozos iguales, lo más largos posible, sin que sobre. ¿Cuánto mide cada trozo?", t: "dcm", r: "DCM (120; 150) = 30: trozos de 30 cm" },
  { q: "Lu riega las plantas cada 4 días y les pone fertilizante cada 10. Hoy hizo las dos cosas. ¿Cuándo vuelve a coincidir?", t: "mcm", r: "MCM (4; 10) = 20: dentro de 20 días" },
  { q: "Un patio de 300 cm por 420 cm se cubre con baldosas cuadradas, las más grandes posibles, sin cortar. ¿Qué lado tienen?", t: "dcm", r: "DCM (300; 420) = 60: baldosas de 60 cm" },
  { q: "Dos ruedas dentadas engranadas tienen 12 y 20 dientes. ¿Después de cuántos dientes vuelven a la posición inicial?", t: "mcm", r: "MCM (12; 20) = 60 dientes" },
  { q: "Hay 42 chicos y 56 chicas para formar equipos mixtos iguales, la mayor cantidad posible. ¿Cuántos equipos?", t: "dcm", r: "DCM (42; 56) = 14 equipos (3 chicos y 4 chicas cada uno)" },
];
function clasificador() {
  if (!$("cl-mcm")) return;
  let orden = [], pos = 0, aciertos = 0;
  const mostrar = () => {
    if (pos >= orden.length) {
      $("cl-prob").textContent = `¡Terminaste! Acertaste ${aciertos} de ${orden.length} a la primera.`;
      if (aciertos >= 6) festejar("¡Gran clasificación! 🧭");
      return;
    }
    $("cl-prob").textContent = PROBLEMAS[orden[pos]].q;
  };
  let intento = 0;
  const elegir = tipo => {
    if (pos >= orden.length) return;
    const p = PROBLEMAS[orden[pos]];
    if (tipo === p.t) {
      if (intento === 0) aciertos++;
      $(p.t === "mcm" ? "cl-cmcm" : "cl-cdcm").insertAdjacentHTML("beforeend", `<div class="prob bien">${p.r}</div>`);
      $("cl-fb").innerHTML = ok(p.t === "mcm" ? "¡Sí! Es un encuentro: buscamos cuándo vuelven a coincidir." : "¡Sí! Es un reparto en partes iguales, lo más grandes posible.");
      pos++; intento = 0; mostrar();
    } else { intento++; $("cl-fb").innerHTML = err("Mirá de nuevo: ¿se repite algo y buscamos cuándo coincide, o repartimos en partes iguales?"); }
  };
  const reiniciar = () => { orden = mezclar([...PROBLEMAS.keys()]); pos = 0; aciertos = 0; intento = 0; $("cl-cmcm").innerHTML = $("cl-cdcm").innerHTML = $("cl-fb").innerHTML = ""; mostrar(); };
  $("cl-mcm").onclick = () => elegir("mcm"); $("cl-dcm").onclick = () => elegir("dcm"); $("cl-reiniciar").onclick = reiniciar;
  reiniciar();
}

/* ===== MCM y DCM: diagrama de factores ===== */
const PARES = [[20, 30], [24, 36], [8, 15], [60, 84], [45, 75], [16, 40], [14, 25], [18, 24]];
function diagrama() {
  if (!$("df-armar")) return;
  let A = 12, B = 18, fa = [], fb = [], fc = [], sel = null, k = 0, cerrado = false;
  const lista = n => { const f = factorizar(n); return Object.keys(f).flatMap(p => Array(f[p]).fill(+p)); };
  const prod = v => v.reduce((x, y) => x * y, 1);
  const chips = (v, lado) => v.map((p, i) => `<button class="fac${sel && sel.lado === lado && sel.i === i ? " sel" : ""}" data-lado="${lado}" data-i="${i}" aria-label="Factor ${p} de ${lado === "a" ? A : B}">${p}</button>`).join("");
  const pintar = () => {
    $("df-ta").textContent = `Solo de ${A}`; $("df-tb").textContent = `Solo de ${B}`;
    $("df-fa").innerHTML = chips(fa, "a"); $("df-fb").innerHTML = chips(fb, "b");
    $("df-fc").innerHTML = fc.map(p => `<span class="fac" style="display:inline-grid;place-items:center">${p}</span>`).join("");
    document.querySelectorAll(".dia button").forEach(b => b.onclick = () => tocar(b.dataset.lado, +b.dataset.i));
  };
  const tocar = (lado, i) => {
    if (cerrado) return;
    if (!sel || sel.lado === lado) { sel = { lado, i }; pintar(); return; }
    const ia = lado === "a" ? i : sel.i, ib = lado === "b" ? i : sel.i;
    sel = null;
    if (fa[ia] === fb[ib]) { const p = fa[ia]; fc.push(p); fa.splice(ia, 1); fb.splice(ib, 1); $("df-fbk").innerHTML = ok(`El ${p} está en los dos números: va una sola vez al centro.`); }
    else $("df-fbk").innerHTML = err(`${fa[ia]} y ${fb[ib]} son distintos: no forman pareja.`);
    pintar();
  };
  const armar = () => {
    const a = leer("df-a", 2), b = leer("df-b", 2);
    if (a === null || b === null || a > 500 || b > 500) { $("df-fbk").innerHTML = err("Escribí dos números naturales entre 2 y 500."); return; }
    A = a; B = b; fa = lista(A); fb = lista(B); fc = []; sel = null; cerrado = false;
    $("df-fbk").innerHTML = ""; $("df-res").innerHTML = ""; $("df-dcm").value = $("df-mcm").value = ""; $("df-calc").hidden = true; pintar();
  };
  $("df-armar").onclick = armar;
  $("df-otro").onclick = () => { [$("df-a").value, $("df-b").value] = PARES[k++ % PARES.length]; armar(); };
  $("df-listo").onclick = () => {
    const queda = fa.find(p => fb.includes(p));
    if (queda) { $("df-fbk").innerHTML = err(`Todavía hay un factor ${queda} de cada lado. Llevá esa pareja al centro.`); return; }
    cerrado = true; sel = null; pintar(); $("df-calc").hidden = false;
    $("df-fbk").innerHTML = ok(fc.length ? "¡Diagrama completo!" : `¡Diagrama completo! El centro quedó vacío: ${A} y ${B} son coprimos y su DCM es 1.`);
  };
  $("df-ver").onclick = () => {
    const d = leer("df-dcm", 1), m = leer("df-mcm", 1), D = prod(fc), M = D * prod(fa) * prod(fb);
    if (d === null || m === null) { $("df-res").innerHTML = err("Completá los dos resultados."); return; }
    if (d !== D || m !== M) { $("df-res").innerHTML = err(d !== D && m !== M ? "Revisá los dos productos." : d !== D ? "El MCM está bien. Revisá el DCM: multiplicá solo los factores del centro." : "El DCM está bien. Revisá el MCM: multiplicá todos los factores del diagrama, los del centro una sola vez."); return; }
    $("df-res").innerHTML = `<div class="clave teal"><strong>¡Muy bien!</strong><br>${num(A)} = ${escribirF(factorizar(A))} · ${num(B)} = ${escribirF(factorizar(B))}`.replace(" · " + num(B) + " =", " &nbsp;|&nbsp; " + num(B) + " =") + `<br>
      DCM = <b>${num(D)}</b>: los factores comunes, con su menor exponente.<br>MCM = <b>${num(M)}</b>: todos los factores, con su mayor exponente.<br>
      Mirá esto: DCM · MCM = ${num(D)} · ${num(M)} = ${num(D * M)}, igual que ${num(A)} · ${num(B)}. ¿Por qué pasa siempre?</div>`;
    festejar("¡Diagrama resuelto! ⭕");
  };
  armar();
}

function iniciarTema() {
  buscador(); contrarreloj(); criba(); arbol(); encuentros(); baldosas(); clasificador();
  diagrama();
  calculadora("cm-n", "cm-ir", "cm-res", "mcm"); calculadora("cd-n", "cd-ir", "cd-res", "dcm");
}
