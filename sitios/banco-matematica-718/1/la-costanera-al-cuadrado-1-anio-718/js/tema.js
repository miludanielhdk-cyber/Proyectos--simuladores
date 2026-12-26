/* tema.js · La costanera al cuadrado (generado por content.py) */
const DETECTIVE = [{"nivel": 1, "pasos": ["(3 + 2)²", "3² + 2²", "9 + 4", "13"], "mal": 1, "exp": "La potencia no se distribuye en una suma: primero se resuelve el paréntesis. (3 + 2)² = 5² = 25."}, {"nivel": 1, "pasos": ["2³ · 2²", "2⁶", "64"], "mal": 1, "exp": "En el producto de igual base los exponentes se suman: 2³ · 2² = 2⁵ = 32."}, {"nivel": 1, "pasos": ["5³ + 1", "15 + 1", "16"], "mal": 1, "exp": "5³ no es 5 · 3: es 5 · 5 · 5 = 125. Bien: 125 + 1 = 126."}, {"nivel": 1, "pasos": ["(2²)³ + 4", "2⁵ + 4", "32 + 4", "36"], "mal": 1, "exp": "En la potencia de potencia los exponentes se multiplican: (2²)³ = 2⁶ = 64. Bien: 64 + 4 = 68."}, {"nivel": 2, "pasos": ["√(36 + 64)", "6 + 8", "14"], "mal": 1, "exp": "La raíz no se distribuye en una suma: √(36 + 64) = √100 = 10."}, {"nivel": 2, "pasos": ["∛27 + √16", "9 + 4", "13"], "mal": 1, "exp": "∛27 = 3, porque 3³ = 27 (no se divide por 3). Bien: 3 + 4 = 7."}, {"nivel": 2, "pasos": ["√(4 · 81)", "√4 · √81", "2 · 9", "11"], "mal": 3, "exp": "Los primeros pasos están bien, pero en el último se sumó en lugar de multiplicar. Bien: 2 · 9 = 18."}, {"nivel": 2, "pasos": ["√49 · 2", "√98"], "mal": 1, "exp": "La raíz abarca solo al 49: primero √49 = 7 y después 7 · 2 = 14."}, {"nivel": 3, "pasos": ["4 + 2 · 3²", "6 · 3²", "6 · 9", "54"], "mal": 1, "exp": "No se puede sumar 4 + 2 antes de multiplicar: son dos términos. Bien: 4 + 2 · 9 = 4 + 18 = 22."}, {"nivel": 3, "pasos": ["20 − 2³ · 2", "20 − 8 · 2", "12 · 2", "24"], "mal": 2, "exp": "La multiplicación 8 · 2 está dentro de un término y se resuelve antes que la resta. Bien: 20 − 16 = 4."}, {"nivel": 3, "pasos": ["(5 + 1)² : 4 − 3", "6² : 4 − 3", "36 : 4 − 3", "36 : 1", "36"], "mal": 3, "exp": "Primero se resuelve la división 36 : 4 = 9 y al final la resta. Bien: 9 − 3 = 6."}, {"nivel": 3, "pasos": ["3 · 2⁴ − √25", "6⁴ − √25", "1.296 − 5", "1.291"], "mal": 1, "exp": "La potencia afecta solo al 2: primero 2⁴ = 16 y después 3 · 16 = 48. Bien: 48 − 5 = 43."}];
const EJEMPLOS = ["3 · 2⁴ − ∛27 · 5", "(2 + 3)² − √(10 + 6)", "100 : 5² + 4³ : 8", "4 + 5 · 6", "2 · 6² : (√25 + 4)", "√(36 : 4) + (12 − 2 · 5)³"];
/* ===== Simuladores de "La costanera al cuadrado" (fmt, leer, al, mezclar, festejar y FRASES vienen de comun.js) ===== */
const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = n => String(n).split("").map(d => SUPS[+d]).join("");
const $ = id => document.getElementById(id);
const MAXV = 1e15;

