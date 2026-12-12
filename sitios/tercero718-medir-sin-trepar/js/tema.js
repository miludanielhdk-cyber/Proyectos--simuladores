/* tema.js · «Medir sin trepar» (Pitágoras y trigonometría, 3.er año, Escuela 718).
   Utilidades de comun.js: fmt, leer, al, mezclar, festejar, FRASES.
   Las raíces se muestran en MathML (<msqrt>) y las fracciones apiladas con <span class="fr">. */

const RAD = Math.PI / 180;
const $ = id => document.getElementById(id);
// número con coma decimal (hasta d decimales)
const nf = (x, d = 2) => Number(x).toLocaleString("es-AR", { maximumFractionDigits: d });
const nfFijo = (x, d) => Number(x).toLocaleString("es-AR", { minimumFractionDigits: d, maximumFractionDigits: d });
// lectura de un número decimal (acepta coma)
function leerDec(id) {
  const t = String($(id).value).replace(",", ".").trim();
  const v = parseFloat(t);
  return Number.isFinite(v) ? v : null;
}
const esc = s => String(s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
// raíz cuadrada en MathML: la barra cubre todo el radicando
const raiz = rad => `<math class="mat" displaystyle="true"><msqrt><mtext>${esc(rad)}</mtext></msqrt></math>`;
// fracción apilada
const frac = (n, d) => `<span class="fr"><span>${esc(n)}</span><span>${esc(d)}</span></span>`;
const cuadrado = x => x * x;
const rc = x => Math.pow(x, 0.5);  // raíz cuadrada

/* ---------- Inicio: ¿es rectángulo? ---------- */
function verificadorRectangulo() {
  if (!$("v-ok")) return;
  $("v-ok").onclick = () => {
    const l = ["v-a", "v-b", "v-c"].map(leerDec);
    if (l.some(v => v === null || v <= 0)) { $("v-res").innerHTML = '<span class="error">Escribí tres medidas positivas.</span>'; return; }
    l.sort((p, q) => p - q);
    const [a, b, c] = l;
    if (a + b <= c) { $("v-res").innerHTML = `<span class="error">Con ${nf(a)}, ${nf(b)} y ${nf(c)} no se puede formar un triángulo: la suma de los dos lados menores tiene que superar al mayor.</span>`; return; }
    const s = cuadrado(a) + cuadrado(b), c2 = cuadrado(c);
    const igual = Math.abs(s - c2) < 1e-9 * Math.max(1, c2);
    $("v-res").innerHTML = `${nf(a)}² + ${nf(b)}² = ${nf(cuadrado(a), 4)} + ${nf(cuadrado(b), 4)} = <b>${nf(s, 4)}</b> y ${nf(c)}² = <b>${nf(c2, 4)}</b>. ` +
      (igual ? '<span class="ok">✔ Son iguales: el triángulo es rectángulo.</span>' : `<span class="error">✘ No son iguales: no es rectángulo (es ${s > c2 ? "acutángulo" : "obtusángulo"}).</span>`);
    if (igual) festejar("¡Rectángulo! 📐");
  };
}

/* ---------- Página 1: rompecabezas ---------- */
const PZ = {
  ini: { t1: [[0, 0], [60, 0], [0, 80]], t2: [[60, 0], [140, 0], [140, 60]], t3: [[140, 60], [140, 140], [80, 140]], t4: [[80, 140], [0, 140], [0, 80]] },
  fin: { t1: [[80, 0], [140, 0], [80, 80]], t2: [[80, 80], [140, 0], [140, 80]], t3: [[0, 80], [80, 80], [0, 140]], t4: [[80, 80], [80, 140], [0, 140]] }
};
function rompecabezas() {
  if (!$("pz-btn")) return;
  let estado = "ini", animando = false;
  const pintar = (t) => {
    for (const k of ["t1", "t2", "t3", "t4"]) {
      const de = PZ[estado][k], a = PZ[estado === "ini" ? "fin" : "ini"][k];
      const pts = de.map((p, i) => [p[0] + (a[i][0] - p[0]) * t, p[1] + (a[i][1] - p[1]) * t]);
      $(k).setAttribute("points", pts.map(p => p.join(",")).join(" "));
    }
  };
  const etiquetas = (e) => {
    const txt = $("pz-txt"), g = $("pz-libre");
    if (e === "ini") {
      g.innerHTML = ""; txt.setAttribute("x", 70); txt.setAttribute("y", 76); txt.textContent = "c²";
      $("pz-exp").innerHTML = "Ahora el espacio libre (violeta) es <b>un cuadrado de lado c</b>: su área es c².";
    } else {
      txt.textContent = "";
      g.innerHTML = '<text x="40" y="46" text-anchor="middle" font-size="16" font-weight="800" fill="#1E3A5F">b²</text><text x="110" y="116" text-anchor="middle" font-size="16" font-weight="800" fill="#1E3A5F">a²</text>';
      $("pz-exp").innerHTML = "Ahora el espacio libre son <b>dos cuadrados</b>, de lados a y b: su área es a² + b². Como los triángulos son los mismos, el espacio libre no cambió: <b>c² = a² + b²</b>.";
    }
  };
  $("pz-btn").onclick = () => {
    if (animando) return;
    animando = true;
    const reducir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = reducir ? 1 : 1200, t0 = performance.now();
    $("pz-txt").textContent = ""; $("pz-libre").innerHTML = "";
    const paso = (ahora) => {
      const t = Math.min(1, (ahora - t0) / dur), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) * 0.5;
      pintar(e);
      if (t < 1) requestAnimationFrame(paso);
      else { estado = estado === "ini" ? "fin" : "ini"; etiquetas(estado); animando = false; }
    };
    requestAnimationFrame(paso);
  };
}

