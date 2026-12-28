/* tema.js · Letras con viento a favor (álgebra, 2° año CUP).
   Utilidades de comun.js: fmt, leer, al, mezclar, festejar, FRASES. */

/* =================== Polinomios: {clave → coeficiente} ===================
   La clave de un monomio es el texto ordenado de letras con exponentes, por ejemplo "a1b2" o "x2"; "" es el término independiente. */
function clave(m) { return Object.keys(m).filter(k => m[k]).sort().map(k => k + m[k]).join(""); }
function desclave(k) { const m = {}; (k.match(/[a-z]\d+/g) || []).forEach(t => { m[t[0]] = +t.slice(1); }); return m; }
const P = {
  num: c => (c === 0 ? {} : { "": c }),
  letra: l => ({ [l + "1"]: 1 }),
  limpiar(p) { const r = {}; for (const k in p) if (Math.abs(p[k]) > 1e-9) r[k] = p[k]; return r; },
  suma(p, q) { const r = { ...p }; for (const k in q) r[k] = (r[k] || 0) + q[k]; return P.limpiar(r); },
  esc(p, c) { const r = {}; for (const k in p) r[k] = p[k] * c; return P.limpiar(r); },
  mult(p, q) {
    let r = {};
    for (const a in p) for (const b in q) {
      const m = desclave(a), n = desclave(b);
      for (const l in n) m[l] = (m[l] || 0) + n[l];
      r = P.suma(r, { [clave(m)]: p[a] * q[b] });
    }
    return r;
  },
  igual(p, q) { const d = P.suma(p, P.esc(q, -1)); return Object.keys(d).length === 0; },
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
function numDec(c) { return Number.isInteger(c) ? fmt(Math.abs(c)) : fmt(Math.round(Math.abs(c) * 1000) / 1000); }
/* Polinomio → texto ordenado por grado: 3x² − 2x + 5 */
function polTxt(p) {
  const ks = Object.keys(p).sort((a, b) => P.grado(b) - P.grado(a) || a.localeCompare(b));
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
    while (ver() && (ver().t === "+" || ver().t === "-")) { const op = toma().t, q = termino(); p = P.suma(p, op === "+" ? q : P.esc(q, -1)); }
    return p;
  }
  function termino() {
    let p = factor();
    for (;;) {
      const k = ver();
      if (!k) break;
      if (k.t === "*") { toma(); p = P.mult(p, factor()); }
      else if (k.t === "÷") {
        toma(); const q = factor(), ks = Object.keys(q);
        if (ks.length !== 1 || ks[0] !== "" ) throw new Error("Solo se puede dividir por un número.");
        p = P.esc(p, 1 / q[""]);
      }
      else if (k.t === "n" || k.t === "l" || k.t === "(") p = P.mult(p, factor()); // multiplicación implícita: 2x, 3(x+1)
      else break;
    }
    return p;
  }
  function factor() {
    const k = ver();
    if (k && k.t === "-") { toma(); return P.esc(factor(), -1); }
    if (k && k.t === "+") { toma(); return factor(); }
    return potencia();
  }
  function potencia() {
    let base = atomo();
    while (ver() && ver().t === "^") {
      toma(); const e = toma();
      if (!e || e.t !== "n" || !Number.isInteger(e.v) || e.v < 0 || e.v > 6) throw new Error("El exponente tiene que ser un número natural chico.");
      let r = P.num(1); for (let j = 0; j < e.v; j++) r = P.mult(r, base); base = r;
    }
    return base;
  }
  function atomo() {
    const k = toma();
    if (!k) throw new Error("La expresión está incompleta.");
    if (k.t === "n") return P.num(k.v);
    if (k.t === "l") { if (!letras.includes(k.v)) throw new Error("Usá solo las letras " + letras.split("").join(", ") + "."); return P.letra(k.v); }
    if (k.t === "(") { const p = expr(); if (!ver() || toma().t !== ")") throw new Error("Falta cerrar un paréntesis."); return p; }
    throw new Error("Hay un signo fuera de lugar.");
  }
  const r = expr();
  if (i < T.length) throw new Error("Hay algo de más al final o falta un signo.");
  return r;
}
/* ¿La expresión escrita está reducida? (sin paréntesis y con un solo término de cada tipo) */
function estaReducida(texto) {
  const s = normalizar(texto);
  if (/[()]/.test(s)) return false;
  const partes = s.replace(/^[+-]/, "").split(/[+-]/).filter(Boolean);
  return partes.length === Object.keys(leerExpr(texto)).length || (partes.length === 1 && Object.keys(leerExpr(texto)).length === 0);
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
/* Agrega debajo del campo los botones de símbolos y (si no se pasa otra función de vista) el recuadro con la expresión como en la carpeta */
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
  const pintar = () => { v.innerHTML = vistaExpr(inp.value) || '<span class="leyenda">Acá vas a ver tu expresión como en la carpeta.</span>'; };
  inp.addEventListener("input", pintar); pintar();
}
const escribir = (inp, t) => { inp.value = t; inp.dispatchEvent(new Event("input")); };
const menos = n => fmt(n).replace("-", "−");
const fb = (el, ok, txt) => { el.innerHTML = `<span class="${ok ? "ok" : "error"}">${txt}</span>`; };