/* ---------- 1. Cadena de invitaciones (Inicio) ---------- */
function iniciarCadena() {
  const dia = $("ca-dia"), base = $("ca-base"); if (!dia) return;
  const ARG = 45892285; // habitantes de la Argentina, Censo 2022, resultados definitivos (INDEC)
  const dibujar = () => {
    const b = +base.value, n = +dia.value;
    $("ca-dia-v").textContent = n;
    const v = b ** n;
    const des = n <= 8 ? Array(n).fill(b).join(" · ") : `${b} · ${b} · ${b} · … · ${b} (${n} factores)`;
    $("ca-res").innerHTML = `El día <b>${n}</b> reciben la invitación <b>${b}${sup(n)} = ${fmt(v)}</b> personas nuevas.<br><span style="color:var(--gris)">${des} = ${fmt(v)}</span>`;
    const desde = Math.max(1, n - 7), vals = []; for (let d = desde; d <= n; d++) vals.push([d, b ** d]);
    const max = vals[vals.length - 1][1];
    $("ca-barras").innerHTML = vals.map(([d, x]) => `<div class="cb-fila"><span class="cb-dia">Día ${d}</span><span class="cb-barra" style="width:${Math.max(1.5, 100 * x / max)}%"></span><span class="cb-num">${fmt(x)}</span></div>`).join("");
    let dPais = 1; while (b ** dPais <= ARG) dPais++;
    $("ca-pais").innerHTML = v > ARG
      ? `😮 ¡Ya son más que todos los habitantes de la Argentina (${fmt(ARG)} según el Censo 2022)! Eso pasa desde el día ${dPais}.`
      : `Todavía no supera a la población de la Argentina (${fmt(ARG)}). ¿Qué día creés que la supera? (Probá mover el deslizador).`;
  };
  dia.addEventListener("input", dibujar); base.addEventListener("change", dibujar); dibujar();
}

/* ---------- 2. Constructor de cuadrados y cubos (página 1) ---------- */
function iniciarConstructor() {
  const r = $("cc-n"); if (!r) return;
  const dibujar = () => {
    const n = +r.value; $("cc-n-v").textContent = n;
    const L = 200, s = L / n;
    let g = "";
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++)
      g += `<rect x="${10 + i * s}" y="${10 + j * s}" width="${s}" height="${s}" fill="${(i + j) % 2 ? "#FFD48A" : "#F59E0B"}" stroke="#1E3A5F" stroke-width="1.5"/>`;
    $("cc-cuad").innerHTML = `<svg viewBox="0 0 220 220" role="img" aria-label="Cuadrado de ${n} por ${n} baldosas">${g}</svg>`;
    // cubo en perspectiva caballera
    const a = 130 / n, dx = a * .5, dy = a * .3, x0 = 10, y0 = 75 + 130; let c = "";
    const P = pts => pts.map(p => p.join(",")).join(" ");
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++)
      c += `<polygon points="${P([[x0 + i * a, y0 - j * a], [x0 + (i + 1) * a, y0 - j * a], [x0 + (i + 1) * a, y0 - (j + 1) * a], [x0 + i * a, y0 - (j + 1) * a]])}" fill="#0E7C7B" stroke="#1E3A5F"/>`;
    for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) {
      const bx = x0 + i * a + k * dx, by = y0 - n * a - k * dy;
      c += `<polygon points="${P([[bx, by], [bx + a, by], [bx + a + dx, by - dy], [bx + dx, by - dy]])}" fill="#7FD1CF" stroke="#1E3A5F"/>`;
    }
    for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) {
      const bx = x0 + n * a + k * dx, by = y0 - j * a - k * dy;
      c += `<polygon points="${P([[bx, by], [bx + dx, by - dy], [bx + dx, by - dy - a], [bx, by - a]])}" fill="#13A3A1" stroke="#1E3A5F"/>`;
    }
    $("cc-cubo").innerHTML = `<svg viewBox="0 0 220 220" role="img" aria-label="Cubo de ${n} cubitos por arista">${c}</svg>`;
    $("cc-res").innerHTML = `Cuadrado: <b>${n}${sup(2)} = ${n} · ${n} = ${fmt(n * n)}</b> baldosas · Cubo: <b>${n}${sup(3)} = ${n} · ${n} · ${n} = ${fmt(n ** 3)}</b> cubitos`;
  };
  r.addEventListener("input", dibujar); dibujar();
}

