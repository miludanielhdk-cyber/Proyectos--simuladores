/* tema.js · "Ecuaciones bajo llave" · Matemática 2° año (CUP)
   Simuladores: balanza con pesas y globos, resolvedor paso a paso, desafío relámpago,
   potencias y raíces, clasificador del conjunto solución, escape room con cronómetro y buscador de soluciones.
   Usa de comun.js: al, mezclar, festejar, FRASES. */

/* ---------- utilidades de escritura con enteros ---------- */
const $ = id => document.getElementById(id);
const N = v => (v < 0 ? "−" + Math.abs(v) : String(v));            // número con signo menos tipográfico
const P = v => (v < 0 ? "(" + N(v) + ")" : String(v));             // entre paréntesis si es negativo
function T(c, letra = "x") {                                       // término c·x escrito
  if (c === 1) return letra; if (c === -1) return "−" + letra; return N(c) + letra;
}
function suma(txt, v) {                                            // agrega el término v con su signo
  if (v === 0) return txt; if (txt === "") return N(v);
  return txt + (v < 0 ? " − " + Math.abs(v) : " + " + v);
}
function lado(c, k) {                                              // c·x + k
  let s = c === 0 ? "" : T(c); s = suma(s, k); return s === "" ? "0" : s;
}
function entero(id, min, max) {
  const el = $(id); if (!el) return null;
  const v = Number(el.value);
  if (!Number.isInteger(v) || v < min || v > max) { el.setAttribute("aria-invalid", "true"); return null; }
  el.removeAttribute("aria-invalid"); return v;
}
function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; }
function fraccion(num, den) {                                      // HTML de fracción apilada (simplificada)
  if (den < 0) { num = -num; den = -den; }
  const g = mcd(num, den); num = num / g; den = den / g;
  const signo = num < 0 ? "−" : ""; num = Math.abs(num);
  return `${signo}<span class="fr"><span>${num}</span><span>${den}</span></span>`;
}
/* Raíces como en la carpeta: la barra cubre todo el radicando (MathML) */
const raiz = (rad, n = 2) => { const r = String(rad) === "x" ? "<mi>x</mi>" : `<mtext>${rad}</mtext>`; return `<math class="mat" displaystyle="true">${n === 2 ? `<msqrt>${r}</msqrt>` : `<mroot><mrow>${r}</mrow><mn>${n}</mn></mroot>`}</math>`; };
const leerEntero = id => { const t = ($(id).value || "").trim().replace("−", "-"); return /^-?\d+$/.test(t) ? Number(t) : null; };

/* ---------- análisis de a·x + b = c·x + d ---------- */
function analizar(a, b, c, d) {
  const A = a - c, B = d - b;
  if (A === 0) return B === 0 ? { tipo: "inf" } : { tipo: "nin", motivo: "falsa" };
  if (B % A !== 0) return { tipo: "nin", motivo: "noentera", num: B, den: A };
  return { tipo: "una", x: B / A };
}

/* ============ 1. Balanza con pesas y globos (Inicio) ============ */
function dibujarBalanza(a, b, c, d) {
  const svg = $("bal-svg"); if (!svg) return;
  const objetos = (cajas, k) => [...Array(cajas).fill("c"), ...Array(Math.abs(k)).fill(k > 0 ? "p" : "g")];
  const plato = (lista, x0) => lista.map((o, i) => {
    const col = i % 7, fila = Math.floor(i / 7), x = x0 + col * 30, y = 120 - fila * 34;
    if (o === "c") return `<rect x="${x}" y="${y - 26}" width="26" height="26" rx="4" fill="#F59E0B" stroke="#174A86" stroke-width="2"/><text x="${x + 13}" y="${y - 8}" text-anchor="middle" font-weight="800" font-size="15" fill="#174A86">x</text>`;
    if (o === "p") return `<path d="M${x} ${y} h26 l-5 -22 h-16 z" fill="#174A86"/><text x="${x + 13}" y="${y - 6}" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">+1</text>`;
    return `<line x1="${x + 13}" y1="${y}" x2="${x + 13}" y2="${y - 16}" stroke="#64748B"/><circle cx="${x + 13}" cy="${y - 28}" r="12" fill="#0E7C7B"/><text x="${x + 13}" y="${y - 24}" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">−1</text>`;
  }).join("");
  svg.innerHTML = `<line x1="300" y1="140" x2="300" y2="215" stroke="#174A86" stroke-width="6"/><path d="M270 225 h60 l-30 -24 z" fill="#174A86"/>
    <line x1="40" y1="140" x2="560" y2="140" stroke="#174A86" stroke-width="6"/>
    <line x1="45" y1="124" x2="270" y2="124" stroke="#174A86" stroke-width="5"/><line x1="330" y1="124" x2="555" y2="124" stroke="#174A86" stroke-width="5"/>
    ${plato(objetos(a, b), 50)}${plato(objetos(c, d), 336)}
    <text x="150" y="250" text-anchor="middle" font-weight="800" fill="#174A86">Primer miembro</text><text x="450" y="250" text-anchor="middle" font-weight="800" fill="#174A86">Segundo miembro</text>`;
}
function iniciarBalanza() {
  if (!$("bal-svg")) return;
  const leerB = () => {
    const a = entero("bal-a", 1, 5), b = entero("bal-b", -9, 9), c = entero("bal-c", 0, 4), d = entero("bal-d", -9, 9);
    return [a, b, c, d].includes(null) ? null : [a, b, c, d];
  };
  const mostrar = () => {
    const v = leerB(); const out = $("bal-ec");
    if (!v) { out.innerHTML = '<span class="error">Revisá los valores: cajas a la izquierda de 1 a 5, a la derecha de 0 a 4 y números sueltos entre −9 y 9.</span>'; return; }
    const [a, b, c, d] = v; dibujarBalanza(a, b, c, d);
    out.textContent = `Ecuación: ${lado(a, b)} = ${lado(c, d)}`; $("bal-pasos").innerHTML = "";
  };
  ["bal-a", "bal-b", "bal-c", "bal-d"].forEach(id => $(id).addEventListener("input", mostrar));
  $("bal-resolver").addEventListener("click", () => {
    const v = leerB(); if (!v) return mostrar();
    const [a, b, c, d] = v, pasos = []; let B;
    const m = Math.min(a, c), der = c > a;                          // cajas que se pueden sacar de los dos platillos
    const pl = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
    let izq = a - m, dr = c - m;
    if (m > 0) pasos.push(`Sacamos ${pl(m, "caja", "cajas")} de cada platillo: ${lado(izq, b)} = ${lado(dr, d)}`);
    const suelto = der ? d : b, otro = der ? b : d;                 // número que acompaña a las cajas y número del otro platillo
    const r = analizar(a, b, c, d), A = Math.abs(a - c); B = otro - suelto;
    if (suelto !== 0) {
      const n = Math.abs(suelto), pos = suelto > 0;
      const sacar = pos ? otro >= n : otro <= -n;                   // ¿hay de ese objeto en los dos platillos?
      const nombre = pos ? pl(n, "pesa", "pesas") : pl(n, "globo", "globos"), contrario = pos ? pl(n, "globo", "globos") : pl(n, "pesa", "pesas");
      const eq = der ? `${N(B)} = ${lado(A, 0)}` : `${lado(A, 0)} = ${N(B)}`;
      pasos.push(`${sacar ? `Sacamos ${nombre} de cada platillo` : `Agregamos ${contrario} en cada platillo: cada ${pos ? "globo anula una pesa" : "pesa anula un globo"}`} (${pos ? "restamos" : "sumamos"} ${n} en los dos miembros): ${eq}`);
    }
    let fin;
    if (r.tipo === "inf") fin = `Quedó 0 = 0: la balanza está en equilibrio para cualquier valor de la caja. <b>S = ℤ</b> (infinitas soluciones).`;
    else if (r.motivo === "falsa") fin = `Las cajas se fueron y quedó 0 = ${N(B)}, que es falso. <b>S = ∅</b> (no hay solución).`;
    else if (r.motivo === "noentera") fin = `Repartimos en ${A} partes: x = ${fraccion(B, A)}, que no es un número entero. En ℤ, <b>S = ∅</b>.`;
    else {
      if (A !== 1) pasos.push(`Repartimos en ${A} partes iguales (dividimos por ${A}): x = ${N(r.x)}`);
      fin = `<b>x = ${N(r.x)}</b>. Verificación con x = ${N(r.x)}: el primer miembro vale ${N(a * r.x + b)} y el segundo, ${N(c * r.x + d)} ✔`;
    }
    $("bal-pasos").innerHTML = pasos.map(p => `<li>${p}</li>`).join("") + `<li>${fin}</li>`;
    if (r.tipo === "una") festejar(FRASES[al(0, FRASES.length - 1)]);
  });
  mostrar();
}

