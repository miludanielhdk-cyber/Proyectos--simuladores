/* tema.js · Polinomios en obra (6° año CUP) · simuladores del tema */
const $ = id => document.getElementById(id);
const SUPS = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const pot = (n, v = "x") => n === 0 ? "" : n === 1 ? v : v + String(n).split("").map(c => SUPS[c]).join("");
const nm = (v, d = 3) => v.toLocaleString("es-AR", { maximumFractionDigits: d, useGrouping: "min2" }).replace(".", "\u00a0").replace("-", "−");
// término c·xⁿ sin signo · polinomio a texto (c[i] = coeficiente de xⁱ)
const mono = (c, n, v = "x") => { const a = Math.abs(c); return (a === 1 && n > 0 ? "" : nm(a)) + pot(n, v); };
const monoS = (c, n) => (c < 0 ? "−" : "") + mono(c, n);
function pol(c, v = "x") {
  let s = "";
  for (let i = c.length - 1; i >= 0; i--) if (c[i]) s += s ? (c[i] < 0 ? " − " : " + ") + mono(c[i], i, v) : (c[i] < 0 ? "−" : "") + mono(c[i], i, v);
  return s || "0";
}
const grado = c => { for (let i = c.length - 1; i >= 0; i--) if (c[i]) return i; return -1; };
const valor = (c, x) => c.reduceRight((s, k) => s * x + k, 0);
const entero = (id, min, max) => { const t = $(id).value.trim(), v = Number(t); return t !== "" && Number.isInteger(v) && v >= min && v <= max ? v : null; };
const pn = v => v < 0 ? `(${nm(v)})` : nm(v);
const casillas = (pre, n, ini, rot) => `<b>${rot} =</b>` + ini.slice(0, n + 1).map((v, k) => { const g = n - k; return `<span style="white-space:nowrap"><input type="number" id="${pre}${g}" value="${v}" min="-20" max="20" aria-label="${rot}: ${g ? "coeficiente de x a la " + g : "término independiente"}"> <b>${pot(g)}${g ? " +" : ""}</b></span>`; }).join("");
const leerC = (pre, n) => { const r = []; for (let i = 0; i <= n; i++) { const v = entero(pre + i, -20, 20); if (v === null) return null; r.push(v); } return r; };
const ERR = '<p class="error">Usá números enteros entre −20 y 20 en todos los casilleros (0 si el término falta).</p>';
const TXT = (x, y, t, s = 16, f = "#174A86") => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-size="${s}" font-weight="800" fill="${f}">${t}</text>`;

function iniciarTema() {
  /* ---------- Inicio: terraza ---------- */
  if ($("te-x")) {
    const pintar = () => {
      const x = Number($("te-x").value), e = 22, X = x * e;
      $("te-xt").textContent = nm(x);
      const r = (a, b, w, h, c, t) => w > 0 && h > 0 ? `<rect x="${a}" y="${b}" width="${w}" height="${h}" fill="${c}" stroke="#174A86" stroke-width="2"/>${w > 30 && h > 26 ? TXT(a + w / 2, b + h / 2, t) : ""}` : "";
      $("te-svg").innerHTML = `<svg viewBox="0 0 320 250" style="width:100%;height:auto" role="img" aria-label="Terraza de 8 por 5 metros ampliada ${nm(x)} metros">${r(8, 8, 176, 110, "#DCE9F5", "40")}${r(184, 8, X, 110, "#FDE7BF", "5x")}${r(8, 118, 176, X, "#FDE7BF", "8x")}${r(184, 118, X, X, "#CDE8E6", "x²")}</svg>`;
      $("te-res").innerHTML = `<p>A(${nm(x)}) = ${nm(x)}² + 13 · ${nm(x)} + 40 = <b>${nm(x * x + 13 * x + 40)} m²</b></p><p>Control: (${nm(x)} + 8) · (${nm(x)} + 5) = ${nm(x + 8)} · ${nm(x + 5)} = <b>${nm((x + 8) * (x + 5))} m²</b></p>`;
    };
    $("te-x").addEventListener("input", pintar); pintar();
  }

  /* ---------- Página 1: laboratorio y desafío ---------- */
  if ($("lb-coefs")) {
    $("lb-coefs").innerHTML = casillas("lb", 4, [0, 2, -1, 3, -4], "P(x)");
    const ver = () => {
      const c = leerC("lb", 4), x = entero("lb-x", -10, 10), out = $("lb-res");
      if (!c || x === null) { out.innerHTML = c ? '<p class="error">Elegí un valor entero de x entre −10 y 10.</p>' : ERR; return; }
      const g = grado(c);
      if (g < 0) { out.innerHTML = '<div class="clave">Todos los coeficientes son 0: es el <b>polinomio nulo</b>, que no tiene grado.</div>'; return; }
      const falta = []; for (let i = g - 1; i >= 0; i--) if (!c[i]) falta.push(i ? pot(i) : "el término independiente");
      let s1 = "", s2 = "";
      for (let i = g; i >= 0; i--) if (c[i]) {
        const sg = s1 ? (c[i] < 0 ? " − " : " + ") : (c[i] < 0 ? "−" : ""), a = Math.abs(c[i]);
        s1 += sg + (i ? (a === 1 ? "" : a + " · ") + pn(x) + (i > 1 ? SUPS[i] : "") : a);
        const t = c[i] * x ** i; s2 += s2 ? (t < 0 ? " − " : " + ") + nm(Math.abs(t)) : nm(t);
      }
      const v = valor(c, x);
      out.innerHTML = `<p class="resultado">P(x) = ${pol(c)}</p><div class="grid2"><div class="clave"><strong>Elementos</strong><br>Grado: <b>${g}</b><br>Coeficiente principal: <b>${nm(c[g])}</b><br>Término independiente: <b>${nm(c[0])}</b><br>${falta.length ? "Incompleto: falta " + falta.join(", ") : "Está completo"}</div>
        <div class="clave teal"><strong>Valor numérico</strong><br>P(${nm(x)}) = ${s1}<br>P(${nm(x)}) = ${s2}<br>P(${nm(x)}) = <b>${nm(v)}</b>${v === 0 ? `<br>🎯 Entonces ${nm(x)} es una <b>raíz</b> de P(x).` : ""}</div></div>`;
    };
    $("lb-ver").onclick = ver;
    $("lb-azar").onclick = () => { for (let i = 0; i <= 4; i++) $("lb" + i).value = Math.random() < .25 ? 0 : al(-6, 6); $("lb-x").value = al(-3, 3); ver(); };
    ver();
    let c, x;
    const otro = () => { c = [al(-9, 9), al(-5, 5), al(1, 4) * (Math.random() < .5 ? -1 : 1), Math.random() < .4 ? al(1, 2) : 0]; x = [-3, -2, -1, 2, 3][al(0, 4)]; $("vn-en").textContent = `P(x) = ${pol(c)}   ·   P(${nm(x)}) = ?`; $("vn-r").value = ""; $("vn-fb").textContent = ""; };
    $("vn-ver").onclick = () => { const r = entero("vn-r", -9999, 9999), f = $("vn-fb"); if (r === null) { f.innerHTML = '<span class="error">Escribí un número entero.</span>'; return; } if (r === valor(c, x)) { f.innerHTML = '<span class="ok">✔ ¡Correcto!</span>'; festejar(FRASES[al(0, FRASES.length - 1)]); } else f.innerHTML = `<span class="error">✘ Todavía no.</span> Reemplazá x por ${pn(x)} con paréntesis y calculá primero las potencias.`; };
    $("vn-otro").onclick = otro; otro();
  }

  /* ---------- Página 2: calculadora y desafío ---------- */
  if ($("op-p")) {
    $("op-p").innerHTML = casillas("p", 3, [0, 0, 2, 5], "P(x)");
    $("op-q").innerHTML = casillas("q", 3, [0, 1, 3, -2], "Q(x)");
    const ver = () => {
      const p = leerC("p", 3), q = leerC("q", 3), t = $("op-t").value, out = $("op-res");
      if (!p || !q) { out.innerHTML = ERR; return; }
      const op = { s: "+", r: "−", m: "·" }[t]; let h = `<p class="resultado">(${pol(p)}) ${op} (${pol(q)})</p>`, r;
      if (t === "m") {
        r = Array(7).fill(0); const tp = [3, 2, 1, 0].filter(i => p[i]), tq = [3, 2, 1, 0].filter(i => q[i]);
        if (!tp.length || !tq.length) { out.innerHTML = h + '<p>Uno de los factores es el polinomio nulo: el producto es <b>0</b>.</p>'; return; }
        tp.forEach(i => tq.forEach(j => r[i + j] += p[i] * q[j]));
        h += `<p>Cada celda es el producto del término de la fila por el de la columna:</p><div style="overflow-x:auto"><table class="tabla-sec" style="border-collapse:collapse"><tr><th style="padding:8px 14px">·</th>${tq.map(j => `<th style="padding:8px 14px;background:var(--navy);color:#fff">${monoS(q[j], j)}</th>`).join("")}</tr>${tp.map(i => `<tr><th style="padding:8px 14px;background:var(--navy);color:#fff">${monoS(p[i], i)}</th>${tq.map(j => `<td style="padding:8px 14px;border:1.5px solid var(--borde);text-align:center">${monoS(p[i] * q[j], i + j)}</td>`).join("")}</tr>`).join("")}</table></div><p>Se suman los términos semejantes:</p>`;
      } else {
        const qq = q.map(v => t === "r" ? (v ? -v : 0) : v); r = p.map((v, i) => v + qq[i]);
        h += "<ol class='pasos'>" + (t === "r" ? `<li>Se cambian todos los signos de Q(x): ${pol(qq)}</li>` : "") + [3, 2, 1, 0].filter(i => p[i] || qq[i]).map(i => `<li>${i ? "Términos en " + pot(i) : "Términos independientes"}: ${nm(p[i])} ${qq[i] < 0 ? "−" : "+"} ${nm(Math.abs(qq[i]))} = ${nm(r[i])}</li>`).join("") + "</ol>";
      }
      const vp = valor(p, 1), vq = valor(q, 1);
      out.innerHTML = h + `<p class="resultado">Resultado: <b>${pol(r)}</b></p><p>Control con x = 1: ${pn(vp)} ${op} ${pn(vq)} = ${nm(valor(r, 1))}, y el resultado con x = 1 también da ${nm(valor(r, 1))}. ✔</p>`;
    };
    $("op-ver").onclick = ver; $("op-t").onchange = ver; ver();
    let R;
    const nz = m => { const v = al(1, m); return Math.random() < .5 ? -v : v; };
    const otro = () => { const a = al(1, 3), b = nz(6), c = al(1, 3), d = nz(6); R = [b * d, a * d + b * c, a * c]; $("pr-en").textContent = `(${pol([b, a])}) · (${pol([d, c])})`; ["a", "b", "c"].forEach(k => $("pr-" + k).value = ""); $("pr-fb").textContent = ""; };
    $("pr-ver").onclick = () => {
      const v = ["c", "b", "a"].map(k => entero("pr-" + k, -999, 999)), f = $("pr-fb");
      if (v.includes(null)) { f.innerHTML = '<span class="error">Completá los tres casilleros con enteros.</span>'; return; }
      const mal = v.map((k, i) => k === R[i] ? null : ["el término independiente", "el coeficiente de x", "el coeficiente de x²"][i]).filter(Boolean);
      if (!mal.length) { f.innerHTML = `<span class="ok">✔ ¡Correcto! ${pol(R)}</span>`; festejar(FRASES[al(0, FRASES.length - 1)]); } else f.innerHTML = `<span class="error">✘ Revisá ${mal.join(" y ")}.</span> Armá el cuadro de doble entrada.`;
    };
    $("pr-otro").onclick = otro; otro();
  }

  /* ---------- Página 3: mosaico ---------- */
  if ($("mo-svg")) {
    const pintar = () => {
      const b = Number($("mo-b").value), s = Number($("mo-s").value), A = 150, B = 18 + b * 13; $("mo-bt").textContent = b;
      const r = (x, y, w, h, c, t, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="#174A86" stroke-width="2" rx="2"/>${TXT(x + w / 2, y + h / 2, t, w < 40 || h < 40 ? 15 : 22, f)}`;
      $("mo-svg").innerHTML = `<svg viewBox="0 0 320 320" style="width:100%;max-width:400px;height:auto" role="img" aria-label="Cuadrado de lado x más ${b} dividido en cuatro piezas">${TXT(36 + A / 2, 14, "x")}${TXT(36 + A + s + B / 2, 14, b)}${TXT(16, 30 + A / 2, "x")}${TXT(16, 30 + A + s + B / 2, b)}${r(36, 30, A, A, "#2B5283", "x²", "#fff")}${r(36 + A + s, 30, B, A, "#FFB938", b === 1 ? "x" : b + "x", "#1F2937")}${r(36, 30 + A + s, A, B, "#FFB938", b === 1 ? "x" : b + "x", "#1F2937")}${r(36 + A + s, 30 + A + s, B, B, "#0E7C7B", b * b, "#fff")}</svg>`;
      $("mo-res").innerHTML = `<ol class="pasos"><li>Un cuadrado de lado x: área <b>x²</b></li><li>Dos rectángulos iguales de x por ${b}: 2 · ${b} · x = <b>${2 * b}x</b></li><li>Un cuadrado de lado ${b}: área <b>${b * b}</b></li></ol><p class="resultado">(x + ${b})² = x² + ${2 * b}x + ${b * b}</p>`;
    };
    $("mo-b").oninput = $("mo-s").oninput = pintar; pintar();

    /* cubo desarmable: 8 prismas dibujados de atrás hacia adelante */
    const TIPOS = [["a³", "#2B5283", 1, "un cubo de arista a"], ["a²b", "#F59E0B", 3, "tres placas de base a² y altura b"], ["ab²", "#EF6F6C", 3, "tres barras de largo a y sección b²"], ["b³", "#0E7C7B", 1, "un cubito de arista b"]];
    let foco = -1;
    const cubo = () => {
      const s = $("cu-s").value / 100 * 1.1, th = $("cu-g").value * Math.PI / 180, ph = .5, L = [2, 1], E = 46;
      const pr = (x, y, z) => { x -= 1.5 + s / 2; y -= 1.5 + s / 2; z -= 1.5 + s / 2; return [200 + E * (-x * Math.sin(th) + y * Math.cos(th)), 175 - E * (z * Math.cos(ph) - (x * Math.cos(th) + y * Math.sin(th)) * Math.sin(ph))]; };
      const P = []; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) P.push([i, j, k]);
      P.sort((u, v) => u[0] + u[1] + u[2] - v[0] - v[1] - v[2]);
      const cara = (pts, col, op, o) => `<polygon points="${pts.map(q => pr(...q).map(n => n.toFixed(1)).join(",")).join(" ")}" fill="${col}" stroke="#0F2440" stroke-width="1.3" stroke-linejoin="round" opacity="${o}"/>` + (op ? `<polygon points="${pts.map(q => pr(...q).map(n => n.toFixed(1)).join(",")).join(" ")}" fill="${op > 0 ? "#fff" : "#000"}" opacity="${Math.abs(op) * o}"/>` : "");
      $("cu-svg").innerHTML = `<svg viewBox="0 0 400 350" style="width:100%;height:auto" role="img" aria-label="Cubo de arista a más b separado en ocho piezas">` + P.map(p => {
        const n = p[0] + p[1] + p[2], o = foco < 0 || foco === n ? 1 : .13, col = TIPOS[n][1];
        const [x, y, z] = p.map(v => v ? 2 + s : 0), [w, d, h] = p.map(v => L[v]), X = x + w, Y = y + d, Z = z + h;
        return cara([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], col, .28, o) + cara([[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]], col, 0, o) + cara([[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], col, -.2, o);
      }).join("") + "</svg>";
      $("cu-res").innerHTML = foco < 0 ? '<p class="resultado">(a + b)³ = a³ + 3a²b + 3ab² + b³</p><p>Ejemplo con a = 2 y b = 1: 8 + 12 + 6 + 1 = 27 = 3³.</p>' : `<div class="clave"><strong>${TIPOS[foco][2] === 1 ? "" : TIPOS[foco][2]}${TIPOS[foco][0]}</strong><br>Son ${TIPOS[foco][3]}.</div>`.replace("Son un", "Es un");
    };
    $("cu-bot").innerHTML = TIPOS.map((t, i) => `<button class="btn sec" data-i="${i}" style="border-left:12px solid ${t[1]}">${t[0]}</button>`).join("") + '<button class="btn sec" data-i="-1">Todas</button>';
    $("cu-bot").querySelectorAll("button").forEach(b => b.onclick = () => { foco = Number(b.dataset.i); cubo(); });
    $("cu-s").oninput = $("cu-g").oninput = cubo; cubo();

    /* cálculo mental */
    let sol, pts = 0, fin = 0, reloj = null, ultimo = "";
    const nuevo = () => { let m, d, t; do { m = [20, 30, 40, 50, 60, 100, 200][al(0, 6)]; d = al(1, m >= 100 ? 5 : 4); t = `${m + d} · ${m - d}`; } while (t === ultimo); ultimo = t; sol = [m * m - d * d, m, d]; $("cm-en").textContent = t + " = ?"; $("cm-r").value = ""; $("cm-r").focus({ preventScroll: true }); };
    const parar = () => { clearInterval(reloj); reloj = null; };
    const estado = () => $("cm-est").textContent = reloj ? `⏱️ ${Math.max(0, Math.ceil((fin - Date.now()) / 1000))} s · Aciertos: ${pts}` : `Aciertos: ${pts}`;
    $("cm-ini").onclick = () => { parar(); pts = 0; fin = Date.now() + 60000; $("cm-caja").hidden = false; $("cm-fb").textContent = ""; nuevo();
      reloj = setInterval(() => { if (Date.now() >= fin) { parar(); estado(); $("cm-caja").hidden = true; $("cm-en").textContent = `¡Tiempo! Resolviste ${pts}.`; if (pts >= 5) festejar("¡Gran cálculo mental! ⚡"); } else estado(); }, 250); estado(); };
    $("cm-libre").onclick = () => { parar(); pts = 0; $("cm-caja").hidden = false; $("cm-fb").textContent = ""; nuevo(); estado(); };
    const resp = () => { const r = entero("cm-r", 0, 99999); if (r === null) { $("cm-fb").innerHTML = '<span class="error">Escribí un número natural.</span>'; return; }
      const [v, m, d] = sol, ok = r === v; if (ok) pts++;
      $("cm-fb").innerHTML = `<span class="${ok ? "ok" : "error"}">${ok ? "✔ ¡Bien!" : "✘ No."}</span> ${m + d} · ${m - d} = ${nm(m)}² − ${d}² = ${nm(m * m)} − ${d * d} = <b>${nm(v)}</b>`; estado(); nuevo(); };
    $("cm-ver").onclick = resp; $("cm-r").addEventListener("keydown", e => { if (e.key === "Enter") resp(); });

    /* detective: [enunciado, pasos, índice del error, explicación] */
    const CASOS = [
      ["(2x + 3)²", ["(2x + 3)² = (2x)² + 2 · 2x · 3 + 3²", "= 2x² + 12x + 9"], 1, "(2x)² = 4x²: el exponente afecta también al coeficiente. Correcto: 4x² + 12x + 9."],
      ["(3x² − x + 2) − (x² − 4x + 5)", ["= 3x² − x + 2 − x² − 4x + 5", "= 2x² − 5x + 7"], 0, "Al sacar el paréntesis cambian todos los signos: 3x² − x + 2 − x² + 4x − 5 = 2x² + 3x − 3."],
      ["P(−2), si P(x) = −x² + 3x", ["P(−2) = −(−2)² + 3 · (−2)", "= 4 − 6", "= −2"], 1, "−(−2)² = −4, porque primero se calcula la potencia y después se aplica el signo menos. Correcto: −4 − 6 = −10."],
      ["(x + 4) · (x − 2)", ["= x · x − 2 · x + 4 · x − 4 · 2", "= x² − 2x + 4x − 8", "= x² − 2x − 8"], 2, "−2x + 4x = 2x. Correcto: x² + 2x − 8."],
      ["(x − 1)³", ["= x³ − 3 · x² · 1 + 3 · x · 1² − 1³", "= x³ − 3x² + 3x + 1"], 1, "El último término es −1³ = −1. Los signos se alternan. Correcto: x³ − 3x² + 3x − 1."],
      ["(5 + 2x) · (5 − 2x)", ["Son binomios conjugados", "= (2x)² − 5²", "= 4x² − 25"], 1, "El término que mantiene su signo es 5, así que va primero: 5² − (2x)² = 25 − 4x²."],
      ["Grado de P(x) = 7 + x³ − 2x⁵", ["Los exponentes son 0, 3 y 5", "El primer término es 7, así que el coeficiente principal es 7", "El grado es 5"], 1, "El coeficiente principal acompaña a la mayor potencia, no al primer término escrito. Es −2."],
      ["3x² · (2x³ − 4)", ["= 3x² · 2x³ − 3x² · 4", "= 6x⁶ − 12x²"], 1, "Al multiplicar potencias de igual base se suman los exponentes: x² · x³ = x⁵. Correcto: 6x⁵ − 12x²."]];
    let n = 0, ac = 0, hecho = false;
    const caso = () => { hecho = false; const c = CASOS[n]; $("de-num").textContent = `Caso ${n + 1} de ${CASOS.length}`; $("de-fb").innerHTML = "";
      $("de-caso").innerHTML = `<strong>${c[0]}</strong>` + c[1].map((p, i) => `<button class="opcion" data-i="${i}" style="width:100%;text-align:left;background:#fff;font:inherit;font-weight:700">Paso ${i + 1}: ${p}</button>`).join("");
      $("de-caso").querySelectorAll("button").forEach(b => b.onclick = () => { if (hecho) return; hecho = true; const ok = Number(b.dataset.i) === c[2]; if (ok) ac++; b.classList.add(ok ? "bien" : "mal"); $("de-caso").querySelectorAll("button")[c[2]].classList.add("bien");
        $("de-pts").textContent = `Aciertos: ${ac}`; $("de-fb").innerHTML = `<div class="clave ${ok ? "teal" : "coral"}"><strong>${ok ? "✔ ¡Lo encontraste!" : `✘ El error está en el paso ${c[2] + 1}.`}</strong><br>${c[3]}</div>`;
        if (n === CASOS.length - 1) { $("de-fb").innerHTML += `<p class="resultado">Resolviste ${ac} de ${CASOS.length} casos.</p>`; if (ac >= 6) festejar("¡Gran detective! 🕵️"); } }); };
    $("de-sig").onclick = () => { if (!hecho) { $("de-fb").innerHTML = "<p>Primero elegí un paso.</p>"; return; } if (n < CASOS.length - 1) { n++; caso(); } };
    $("de-rein").onclick = () => { n = 0; ac = 0; $("de-pts").textContent = "Aciertos: 0"; caso(); };
    caso();
  }

  /* ---------- Página 4: caja ---------- */
  if ($("ca-x")) {
    const V = x => 4 * x ** 3 - 100 * x * x + 600 * x, gx = x => 46 + x * 25, gy = v => 215 - v * .165;
    let curva = ""; for (let i = 0; i <= 100; i++) curva += (i ? "L" : "M") + gx(i / 10).toFixed(1) + " " + gy(V(i / 10)).toFixed(1);
    const pintar = () => {
      const x = Number($("ca-x").value), e = 9, c = x * e; $("ca-xt").textContent = nm(x);
      const q = (a, b) => `<rect x="${a}" y="${b}" width="${c}" height="${c}" fill="#fff" stroke="#F59E0B" stroke-width="2" stroke-dasharray="4 3"/>`;
      $("ca-plano").innerHTML = `<svg viewBox="0 0 310 235" style="width:100%;height:auto" role="img" aria-label="Cartulina con cortes de ${nm(x)} cm"><rect x="20" y="30" width="270" height="180" fill="#DCE9F5" stroke="#174A86" stroke-width="2"/>${q(20, 30)}${q(290 - c, 30)}${q(20, 210 - c)}${q(290 - c, 210 - c)}<rect x="${20 + c}" y="${30 + c}" width="${270 - 2 * c}" height="${180 - 2 * c}" fill="#CDE8E6" stroke="#0E7C7B" stroke-width="2"/>${180 - 2 * c > 26 ? TXT(155, 120, `base: ${nm(30 - 2 * x)} × ${nm(20 - 2 * x)}`, 15) : ""}${TXT(155, 16, "30 cm", 14)}<text x="12" y="120" transform="rotate(-90 12 120)" text-anchor="middle" dominant-baseline="middle" font-size="14" font-weight="800" fill="#174A86">20 cm</text></svg>`;
      let ej = ""; for (let i = 0; i <= 10; i += 2) ej += `<line x1="${gx(i)}" y1="215" x2="${gx(i)}" y2="${gy(1200)}" stroke="#E5E7EB"/>${TXT(gx(i), 227, i, 12, "#4B5563")}`; for (let v = 0; v <= 1200; v += 400) ej += `<line x1="46" y1="${gy(v)}" x2="296" y2="${gy(v)}" stroke="#E5E7EB"/>${TXT(24, gy(v), v, 12, "#4B5563")}`;
      $("ca-graf").innerHTML = `<svg viewBox="0 0 310 240" style="width:100%;height:auto" role="img" aria-label="Gráfico del volumen según el corte">${ej}<line x1="46" y1="215" x2="300" y2="215" stroke="#174A86" stroke-width="2"/><line x1="46" y1="215" x2="46" y2="10" stroke="#174A86" stroke-width="2"/><path d="${curva}" fill="none" stroke="#0E7C7B" stroke-width="3"/><line x1="${gx(x)}" y1="215" x2="${gx(x)}" y2="${gy(V(x))}" stroke="#F59E0B" stroke-width="2" stroke-dasharray="4 3"/><circle cx="${gx(x)}" cy="${gy(V(x))}" r="6" fill="#F59E0B" stroke="#174A86" stroke-width="2"/>${TXT(76, 14, "V (cm³)", 12)}${TXT(266, 205, "x (cm)", 12)}</svg>`;
      $("ca-res").innerHTML = `<p class="resultado">V(${nm(x)}) = ${nm(x)} · ${nm(30 - 2 * x)} · ${nm(20 - 2 * x)} = ${nm(V(x))} cm³</p>`;
    };
    $("ca-x").oninput = pintar; pintar();

    /* curvas de Bézier cúbicas: coordenadas de 0 a 10 */
    const FORMAS = { s: [[8, 8], [0, 9], [10, 1], [2, 2]], u: [[2, 9], [2, 0], [8, 0], [8, 9]], o: [[1, 3], [4, 10], [6, 0], [9, 7]] };
    let P = FORMAS.s.map(p => [...p]), act = -1; const N = "ABCD", bx = x => 20 + x * 28, by = y => 300 - y * 28;
    const coef = k => { const [a, b, c, d] = P.map(p => p[k]); return [a, 3 * b - 3 * a, 3 * a - 6 * b + 3 * c, d - 3 * c + 3 * b - a]; };
    $("be-svg").innerHTML = `<svg viewBox="0 0 320 320" style="width:100%;max-width:420px;height:auto;background:#fff;border:2px solid var(--borde);border-radius:14px" role="group" aria-label="Plano con cuatro puntos móviles"><g>${Array.from({ length: 11 }, (_, i) => `<line x1="${bx(i)}" y1="20" x2="${bx(i)}" y2="300" stroke="#EEF2F7"/><line x1="20" y1="${by(i)}" x2="300" y2="${by(i)}" stroke="#EEF2F7"/>`).join("")}</g><polyline id="be-g" fill="none" stroke="#9CA3AF" stroke-dasharray="5 4"/><path id="be-c" fill="none" stroke="#174A86" stroke-width="7" stroke-linecap="round"/><circle id="be-m" r="7" fill="#EF6F6C" stroke="#fff" stroke-width="2"/>${[0, 1, 2, 3].map(i => `<g class="be-p" data-i="${i}" tabindex="0" role="button" style="cursor:grab"><circle r="20" fill="transparent"/><circle r="12" fill="${i % 3 ? "#F59E0B" : "#0E7C7B"}"/><text text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="800" fill="${i % 3 ? "#1F2937" : "#fff"}">${N[i]}</text></g>`).join("")}</svg>`;
    const svg = $("be-svg").querySelector("svg"), gs = [...svg.querySelectorAll(".be-p")];
    const dib = () => {
      const t = Number($("be-t").value), cx = coef(0), cy = coef(1), pt = P.map(p => bx(p[0]) + " " + by(p[1]));
      $("be-tt").textContent = nm(t); $("be-g").setAttribute("points", pt.join(" ")); $("be-c").setAttribute("d", `M${pt[0]} C${pt[1]} ${pt[2]} ${pt[3]}`);
      const X = valor(cx, t), Y = valor(cy, t); $("be-m").setAttribute("cx", bx(X)); $("be-m").setAttribute("cy", by(Y));
      gs.forEach((g, i) => { g.setAttribute("transform", `translate(${bx(P[i][0])} ${by(P[i][1])})`); g.setAttribute("aria-label", `Punto ${N[i]} en (${P[i][0]}; ${P[i][1]})`); });
      $("be-res").innerHTML = `<p>${P.map((p, i) => `${N[i]} = (${p[0]}; ${p[1]})`).join(" · ")}</p><p class="resultado" style="font-size:1.1rem">x(t) = ${pol(cx, "t")}<br>y(t) = ${pol(cy, "t")}</p><p>Con t = ${nm(t)}, el punto rojo está en (${nm(X, 2)}; ${nm(Y, 2)}).</p>`;
    };
    const lim = v => Math.max(0, Math.min(10, Math.round(v)));
    gs.forEach((g, i) => {
      g.addEventListener("pointerdown", e => { act = i; svg.setPointerCapture(e.pointerId); e.preventDefault(); g.focus({ preventScroll: true }); });
      g.addEventListener("keydown", e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (d) { e.preventDefault(); P[i] = [lim(P[i][0] + d[0]), lim(P[i][1] + d[1])]; dib(); } });
    });
    svg.addEventListener("pointermove", e => { if (act < 0) return; const r = svg.getBoundingClientRect(); P[act] = [lim(((e.clientX - r.left) * 320 / r.width - 20) / 28), lim((300 - (e.clientY - r.top) * 320 / r.height) / 28)]; dib(); });
    ["pointerup", "pointercancel"].forEach(k => svg.addEventListener(k, () => act = -1));
    document.querySelectorAll("[data-be]").forEach(b => b.onclick = () => { P = FORMAS[b.dataset.be].map(p => [...p]); dib(); });
    $("be-t").oninput = dib; dib();
  }

  /* ---------- Lista de cotejo del estudiante ---------- */
  const lcT = document.querySelector("#lc-tabla tbody");
  if (lcT) {
    const CRIT = [
      ["Identifico grado, coeficiente principal y término independiente, aunque el polinomio esté desordenado.", "pagina1.html", "Polinomios"],
      ["Ordeno y completo polinomios, y decido si una expresión es o no un polinomio.", "pagina1.html", "Polinomios"],
      ["Calculo valores numéricos, también con números negativos, y reconozco una raíz.", "pagina1.html", "Polinomios"],
      ["Sumo y resto polinomios cuidando los signos.", "pagina2.html", "Operaciones"],
      ["Multiplico polinomios de manera ordenada y reduzco términos semejantes.", "pagina2.html", "Operaciones"],
      ["Desarrollo el cuadrado de un binomio sin olvidar el doble producto.", "pagina3.html", "Productos especiales"],
      ["Reconozco binomios conjugados y resuelvo su producto.", "pagina3.html", "Productos especiales"],
      ["Desarrollo el cubo de un binomio.", "pagina3.html", "Productos especiales"],
      ["Escribo un polinomio para una situación e interpreto el resultado con sus unidades.", "pagina4.html", "Taller"],
      ["Encuentro y explico errores con vocabulario matemático.", "pagina3.html", "Productos especiales (Detective de errores)"],
    ];
    const NIV = ["Lo logré", "Casi", "Todavía no"], CLAVE = "lc-polinomios-en-obra";
    let guardado = {};
    try { guardado = JSON.parse(localStorage.getItem(CLAVE) || "{}"); } catch (e) { guardado = {}; }
    lcT.innerHTML = CRIT.map((c, i) => `<tr><td style="text-align:left">${i + 1}. ${c[0]}</td>` + NIV.map((n, j) => `<td><label style="display:inline-flex;gap:4px;align-items:center;justify-content:center;cursor:pointer"><input type="radio" name="lc${i}" value="${j}" ${guardado[i] == j ? "checked" : ""} aria-label="${n}"><span class="no-print" style="font-size:.85rem">${["🟢", "🟡", "🔴"][j]}</span></label></td>`).join("") + "</tr>").join("");
    lcT.addEventListener("change", e => { const m = e.target.name.match(/lc(\d+)/); if (!m) return; guardado[m[1]] = e.target.value; try { localStorage.setItem(CLAVE, JSON.stringify(guardado)); } catch (er) { } });
    document.getElementById("lc-ver").onclick = () => {
      const cont = [0, 0, 0], repasar = [];
      CRIT.forEach((c, i) => { const v = guardado[i]; if (v !== undefined) cont[v]++; if (v == 1 || v == 2) repasar.push(c); });
      const faltan = CRIT.length - cont[0] - cont[1] - cont[2], res = document.getElementById("lc-res");
      let h = `<div class="clave teal"><strong>Mi resumen</strong><br>🟢 Lo logré: ${cont[0]} · 🟡 Casi: ${cont[1]} · 🔴 Todavía no: ${cont[2]}${faltan ? ` · Sin marcar: ${faltan}` : ""}</div>`;
      if (repasar.length) {
        const pags = [...new Map(repasar.map(c => [c[1], c[2]])).entries()];
        h += `<p>Te sugerimos repasar: ${pags.map(([u, n]) => `<a href="${u}">${n}</a>`).join(" · ")}. Después volvé a marcar.</p>`;
      } else if (!faltan) { h += "<p>¡Excelente! Marcaste todos los criterios como logrados. Probá la autoevaluación para confirmarlo.</p>"; festejar("¡A la evaluación! 💪"); }
      res.innerHTML = h;
    };
    document.getElementById("lc-borrar").onclick = () => { guardado = {}; try { localStorage.removeItem(CLAVE); } catch (e) { } lcT.querySelectorAll("input").forEach(i => i.checked = false); document.getElementById("lc-res").innerHTML = ""; };
  }
}
