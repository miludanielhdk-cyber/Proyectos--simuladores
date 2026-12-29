/* Al doble, a la mitad · simuladores del tema (función exponencial) · CUP 6° año */
const $ = id => document.getElementById(id);
const MENOS = "−";
const NAVY = "#174A86", NAR = "#F59E0B", TEAL = "#0E7C7B";
function frH(n, d) { return `<span class="fr"><span>${n}</span><span>${d}</span></span>`; }
function sup(t) { return `<sup>${t}</sup>`; }
/* número con formato argentino (punto de miles, coma decimal) y signo menos tipográfico */
function ar(v, dec = 2) {
  if (!Number.isFinite(v)) return "?";
  const s = Math.abs(v).toLocaleString("es-AR", { minimumFractionDigits: 0, maximumFractionDigits: dec });
  return (v < 0 && s !== "0" ? MENOS : "") + s;
}
function pesos(v) { return "$" + Math.abs(v).toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
/* lee un número: admite coma decimal, signo menos tipográfico y fracción escrita "1:2" */
function leerNum(id) {
  let t = String($(id).value).trim().replace(/\s/g, "").replace(MENOS, "-");
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, "");
  t = t.replace(",", ".");
  if (/^-?\d+(\.\d+)?:\d+(\.\d+)?$/.test(t)) { const [a, b] = t.split(":").map(Number); return b ? a / b : NaN; }
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
}
/* base de la potencia en HTML: 0,5 se muestra como fracción 1 sobre 2 */
function baseH(a) {
  const q = [[0.25, 1, 4], [0.5, 1, 2], [0.75, 3, 4]].find(x => Math.abs(x[0] - a) < 1e-9);
  return q ? `(${frH(q[1], q[2])})` : ar(a);
}
function lienzo(cv) { const c = cv.getContext("2d"); c.clearRect(0, 0, cv.width, cv.height); c.fillStyle = "#fff"; c.fillRect(0, 0, cv.width, cv.height); return c; }
/* sistema de ejes con cuadrícula; devuelve funciones de transformación */
function ejes(cv, x0, x1, y0, y1, pasoX = 1, pasoY = 1, etX = v => ar(v), etY = v => ar(v)) {
  const c = lienzo(cv), W = cv.width, H = cv.height, m = 34;
  const X = x => m + (x - x0) / (x1 - x0) * (W - m - 12), Y = y => H - m + 4 - (y - y0) / (y1 - y0) * (H - m - 12);
  c.font = "12px Nunito, sans-serif"; c.lineWidth = 1;
  for (let x = Math.ceil(x0 / pasoX) * pasoX; x <= x1 + 1e-9; x += pasoX) { c.strokeStyle = "#E3E8EF"; c.beginPath(); c.moveTo(X(x), Y(y0)); c.lineTo(X(x), Y(y1)); c.stroke(); c.fillStyle = "#555"; c.textAlign = "center"; c.fillText(etX(x), X(x), H - m + 20); }
  for (let y = Math.ceil(y0 / pasoY) * pasoY; y <= y1 + 1e-9; y += pasoY) { c.strokeStyle = "#E3E8EF"; c.beginPath(); c.moveTo(X(x0), Y(y)); c.lineTo(X(x1), Y(y)); c.stroke(); c.fillStyle = "#555"; c.textAlign = "right"; c.fillText(etY(y), m - 4, Y(y) + 4); }
  c.strokeStyle = NAVY; c.lineWidth = 1.6;
  if (y0 <= 0 && y1 >= 0) { c.beginPath(); c.moveTo(X(x0), Y(0)); c.lineTo(X(x1), Y(0)); c.stroke(); }
  if (x0 <= 0 && x1 >= 0) { c.beginPath(); c.moveTo(X(0), Y(y0)); c.lineTo(X(0), Y(y1)); c.stroke(); }
  return { c, X, Y, x0, x1, y0, y1 };
}
function curva(E, f, color, ancho = 3) {
  const { c, X, Y, x0, x1, y0, y1 } = E; c.save(); c.beginPath(); c.rect(X(x0), Y(y1), X(x1) - X(x0), Y(y0) - Y(y1)); c.clip();
  c.strokeStyle = color; c.lineWidth = ancho; c.beginPath(); let ini = true;
  for (let i = 0; i <= 400; i++) { const x = x0 + (x1 - x0) * i / 400, y = f(x); if (!Number.isFinite(y)) { ini = true; continue; } const py = Math.max(-1e4, Math.min(1e4, Y(y))); ini ? c.moveTo(X(x), py) : c.lineTo(X(x), py); ini = false; }
  c.stroke(); c.restore();
}
function punto(E, x, y, color = NAVY, r = 5) { const { c, X, Y } = E; c.fillStyle = color; c.beginPath(); c.arc(X(x), Y(y), r, 0, 7); c.fill(); }
function horizontal(E, y, color = TEAL) { const { c, X, Y, x0, x1 } = E; c.save(); c.setLineDash([7, 5]); c.strokeStyle = color; c.lineWidth = 2; c.beginPath(); c.moveTo(X(x0), Y(y)); c.lineTo(X(x1), Y(y)); c.stroke(); c.restore(); }