/* ============ 2. Resolvedor paso a paso (página 1) ============ */
function iniciarResolvedor() {
  if (!$("res-calc")) return;
  const tipo = $("res-tipo");
  const vista = () => { $("res-k-w").style.display = tipo.value === "par" ? "" : "none"; $("res-a-w").style.display = tipo.value === "par" ? "none" : ""; };
  tipo.addEventListener("change", () => { vista(); $("res-out").innerHTML = ""; });
  $("res-calc").addEventListener("click", () => {
    const out = $("res-out"), pasos = [];
    const c = entero("res-c", -20, 20), d = entero("res-d", -99, 99), b = entero("res-b", -99, 99);
    let a, bb, ecu;
    if (tipo.value === "par") {
      const k = entero("res-k", -12, 12);
      if ([k, b, c, d].includes(null) || k === 0) { out.innerHTML = '<p class="error">Escribí números enteros (k entre −12 y 12, distinto de 0; c entre −20 y 20; b y d entre −99 y 99).</p>'; return; }
      ecu = `${k === 1 ? "" : k === -1 ? "−" : N(k) + " · "}(x ${b < 0 ? "− " + -b : "+ " + b}) = ${lado(c, d)}`;
      a = k; bb = k * b;
      pasos.push(`Aplicamos la propiedad distributiva${k < 0 ? " (cuidado con los signos: " + N(k) + " · " + P(b) + " = " + N(k * b) + ")" : ""}: ${lado(a, bb)} = ${lado(c, d)}`);
    } else {
      a = entero("res-a", -20, 20);
      if ([a, b, c, d].includes(null)) { out.innerHTML = '<p class="error">Escribí números enteros (a y c entre −20 y 20; b y d entre −99 y 99).</p>'; return; }
      bb = b; ecu = `${lado(a, b)} = ${lado(c, d)}`;
    }
    if (c !== 0) pasos.push(`Restamos ${c < 0 ? "(" + T(c) + ")" : T(c)} en los dos miembros para juntar las x a la izquierda: ${lado(a - c, bb)} = ${N(d)}`);
    if (bb !== 0) pasos.push(`${bb > 0 ? "Restamos " + bb : "Sumamos " + -bb} en los dos miembros: ${lado(a - c, 0)} = ${N(d - bb)}`);
    const r = analizar(a, bb, c, d), A = a - c, B = d - bb;
    let fin;
    if (r.tipo === "inf") fin = `Quedó ${N(B)} = ${N(B)}, una igualdad siempre verdadera: es una <b>identidad</b>. <b>S = ℤ</b>.`;
    else if (r.motivo === "falsa") fin = `Las x se cancelaron y quedó 0 = ${N(B)}, que es falso. <b>S = ∅</b>.`;
    else if (r.motivo === "noentera") fin = `Dividimos por ${P(A)}: x = ${fraccion(B, A)}, que no es entero. En ℤ, <b>S = ∅</b>.`;
    else {
      if (A !== 1) pasos.push(`Dividimos por ${P(A)} en los dos miembros: x = ${N(B)} : ${P(A)} = ${N(r.x)}`);
      const izq = tipo.value === "par" ? a * (r.x + b) : a * r.x + b;
      fin = `<b>S = {${N(r.x)}}</b>. Verificación con x = ${N(r.x)}: primer miembro = ${N(izq)}; segundo miembro = ${N(c * r.x + d)} ✔`;
    }
    out.innerHTML = `<p class="resultado">${ecu}</p><ol class="pasos">${pasos.map(p => `<li>${p}</li>`).join("")}<li>${fin}</li></ol>`;
  });
  vista();
}