/* ---------- 3. Calculadora de potencias (página 1) ---------- */
function iniciarCalcPot() {
  const btn = $("cp-calc"); if (!btn) return;
  const calc = () => {
    const b = leer("cp-b"), e = leer("cp-e"), out = $("cp-res");
    if (b === null || e === null) { out.innerHTML = `<span class="error">Escribí números naturales (o 0) en la base y el exponente.</span>`; return; }
    if (b === 0 && e === 0) { out.innerHTML = `<span class="error">0⁰ no está definido: probá con otros números.</span>`; return; }
    if (e > 30 || b ** e > MAXV) { out.innerHTML = `<span class="error">¡El resultado es gigante! Probá con números más chicos.</span>`; return; }
    const v = b ** e;
    let des = e === 0 ? "todo número distinto de 0 elevado a la 0 da 1" : e === 1 ? "con exponente 1, la potencia es la base" : e <= 10 ? Array(e).fill(fmt(b)).join(" · ") : `${fmt(b)} · ${fmt(b)} · … · ${fmt(b)} (${e} factores)`;
    out.innerHTML = `<b>${fmt(b)}${sup(e)} = ${fmt(v)}</b><br><span style="color:var(--gris)">Base ${fmt(b)}, exponente ${e}: ${des}.</span>`;
  };
  btn.addEventListener("click", calc); calc();
}

/* ---------- 4. Explorador de propiedades (página 1) ---------- */
function iniciarPropiedades() {
  const btn = $("pp-ver"); if (!btn) return;
  const ver = () => {
    const t = $("pp-tipo").value, a = leer("pp-a", 2), m = leer("pp-m", 1), n = leer("pp-n", 1), out = $("pp-res");
    if (a === null || m === null || n === null || a > 10 || m > 6 || n > 6) { out.innerHTML = `<span class="error">Usá una base entre 2 y 10 y exponentes entre 1 y 6.</span>`; return; }
    const f = k => Array(k).fill(a).join(" · ");
    let h;
    if (t === "prod") h = `${a}${sup(m)} · ${a}${sup(n)} = (${f(m)}) · (${f(n)}) = ${a}${sup(m + n)}<br>Los exponentes se <b>suman</b>: ${m} + ${n} = ${m + n}. Valor: <b>${fmt(a ** (m + n))}</b>`;
    else if (t === "coc") {
      if (m < n) { out.innerHTML = `<span class="error">Para el cociente, el primer exponente tiene que ser mayor o igual que el segundo.</span>`; return; }
      h = `${a}${sup(m)} : ${a}${sup(n)} = ${fmt(a ** m)} : ${fmt(a ** n)} = ${fmt(a ** (m - n))} = ${a}${sup(m - n)}<br>Los exponentes se <b>restan</b>: ${m} − ${n} = ${m - n}.`;
    } else h = `(${a}${sup(m)})${sup(n)} = ${Array(n).fill(a + sup(m)).join(" · ")} = ${a}${sup(m * n)}<br>Los exponentes se <b>multiplican</b>: ${m} · ${n} = ${m * n}. Valor: <b>${fmt(a ** (m * n))}</b>`;
    out.innerHTML = h;
  };
  btn.addEventListener("click", ver); ver();
}

