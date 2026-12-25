/* tema.js · Comodoro en cifras (CUP · 1° año). Usa fmt, leer, al, mezclar, festejar y FRASES de comun.js. */
const $ = id => document.getElementById(id);
const SUPS = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const sup = n => String(n).split("").map(c => SUPS[c]).join("");
/* Raíces en formato de ecuación (MathML): la barra cubre todo el radicando. */
const raizHTML = (rad, k = 2) => {
  const r = /^[\d\s\u00a0\u202f.]+$/.test(String(rad)) ? `<mn>${rad}</mn>` : `<mtext>${rad}</mtext>`;
  return k === 2 ? `<math class="mat"><msqrt>${r}</msqrt></math>` : `<math class="mat"><mroot><mrow>${r}</mrow><mn>${k}</mn></mroot></math>`;
};
// Convierte en un texto fijo del sitio √49, √(16 + 9), ∛8 o ⁴√16 en raíces MathML.
const conRaices = t => String(t).replace(/(⁴√|√|∛)(?:\(([^()]*)\)|(\d{1,3}(?:[ \u00a0]\d{3})*))/g, (m, s, a, b) => raizHTML(a !== undefined ? a : b, s === "√" ? 2 : s === "∛" ? 3 : 4));
const ok = t => `<p class="ok">✔ ${t}</p>`, err = t => `<p class="error">✘ ${t}</p>`;
const NOMBRES = ["unidades", "decenas", "centenas", "unidades de mil", "decenas de mil", "centenas de mil", "unidades de millón", "decenas de millón", "centenas de millón"];

/* ================= INICIO: tablero posicional ================= */
function tablero() {
  if (!$("tp")) return;
  const cif = [0, 0, 0, 0, 0, 0]; // de unidades a centenas de mil
  const dibujar = (brillo = -1) => {
    $("tp").innerHTML = [5, 4, 3, 2, 1, 0].map(i => `<div class="${i === brillo ? "brilla" : ""}"><small>${NOMBRES[i]}</small><b>${cif[i]}</b>
      <button aria-label="Sumar 1 a las ${NOMBRES[i]}" data-i="${i}" data-d="1">+</button><button aria-label="Restar 1 a las ${NOMBRES[i]}" data-i="${i}" data-d="-1">−</button></div>`).join("");
    const n = cif.reduce((s, c, i) => s + c * 10 ** i, 0);
    $("tp-num").textContent = `Número: ${fmt(n)}`;
    const partes = cif.map((c, i) => [c, i]).filter(([c]) => c).reverse().map(([c, i]) => `${c} · ${fmt(10 ** i)}`);
    $("tp-desc").textContent = partes.length ? `Descomposición: ${partes.join(" + ")}` : "Descomposición: 0";
    $("tp").querySelectorAll("button").forEach(b => b.onclick = () => cambiar(+b.dataset.i, +b.dataset.d));
  };
  const cambiar = (i, d) => {
    cif[i] += d; let brillo = i;
    for (let k = 0; k < 6; k++) {
      if (cif[k] > 9) { if (k === 5) { cif[k] = 9; break; } cif[k] -= 10; cif[k + 1]++; brillo = k + 1; }
      if (cif[k] < 0) { if (k === 5 || cif.slice(k + 1).every(c => c === 0)) { cif[k] = 0; break; } cif[k] += 10; cif[k + 1]--; brillo = k + 1; }
    }
    dibujar(brillo);
  };
  $("tp-cero").onclick = () => { cif.fill(0); dibujar(); };
  $("tp-comodoro").onclick = () => { [9, 6, 3, 9, 9, 1].forEach((c, i) => cif[i] = c); dibujar(); };
  dibujar();
}

