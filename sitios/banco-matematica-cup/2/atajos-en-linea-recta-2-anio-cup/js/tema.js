/* tema.js · "Atajos en línea recta" (teorema de Pitágoras · CUP 2° año)
   Usa de comun.js: al, mezclar, festejar, FRASES. */
const SVGNS = "http://www.w3.org/2000/svg";
const COL = { navy: "#174A86", nar: "#F59E0B", teal: "#0E7C7B", vio: "#7C5CC4", cielo: "#E8F4FB", gris: "#CBD5E1" };
// número con espacio de miles y coma decimal (como en los cuadernillos)
function nf(x, dec = 0) {
  const s = (Math.round(x * 10 ** dec) / 10 ** dec).toFixed(dec);
  const [e, d] = s.split(".");
  return e.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + (d ? "," + d : "");
}
// raíz: exacta si es cuadrado perfecto; si no, aproximada a los décimos
function raiz(n) {
  const r = Math.round(Math.sqrt(n));
  return r * r === n ? { exacta: true, v: r, txt: nf(r) } : { exacta: false, v: Math.sqrt(n), txt: "≈ " + nf(Math.sqrt(n), 1) };
}
// número natural escrito en un casillero (13,5 no se toma como 13)
function natural(id, min = 1) { const v = Number(document.getElementById(id).value); return Number.isInteger(v) && v >= min ? v : null; }
// raíz cuadrada en MathML: la barra cubre todo el radicando (x: número ya formateado o texto con + y −)
function rz(x) {
  const nodos = String(x).split(/([+−])/).map(s => s.trim()).filter(Boolean).map(s => {
    if (s === "+" || s === "−") return `<mo>${s}</mo>`;
    const p = s.match(/^(.+)²$/), n = `<mn>${(p ? p[1] : s).replace(/ /g, "\u00a0")}</mn>`;
    return p ? `<msup>${n}<mn>2</mn></msup>` : n;
  }).join("");
  return `<math class="mat" displaystyle="true"><msqrt>${nodos}</msqrt></math>`;
}
function el(tag, attrs = {}, padre) {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (padre) padre.appendChild(e);
  return e;
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function iniciarTema() {
  if (document.getElementById("ch-svg")) { iniciarCatetoHip(); iniciarDemo(); }
  if (document.getElementById("lab-svg")) { iniciarLab(); iniciarReciproco(); }
  if (document.getElementById("cp-ok")) { iniciarCalc(); iniciarTernas(); iniciarRelampago(); }
  if (document.getElementById("md-svg")) { iniciarDron(); iniciarDibujo(); }
}

/* ---------- 1 · ¿Cateto o hipotenusa? ---------- */
function iniciarCatetoHip() {
  const svg = document.getElementById("ch-svg"), fb = document.getElementById("ch-fb"), pts = document.getElementById("ch-pts");
  const sig = document.getElementById("ch-sig"); sig.onclick = () => nuevo();
  let esHip = false, ok = 0, tot = 0, bloqueado = false;
  function nuevo() {
    svg.innerHTML = ""; fb.textContent = ""; bloqueado = false; sig.hidden = true;
    const a = al(70, 150), b = al(60, 120), t = Math.random() * 2 * Math.PI;
    const rot = ([x, y]) => [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)];
    let P = [[0, 0], [a, 0], [0, b]].map(rot);
    const cx = (P[0][0] + P[1][0] + P[2][0]) / 3, cy = (P[0][1] + P[1][1] + P[2][1]) / 3;
    P = P.map(([x, y]) => [x - cx + 150, y - cy + 110]);
    el("polygon", { points: P.map(p => p.join(",")).join(" "), fill: COL.cielo, stroke: COL.navy, "stroke-width": 4, "stroke-linejoin": "round" }, svg);
    // marca del ángulo recto en P[0]
    const u = [(P[1][0] - P[0][0]) / a * 14, (P[1][1] - P[0][1]) / a * 14], v = [(P[2][0] - P[0][0]) / b * 14, (P[2][1] - P[0][1]) / b * 14];
    el("polyline", { points: `${P[0][0] + u[0]},${P[0][1] + u[1]} ${P[0][0] + u[0] + v[0]},${P[0][1] + u[1] + v[1]} ${P[0][0] + v[0]},${P[0][1] + v[1]}`, fill: "none", stroke: COL.navy, "stroke-width": 2.5 }, svg);
    const lados = [[0, 1], [0, 2], [1, 2]], k = al(0, 2); esHip = k === 2;
    const [i, j] = lados[k];
    el("line", { x1: P[i][0], y1: P[i][1], x2: P[j][0], y2: P[j][1], stroke: COL.nar, "stroke-width": 9, "stroke-linecap": "round" }, svg);
  }
  function responder(dijoHip) {
    if (bloqueado) return; bloqueado = true; tot++;
    if (dijoHip === esHip) { ok++; fb.innerHTML = `<span class="ok">${FRASES[al(0, FRASES.length - 1)]}</span>`; }
    else fb.innerHTML = `<span class="error">No. ${esHip ? "Es la hipotenusa: está enfrente del ángulo recto." : "Es un cateto: forma el ángulo recto."}</span>`;
    pts.textContent = `Aciertos: ${ok} de ${tot}`;
    if (tot % 10 === 0 && ok === tot) festejar("¡10 de 10!");
    if (dijoHip === esHip) setTimeout(nuevo, 1300); else { sig.hidden = false; sig.focus({ preventScroll: true }); }
  }
  document.getElementById("ch-cat").onclick = () => responder(false);
  document.getElementById("ch-hip").onclick = () => responder(true);
  nuevo();
}