/* =================== Inicio: traductor =================== */
const FRASES_TR = [
  ["El doble de un número", "2n"], ["El triple de un número, disminuido en 5", "3n - 5"], ["El cuadrado de un número, aumentado en 1", "n^2 + 1"],
  ["El consecutivo de un número", "n + 1"], ["El opuesto del doble de un número", "-2n"], ["El doble de la suma entre un número y 7", "2(n + 7)"],
  ["La suma de un número y su consecutivo", "n + n + 1"], ["El cuádruple de un número, aumentado en 3", "4n + 3"], ["El cubo de un número, menos 8", "n^3 - 8"],
  ["El triple de la diferencia entre un número y 2", "3(n - 2)"], ["La mitad de un número, aumentada en 6", "n÷2 + 6"], ["El cuadrado del anterior de un número", "(n - 1)^2"],
];
function iniciarTraductor() {
  const fr = document.getElementById("tr-frase"); if (!fr) return;
  let orden = mezclar(FRASES_TR), idx = 0, aciertos = 0, hecha = false;
  const inp = document.getElementById("tr-in"), out = document.getElementById("tr-fb");
  const mostrar = () => { fr.textContent = "\"" + orden[idx][0] + "\""; escribir(inp, ""); out.textContent = ""; hecha = false; };
  conectarVista("tr-in", true);
  document.getElementById("tr-ver").onclick = () => {
    try {
      const p = leerExpr(inp.value, "n"), ok = P.igual(p, leerExpr(orden[idx][1], "n"));
      if (ok) {
        if (!hecha) { aciertos++; hecha = true; document.getElementById("tr-racha").textContent = "Aciertos: " + aciertos; }
        fb(out, true, "¡Correcto! " + FRASES[al(0, FRASES.length - 1)] + " Forma reducida: " + polTxt(p) + ".");
        if (aciertos % 5 === 0 && hecha) festejar("¡" + aciertos + " aciertos!");
      } else {
        const n = 3, tuyo = valor(p, { n }), esp = valor(leerExpr(orden[idx][1], "n"), { n });
        fb(out, false, `Todavía no. Probá con n = 3: tu expresión da ${menos(tuyo)}, pero la frase da ${menos(esp)}. Revisá el orden de las operaciones y los paréntesis.`);
      }
    } catch (e) { fb(out, false, e.message); }
  };
  inp.addEventListener("keydown", e => { if (e.key === "Enter") document.getElementById("tr-ver").click(); });
  document.getElementById("tr-otra").onclick = () => { idx = (idx + 1) % orden.length; mostrar(); };
  mostrar();
}