/* ---------- generador de ecuaciones con solución entera ---------- */
function noCero(a, b) { let v = 0; while (v === 0) v = al(a, b); return v; }
const factorPar = () => mezclar([-5, -4, -3, -2, -1, 2, 3, 4, 5])[0];   // número delante del paréntesis (el 1 no se escribe)
function generar(nivel) {
  const x = noCero(-9, 9);
  if (nivel === 1) { const a = noCero(-6, 6), b = noCero(-15, 15); return { ec: `${lado(a, b)} = ${N(a * x + b)}`, x }; }
  if (nivel === 2) { const k = factorPar(), p = noCero(-6, 6); return { ec: `${k === 1 ? "" : k === -1 ? "−" : N(k) + " · "}(x ${p < 0 ? "− " + -p : "+ " + p}) = ${N(k * (x + p))}`, x }; }
  let a = noCero(-7, 7), c = noCero(-7, 7); while (c === a) c = noCero(-7, 7);
  const b = al(-12, 12), d = (a - c) * x + b;
  return { ec: `${lado(a, b)} = ${lado(c, d)}`, x };
}

/* ============ 3. Desafío relámpago (página 1) ============ */
function iniciarRelampago() {
  if (!$("rel-ver")) return;
  let actual, racha = 0, listo = false;
  const nuevo = () => { listo = false; actual = generar(al(1, 3)); $("rel-ec").textContent = actual.ec; $("rel-x").value = ""; $("rel-fb").textContent = ""; };
  $("rel-ver").addEventListener("click", () => {
    if (listo) return;
    const v = leerEntero("rel-x"), fb = $("rel-fb");
    if (v === null) { fb.innerHTML = '<span class="error">Escribí un número entero (podés usar el signo menos).</span>'; return; }
    if (v === actual.x) { listo = true; racha++; fb.innerHTML = `<span class="ok">✔ ¡Correcto! x = ${N(v)}. Racha: ${racha}.</span>`; festejar(FRASES[al(0, FRASES.length - 1)]); const ya = actual; setTimeout(() => { if (actual === ya) nuevo(); }, 1400); }
    else { racha = 0; fb.innerHTML = `<span class="error">Todavía no. Reemplazá x por ${N(v)} en la ecuación: ¿los dos miembros dan lo mismo? Revisá los signos.</span>`; }
  });
  $("rel-x").addEventListener("keydown", e => { if (e.key === "Enter") $("rel-ver").click(); });
  $("rel-otro").addEventListener("click", nuevo);
  nuevo();
}

/* ============ 4. Potencias y raíces (página 2) ============ */
function iniciarPotencias() {
  if (!$("pot-calc")) return;
  const tipo = $("pot-tipo");
  const vista = () => { $("pot-p-w").style.display = tipo.value === "bin" ? "" : "none"; };
  tipo.addEventListener("change", () => { vista(); $("pot-out").innerHTML = ""; });
  const raizExacta = (k, n) => { const r = Math.round(Math.sign(k) * Math.pow(Math.abs(k), 1 / n)); return r ** n === k ? r : null; };
  $("pot-calc").addEventListener("click", () => {
    const k = entero("pot-k", -1000, 1000), out = $("pot-out");
    if (k === null) { out.innerHTML = '<p class="error">Escribí un número entero entre −1000 y 1000.</p>'; return; }
    let ec, txt, S = null;
    switch (tipo.value) {
      case "x2": ec = `x² = ${N(k)}`;
        if (k < 0) txt = "Ningún número elevado al cuadrado da negativo (una potencia de exponente par nunca es negativa). <b>S = ∅</b>.";
        else if (k === 0) { S = [0]; txt = "Solo 0² = 0. <b>S = {0}</b>."; }
        else { const r = raizExacta(k, 2); if (r === null) txt = `${k} no es un cuadrado perfecto: no hay solución entera. En ℤ, <b>S = ∅</b>.`; else { S = [-r, r]; txt = `${r}² = ${k} y (−${r})² = ${k}: hay <b>dos soluciones opuestas</b>. <b>S = {−${r}; ${r}}</b>.`; } }
        break;
      case "x3": ec = `x³ = ${N(k)}`;
        { const r = raizExacta(k, 3); if (r === null) txt = `${N(k)} no es un cubo perfecto: no hay solución entera. En ℤ, <b>S = ∅</b>.`; else { S = [r]; txt = `${P(r)}³ = ${N(k)}. Con exponente impar el signo se conserva: hay <b>una sola solución</b>. <b>S = {${N(r)}}</b>.`; } }
        break;
      case "r2": ec = `${raiz("x")} = ${N(k)}`;
        if (k < 0) txt = "La raíz cuadrada de un número nunca da negativa (por convención, el resultado es positivo o cero). <b>S = ∅</b>.";
        else { S = [k * k]; txt = `Elevamos al cuadrado los dos miembros: x = ${P(k)}² = ${k * k}. Verificación: ${raiz(k * k)} = ${k} ✔. <b>S = {${k * k}}</b>.`; }
        break;
      case "r3": ec = `${raiz("x", 3)} = ${N(k)}`;
        S = [k ** 3]; txt = `Elevamos al cubo los dos miembros: x = ${P(k)}³ = ${N(k ** 3)}. Verificación: ${raiz(N(k ** 3), 3)} = ${N(k)} ✔. <b>S = {${N(k ** 3)}}</b>.`;
        break;
      case "bin": {
        const p = entero("pot-p", -20, 20); if (p === null) { out.innerHTML = '<p class="error">Escribí p entero entre −20 y 20.</p>'; return; }
        if (p === 0) { out.innerHTML = '<p class="error">Con p = 0 queda x² = k: elegí esa forma o escribí otro valor de p.</p>'; return; }
        ec = `(x ${p < 0 ? "+ " + -p : "− " + p})² = ${N(k)}`;
        const r = k >= 0 ? raizExacta(k, 2) : null;
        if (k < 0) txt = "Un cuadrado nunca es negativo. <b>S = ∅</b>.";
        else if (r === null) txt = `${k} no es un cuadrado perfecto: no hay solución entera. En ℤ, <b>S = ∅</b>.`;
        else if (r === 0) { S = [p]; txt = `x ${p < 0 ? "+ " + -p : "− " + p} = 0, entonces x = ${N(p)}. <b>S = {${N(p)}}</b>.`; }
        else { S = [p - r, p + r]; txt = `x ${p < 0 ? "+ " + -p : "− " + p} = ${r} o x ${p < 0 ? "+ " + -p : "− " + p} = −${r}. Entonces x = ${N(p + r)} o x = ${N(p - r)}. <b>S = {${N(p - r)}; ${N(p + r)}}</b>.`; }
      }
    }
    out.innerHTML = `<p class="resultado">${ec}</p><div class="clave teal">${txt}</div>`;
    const fila = $("pot-fila"); if (!fila) return;
    const t = tipo.value, p = t === "bin" ? entero("pot-p", -20, 20) : 0, base = `(x ${p < 0 ? "+ " + -p : "− " + p})²`;
    const f = t === "x3" || t === "r3" ? x => x ** 3 : t === "bin" ? x => (x - p) ** 2 : x => x * x;
    const marca = x => t === "r2" || t === "r3" ? S && x === k : S && S.includes(x);
    const c0 = t === "bin" ? p : 0;                                 // la tabla queda centrada en el valor que da 0
    fila.innerHTML = Array.from({ length: 21 }, (_, i) => c0 + i - 10).map(x => `<span class="celda${marca(x) ? " on" : ""}"><b>${N(x)}</b><small>${N(f(x))}</small></span>`).join("");
    $("pot-fila-tit").textContent = { x2: "Cada número y su cuadrado (resaltadas las soluciones, si están en la tabla):", x3: "Cada número y su cubo (resaltada la solución, si está en la tabla):",
      r2: "Cada número y su cuadrado: debajo del número resaltado está el valor de x.", r3: "Cada número y su cubo: debajo del número resaltado está el valor de x.",
      bin: `Cada valor de x y el resultado de ${base} (resaltadas las soluciones, si están en la tabla):` }[t];
    if ((t === "r2" || t === "r3") && !Array.from({ length: 21 }, (_, i) => i - 10).some(marca)) $("pot-fila-tit").textContent = t === "r2" ? "Cada número y su cuadrado:" : "Cada número y su cubo:";
  });
  vista();
}