/* ================= INICIO: desarmar ================= */
function desarmar() {
  if (!$("dn-ver")) return;
  const ir = () => {
    const n = leer("dn-n");
    if (n === null || n > 999999999) { $("dn-res").innerHTML = err("Escribí un número natural de hasta 9 cifras."); return; }
    const s = String(n);
    const filas = s.split("").map((c, k) => { const i = s.length - 1 - k; return `<tr><td style="padding:4px 10px"><b>${c}</b></td><td style="padding:4px 10px">${NOMBRES[i]}</td><td style="padding:4px 10px;text-align:right">${fmt(+c * 10 ** i)}</td></tr>`; }).join("");
    const desc = s.split("").map((c, k) => [+c, s.length - 1 - k]).filter(([c]) => c).map(([c, i]) => i === 0 ? `${c}` : `${c} · ${fmt(10 ** i)}`).join(" + ") || "0";
    const desc10 = s.split("").map((c, k) => [+c, s.length - 1 - k]).filter(([c]) => c).map(([c, i]) => `${c} · 10${sup(i)}`).join(" + ") || "0";
    $("dn-res").innerHTML = `<div style="overflow-x:auto"><table class="tabla-act"><thead><tr><th>Cifra</th><th>Posición</th><th>Valor</th></tr></thead><tbody>${filas}</tbody></table></div>
      <p><b>${fmt(n)}</b> = ${desc}</p><p>Con potencias de 10: ${desc10}</p>`;
  };
  $("dn-ver").onclick = ir; ir();
}

/* ================= INICIO: recta ================= */
function recta() {
  if (!$("rc-svg")) return;
  let pasoR, xR;
  const nueva = () => {
    pasoR = [10, 100, 1000, 5000, 10000][al(0, 4)];
    const k = al(1, 9), medio = Math.random() < .35;
    xR = k * pasoR + (medio ? pasoR / 2 : 0);
    if (xR >= 10 * pasoR) xR = 9 * pasoR;
    $("rc-ini").textContent = "0"; $("rc-fin").textContent = fmt(10 * pasoR);
    let s = `<line x1="20" y1="45" x2="600" y2="45" stroke="#174A86" stroke-width="3"/>`;
    for (let i = 0; i <= 10; i++) { const x = 30 + i * 55; s += `<line x1="${x}" y1="35" x2="${x}" y2="55" stroke="#174A86" stroke-width="3"/>`; }
    s += `<text x="30" y="80" text-anchor="middle" font-size="16" fill="#174A86">0</text><text x="580" y="80" text-anchor="middle" font-size="16" fill="#174A86">${fmt(10 * pasoR)}</text>`;
    s += `<circle cx="${30 + xR / pasoR * 55}" cy="45" r="9" fill="#F59E0B"/>`;
    $("rc-svg").innerHTML = s; $("rc-x").value = ""; $("rc-fb").innerHTML = "";
  };
  $("rc-ver").onclick = () => {
    const v = leer("rc-x");
    if (v === null) { $("rc-fb").innerHTML = err("Escribí un número natural."); return; }
    if (v === xR) { $("rc-fb").innerHTML = ok(`¡Exacto! Cada marca vale ${fmt(pasoR)}.`); festejar(FRASES[al(0, 4)]); }
    else $("rc-fb").innerHTML = err(`Todavía no. Pista: hay 10 saltos iguales entre 0 y ${fmt(10 * pasoR)}, así que cada salto vale ${fmt(pasoR)}.`);
  };
  $("rc-nuevo").onclick = nueva; nueva();
}

