/* ===== Perforando signos · tema.js (CUP · 2° año) =====
   Simuladores: perforadora, patrón de la regla de los signos, contador de signos, divisiones en ℤ,
   explorador de potencias, raíces en ℤ, juego de signos, resolvedor de cálculos combinados paso a paso
   y \"Fábrica de cálculos\". Usa fmt, al, mezclar, festejar y FRASES de comun.js. */

/* ---------- utilidades ---------- */
const MENOS = "−";
const N0 = v => (v === 0 ? 0 : v);                         // evita \"−0\"
const fz = n => String(n).replace(/\B(?=(\d{3})+$)/g, m => (n > 9999 ? "\u00a0" : ""));   // 1000, 10 000 (sin punto)
const zs = n => (n < 0 ? MENOS + fz(-n) : fz(N0(n)));     // entero con signo tipográfico
const zp = n => (n < 0 ? `(${zs(n)})` : zs(n));             // entre paréntesis si es negativo
const SUPD = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = e => String(e).split("").map(d => SUPD[+d]).join("");
const $ = id => document.getElementById(id);
function leerZ(id, min = -1e6, max = 1e6) {
  const el = $(id); if (!el) return null;
  const t = String(el.value).trim().replace(/[−–]/g, "-");
  if (!/^-?\d+$/.test(t)) return null;
  const v = parseInt(t, 10);
  return v >= min && v <= max ? v : null;
}
// Raíz como ecuación (MathML): la barra cubre todo el radicando. "dentro" puede traer otras raíces ya escritas así.
function raizML(k, dentro) {
  let prof = 0;
  const cuerpo = String(dentro).replace(/<\/?math[^>]*>/g, "").split(/(<[^>]+>)/).map(p => {
    if (p[0] === "<") { prof += p[1] === "/" ? -1 : 1; return p; }
    return p && prof === 0 ? `<mtext>${p}</mtext>` : p;
  }).join("");
  const r = `<mrow>${cuerpo}</mrow>`;
  return `<math class="mat" displaystyle="true">${k === 2 ? `<msqrt>${r}</msqrt>` : `<mroot>${r}<mn>${k}</mn></mroot>`}</math>`;
}
// Vista en vivo de lo que escribe el estudiante: admite cálculos incompletos (muestra □ donde falta algo).
function vistaCalculo(s) {
  s = s.replace(/[&<>"]/g, "").replace(/\s*([·*×:÷+])\s*/g, " $1 ").replace(/[*×]/g, "·").replace(/÷/g, ":").replace(/[-–]/g, MENOS).replace(/\^(\d+)/g, (m, d) => sup(d));
  let i = 0;
  const leer = fin => {
    let o = "";
    while (i < s.length && s[i] !== fin) {
      if (s[i] === "√" || s[i] === "∛") {
        const k = s[i++] === "√" ? 2 : 3; let d = "";
        while (s[i] === " ") i++;
        if (s[i] === "(" || s[i] === "[") { const c = s[i++] === "(" ? ")" : "]"; d = leer(c); i++; }
        else while (/\d/.test(s[i] || "")) d += s[i++];
        o += raizML(k, d.trim() ? d : "□");
      } else if (s[i] === "(" || s[i] === "[") { const a = s[i++], c = a === "(" ? ")" : "]"; o += a + leer(c); if (s[i] === c) { o += c; i++; } }
      else o += s[i++];
    }
    return o;
  };
  let o = ""; while (i < s.length) { o += leer(null); }
  return o.trim() || '<span class="leyenda">Acá vas a ver tu cálculo.</span>';
}
function conectarVista(campo, vista) {
  const pintar = () => { $(vista).innerHTML = vistaCalculo($(campo).value); };
  $(campo).addEventListener("input", pintar); pintar(); return pintar;
}
const err = t => `<p class="error">${t}</p>`;
function noZ(v, x) { if (!Number.isSafeInteger(v) || Math.abs(v) > 1e12) throw new ErrZ("El número es demasiado grande para este simulador. Probá con números más chicos."); return v; }
class ErrZ extends Error {}

/* ---------- parser de cálculos combinados ---------- */
function tokenizar(s) {
  s = s.replace(/[−–-]/g, "-").replace(/[×xX*]/g, "·").replace(/[÷/]/g, ":").replace(/[{]/g, "[").replace(/[}]/g, "]");
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => "^" + [...m].map(c => SUPD.indexOf(c)).join(""));
  const T = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/\d/.test(c)) { let j = i; while (j < s.length && /\d/.test(s[j])) j++; T.push({ t: "n", v: parseInt(s.slice(i, j), 10) }); i = j; continue; }
    if (c === "[" || c === "]") { T.push({ t: c === "[" ? "(" : ")", br: true }); i++; continue; }
    if ("+-·:^()√∛".includes(c)) { T.push({ t: c }); i++; continue; }
    if (c === "." || c === ",") throw new ErrZ("Usá solo números enteros, sin puntos ni comas.");
    throw new ErrZ(`No entiendo el símbolo \"${c}\".`);
  }
  if (!T.length) throw new ErrZ("Escribí un cálculo.");
  return T;
}
function parsear(texto) {
  const T = tokenizar(texto); let p = 0; const lits = [];
  const ver = () => T[p], tomar = t => (T[p] && T[p].t === t ? (p++, true) : false);
  function expr() {
    const terms = []; let s = 1;
    if (tomar("+")) s = 1; else if (tomar("-")) s = -1;
    terms.push({ s, n: term() });
    while (ver() && (ver().t === "+" || ver().t === "-")) { const sg = T[p++].t === "+" ? 1 : -1; terms.push({ s: sg, n: term() }); }
    return terms.length === 1 && terms[0].s === 1 ? terms[0].n : { t: "sum", terms };
  }
  function term() {
    const f = [{ op: "·", n: pot() }];
    while (ver() && (ver().t === "·" || ver().t === ":")) { const op = T[p++].t; f.push({ op, n: pot() }); }
    return f.length === 1 ? f[0].n : { t: "prod", f };
  }
  function pot() {
    let b = base();
    while (tomar("^")) {
      const e = T[p];
      if (!e || e.t !== "n") throw new ErrZ("Falta el exponente: usá los botones x², x³, x⁴ o x⁵.");
      p++; if (e.v > 12) throw new ErrZ("Usá exponentes de 0 a 12.");
      b = { t: "pow", b, e: e.v };
    }
    return b;
  }
  function base() {
    const k = ver(); if (!k) throw new ErrZ("El cálculo está incompleto.");
    if (k.t === "n") { p++; lits.push(k.v); return { t: "num", v: k.v, orig: true }; }
    if (k.t === "(") {
      p++; const br = !!k.br, e = expr(); if (!tomar(")")) throw new ErrZ("Falta cerrar un paréntesis.");
      if (e.t === "sum" && e.terms.length === 1 && e.terms[0].n.t === "num") return { t: "num", v: N0(e.terms[0].s * e.terms[0].n.v), orig: true };
      if (e.t === "num") return e;
      return { t: "par", n: e, br };
    }
    if (k.t === "√" || k.t === "∛") { p++; return { t: "root", k: k.t === "√" ? 2 : 3, n: base() }; }
    if (k.t === "-" || k.t === "+") throw new ErrZ("Escribí entre paréntesis los negativos que son factores: 3 · (−4).");
    if (k.t === ")") throw new ErrZ("Hay un paréntesis que se cierra sin haberse abierto o está vacío.");
    throw new ErrZ(`Hay un \"${k.t}\" fuera de lugar.`);
  }
  const ast = expr();
  if (p < T.length) {
    const k = T[p].t;
    throw new ErrZ(k === "(" || k === "n" || k === "√" || k === "∛" ? "Falta una operación entre dos números o paréntesis (usá · para multiplicar)." : k === ")" ? "Sobra un paréntesis de cierre." : `Hay un \"${k}\" fuera de lugar.`);
  }
  return { ast, lits };
}