/* ============ 5. Clasificador del conjunto solución (página 3) ============ */
function iniciarClasificador() {
  if (!$("cla-ec")) return;
  let ronda = 0, puntos = 0, actual = null;
  const RONDAS = 10;
  const crear = () => {
    const t = mezclar(["una", "nin", "inf", "noent", "una", "nin", "inf"])[0];
    const k = noCero(-5, 5), p = noCero(-7, 7);
    const par = `${k === 1 ? "" : k === -1 ? "−" : N(k) + " · "}(x ${p < 0 ? "− " + -p : "+ " + p})`;
    if (t === "inf") return { ec: `${par} = ${lado(k, k * p)}`, r: "inf", exp: `Distributiva: ${lado(k, k * p)} = ${lado(k, k * p)}. Es una identidad: S = ℤ.` };
    if (t === "nin") { let q = al(-20, 20); while (q === k * p) q = al(-20, 20); return { ec: `${par} = ${lado(k, q)}`, r: "nin", exp: `Distributiva: ${lado(k, k * p)} = ${lado(k, q)}. Al restar ${P(k) === String(k) ? T(k) : "(" + T(k) + ")"} en los dos miembros queda ${N(k * p)} = ${N(q)}, falso: S = ∅.` }; }
    if (t === "noent") { const a = mezclar([2, 3, 4, 5])[0]; let b = al(-20, 20); while (b % a === 0) b = al(-20, 20); return { ec: `${T(a)} = ${N(b)}`, r: "nin", exp: `x = ${fraccion(b, a)}, que no es entero. En ℤ, S = ∅.` }; }
    const g = generar(3); return { ec: g.ec, r: "una", exp: `Al juntar las x queda una sola solución: x = ${N(g.x)}. S = {${N(g.x)}}.` };
  };
  const nueva = () => {
    $("cla-sig").hidden = true;
    if (ronda === RONDAS) { $("cla-ec").textContent = "¡Terminaste!"; $("cla-fb").innerHTML = `<div class="clave teal"><b>Puntaje final: ${puntos} de ${RONDAS}.</b> ${puntos >= 8 ? "¡Excelente ojo para el conjunto solución!" : "Revisá las explicaciones y volvé a jugar."}</div>`; if (puntos >= 8) festejar("¡Excelente!"); document.querySelectorAll(".cla-op").forEach(b => b.disabled = true); return; }
    actual = crear(); ronda++; $("cla-ec").textContent = actual.ec; $("cla-ronda").textContent = `Ronda ${ronda} de ${RONDAS} · Puntaje: ${puntos}`;
    $("cla-fb").innerHTML = ""; document.querySelectorAll(".cla-op").forEach(b => b.disabled = false);
  };
  document.querySelectorAll(".cla-op").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll(".cla-op").forEach(x => x.disabled = true);
    const ok = b.dataset.r === actual.r; if (ok) puntos++;
    $("cla-fb").innerHTML = `<p class="${ok ? "ok" : "error"}">${ok ? "✔ ¡Bien!" : "✘ No era esa."} ${actual.exp}</p>`;
    $("cla-ronda").textContent = `Ronda ${ronda} de ${RONDAS} · Puntaje: ${puntos}`;
    $("cla-sig").hidden = false; $("cla-sig").textContent = ronda === RONDAS ? "Ver mi puntaje ➜" : "Siguiente ecuación ➜"; $("cla-sig").focus({ preventScroll: true });
  }));
  $("cla-sig").addEventListener("click", nueva);
  $("cla-reiniciar").addEventListener("click", () => { ronda = 0; puntos = 0; nueva(); });
  nueva();
}