/* ---------- Página 1: calculadora de Pitágoras ---------- */
function calculadoraPitagoras() {
  if (!$("p-calc")) return;
  const rotulos = () => {
    const hip = $("p-tipo").value === "hip";
    $("p-lx").textContent = hip ? "Cateto a =" : "Hipotenusa c =";
    $("p-ly").textContent = hip ? "Cateto b =" : "Cateto conocido b =";
  };
  $("p-tipo").onchange = () => { rotulos(); $("p-res").innerHTML = ""; };
  $("p-calc").onclick = () => {
    const x = leerDec("p-x"), y = leerDec("p-y"), hip = $("p-tipo").value === "hip";
    if (x === null || y === null || x <= 0 || y <= 0) { $("p-res").innerHTML = '<p class="error">Escribí dos medidas positivas.</p>'; return; }
    if (!hip && x <= y) { $("p-res").innerHTML = '<p class="error">La hipotenusa tiene que ser mayor que el cateto. Revisá los datos.</p>'; return; }
    const r2 = hip ? cuadrado(x) + cuadrado(y) : cuadrado(x) - cuadrado(y);
    const v = rc(r2), exacta = Math.abs(v - Math.round(v * 100) * 0.01) < 1e-9;
    const op = hip ? "+" : "−", inc = hip ? "c" : "a";
    const pasos = [
      hip ? `${inc}² = a² + b² = ${nf(x)}² + ${nf(y)}²` : `${inc}² = c² − b² = ${nf(x)}² − ${nf(y)}²`,
      `${inc}² = ${nf(cuadrado(x), 4)} ${op} ${nf(cuadrado(y), 4)} = ${nf(r2, 4)}`,
      `${inc} = ${raiz(nf(r2, 4))} ${exacta ? "=" : "≈"} <b>${nf(v, 2)}</b>${exacta ? "" : " (raíz no exacta: número irracional, redondeado al centésimo)"}`,
      hip ? `Control: ${nf(v, 2)} es mayor que los dos catetos ✔` : `Control: ${nf(v, 2)} es menor que la hipotenusa ✔`
    ];
    $("p-res").innerHTML = '<ol class="pasos">' + pasos.map(p => `<li>${p}</li>`).join("") + "</ol>";
  };
  rotulos();
}