/* ---------- evaluación paso a paso ---------- */
const esNum = n => n.t === "num";
function potZ(b, e) { if (b === 0 && e === 0) throw new ErrZ("0⁰ no está definido."); return noZ(N0(Math.pow(b, e))); }
function raizZ(x, k) {
  if (k === 2 && x < 0) throw new ErrZ(`${raizML(2, zs(x))} no existe en ℤ: ningún entero elevado al cuadrado da un número negativo.`);
  const r = Math.round(k === 2 ? Math.sqrt(Math.abs(x)) : Math.cbrt(Math.abs(x)));
  if (Math.pow(r, k) !== Math.abs(x)) throw new ErrZ(`${zs(x)} no es un ${k === 2 ? "cuadrado" : "cubo"} perfecto: la raíz no da un número entero.`);
  return N0(x < 0 ? -r : r);
}
function paso(n) {
  switch (n.t) {
    case "num": return n;
    case "par": { const r = paso(n.n); return esNum(r) ? r : { t: "par", n: r, br: n.br }; }
    case "pow": return esNum(n.b) ? { t: "num", v: potZ(n.b.v, n.e) } : { t: "pow", b: paso(n.b), e: n.e };
    case "root": return esNum(n.n) ? { t: "num", v: raizZ(n.n.v, n.k) } : { t: "root", k: n.k, n: paso(n.n) };
    case "prod": {
      if (n.f.every(x => esNum(x.n))) {
        let v = n.f[0].n.v;
        for (const x of n.f.slice(1)) {
          if (x.op === "·") v = noZ(v * x.n.v);
          else {
            if (x.n.v === 0) throw new ErrZ("No se puede dividir por cero.");
            if (v % x.n.v !== 0) throw new ErrZ(`${zs(v)} : ${zp(x.n.v)} no da un número entero: esa división no es exacta en ℤ.`);
            v = v / x.n.v;
          }
        }
        return { t: "num", v: N0(v) };
      }
      return { t: "prod", f: n.f.map(x => (esNum(x.n) ? x : { op: x.op, n: paso(x.n) })) };
    }
    case "sum": {
      if (n.terms.every(x => esNum(x.n))) return { t: "num", v: N0(n.terms.reduce((s, x) => s + x.s * x.n.v, 0)) };
      return { t: "sum", terms: n.terms.map(x => (esNum(x.n) ? { s: 1, n: { t: "num", v: N0(x.s * x.n.v) } } : { s: x.s, n: paso(x.n) })) };
    }
  }
}
/* ---------- escritura ---------- */
function txt(n, ctx = "top", color = false) {
  switch (n.t) {
    case "num": return n.v < 0 && ctx !== "top" ? `(${zs(n.v)})` : zs(n.v);
    case "par": return n.br ? `[${txt(n.n)}]` : `(${txt(n.n)})`;
    case "pow": return txt(n.b, "base") + sup(n.e);
    case "root": return raizML(n.k, n.n.t === "par" ? txt(n.n.n) : txt(n.n));
    case "prod": return n.f.map((x, i) => (i ? ` ${x.op} ` : "") + txt(x.n, "factor")).join("");
    case "sum": return n.terms.map((x, i) => {
      let signo, cuerpo;
      if (esNum(x.n) && !x.n.orig) { const v = x.s * x.n.v; signo = v < 0 ? "−" : "+"; cuerpo = zs(Math.abs(v)); }
      else { signo = x.s < 0 ? "−" : "+"; cuerpo = txt(x.n, "factor"); }
      if (color) cuerpo = `<span class="term t${i % 4}">${i === 0 && signo === "−" ? "−" : ""}${cuerpo}</span>`;
      else if (i === 0 && signo === "−") cuerpo = "−" + cuerpo;
      return i ? ` ${signo} ${cuerpo}` : cuerpo;
    }).join("");
  }
}
function resolver(texto) {
  let { ast } = parsear(texto);
  const lineas = [ast.t === "sum" ? txt(ast, "top", true) : txt(ast)];
  let ultimo = txt(ast), k = 0;
  while (ast.t !== "num" && k++ < 40) {
    ast = paso(ast);
    const l = txt(ast);
    if (l !== ultimo) { lineas.push(l); ultimo = l; }
  }
  return { lineas, valor: ast.v, terminos: ast.t === "sum" };
}
function valorDe(texto) { let { ast } = parsear(texto); let k = 0; while (ast.t !== "num" && k++ < 60) ast = paso(ast); return ast.v; }