/* ================= OPERACIONES: cálculo mental contrarreloj ================= */
function calculoMental() {
  if (!$("cm-empezar")) return;
  let t = 0, pts = 0, resp = 0, reloj = null;
  const gen = () => {
    const tipo = al(0, 5), n = al(11, 99);
    switch (tipo) {
      case 0: { const a = al(1, 9) * 5 + 50; return [`${a} + ${n} + ${100 - a}`, n + 100]; }
      case 1: return [`4 · ${n} · 25`, n * 100];
      case 2: return [`50 · ${n} · 2`, n * 100];
      case 3: { const m = al(2, 9); return [`${m} · 99`, m * 99]; }
      case 4: { const m = al(2, 15); return [`${m} · 101`, m * 101]; }
      default: { const a = al(1, 8) * 100 - 1; return [`${a} + ${n} + 1`, a + n + 1]; }
    }
  };
  const otra = () => { const [q, r] = gen(); resp = r; $("cm-cuenta").textContent = q + " = ?"; $("cm-r").value = ""; $("cm-r").focus(); };
  const fin = () => {
    clearInterval(reloj); reloj = null; $("cm-r").disabled = $("cm-ok").disabled = true;
    $("cm-cuenta").textContent = "¡Tiempo!"; $("cm-fb").innerHTML = `<b>Lograste ${pts} aciertos.</b> ${pts >= 8 ? "¡Sos una máquina de calcular!" : "Volvé a intentarlo usando las propiedades."}`;
    if (pts >= 8) festejar("¡Crack del cálculo! 🧠");
  };
  $("cm-empezar").onclick = () => {
    clearInterval(reloj); t = 60; pts = 0; $("cm-puntos").textContent = "Aciertos: 0"; $("cm-fb").innerHTML = "";
    $("cm-r").disabled = $("cm-ok").disabled = false; otra();
    reloj = setInterval(() => { t--; $("cm-tiempo").textContent = t + " s"; if (t <= 0) fin(); }, 1000);
  };
  const responder = () => {
    const v = leer("cm-r"); if (v === null) return;
    if (v === resp) { pts++; $("cm-puntos").textContent = "Aciertos: " + pts; $("cm-fb").innerHTML = ok("¡Bien!"); }
    else $("cm-fb").innerHTML = err(`Era ${fmt(resp)}.`);
    otra();
  };
  $("cm-ok").onclick = responder;
  $("cm-r").addEventListener("keydown", e => { if (e.key === "Enter") responder(); });
}

/* ================= OPERACIONES: máquina de dividir ================= */
function dividir() {
  if (!$("dv-calc")) return;
  const ir = () => {
    const D = leer("dv-D"), d = leer("dv-d", 1);
    if (D === null || d === null) { $("dv-res").innerHTML = err("Escribí un dividendo natural y un divisor mayor que 0 (no se puede dividir por 0)."); $("dv-graf").innerHTML = ""; return; }
    const c = Math.floor(D / d), r = D % d;
    $("dv-res").innerHTML = `<ol class="pasos"><li>${fmt(D)} : ${fmt(d)} → cociente <b>${fmt(c)}</b>, resto <b>${fmt(r)}</b></li>
      <li>Verificación: ${fmt(d)} · ${fmt(c)} + ${fmt(r)} = ${fmt(d * c)} + ${fmt(r)} = <b>${fmt(d * c + r)}</b> ✔</li>
      <li>El resto (${fmt(r)}) es menor que el divisor (${fmt(d)}). ${r === 0 ? "La división es <b>exacta</b>." : "Si la pregunta es \"cuántos grupos hacen falta\", hay que agregar uno más: " + fmt(c + 1) + "."}</li></ol>`;
    $("dv-graf").innerHTML = c <= 40
      ? Array.from({ length: c }, () => `<span style="background:#BFE3E2;border-radius:8px;padding:4px 8px;font-weight:800">${fmt(d)}</span>`).join("") + (r ? `<span style="background:#FDE7B5;border-radius:8px;padding:4px 8px;font-weight:800">resto ${fmt(r)}</span>` : "")
      : `<p>(Hay ${fmt(c)} grupos de ${fmt(d)}: demasiados para dibujarlos.)</p>`;
  };
  $("dv-calc").onclick = ir; ir();
}