/* ============ 6. Escape room con cronómetro (página 4) ============ */
function iniciarEscape() {
  if (!$("esc-empezar")) return;
  let candados = [], actual = 0, pausa = false, inicio = 0, reloj = null, penal = 0, partida = 0;
  const armar = () => {
    const x1 = noCero(-9, 9), a1 = noCero(-6, 6), b1 = noCero(-15, 15);
    const x2 = noCero(-8, 8), k2 = factorPar(), p2 = noCero(-6, 6);
    const g3 = generar(3);
    const r4 = al(2, 9), m4 = noCero(-20, 20);
    const t5 = mezclar(["inf", "nin"])[0], k5 = al(2, 6), p5 = noCero(-5, 5), q5 = t5 === "inf" ? k5 * p5 : k5 * p5 + noCero(-4, 4);
    return [
      { ec: `${lado(a1, b1)} = ${N(a1 * x1 + b1)}`, x: x1, pista: "Primero deshacé la suma o la resta; después dividí por el número que multiplica a la x (¡con su signo!)." },
      { ec: `${k2 === 1 ? "" : k2 === -1 ? "−" : N(k2) + " · "}(x ${p2 < 0 ? "− " + -p2 : "+ " + p2}) = ${N(k2 * (x2 + p2))}`, x: x2, pista: "Podés dividir primero por el número de afuera del paréntesis, o aplicar la distributiva." },
      { ec: g3.ec, x: g3.x, pista: "Juntá todas las x en un miembro y los números en el otro." },
      { ec: `x² ${m4 < 0 ? "− " + -m4 : "+ " + m4} = ${N(r4 * r4 + m4)}`, x: -r4, extra: " (escribí la solución NEGATIVA)", pista: "Despejá x²: hay dos soluciones opuestas. El candado pide la negativa." },
      { ec: `${k5} · (x ${p5 < 0 ? "− " + -p5 : "+ " + p5}) = ${lado(k5, q5)}`, r: t5, pista: "Aplicá la distributiva y mirá qué pasa con las x: ¿lo que queda es verdadero o falso?" },
    ];
  };
  const tiempo = () => Math.floor((Date.now() - inicio) / 1000) + penal;
  const mmss = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const pintar = () => {
    $("esc-candados").innerHTML = candados.map((c, i) => {
      const abierto = i < actual, activo = i === actual;
      const cuerpo = !activo ? (abierto ? `<p class="ok">🔓 Abierto${c.x !== undefined ? ": x = " + N(c.x) : ""}</p>` : '<p>🔒 Cerrado</p>')
        : c.r ? `<div class="control"><button class="btn sec esc-op" data-r="una">Una solución</button><button class="btn sec esc-op" data-r="nin">Ninguna (S = ∅)</button><button class="btn sec esc-op" data-r="inf">Infinitas (S = ℤ)</button></div>`
        : `<div class="control"><label for="esc-x">x =</label><input id="esc-x" inputmode="numeric" style="width:90px;font:inherit;font-weight:800;text-align:center;padding:7px;border:2px solid var(--borde);border-radius:10px"><button class="btn navy" id="esc-ok">Probar código</button></div>`;
      return `<div class="candado${abierto ? " abierto" : ""}${activo ? " activo" : ""}"><h3>${abierto ? "🔓" : "🔒"} Candado ${i + 1}</h3><p class="resultado">${c.ec}</p>${c.r ? "<p>¿Cuántas soluciones tiene?</p>" : c.extra ? "<p>" + c.extra.trim() + "</p>" : ""}${cuerpo}${activo ? '<p class="esc-fb" aria-live="polite"></p>' : ""}</div>`;
    }).join("");
    const fb = document.querySelector(".esc-fb");
    const fallo = () => { if (pausa) return; penal += 15; fb.innerHTML = `<span class="error">✘ El candado no abre (+15 s). Pista: ${candados[actual].pista}</span>`; };
    const acierto = () => { if (pausa) return; pausa = true; actual++; festejar("🔓 ¡Abierto!"); const p = partida; setTimeout(() => { if (p !== partida) return; pausa = false; (actual === candados.length ? final : pintar)(); }, 900); };
    if ($("esc-ok")) {
      $("esc-ok").addEventListener("click", () => { if (pausa) return; const v = leerEntero("esc-x"); if (v === null) { fb.innerHTML = '<span class="error">Escribí un número entero.</span>'; return; } v === candados[actual].x ? acierto() : fallo(); });
      $("esc-x").addEventListener("keydown", e => { if (e.key === "Enter") $("esc-ok").click(); });
      $("esc-x").focus({ preventScroll: true });
    }
    document.querySelectorAll(".esc-op").forEach(b => b.addEventListener("click", () => b.dataset.r === candados[actual].r ? acierto() : fallo()));
  };
  const final = () => {
    pintar();
    const codigo = candados.slice(0, 4).reduce((s, c) => s + c.x, 0);
    $("esc-final").innerHTML = `<div class="clave"><strong>🚪 Puerta de la sala de control</strong><br>El código final es la <b>suma de las soluciones de los candados 1 a 4</b>.
      <div class="control"><label for="esc-cod">Código:</label><input id="esc-cod" inputmode="numeric" style="width:90px;font:inherit;font-weight:800;text-align:center;padding:7px;border:2px solid var(--borde);border-radius:10px"><button class="btn navy" id="esc-abrir">Abrir la puerta</button></div><p id="esc-fin-fb" aria-live="polite"></p></div>`;
    $("esc-abrir").addEventListener("click", () => {
      const v = leerEntero("esc-cod");
      if (v === null) { $("esc-fin-fb").innerHTML = '<span class="error">Escribí un número entero.</span>'; return; }
      if (v === codigo) { clearInterval(reloj); $("esc-abrir").disabled = true; $("esc-cod").disabled = true; $("esc-fin-fb").innerHTML = `<span class="ok">🎉 ¡Puerta abierta! Escaparon en ${mmss(tiempo())}. ¿Pueden bajar ese tiempo? Cada partida trae ecuaciones nuevas.</span>`; festejar("¡Escaparon! 🎉"); }
      else { penal += 15; $("esc-fin-fb").innerHTML = '<span class="error">✘ Código incorrecto (+15 s). Sumá con cuidado los cuatro resultados, respetando los signos.</span>'; }
    });
  };
  $("esc-empezar").addEventListener("click", () => {
    partida++; pausa = false; candados = armar(); actual = 0; penal = 0; inicio = Date.now(); $("esc-final").innerHTML = "";
    clearInterval(reloj); reloj = setInterval(() => { $("esc-reloj").textContent = "⏱️ " + mmss(tiempo()); }, 500);
    $("esc-empezar").textContent = "🔄 Nueva partida"; pintar();
  });
}