/* ---------- Página 1: desafío relámpago ---------- */
const TERNAS = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41], [12, 35, 37]];
function desafioPitagoras() {
  if (!$("pd-ver")) return;
  let sol = 0;
  const nuevo = () => {
    const [a, b, c] = TERNAS[al(0, TERNAS.length - 1)], k = al(1, 3), tipo = al(0, 2);
    const A = a * k, B = b * k, C = c * k;
    if (tipo === 0) { sol = C; $("pd-enun").textContent = `Catetos de ${A} cm y ${B} cm. ¿Cuánto mide la hipotenusa?`; }
    else if (tipo === 1) { sol = B; $("pd-enun").textContent = `Hipotenusa de ${C} cm y un cateto de ${A} cm. ¿Cuánto mide el otro cateto?`; }
    else { const p = al(2, 9), q = al(2, 9); sol = Math.round(rc(p * p + q * q) * 10) * 0.1; $("pd-enun").textContent = `Catetos de ${p} m y ${q} m. ¿Cuánto mide la hipotenusa? (redondeá al décimo)`; }
    $("pd-x").value = ""; $("pd-fb").textContent = "";
  };
  $("pd-ver").onclick = () => {
    const v = leerDec("pd-x");
    if (v === null) { $("pd-fb").innerHTML = '<span class="error">Escribí un número.</span>'; return; }
    if (Math.abs(v - sol) < 0.051) { $("pd-fb").innerHTML = `<span class="ok">${FRASES[al(0, FRASES.length - 1)]} La respuesta es ${nf(sol, 1)}.</span>`; festejar(); }
    else $("pd-fb").innerHTML = '<span class="error">Todavía no. ¿Sumaste o restaste los cuadrados? ¿Sacaste la raíz al final?</span>';
  };
  $("pd-nuevo").onclick = nuevo;
  nuevo();
}

/* ---------- Página 2: laboratorio de razones ---------- */
function laboratorioRazones() {
  if (!$("r-svg")) return;
  const dibujar = () => {
    const ang = parseInt($("r-ang").value, 10), hip = parseFloat($("r-tam").value);
    $("r-ang-v").textContent = ang + "°"; $("r-tam-v").textContent = nf(hip, 1);
    const op = hip * Math.sin(ang * RAD), ad = hip * Math.cos(ang * RAD);
    const esc2 = 20;  // píxeles por unidad
    const x0 = 30, y0 = 220, x1 = x0 + ad * esc2, y1 = y0 - op * esc2;
    const r = 34, ax = x0 + r * Math.cos(ang * RAD), ay = y0 - r * Math.sin(ang * RAD);
    $("r-svg").innerHTML =
      `<polygon points="${x0},${y0} ${x1},${y0} ${x1},${y1}" fill="#E6F4F3" stroke="#1E3A5F" stroke-width="3"/>` +
      `<polyline points="${x1 - 12},${y0} ${x1 - 12},${y0 - 12} ${x1},${y0 - 12}" fill="none" stroke="#1E3A5F" stroke-width="2"/>` +
      `<path d="M${x0 + r} ${y0} A${r} ${r} 0 0 0 ${ax} ${ay}" fill="none" stroke="#F59E0B" stroke-width="3"/>` +
      `<text x="${x0 + r + 6}" y="${y0 - 8}" font-size="16" font-weight="800" fill="#F59E0B">α</text>` +
      `<text x="${(x0 + x1) * 0.5}" y="${y0 + 16}" text-anchor="middle" font-size="12" fill="#0E7C7B">adyacente ${nf(ad, 2)}</text>` +
      `<text x="${Math.min(x1 + 6, 250)}" y="${(y0 + y1) * 0.5}" font-size="12" fill="#0E7C7B">opuesto ${nf(op, 2)}</text>` +
      `<text x="${(x0 + x1) * 0.5 - 14}" y="${(y0 + y1) * 0.5 - 8}" text-anchor="end" font-size="12" fill="#1E3A5F">hipotenusa ${nf(hip, 1)}</text>`;
    $("r-sen").innerHTML = `${frac(nf(op, 2), nf(hip, 1))} ≈ <span class="dec">${nfFijo(Math.sin(ang * RAD), 4)}</span>`;
    $("r-cos").innerHTML = `${frac(nf(ad, 2), nf(hip, 1))} ≈ <span class="dec">${nfFijo(Math.cos(ang * RAD), 4)}</span>`;
    $("r-tan").innerHTML = `${frac(nf(op, 2), nf(ad, 2))} ≈ <span class="dec">${nfFijo(Math.tan(ang * RAD), 4)}</span>`;
    $("r-obs").textContent = ang > 45 ? "El ángulo supera 45°: el opuesto es mayor que el adyacente y la tangente es mayor que 1." :
      ang === 45 ? "Con 45° los catetos son iguales: la tangente vale 1." : "El ángulo es menor que 45°: la tangente es menor que 1.";
  };
  $("r-ang").oninput = dibujar; $("r-tam").oninput = dibujar;
  dibujar();
}