/* ================= POTENCIAS: cuadrados y cubos ================= */
function potencias() {
  if (!$("pc-l")) return;
  const ir = () => {
    const l = +$("pc-l").value, e = +document.querySelector('input[name="pc-t"]:checked').value;
    $("pc-lv").textContent = l;
    $("pc-res").textContent = e === 2 ? `${l}² = ${l} · ${l} = ${fmt(l * l)} cuadraditos` : `${l}³ = ${l} · ${l} · ${l} = ${fmt(l ** 3)} cubitos`;
    const c = Math.min(44, Math.floor(320 / l));
    let svg;
    if (e === 2) {
      svg = `<svg viewBox="0 0 ${l * c + 4} ${l * c + 4}" style="width:${l * c + 4}px;max-width:100%">` +
        Array.from({ length: l * l }, (_, k) => `<rect x="${2 + (k % l) * c}" y="${2 + Math.floor(k / l) * c}" width="${c}" height="${c}" fill="${(k % l + Math.floor(k / l)) % 2 ? "#FDE7B5" : "#fff"}" stroke="#174A86"/>`).join("") + "</svg>";
    } else { // cubo en perspectiva caballera: tres caras visibles
      const s = c * .8, dx = s * .5, dy = s * .5, W = l * s + l * dx + 6, H = l * s + l * dy + 6;
      let r = "";
      for (let i = 0; i < l; i++) for (let j = 0; j < l; j++) {
        r += `<rect x="${3 + i * s}" y="${3 + l * dy + j * s}" width="${s}" height="${s}" fill="#BFE3E2" stroke="#174A86"/>`;
        r += `<polygon points="${3 + i * s + j * dx},${3 + l * dy - j * dy} ${3 + (i + 1) * s + j * dx},${3 + l * dy - j * dy} ${3 + (i + 1) * s + (j + 1) * dx},${3 + l * dy - (j + 1) * dy} ${3 + i * s + (j + 1) * dx},${3 + l * dy - (j + 1) * dy}" fill="#E8F4FB" stroke="#174A86"/>`;
        r += `<polygon points="${3 + l * s + i * dx},${3 + l * dy - i * dy + j * s} ${3 + l * s + (i + 1) * dx},${3 + l * dy - (i + 1) * dy + j * s} ${3 + l * s + (i + 1) * dx},${3 + l * dy - (i + 1) * dy + (j + 1) * s} ${3 + l * s + i * dx},${3 + l * dy - i * dy + (j + 1) * s}" fill="#8CCBC9" stroke="#174A86"/>`;
      }
      svg = `<svg viewBox="0 0 ${W} ${H}" style="width:${W}px;max-width:100%">${r}</svg>`;
    }
    $("pc-dib").innerHTML = svg;
  };
  $("pc-l").oninput = ir; document.querySelectorAll('input[name="pc-t"]').forEach(x => x.onchange = ir); ir();
}

/* ================= POTENCIAS: raíces ================= */
function raices() {
  if (!$("rz-calc")) return;
  const ir = () => {
    const n = leer("rz-n"), k = +$("rz-i").value, R = raizHTML(fmt(n), k);
    if (n === null) { $("rz-res").innerHTML = err("Escribí un número natural."); return; }
    let b = Math.round(n ** (1 / k)); while (b ** k > n) b--; while ((b + 1) ** k <= n) b++;
    $("rz-res").innerHTML = b ** k === n
      ? ok(`${R} = ${fmt(b)}, porque ${fmt(b)}${sup(k)} = ${fmt(n)}.`)
      : `<p class="error">${R} no es un número natural: ${fmt(b)}${sup(k)} = ${fmt(b ** k)} y ${fmt(b + 1)}${sup(k)} = ${fmt((b + 1) ** k)}. Está entre ${fmt(b)} y ${fmt(b + 1)}.</p>`;
  };
  $("rz-calc").onclick = ir; ir();
}