/* ---------- 2 · Demostración animada (reacomodar 4 triángulos) ---------- */
function iniciarDemo() {
  const svg = document.getElementById("dm-svg"), txt = document.getElementById("dm-txt");
  const ia = document.getElementById("dm-a"), ib = document.getElementById("dm-b");
  let estado = 0;
  function dibujar() {
    const a = +ia.value, b = +ib.value, s = a + b, k = 300 / s;
    document.getElementById("dm-av").textContent = a; document.getElementById("dm-bv").textContent = b;
    const X = x => x * k, Y = y => (s - y) * k, pt = ([x, y]) => `${X(x)},${Y(y)}`;
    svg.innerHTML = "";
    el("rect", { x: 0, y: 0, width: 300, height: 300, fill: "#fff", stroke: COL.navy, "stroke-width": 3 }, svg);
    // regiones libres
    const rc = el("polygon", { points: [[a, 0], [s, a], [b, s], [0, b]].map(pt).join(" "), fill: COL.vio, opacity: estado ? 0 : .35 }, svg);
    const ra = el("rect", { x: X(0), y: Y(s), width: a * k, height: a * k, fill: COL.teal, opacity: estado ? .35 : 0 }, svg);
    const rb = el("rect", { x: X(a), y: Y(b), width: b * k, height: b * k, fill: COL.nar, opacity: estado ? .35 : 0 }, svg);
    [rc, ra, rb].forEach(r => r.style.transition = "opacity .9s");
    const tc = el("text", { x: 150, y: 160, "text-anchor": "middle", "font-size": 30, "font-weight": 800, fill: COL.vio, opacity: estado ? 0 : 1 }, svg); tc.textContent = "c²";
    const ta = el("text", { x: X(a / 2), y: Y(s - a / 2) + 10, "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: COL.teal, opacity: estado ? 1 : 0 }, svg); ta.textContent = "a²";
    const tb = el("text", { x: X(a + b / 2), y: Y(b / 2) + 10, "text-anchor": "middle", "font-size": 26, "font-weight": 800, fill: "#B45309", opacity: estado ? 1 : 0 }, svg); tb.textContent = "b²";
    [tc, ta, tb].forEach(r => r.style.transition = "opacity .9s");
    // triángulos (estado 0) y su traslado (estado 1)
    const T = [
      { p: [[0, 0], [a, 0], [0, b]], d: [0, 0] },
      { p: [[s, 0], [s, a], [a, 0]], d: [0, b] },
      { p: [[s, s], [b, s], [s, a]], d: [-b, -a] },
      { p: [[0, s], [0, b], [b, s]], d: [a, 0] },
    ];
    T.forEach(t => {
      const g = el("polygon", { points: t.p.map(pt).join(" "), fill: "#DCE7F5", stroke: COL.navy, "stroke-width": 2.5, "stroke-linejoin": "round" }, svg);
      g.style.transition = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "none" : "transform 1.2s ease-in-out";
      g.dataset.dx = t.d[0] * k; g.dataset.dy = -t.d[1] * k;
      if (estado) g.style.transform = `translate(${g.dataset.dx}px,${g.dataset.dy}px)`;
    });
    dibujarSoloTexto();
  }
  function mover(nuevo) {
    if (nuevo === estado) return; estado = nuevo;
    svg.querySelectorAll("polygon[data-dx]").forEach(g => g.style.transform = estado ? `translate(${g.dataset.dx}px,${g.dataset.dy}px)` : "");
    const regs = svg.querySelectorAll("polygon:not([data-dx]), rect, text");
    // regiones: [0]=borde, luego c², a², b², textos c², a², b²
    const [, rc, ra, rb, tc, ta, tb] = regs;
    setTimeout(() => {
      rc.setAttribute("opacity", estado ? 0 : .35); ra.setAttribute("opacity", estado ? .35 : 0); rb.setAttribute("opacity", estado ? .35 : 0);
      tc.setAttribute("opacity", estado ? 0 : 1); ta.setAttribute("opacity", estado ? 1 : 0); tb.setAttribute("opacity", estado ? 1 : 0);
    }, estado ? 700 : 0);
    dibujarSoloTexto();
  }
  function dibujarSoloTexto() {
    const a = +ia.value, b = +ib.value, c2 = a * a + b * b, c = raiz(c2);
    txt.innerHTML = estado === 0
      ? `<strong>Antes:</strong> los cuatro triángulos (catetos ${a} y ${b}) dejan libre un cuadrado inclinado construido sobre la hipotenusa. Su área es <b>c²</b>.`
      : `<strong>Después:</strong> movimos los mismos cuatro triángulos, sin cambiar su tamaño. Ahora queda libre un cuadrado de lado a y otro de lado b: <b>a² + b²</b>. Como el cuadrado grande y los triángulos son los mismos, lo que queda libre mide lo mismo: <b>a² + b² = c²</b>. Con estos catetos: ${a * a} + ${b * b} = ${c2}, entonces c = ${rz(c2)} ${c.exacta ? "= " + c.txt : c.txt}.`;
  }
  document.getElementById("dm-next").onclick = () => mover(1);
  document.getElementById("dm-prev").onclick = () => mover(0);
  ia.oninput = ib.oninput = dibujar;
  dibujar();
}

/* ---------- 3 · Laboratorio del triángulo (arrastrar vértices) ---------- */
function iniciarLab() {
  const svg = document.getElementById("lab-svg"), N = 16, U = 360 / N;
  const nombres = ["p", "q", "r"], colV = [COL.nar, COL.teal, COL.vio];
  let V = [[6, 6], [10, 6], [6, 9]], activo = null;
  const hechos = new Set();
  const X = x => x * U, Y = y => (N - y) * U;
  const capaG = el("g", {}, svg), capaC = el("g", {}, svg), capaT = el("g", {}, svg), capaV = el("g", {}, svg);
  for (let i = 0; i <= N; i++) {
    el("line", { x1: X(i), y1: 0, x2: X(i), y2: 360, stroke: COL.gris, "stroke-width": i % 4 ? .6 : 1.2 }, capaG);
    el("line", { x1: 0, y1: Y(i), x2: 360, y2: Y(i), stroke: COL.gris, "stroke-width": i % 4 ? .6 : 1.2 }, capaG);
  }
  const verts = V.map((_, i) => {
    const g = el("g", { class: "vert", tabindex: 0, role: "button", "aria-label": `Vértice ${nombres[i]}. Usá las flechas para moverlo.` }, capaV);
    el("circle", { r: 13, fill: colV[i], stroke: "#fff", "stroke-width": 3 }, g);
    const t = el("text", { "text-anchor": "middle", y: 5, "font-size": 14, "font-weight": 800, fill: "#fff" }, g); t.textContent = nombres[i];
    g.addEventListener("pointerdown", e => { activo = i; g.focus(); e.preventDefault(); });
    g.addEventListener("keydown", e => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (d) { e.preventDefault(); mover(i, [V[i][0] + d[0], V[i][1] + d[1]]); }
    });
    return g;
  });
  svg.addEventListener("pointermove", e => { if (activo !== null) { e.preventDefault(); mover(activo, aGrilla(e)); } });
  window.addEventListener("pointerup", () => { activo = null; });
  window.addEventListener("pointercancel", () => { activo = null; });
  function aGrilla(e) {
    const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
    const q = p.matrixTransform(svg.getScreenCTM().inverse());
    return [Math.round(q.x / U), Math.round(N - q.y / U)];
  }
  function mover(i, [x, y]) {
    x = Math.max(0, Math.min(N, x)); y = Math.max(0, Math.min(N, y));
    if (V.some((v, j) => j !== i && v[0] === x && v[1] === y)) return;
    if (V[i][0] === x && V[i][1] === y) return;
    V[i] = [x, y]; dibujar();
  }
  function dibujar() {
    capaC.innerHTML = ""; capaT.innerHTML = "";
    verts.forEach((g, i) => g.setAttribute("transform", `translate(${X(V[i][0])},${Y(V[i][1])})`));
    const lados = [[0, 1, 2], [1, 2, 0], [2, 0, 1]].map(([i, j, k]) => {
      const dx = V[j][0] - V[i][0], dy = V[j][1] - V[i][1];
      return { i, j, k, dx, dy, a2: dx * dx + dy * dy, nom: nombres[i] + nombres[j] };
    });
    const area2 = (V[1][0] - V[0][0]) * (V[2][1] - V[0][1]) - (V[2][0] - V[0][0]) * (V[1][1] - V[0][1]);
    const orden = [...lados].sort((p, q) => p.a2 - q.a2), mayor = orden[2];
    const colorDe = l => (l === mayor ? COL.vio : l === orden[0] ? COL.teal : COL.nar);
    if (area2 !== 0) lados.forEach(l => {
      let n = [-l.dy, l.dx];
      const R = V[l.k], P = V[l.i];
      if (n[0] * (R[0] - P[0]) + n[1] * (R[1] - P[1]) > 0) n = [l.dy, -l.dx];
      const Q = V[l.j], pts = [P, Q, [Q[0] + n[0], Q[1] + n[1]], [P[0] + n[0], P[1] + n[1]]];
      el("polygon", { points: pts.map(p => `${X(p[0])},${Y(p[1])}`).join(" "), fill: colorDe(l), opacity: .28, stroke: colorDe(l), "stroke-width": 2 }, capaC);
      const cx = (P[0] + Q[0]) / 2 + n[0] / 2, cy = (P[1] + Q[1]) / 2 + n[1] / 2;
      const t = el("text", { x: Math.max(20, Math.min(340, X(cx))), y: Math.max(18, Math.min(352, Y(cy) + 6)), "text-anchor": "middle", "font-size": 17, "font-weight": 800, fill: COL.navy }, capaT); t.textContent = l.a2;
    });
    el("polygon", { points: V.map(p => `${X(p[0])},${Y(p[1])}`).join(" "), fill: "#fff", "fill-opacity": .85, stroke: COL.navy, "stroke-width": 3.5, "stroke-linejoin": "round" }, capaT);
    // tabla
    document.getElementById("lab-tabla").innerHTML = lados.map(l => {
      const r = raiz(l.a2);
      return `<tr><td><b>${l.nom}</b></td><td style="color:${colorDe(l) === COL.nar ? "#B45309" : colorDe(l)};font-weight:800">${l.a2}</td><td style="white-space:nowrap">${rz(l.a2)} ${r.exacta ? "= " + r.txt : r.txt}</td></tr>`;
    }).join("");
    const comp = document.getElementById("lab-comp"), ver = document.getElementById("lab-ver");
    if (area2 === 0) { comp.textContent = ""; ver.className = "veredicto obtus"; ver.textContent = "Los tres puntos están alineados: no forman un triángulo."; return; }
    const s = orden[0].a2 + orden[1].a2, c2 = mayor.a2;
    comp.textContent = `Suma de los dos menores: ${orden[0].a2} + ${orden[1].a2} = ${s}. Cuadrado mayor: ${c2}. ${s === c2 ? "¡Son iguales!" : `${s} ${s > c2 ? ">" : "<"} ${c2}`}`;
    const tipo = s === c2 ? "rect" : s > c2 ? "acut" : "obtus";
    ver.className = "veredicto " + tipo;
    ver.textContent = tipo === "rect" ? "¡Es un triángulo rectángulo! 📐" : tipo === "acut" ? "Es acutángulo (todos sus ángulos son agudos)." : "Es obtusángulo (tiene un ángulo obtuso).";
    // retos
    const rect = tipo === "rect";
    const chequeos = {
      r1: rect && c2 === 100,
      r2: rect && lados.every(l => l.dx !== 0 && l.dy !== 0),
      r3: rect && orden[0].a2 === orden[1].a2,
      r4: tipo === "obtus",
    };
    for (const id in chequeos) if (chequeos[id] && !hechos.has(id)) {
      hechos.add(id); document.querySelector(`[data-reto="${id}"]`).classList.add("hecho");
      document.getElementById("lab-retos-fb").innerHTML = hechos.size === 4 ? '<span class="ok">¡Completaste los cuatro retos! 🏅</span>' : `<span class="ok">¡Reto logrado! Llevás ${hechos.size} de 4.</span>`;
      festejar(hechos.size === 4 ? "¡Laboratorio completo!" : FRASES[al(0, FRASES.length - 1)]);
    }
  }
  document.getElementById("lab-reset").onclick = () => { V = [[6, 6], [10, 6], [6, 9]]; dibujar(); };
  dibujar();
}

/* ---------- 4 · Recíproco: ¿es rectángulo? ---------- */
function iniciarReciproco() {
  document.getElementById("rc-ok").onclick = () => {
    const res = document.getElementById("rc-res");
    const l = ["rc-a", "rc-b", "rc-c"].map(id => natural(id, 1));
    if (l.some(v => v === null || v > 100000)) { res.innerHTML = '<p class="error">Escribí tres números naturales (sin decimales).</p>'; return; }
    const [a, b, c] = l.sort((p, q) => p - q);
    if (a + b <= c) { res.innerHTML = `<p class="error">Con ${a}, ${b} y ${c} no se puede construir un triángulo: ${a} + ${b} no es mayor que ${c}.</p>`; return; }
    const s = a * a + b * b, c2 = c * c;
    const tipo = s === c2 ? "es rectángulo ✅" : s > c2 ? "no es rectángulo: es acutángulo" : "no es rectángulo: es obtusángulo";
    res.innerHTML = `<ol class="pasos"><li>El lado mayor es ${nf(c)}: c² = ${nf(c2)}</li><li>a² + b² = ${nf(a * a)} + ${nf(b * b)} = ${nf(s)}</li><li>${nf(s)} ${s === c2 ? "=" : s > c2 ? ">" : "<"} ${nf(c2)}: el triángulo <b>${tipo}</b>.</li></ol>`;
    if (s === c2) festejar("¡Terna pitagórica!");
  };
}

/* ---------- 5 · Calculadora paso a paso ---------- */
function iniciarCalc() {
  const tipo = document.getElementById("cp-tipo");
  tipo.onchange = () => {
    const h = tipo.value === "hip";
    document.getElementById("cp-l1").textContent = h ? "Cateto a =" : "Hipotenusa c =";
    document.getElementById("cp-l2").textContent = h ? "Cateto b =" : "Cateto b =";
    document.getElementById("cp-1").value = h ? 12 : 13; document.getElementById("cp-2").value = 5;
    document.getElementById("cp-pasos").innerHTML = "";
  };
  document.getElementById("cp-ok").onclick = () => {
    const ol = document.getElementById("cp-pasos"), u = document.getElementById("cp-u").value;
    const x = natural("cp-1", 1), y = natural("cp-2", 1);
    if (x === null || y === null || x > 100000 || y > 100000) { ol.innerHTML = '<li class="error">Escribí medidas naturales mayores que 0.</li>'; return; }
    if (tipo.value === "hip") {
      const s = x * x + y * y, r = raiz(s);
      ol.innerHTML = `<li>Elevamos los catetos al cuadrado: ${nf(x)}² = ${nf(x * x)} y ${nf(y)}² = ${nf(y * y)}</li>
        <li>Sumamos: c² = ${nf(x * x)} + ${nf(y * y)} = ${nf(s)}</li>
        <li>Calculamos la raíz: c = ${rz(nf(s))} ${r.exacta ? "= " + r.txt : r.txt} ${u}${r.exacta ? "" : " (aproximado a los décimos)"}</li>
        <li>Control: la hipotenusa (${r.txt.replace("≈ ", "")} ${u}) es mayor que cada cateto ✔</li>`;
    } else {
      if (x <= y) { ol.innerHTML = `<li class="error">La hipotenusa tiene que ser mayor que el cateto (${nf(x)} no es mayor que ${nf(y)}).</li>`; return; }
      const d = x * x - y * y, r = raiz(d);
      ol.innerHTML = `<li>Elevamos al cuadrado: ${nf(x)}² = ${nf(x * x)} y ${nf(y)}² = ${nf(y * y)}</li>
        <li>Para un cateto, <b>restamos</b>: a² = ${nf(x * x)} − ${nf(y * y)} = ${nf(d)}</li>
        <li>Calculamos la raíz: a = ${rz(nf(d))} ${r.exacta ? "= " + r.txt : r.txt} ${u}${r.exacta ? "" : " (aproximado a los décimos)"}</li>
        <li>Control: el cateto es menor que la hipotenusa ✔</li>`;
    }
  };
}

/* ---------- 6 · Fábrica de ternas ---------- */
function iniciarTernas() {
  const col = new Set(["3, 4, 5"]);
  function agregar(a, b, c) {
    const [p, q] = [a, b].sort((m, n) => m - n), k = `${p}, ${q}, ${c}`;
    if (!col.has(k)) { col.add(k); document.getElementById("ft-col").innerHTML = [...col].map(t => `<span>${t}</span>`).join(""); }
  }
  document.getElementById("ft-ok").onclick = () => {
    const res = document.getElementById("ft-res"), k = natural("ft-k", 1);
    if (k === null || k > 50) { res.innerHTML = '<p class="error">Elegí k entre 1 y 50.</p>'; return; }
    const [a, b, c] = document.getElementById("ft-t").value.split(",").map(Number).map(v => v * k);
    res.innerHTML = `<p class="resultado">${nf(a)}, ${nf(b)}, ${nf(c)}</p><p>Comprobación: ${nf(a * a)} + ${nf(b * b)} = ${nf(a * a + b * b)} = ${nf(c)}² ✔</p>`;
    agregar(a, b, c);
  };
  document.getElementById("eu-ok").onclick = () => {
    const res = document.getElementById("eu-res"), m = natural("eu-m", 2), n = natural("eu-n", 1);
    if (m === null || n === null || m > 30) { res.innerHTML = '<p class="error">Elegí m entre 2 y 30, y n natural.</p>'; return; }
    if (n >= m) { res.innerHTML = '<p class="error">m tiene que ser mayor que n.</p>'; return; }
    const a = m * m - n * n, b = 2 * m * n, c = m * m + n * n;
    res.innerHTML = `<p class="resultado">${nf(a)}, ${nf(b)}, ${nf(c)}</p><p>a = ${m}² − ${n}² = ${nf(a)} · b = 2 · ${m} · ${n} = ${nf(b)} · c = ${m}² + ${n}² = ${nf(c)}</p><p>Comprobación: ${nf(a * a)} + ${nf(b * b)} = ${nf(c * c)} ✔</p>`;
    agregar(a, b, c);
    if (col.size >= 8) festejar("¡Coleccionista de ternas!");
  };
}

/* ---------- 7 · Desafío relámpago ---------- */
function iniciarRelampago() {
  const base = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]];
  let resp = 0, racha = 0, listo = false, espera = null;
  function nuevo() {
    clearTimeout(espera); listo = false;
    const t = base[al(0, base.length - 1)], k = t[0] > 5 ? 1 : al(1, 4), [a, b, c] = t.map(v => v * k);
    const fb = document.getElementById("dr-fb"); fb.textContent = ""; document.getElementById("dr-x").value = "";
    const enun = document.getElementById("dr-enun");
    if (Math.random() < .5) { resp = c; enun.textContent = `Catetos ${nf(a)} y ${nf(b)}. Hipotenusa x = ?`; }
    else { resp = a; enun.textContent = `Hipotenusa ${nf(c)} y un cateto ${nf(b)}. El otro cateto x = ?`; }
  }
  document.getElementById("dr-ver").onclick = () => {
    if (listo) return;
    const x = natural("dr-x", 1), fb = document.getElementById("dr-fb");
    if (x === null) { fb.innerHTML = '<span class="error">Escribí un número natural.</span>'; return; }
    if (x === resp) { listo = true; racha++; fb.innerHTML = `<span class="ok">${FRASES[al(0, FRASES.length - 1)]} Racha: ${racha}</span>`; if (racha % 5 === 0) festejar(`¡Racha de ${racha}!`); espera = setTimeout(nuevo, 1200); }
    else { racha = 0; fb.innerHTML = '<span class="error">Todavía no. ¿Sumaste o restaste los cuadrados? ¿Calculaste la raíz al final?</span>'; }
  };
  document.getElementById("dr-nuevo").onclick = () => { racha = 0; nuevo(); };
  nuevo();
}