/* ---------- Página 2: ¿qué tengo? ¿qué busco? ---------- */
function queRazon() {
  if (!$("q-ok")) return;
  const N = { h: "hipotenusa", o: "opuesto", a: "adyacente" };
  const T = {
    "h-o": ["el seno", `sen α = ${frac("opuesto", "hipotenusa")} → opuesto = hipotenusa · sen α`],
    "h-a": ["el coseno", `cos α = ${frac("adyacente", "hipotenusa")} → adyacente = hipotenusa · cos α`],
    "o-h": ["el seno", `sen α = ${frac("opuesto", "hipotenusa")} → hipotenusa = opuesto : sen α`],
    "a-h": ["el coseno", `cos α = ${frac("adyacente", "hipotenusa")} → hipotenusa = adyacente : cos α`],
    "a-o": ["la tangente", `tan α = ${frac("opuesto", "adyacente")} → opuesto = adyacente · tan α`],
    "o-a": ["la tangente", `tan α = ${frac("opuesto", "adyacente")} → adyacente = opuesto : tan α`]
  };
  $("q-ok").onclick = () => {
    const t = $("q-tengo").value, b = $("q-busco").value;
    if (t === b) { $("q-res").innerHTML = '<span class="error">Elegí lados distintos: lo que tenés y lo que buscás no pueden ser el mismo.</span>'; return; }
    const [nom, form] = T[t + "-" + b];
    $("q-res").innerHTML = `Usá <b>${nom}</b>, porque vincula ${N[t]} con ${N[b]}: ${form}`;
  };
}