/* ---------- 4 bis. El cuadrado cortado: por qué la potencia no se distribuye en la suma (página 1) ---------- */
function iniciarCortado() {
  const ra = $("ds-a"), rb = $("ds-b"), chk = $("ds-ver"); if (!ra) return;
  const dibujar = () => {
    const a = +ra.value, b = +rb.value, n = a + b, L = 240 / n; let g = "";
    $("ds-a-v").textContent = a; $("ds-b-v").textContent = b;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const enA = i < a && j < a, enB = i >= a && j >= a, falta = !enA && !enB;
      g += `<rect x="${5 + j * L}" y="${5 + i * L}" width="${L}" height="${L}" fill="${enA ? "#F59E0B" : enB ? "#0E7C7B" : chk.checked ? "#EF6F6C" : "#fff"}" stroke="${falta && !chk.checked ? "#94A3B8" : "#1E3A5F"}" stroke-width="1.5"${falta && !chk.checked ? ' stroke-dasharray="4 3"' : ""}/>`;
    }
    $("ds-fig").innerHTML = `<svg viewBox="0 0 250 250" role="img" aria-label="Patio de ${n} por ${n} baldosas con un cuadrado de ${a} por ${a}, otro de ${b} por ${b} y ${2 * a * b} lugares sin cubrir">${g}</svg>`;
    $("ds-tot").textContent = `(${a} + ${b})² = ${n}² = ${n * n}`;
    $("ds-sep").textContent = `${a}² + ${b}² = ${a * a} + ${b * b} = ${a * a + b * b}`;
    $("ds-falta").innerHTML = `Faltan <b>${n * n - a * a - b * b} baldosas</b>: son dos rectángulos de ${a} por ${b}.`;
  };
  [ra, rb].forEach(r => r.addEventListener("input", dibujar)); chk.addEventListener("change", dibujar); dibujar();
}

/* ---------- 5. ¿Cuántas baldosas por lado? (página 2) ---------- */
function iniciarBuscaRaiz() {
  const btn = $("br-buscar"); if (!btn) return;
  let turno = 0; // si se toca el botón otra vez, la búsqueda anterior se corta
  btn.addEventListener("click", () => {
    const N = leer("br-n"), k = +$("br-ind").value, out = $("br-res"), lista = $("br-pasos");
    lista.innerHTML = ""; out.innerHTML = ""; const mio = ++turno;
    if (N === null || N > 1000000) { out.innerHTML = `<span class="error">Escribí un número natural (hasta 1.000.000).</span>`; return; }
    let r = 0; while ((r + 1) ** k <= N) r++;
    const pruebas = []; for (let c = Math.max(0, r - 3); c <= r + 1; c++) pruebas.push(c);
    const sim = k === 2 ? "√" : "∛";
    pruebas.forEach((c, i) => setTimeout(() => {
      if (mio !== turno) return;
      const v = c ** k, li = document.createElement("li");
      li.innerHTML = `Pruebo con ${c}: ${c}${sup(k)} = ${fmt(v)} ${v === N ? "✔ ¡Justo!" : v < N ? "→ me quedo corto" : "→ me pasé"}`;
      lista.appendChild(li);
      if (i === pruebas.length - 1) {
        out.innerHTML = r ** k === N
          ? `<span class="ok">${sim}${fmt(N)} = ${r}</span>, porque ${r}${sup(k)} = ${fmt(N)}. ${k === 2 ? `Un cuadrado de ${fmt(N)} baldosas tiene ${r} por lado.` : `Un cubo de ${fmt(N)} cubitos tiene ${r} por arista.`}`
          : `${fmt(N)} no es un ${k === 2 ? "cuadrado" : "cubo"} perfecto: está entre ${r}${sup(k)} = ${fmt(r ** k)} y ${r + 1}${sup(k)} = ${fmt((r + 1) ** k)}. Su raíz no es un número natural.`;
        if (r ** k === N) festejar(FRASES[al(0, FRASES.length - 1)]);
      }
    }, 380 * i));
  });
}