/* ---------- 8 · Misión dron ---------- */
function iniciarDron() {
  const svg = document.getElementById("md-svg"), U = 40, COLS = 13, FILAS = 8, OX = 0, OY = 10;
  const EXACTAS = [[3, 4], [4, 3], [6, 8], [8, 6], [12, 5]], APROX = [[2, 3], [5, 2], [7, 4], [1, 5], [6, 3], [10, 3]];
  const OBJ = ["🌬️ el aerogenerador", "📡 la antena", "🏫 el colegio", "⛰️ el mirador del cerro", "⚓ el muelle", "🌊 la costanera"];
  const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let misiones = [], m = 0, puntos = 0, bat = 100, reloj = null, actual = null, activa = false, turno = 0;
  const X = x => OX + x * U + 1, Y = y => OY + (FILAS - y) * U;
  function bateria(d) {
    bat = Math.max(0, Math.min(100, bat + d));
    const b = document.getElementById("md-bat"); b.style.width = bat + "%";
    b.style.background = bat > 50 ? "#2E9E5B" : bat > 25 ? "#F59E0B" : "#EF6F6C";
    document.getElementById("md-bat-w").setAttribute("aria-valuenow", Math.round(bat));
    if (bat <= 0 && activa) fin(false);
  }
  function partida() {
    misiones = mezclar([...mezclar(EXACTAS).slice(0, 4), ...mezclar(APROX).slice(0, 2)]);
    m = 0; puntos = 0; bat = 100; bateria(0);
    document.getElementById("md-pts").textContent = "Puntos: 0";
    clearInterval(reloj); reloj = null; turno++;   // turno: si se reinicia en pleno vuelo, el vuelo viejo no avanza la partida nueva
    mision();
  }
  // la batería empieza a bajar recién cuando el estudiante toca el casillero de la respuesta
  document.getElementById("md-x").addEventListener("focus", () => { if (!reloj && activa) reloj = setInterval(() => { if (activa) bateria(-1); }, 5000); });
  function mapa() {
    svg.innerHTML = "";
    for (let i = 0; i <= COLS; i++) el("line", { x1: X(i), y1: Y(0), x2: X(i), y2: Y(FILAS), stroke: COL.gris, "stroke-width": .8 }, svg);
    for (let j = 0; j <= FILAS; j++) el("line", { x1: X(0), y1: Y(j), x2: X(COLS), y2: Y(j), stroke: COL.gris, "stroke-width": .8 }, svg);
  }
  function mision() {
    const [dx, dy] = misiones[m], sx = Math.random() < .5 ? 1 : -1, sy = Math.random() < .5 ? 1 : -1;
    const bx = sx > 0 ? al(0, COLS - dx) : al(dx, COLS), by = sy > 0 ? al(0, FILAS - dy) : al(dy, FILAS);
    actual = { dx, dy, b: [bx, by], t: [bx + sx * dx, by + sy * dy], d: 100 * Math.sqrt(dx * dx + dy * dy), obj: OBJ[m % OBJ.length] };
    mapa();
    el("text", { x: X(actual.b[0]), y: Y(actual.b[1]) + 9, "text-anchor": "middle", "font-size": 26 }, svg).textContent = "🏠";
    el("circle", { cx: X(actual.t[0]), cy: Y(actual.t[1]), r: 13, fill: "none", stroke: COL.nar, "stroke-width": 4 }, svg);
    el("circle", { cx: X(actual.t[0]), cy: Y(actual.t[1]), r: 5, fill: COL.nar }, svg);
    document.getElementById("md-mision").textContent = `Misión ${m + 1} de ${misiones.length}`;
    document.getElementById("md-enun").textContent = `Objetivo: ${actual.obj} 🎯. ¿Cuántos metros vuela el dron en línea recta desde la base?`;
    document.getElementById("md-fb").innerHTML = ""; document.getElementById("md-x").value = "";
    activa = true;
  }
  function volar(alTerminar) {
    const d = el("text", { "text-anchor": "middle", "font-size": 26 }, svg); d.textContent = "🚁";
    el("line", { x1: X(actual.b[0]), y1: Y(actual.b[1]), x2: X(actual.t[0]), y2: Y(actual.t[1]), stroke: COL.nar, "stroke-width": 3, "stroke-dasharray": "8 6" }, svg);
    const t0 = performance.now(), dur = reducido ? 1 : 1400;
    (function paso(t) {
      const k = Math.min(1, (t - t0) / dur);
      d.setAttribute("x", X(actual.b[0] + (actual.t[0] - actual.b[0]) * k)); d.setAttribute("y", Y(actual.b[1] + (actual.t[1] - actual.b[1]) * k) + 9);
      if (k < 1) requestAnimationFrame(paso); else alTerminar();
    })(t0);
  }
  function fin(gano) {
    activa = false; clearInterval(reloj);
    document.getElementById("md-fb").innerHTML = gano
      ? `<div class="clave teal"><strong>¡Misiones cumplidas! 🏆</strong> Hiciste ${puntos} puntos. Tocá "Nueva partida" para jugar con otros recorridos.</div>`
      : `<div class="clave coral"><strong>¡Se agotó la batería! 🔋</strong> Hiciste ${puntos} puntos y completaste ${m} de ${misiones.length} misiones. Repasá: los catetos son los cuadraditos hacia el costado y hacia arriba o abajo. Tocá "Nueva partida".</div>`;
    if (gano) festejar("¡Misiones cumplidas!");
  }
  document.getElementById("md-ver").onclick = () => {
    if (!activa) return;
    const x = natural("md-x", 1), fb = document.getElementById("md-fb");
    if (x === null) { fb.innerHTML = '<p class="error">Escribí la distancia en metros (número natural).</p>'; return; }
    const exacta = Number.isInteger(actual.d);
    if (Math.abs(x - actual.d) <= (exacta ? 0 : 1)) {
      activa = false; const gan = 10 + Math.floor(bat / 10); puntos += gan;
      document.getElementById("md-pts").textContent = `Puntos: ${puntos}`;
      const calles = 100 * (actual.dx + actual.dy);
      fb.innerHTML = `<p class="ok">¡Correcto! ${actual.dx}² + ${actual.dy}² = ${actual.dx ** 2 + actual.dy ** 2}. El dron voló ${rz(actual.dx ** 2 + actual.dy ** 2)} cuadraditos, es decir, ${exacta ? nf(actual.d) : "≈ " + nf(actual.d)} m. Por las calles serían ${nf(calles)} m: el atajo ahorra ${exacta ? "" : "unos "}${nf(calles - actual.d)} m. +${gan} puntos.</p>`;
      const mio = turno;
      volar(() => setTimeout(() => { if (mio !== turno) return; m++; if (m < misiones.length) mision(); else fin(true); }, 900));
    } else {
      bateria(-15); if (!activa) return;   // se agotó la batería: queda el mensaje final
      fb.innerHTML = `<p class="error">El dron no llegó. ${x > 100 * (actual.dx + actual.dy) - 1 ? "Eso es igual o más largo que ir por las calles. El atajo tiene que ser más corto." : "Revisá: catetos en cuadraditos, al cuadrado, sumá, raíz y multiplicá por 100."} (−15 % de batería)</p>`;
    }
  };
  document.getElementById("md-pista").onclick = () => {
    if (!activa) return; bateria(-10); if (!activa) return;
    const { b, t, dx, dy } = actual;
    el("polyline", { points: `${X(b[0])},${Y(b[1])} ${X(t[0])},${Y(b[1])} ${X(t[0])},${Y(t[1])}`, fill: "none", stroke: COL.teal, "stroke-width": 3, "stroke-dasharray": "4 5" }, svg);
    document.getElementById("md-fb").innerHTML = `<p>💡 Catetos: ${dx} ${dx === 1 ? "cuadradito" : "cuadraditos"} (${dx * 100} m) hacia el costado y ${dy} cuadraditos (${dy * 100} m) hacia ${t[1] > b[1] ? "arriba" : "abajo"}. Calculá ${rz(`${dx * 100}² + ${dy * 100}²`)}.</p>`;
  };
  document.getElementById("md-nueva").onclick = partida;
  partida();
}