/* =================== Página 1: patrón y valor numérico =================== */
function iniciarPatron() {
  const r = document.getElementById("pat-n"); if (!r) return;
  const svg = document.getElementById("pat-svg");
  const dibujar = () => {
    const n = +r.value, lado = Math.min(44, 600 / n), x0 = (640 - lado * n) / 2, y0 = 75 - lado / 2;
    let s = "";
    for (let k = 0; k < n; k++) s += `<rect x="${x0 + k * lado}" y="${y0}" width="${lado}" height="${lado}" fill="#DCEBF7"/>`;
    const v = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#F59E0B" stroke-width="5" stroke-linecap="round"/>`;
    s += v(x0, y0, x0, y0 + lado);
    for (let k = 0; k < n; k++) { const a = x0 + k * lado; s += v(a, y0, a + lado, y0) + v(a, y0 + lado, a + lado, y0 + lado) + v(a + lado, y0, a + lado, y0 + lado); }
    svg.innerHTML = s + `<text x="320" y="140" text-anchor="middle" font-weight="800" fill="#174A86" font-size="16">${n} panel${n > 1 ? "es" : ""}</text>`;
    document.getElementById("pat-nv").textContent = n;
    document.getElementById("pat-res").textContent = `Varillas: 3 · ${n} + 1 = ${3 * n + 1}`;
  };
  r.addEventListener("input", dibujar); dibujar();
  document.getElementById("pat-ver").onclick = () => {
    const v = leer("pat-q"), out = document.getElementById("pat-fb");
    if (v === null) return fb(out, false, "Escribí un número natural.");
    if (v === 301) { fb(out, true, "¡Exacto! 3 · 100 + 1 = 301 varillas."); festejar("¡301!"); }
    else if (v === 400) fb(out, false, "400 sería si cada panel usara 4 varillas sin compartir. Recordá que los vecinos comparten una.");
    else fb(out, false, "Revisá: reemplazá n por 100 en 3n + 1.");
  };
}
function iniciarValorNumerico() {
  const b = document.getElementById("vn-calc"); if (!b) return;
  const calc = () => {
    const out = document.getElementById("vn-res"), texto = document.getElementById("vn-exp").value;
    const x = leer("vn-x", -1000), y = leer("vn-y", -1000);
    if (x === null || y === null) return fb(out, false, "Escribí valores enteros para x y para y.");
    try {
      const p = leerExpr(texto, "xy");
      // reemplazo visible: cada letra se cambia por su valor entre paréntesis (con · si va pegada a un número, letra o paréntesis)
      const base = texto.trim().replace(/[<>&"]/g, "").replace(/\^(\d+)/g, (m, d) => supTxt(d)).replace(/\*/g, "·").replace(/-/g, "−");
      const rep = base.replace(/([0-9)⁰¹²³⁴⁵⁶⁷⁸⁹])?\s*([xy])/gi, (m, prev, l) => {
        const v = l.toLowerCase() === "x" ? x : y; return (prev ? prev + " · " : m.slice(0, -1)) + "(" + menos(v) + ")";
      }).replace(/\)\s*\(/g, ") · (");
      out.innerHTML = `<div class="subst">${vistaExpr(base)} &nbsp;→&nbsp; ${vistaExpr(rep)} = <span style="color:var(--teal)">${menos(valor(p, { x, y }))}</span></div>`;
    } catch (e) { fb(out, false, e.message); }
  };
  conectarVista("vn-exp", true); b.onclick = calc; calc();
}
const DESAFIOS_VN = [
  [(v) => `3x² − 2x, para x = ${menos(v)}`, v => 3 * v * v - 2 * v],
  [(v) => `−x² + 5, para x = ${menos(v)}`, v => -v * v + 5],
  [(v) => `(x − 2)², para x = ${menos(v)}`, v => (v - 2) ** 2],
  [(v) => `4 − 3x, para x = ${menos(v)}`, v => 4 - 3 * v],
  [(v) => `x³ + 1, para x = ${menos(v)}`, v => v ** 3 + 1],
  [(v) => `2x² + x − 6, para x = ${menos(v)}`, v => 2 * v * v + v - 6],
];
function iniciarDesafioVN() {
  const enun = document.getElementById("dv-enun"); if (!enun) return;
  let actual;
  const nuevo = () => { const d = DESAFIOS_VN[al(0, DESAFIOS_VN.length - 1)], v = al(-4, 4) || -1; actual = d[1](v); enun.textContent = d[0](v); document.getElementById("dv-r").value = ""; document.getElementById("dv-fb").textContent = ""; };
  document.getElementById("dv-ver").onclick = () => {
    const v = parseInt(document.getElementById("dv-r").value, 10), out = document.getElementById("dv-fb");
    if (!Number.isFinite(v)) return fb(out, false, "Escribí un número entero.");
    if (v === actual) { fb(out, true, FRASES[al(0, FRASES.length - 1)]); festejar(); }
    else fb(out, false, "Todavía no. Escribí el reemplazo con paréntesis y revisá los signos de las potencias.");
  };
  document.getElementById("dv-otro").onclick = nuevo; nuevo();
}

/* =================== Página 2: laboratorio de fichas =================== */
const TIPOS = { 2: { txt: "x²", cls: "t2", w: 78, h: 78 }, 1: { txt: "x", cls: "t1", w: 26, h: 78 }, 0: { txt: "1", cls: "t0", w: 26, h: 26 } };
let LAB = null;
function iniciarLab() {
  const tab = document.getElementById("lab"); if (!tab) return;
  const vacio = document.getElementById("lab-vacio"), msg = document.getElementById("lab-msg");
  let fichas = [], sig = 0;
  const cuenta = () => { const c = { 2: [0, 0], 1: [0, 0], 0: [0, 0] }; fichas.forEach(f => c[f.g][f.s > 0 ? 0 : 1]++); return c; };
  const reducida = () => { const c = cuenta(), p = {}; [2, 1, 0].forEach(g => { const v = c[g][0] - c[g][1]; if (v) p[g ? "x" + g : ""] = v; }); return p; };
  function actualizar() {
    const c = cuenta(), partes = [];
    [2, 1, 0].forEach(g => { const l = g === 2 ? "x²" : g === 1 ? "x" : ""; if (c[g][0]) partes.push(" + " + (c[g][0] === 1 && l ? "" : c[g][0]) + l); if (c[g][1]) partes.push(" − " + (c[g][1] === 1 && l ? "" : c[g][1]) + l); });
    let larga = partes.join("").trim(); larga = larga.startsWith("+") ? larga.slice(2) : larga.startsWith("−") ? "−" + larga.slice(2) : larga;
    document.getElementById("lab-larga").textContent = larga || "0";
    document.getElementById("lab-red").textContent = polTxt(reducida());
    vacio.style.display = fichas.length ? "none" : "grid";
  }
  function crear(g, s, x, y) {
    const T = TIPOS[g], el = document.createElement("button");
    el.className = "ficha " + T.cls + (s < 0 ? " neg" : ""); el.type = "button";
    el.textContent = (s < 0 ? "−" : "") + T.txt;
    el.setAttribute("aria-label", "Ficha " + (s < 0 ? "negativa " : "positiva ") + (g === 2 ? "equis al cuadrado" : g === 1 ? "equis" : "uno"));
    const W = tab.clientWidth, H = tab.clientHeight;
    const f = { id: sig++, g, s, el, x: Math.max(4, Math.min(W - T.w - 4, x ?? al(8, Math.max(8, W - T.w - 8)))), y: Math.max(4, Math.min(H - T.h - 4, y ?? al(8, Math.max(8, H - T.h - 8)))) };
    el.style.left = f.x + "px"; el.style.top = f.y + "px";
    tab.appendChild(el); fichas.push(f); arrastrable(f); actualizar();
    return f;
  }
  function quitar(lista) {
    lista.forEach(f => { f.el.classList.add("chau"); setTimeout(() => f.el.remove(), 450); });
    fichas = fichas.filter(f => !lista.includes(f)); actualizar();
  }
  function choque(a, b) { const A = TIPOS[a.g], B = TIPOS[b.g]; return a.x < b.x + B.w && b.x < a.x + A.w && a.y < b.y + B.h && b.y < a.y + A.h; }
  function soltar(f) {
    const par = fichas.find(o => o !== f && o.g === f.g && o.s === -f.s && choque(f, o));
    if (par) { quitar([f, par]); msg.innerHTML = `<span class="ok">¡Par nulo! ${TIPOS[f.g].txt} + (−${TIPOS[f.g].txt}) = 0</span>`; return; }
    const otro = fichas.find(o => o !== f && choque(f, o) && o.g !== f.g && o.s === -f.s);
    if (otro) msg.innerHTML = `<span class="error">${TIPOS[f.g].txt} y ${TIPOS[otro.g].txt} no son del mismo tipo: no forman un par nulo.</span>`;
  }
  function arrastrable(f) {
    let dx = 0, dy = 0, mov = false;
    f.el.addEventListener("pointerdown", e => { f.el.setPointerCapture(e.pointerId); const r = tab.getBoundingClientRect(); dx = e.clientX - r.left - f.x; dy = e.clientY - r.top - f.y; mov = true; f.el.classList.add("arrastrando"); });
    f.el.addEventListener("pointermove", e => {
      if (!mov) return; const r = tab.getBoundingClientRect(), T = TIPOS[f.g];
      f.x = Math.max(0, Math.min(r.width - T.w, e.clientX - r.left - dx)); f.y = Math.max(0, Math.min(r.height - T.h, e.clientY - r.top - dy));
      f.el.style.left = f.x + "px"; f.el.style.top = f.y + "px";
    });
    const fin = () => { if (!mov) return; mov = false; f.el.classList.remove("arrastrando"); soltar(f); };
    f.el.addEventListener("pointerup", fin); f.el.addEventListener("pointercancel", fin);
    f.el.addEventListener("keydown", e => {
      const paso = 12, mapa = { ArrowLeft: [-paso, 0], ArrowRight: [paso, 0], ArrowUp: [0, -paso], ArrowDown: [0, paso] };
      if (mapa[e.key]) { e.preventDefault(); const T = TIPOS[f.g]; f.x = Math.max(0, Math.min(tab.clientWidth - T.w, f.x + mapa[e.key][0])); f.y = Math.max(0, Math.min(tab.clientHeight - T.h, f.y + mapa[e.key][1])); f.el.style.left = f.x + "px"; f.el.style.top = f.y + "px"; }
      else if (e.key === "Delete" || e.key === "Backspace") { quitar([f]); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); soltar(f); }
    });
  }
  function ordenar() {
    const W = tab.clientWidth; let x = 8, y = 8, filaH = 0;
    [[2, 1], [1, 1], [0, 1], [2, -1], [1, -1], [0, -1]].forEach(([g, s]) => {
      fichas.filter(f => f.g === g && f.s === s).forEach(f => {
        const T = TIPOS[g]; if (x + T.w > W - 8) { x = 8; y += filaH + 8; filaH = 0; }
        f.x = x; f.y = y; f.el.style.left = x + "px"; f.el.style.top = y + "px"; x += T.w + 6; filaH = Math.max(filaH, T.h);
      });
      x += 12;
    });
  }
  function pares() {
    const borrar = [];
    [2, 1, 0].forEach(g => { const pos = fichas.filter(f => f.g === g && f.s > 0), neg = fichas.filter(f => f.g === g && f.s < 0); const k = Math.min(pos.length, neg.length); borrar.push(...pos.slice(0, k), ...neg.slice(0, k)); });
    if (!borrar.length) { msg.textContent = "No hay pares nulos para juntar."; return; }
    quitar(borrar); msg.innerHTML = `<span class="ok">Se juntaron ${borrar.length / 2} par${borrar.length > 2 ? "es" : ""} nulo${borrar.length > 2 ? "s" : ""}.</span>`;
  }
  function cargar(exp) { vaciar(); const p = leerExpr(exp, "x"); /* exp como lista de términos sin reducir */
    exp.replace(/−/g, "-").replace(/\s+/g, "").match(/[+-]?[^+-]+/g).forEach(t => {
      const q = leerExpr(t, "x"); Object.keys(q).forEach(k => { const g = k === "" ? 0 : +k.slice(1), c = q[k]; for (let j = 0; j < Math.abs(c); j++) crear(g, Math.sign(c)); });
    }); ordenar(); return p; }
  function vaciar() { fichas.forEach(f => f.el.remove()); fichas = []; msg.textContent = ""; actualizar(); }
  document.querySelectorAll("[data-add]").forEach(b => b.onclick = () => { const [g, s] = b.dataset.add.split(",").map(Number); crear(g, s); msg.textContent = ""; });
  document.getElementById("lab-pares").onclick = pares;
  document.getElementById("lab-ordenar").onclick = ordenar;
  document.getElementById("lab-vaciar").onclick = vaciar;
  LAB = { cargar, vaciar, reducida };
  actualizar();
}
const RETOS = [
  { tipo: "armar", exp: "2x^2 + 3x + 1", txt: "Armá en el tablero: 2x² + 3x + 1" },
  { tipo: "armar", exp: "x^2 - 2x + 4", txt: "Armá en el tablero: x² − 2x + 4" },
  { tipo: "reducir", exp: "3x + 2 - x - 5", txt: "Reducí: 3x + 2 − x − 5" },
  { tipo: "reducir", exp: "2x^2 + x - x^2 + 3x", txt: "Reducí: 2x² + x − x² + 3x" },
  { tipo: "reducir", exp: "x^2 - 4x + 3 + 2x^2 + 4x - 1", txt: "Reducí: x² − 4x + 3 + 2x² + 4x − 1" },
  { tipo: "armar", exp: "-x^2 + 3x - 2", txt: "Armá en el tablero: −x² + 3x − 2" },
  { tipo: "reducir", exp: "2x^2 + 3x + 4 - x^2 - 5x - 1", txt: "Reducí: 2x² + 3x + 4 − x² − 5x − 1 (¡son las fichas de la clase 4!)" },
  { tipo: "reducir", exp: "-2x + 5 + 3x^2 - 4 + 2x - x^2", txt: "Reducí: −2x + 5 + 3x² − 4 + 2x − x²" },
];
function iniciarRetos() {
  const enun = document.getElementById("reto-enun"); if (!enun || !LAB) return;
  let n = 0; const logrados = new Set();
  const ctrl = document.getElementById("reto-escribir"), out = document.getElementById("reto-fb"), inp = document.getElementById("reto-in");
  conectarVista("reto-in");
  function mostrar() {
    const R = RETOS[n]; enun.textContent = R.txt; out.textContent = ""; escribir(inp, "");
    document.getElementById("reto-nivel").textContent = `Reto ${n + 1} de ${RETOS.length} · Logrados: ${logrados.size}`;
    if (R.tipo === "armar") { LAB.vaciar(); ctrl.style.display = "none"; document.getElementById("reto-ayuda").textContent = "Usá los botones para agregar fichas. Cuando termines, tocá \"Comprobar\"."; }
    else { LAB.cargar(R.exp); ctrl.style.display = "block"; document.getElementById("reto-ayuda").textContent = "Las fichas ya están en el tablero. Formá los pares nulos (arrastrando o con el botón) y escribí la expresión reducida."; }
  }
  document.getElementById("reto-ver").onclick = () => {
    const R = RETOS[n], meta = leerExpr(R.exp, "x");
    try {
      let ok;
      if (R.tipo === "armar") ok = P.igual(LAB.reducida(), meta);
      else { const p = leerExpr(inp.value, "x"); ok = P.igual(p, meta) && estaReducida(inp.value); if (P.igual(p, meta) && !ok) return fb(out, false, "Es equivalente, pero todavía no está reducida: juntá los términos semejantes."); }
      if (ok) { logrados.add(n); fb(out, true, "¡Reto logrado! " + FRASES[al(0, FRASES.length - 1)]); festejar(); document.getElementById("reto-nivel").textContent = `Reto ${n + 1} de ${RETOS.length} · Logrados: ${logrados.size}`; }
      else fb(out, false, R.tipo === "armar" ? "Todavía no. Mirá la expresión reducida debajo del tablero y comparala con la pedida." : "Todavía no. Revisá los signos al juntar términos semejantes.");
    } catch (e) { fb(out, false, e.message); }
  };
  document.getElementById("reto-sig").onclick = () => { n = (n + 1) % RETOS.length; mostrar(); };
  mostrar();
}