/* ---------- Página 3: clinómetro virtual ---------- */
function clinometro() {
  if (!$("c-svg")) return;
  const OJOS = 1.5, S = 5, X0 = 40, Y0 = 232;  // S = píxeles por metro
  let H = 0, resuelto = false;
  const nuevo = () => { H = al(36, 80) * 0.5; resuelto = false; $("c-resp").value = ""; $("c-fb").textContent = ""; dibujar(); };
  const dibujar = () => {
    const ang = parseInt($("c-ang").value, 10), d = parseInt($("c-dist").value, 10);
    $("c-ang-v").textContent = ang + "°"; $("c-dist-v").textContent = d + " m";
    const xf = X0 + d * S, yTop = Y0 - H * S, yOjo = Y0 - OJOS * S;
    const subida = d * Math.tan(ang * RAD);
    const yVis = yOjo - subida * S;
    const angReal = Math.atan((H - OJOS) / d) / RAD;
    const toca = Math.abs(ang - angReal) <= 0.5;
    $("c-svg").innerHTML =
      `<rect x="0" y="${Y0}" width="400" height="28" fill="#D6C3A5"/>` +
      `<polygon points="${xf - 8},${Y0} ${xf + 8},${Y0} ${xf + 5},${yTop + 8} ${xf - 5},${yTop + 8}" fill="#fff" stroke="#1E3A5F" stroke-width="2"/>` +
      `<rect x="${xf - 6}" y="${yTop}" width="12" height="9" fill="#F59E0B" stroke="#1E3A5F"/>` +
      `<circle cx="${xf}" cy="${yTop}" r="${toca ? 9 : 4}" fill="${toca ? "#2E9E5B" : "#F59E0B"}" opacity=".85"/>` +
      `<circle cx="${X0}" cy="${yOjo - 3}" r="4" fill="#1E3A5F"/><line x1="${X0}" y1="${Y0}" x2="${X0}" y2="${yOjo}" stroke="#1E3A5F" stroke-width="3"/>` +
      `<line x1="${X0}" y1="${yOjo}" x2="${xf}" y2="${yOjo}" stroke="#0E7C7B" stroke-dasharray="6 4" stroke-width="2"/>` +
      `<line x1="${X0}" y1="${yOjo}" x2="${xf}" y2="${Math.max(yVis, -400)}" stroke="#F59E0B" stroke-width="2.5"/>` +
      `<path d="M${X0 + 40} ${yOjo} A40 40 0 0 0 ${X0 + 40 * Math.cos(ang * RAD)} ${yOjo - 40 * Math.sin(ang * RAD)}" fill="none" stroke="#F59E0B" stroke-width="2.5"/>` +
      `<text x="${X0 + 46}" y="${yOjo - 6}" font-size="13" font-weight="800" fill="#F59E0B">${ang}°</text>` +
      `<text x="${(X0 + xf) * 0.5}" y="${Y0 + 20}" text-anchor="middle" font-size="13" font-weight="800" fill="#0E7C7B">${d} m</text>` +
      `<text x="${xf + 12}" y="${Math.max(yTop + 4, 16)}" font-size="13" font-weight="800" fill="#1E3A5F">h = ?</text>`;
    $("c-lect").innerHTML = toca ? `🎯 ¡La visual toca la luz del faro! Ángulo de elevación: ${ang}°. Ahora calculá la altura.` : `Ángulo: ${ang}° · ${ang < angReal ? "la visual pasa por debajo de la luz: subí el ángulo" : "la visual pasa por arriba: bajá el ángulo"}.`;
  };
  $("c-ang").oninput = dibujar; $("c-dist").oninput = dibujar;
  $("c-nuevo").onclick = nuevo;
  $("c-ver").onclick = () => {
    const v = leerDec("c-resp");
    if (v === null || v <= 0) { $("c-fb").innerHTML = '<span class="error">Escribí la altura en metros (por ejemplo, 23,4).</span>'; return; }
    const d = parseInt($("c-dist").value, 10), ang = parseInt($("c-ang").value, 10);
    const calc = d * Math.tan(ang * RAD) + OJOS;
    if (Math.abs(v - H) <= Math.max(0.6, H * 0.02)) {
      $("c-fb").innerHTML = `<span class="ok">${FRASES[al(0, FRASES.length - 1)]} El faro mide ${nf(H, 1)} m. Tu cálculo: ${nf(d)} · tan ${ang}° + 1,5 ≈ ${nf(calc, 2)} m. ¡Mediste sin trepar!</span>`;
      if (!resuelto) festejar("¡Faro medido! 🗼"); resuelto = true;
    } else if (Math.abs(v - (calc - OJOS)) < 0.3) {
      $("c-fb").innerHTML = '<span class="error">¡Casi! Te faltó sumar la altura de los ojos (1,5 m).</span>';
    } else {
      $("c-fb").innerHTML = `<span class="error">No coincide. Primero hacé que la visual toque la luz; después calculá ${nf(d)} · tan(ángulo) + 1,5. ¿Está la calculadora en modo grados?</span>`;
    }
  };
  nuevo();
}