/* ---------- 9 · Del problema al dibujo (dibujo → planteo → cálculo) ---------- */
function iniciarDibujo() {
  const $ = id => document.getElementById(id), paso = $("dp-paso"), fb = $("dp-fb");
  // Cada problema: v = cateto vertical, b = cateto horizontal, h = hipotenusa; x = lado que se busca
  const BANCO = [
    { u: "m", x: "v", hip: "la escalera", t: [[12, 5, 13], [24, 7, 25], [15, 8, 17]], q: p => `Una escalera de ${p.h} m está apoyada en una pared. Su pie está a ${p.b} m de la pared. ¿A qué altura llega?`, r: n => `La escalera llega a ${n} m de altura.` },
    { u: "m", x: "h", hip: "el cable", t: [[8, 6, 10], [12, 9, 15], [15, 8, 17]], q: p => `Un mástil de ${p.v} m se sostiene con un cable desde la punta hasta una estaca que está a ${p.b} m de la base. ¿Cuánto mide el cable?`, r: n => `El cable mide ${n} m.` },
    { u: "dm", x: "h", hip: "la rampa", t: [[9, 40, 41], [11, 60, 61], [7, 24, 25]], q: p => `Una rampa salva una altura de ${p.v} dm y ocupa ${p.b} dm de largo sobre el piso. ¿Cuánto mide la rampa?`, r: n => `La rampa mide ${n} dm.` },
    { u: "cm", x: "v", hip: "la diagonal de la pantalla", t: [[24, 32, 40], [60, 80, 100], [36, 48, 60]], q: p => `La diagonal de una pantalla mide ${p.h} cm y su ancho, ${p.b} cm. ¿Cuánto mide el alto?`, r: n => `La pantalla mide ${n} cm de alto.` },
    { u: "m", x: "v", hip: "el hilo tirante", t: [[20, 15, 25], [40, 30, 50], [21, 20, 29]], q: p => `El hilo de un barrilete está tirante y mide ${p.h} m. El barrilete está justo arriba de un punto del piso que queda a ${p.b} m de quien sostiene el hilo al ras del suelo. ¿A qué altura vuela?`, r: n => `El barrilete vuela a ${n} m de altura.` },
    { u: "m", x: "h", hip: "la diagonal de la cancha", t: [[18, 24, 30], [21, 28, 35], [20, 21, 29]], q: p => `Una cancha rectangular mide ${p.b} m de largo y ${p.v} m de ancho. ¿Cuánto mide su diagonal?`, r: n => `La diagonal de la cancha mide ${n} m.` },
    { u: "km", x: "h", hip: "la distancia en línea recta al puerto", t: [[8, 6, 10], [9, 12, 15], [12, 16, 20]], q: p => `Una lancha sale del puerto, navega ${p.b} km hacia el este y después ${p.v} km hacia el norte. ¿A qué distancia en línea recta está del puerto?`, r: n => `La lancha está a ${n} km del puerto.` },
    { u: "m", x: "b", hip: "el cable", t: [[12, 5, 13], [24, 10, 26], [15, 8, 17]], q: p => `Desde la punta de un mástil de ${p.v} m baja un cable tirante de ${p.h} m hasta una estaca. ¿A qué distancia de la base del mástil está la estaca?`, r: n => `La estaca está a ${n} m de la base del mástil.` },
  ];
  let lista = [], i = 0, est = 0, limpio = true, P = null;
  const et = (p, k) => k === p.x ? "x" : `${p[k]} ${p.u}`;
  function dibujo(v, b, h) {   // triángulo rectángulo con tres rótulos
    const c = s => s === "x" ? "#B45309" : COL.teal;
    return `<svg viewBox="0 0 220 150" role="img" aria-label="Triángulo rectángulo. Cateto vertical: ${v}. Cateto horizontal: ${b}. Hipotenusa: ${h}."><polygon points="60,20 60,115 190,115" fill="${COL.cielo}" stroke="${COL.navy}" stroke-width="4" stroke-linejoin="round"/><polyline points="60,101 74,101 74,115" fill="none" stroke="${COL.nar}" stroke-width="3"/><g font-size="17" font-weight="800"><text x="52" y="73" text-anchor="end" fill="${c(v)}">${v}</text><text x="125" y="139" text-anchor="middle" fill="${c(b)}">${b}</text><text x="134" y="58" fill="${c(h)}">${h}</text></g></svg>`;
  }
  function suma(boton) { if (limpio) est++; limpio = true; $("dp-est").textContent = `⭐ ${est} de 15`; if (boton) boton.classList.add("bien"); }
  function opciones(clase, titulo, ops, alAcertar) {
    paso.innerHTML = titulo + `<div class="dp-ops ${clase}">${ops.map((o, k) => `<button type="button" data-k="${k}">${o.html}</button>`).join("")}</div>`;
    paso.querySelectorAll(".dp-ops button").forEach(bt => bt.onclick = () => {
      const o = ops[+bt.dataset.k];
      if (!o.ok) { limpio = false; bt.classList.add("mal"); bt.disabled = true; fb.innerHTML = `<p class="error">${o.pista}</p>`; return; }
      suma(bt); paso.querySelectorAll(".dp-ops button").forEach(z => z.disabled = true); alAcertar();
    });
  }
  function problema() {
    const e = lista[i], t = e.t[al(0, e.t.length - 1)];
    P = { ...e, v: t[0], b: t[1], h: t[2] }; limpio = true; fb.innerHTML = "";
    $("dp-num").textContent = `Problema ${i + 1} de ${lista.length}`; $("dp-enun").textContent = P.q(P);
    const v = et(P, "v"), b = et(P, "b"), h = et(P, "h"), pista = s => `En ese dibujo la hipotenusa es ${s === "x" ? "la x" : s}. Pensá en la situación: ¿qué queda enfrente del ángulo recto?`;
    opciones("dib", "<h3>Paso 1 · ¿Qué dibujo corresponde?</h3>", mezclar([
      { ok: true, html: dibujo(v, b, h) },
      { ok: false, html: dibujo(h, b, v), pista: pista(v) },
      { ok: false, html: dibujo(v, h, b), pista: pista(b) }]), planteo);
  }
  const cabeza = titulo => `<div class="dp-hecho"><div class="dp-dib">${dibujo(et(P, "v"), et(P, "b"), et(P, "h"))}</div><div><p style="margin:0">La hipotenusa es ${P.hip}: queda enfrente del ángulo recto.</p></div></div><h3>${titulo}</h3>`;
  function planteo() {
    fb.innerHTML = '<p class="ok">¡Ese es el dibujo! Ahora, el planteo.</p>';
    const con = ["v", "b", "h"].filter(k => k !== P.x).map(k => P[k]).sort((m, n) => n - m), [M, m] = con;
    const ops = P.x === "h"
      ? [{ ok: true, html: `x² = ${M}² + ${m}²` }, { html: `x² = ${M}² − ${m}²`, pista: "La resta se usa cuando se busca un cateto. Acá x es la hipotenusa." }, { html: `x = ${M} + ${m}`, pista: "La relación es entre los cuadrados de los lados, no entre los lados." }]
      : [{ ok: true, html: `x² = ${M}² − ${m}²` }, { html: `x² = ${M}² + ${m}²`, pista: `Con esa cuenta x sería mayor que ${M}, pero x es un cateto y ${M} es la hipotenusa.` }, { html: `x = ${M} − ${m}`, pista: "La relación es entre los cuadrados de los lados, no entre los lados." }];
    opciones("plan", cabeza("Paso 2 · ¿Cuál es el planteo?"), mezclar(ops), () => calculo(M, m));
  }
  function calculo(M, m) {
    const sig = P.x === "h" ? "+" : "−", x2 = P[P.x] ** 2;
    fb.innerHTML = '<p class="ok">¡Bien planteado! Falta calcular.</p>';
    paso.innerHTML = cabeza("Paso 3 · Calculá x") + `<p class="resultado">x² = ${M}² ${sig} ${m}²</p><div class="control"><label for="dp-x">x =</label><input type="number" id="dp-x" min="1"> <b>${P.u}</b><button class="btn navy" id="dp-ver">Verificar</button></div>`;
    $("dp-ver").onclick = () => {
      const n = natural("dp-x", 1);
      if (n === null) { fb.innerHTML = '<p class="error">Escribí un número natural.</p>'; return; }
      if (n !== P[P.x]) {
        limpio = false;
        fb.innerHTML = `<p class="error">${n === x2 ? "Ese es el valor de x². Falta calcular la raíz cuadrada." : n === 2 * M + (P.x === "h" ? 2 : -2) * m ? "Parece que calculaste el doble. El cuadrado de un número es el número por sí mismo." : "Todavía no. Calculá cada cuadrado, después la " + (P.x === "h" ? "suma" : "resta") + " y al final la raíz."}</p>`; return;
      }
      suma(); $("dp-ver").disabled = true; $("dp-x").disabled = true;
      const ult = i === lista.length - 1;
      fb.innerHTML = `<div class="clave teal"><p style="margin-top:0">x² = ${nf(M * M)} ${sig} ${nf(m * m)} = ${nf(x2)}, entonces x = ${rz(nf(x2))} = ${n}.</p><p><strong>Respuesta:</strong> ${P.r(n)}</p><button class="btn" id="dp-sig">${ult ? "Ver mi resultado" : "Siguiente problema →"}</button></div>`;
      $("dp-sig").onclick = () => { i++; if (ult) final(); else problema(); };
    };
  }
  function final() {
    $("dp-enun").textContent = `Terminaste los 5 problemas con ${est} de 15 estrellas.`; paso.innerHTML = "";
    fb.innerHTML = `<div class="clave teal"><strong>${est >= 12 ? "¡Excelente! Ya sabés pasar del problema al dibujo." : "¡Buen trabajo! Jugá otra ronda y fijate siempre qué lado queda enfrente del ángulo recto."}</strong><br><button class="btn" id="dp-otra" style="margin-top:8px">🔄 Otros 5 problemas</button></div>`;
    $("dp-otra").onclick = ronda; if (est >= 12) festejar("¡Muy bien!");
  }
  function ronda() { lista = mezclar([...BANCO]).slice(0, 5); i = 0; est = 0; $("dp-est").textContent = "⭐ 0 de 15"; problema(); }
  ronda();
}