/* =================== Página 3: modelo de área, factor común, detective =================== */
function iniciarArea() {
  const svg = document.getElementById("am-svg"); if (!svg) return;
  const ids = ["a", "b", "c", "x"];
  const dib = () => {
    const v = {}; ids.forEach(k => { v[k] = +document.getElementById("am-" + k).value; document.getElementById("am-" + k + "v").textContent = v[k]; });
    const anchoTot = v.b * v.x + v.c, u = Math.min(560 / anchoTot, 190 / v.a), x0 = 50, y0 = 30, h = v.a * u;
    let s = "", x = x0;
    for (let k = 0; k < v.b; k++) {
      s += `<rect x="${x}" y="${y0}" width="${v.x * u}" height="${h}" fill="#DCEBF7" stroke="#174A86" stroke-width="2"/><text x="${x + v.x * u / 2}" y="${y0 - 8}" text-anchor="middle" font-weight="800" fill="#0E7C7B" font-size="20">x</text>`;
      s += `<text x="${x + v.x * u / 2}" y="${y0 + h / 2 + 6}" text-anchor="middle" font-weight="800" fill="#174A86" font-size="20">${v.a}x</text>`; x += v.x * u;
    }
    s += `<rect x="${x}" y="${y0}" width="${v.c * u}" height="${h}" fill="#FFF1D6" stroke="#174A86" stroke-width="2"/><text x="${x + v.c * u / 2}" y="${y0 - 8}" text-anchor="middle" font-weight="800" fill="#B45309" font-size="20">${v.c}</text>`;
    s += `<text x="${x + v.c * u / 2}" y="${y0 + h / 2 + 6}" text-anchor="middle" font-weight="800" fill="#174A86" font-size="20">${v.a * v.c}</text>`;
    s += `<text x="${x0 - 12}" y="${y0 + h / 2 + 6}" text-anchor="end" font-weight="800" fill="#174A86" font-size="18">${v.a}</text>`;
    svg.innerHTML = s;
    const bx = v.b === 1 ? "x" : v.b + "x", prod = v.a * (v.b * v.x + v.c);
    document.getElementById("am-res").innerHTML = `<p class="resultado">${v.a} · (${bx} + ${v.c}) = ${v.a * v.b}x + ${v.a * v.c}</p>` +
      `<p>Con x = ${v.x}: ${v.a} · (${v.b === 1 ? "" : v.b + " · "}${v.x} + ${v.c}) = ${prod} &nbsp;y&nbsp; ${v.a * v.b} · ${v.x} + ${v.a * v.c} = ${v.a * v.b * v.x + v.a * v.c} ✔</p>`;
  };
  ids.forEach(k => document.getElementById("am-" + k).addEventListener("input", dib)); dib();
}
const mcd = (a, b) => (b ? mcd(b, a % b) : Math.abs(a));
const FC = [["6x + 9"], ["10a − 15"], ["12x + 18"], ["x² + 7x"], ["4x² − 6x"], ["14m − 21"], ["8x² + 12x"], ["−5y − 20"], ["9a² + 3a"], ["15x − 10"]];
function iniciarFactorComun() {
  const enun = document.getElementById("fc-enun"); if (!enun) return;
  let i = al(0, FC.length - 1);
  const cf = document.getElementById("fc-f"), cp = document.getElementById("fc-p");
  const pintar = () => { document.getElementById("fc-vista").innerHTML = `${FC[i][0]} = ${vistaExpr(cf.value) || "□"} · (${vistaExpr(cp.value) || "□"})`; };
  cf.addEventListener("input", pintar); conectarVista("fc-p", false, pintar);
  const mostrar = () => { enun.textContent = FC[i][0]; cf.value = ""; escribir(cp, ""); document.getElementById("fc-fb").textContent = ""; };
  document.getElementById("fc-ver").onclick = () => {
    const out = document.getElementById("fc-fb");
    try {
      const meta = leerExpr(FC[i][0]), f = leerExpr(document.getElementById("fc-f").value), q = leerExpr(document.getElementById("fc-p").value);
      if (!P.igual(P.mult(f, q), meta)) return fb(out, false, "Si aplicás la distributiva, no vuelve a dar la expresión original. Revisá.");
      const coefs = Object.values(q).map(c => Math.round(Math.abs(c)));
      const g = coefs.reduce(mcd, 0);
      const letrasEnTodos = "abmnxy".split("").some(l => Object.keys(q).every(k => (desclave(k)[l] || 0) > 0));
      if (g > 1 || letrasEnTodos || Object.values(q).some(c => !Number.isInteger(c))) return fb(out, false, "Es correcto, pero no es el mayor factor común: todavía se puede sacar algo más afuera.");
      fb(out, true, "¡Muy bien! Control: " + polTxt(f) + " · (" + polTxt(q) + ") = " + polTxt(meta)); festejar();
    } catch (e) { fb(out, false, e.message); }
  };
  document.getElementById("fc-otro").onclick = () => { i = (i + 1) % FC.length; mostrar(); };
  mostrar();
}
/* =================== ¿Son equivalentes? =================== */
const PARES_EQ = [["4x + 3", "7x"], ["3 · (x + 2)", "3x + 6"], ["2x + 3x", "5x²"], ["−(x − 4)", "−x − 4"], ["6x + 9", "3 · (2x + 3)"], ["5x − 2 · (x − 1)", "3x + 2"]];
function iniciarEquivalentes() {
  const A = document.getElementById("eq-a"), B = document.getElementById("eq-b"); if (!A) return;
  const out = document.getElementById("eq-res"), ej = document.getElementById("eq-ej");
  conectarVista("eq-a"); conectarVista("eq-b");
  const comparar = () => {
    let p, q;
    try { p = leerExpr(A.value, "x"); } catch (e) { return fb(out, false, "Expresión A: " + e.message); }
    try { q = leerExpr(B.value, "x"); } catch (e) { return fb(out, false, "Expresión B: " + e.message); }
    const xs = [-3, -2, -1, 0, 1, 2, 3], f = xs.map(x => [x, valor(p, { x }), valor(q, { x })]);
    const si = f.filter(r => r[1] === r[2]).map(r => menos(r[0])), no = f.find(r => r[1] !== r[2]), iguales = P.igual(p, q);
    const tabla = `<div style="overflow-x:auto"><table class="tabla-eq"><thead><tr><th>x</th><th>A</th><th>B</th><th>¿Coinciden?</th></tr></thead><tbody>` +
      f.map(r => `<tr class="${r[1] === r[2] ? "si" : "no"}"><td>${menos(r[0])}</td><td>${menos(r[1])}</td><td>${menos(r[2])}</td><td>${r[1] === r[2] ? "✔ sí" : "✘ no"}</td></tr>`).join("") + "</tbody></table></div>";
    const lista = si.length > 1 ? si.slice(0, -1).join(", ") + " y " + si[si.length - 1] : si[0];
    let txt;
    if (iguales) txt = `<div class="clave teal"><strong>Son equivalentes</strong><br>Coinciden en todos los valores de la tabla y las dos se reducen a la misma expresión: <b>${polTxt(p)}</b>. Por eso van a coincidir para cualquier valor de x.</div>`;
    else txt = `<div class="clave"><strong>No son equivalentes</strong><br>${no ? `Por ejemplo, para x = ${menos(no[0])}, A vale ${menos(no[1])} y B vale ${menos(no[2])}. ` : ""}Reducidas son distintas: A es <b>${polTxt(p)}</b> y B es <b>${polTxt(q)}</b>.${si.length ? `<br>¡Atención! Coinciden para x = ${lista}, pero eso no alcanza.` : ""}</div>`;
    out.innerHTML = tabla + txt;
  };
  PARES_EQ.forEach(([a, b]) => {
    const t = document.createElement("button"); t.type = "button"; t.textContent = a + "  y  " + b;
    t.onclick = () => { escribir(A, a); escribir(B, b); comparar(); }; ej.appendChild(t);
  });
  [A, B].forEach(c => { c.addEventListener("input", () => { out.innerHTML = ""; }); c.addEventListener("keydown", e => { if (e.key === "Enter") comparar(); }); });
  document.getElementById("eq-ver").onclick = comparar; comparar();
}
/* Casos del detective: [enunciado, pasos, índice del paso con error, explicación] */
const CASOS = [
  ["Reducí: 3x + 2x", ["3x + 2x", "= 5x²"], 1, "Al sumar términos semejantes se suman los coeficientes y la parte literal no cambia: 3x + 2x = 5x."],
  ["Distribuí: 2 · (x + 6)", ["2 · (x + 6)", "= 2x + 6"], 1, "El 2 multiplica a los dos términos: 2 · (x + 6) = 2x + 12."],
  ["Valor numérico de −x² para x = 3", ["−x² con x = 3", "= −(3)²", "= (−3)²", "= 9"], 2, "El signo menos no se eleva al cuadrado: −(3)² = −9. El error está al meter el menos dentro del paréntesis."],
  ["Distribuí y reducí: −3 · (x − 4) + 5", ["−3 · (x − 4) + 5", "= −3x − 12 + 5", "= −3x − 7"], 1, "(−3) · (−4) = +12. Lo correcto es −3x + 12 + 5 = −3x + 17."],
  ["Reducí: 4a + 3 − a", ["4a + 3 − a", "= 4a − a + 3", "= 3a + 3", "= 6a"], 3, "3a y 3 no son semejantes: la respuesta correcta es 3a + 3."],
  ["Factor común: 6x + 9", ["6x + 9", "= 3 · 2x + 3 · 3", "= 3 · (2x + 9)"], 2, "Dentro del paréntesis queda lo que resulta de dividir cada término por 3: 6x + 9 = 3 · (2x + 3)."],
  ["Valor numérico de 2x + 5 para x = −4", ["2x + 5 con x = −4", "= 2 · (−4) + 5", "= −8 + 5", "= 3"], 3, "−8 + 5 = −3: al sumar números de distinto signo se restan los módulos y queda el signo del de mayor módulo."],
  ["Reducí: −(2x − 7) + 3x", ["−(2x − 7) + 3x", "= −2x − 7 + 3x", "= x − 7"], 1, "El menos delante del paréntesis cambia todos los signos: −(2x − 7) = −2x + 7. Resultado: x + 7."],
];
function iniciarDetective() {
  const cont = document.getElementById("det-pasos"); if (!cont) return;
  let orden = mezclar(CASOS.map((_, k) => k)), n = 0, puntos = 0;
  const marc = () => { document.getElementById("det-marcador").textContent = `Caso ${n + 1} de ${CASOS.length} · Puntaje: ${puntos}`; };
  function mostrar() {
    const [enun, pasos, mal, expl] = CASOS[orden[n]];
    document.getElementById("det-enun").textContent = enun; document.getElementById("det-fb").innerHTML = ""; marc();
    cont.innerHTML = pasos.map((p, k) => `<button class="paso-det" data-k="${k}">${p}</button>`).join("");
    let hecho = false;
    cont.querySelectorAll(".paso-det").forEach(b => b.onclick = () => {
      if (hecho) return; hecho = true; const k = +b.dataset.k;
      cont.querySelectorAll(".paso-det")[mal].classList.add("bien");
      if (k === mal) { puntos++; marc(); festejar("¡Error encontrado! 🔍"); document.getElementById("det-fb").innerHTML = `<div class="clave teal"><strong>¡Bien, detective!</strong> ${expl}</div>`; }
      else { b.classList.add("mal"); document.getElementById("det-fb").innerHTML = `<div class="clave coral"><strong>Ese paso está bien.</strong> El error está en el renglón marcado en verde. ${expl}</div>`; }
      if (n === CASOS.length - 1) document.getElementById("det-fb").innerHTML += `<p class="ok">Terminaste los ${CASOS.length} casos con ${puntos} aciertos. Tocá \"Siguiente caso\" para volver a empezar.</p>`;
    });
  }
  document.getElementById("det-sig").onclick = () => { n++; if (n >= CASOS.length) { n = 0; puntos = 0; orden = mezclar(orden); } mostrar(); };
  mostrar();
}

function iniciarTema() {
  iniciarTraductor(); iniciarPatron(); iniciarValorNumerico(); iniciarDesafioVN();
  iniciarLab(); iniciarRetos(); iniciarArea(); iniciarFactorComun(); iniciarEquivalentes(); iniciarDetective();
}