function iniciarTema() {
  /* ---------- Inicio: votación de la pregunta del carbón ---------- */
  document.querySelectorAll("[data-voto]").forEach(b => b.onclick = () => {
    const r = ["La capa de tierra ayuda a ubicar, pero no da una fecha precisa.", "¡Buena intuición! Dentro del carbón hay algo que cambia de forma muy regular con el tiempo. En la clase 6 descubrimos qué es.", "Los objetos ayudan a comparar, pero no alcanzan para dar una fecha en años."];
    $("voto-res").innerHTML = "📝 " + r[b.dataset.voto] + " Anotá tu respuesta: la vamos a revisar.";
  });

  /* ---------- Doblá la hoja ---------- */
  if ($("dh-n")) {
    const REF = [[1.7e3, "la altura de una persona (1,7 m)"], [8.849e6, "la altura del monte Everest (8.849 m)"], [3.844e11, "la distancia media a la Luna (384.400 km)"]];
    const unidad = mm => mm < 10 ? ar(mm, 2) + " mm" : mm < 1e3 ? ar(mm / 10, 2) + " cm" : mm < 1e6 ? ar(mm / 1e3, 2) + " m" : ar(mm / 1e6, 0) + " km";
    const dib = n => {
      const cv = $("dh-cv"), c = lienzo(cv), W = cv.width, H = cv.height, ini = Math.max(0, n - 9), m = 30;
      const max = 0.1 * 2 ** n, w = (W - 2 * m) / 10;
      c.font = "12px Nunito, sans-serif"; c.textAlign = "center";
      for (let k = ini; k <= n; k++) {
        const h = (0.1 * 2 ** k) / max * (H - 70), x = m + (k - ini) * w;
        c.fillStyle = k === n ? NAR : TEAL; c.fillRect(x + 6, H - 30 - h, w - 12, h);
        c.fillStyle = "#333"; c.fillText(k, x + w / 2, H - 12);
      }
      c.fillText("dobleces (cada barra es el doble de la anterior)", W / 2, 16);
    };
    const act = () => {
      const n = Number($("dh-n").value), mm = 0.1 * 2 ** n;
      $("dh-nv").textContent = n;
      $("dh-res").innerHTML = `G(${n}) = 0,1 · 2${sup(n)} = ${unidad(mm)}`;
      const sup_ = REF.filter(r => mm >= r[0]);
      $("dh-comp").innerHTML = sup_.length ? `Ya supera ${sup_.map(r => r[1]).join(", ")}.` + (n >= 42 ? " 🌕 ¡Llegaste a la Luna!" : "") : "Todavía es más fino que la altura de una persona.";
      if (n === 42) festejar("¡A la Luna! 🚀");
      dib(n);
    };
    $("dh-n").oninput = act; act();
  }

  /* ---------- Juego: ¿suma o multiplica? ---------- */
  if ($("lx-tabla")) {
    let tipoAct = "", racha = 0;
    const nueva = () => {
      const t = ["Lineal", "Exponencial", "Ninguno"][al(0, 2)]; let y;
      if (t === "Lineal") { const b = al(1, 20), d = al(2, 9) * (al(0, 3) ? 1 : -1); y = [0, 1, 2, 3].map(x => b + d * x + (d < 0 ? 40 : 0)); }
      else if (t === "Exponencial") { const k = [1, 2, 3, 5][al(0, 3)], q = [2, 3, 4][al(0, 2)]; y = al(0, 2) ? [0, 1, 2, 3].map(x => k * q ** x) : [0, 1, 2, 3].map(x => k * q ** (3 - x)); }
      else { const b = al(1, 5); y = [b, b + 1, b + 3, b + 7 + al(0, 3)]; }
      tipoAct = t; $("lx-tabla").innerHTML = "y: " + y.map(v => ar(v)).join("; "); $("lx-res").textContent = "";
    };
    document.querySelectorAll("[data-lx]").forEach(b => b.onclick = () => {
      if (b.dataset.lx === tipoAct) { racha++; $("lx-res").innerHTML = `✅ ${FRASES[al(0, FRASES.length - 1)]} Racha: ${racha}`; if (racha === 5) festejar("¡5 seguidas! 🏆"); setTimeout(nueva, 900); }
      else { racha = 0; $("lx-res").innerHTML = `❌ Era <b>${tipoAct}</b>. Calculá las diferencias y los cocientes entre valores consecutivos.`; }
    });
    $("lx-otra").onclick = nueva; nueva();
  }

  /* ---------- Graficador k · a^x + c con análisis completo ---------- */
  if ($("gf-k")) {
    const act = () => {
      let k = Number($("gf-k").value), a = Number($("gf-a").value), c = Number($("gf-c").value);
      $("gf-kv").textContent = ar(k); $("gf-av").textContent = ar(a); $("gf-cv").textContent = ar(c);
      if (k === 0 || a === 1) {
        $("gf-form").innerHTML = k === 0 ? "Con k = 0 no es exponencial: f(x) = c es constante." : "Con a = 1 no es exponencial: 1" + sup("x") + " = 1 para todo x.";
        $("gf-tab").innerHTML = ""; const E = ejes($("gf-cvs"), -5, 5, -8, 8, 1, 2); curva(E, () => k + c, "#999"); return;
      }
      const kH = k === 1 ? "" : k === -1 ? MENOS : ar(k) + " · ", cH = c === 0 ? "" : (c > 0 ? " + " : " " + MENOS + " ") + ar(Math.abs(c));
      $("gf-form").innerHTML = `f(x) = ${kH}${baseH(a)}${sup("x")}${cH}`;
      const f = x => k * a ** x + c, E = ejes($("gf-cvs"), -5, 5, -8, 8, 1, 2);
      horizontal(E, c); curva(E, f, NAR); punto(E, 0, k + c);
      const r = -c / k, crece = (k > 0) === (a > 1);
      let raiz, cmas, cmen;
      if (r > 0) {
        const x0 = Math.log(r) / Math.log(a), ent = Math.abs(x0 - Math.round(x0)) < 1e-9;
        raiz = `${baseH(a)}${sup("x")} = ${ar(r, 4)} ⇒ x ${ent ? "= " + ar(Math.round(x0)) : "≈ " + ar(x0, 2)}`;
        const xs = ent ? ar(Math.round(x0)) : ar(x0, 2);
        cmas = crece ? `(${xs}; +∞)` : `(−∞; ${xs})`; cmen = crece ? `(−∞; ${xs})` : `(${xs}; +∞)`;
        punto(E, x0, 0, TEAL);
      } else {
        raiz = `no tiene: ${baseH(a)}${sup("x")} = ${ar(r, 4)} y una potencia de base positiva no puede dar ${r === 0 ? "0" : "un número negativo"}`;
        cmas = k > 0 ? "ℝ" : "∅"; cmen = k > 0 ? "∅" : "ℝ";
        if (k > 0 && c === 0) { cmas = "ℝ"; cmen = "∅"; }
      }
      const fil = [["Dom f", "ℝ"], ["Im f", k > 0 ? `(${ar(c)}; +∞)` : `(−∞; ${ar(c)})`], ["Ordenada al origen", `f(0) = k + c = ${ar(k + c)}`],
        ["Raíz (C⁰)", raiz], ["C⁺", cmas], ["C⁻", cmen], ["Asíntota", `A.H. en y = ${ar(c)}`], ["Crecimiento", crece ? "creciente" : "decreciente"]];
      $("gf-tab").innerHTML = fil.map(([p, v]) => `<tr><th>${p}</th><td>${v}</td></tr>`).join("");
    };
    ["gf-k", "gf-a", "gf-c"].forEach(i => $(i).oninput = act); act();
  }

  /* ---------- Desafío: ¿cuál es la fórmula? ---------- */
  if ($("ff-dat")) {
    let K, A, C;
    const nuevo = () => {
      K = [-3, -2, -1, 1, 2, 3][al(0, 5)]; A = [0.5, 2, 3, 4][al(0, 3)]; C = al(-4, 4);
      const f1 = K * A + C;
      $("ff-dat").innerHTML = `A.H. en y = ${ar(C)} · pasa por (0; ${ar(K + C)}) y (1; ${ar(f1)})`;
      ["ff-k", "ff-a", "ff-c"].forEach(i => $(i).value = ""); $("ff-res").textContent = "";
    };
    $("ff-ok").onclick = () => {
      const k = leerNum("ff-k"), a = leerNum("ff-a"), c = leerNum("ff-c");
      if ([k, a, c].some(v => !Number.isFinite(v))) { $("ff-res").textContent = "Completá los tres valores con números."; return; }
      const bien = Math.abs(k - K) < 1e-9 && Math.abs(a - A) < 1e-9 && Math.abs(c - C) < 1e-9;
      if (bien) { $("ff-res").innerHTML = "✅ " + FRASES[al(0, FRASES.length - 1)]; festejar(); }
      else $("ff-res").innerHTML = "❌ Revisá: c es la asíntota; k + c = f(0); con f(1) = k · a + c despejás a." + (Math.abs(c - C) < 1e-9 ? " (c está bien)" : "") + (Math.abs(k - K) < 1e-9 ? " (k está bien)" : "");
    };
    $("ff-otro").onclick = nuevo; nuevo();
  }

  /* ---------- Plazo fijo: simple o compuesto ---------- */
  if ($("pf-ok")) {
    const calc = () => {
      const C0 = leerNum("pf-c"), i = leerNum("pf-i") / 100, T = leerNum("pf-t");
      if (!(C0 > 0) || !(i > 0 && i < 1) || !(Number.isInteger(T) && T >= 1 && T <= 120)) { $("pf-res").textContent = "Revisá los datos: capital positivo, tasa entre 0 y 100 y entre 1 y 120 meses."; return; }
      const Cc = t => C0 * (1 + i) ** t, S = t => C0 + C0 * i * t;
      const dup = Math.log(2) / Math.log(1 + i);
      $("pf-res").innerHTML = `Compuesto: ${pesos(Cc(T))} · Simple: ${pesos(S(T))} · Diferencia: ${pesos(Cc(T) - S(T))}<br><small>C(t) = ${ar(C0)} · ${ar(1 + i, 4)}${sup("t")} · Se duplica a los ${ar(dup, 2)} meses (durante el mes ${Math.ceil(dup)}).</small>`;
      const ymax = Cc(T) * 1.08, paso = 10 ** Math.floor(Math.log10(ymax / 4));
      const E = ejes($("pf-cv"), 0, T, 0, ymax, Math.max(1, Math.ceil(T / 12)), Math.ceil(ymax / 5 / paso) * paso, v => ar(v), v => ar(v / 1000) + " mil");
      curva(E, S, TEAL); curva(E, Cc, NAR);
    };
    $("pf-ok").onclick = calc; calc();
  }

  /* ---------- ¿Qué oferta conviene? ---------- */
  if ($("of-ok")) {
    const comp = () => {
      const C0 = leerNum("of-c"), m = leerNum("of-m"), ia = leerNum("of-a") / 100, ib = leerNum("of-b") / 100;
      if (!(C0 > 0) || !(Number.isInteger(m) && m >= 1 && m <= 120) || !(ia > 0) || !(ib > 0)) { $("of-res").innerHTML = "<p>Revisá los datos.</p>"; return; }
      const A = C0 * (1 + ia) ** m, B = C0 * (1 + ib * m / 12);
      const gana = A > B ? "A" : A < B ? "B" : "";
      $("of-res").innerHTML = `<div class="clave teal"><strong>Banco A</strong> (compuesto): ${ar(C0)} · ${ar(1 + ia, 4)}${sup(m)} = ${pesos(A)}<br><strong>Banco B</strong> (simple): ${ar(C0)} · (1 + ${ar(ib, 4)} · ${frH(m, 12)}) = ${pesos(B)}<br>` +
        (gana ? `👉 Conviene el <b>Banco ${gana}</b>, por ${pesos(Math.abs(A - B))}.` : "Dan lo mismo.") + "</div>";
    };
    $("of-ok").onclick = comp; comp();
  }

  /* ---------- Datador de radiocarbono ---------- */
  if ($("dr-p")) {
    const VM = 5730;
    const act = () => {
      const p = Number($("dr-p").value), n = Math.log(p / 100) / Math.log(0.5), t = n * VM;
      $("dr-pv").textContent = ar(p, 1);
      $("dr-res").innerHTML = `Edad estimada: ${ar(Math.round(t), 0)} años`;
      $("dr-exp").innerHTML = `100 · (${frH(1, 2)})${sup("n")} = ${ar(p, 1)} ⇒ n = ${frH("log " + ar(p / 100, 3), "log 0,5")} ≈ ${ar(n, 2)} vidas medias; t = ${ar(n, 2)} · 5.730 ≈ ${ar(Math.round(t), 0)} años.`;
      const E = ejes($("dr-cv"), 0, 40000, 0, 100, 5730, 25, v => ar(v, 0), v => ar(v));
      curva(E, x => 100 * 0.5 ** (x / VM), NAR);
      if (t <= 40000) { const { c, X, Y } = E; c.save(); c.setLineDash([5, 4]); c.strokeStyle = TEAL; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(0), Y(p)); c.lineTo(X(t), Y(p)); c.lineTo(X(t), Y(0)); c.stroke(); c.restore(); punto(E, t, p); }
    };
    $("dr-p").oninput = act; act();
  }

  /* ---------- Laboratorio del termo: ajuste T(t) = k · a^t + c ---------- */
  if ($("lt-datos")) {
    const N = 11, EJ = [[0, 82], [2, 72], [4, 64], [6, 57], [8, 51.5], [10, 47], [12, 43], [14, 40], [16, 37.5], [18, 35], [20, 33]];
    const tb = $("lt-datos").querySelector("tbody"), filas = Math.ceil(N / 2);
    let h = "";
    for (let r = 0; r < filas; r++) {
      h += "<tr>";
      for (const j of [r, r + filas]) h += j < N ? `<td><input type="text" id="lt-t${j}" inputmode="decimal" aria-label="Tiempo ${j + 1}"></td><td><input type="text" id="lt-T${j}" inputmode="decimal" aria-label="Temperatura ${j + 1}"></td>` : "<td></td><td></td>";
      h += "</tr>";
    }
    tb.innerHTML = h;
    const cargar = d => { for (let j = 0; j < N; j++) { $("lt-t" + j).value = d[j] ? ar(d[j][0]) : ""; $("lt-T" + j).value = d[j] ? ar(d[j][1], 1) : ""; } };
    const ajustar = () => {
      const c = leerNum("lt-amb"), pts = [];
      for (let j = 0; j < N; j++) { const t = leerNum("lt-t" + j), T = leerNum("lt-T" + j); if (Number.isFinite(t) && Number.isFinite(T)) pts.push([t, T]); }
      if (!Number.isFinite(c)) { $("lt-res").textContent = "Escribí la temperatura ambiente."; return; }
      if (pts.length < 3) { $("lt-res").textContent = "Cargá al menos 3 mediciones."; return; }
      if (pts.some(p => p[1] <= c)) { $("lt-res").textContent = "Todas las temperaturas tienen que ser mayores que la ambiente."; return; }
      /* recta de regresión de ln(T − c) en función de t: ln(T − c) = ln k + t · ln a */
      const xs = pts.map(p => p[0]), ys = pts.map(p => Math.log(p[1] - c)), n = pts.length;
      const mx = xs.reduce((s, v) => s + v, 0) / n, my = ys.reduce((s, v) => s + v, 0) / n;
      const sxx = xs.reduce((s, v) => s + (v - mx) ** 2, 0); if (!sxx) { $("lt-res").textContent = "Los tiempos tienen que ser distintos."; return; }
      const b = xs.reduce((s, v, i) => s + (v - mx) * (ys[i] - my), 0) / sxx, k = Math.exp(my - b * mx), a = Math.exp(b);
      const T = t => k * a ** t + c;
      $("lt-res").innerHTML = `Modelo: T(t) = ${ar(k, 1)} · ${ar(a, 3)}${sup("t")} + ${ar(c, 1)}`;
      $("lt-exp").innerHTML = `k ≈ ${ar(k, 1)} °C es la diferencia inicial con el ambiente; a ≈ ${ar(a, 3)}: cada minuto la diferencia se multiplica por ${ar(a, 3)} (baja un ${ar((1 - a) * 100, 1)} %); A.H. en y = ${ar(c, 1)}: la temperatura ambiente. Predicción a los 30 minutos: ${ar(T(30), 1)} °C.`;
      const tmax = Math.max(30, ...xs), E = ejes($("lt-cv"), 0, tmax, 0, 100, 5, 10);
      horizontal(E, c); curva(E, T, NAR); pts.forEach(p => punto(E, p[0], p[1]));
      if (a < 1) festejar("¡Modelo listo! 🧪");
    };
    $("lt-ok").onclick = ajustar; $("lt-ej").onclick = () => { cargar(EJ); $("lt-amb").value = "20"; ajustar(); };
    $("lt-borrar").onclick = () => { cargar([]); $("lt-res").textContent = ""; $("lt-exp").textContent = ""; lienzo($("lt-cv")); };
    cargar(EJ); ajustar();
  }

  /* ---------- Lista de cotejo del estudiante ---------- */
  const lcT = document.querySelector("#lc-tabla tbody");
  if (lcT) {
    const CRIT = [
      ["Distingo un crecimiento lineal de uno exponencial mirando diferencias y cocientes.", "index.html", "Juego ¿suma o multiplica?"],
      ["Explico por qué a" + sup("x") + " tiene Dom f = ℝ, Im f = (0; +∞) y pasa por (0; 1).", "pagina1.html", "Saberes dinámicos"],
      ["Reconozco si una exponencial crece o decrece según a y el signo de k.", "pagina1.html", "Graficador de k · a" + sup("x") + " + c"],
      ["Anticipo la A.H. y la ordenada al origen de k · a" + sup("x") + " + c sin graficar.", "pagina1.html", "Tabla de corrimientos"],
      ["Encuentro la fórmula de una exponencial a partir de su gráfica.", "pagina1.html", "Desafío: ¿cuál es la fórmula?"],
      ["Calculo la raíz y escribo C⁺ y C⁻, usando logaritmos si hace falta.", "pagina1.html", "Análisis completo"],
      ["Resuelvo problemas de interés compuesto y lo distingo del simple.", "pagina2.html", "Plazo fijo: simple o compuesto"],
      ["Comparo ofertas y fundamento mi decisión con cálculos.", "pagina2.html", "¿Qué oferta conviene?"],
      ["Uso la vida media para fechar una muestra con el carbono 14.", "pagina3.html", "Datador de radiocarbono"],
      ["Interpreto k, a y c en un modelo de enfriamiento obtenido con datos.", "pagina3.html", "Laboratorio del termo"],
    ];
    const NIV = ["Lo logré", "Casi", "Todavía no"], CLAVE = "lc-al-doble-a-la-mitad";
    let guardado = {};
    try { guardado = JSON.parse(localStorage.getItem(CLAVE) || "{}"); } catch (e) { guardado = {}; }
    lcT.innerHTML = CRIT.map((c, i) => `<tr><td style="text-align:left">${i + 1}. ${c[0]}</td>` + NIV.map((n, j) => `<td><label style="display:inline-flex;gap:4px;align-items:center;justify-content:center;cursor:pointer"><input type="radio" name="lc${i}" value="${j}" ${guardado[i] == j ? "checked" : ""} aria-label="${n}"><span class="no-print" style="font-size:.85rem">${["🟢", "🟡", "🔴"][j]}</span></label></td>`).join("") + "</tr>").join("");
    lcT.addEventListener("change", e => { const m = e.target.name.match(/lc(\d+)/); if (!m) return; guardado[m[1]] = e.target.value; try { localStorage.setItem(CLAVE, JSON.stringify(guardado)); } catch (er) { } });
    $("lc-ver").onclick = () => {
      const cont = [0, 0, 0], repasar = [];
      CRIT.forEach((c, i) => { const v = guardado[i]; if (v !== undefined) cont[v]++; if (v == 1 || v == 2) repasar.push(c); });
      const faltan = CRIT.length - cont[0] - cont[1] - cont[2];
      let h = `<div class="clave teal"><strong>Mi resumen</strong><br>🟢 Lo logré: ${cont[0]} · 🟡 Casi: ${cont[1]} · 🔴 Todavía no: ${cont[2]}${faltan ? ` · Sin marcar: ${faltan}` : ""}</div>`;
      if (repasar.length) {
        const pags = [...new Map(repasar.map(c => [c[2], c[1]])).entries()];
        h += `<p>Te sugerimos repasar: ${pags.map(([n, u]) => `<a href="${u}">${n}</a>`).join(" · ")}. Después volvé a marcar.</p>`;
      } else if (!faltan) { h += "<p>¡Excelente! Marcaste todos los criterios como logrados. Probá la autoevaluación para confirmarlo.</p>"; festejar("¡A la evaluación! 💪"); }
      $("lc-res").innerHTML = h;
    };
    $("lc-borrar").onclick = () => { guardado = {}; try { localStorage.removeItem(CLAVE); } catch (e) { } lcT.querySelectorAll("input").forEach(i => i.checked = false); $("lc-res").innerHTML = ""; };
  }
}