/* =================== Polinomios: {clave → coeficiente} ===================
   La clave de un monomio es el texto ordenado de letras con exponentes, por ejemplo "a1b2" o "x2"; "" es el término independiente. */
function clave(m) { return Object.keys(m).filter(k => m[k]).sort().map(k => k + m[k]).join(""); }
function desclave(k) { const m = {}; (k.match(/[a-z]\d+/g) || []).forEach(t => { m[t[0]] = +t.slice(1); }); return m; }
const Pol = {
  num: c => (c === 0 ? {} : { "": c }),
  letra: l => ({ [l + "1"]: 1 }),
  limpiar(p) { const r = {}; for (const k in p) if (Math.abs(p[k]) > 1e-9) r[k] = p[k]; return r; },
  suma(p, q) { const r = { ...p }; for (const k in q) r[k] = (r[k] || 0) + q[k]; return Pol.limpiar(r); },
  esc(p, c) { const r = {}; for (const k in p) r[k] = p[k] * c; return Pol.limpiar(r); },
  mult(p, q) {
    let r = {};
    for (const a in p) for (const b in q) {
      const m = desclave(a), n = desclave(b);
      for (const l in n) m[l] = (m[l] || 0) + n[l];
      r = Pol.suma(r, { [clave(m)]: p[a] * q[b] });
    }
    return r;
  },
  igual(p, q) { const d = Pol.suma(p, Pol.esc(q, -1)); return Object.keys(d).length === 0; },
  grado: k => Object.values(desclave(k)).reduce((s, e) => s + e, 0),
};
const supTxt = e => String(e).replace(/\d/g, d => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);
function monoTxt(k) { return Object.entries(desclave(k)).sort().map(([l, e]) => l + (e > 1 ? supTxt(e) : "")).join(""); }
/* Fracción apilada, como en la carpeta */
const frac = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
function numTxt(c) {
  const a = Math.abs(c);
  if (!Number.isInteger(a)) for (let d = 2; d <= 60; d++) if (Math.abs(a * d - Math.round(a * d)) < 1e-6) return frac(Math.round(a * d), d);
  return numDec(c);
}
function numDec(c) { return (Number.isInteger(c) ? fmt(Math.abs(c)) : fmt(Math.round(Math.abs(c) * 1000) / 1000)).replace(/\.(?=\d{3})/g, "\u00a0"); }
/* Polinomio → texto ordenado por grado: 3x² − 2x + 5 */
function polTxt(p) {
  const ks = Object.keys(p).sort((a, b) => Pol.grado(b) - Pol.grado(a) || a.localeCompare(b));
  if (!ks.length) return "0";
  return ks.map((k, i) => {
    const c = p[k], lit = monoTxt(k), abs = Math.abs(c);
    const cuerpo = lit ? (abs === 1 ? lit : numTxt(c) + lit) : numTxt(c);
    return (i === 0 ? (c < 0 ? "−" : "") : (c < 0 ? " − " : " + ")) + cuerpo;
  }).join("");
}

