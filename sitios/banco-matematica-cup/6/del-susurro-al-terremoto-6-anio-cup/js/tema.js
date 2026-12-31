/* Del susurro al terremoto · simuladores del tema (función logarítmica) · CUP 6° año */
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

function sub(t) { return `<sub>${t}</sub>`; }
const BASES = [0.5, 1.5, 2, 3, 5, 10];
function baseTxt(b) { return Math.abs(b - Math.E) < 1e-9 ? "e" : ar(b); }
function logH(b) { return Math.abs(b - Math.E) < 1e-9 ? "ln" : b === 10 ? "log" : "log" + sub(ar(b)); }
const LG = (b, x) => Math.log(x) / Math.log(b);
function vertical(E, x, color = TEAL) { const { c, X, Y, y0, y1 } = E; c.save(); c.setLineDash([7, 5]); c.strokeStyle = color; c.lineWidth = 2; c.beginPath(); c.moveTo(X(x), Y(y0)); c.lineTo(X(x), Y(y1)); c.stroke(); c.restore(); }
/* intervalo con números en formato argentino */
const iv = (a, b) => `(${a}; ${b})`;

function iniciarTema() {
  /* ---------- Inicio: votación del sismo ---------- */
  document.querySelectorAll("[data-voto]").forEach(b => b.onclick = () => {
    const r = ["Es la idea más frecuente… pero la escala de Richter no funciona así.", "¡Buena intuición! Cada punto de la escala multiplica por 10 la amplitud. En la clase 6 hacemos la cuenta exacta.", "Pensalo de nuevo: en esta escala cada punto multiplica, no suma."];
    $("voto-res").innerHTML = "📝 " + r[b.dataset.voto] + " Anotá tu respuesta en la carpeta: la vamos a revisar.";
  });

  /* ---------- Espejo y = x ---------- */
  if ($("es-b")) {
    let anim = 0, t = 1;
    const dib = () => {
      const b = BASES[Number($("es-b").value)]; $("es-bv").textContent = ar(b);
      const E = ejes($("es-cv"), -4, 8, -4, 8, 1, 1);
      const { c, X, Y } = E; c.save(); c.setLineDash([4, 4]); c.strokeStyle = "#999"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X(-4), Y(-4)); c.lineTo(X(8), Y(8)); c.stroke(); c.restore();
      curva(E, x => b ** x, NAR);
      if ($("es-inv").checked) curva(E, x => x > 0 ? LG(b, x) : NaN, TEAL);
      const xs = [-2, -1, 0, 1, 2].filter(x => b ** x <= 8 && b ** x >= -4);
      xs.forEach(x => { const p = [x, b ** x], q = [b ** x, x]; punto(E, p[0], p[1], NAR); punto(E, p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, TEAL); });
      c.fillStyle = "#666"; c.font = "13px Nunito, sans-serif"; c.fillText("y = x", X(6.3), Y(6.9));
      $("es-res").innerHTML = `f(x) = ${ar(b)}${sup("x")} · g(x) = ${logH(b)} x<br>` + xs.map(x => `(${ar(x)}; ${ar(b ** x, 3)}) → (${ar(b ** x, 3)}; ${ar(x)})`).join(" · ");
    };
    $("es-ref").onclick = () => { cancelAnimationFrame(anim); t = 0; const paso = () => { t = Math.min(1, t + 0.025); dib(); if (t < 1) anim = requestAnimationFrame(paso); }; paso(); };
    $("es-b").oninput = dib; $("es-inv").onchange = dib; dib();
  }

  /* ---------- Juego: ¿cuál es el exponente? ---------- */
  if ($("dv-preg")) {
    let resp = 0, racha = 0;
    const nuevo = () => {
      const b = [2, 3, 5, 10][al(0, 3)], e = al(-2, b === 2 ? 6 : b === 10 ? 4 : 3);
      resp = e; const x = b ** e;
      const xH = e >= 0 ? ar(x) : frH(1, ar(b ** (-e)));
      $("dv-preg").innerHTML = `${logH(b)} ${xH} = ?`; $("dv-in").value = ""; $("dv-res").textContent = "";
    };
    $("dv-ok").onclick = () => {
      const v = leerNum("dv-in");
      if (!Number.isFinite(v)) { $("dv-res").textContent = "Escribí un número entero (podés usar el signo menos)."; return; }
      if (v === resp) { racha++; $("dv-res").innerHTML = `✅ ${FRASES[al(0, FRASES.length - 1)]} Racha: ${racha}`; if (racha === 5) festejar("¡5 seguidas! 🏆"); setTimeout(nuevo, 900); }
      else { racha = 0; $("dv-res").innerHTML = `❌ No es ${ar(v)}. Preguntate: ¿a qué exponente hay que elevar la base para obtener ese número?`; }
    };
    $("dv-in").onkeydown = e => { if (e.key === "Enter") $("dv-ok").click(); };
    $("dv-otra").onclick = nuevo; nuevo();
  }

  /* ---------- Graficador log_b(x − a) + c con análisis completo ---------- */
  if ($("gl-b")) {
    const act = () => {
      const b = Number($("gl-b").value), a = Number($("gl-a").value), c = Number($("gl-c").value);
      $("gl-av").textContent = ar(a); $("gl-cv").textContent = ar(c);
      const arg = a === 0 ? "x" : `(x ${a > 0 ? "−" : "+"} ${ar(Math.abs(a))})`, cH = c === 0 ? "" : ` ${c > 0 ? "+" : "−"} ${ar(Math.abs(c))}`;
      $("gl-form").innerHTML = `f(x) = ${logH(b)}${a === 0 ? " " : ""}${arg}${cH}`;
      const f = x => x > a ? LG(b, x - a) + c : NaN, E = ejes($("gl-cvs"), -7, 9, -6, 6, 1, 1);
      vertical(E, a); curva(E, f, NAR);
      const r = a + b ** (-c), crece = b > 1;
      punto(E, r, 0, TEAL); punto(E, a + 1, c, NAVY); if (a + b <= 9) punto(E, a + b, c + 1, NAVY);
      const exacto = Math.abs(r * 1000 - Math.round(r * 1000)) < 1e-6, rTxt = ar(r, 3);
      const cer = `${logH(b)}${a === 0 ? " " : ""}${arg} = ${ar(-c)} ⇒ ${a === 0 ? "x" : "x " + (a > 0 ? "−" : "+") + " " + ar(Math.abs(a))} = ${baseTxt(b)}${sup(ar(-c))} ⇒ x ${exacto ? "=" : "≈"} ${rTxt}`;
      const f0 = a < 0 ? `f(0) = ${logH(b)} ${ar(-a)}${cH} ${Number.isInteger(f(0)) ? "= " + ar(f(0)) : "≈ " + ar(f(0), 3)}` : "no tiene: 0 no pertenece a D" + sub("f");
      const fil = [["D" + sub("f"), iv(ar(a), "+∞")], ["I" + sub("f"), "ℝ"], ["A.V.", `x = ${ar(a)}`], ["C" + sup("0") + " (raíz)", cer],
        ["Ordenada al origen", f0], ["C" + sup("+"), crece ? iv(rTxt, "+∞") : iv(ar(a), rTxt)], ["C" + sup("−"), crece ? iv(ar(a), rTxt) : iv(rTxt, "+∞")],
        ["Crecimiento", crece ? "creciente" : "decreciente"], ["Puntos útiles", `(${ar(a + 1)}; ${ar(c)}) y (${ar(a + b, 3)}; ${ar(c + 1)})`]];
      $("gl-tab").innerHTML = "<tbody>" + fil.map(([p, v]) => `<tr><th>${p}</th><td>${v}</td></tr>`).join("") + "</tbody>";
    };
    ["gl-b", "gl-a", "gl-c"].forEach(i => $(i).oninput = act); act();
  }

  /* ---------- Juego: ¿cuál es la fórmula? ---------- */
  if ($("cf-cv")) {
    let A, B, Cc;
    const nuevo = () => {
      A = al(-4, 3); B = [2, 3][al(0, 1)]; Cc = al(-3, 2);
      const E = ejes($("cf-cv"), -6, 10, -5, 5, 1, 1);
      vertical(E, A); curva(E, x => x > A ? LG(B, x - A) + Cc : NaN, NAR);
      const p1 = [A + 1, Cc], p2 = [A + B, Cc + 1];
      [p1, p2].forEach(p => { punto(E, p[0], p[1], NAVY); E.c.fillStyle = NAVY; E.c.font = "bold 13px Nunito, sans-serif"; E.c.textAlign = "left"; E.c.fillText(`(${ar(p[0])}; ${ar(p[1])})`, E.X(p[0]) + 8, E.Y(p[1]) + 18); });
      $("cf-dat").innerHTML = `A.V. en x = ${ar(A)} · puntos (${ar(p1[0])}; ${ar(p1[1])}) y (${ar(p2[0])}; ${ar(p2[1])})`;
      ["cf-a", "cf-b", "cf-c"].forEach(i => $(i).value = ""); $("cf-res").textContent = "";
    };
    $("cf-ok").onclick = () => {
      const a = leerNum("cf-a"), b = leerNum("cf-b"), c = leerNum("cf-c");
      if ([a, b, c].some(v => !Number.isFinite(v))) { $("cf-res").textContent = "Completá los tres valores con números."; return; }
      if (!(b > 0 && b !== 1)) { $("cf-res").textContent = "La base tiene que ser positiva y distinta de 1."; return; }
      const ok = [a === A, b === B, c === Cc];
      if (ok.every(Boolean)) { $("cf-res").innerHTML = `✅ ¡Exacto! f(x) = ${logH(B)}(x ${A > 0 ? "−" : "+"} ${ar(Math.abs(A))})${Cc ? (Cc > 0 ? " + " : " − ") + ar(Math.abs(Cc)) : ""}` + (A === 0 ? " (con a = 0, el argumento es x)" : ""); festejar(); }
      else $("cf-res").innerHTML = "❌ Revisá: " + ["a sale de la A.V.", "b: usá el segundo punto y la definición", "c: en el primer punto el argumento vale 1"].filter((_, i) => !ok[i]).join("; ") + ".";
    };
    $("cf-otro").onclick = nuevo; nuevo();
  }

  /* ---------- Inversa paso a paso ---------- */
  if ($("iv-ok")) {
    const pasos = () => {
      const b = Number($("iv-b").value), c = Number($("iv-c").value.replace("−", "-"));
      const cH = (c > 0 ? " + " : " − ") + ar(Math.abs(c)), mH = (c > 0 ? " − " : " + ") + ar(Math.abs(c));
      const lg = b === 10 ? "log" : "log" + sub(b);
      $("iv-res").innerHTML = `<div class="clave teal">` +
        `<p class="paso">1. Escribimos y = ${b}${sup("x")}${cH}.</p>` +
        `<p class="paso">2. Intercambiamos x e y: x = ${b}${sup("y")}${cH}.</p>` +
        `<p class="paso">3. Despejamos la potencia: ${b}${sup("y")} = x${mH}.</p>` +
        `<p class="paso">4. Por definición de logaritmo: y = ${lg}(x${mH}).</p>` +
        `<p class="paso"><b>f${sup("−1")}(x) = ${lg}(x${mH})</b> · Dom f = ℝ; Im f = (${ar(c)}; +∞) = Dom f${sup("−1")}. La A.H. en y = ${ar(c)} de f se convierte en la A.V. en x = ${ar(c)} de f${sup("−1")}.</p></div>`;
    };
    $("iv-ok").onclick = pasos; pasos();
  }

  /* ---------- Detective de errores ---------- */
  if ($("de-ok")) {
    $("de-ok").onclick = () => {
      const s = document.querySelector('input[name="de"]:checked');
      if (!s) { $("de-res").textContent = "Elegí una línea."; return; }
      $("de-res").innerHTML = s.value === "1" ? "✅ ¡Bien visto! Por definición, x − 1 = 2" + sup("3") + " = 8 (no 2 · 3), entonces x = 9. Además, la línea 4 también falla: f(0) no existe, porque 0 no pertenece a D" + sub("f") + "."
        : s.value === "3" ? "🟡 Esa línea también tiene un error (f(0) no existe porque 0 no está en el dominio), pero hay uno antes. Mirá cómo se aplicó la definición."
        : "❌ Esa línea es correcta. Revisá cómo se pasó del logaritmo a la potencia.";
      if (s.value === "1") festejar("¡Detective! 🕵️");
    };
  }

  /* ---------- Comparador de Richter ---------- */
  if ($("rc-m1")) {
    const act = () => {
      const m1 = Number($("rc-m1").value), m2 = Number($("rc-m2").value), d = Math.round((m1 - m2) * 10) / 10;
      $("rc-m1v").textContent = ar(m1, 1); $("rc-m2v").textContent = ar(m2, 1);
      const amp = 10 ** Math.abs(d), en = 10 ** (1.5 * Math.abs(d));
      const big = v => v >= 1e6 ? ar(v / 1e6, v >= 1e7 ? 0 : 1) + (v < 2e6 ? " millón de" : " millones de") : ar(v, v < 10 ? 2 : 0);
      if (d === 0) { $("rc-res").innerHTML = "Tienen la misma magnitud: la misma amplitud."; $("rc-exp").textContent = ""; return; }
      const may = d > 0 ? "1" : "2";
      $("rc-res").innerHTML = `La amplitud del sismo ${may} es ${big(amp)} veces mayor.`;
      $("rc-exp").innerHTML = `Diferencia de magnitudes: ${ar(Math.abs(d), 1)} ⇒ 10${sup(ar(Math.abs(d), 1))} ≈ ${big(amp)}. La energía liberada crece todavía más: aproximadamente 10${sup("1,5 · " + ar(Math.abs(d), 1))} ≈ ${big(en)} veces.` + (Math.abs(d) === 4 ? " 🌎 ¡Esta es la pregunta de la clase 1: no es el doble!" : "");
    };
    ["rc-m1", "rc-m2"].forEach(i => $(i).oninput = act); act();
  }

  /* ---------- pH ---------- */
  if ($("ph-v")) {
    const act = () => {
      const p = Number($("ph-v").value); $("ph-vv").textContent = ar(p, 1);
      const tipo = p < 7 ? "ácida" : p > 7 ? "básica" : "neutra", veces = 10 ** Math.abs(7 - p);
      $("ph-res").innerHTML = `[H${sup("+")}] = 10${sup("−" + ar(p, 1))} moles por litro · solución ${tipo}` + (p !== 7 ? `<br>Comparada con el agua pura (pH 7), tiene ${ar(veces, veces < 10 ? 2 : 0)} veces ${p < 7 ? "más" : "menos"} iones H${sup("+")}.` : "");
      const cv = $("ph-cv"), c = lienzo(cv), W = cv.width, m = 20;
      for (let k = 0; k < 14; k++) { c.fillStyle = `hsl(${k * 20},75%,55%)`; c.fillRect(m + k * (W - 2 * m) / 14, 20, (W - 2 * m) / 14 + 1, 30); }
      c.fillStyle = "#333"; c.font = "12px Nunito, sans-serif"; c.textAlign = "center";
      for (let k = 0; k <= 14; k++) c.fillText(k, m + k * (W - 2 * m) / 14, 68);
      const x = m + p * (W - 2 * m) / 14; c.fillStyle = NAVY; c.beginPath(); c.moveTo(x, 18); c.lineTo(x - 8, 4); c.lineTo(x + 8, 4); c.fill(); c.fillRect(x - 2, 18, 4, 34);
    };
    $("ph-v").oninput = act; act();
  }

  /* ---------- Mezclador de decibeles ---------- */
  if ($("md-L")) {
    const act = () => {
      const L = Number($("md-L").value), n = Number($("md-n").value), T = L + 10 * Math.log10(n);
      $("md-Lv").textContent = L; $("md-nv").textContent = n;
      $("md-res").innerHTML = `Nivel total ≈ ${ar(T, 1)} dB` + (n > 1 ? ` (no ${ar(L * n)} dB)` : "");
      $("md-exp").innerHTML = `Con ${n} fuente${n > 1 ? "s" : ""} iguales la intensidad se multiplica por ${n}: L = ${L} + 10 · log ${n} ≈ ${ar(T, 1)} dB.` + (n === 10 ? " Con 10 fuentes se suman exactamente 10 dB." : n === 2 ? " Dos fuentes iguales suman unos 3 dB." : "") + (T >= 85 ? " ⚠️ Por encima de 85 dB conviene proteger los oídos." : "");
    };
    ["md-L", "md-n"].forEach(i => $(i).oninput = act); act();
  }

  /* ---------- Mapa sonoro del colegio ---------- */
  if ($("ms-tabla")) {
    const N = 6, EJ = [["Biblioteca", 40], ["Aula en silencio", 45], ["Aula en clase", 60], ["Pasillo en el recreo", 70], ["Patio con viento", 80], ["Gimnasio", 90]];
    let logEsc = true;
    $("ms-tabla").querySelector("tbody").innerHTML = Array.from({ length: N }, (_, j) => `<tr><td><input type="text" id="ms-l${j}" aria-label="Lugar ${j + 1}"></td><td><input type="text" id="ms-d${j}" inputmode="decimal" aria-label="Nivel en dB del lugar ${j + 1}"></td></tr>`).join("");
    const cargar = d => { for (let j = 0; j < N; j++) { $("ms-l" + j).value = d[j] ? d[j][0] : ""; $("ms-d" + j).value = d[j] ? d[j][1] : ""; } };
    const armar = () => {
      const pts = [];
      for (let j = 0; j < N; j++) { const l = $("ms-l" + j).value.trim(), d = leerNum("ms-d" + j); if (l && Number.isFinite(d)) { if (d < 0 || d > 140) { $("ms-msg").textContent = "Revisá los valores: entre 0 y 140 dB."; return; } pts.push([l.slice(0, 22), d]); } }
      if (pts.length < 2) { $("ms-msg").textContent = "Cargá al menos dos lugares con su nivel en dB."; return; }
      $("ms-msg").textContent = "";
      const min = Math.min(...pts.map(p => p[1])), base = pts.find(p => p[1] === min)[0];
      const cv = $("ms-cv"), c = lienzo(cv), W = cv.width, H = cv.height, m = 30, w = (W - 2 * m) / pts.length;
      const Imax = Math.max(...pts.map(p => 10 ** ((p[1] - 120) / 10)));
      c.font = "12px Nunito, sans-serif"; c.textAlign = "center";
      pts.forEach((p, i) => {
        const I = 10 ** ((p[1] - 120) / 10), h = logEsc ? p[1] / 120 * (H - 90) : I / Imax * (H - 90), x = m + i * w;
        c.fillStyle = p[1] >= 85 ? "#D9534F" : i % 2 ? TEAL : NAR; c.fillRect(x + 8, H - 50 - h, w - 16, Math.max(h, 1));
        c.fillStyle = "#333"; c.fillText(logEsc ? p[1] + " dB" : ar(I / 10 ** ((min - 120) / 10), 0) + " ×", x + w / 2, H - 56 - h);
        c.fillText(p[0].length > 14 ? p[0].slice(0, 13) + "…" : p[0], x + w / 2, H - 30);
      });
      c.fillText(logEsc ? "Escala logarítmica (decibeles): se ven todos los lugares" : "Escala lineal (intensidad): los lugares silenciosos casi desaparecen", W / 2, 16);
      $("ms-res").innerHTML = "<thead><tr><th>Lugar</th><th>dB</th><th>Intensidad I (W/m²)</th><th>Veces la de " + base + "</th></tr></thead><tbody>" +
        pts.map(p => { const e = (p[1] - 120) / 10; return `<tr><td>${p[0]}</td><td>${ar(p[1], 1)}</td><td>10${sup(ar(e, 1).replace("-", "−"))}</td><td>${ar(10 ** ((p[1] - min) / 10), (p[1] - min) < 10 ? 1 : 0)}</td></tr>`; }).join("") + "</tbody>";
      if (pts.length >= 4) festejar("¡Mapa listo! 🗺️");
    };
    $("ms-ok").onclick = armar; $("ms-ej").onclick = () => { cargar(EJ); armar(); };
    $("ms-esc").onclick = () => { logEsc = !logEsc; $("ms-esc").textContent = logEsc ? "Ver en escala lineal" : "Ver en escala logarítmica"; armar(); };
    cargar(EJ); armar();
  }

  /* ---------- Lista de cotejo del estudiante ---------- */
  const lcT = document.querySelector("#lc-tabla tbody");
  if (lcT) {
    const CRIT = [
      ["Obtengo la tabla de log" + sub("b") + " x intercambiando los pares de b" + sup("x") + ".", "index.html", "Dar vuelta la tabla"],
      ["Calculo logaritmos sencillos sin calculadora con la definición.", "index.html", "Juego: ¿cuál es el exponente?"],
      ["Explico por qué el dominio de log" + sub("b") + " x es (0; +∞) usando la exponencial.", "pagina1.html", "Saberes dinámicos"],
      ["Reconozco si una función logarítmica crece o decrece según la base.", "pagina1.html", "Saberes dinámicos"],
      ["Anticipo la A.V. y el dominio de log" + sub("b") + "(x − a) + c sin graficar.", "pagina1.html", "Tabla de corrimientos"],
      ["Hago el análisis completo: raíz, ordenada al origen, C" + sup("+") + " y C" + sup("−") + ".", "pagina1.html", "Graficador con análisis completo"],
      ["Encuentro la fórmula de una función logarítmica a partir de su gráfica.", "pagina2.html", "Juego: ¿cuál es la fórmula?"],
      ["Calculo la inversa de una exponencial y = b" + sup("x") + " + c.", "pagina2.html", "La inversa paso a paso"],
      ["Comparo sismos y soluciones con las escalas de Richter y de pH.", "pagina3.html", "Comparador de sismos y pH"],
      ["Interpreto los decibeles y explico por qué se usa una escala logarítmica.", "pagina3.html", "Mezclador y mapa sonoro"],
    ];
    const NIV = ["Lo logré", "Casi", "Todavía no"], CLAVE = "lc-del-susurro-al-terremoto";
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