/* ---------- 6. Tarjetas de repaso (página 2) ---------- */
function iniciarTarjetas() {
  const zona = $("tj-zona"); if (!zona) return;
  let mazo = [], i = 0, sabia = 0; const TOTAL = 12; // solo cuentan las que se saben en la primera vuelta
  const armar = () => {
    const t = [];
    for (let n = 2; n <= 15; n++) t.push([`${n}${sup(2)}`, fmt(n * n)], [`√${fmt(n * n)}`, String(n)]);
    for (let n = 2; n <= 10; n++) t.push([`${n}${sup(3)}`, fmt(n ** 3)], [`∛${fmt(n ** 3)}`, String(n)]);
    mazo = mezclar(t).slice(0, TOTAL); i = 0; sabia = 0; mostrar();
  };
  const mostrar = () => {
    if (i >= mazo.length) {
      zona.innerHTML = `<div class="clave teal"><strong>¡Terminaste el mazo!</strong> Sabías ${sabia} de ${TOTAL} en la primera vuelta. ${sabia >= 10 ? "¡Excelente memoria!" : "Repasá la tabla de cuadrados y cubos y volvé a intentarlo."}</div>`;
      if (sabia >= 10) festejar("¡Excelente! 🌟");
      return;
    }
    const [f, d] = mazo[i];
    zona.innerHTML = `<p style="margin:0 0 6px">${i < TOTAL ? `Tarjeta ${i + 1} de ${TOTAL}` : `Repaso: ${mazo.length - i === 1 ? "queda 1" : `quedan ${mazo.length - i}`}`} · Sabías: ${sabia}</p>
      <button class="tj-carta" id="tj-carta" aria-label="Tocá para dar vuelta la tarjeta"><span class="tj-cara tj-frente"><span>${f} = ?</span></span><span class="tj-cara tj-dorso"><span>${f} = ${d}</span></span></button>
      <div class="control" id="tj-botones" style="visibility:hidden"><button class="btn" id="tj-si">😊 Lo sabía</button><button class="btn sec" id="tj-no">📚 A repasar</button></div>`;
    $("tj-carta").onclick = () => { $("tj-carta").classList.add("vuelta"); $("tj-botones").style.visibility = "visible"; };
    $("tj-si").onclick = () => { if (i < TOTAL) sabia++; i++; mostrar(); };
    $("tj-no").onclick = () => { mazo.push(mazo[i]); i++; mostrar(); };
  };
  $("tj-nuevo").onclick = armar; armar();
}