/* =================== Lector de expresiones (descenso recursivo) =================== */
function normalizar(s) {
  return String(s).replace(/[−–-]/g, "-").replace(/[·×]/g, "*").replace(/:/g, "÷").replace(/²/g, "^2").replace(/³/g, "^3")
    .replace(/\s+/g, "").toLowerCase();
}
function tokens(s) {
  const t = [], re = /(\d+(?:[.,]\d+)?)|([a-z])|([-+*÷/^()])/g;
  let m, fin = 0;
  while ((m = re.exec(s))) {
    if (m.index !== fin) throw new Error("No entiendo el símbolo \"" + s.slice(fin, m.index) + "\".");
    fin = re.lastIndex;
    if (m[1]) t.push({ t: "n", v: parseFloat(m[1].replace(",", ".")) });
    else if (m[2]) t.push({ t: "l", v: m[2] });
    else t.push({ t: m[3] === "/" ? "÷" : m[3] });
  }
  if (fin !== s.length) throw new Error("No entiendo el símbolo \"" + s.slice(fin) + "\".");
  return t;
}
function leerExpr(texto, letras = "abmnxy") {
  const s = normalizar(texto);
  if (!s) throw new Error("Escribí una expresión.");
  const T = tokens(s); let i = 0;
  const ver = () => T[i], toma = () => T[i++];
  function expr() {
    let p = termino();
    while (ver() && (ver().t === "+" || ver().t === "-")) { const op = toma().t, q = termino(); p = Pol.suma(p, op === "+" ? q : Pol.esc(q, -1)); }
    return p;
  }
  function termino() {
    let p = factor();
    for (;;) {
      const k = ver();
      if (!k) break;
      if (k.t === "*") { toma(); p = Pol.mult(p, factor()); }
      else if (k.t === "÷") {
        toma(); const q = factor(), ks = Object.keys(q);
        if (ks.length !== 1 || ks[0] !== "" ) throw new Error("Solo se puede dividir por un número distinto de 0.");
        p = Pol.esc(p, 1 / q[""]);
      }
      else if (k.t === "n" || k.t === "l" || k.t === "(") p = Pol.mult(p, factor()); // multiplicación implícita: 2x, 3(x+1)
      else break;
    }
    return p;
  }
  function factor() {
    const k = ver();
    if (k && k.t === "-") { toma(); return Pol.esc(factor(), -1); }
    if (k && k.t === "+") { toma(); return factor(); }
    return potencia();
  }
  function potencia() {
    let base = atomo();
    while (ver() && ver().t === "^") {
      toma(); const e = toma();
      if (!e || e.t !== "n" || !Number.isInteger(e.v) || e.v < 0 || e.v > 6) throw new Error("El exponente tiene que ser un número natural chico.");
      let r = Pol.num(1); for (let j = 0; j < e.v; j++) r = Pol.mult(r, base); base = r;
    }
    return base;
  }
  function atomo() {
    const k = toma();
    if (!k) throw new Error("La expresión está incompleta.");
    if (k.t === "n") return Pol.num(k.v);
    if (k.t === "l") { if (!letras.includes(k.v)) throw new Error((letras.length === 1 ? "Usá solo la letra " : "Usá solo las letras ") + letras.split("").join(", ") + "."); return Pol.letra(k.v); }
    if (k.t === "(") { const p = expr(); if (!ver() || toma().t !== ")") throw new Error("Falta cerrar un paréntesis."); return p; }
    throw new Error("Hay un signo fuera de lugar.");
  }
  const r = expr();
  if (i < T.length) throw new Error("Hay algo de más al final o falta un signo.");
  return r;
}
function valor(p, vals) {
  let s = 0;
  for (const k in p) { let t = p[k]; const m = desclave(k); for (const l in m) t *= Math.pow(vals[l], m[l]); s += t; }
  return Math.round(s * 1e6) / 1e6;
}
/* Vista en vivo: muestra lo que se escribe como en la carpeta (fracciones apiladas y exponentes). Admite expresiones incompletas. */
function vistaExpr(texto) {
  const s = String(texto).replace(/[&<>"]/g, "").replace(/\s+/g, "").replace(/[-–]/g, "−").replace(/[*×]/g, "·").replace(/÷/g, "/")
    .replace(/\^(\d+)/g, (m, d) => supTxt(d)).replace(/\^/g, "");
  let i = 0;
  const sup = () => { let e = ""; while (/[⁰¹²³⁴⁵⁶⁷⁸⁹]/.test(s[i] || "")) e += s[i++]; return e; };
  function atomo() { // número, letra o paréntesis, con su exponente
    if (s[i] === "(") {
      i++; const d = lista(true); let c = ""; if (s[i] === ")") { c = ")"; i++; }
      const e = sup(); return { h: "(" + d + c + e, solo: e || !c ? null : d };
    }
    let t = ""; if (/[\d.,]/.test(s[i])) while (/[\d.,]/.test(s[i] || "")) t += s[i++]; else t = s[i++];
    return { h: t + sup() };
  }
  function lista(dentro) {
    let o = "", run = [];
    const vaciar = () => { o += run.map(a => a.h).join(""); run = []; };
    while (i < s.length && !(dentro && s[i] === ")")) {
      const c = s[i];
      if (/[+−·:=]/.test(c)) { vaciar(); i++; o += o === "" && c === "−" ? "−" : ` ${c} `; }
      else if (c === "/") {
        i++; const num = !run.length ? "□" : run.length === 1 && run[0].solo ? run[0].solo : run.map(a => a.h).join("");
        const d = i < s.length && !/[+−·:=)\/]/.test(s[i]) ? atomo() : { h: "□" };
        run = [{ h: frac(num, d.solo || d.h) }];
      }
      else if (c === ")") { i++; run.push({ h: ")" }); }
      else run.push(atomo());
    }
    vaciar(); return o;
  }
  return lista(false);
}
const TECLAS = [["−", "−"], ["·", " · "], ["(", "("], [")", ")"], ["²", "²", "al cuadrado"], ["³", "³", "al cubo"]];
const T_FRAC = [frac("□", "□"), "/", "fracción"];
/* Agrega debajo del campo los botones de símbolos y (si no se pasa otra función de vista) el recuadro con la ecuación como en la carpeta */
function conectarVista(id, conFraccion, vista) {
  const inp = document.getElementById(id); if (!inp) return;
  const tec = document.createElement("div"); tec.className = "teclas"; tec.setAttribute("role", "group"); tec.setAttribute("aria-label", "Botones de símbolos");
  (conFraccion ? TECLAS.concat([T_FRAC]) : TECLAS).forEach(([ver, ins, nombre]) => {
    const b = document.createElement("button"); b.type = "button"; b.innerHTML = nombre && ver.length === 1 ? "□" + ver : ver; if (nombre) b.setAttribute("aria-label", nombre);
    b.onclick = () => { inp.setRangeText(ins, inp.selectionStart, inp.selectionEnd, "end"); inp.focus(); inp.dispatchEvent(new Event("input")); };
    tec.appendChild(b);
  });
  const fila = inp.closest(".control"); fila.after(tec);
  if (vista) { inp.addEventListener("input", vista); return; }
  const v = document.createElement("div"); v.className = "vista-ec"; v.id = id + "-vista"; tec.after(v);
  const pintar = () => { v.innerHTML = vistaExpr(inp.value) || '<span class="leyenda">Acá vas a ver tu ecuación como en la carpeta.</span>'; };
  inp.addEventListener("input", pintar); pintar();
}
const escribir = (inp, t) => { inp.value = t; inp.dispatchEvent(new Event("input")); };
const menos = n => fmt(n).replace("-", "−");
const fb = (el, ok, txt) => { el.innerHTML = `<span class="${ok ? "ok" : "error"}">${txt}</span>`; };


/* ============ 7. Buscador de soluciones (página 3) ============ */
const EJ_BUS = ["4x − 1 = 2x + 9", "3x − 6 = 3x + 2", "2 · (x + 3) = 2x + 6", "2x = 7", "x² = 64", "x³ = x"];
/* Coeficientes enteros de p (en x), del término independiente al de mayor grado */
function coefEnteros(p) {
  const g = Object.keys(p).reduce((m, k) => Math.max(m, Pol.grado(k)), 0), c = Array.from({ length: g + 1 }, (_, e) => p[e ? "x" + e : ""] || 0);
  for (let m = 1; m <= 5000; m++) if (c.every(v => Math.abs(v * m - Math.round(v * m)) < 1e-6)) return c.map(v => Math.round(v * m));
  throw new Error("Usá números enteros o fracciones sencillas.");
}
/* Todas las soluciones enteras: cualquier raíz entera divide al primer coeficiente no nulo */
function raicesEnteras(c) {
  const val = x => c.reduceRight((s, a) => s * BigInt(x) + BigInt(a), 0n), S = new Set();
  const j = c.findIndex(a => a !== 0); if (j > 0) S.add(0);
  const t = Math.abs(c[j]); if (t > 1e9) throw new Error("Probá con números más chicos.");
  for (let q = 1; q * q <= t; q++) if (t % q === 0) [q, -q, t / q, -t / q].forEach(x => { if (val(x) === 0n) S.add(x); });
  return [...S].sort((a, b) => a - b);
}
function resolverEcuacion(texto) {
  const partes = String(texto).split("=");
  if (partes.length !== 2) throw new Error("Escribí una ecuación con un solo signo igual, por ejemplo 2x + 3 = 11.");
  const lee = (t, n) => { try { return leerExpr(t, "x"); } catch (e) { throw new Error(`${n} miembro: ${e.message}`); } };
  const p = lee(partes[0], "Primer"), q = lee(partes[1], "Segundo"), d = Pol.suma(p, Pol.esc(q, -1));
  if (!Object.keys(p).concat(Object.keys(q)).some(k => k)) throw new Error("Falta la incógnita: escribí una x en algún miembro.");
  const grado = Object.keys(d).reduce((m, k) => Math.max(m, Pol.grado(k)), 0), c = coefEnteros(d);
  if (!Object.keys(d).length) return { p, q, d, grado, tipo: "inf" };
  if (grado === 0) return { p, q, d, grado, tipo: "nin", S: [] };
  const S = raicesEnteras(c); return { p, q, d, grado, c, tipo: S.length ? "alg" : "nin", S };
}
function iniciarBuscador() {
  const inp = $("bus-ec"); if (!inp) return;
  let r = null, centro = 0;
  const num = v => (v < 0 ? "−" : "") + numTxt(v), limpiar = () => { r = null; $("bus-tabla").innerHTML = ""; $("bus-res").innerHTML = ""; $("bus-mover").hidden = true; };
  const tabla = () => {
    const filas = Array.from({ length: 11 }, (_, i) => centro - 5 + i).map(x => [x, valor(r.p, { x }), valor(r.q, { x }), valor(r.d, { x })]);
    $("bus-tabla").innerHTML = `<div style="overflow-x:auto"><table class="tabla-eq"><caption>Enteros de ${N(centro - 5)} a ${N(centro + 5)}</caption><thead><tr><th>x</th><th>Primer miembro</th><th>Segundo miembro</th><th>Diferencia</th></tr></thead><tbody>` +
      filas.map(f => `<tr${f[3] === 0 ? ' class="si"' : ""}><td>${N(f[0])}</td><td>${num(f[1])}</td><td>${num(f[2])}</td><td>${f[3] === 0 ? "0 ✔" : num(f[3])}</td></tr>`).join("") + "</tbody></table></div>";
  };
  const armar = () => {
    limpiar();
    try { r = resolverEcuacion(inp.value); } catch (e) { $("bus-res").innerHTML = `<p class="error">${e.message}</p>`; return; }
    centro = 0; tabla(); $("bus-mover").hidden = false;
  };
  const conjunto = () => {
    if (!r) return;
    const red = `Reducimos cada miembro: <b>${polTxt(r.p)} = ${polTxt(r.q)}</b>. `, lista = r.S ? r.S.map(N) : []; let t;
    if (r.tipo === "inf") t = `Los dos miembros son la misma expresión: es una <b>identidad</b> y la diferencia es siempre 0. <b>S = ℤ</b> (infinitas soluciones).`;
    else if (r.grado === 0) t = `Las x se cancelan y la diferencia es siempre ${num(valor(r.d, { x: 0 }))}, nunca 0: los miembros no se igualan con ningún número. <b>S = ∅</b>.`;
    else if (r.grado === 1 && r.tipo === "nin") {
      const v = -r.c[0] / r.c[1], piso = Math.floor(v);
      t = `La única solución es x = ${fraccion(-r.c[0], r.c[1])}, que está entre ${N(piso)} y ${N(piso + 1)}: la diferencia cambia de signo entre esos dos enteros, pero en ninguno vale 0. En ℤ, <b>S = ∅</b>.`;
    }
    else if (r.tipo === "nin") t = `Ningún entero iguala los dos miembros. En ℤ, <b>S = ∅</b>.`;
    else t = `${lista.length === 1 ? "Hay una sola solución entera" : `Hay ${lista.length} soluciones enteras`}. <b>S = {${lista.join("; ")}}</b>.` +
      (r.S.some(x => Math.abs(x - centro) > 5) ? ` ${lista.length === 1 ? "No se ve" : "No se ven todas"} en esta parte de la tabla: usá los botones para llegar.` : "");
    $("bus-res").innerHTML = `<div class="clave teal"><strong>Conjunto solución en ℤ</strong><br>${red}${t}</div>`;
  };
  EJ_BUS.forEach(e => { const b = document.createElement("button"); b.type = "button"; b.textContent = e; b.onclick = () => { escribir(inp, e); armar(); }; $("bus-ej").appendChild(b); });
  conectarVista("bus-ec"); inp.addEventListener("input", limpiar);
  inp.addEventListener("keydown", e => { if (e.key === "Enter") armar(); });
  $("bus-ver").onclick = armar; $("bus-s").onclick = conjunto;
  $("bus-menos").onclick = () => { centro = Math.max(centro - 11, -99); tabla(); }; $("bus-mas").onclick = () => { centro = Math.min(centro + 11, 99); tabla(); };
  armar();
}

function iniciarTema() {
  iniciarBalanza(); iniciarResolvedor(); iniciarRelampago(); iniciarPotencias(); iniciarClasificador(); iniciarEscape(); iniciarBuscador();
}