/* ---------- 1) perforadora (index) ---------- */
function iniciarPerforadora() {
  if (!$("pf-calc")) return;
  const dibujar = (c) => {
    const lim = Math.max(60, Math.ceil(Math.abs(c) / 60) * 60), y = v => 150 - (v / lim) * 120;
    let marcas = "";
    for (let v = -lim; v <= lim; v += lim / 4) marcas += `<line x1="150" x2="170" y1="${y(v)}" y2="${y(v)}" stroke="#174A86" stroke-width="2"/><text x="178" y="${y(v) + 5}" font-size="13" font-weight="700" fill="#174A86">${zs(v)} m</text>`;
    $("pf-svg").innerHTML = `<svg viewBox="0 0 300 300" role="img" aria-label="Posición de la mecha: ${zs(c)} metros respecto de la posición actual">
      <rect x="0" y="0" width="300" height="300" rx="16" fill="#F6EBD3"/><line x1="160" y1="20" x2="160" y2="280" stroke="#9CA3AF" stroke-width="3"/>${marcas}
      <line x1="90" x2="160" y1="150" y2="150" stroke="#0E7C7B" stroke-dasharray="5 4" stroke-width="2"/><text x="20" y="146" font-size="12" font-weight="800" fill="#0E7C7B">ahora (0)</text>
      <polygon points="146,${y(c) - 12} 174,${y(c) - 12} 160,${y(c) + 8}" fill="#F59E0B" stroke="#C2410C" stroke-width="2"/></svg>`;
  };
  $("pf-calc").onclick = () => {
    const v = leerZ("pf-v", -50, 50), t = leerZ("pf-t", -12, 12);
    if (v === null || t === null) { $("pf-res").innerHTML = err("Escribí una velocidad entera entre −50 y 50 y un tiempo entero entre −12 y 12."); return; }
    const c = N0(v * t);
    const mov = v < 0 ? `baja ${Math.abs(v)} m por hora` : v > 0 ? `sube ${v} m por hora` : "está detenida";
    const h = m => `${m} ${m === 1 ? "hora" : "horas"}`;
    const cuando = t < 0 ? `hace ${h(-t)}` : t > 0 ? `dentro de ${h(t)}` : "ahora";
    const verbo = t < 0 ? "estaba" : t > 0 ? "estará" : "está";
    const donde = c > 0 ? `${c} m más arriba` : c < 0 ? `${Math.abs(c)} m más abajo` : "en la misma posición";
    $("pf-res").innerHTML = `<p class="resultado">${zp(v)} · ${zp(t)} = ${zs(c)}</p><p>La perforadora ${mov}. ${cuando[0].toUpperCase() + cuando.slice(1)}, la mecha ${verbo} <b>${donde}</b> que en la posición actual.</p>`;
    dibujar(c);
  };
  $("pf-calc").click();
}