/* ---------- Página 3: detective de errores ---------- */
const CASOS = [
  { enun: "Calcular la hipotenusa de un triángulo rectángulo de catetos 5 cm y 12 cm.",
    pasos: ["c² = 5² + 12²", "c² = 10 + 24", "c² = 34", "c ≈ 5,83 cm"], error: 1,
    expl: "En el paso 2 multiplicó por 2 en lugar de elevar al cuadrado: 5² = 25 y 12² = 144. Lo correcto: c² = 169, c = 13 cm." },
  { enun: "Una escalera de 13 m está apoyada en una pared, con el pie a 5 m. ¿A qué altura llega?",
    pasos: ["altura² = 13² + 5²", "altura² = 169 + 25 = 194", "altura ≈ 13,93 m"], error: 0,
    expl: "En el paso 1 sumó los cuadrados, pero se busca un cateto: hay que restar. altura² = 169 − 25 = 144, altura = 12 m. (¡Una altura de 13,93 m sería mayor que la escalera!)" },
  { enun: "Desde 30 m del pie del faro se ve la punta con un ángulo de elevación de 40°. Los ojos están a 1,5 m. ¿Cuánto mide el faro?",
    pasos: ["sen 40° = h : 30 (30 m es la distancia horizontal)", "h = 30 · sen 40° ≈ 19,28 m", "altura = 19,28 + 1,5 = 20,78 m"], error: 0,
    expl: "En el paso 1 usó el seno, pero 30 m es el cateto adyacente y h es el opuesto: corresponde la tangente. h = 30 · tan 40° ≈ 25,17 m y el faro mide ≈ 26,67 m." }
];
function detective() {
  if (!$("d-caso")) return;
  let n = 0;
  const mostrar = () => {
    const c = CASOS[n];
    $("d-nivel").textContent = `Nivel ${n + 1} de ${CASOS.length}`;
    $("d-caso").innerHTML = `<p><b>Problema:</b> ${c.enun}</p><p><b>Resolución de un compañero</b> (tocá el paso con el error):</p>` +
      '<div class="ops-det">' + c.pasos.map((p, i) => `<button type="button" data-i="${i}">Paso ${i + 1}: ${p}</button>`).join("") + "</div>";
    $("d-fb").textContent = ""; $("d-sig").style.display = "none";
    $("d-caso").querySelectorAll("button").forEach(b => b.onclick = () => {
      const i = parseInt(b.dataset.i, 10);
      if (i === c.error) {
        b.classList.add("bien");
        $("d-caso").querySelectorAll("button").forEach(x => x.disabled = true);
        $("d-fb").innerHTML = `<span class="ok">🕵️ ¡Lo encontraste!</span> ${c.expl}`;
        if (n < CASOS.length - 1) { $("d-sig").style.display = "inline-block"; $("d-sig").textContent = "Siguiente caso ➜"; }
        else { $("d-sig").style.display = "inline-block"; $("d-sig").textContent = "🔄 Empezar de nuevo"; festejar("¡Detective experto! 🕵️"); }
      } else {
        b.classList.add("mal");
        $("d-fb").innerHTML = '<span class="error">Ese paso está bien hecho (a partir del anterior). Buscá otro.</span>';
      }
    });
  };
  $("d-sig").onclick = () => { n = n < CASOS.length - 1 ? n + 1 : 0; mostrar(); };
  mostrar();
}

function iniciarTema() {
  verificadorRectangulo();
  rompecabezas();
  calculadoraPitagoras();
  desafioPitagoras();
  laboratorioRazones();
  queRazon();
  clinometro();
  detective();
}
