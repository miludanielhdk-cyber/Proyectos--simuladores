/* tema.js · "Rada Tilly a escala" · Proporcionalidad directa (3° año, Escuela 718)
   Utilidades de comun.js: fmt, leer, al, mezclar, festejar, FRASES. */

/* ---------- utilidades del tema ---------- */
const $ = id => document.getElementById(id);
// lee un número decimal (acepta coma o punto); devuelve null si no es válido
function num(id, { min = -Infinity, positivo = false } = {}) {
  const el = $(id); if (!el) return null;
  let t = String(el.value).trim().replace(/\s/g, "");
  if (/^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, "");  // 2.400 = dos mil cuatrocientos
  t = t.replace(",", ".");
  if (t === "" || !/^-?\d*\.?\d+$/.test(t)) return null;
  const v = parseFloat(t);
  if (!Number.isFinite(v) || v < min || (positivo && v <= 0)) return null;
  return v;
}
// formato argentino con espacio para los miles (como en el cuadernillo): 16 000 · 2,5
const corto = x => x !== 0 && Math.abs(x) < 0.01 ? Number(x.toPrecision(4)) : Math.round(x * 1e4) / 1e4;  // 4 cifras
const f2 = x => corto(x).toLocaleString("es-AR", { maximumFractionDigits: 12, useGrouping: "always" }).replace(/\./g, "\u00A0");
// "= 0,4" si el decimal es exacto; "≈ 0,4286" si está redondeado
const va = x => `${igual(x, corto(x)) ? "=" : "≈"} ${f2(x)}`;
const limpio = s => String(s).replace(/[<>&"]/g, "");
const igual = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
// fracción apilada (HTML) a partir de dos números ya validados
function frHTML(n, d) { return `<span class="fr"><span>${n}</span><span>${d}</span></span>`; }
// aproxima un decimal por una fracción irreducible (denominador ≤ 10 000); null si no es exacta
function aFraccion(x) {
  let h1 = 1, h0 = 0, k1 = 0, k0 = 1, b = x;
  for (let i = 0; i < 30; i++) {
    const a = Math.floor(b);
    [h1, h0] = [a * h1 + h0, h1]; [k1, k0] = [a * k1 + k0, k1];
    if (k1 > 10000) return null;
    if (igual(h1 / k1, x)) return [h1, k1];
    b = 1 / (b - a);
  }
  return null;
}
function fraccionTxt(x) {  // "0,75" y su fracción en HTML apilado si corresponde
  const fr = aFraccion(x);
  if (!fr || fr[1] === 1) return f2(x);
  return `${frHTML(f2(fr[0]), f2(fr[1]))} ${va(x)}`;
}
const err = (el, t) => { el.innerHTML = `<p class="error">⚠️ ${t}</p>`; };
// convierte {a/b} en fracción apilada (para la autoevaluación)
const apilar = s => String(s).replace(/\{([^{}\/]+)\/([^{}]+)\}/g, (m, a, b) => frHTML(a, b));

/* ---------- Inicio: comparador de jarras ---------- */
function iniciarJarras() {
  if (!$("j-btn")) return;
  const dib = (c, a, color) => {
    const total = c + a, h = 160, hc = h * c / total;
    return `<svg viewBox="0 0 120 200" width="110" role="img" aria-label="Jarra con ${c} partes de concentrado y ${a} de agua">
      <rect x="20" y="20" width="80" height="${h}" rx="10" fill="#E8F4FB" stroke="#1E3A5F" stroke-width="3"/>
      <rect x="23" y="${20 + h - hc}" width="74" height="${hc - 3}" rx="6" fill="${color}"/>
      <path d="M100 50 q18 0 18 25 t-18 25" fill="none" stroke="#1E3A5F" stroke-width="3"/></svg>`;
  };
  $("j-btn").onclick = () => {
    const c1 = num("j-c1", { positivo: true }), a1 = num("j-a1", { positivo: true }), c2 = num("j-c2", { positivo: true }), a2 = num("j-a2", { positivo: true });
    const res = $("j-res");
    if ([c1, a1, c2, a2].includes(null)) return err(res, "Escribí cantidades mayores que 0 en las cuatro casillas.");
    const r1 = c1 / a1, r2 = c2 / a2;
    $("j-vis").innerHTML = `<div style="text-align:center">${dib(c1, a1, "#F59E0B")}<br><b>Jarra A</b></div><div style="text-align:center">${dib(c2, a2, "#0E7C7B")}<br><b>Jarra B</b></div>`;
    let concl;
    if (igual(r1, r2)) concl = "<span class='ok'>Las dos jarras tienen el mismo gusto: las razones son iguales (forman proporción).</span>";
    else concl = `<b>La jarra ${r1 > r2 ? "A" : "B"} tiene el gusto más fuerte</b>: tiene más concentrado por cada vaso de agua.`;
    res.innerHTML = `<ol class="pasos"><li>Jarra A: razón concentrado/agua = ${frHTML(f2(c1), f2(a1))} ${va(r1)}</li>
      <li>Jarra B: razón concentrado/agua = ${frHTML(f2(c2), f2(a2))} ${va(r2)}</li><li>${concl}</li></ol>`;
    if (igual(r1, r2)) festejar("¡Proporción! ⚖️");
  };
}

/* ---------- Página 1: proporciones ---------- */
function iniciarProporciones() {
  if ($("p-btn")) $("p-btn").onclick = () => {
    const a = num("p-a"), b = num("p-b"), c = num("p-c"), d = num("p-d"), res = $("p-res");
    if ([a, b, c, d].includes(null) || b === 0 || d === 0) return err(res, "Completá los cuatro números (los denominadores no pueden ser 0).");
    const ext = a * d, med = b * c, si = igual(ext, med);
    $("p-vista").innerHTML = `${frHTML(f2(a), f2(b))} ${si ? "=" : "≠"} ${frHTML(f2(c), f2(d))}`;
    res.innerHTML = `<ol class="pasos"><li>Producto de los extremos: ${f2(a)} · ${f2(d)} = <b>${f2(ext)}</b></li>
      <li>Producto de los medios: ${f2(b)} · ${f2(c)} = <b>${f2(med)}</b></li>
      <li>${si ? "<span class='ok'>Son iguales: las razones forman proporción.</span>" : "<span class='error'>Son distintos: no forman proporción.</span>"}</li></ol>`;
    if (si) festejar(FRASES[al(0, FRASES.length - 1)]);
  };
  if ($("c-btn")) {
    const vista = () => { $("c-vista").innerHTML = `${frHTML(limpio($("c-a").value) || "a", limpio($("c-b").value) || "b")} = ${frHTML(limpio($("c-c").value) || "c", "x")}`; };
    ["c-a", "c-b", "c-c"].forEach(id => $(id).addEventListener("input", vista)); vista();
    $("c-btn").onclick = () => {
      const a = num("c-a"), b = num("c-b"), c = num("c-c"), res = $("c-res");
      if ([a, b, c].includes(null) || a === 0 || b === 0) return err(res, "Escribí a, b y c (a y b distintos de 0).");
      const x = b * c / a;
      res.innerHTML = `<ol class="pasos"><li>Propiedad fundamental: ${f2(a)} · x = ${f2(b)} · ${f2(c)}</li>
        <li>${f2(a)} · x = ${f2(b * c)}</li><li>x = ${frHTML(f2(b * c), f2(a))} ${va(x).replace(/^(.) (.*)$/, "$1 <b>$2</b>")}</li>
        <li>Verificación: ${f2(a)} · ${f2(x)} ${va(x)[0]} ${f2(a * x)} y ${f2(b)} · ${f2(c)} = ${f2(b * c)} ✔</li></ol>`;
    };
  }
  // desafío: x / d = a / b con solución entera
  if ($("dp-nuevo")) {
    let sol = 0;
    const nuevo = () => {
      const b = al(2, 9), a = al(1, 12), m = al(2, 6);
      sol = a * m; const d = b * m;
      $("dp-enun").innerHTML = `${frHTML("x", d)} = ${frHTML(a, b)}`;
      $("dp-x").value = ""; $("dp-fb").textContent = "";
    };
    $("dp-nuevo").onclick = nuevo; nuevo();
    $("dp-ver").onclick = () => {
      const v = num("dp-x"), fb = $("dp-fb");
      if (v === null) { fb.innerHTML = "<span class='error'>Escribí un número.</span>"; return; }
      if (igual(v, sol)) { fb.innerHTML = "<span class='ok'>¡Correcto! El producto cruzado se cumple.</span>"; festejar(FRASES[al(0, FRASES.length - 1)]); }
      else fb.innerHTML = "<span class='error'>Todavía no. Probá con el producto cruzado: x · b = d · a.</span>";
    };
  }
}

/* ---------- Página 2: graficador en vivo y "¿Es o no es?" ---------- */
function iniciarGraficador() {
  const svg = $("g-svg"); if (!svg) return;
  const filas = 5;
  const ejemplos = {
    si: [[1, 1500], [2, 3000], [3, 4500], [5, 7500], [8, 12000]],
    no: [[0, 2000], [1, 2900], [2, 3800], [4, 5600], [6, 7400]],
  };
  const cargar = (e, callado) => { e.forEach(([x, y], i) => { $(`g-x${i}`).value = String(x).replace(".", ","); $(`g-y${i}`).value = String(y).replace(".", ","); }); graficar(callado === true); };
  function graficar(callado) {
    const pts = [];
    for (let i = 0; i < filas; i++) {
      const tx = $(`g-x${i}`).value.trim(), ty = $(`g-y${i}`).value.trim();
      if (tx === "" && ty === "") continue;
      const x = num(`g-x${i}`, { min: 0 }), y = num(`g-y${i}`, { min: 0 });
      if (x === null || y === null) return err($("g-res"), `Revisá la fila ${i + 1}: escribí dos números mayores o iguales que 0.`);
      pts.push([x, y]);
    }
    if (pts.length < 2) return err($("g-res"), "Escribí al menos dos pares de valores.");
    const W = 360, H = 260, m = 56;
    const xmax = Math.max(...pts.map(p => p[0])) * 1.15 || 1, ymax = Math.max(...pts.map(p => p[1])) * 1.15 || 1;
    // paso "redondo" (1, 2 o 5 por una potencia de 10) para numerar los ejes
    const paso = M => { const b = 10 ** Math.floor(Math.log10(M / 4)); return [1, 2, 5, 10].map(q => q * b).find(q => M / q <= 5); };
    const X = x => m + (x / xmax) * (W - m - 10), Y = y => H - 34 - (y / ymax) * (H - 46);
    const conX = pts.filter(p => p[0] > 0), ks = conX.map(p => p[1] / p[0]);
    const cero = pts.find(p => p[0] === 0);
    const prop = conX.length >= 2 && ks.every(k => igual(k, ks[0])) && (!cero || cero[1] === 0);
    let s = `<rect width="${W}" height="${H}" fill="#fff"/>`;
    const px = paso(xmax), py = paso(ymax);
    for (let v = px; v <= xmax; v += px) s += `<line x1="${X(v)}" y1="10" x2="${X(v)}" y2="${Y(0)}" stroke="#DDE3EA"/><text x="${X(v)}" y="${Y(0) + 15}" text-anchor="middle" font-size="11" fill="#1E3A5F">${f2(v)}</text>`;
    for (let v = py; v <= ymax; v += py) s += `<line x1="${m}" y1="${Y(v)}" x2="${W - 10}" y2="${Y(v)}" stroke="#DDE3EA"/><text x="${m - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="#1E3A5F">${f2(v)}</text>`;
    s += `<line x1="${m}" y1="${Y(0)}" x2="${W - 10}" y2="${Y(0)}" stroke="#1E3A5F" stroke-width="2"/><line x1="${m}" y1="${Y(0)}" x2="${m}" y2="10" stroke="#1E3A5F" stroke-width="2"/>`;
    s += `<text x="${W - 12}" y="${Y(0) + 30}" text-anchor="end" font-size="13" font-weight="700" fill="#1E3A5F">x</text><text x="${m - 42}" y="18" font-size="13" font-weight="700" fill="#1E3A5F">y</text>`;
    s += `<circle cx="${X(0)}" cy="${Y(0)}" r="5" fill="#EF6F6C"><title>Origen (0; 0)</title></circle>`;
    if (prop) s += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(xmax)}" y2="${Y(ks[0] * xmax)}" stroke="#F59E0B" stroke-width="3"/>`;
    pts.forEach(([x, y]) => { s += `<circle cx="${X(x)}" cy="${Y(y)}" r="7" fill="#0E7C7B"><title>(${f2(x)}; ${f2(y)})</title></circle>`; });
    svg.innerHTML = s;
    const filasK = conX.map(([x, y]) => `<li>${frHTML(f2(y), f2(x))} ${va(y / x)}</li>`).join("");
    $("g-res").innerHTML = `<p><b>Cocientes y : x</b></p><ol class="pasos">${filasK}</ol>` + (prop
      ? `<div class="clave teal"><strong>¡Es proporcionalidad directa!</strong> Todos los cocientes valen lo mismo: k = ${fraccionTxt(ks[0])}. Los puntos quedan sobre una semirrecta que pasa por el origen. Fórmula: <b>y = ${va(ks[0])[0] === "=" || !aFraccion(ks[0]) ? f2(ks[0]) : frHTML(...aFraccion(ks[0]).map(f2))} · x</b>.</div>`
      : `<div class="clave coral"><strong>No es proporcionalidad directa.</strong> ${cero && cero[1] !== 0 ? "A x = 0 le corresponde un valor distinto de 0: el gráfico no pasa por el origen." : "Los cocientes no son todos iguales: los puntos no quedan alineados con el origen."}</div>`);
    if (prop && !callado) festejar("¡Semirrecta por el origen! 📈");
  }
  $("g-btn").onclick = () => graficar();
  $("g-si").onclick = () => cargar(ejemplos.si);
  $("g-no").onclick = () => cargar(ejemplos.no);
  $("g-borrar").onclick = () => { for (let i = 0; i < filas; i++) { $(`g-x${i}`).value = ""; $(`g-y${i}`).value = ""; } svg.innerHTML = ""; $("g-res").innerHTML = ""; };
  cargar(ejemplos.si, true);
}
function iniciarEsONoEs() {
  if (!$("en-sit")) return;
  const SIT = [
    ["Los kilos de pan que compro y lo que pago.", true, "El precio por kilo es constante."],
    ["La edad de una persona y su peso.", false, "Las dos pueden aumentar, pero el cociente no es constante."],
    ["Los litros de nafta y los kilómetros que recorre un auto a velocidad constante.", true, "Cada litro rinde la misma cantidad de kilómetros."],
    ["Los kilómetros que recorre un remís que cobra bajada de bandera más un monto por kilómetro, y el precio del viaje.", false, "Por la bajada de bandera, a 0 km no le corresponde $0."],
    ["El lado de un triángulo equilátero y su perímetro.", true, "El perímetro es 3 · lado."],
    ["La arista de un cubo y su volumen.", false, "Si la arista se duplica, el volumen se multiplica por 8."],
    ["La medida en un plano a escala y la medida real.", true, "La constante es el número de la escala."],
    ["La cantidad de personas que pintan una pared y el tiempo que tardan.", false, "Más personas tardan menos: no es directa (ya vamos a ver la inversa)."],
  ];
  let orden = mezclar(SIT.map((_, i) => i)), i = 0, pts = 0, espera = null;  // espera: evita contestar dos veces la misma situación
  const mostrar = () => {
    if (i >= orden.length) {
      $("en-sit").innerHTML = `Terminaste: <b>${pts} de ${SIT.length}</b>.`; $("en-fb").textContent = "";
      $("en-si").disabled = $("en-no").disabled = true; if (pts >= 6) festejar("¡Muy bien! 🌟"); return;
    }
    $("en-sit").textContent = `${i + 1}. ${SIT[orden[i]][0]}`;
  };
  const responder = r => {
    if (i >= orden.length || espera) return;
    const s = SIT[orden[i]];
    if (r === s[1]) { pts++; $("en-fb").innerHTML = `<span class="ok">✔ ¡Bien! ${s[2]}</span>`; }
    else $("en-fb").innerHTML = `<span class="error">✘ Era \"${s[1] ? "sí" : "no"}\". ${s[2]}</span>`;
    $("en-pts").textContent = `Puntaje: ${pts}`; i++; espera = setTimeout(() => { espera = null; mostrar(); }, 2200);
  };
  $("en-si").onclick = () => responder(true); $("en-no").onclick = () => responder(false);
  $("en-otra").onclick = () => { clearTimeout(espera); espera = null; orden = mezclar(SIT.map((_, k) => k)); i = 0; pts = 0; $("en-pts").textContent = "Puntaje: 0"; $("en-si").disabled = $("en-no").disabled = false; $("en-fb").textContent = ""; mostrar(); };
  mostrar();
}

/* ---------- Página 3: escalas y reparto ---------- */
function iniciarEscalas() {
  if (!$("e-btn")) return;
  const unidad = cm => cm >= 100000 ? `${f2(cm / 100000)} km` : cm >= 100 ? `${f2(cm / 100)} m` : `${f2(cm)} cm`;
  $("e-btn").onclick = () => {
    const E = num("e-esc", { positivo: true }), v = num("e-val", { positivo: true }), modo = $("e-modo").value, res = $("e-res");
    if (E === null || v === null) return err(res, "Escribí el número de la escala y una medida mayores que 0.");
    if (modo === "plano") {
      const real = v * E;
      res.innerHTML = `<ol class="pasos"><li>Escala 1 : ${f2(E)} → 1 cm del plano son ${f2(E)} cm reales.</li><li>${f2(v)} cm · ${f2(E)} = ${f2(real)} cm</li><li>Medida real: <b>${unidad(real)}</b></li></ol>`;
    } else {
      const cm = v * 100, pl = cm / E;
      res.innerHTML = `<ol class="pasos"><li>Pasamos a cm: ${f2(v)} m = ${f2(cm)} cm</li><li>${f2(cm)} : ${f2(E)} = ${f2(pl)} cm</li><li>En el plano: <b>${f2(pl)} cm</b>${pl > 29.7 ? " (¡no entra en una hoja A4!)" : ""}</li></ol>`;
    }
  };
  $("e-modo").onchange = () => { $("e-lab").textContent = $("e-modo").value === "plano" ? "Medida en el plano (cm):" : "Medida real (m):"; $("e-res").innerHTML = ""; };
}
function iniciarReparto() {
  if (!$("r-btn")) return;
  $("r-btn").onclick = () => {
    const T = num("r-total", { positivo: true }), res = $("r-res");
    const ps = [1, 2, 3, 4].map(k => $(`r-p${k}`).value.trim() === "" ? null : num(`r-p${k}`, { positivo: true }));
    const val = ps.filter(p => p !== null);
    if (T === null) return err(res, "Escribí la cantidad a repartir.");
    if ([1, 2, 3, 4].some(k => $(`r-p${k}`).value.trim() !== "" && ps[k - 1] === null)) return err(res, "Los números del reparto tienen que ser mayores que 0.");
    if (val.length < 2) return err(res, "Escribí al menos dos números para el reparto.");
    const S = val.reduce((a, b) => a + b, 0), k = T / S, partes = val.map(p => p * k);
    res.innerHTML = `<ol class="pasos"><li>Sumamos los números: ${val.map(f2).join(" + ")} = ${f2(S)}</li>
      <li>Constante: ${f2(T)} : ${f2(S)} ${va(k).replace(/^(.) (.*)$/, "$1 <b>$2</b>")}</li>
      <li>Partes: ${val.map((p, i) => `${f2(p)} · ${f2(k)} ${va(partes[i])[0] === "=" && va(k)[0] === "=" ? "=" : "≈"} <b>${f2(partes[i])}</b>`).join("; ")}</li>
      <li>Verificación: ${partes.map(f2).join(" + ")} = ${f2(partes.reduce((a, b) => a + b, 0))} ✔</li></ol>`;
    const tot = partes.reduce((a, b) => a + b, 0), col = ["#F59E0B", "#0E7C7B", "#7C5CC4", "#EF6F6C"];
    $("r-barra").innerHTML = partes.map((p, i) => `<div style="flex:${p / tot};background:${col[i]};color:${i === 0 ? "#1E3A5F" : "#fff"};font-weight:800;display:grid;place-items:center;min-width:2px">${p / tot > 0.08 ? f2(p) : ""}</div>`).join("");
  };
}

/* ---------- Página 3: ¿Entra en la hoja? (elegir la escala del plano) ---------- */
function iniciarPlano() {
  const svg = $("pl-svg"); if (!svg) return;
  const ESC = [2500, 4000, 5000, 7500, 10000, 12000, 15000, 20000, 50000];
  const HOJAS = { A4: [29.7, 21], A3: [42, 29.7], AF: [100, 70] };
  const dibujar = () => {
    const E = ESC[+$("pl-esc").value], km = num("pl-real", { positivo: true }), [an, al_] = HOJAS[$("pl-hoja").value], res = $("pl-res");
    $("pl-etq").textContent = `1 : ${f2(E)}`; $("pl-esc").setAttribute("aria-valuetext", `1 en ${E}`);
    if (km === null || km > 100) { svg.innerHTML = ""; return err(res, "Escribí un largo real mayor que 0 y de hasta 100 km."); }
    const cm = km * 100000, L = cm / E, entra = L <= an, comoda = L <= an - 2;
    // la hoja ocupa 300 unidades de ancho; la franja se dibuja con la misma proporción
    const u = 300 / an, x0 = 50, hh = al_ * u, y0 = 30, largo = Math.min(L * u, 350), ini = Math.max(x0 + (300 - L * u) / 2, x0 * 0 + 0), yc = y0 + hh / 2;
    const color = entra ? "#0E7C7B" : "#C2410C", n = 6, d = largo / n;
    let onda = `M${ini} ${yc}`; for (let k = 0; k < n; k++) onda += ` q${d / 2} ${k % 2 ? 14 : -14} ${d} 0`;
    svg.innerHTML = `<rect width="400" height="290" fill="#E8F4FB"/><rect x="${x0}" y="${y0}" width="300" height="${hh}" fill="#fff" stroke="#1E3A5F" stroke-width="2"/>
      <path d="${onda}" fill="none" stroke="#F59E0B" stroke-width="9" stroke-linecap="butt"/><path d="${onda}" transform="translate(0 9)" fill="none" stroke="${color}" stroke-width="4"/>
      <text x="200" y="20" text-anchor="middle" font-size="13" font-weight="700" fill="#1E3A5F">${f2(an)} cm de hoja</text>
      <text x="200" y="${yc + 44}" text-anchor="middle" font-size="14" font-weight="700" fill="${color}">${f2(L)} cm de dibujo${L * u > 400 ? " (sigue afuera)" : ""}</text>`;
    const mejor = ESC.find(e => cm / e <= an - 2);
    res.innerHTML = `<ol class="pasos"><li>${f2(km)} km = ${f2(cm)} cm</li><li>${f2(cm)} : ${f2(E)} ${va(L)} cm en el papel</li></ol>` + (!entra
      ? `<div class="clave coral"><strong>No entra.</strong> Al dibujo le sobran ${f2(L - an)} cm. ¿Hay que agrandar o achicar el segundo número de la escala?</div>`
      : !comoda ? `<div class="clave"><strong>Entra justo.</strong> Queda menos de 1 cm de margen de cada lado: probá con la escala siguiente.</div>`
      : E === mejor ? `<div class="clave teal"><strong>¡Buena elección!</strong> Entra con margen y, de las escalas de esta lista, es la que da el dibujo más grande.</div>`
      : `<div class="clave"><strong>Entra, pero queda chico.</strong> Podés elegir una escala que aproveche mejor la hoja.</div>`);
  };
  ["pl-hoja", "pl-real", "pl-esc"].forEach(id => $(id).addEventListener("input", dibujar)); dibujar();
}

/* ---------- Página 4: sala de escape "El mensaje del faro" ---------- */
const CANDADOS = [
  { titulo: "Candado 1 · La maqueta", texto: "La maqueta del mirador que armó el curso mide 12 cm y está hecha en escala 1&nbsp;:&nbsp;150. ¿Cuántos <b>metros</b> mide el mirador real?", resp: 18, pista: "12 · 150 = 1 800 cm. ¿Cuántos metros son?" },
  { titulo: "Candado 2 · La proporción", texto: () => `En la proporción ${frHTML("x", 20)} = ${frHTML(9, 12)}, ¿cuánto vale x?`, resp: 15, pista: "Producto cruzado: x · 12 = 20 · 9." },
  { titulo: "Candado 3 · La pescadería", texto: "En la pescadería del puerto, 3 kg de merluza cuestan $21 000. ¿Cuántos <b>miles de pesos</b> cuestan 5 kg? (Escribí solo el número de miles).", resp: 35, pista: "Primero calculá el precio de 1 kg: 21 000 : 3." },
  { titulo: "Candado 4 · El reparto", texto: "Tres grupos juntaron caracoles en la playa y van a repartir 72 en partes proporcionales a 1, 3 y 5. ¿Cuál es la parte mayor?", resp: 40, pista: "Sumá 1 + 3 + 5 y dividí 72 por esa suma." },
];
const COFRE = { resp: 108 };
function iniciarEscape() {
  const cont = $("esc-candados"); if (!cont) return;
  let abiertos = 0, seg = 0, reloj = null, penal = 0;
  const mmss = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  const pintarReloj = () => { $("esc-reloj").textContent = `⏱️ ${mmss(seg + penal)}`; };
  cont.innerHTML = CANDADOS.map((c, i) => `
    <div class="tarjeta candado" id="cand-${i}" style="--c:${["var(--naranja)", "var(--teal)", "var(--violeta)", "var(--coral)"][i]}" aria-disabled="true">
      <span class="emoji" id="cand-ic-${i}">🔒</span><h3>${c.titulo}</h3>
      <p>${typeof c.texto === "function" ? c.texto() : c.texto}</p>
      <div class="control"><label for="cand-in-${i}">Código:</label><input id="cand-in-${i}" type="text" inputmode="decimal" size="6" disabled>
        <button class="btn" id="cand-btn-${i}" disabled>Abrir</button><button class="btn sec" id="cand-pista-${i}" disabled>💡 Pista (+30 s)</button></div>
      <p id="cand-fb-${i}" aria-live="polite"></p></div>`).join("");
  const habilitar = i => { ["cand-in-", "cand-btn-", "cand-pista-"].forEach(p => $(p + i).disabled = false); $(`cand-${i}`).classList.add("activo"); $(`cand-${i}`).setAttribute("aria-disabled", "false"); };
  CANDADOS.forEach((c, i) => {
    $(`cand-btn-${i}`).onclick = () => {
      const v = num(`cand-in-${i}`), fb = $(`cand-fb-${i}`);
      if (v === null) { fb.innerHTML = "<span class='error'>Escribí un número.</span>"; return; }
      if (igual(v, c.resp)) {
        fb.innerHTML = `<span class="ok">🔓 ¡Abierto! Guardá este número: <b>${c.resp}</b></span>`; $(`cand-ic-${i}`).textContent = "🔓";
        ["cand-in-", "cand-btn-", "cand-pista-"].forEach(p => $(p + i).disabled = true); $(`cand-${i}`).classList.remove("activo"); $(`cand-${i}`).classList.add("abierto");
        abiertos++; $("esc-prog").style.width = `${abiertos * 20}%`;
        if (i + 1 < CANDADOS.length) habilitar(i + 1); else { $("esc-cofre").hidden = false; $("cofre-in").focus(); }
      } else fb.innerHTML = "<span class='error'>El candado no se abre. Revisá tus cálculos.</span>";
    };
    $(`cand-pista-${i}`).onclick = () => { penal += 30; pintarReloj(); $(`cand-fb-${i}`).innerHTML = `💡 ${c.pista}`; $(`cand-pista-${i}`).disabled = true; };
  });
  $("esc-empezar").onclick = () => {
    if (reloj) return;
    $("esc-empezar").disabled = true; habilitar(0); $("cand-in-0").focus();
    reloj = setInterval(() => { seg++; pintarReloj(); }, 1000);
  };
  $("cofre-btn").onclick = () => {
    const v = num("cofre-in"), fb = $("cofre-fb");
    if (v !== null && igual(v, COFRE.resp)) {
      clearInterval(reloj); $("esc-prog").style.width = "100%";
      fb.innerHTML = `<div class="clave teal"><strong>🗝️ ¡El cofre se abrió y el faro se encendió!</strong><br>El mensaje dice: \"Quien sabe de proporciones puede medir el mundo desde la costa\". Tiempo total: <b>${mmss(seg + penal)}</b>${penal ? ` (incluye ${penal} s por pistas)` : ""}.</div>`;
      festejar("¡Escaparon! 🗝️");
    } else fb.innerHTML = "<span class='error'>El cofre sigue cerrado. Sumá los cuatro números que guardaste.</span>";
  };
  $("esc-reiniciar").onclick = () => location.reload();
  pintarReloj();
}

function iniciarTema() {
  const st = document.createElement("style"); st.textContent = ".tabla-sec{font-size:.92em;overflow-wrap:anywhere}"; document.head.appendChild(st);
  if (window.QUIZ) window.QUIZ = QUIZ.map(p => ({ q: apilar(p.q), ops: p.ops.map(apilar), pista: apilar(p.pista) }));
  iniciarJarras(); iniciarProporciones(); iniciarGraficador(); iniciarEsONoEs(); iniciarEscalas(); iniciarReparto(); iniciarPlano(); iniciarEscape();
}