/* ================= COMBINADOS: separador de términos ================= */
// Gramática: suma = prod (± prod)* ; prod = pot ((·|:) pot)* ; pot = base (^ pot)? ; base = número | (suma) | r(suma)
function parsear(txt) {
  let s = txt.replace(/\s+/g, "").replace(/[·×*x]/g, "*").replace(/[:÷/]/g, "/").replace(/[−–]/g, "-")
    .replace(/²/g, "^2").replace(/³/g, "^3").replace(/⁴/g, "^4").replace(/√\(/g, "r(").replace(/√(\d+)/g, "r($1)").replace(/\.(?=\d{3})/g, "");
  let i = 0;
  const fallo = m => { throw new Error(m); };
  const suma = () => { const items = [{ s: "+", n: prod() }]; while (s[i] === "+" || s[i] === "-") { const g = s[i++]; items.push({ s: g, n: prod() }); } return { t: "suma", items }; };
  const prod = () => { const items = [{ op: "*", n: pot() }]; while (s[i] === "*" || s[i] === "/") { const g = s[i++]; items.push({ op: g, n: pot() }); } return items.length === 1 ? items[0].n : { t: "prod", items }; };
  const pot = () => { const b = base(); if (s[i] === "^") { i++; const e = base(); if (e.t !== "num") fallo("El exponente tiene que ser un número."); return { t: "pot", b, e: e.v }; } return b; };
  const base = () => {
    if (/\d/.test(s[i] || "")) { let j = i; while (/\d/.test(s[j] || "")) j++; const v = +s.slice(i, j); i = j; return { t: "num", v }; }
    if (s[i] === "(") { i++; const x = suma(); if (s[i++] !== ")") fallo("Falta cerrar un paréntesis."); return { t: "par", x }; }
    if (s[i] === "r" && s[i + 1] === "(") { i += 2; const x = suma(); if (s[i++] !== ")") fallo("Falta cerrar el paréntesis de la raíz."); return { t: "raiz", x }; }
    fallo(i >= s.length ? "El cálculo está incompleto." : `No entiendo el símbolo \"${s[i]}\".`);
  };
  if (!s) fallo("Escribí un cálculo.");
  const arbol = suma();
  if (i < s.length) fallo(`Sobra algo al final: \"${s.slice(i)}\".`);
  return arbol;
}
function mostrar(n) {
  switch (n.t) {
    case "num": return fmt(n.v);
    case "suma": return n.items.map((it, k) => (k ? ` ${it.s === "-" ? "−" : "+"} ` : "") + mostrar(it.n)).join("");
    case "prod": return n.items.map((it, k) => (k ? (it.op === "*" ? " · " : " : ") : "") + mostrar(it.n)).join("");
    case "pot": return mostrar(n.b) + sup(n.e);
    case "par": return "(" + mostrar(n.x) + ")";
    case "raiz": return `<math class="mat"><msqrt>${mostrarML(n.x)}</msqrt></math>`;
  }
}
// Lo mismo que mostrar(), pero como interior de una raíz: admite potencias y raíces adentro, siempre con la barra completa.
function mostrarML(n) {
  const op = t => `<mo>${t}</mo>`;
  switch (n.t) {
    case "num": return `<mn>${fmt(n.v)}</mn>`;
    case "suma": return "<mrow>" + n.items.map((it, k) => (k ? op(it.s === "-" ? "−" : "+") : "") + mostrarML(it.n)).join("") + "</mrow>";
    case "prod": return "<mrow>" + n.items.map((it, k) => (k ? op(it.op === "*" ? "·" : ":") : "") + mostrarML(it.n)).join("") + "</mrow>";
    case "pot": return `<msup>${mostrarML(n.b)}<mn>${n.e}</mn></msup>`;
    case "par": return "<mrow>" + op("(") + mostrarML(n.x) + op(")") + "</mrow>";
    case "raiz": return `<msqrt>${mostrarML(n.x)}</msqrt>`;
  }
}
// Vista en formato de ecuación de lo que se va escribiendo, aunque todavía esté incompleto.
function vistaML(txt) {
  const E = { "²": 2, "³": 3, "⁴": 4 }, OP = { "*": "·", "x": "·", "×": "·", "/": ":", "÷": ":", "-": "−", "–": "−" };
  const s = txt.replace(/\s+/g, ""); let i = 0;
  const hueco = '<mi mathvariant="normal">□</mi>';
  const fila = enRaiz => {
    const out = [];
    while (i < s.length) {
      const c = s[i];
      if (c === ")" && enRaiz) break;
      if (/\d/.test(c)) { let j = i; while (/[\d.]/.test(s[j] || "")) j++; out.push(`<mn>${s.slice(i, j)}</mn>`); i = j; }
      else if (c === "√") {
        i++;
        if (s[i] === "(") { i++; const d = fila(true); if (s[i] === ")") i++; out.push(`<msqrt>${d || hueco}</msqrt>`); }
        else { let j = i; while (/\d/.test(s[j] || "")) j++; out.push(`<msqrt>${j > i ? `<mn>${s.slice(i, j)}</mn>` : hueco}</msqrt>`); i = j; }
      }
      else if (c === "(") { i++; const d = fila(true); const fin = s[i] === ")"; if (fin) i++; out.push(`<mrow><mo>(</mo>${d}${fin ? "<mo>)</mo>" : ""}</mrow>`); }
      else if (E[c] || c === "^") { i++; let e = E[c]; if (!e) { let j = i; while (/\d/.test(s[j] || "")) j++; e = s.slice(i, j) || "□"; i = j; } out.push(`<msup>${out.pop() || hueco}<mn>${e}</mn></msup>`); }
      else { const o = OP[c] || c; out.push(`<mo>${o.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</mo>`); i++; }
    }
    return out.length ? "<mrow>" + out.join("") + "</mrow>" : "";
  };
  const partes = fila(false);
  return partes ? `<math class="mat">${partes}</math>` : '<span class="st-vacio">Tocá acá y escribí un cálculo</span>';
}
function valor(n) {
  switch (n.t) {
    case "num": return n.v;
    case "suma": return n.items.reduce((acc, it, k) => {
      const v = valor(it.n); if (k === 0) return v;
      if (it.s === "-" && v > acc) throw new Error(`En los naturales no se puede restar ${fmt(acc)} − ${fmt(v)}.`);
      return it.s === "+" ? acc + v : acc - v;
    }, 0);
    case "prod": return n.items.reduce((acc, it, k) => {
      const v = valor(it.n); if (k === 0) return v;
      if (it.op === "*") return acc * v;
      if (v === 0) throw new Error("No se puede dividir por 0.");
      if (acc % v) throw new Error(`${fmt(acc)} : ${fmt(v)} no es exacta: el resultado no es natural.`);
      return acc / v;
    }, 0);
    case "pot": return valor(n.b) ** n.e;
    case "par": return valor(n.x);
    case "raiz": { const x = valor(n.x), r = Math.round(Math.sqrt(x)); if (r * r !== x) throw new Error(`${raizHTML(fmt(x))} no es un número natural.`); return r; }
  }
}
// Un paso dentro de un término: reemplaza paréntesis, potencias y raíces por su valor.
const simple = n => (n.t === "num" ? n : { t: "num", v: valor(n) });
const reducir = n => n.t === "prod" ? { t: "prod", items: n.items.map(it => ({ op: it.op, n: simple(it.n) })) } : simple(n);
function separador() {
  if (!$("st-ir")) return;
  // El cálculo se muestra siempre como ecuación (con la barra de la raíz). El campo de escritura aparece solo al editar.
  const caja = $("st-caja"), campo = $("st-e"), vista = $("st-vista");
  const pintar = () => { vista.innerHTML = vistaML(campo.value); };
  const editar = si => { caja.classList.toggle("editando", si); };
  vista.onclick = () => { editar(true); campo.focus(); campo.setSelectionRange(campo.value.length, campo.value.length); };
  campo.addEventListener("focus", () => editar(true));
  campo.addEventListener("input", pintar);
  const ir = () => {
    const out = $("st-res"); pintar(); editar(false);
    try {
      const a = parsear($("st-e").value);
      const terms = a.items;
      const color = k => `t${k % 6}`;
      let h = `<p><b>1. Separo en términos</b> (${terms.length} ${terms.length === 1 ? "término" : "términos"}):</p><div class="terminos">` +
        terms.map((it, k) => (k ? `<span class="sgn">${it.s === "-" ? "−" : "+"}</span>` : "") + `<span class="term ${color(k)}">${mostrar(it.n)}</span>`).join("") + "</div>";
      h += `<p><b>2. Resuelvo cada término</b> (paréntesis, potencias y raíces; después · y : de izquierda a derecha):</p><ol class="pasos">`;
      const vals = terms.map((it, k) => {
        const v = valor(it.n); let paso = mostrar(it.n);
        if (it.n.t !== "num") {
          const r = reducir(it.n), mr = mostrar(r);
          if (mr !== paso && r.t !== "num") paso += ` = ${mr}`;
          paso += ` = <b>${fmt(v)}</b>`;
        }
        h += `<li><span class="term ${color(k)}">${paso}</span></li>`;
        return v;
      });
      h += "</ol>";
      const total = valor(a);
      if (terms.length > 1) h += `<p><b>3. Sumo y resto de izquierda a derecha:</b> ${vals.map((v, k) => (k ? (terms[k].s === "-" ? " − " : " + ") : "") + fmt(v)).join("")} = <b>${fmt(total)}</b></p>`;
      h += `<p class="resultado">Resultado: ${fmt(total)}</p>`;
      out.innerHTML = h;
    } catch (e) { out.innerHTML = err(e.message); }
  };
  $("st-ir").onclick = ir;
  $("st-e").addEventListener("keydown", e => { if (e.key === "Enter") ir(); });
  document.querySelectorAll("[data-ej]").forEach(b => b.onclick = () => { $("st-e").value = b.dataset.ej; ir(); });
  // Teclado de símbolos: inserta ², ³, ⁴, √( y operaciones donde está el cursor (sin escribir "^").
  document.querySelectorAll(".st-ins").forEach(b => b.onclick = () => {
    const e = $("st-e"), a = e.selectionStart ?? e.value.length, z = e.selectionEnd ?? a, ins = b.dataset.ins;
    e.value = e.value.slice(0, a) + ins + (ins === "√(" ? ")" : "") + e.value.slice(z);
    const p = a + ins.length; editar(true); pintar(); e.focus(); e.setSelectionRange(p, p);
  });
  ir();
}

/* ================= COMBINADOS: detective de errores ================= */
const CASOS = [
  { r: "4 + 6 · 2 = 10 · 2 = 20", ops: ["Sumó antes de multiplicar (correcto: 16).", "Se equivocó al multiplicar 10 · 2.", "No hay error.", "Tenía que dividir."] },
  { r: "(2 + 3)² = 2² + 3² = 13", ops: ["La potencia no se distribuye en la suma (correcto: 25).", "2² no es 4.", "Tenía que restar.", "No hay error."] },
  { r: "3² · 2 = 6 · 2 = 12", ops: ["Calculó 3² como 3 · 2 (correcto: 18).", "Tenía que sumar.", "2 · 6 no es 12.", "No hay error."] },
  { r: "24 : 4 · 2 = 24 : 8 = 3", ops: ["· y : se resuelven de izquierda a derecha (correcto: 12).", "24 : 8 no es 3.", "Tenía que sumar.", "No hay error."] },
  { r: "50 − 6 · 7 = 44 · 7 = 308", ops: ["Restó antes de multiplicar (correcto: 8).", "Se equivocó en 44 · 7.", "6 · 7 no es 42.", "No hay error."] },
  { r: "√(16 + 9) = √16 + √9 = 7", ops: ["La raíz no se distribuye en la suma (correcto: 5).", "√16 no es 4.", "Tenía que multiplicar.", "No hay error."] },
  { r: "2 · 10³ = 20³ = 8 000", ops: ["Multiplicó antes de resolver la potencia (correcto: 2 000).", "20³ no es 8 000.", "No hay error.", "Tenía que dividir."] },
];
function detective() {
  if (!$("de-enun")) return;
  let orden = mezclar([...CASOS.keys()]), pos = 0;
  const mostrarCaso = () => {
    const c = CASOS[orden[pos % orden.length]];
    $("de-enun").innerHTML = conRaices(c.r); $("de-fb").innerHTML = "";
    $("de-ops").innerHTML = mezclar(c.ops.map((o, k) => ({ o, ok: k === 0 }))).map(x => `<label class="opcion"><input type="radio" name="de" data-ok="${x.ok}"> ${conRaices(x.o)}</label>`).join("");
    $("de-ops").querySelectorAll("input").forEach(inp => inp.onchange = () => {
      const bien = inp.dataset.ok === "true";
      inp.closest(".opcion").classList.add(bien ? "bien" : "mal");
      $("de-fb").innerHTML = bien ? ok("¡Caso resuelto, detective!") : err("Mirá de nuevo el orden: primero potencias y raíces, después · y :, al final + y −.");
      if (bien) { festejar("¡Caso resuelto! 🕵️"); $("de-ops").querySelectorAll("input").forEach(x => x.disabled = true); }
    });
  };
  $("de-otro").onclick = () => { pos++; mostrarCaso(); };
  mostrarCaso();
}

/* ================= ESCAPE ROOM ================= */
const CANDADOS = [
  { t: "Candado 1 · El mapa antiguo", q: "En el mapa aparece el número 172 405. El código es el valor de la cifra 7 dividido por 100.", r: 700, p: "La cifra 7 está en las decenas de mil: vale 70 000." },
  { t: "Candado 2 · La brújula", q: "El código es el resultado de 3 · 4² − √49 + 2³.", r: 49, p: "Separá en términos: 3 · 16 | 7 | 8." },
  { t: "Candado 3 · La caja de herramientas", q: "Una división por 12 tiene cociente 15 y resto 9. El código es el dividendo.", r: 189, p: "Usá D = d · c + r." },
  { t: "Candado 4 · La puerta", q: "El código final es (5 + 5)² : 4 + ∛8 · 10.", r: 45, p: "Primero el paréntesis: 10² = 100. Después 100 : 4 y ∛8 · 10." },
];
function escape() {
  if (!$("er-empezar")) return;
  let actual = 0, t = 600, reloj = null;
  const mmss = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  const pintar = () => {
    $("er-candados").innerHTML = CANDADOS.map((c, k) => `<div class="candado ${k < actual ? "abierto" : k === actual ? "actual" : ""}"><span>${k < actual ? "🔓" : "🔒"}</span>${k + 1}</div>`).join("");
    if (actual < CANDADOS.length) { $("er-tit").textContent = CANDADOS[actual].t; $("er-txt").innerHTML = conRaices(CANDADOS[actual].q); }
  };
  const terminar = gano => {
    clearInterval(reloj); reloj = null; $("er-juego").hidden = true;
    $("er-fin").innerHTML = gano
      ? `<div class="clave teal"><strong>¡Escaparon! 🎉</strong> Abrieron los cuatro candados${$("er-reloj").checked ? ` con ${mmss(t)} de sobra` : ""}. El Albatros los espera para volar sobre Comodoro.</div>`
      : `<div class="clave"><strong>Se terminó el tiempo ⏰</strong> Abrieron ${actual} de 4 candados. ¡Revisen los cálculos y vuelvan a intentarlo!</div>`;
    if (gano) festejar("¡Escaparon! 🔓");
  };
  $("er-empezar").onclick = () => {
    clearInterval(reloj); actual = 0; t = 600; $("er-fin").innerHTML = ""; $("er-fb").innerHTML = ""; $("er-juego").hidden = false; $("er-cod").value = "";
    $("er-tiempo").textContent = $("er-reloj").checked ? "10:00" : "sin reloj";
    if ($("er-reloj").checked) reloj = setInterval(() => { t = Math.max(0, t - 1); $("er-tiempo").textContent = mmss(t); if (t === 0) terminar(false); }, 1000);
    pintar(); $("er-cod").focus();
  };
  const probar = () => {
    if ($("er-juego").hidden) return;
    const v = leer("er-cod");
    if (v === null) { $("er-fb").innerHTML = err("Escribí un código numérico."); return; }
    if (v === CANDADOS[actual].r) {
      actual++; $("er-cod").value = ""; $("er-fb").innerHTML = ok("¡Clic! El candado se abrió."); pintar();
      if (actual === CANDADOS.length) terminar(true);
    } else $("er-fb").innerHTML = err("El candado no se abre. Revisen el cálculo separando en términos.");
  };
  $("er-probar").onclick = probar;
  $("er-cod").addEventListener("keydown", e => { if (e.key === "Enter") probar(); });
  $("er-pista").onclick = () => {
    if ($("er-juego").hidden) return;
    if (reloj) t = Math.max(0, t - 30);
    $("er-fb").innerHTML = `<p>💡 ${conRaices(CANDADOS[actual].p)}</p>`;
  };
  pintar();
}

function iniciarTema() { tablero(); desarmar(); recta(); calculoMental(); dividir(); potencias(); raices(); separador(); detective(); escape(); }