/* ---------- 7. Separador de términos paso a paso (página 3) ---------- */
function normalizar(s) {
  return s.replace(/\*|×|x|X/g, "·").replace(/\//g, ":").replace(/-|–/g, "−")
    .replace(/\^(\d+)/g, (_, e) => sup(e)).replace(/(\d)\.(?=\d{3}(\D|$))/g, "$1").replace(/\s+/g, "");
}
/* Muestra lo que se va escribiendo como ecuación (las raíces las dibuja raices.js); cierra los paréntesis que falten solo en la vista. */
function comoEcuacion(s) {
  let t = normalizar(s).replace(/\d+/g, d => d.length > 15 ? d : fmt(+d)).replace(/[+−·:]/g, " $& ").replace(/ +/g, " ");
  const faltan = (t.match(/\(/g) || []).length - (t.match(/\)/g) || []).length;
  return (t + ")".repeat(Math.max(0, faltan))).replace(/([√∛])\(\s*\)/g, "$1▢").trim() || "…";
}
function tokens(s) {
  const t = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\d/.test(c)) { let j = i; while (j < s.length && /\d/.test(s[j])) j++; t.push({ k: "n", v: +s.slice(i, j) }); i = j; }
    else if (SUPS.includes(c)) { let j = i, e = ""; while (j < s.length && SUPS.includes(s[j])) e += SUPS.indexOf(s[j++]); t.push({ k: "e", v: +e }); i = j; }
    else if ("+−·:()√∛".includes(c)) { t.push({ k: c }); i++; }
    else throw new Error(`No entiendo el símbolo \"${c}\".`);
  }
  return t;
}
function parsear(s) {
  const t = tokens(normalizar(s)); let p = 0;
  const ver = k => t[p] && t[p].k === k;
  const suma = () => { const ts = [{ s: "+", term: termino() }]; while (ver("+") || ver("−")) { const s = t[p++].k; ts.push({ s, term: termino() }); } return { t: "sum", ts }; };
  const termino = () => { const fs = [{ op: null, f: factor() }]; while (ver("·") || ver(":")) { const op = t[p++].k; fs.push({ op, f: factor() }); } return fs; };
  const factor = () => { let a = atomo(); while (ver("e")) a = { t: "pow", b: a, n: t[p++].v }; return a; };
  const atomo = () => {
    if (ver("n")) return { t: "num", v: t[p++].v };
    if (ver("(")) { p++; const e = suma(); if (!ver(")")) throw new Error("Falta cerrar un paréntesis."); p++; return { t: "par", e }; }
    if (ver("√") || ver("∛")) {
      const k = t[p++].k === "√" ? 2 : 3;
      if (ver("n")) return { t: "root", k, e: { t: "sum", ts: [{ s: "+", term: [{ op: null, f: { t: "num", v: t[p++].v } }] }] } };
      if (ver("(")) { p++; const e = suma(); if (!ver(")")) throw new Error("Falta cerrar el paréntesis de la raíz."); p++; return { t: "root", k, e }; }
      throw new Error("Después del signo de raíz va un número o un paréntesis.");
    }
    throw new Error(p >= t.length ? "El cálculo está incompleto." : "Hay un símbolo fuera de lugar.");
  };
  const e = suma(); if (p < t.length) throw new Error("Hay un símbolo de más o fuera de lugar."); return e;
}
const esNumSum = S => S.ts.length === 1 && S.ts[0].term.length === 1 && S.ts[0].term[0].f.t === "num" && S.ts[0].s === "+";
const valSum = S => S.ts[0].term[0].f.v;
const num = v => { if (!Number.isFinite(v) || v > MAXV) throw new Error("El resultado es demasiado grande."); return { t: "num", v }; };
function raizExacta(v, k) { const r = Math.round(Math.pow(v, 1 / k)); for (const c of [r - 1, r, r + 1]) if (c >= 0 && c ** k === v) return c; throw new Error(`${k === 2 ? "√" : "∛"}${fmt(v)} no es exacta: probá con otros números.`); }
let ACC, PROF = 0;
const marcar = x => ACC.add(PROF > 0 ? "par" : x);
function rondaSum(S) {
  const todosNum = S.ts.every(x => x.term.every(y => y.f.t === "num"));
  if (todosNum) {
    if (S.ts.some(x => x.term.length > 1)) {
      marcar("mul");
      return { t: "sum", ts: S.ts.map(x => { let v = x.term[0].f.v; x.term.slice(1).forEach(y => { if (y.op === "·") v *= y.f.v; else { if (y.f.v === 0 || v % y.f.v) throw new Error(`${fmt(v)} : ${fmt(y.f.v)} no es una división exacta.`); v /= y.f.v; } }); return { s: x.s, term: [{ op: null, f: num(v) }] }; }) };
    }
    marcar("sum"); let v = 0;
    S.ts.forEach(x => { v += (x.s === "+" ? 1 : -1) * x.term[0].f.v; if (v < 0) throw new Error("En algún momento la resta da un número negativo: con números naturales no se puede."); });
    return { t: "sum", ts: [{ s: "+", term: [{ op: null, f: num(v) }] }] };
  }
  return { t: "sum", ts: S.ts.map(x => ({ s: x.s, term: x.term.map(y => ({ op: y.op, f: rondaFac(y.f) })) })) };
}
function rondaFac(f) {
  if (f.t === "num") return f;
  if (f.t === "par") { if (esNumSum(f.e)) return f.e.ts[0].term[0].f; marcar("par"); PROF++; const e = rondaSum(f.e); PROF--; return esNumSum(e) ? num(valSum(e)) : { t: "par", e }; }
  if (f.t === "root") { if (esNumSum(f.e)) { marcar("pot"); return num(raizExacta(valSum(f.e), f.k)); } marcar("par"); PROF++; const e = rondaSum(f.e); PROF--; return { t: "root", k: f.k, e }; }
  if (f.t === "pow") { if (f.b.t === "num") { marcar("pot"); if (f.b.v === 0 && f.n === 0) throw new Error("0⁰ no está definido."); return num(f.b.v ** f.n); } return { t: "pow", b: rondaFac(f.b), n: f.n }; }
}
function mostrarNodo(n, top) {
  if (n.t === "num") return fmt(n.v);
  if (n.t === "par") return `(${mostrarNodo(n.e)})`;
  if (n.t === "root") return (n.k === 2 ? "√" : "∛") + (esNumSum(n.e) ? fmt(valSum(n.e)) : `(${mostrarNodo(n.e)})`);
  if (n.t === "pow") return mostrarNodo(n.b) + sup(n.n);
  return n.ts.map((x, i) => {
    const txt = x.term.map((y, j) => (j ? ` ${y.op} ` : "") + mostrarNodo(y.f)).join("");
    const signo = i ? ` ${x.s} ` : (x.s === "−" ? "−" : "");
    return top ? `${signo}<span class="termino t${i % 4}">${txt}</span>` : signo + txt;
  }).join("");
}
const RONDAS = { par: "resolvemos lo que está dentro de paréntesis y raíces", pot: "calculamos potencias y raíces", mul: "resolvemos multiplicaciones y divisiones de cada término", sum: "sumamos y restamos de izquierda a derecha" };
function iniciarSeparador() {
  const btn = $("sp-ir"); if (!btn) return;
  const ent = $("sp-exp"), sel = $("sp-ej");
  sel.innerHTML = EJEMPLOS.map((e, i) => `<button class="btn sec" data-ej="${i}">${e}</button>`).join("");
  sel.querySelectorAll("[data-ej]").forEach(b => b.onclick = () => { ent.value = EJEMPLOS[+b.dataset.ej]; ver(); btn.click(); });
  const ver = () => { $("sp-vista").textContent = comoEcuacion(ent.value); };
  ent.addEventListener("input", ver); ent.addEventListener("keydown", e => { if (e.key === "Enter") btn.click(); });
  document.querySelectorAll("[data-ins]").forEach(b => b.onclick = () => { const s = ent.selectionStart ?? ent.value.length; ent.value = ent.value.slice(0, s) + b.dataset.ins + ent.value.slice(ent.selectionEnd ?? s); ent.focus(); ent.selectionStart = ent.selectionEnd = s + b.dataset.ins.length; ver(); });
  let pasos = [], k = 0;
  const pintar = () => {
    $("sp-pasos").innerHTML = pasos.slice(0, k + 1).map((p, i) => `<li>${i === 0 ? `<b>Separamos en términos</b> (${p.nt} ${p.nt === 1 ? "término" : "términos"}):` : `<b>Paso ${i}:</b> ${p.rot}.`}<div class="sp-exp">${p.html}</div></li>`).join("");
    const fin = k === pasos.length - 1;
    $("sp-sig").disabled = fin; $("sp-todo").disabled = fin;
    $("sp-fin").innerHTML = fin ? `<span class="ok">Resultado: ${fmt(valSum(pasos[pasos.length - 1].n))} ✔</span>` : "";
  };
  btn.onclick = () => {
    $("sp-fin").innerHTML = ""; $("sp-pasos").innerHTML = "";
    try {
      if (!ent.value.trim()) throw new Error("Escribí un cálculo o elegí un ejemplo.");
      let n = parsear(ent.value); pasos = [{ n, html: mostrarNodo(n, true), nt: n.ts.length }]; let g = 0;
      while (!esNumSum(n) && g++ < 40) { ACC = new Set(); PROF = 0; n = rondaSum(n); const rot = [...ACC].map(x => RONDAS[x]).join(" y "); pasos.push({ n, html: mostrarNodo(n, true), rot: rot.charAt(0).toUpperCase() + rot.slice(1) }); }
      k = 0; pintar();
    } catch (e) { pasos = []; $("sp-sig").disabled = $("sp-todo").disabled = true; $("sp-fin").innerHTML = `<span class="error">${e.message}</span>`; }
  };
  $("sp-sig").onclick = () => { if (k < pasos.length - 1) { k++; pintar(); } };
  $("sp-todo").onclick = () => { k = pasos.length - 1; pintar(); };
  ent.value = EJEMPLOS[0]; ver(); btn.click();
}