/* ---------- 2) patrón de la regla (pagina1) ---------- */
function iniciarPatron() {
  if (!$("pt-sig")) return;
  let a = 3;
  const reiniciar = () => { a = 3; $("pt-tabla").innerHTML = ""; $("pt-msg").innerHTML = ""; $("pt-sig").disabled = false; };
  $("pt-b").onchange = reiniciar; $("pt-reini").onclick = reiniciar;
  $("pt-sig").onclick = () => {
    const b = parseInt($("pt-b").value, 10);
    if (!Number.isInteger(b)) return;
    const tr = document.createElement("tr");
    const cambio = a < 3 ? `<td class="ok">+${Math.abs(b)}</td>` : "<td></td>";
    tr.innerHTML = `<td>${zp(a)} · ${zp(b)}</td><td><b>${zs(N0(a * b))}</b></td>${cambio}`;
    tr.className = a < 0 ? "neg" : "";
    $("pt-tabla").appendChild(tr);
    a--;
    if (a < -3) {
      $("pt-sig").disabled = true;
      $("pt-msg").innerHTML = `<div class="clave teal">Cada vez que el primer factor baja 1, el producto <b>aumenta ${Math.abs(b)}</b>. Para que el patrón siga, ${zp(-1)} · ${zp(b)} tiene que dar <b>${zs(-b)}</b>: ¡negativo por negativo da positivo!</div>`;
    }
  };
}
/* ---------- 3) contador de signos (pagina1) ---------- */
function iniciarContador() {
  if (!$("cs-calc")) return;
  $("cs-calc").onclick = () => {
    const nums = ($("cs-in").value.replace(/[−–]/g, "-").match(/-?\d+/g) || []).map(Number);
    if (nums.length < 2 || nums.length > 8 || nums.some(x => Math.abs(x) > 100)) { $("cs-res").innerHTML = err("Escribí entre 2 y 8 factores enteros (de −100 a 100), separados por espacios. Ejemplo: −2 −3 5"); return; }
    const neg = nums.filter(x => x < 0).length, cero = nums.includes(0);
    const prod = N0(nums.reduce((p, x) => p * x, 1));
    const signo = cero ? "Como hay un factor 0, el producto es 0." : `Hay <b>${neg}</b> factor${neg === 1 ? "" : "es"} negativo${neg === 1 ? "" : "s"} (cantidad ${neg % 2 ? "impar" : "par"}): el producto es <b>${neg % 2 ? "negativo" : "positivo"}</b>.`;
    $("cs-res").innerHTML = `<p>${signo}</p><p class="resultado">${nums.map(zp).join(" · ")} = ${zs(prod)}</p>`;
  };
}
/* ---------- 4) divisiones en ℤ (pagina1) ---------- */
function iniciarDivision() {
  if (!$("dv-calc")) return;
  $("dv-calc").onclick = () => {
    const a = leerZ("dv-a", -10000, 10000), b = leerZ("dv-b", -10000, 10000);
    if (a === null || b === null) { $("dv-res").innerHTML = err("Escribí dos números enteros entre −10 000 y 10 000."); return; }
    if (b === 0) { $("dv-res").innerHTML = err("No se puede dividir por cero."); return; }
    if (a % b !== 0) { $("dv-res").innerHTML = `<p class="resultado">${zp(a)} : ${zp(b)}</p><p>No hay ningún entero que multiplicado por ${zp(b)} dé ${zs(a)}: <b>la división no es exacta en ℤ</b>.</p>`; return; }
    const q = N0(a / b);
    $("dv-res").innerHTML = `<p class="resultado">${zp(a)} : ${zp(b)} = ${zs(q)}</p><p>Comprobación: ${zp(q)} · ${zp(b)} = ${zs(a)} ✔ · Signos ${(a < 0) === (b < 0) || a === 0 ? "iguales (o dividendo 0)" : "distintos"} → cociente ${q > 0 ? "positivo" : q < 0 ? "negativo" : "cero"}.</p>`;
  };
}
/* ---------- 5) potencias (pagina2) ---------- */
function iniciarPotencias() {
  if (!$("po-calc")) return;
  $("po-calc").onclick = () => {
    const a = leerZ("po-a", -20, 20), n = leerZ("po-n", 1, 10);
    if (a === null || n === null) { $("po-res").innerHTML = err("La base tiene que ser un entero entre −20 y 20 y el exponente, un natural entre 1 y 10."); return; }
    const v = N0(Math.pow(a, n));
    const factores = Array(n).fill(zp(a)).join(" · ");
    let expl = a < 0 ? `Base negativa y exponente <b>${n % 2 ? "impar" : "par"}</b>: el resultado es <b>${n % 2 ? "negativo" : "positivo"}</b>.` : a > 0 ? "Base positiva: el resultado es positivo." : "Base 0: el resultado es 0.";
    let comp = "";
    if (a !== 0) {
      const m = Math.abs(a), w = -Math.pow(m, n);
      comp = `<div class="clave teal"><b>¡Ojo con los paréntesis!</b><br>(${zs(-m)})${sup(n)} = ${zs(N0(Math.pow(-m, n)))} &nbsp;·&nbsp; −${m}${sup(n)} = ${zs(w)}<br>${n % 2 ? "Con exponente impar dan lo mismo." : "Con exponente par son opuestos: sin paréntesis, la base es " + m + " y el signo menos queda afuera."}</div>`;
    }
    $("po-res").innerHTML = `<p class="resultado">${zp(a)}${sup(n)} = ${n > 1 ? factores + " = " : ""}${zs(v)}</p><p>${expl}</p>${comp}`;
  };
  $("po-calc").click();
}
/* ---------- 6) raíces (pagina2) ---------- */
function iniciarRaices() {
  if (!$("ra-calc")) return;
  $("ra-calc").onclick = () => {
    const x = leerZ("ra-x", -1000000, 1000000), k = parseInt($("ra-k").value, 10);
    if (x === null) { $("ra-res").innerHTML = err("Escribí un radicando entero entre −1 000 000 y 1 000 000."); return; }
    const raiz = raizML(k, zs(x));
    try {
      const r = raizZ(x, k);
      $("ra-res").innerHTML = `<p class="resultado">${raiz} = ${zs(r)}</p><p>Porque ${zp(r)}${sup(k)} = ${zs(x)}.${k === 2 && x > 0 ? ` También ${zp(-r)}² = ${zs(x)}, pero por convención la raíz cuadrada indica el resultado positivo.` : ""}</p>`;
    } catch (e) { $("ra-res").innerHTML = `<p class="resultado">${raiz}</p><p class="error">${e.message}</p>`; }
  };
  $("ra-calc").click();
}
/* ---------- 6 bis) ¿se puede distribuir? (pagina2) ---------- */
function iniciarDistribuir() {
  if (!$("di-calc")) return;
  const CUAD = [1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 144], ENT = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6];
  const llenar = () => {
    const raiz = $("di-op").value[0] === "r", L = raiz ? CUAD : ENT, [a, b] = raiz ? [9, 16] : [-5, 2];
    [["di-a", a], ["di-b", b]].forEach(([id, v]) => { $(id).innerHTML = L.map(n => `<option value="${n}"${n === v ? " selected" : ""}>${zs(n)}</option>`).join(""); });
    $("di-res").innerHTML = "";
  };
  $("di-op").onchange = llenar;
  $("di-calc").onclick = () => {
    const op = $("di-op").value, a = +$("di-a").value, b = +$("di-b").value, raiz = op[0] === "r", prod = op[1] === "p";
    const s = prod ? "·" : "+", dentro = prod ? a * b : a + b, junta = `${prod ? zp(a) : zs(a)} ${s} ${zp(b)}`;
    let l1, l2, igual;
    if (raiz) {
      const ra = Math.sqrt(a), rb = Math.sqrt(b), r = Math.round(Math.sqrt(dentro)), exacta = r * r === dentro, dist = prod ? ra * rb : ra + rb;
      igual = exacta && r === dist;
      l1 = `${raizML(2, junta)} = ${raizML(2, zs(dentro))}${exacta ? ` = <b>${r}</b>` : `, que <b>no es un número entero</b> (${zs(dentro)} no es un cuadrado perfecto)`}`;
      l2 = `${raizML(2, zs(a))} ${s} ${raizML(2, zs(b))} = ${ra} ${s} ${rb} = <b>${dist}</b>`;
    } else {
      const v = dentro * dentro, dist = prod ? a * a * b * b : a * a + b * b;
      igual = v === dist;
      l1 = `${prod && a < 0 ? `[${junta}]` : `(${junta})`}² = ${zp(dentro)}² = <b>${zs(v)}</b>`;
      l2 = `${zp(a)}² ${s} ${zp(b)}² = ${a * a} ${s} ${b * b} = <b>${dist}</b>`;
    }
    const que = raiz ? "La raíz" : "La potencia";
    const fin = igual ? `Los resultados son <b>iguales</b>. ${que} es distributiva respecto de la multiplicación: pasa con cualquier par de números de la lista.` : `Los resultados son <b>distintos</b>. ${que} <b>no</b> es distributiva respecto de la suma: alcanza un ejemplo como este para comprobarlo.`;
    $("di-res").innerHTML = `<p><b>Primero lo de adentro:</b> ${l1}</p><p><b>Distribuyendo:</b> ${l2}</p><div class="clave${igual ? " teal" : ""}">${fin}</div>`;
  };
  llenar(); $("di-calc").click();
}
/* ---------- 7) juego: ¿positivo o negativo? (pagina2) ---------- */
function iniciarSignos() {
  if (!$("sg-pos")) return;
  let actual = null, racha = 0, total = 0, bien = 0;
  const nuevo = () => {
    const a = al(2, 9), n = al(2, 9), tipo = al(0, 2);
    actual = tipo === 0 ? { e: `(${MENOS}${a})${sup(n)}`, neg: n % 2 === 1 } : tipo === 1 ? { e: `${MENOS}${a}${sup(n)}`, neg: true } : { e: `${MENOS}(${MENOS}${a})${sup(n)}`, neg: n % 2 === 0 };
    $("sg-enun").textContent = actual.e; $("sg-fb").textContent = "";
  };
  const resp = neg => {
    if (!actual) return;
    total++;
    if (neg === actual.neg) { bien++; racha++; $("sg-fb").innerHTML = `<span class="ok">${FRASES[al(0, FRASES.length - 1)]}</span> Es ${actual.neg ? "negativo" : "positivo"}.`; if (racha === 10) festejar("¡Racha de 10! 🔥"); }
    else { racha = 0; $("sg-fb").innerHTML = `<span class="error">No.</span> ${actual.e} es ${actual.neg ? "negativo" : "positivo"}. Mirá si hay paréntesis y si el exponente es par o impar.`; }
    $("sg-marc").textContent = `Aciertos: ${bien} de ${total} · Racha: ${racha}`;
    actual = null; setTimeout(nuevo, 1400);
  };
  $("sg-pos").onclick = () => resp(false); $("sg-neg").onclick = () => resp(true);
  nuevo();
}
/* ---------- 8) resolvedor paso a paso (pagina3) ---------- */
function iniciarResolvedor() {
  if (!$("rs-calc")) return;
  const pintar = conectarVista("rs-in", "rs-vista");
  const correr = () => {
    pintar();
    const t = $("rs-in").value;
    try {
      const r = resolver(t);
      const leyenda = r.terminos ? `<p class="leyenda">Cada color es un <b>término</b>: los signos + y − que no están dentro de un paréntesis separan términos.</p>` : "";
      $("rs-res").innerHTML = leyenda + `<ol class="pasos">${r.lineas.map((l, i) => `<li>${i ? "= " : ""}${l}</li>`).join("")}</ol><p class="resultado">Resultado: ${zs(r.valor)}</p>`;
    } catch (e) {
      $("rs-res").innerHTML = err(e instanceof ErrZ ? e.message : "No pude leer el cálculo. Revisá los paréntesis y las operaciones.");
    }
  };
  $("rs-calc").onclick = correr;
  $("rs-in").addEventListener("keydown", e => { if (e.key === "Enter") correr(); });
  document.querySelectorAll("[data-ej]").forEach(b => b.addEventListener("click", () => { $("rs-in").value = b.dataset.ej; correr(); }));
  document.querySelectorAll("[data-ins]").forEach(b => b.addEventListener("click", () => {
    const i = $("rs-in"), s = i.selectionStart ?? i.value.length;
    i.value = i.value.slice(0, s) + b.dataset.ins + i.value.slice(i.selectionEnd ?? s); i.focus(); i.selectionStart = i.selectionEnd = s + b.dataset.ins.length; pintar();
  }));
  correr();
}
/* ---------- 9) Fábrica de cálculos (pagina3) ---------- */
const NIVELES = [
  { nombre: "Nivel 1 · Multiplicar y sumar", cant: 3, r: [-6, 6], pl: ["A · B + C", "A · (B + C)", "A + B · C", "(A − B) · C", "A · B − C"] },
  { nombre: "Nivel 2 · Con división", cant: 4, r: [-8, 8], pl: ["A · B + C · D", "(A + B) · C − D", "A : B + C · D", "A · (B − C) : D", "(A − B) : C + D"] },
  { nombre: "Nivel 3 · Con potencias", cant: 4, r: [-5, 5], pl: ["A² + B · C − D", "(A + B)² : C + D", "A · B² − C · D", "A³ + B · (C − D)", "(A − B)² + C · D"] },
];
function iniciarFabrica() {
  if (!$("fb-ver")) return;
  let nivel = 0, aciertos = 0, ronda = null;
  const pintar = conectarVista("fb-in", "fb-vista");
  const generar = () => {
    const N = NIVELES[nivel];
    for (let intento = 0; intento < 500; intento++) {
      const nums = Array.from({ length: N.cant }, () => { let v = 0; while (Math.abs(v) < 2) v = al(N.r[0], N.r[1]); return v; });
      const pl = N.pl[al(0, N.pl.length - 1)];
      // el primer término de una suma (al comienzo o tras \"(\") se escribe sin paréntesis: (−8 − 4)
      const sol = pl.replace(/(^|\()([ABCD])(?= [+−])/g, (m, a, L) => a + zs(nums["ABCD".indexOf(L)]))
                    .replace(/[ABCD]/g, L => zp(nums["ABCD".indexOf(L)]));
      try {
        const obj = valorDe(sol);
        if (Math.abs(obj) <= 150 && !nums.map(Math.abs).includes(Math.abs(obj))) return { nums: mezclar(nums), obj, sol };
      } catch (e) { /* división no exacta: probar otra vez */ }
    }
    return { nums: [-2, 5, 4, -3], obj: -22, sol: "(−2) · 5 + 4 · (−3)" };
  };
  const mostrar = () => {
    ronda = generar();
    $("fb-nivel").textContent = NIVELES[nivel].nombre;
    $("fb-nums").innerHTML = ronda.nums.map(n => `<span class="chip">${zs(n)}</span>`).join("");
    $("fb-obj").textContent = zs(ronda.obj);
    $("fb-in").value = ""; pintar(); $("fb-fb").innerHTML = ""; $("fb-sol").innerHTML = "";
    $("fb-prog").textContent = `Aciertos en este nivel: ${aciertos} de 3`;
    $("fb-pot").style.display = nivel === 2 ? "block" : "none";
  };
  $("fb-ver").onclick = () => {
    if (!ronda) return;
    let p;
    try { p = parsear($("fb-in").value); } catch (e) { $("fb-fb").innerHTML = err(e instanceof ErrZ ? e.message : "No pude leer el cálculo."); return; }
    const usa = p.lits.map(Math.abs).sort((x, y) => x - y).join(","), deb = ronda.nums.map(Math.abs).sort((x, y) => x - y).join(",");
    if (usa !== deb) { $("fb-fb").innerHTML = err(`Tenés que usar cada número una sola vez: ${ronda.nums.map(zs).join(", ")}. (Los exponentes no cuentan.)`); return; }
    let v;
    try { v = valorDe($("fb-in").value); } catch (e) { $("fb-fb").innerHTML = err(e instanceof ErrZ ? e.message : "No pude resolver el cálculo."); return; }
    if (v !== ronda.obj) { $("fb-fb").innerHTML = `<p class="error">Tu cálculo da ${zs(v)} y el objetivo es ${zs(ronda.obj)}. ¡Probá otra combinación!</p>`; return; }
    aciertos++;
    if (aciertos >= 3 && nivel < 2) { nivel++; aciertos = 0; festejar("¡Subiste de nivel! 🏭"); $("fb-fb").innerHTML = `<p class="ok">¡Correcto! Desbloqueaste el ${NIVELES[nivel].nombre}.</p>`; }
    else { festejar(FRASES[al(0, FRASES.length - 1)]); $("fb-fb").innerHTML = `<p class="ok">¡Correcto! ${vistaCalculo($("fb-in").value)} = ${zs(v)}.</p>`; }
    $("fb-prog").textContent = `Aciertos en este nivel: ${aciertos} de 3`;
    $("fb-nivel").textContent = NIVELES[nivel].nombre; $("fb-nivel-sel").value = String(nivel);
    ronda = null; setTimeout(mostrar, 1800);
  };
  $("fb-in").addEventListener("keydown", e => { if (e.key === "Enter") $("fb-ver").click(); });
  $("fb-otro").onclick = mostrar;
  $("fb-ver-sol").onclick = () => { if (ronda) $("fb-sol").innerHTML = `<p>Una posibilidad: <b>${ronda.sol} = ${zs(ronda.obj)}</b>. ¿Encontrás otra?</p>`; };
  $("fb-nivel-sel").onchange = e => { nivel = parseInt(e.target.value, 10) || 0; aciertos = 0; mostrar(); };
  mostrar();
}

function iniciarTema() {
  iniciarPerforadora(); iniciarPatron(); iniciarContador(); iniciarDivision();
  iniciarPotencias(); iniciarRaices(); iniciarDistribuir(); iniciarSignos(); iniciarResolvedor(); iniciarFabrica();
}