/* ---------- 8. Detective de errores (página 3) ---------- */
function iniciarDetective() {
  const zona = $("dt-zona"); if (!zona) return;
  let nivel = 1, casos = [], i = 0, puntos = 0, intentos = 0;
  const empezar = nv => {
    nivel = nv; casos = mezclar(DETECTIVE.filter(d => d.nivel === nivel)); i = 0; puntos = 0;
    document.querySelectorAll("[data-nivel]").forEach(b => b.classList.toggle("navy", +b.dataset.nivel === nivel));
    mostrar();
  };
  const mostrar = () => {
    $("dt-marcador").textContent = `Nivel ${nivel} · Caso ${Math.min(i + 1, casos.length)} de ${casos.length} · Puntos: ${puntos}`;
    if (i >= casos.length) {
      zona.innerHTML = `<div class="clave teal"><strong>¡Nivel ${nivel} terminado!</strong> Resolviste ${puntos} de ${casos.length} casos al primer intento. ${nivel < 3 ? "¿Te animás al nivel siguiente?" : puntos >= casos.length - 1 ? "¡Sos detective de primera!" : "Volvé a jugar un nivel para mejorar tu puntaje."}</div>` + (nivel < 3 ? `<button class="btn navy" id="dt-sig-nivel">Ir al nivel ${nivel + 1} ➜</button>` : "");
      if (puntos >= casos.length - 1) festejar("¡Detective de primera! 🔎");
      const b = $("dt-sig-nivel"); if (b) b.onclick = () => empezar(nivel + 1);
      return;
    }
    const c = casos[i]; intentos = 0;
    zona.innerHTML = `<p>Esta resolución tiene <b>un paso con error</b>. Tocá el primer renglón que está mal.</p>
      <div class="dt-pasos">${c.pasos.map((p, j) => j === 0 ? `<div class="dt-ini">${p}</div>` : `<button class="dt-paso" data-j="${j}"><span>= </span>${p}</button>`).join("")}</div>
      <div id="dt-fb" aria-live="polite"></div>`;
    zona.querySelectorAll(".dt-paso").forEach(b => b.onclick = () => {
      if (zona.dataset.listo === "1") return;
      intentos++;
      if (+b.dataset.j === c.mal) {
        b.classList.add("mal"); zona.dataset.listo = "1";
        if (intentos === 1) { puntos++; festejar(FRASES[al(0, FRASES.length - 1)]); }
        $("dt-fb").innerHTML = `<div class="clave teal"><strong>¡Encontraste el error!</strong> ${c.exp}</div><button class="btn navy" id="dt-otro">Siguiente caso ➜</button>`;
        $("dt-otro").onclick = () => { zona.dataset.listo = "0"; i++; mostrar(); };
        $("dt-marcador").textContent = `Nivel ${nivel} · Caso ${i + 1} de ${casos.length} · Puntos: ${puntos}`;
      } else { b.classList.add("bien"); b.disabled = true; $("dt-fb").innerHTML = `<p class="error">Ese paso está bien hecho. Revisá los otros con cuidado.</p>`; }
    });
  };
  document.querySelectorAll("[data-nivel]").forEach(b => b.onclick = () => { zona.dataset.listo = "0"; empezar(+b.dataset.nivel); });
  empezar(1);
}

function iniciarTema() {
  iniciarCadena(); iniciarConstructor(); iniciarCalcPot(); iniciarPropiedades(); iniciarCortado();
  iniciarBuscaRaiz(); iniciarTarjetas(); iniciarSeparador(); iniciarDetective();
}
