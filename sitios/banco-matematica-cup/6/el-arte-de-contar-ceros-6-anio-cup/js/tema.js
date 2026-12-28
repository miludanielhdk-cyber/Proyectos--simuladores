/* El arte de contar ceros · simuladores del tema (logaritmos: definición y propiedades) · CUP 6° año */
const $ = id => document.getElementById(id);
const MENOS = "−";
function frH(n, d) { return `<span class="fr"><span>${n}</span><span>${d}</span></span>`; }
function sub(t) { return `<sub>${t}</sub>`; }
function sup(t) { return `<sup>${t}</sup>`; }
function num(v, dec = 4) {  // número con coma decimal y signo menos tipográfico
  if (!Number.isFinite(v)) return "?";
  const s = Math.abs(v).toLocaleString("es-AR", { maximumFractionDigits: dec });
  return (v < 0 && s !== "0" ? MENOS : "") + s;
}
function d4(v) { const r = Math.abs(v).toFixed(4).replace(".", ","); return (v < 0 && Number(r.replace(",", ".")) !== 0 ? MENOS : "") + r; }
/* lee un número positivo o negativo: admite coma decimal y fracción escrita "1:8" */
function leerNum(id) {
  let t = String($(id).value).trim().replace(/\s/g, "").replace(MENOS, "-").replace(",", ".");
  if (/^-?\d+(\.\d+)?:\d+(\.\d+)?$/.test(t)) { const [a, b] = t.split(":").map(Number); return b ? a / b : NaN; }
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
}
function lg(b, x) { return b === "e" ? Math.log(x) : Math.log(x) / Math.log(b); }
function nomLog(b) { return b === "e" ? "ln" : (b == 10 ? "log" : "log" + sub(num(b))); }
/* fracción p/q con denominador chico que aproxima v (para logaritmos exactos como 3/2) */
function racional(v) {
  for (let q = 1; q <= 12; q++) { const p = Math.round(v * q); if (Math.abs(p / q - v) < 1e-9) return [p, q]; }
  return null;
}
function racH(p, q) { if (q === 1) return (p < 0 ? MENOS : "") + Math.abs(p); return (p < 0 ? MENOS : "") + frH(Math.abs(p), q); }
function expH(p, q) { return q === 1 ? sup((p < 0 ? MENOS : "") + Math.abs(p)) : sup((p < 0 ? MENOS : "") + frH(Math.abs(p), q)); }
function lienzo(cv) { const c = cv.getContext("2d"); c.clearRect(0, 0, cv.width, cv.height); c.fillStyle = "#fff"; c.fillRect(0, 0, cv.width, cv.height); return c; }
const NAVY = "#174A86", NAR = "#F59E0B", TEAL = "#0E7C7B";

function iniciarTema() {
  /* ---------- Inicio: votación del sismógrafo ---------- */
  document.querySelectorAll("[data-voto]").forEach(b => b.addEventListener("click", () => {
    const msj = ["Es la respuesta más común. ¿Será así? Guardá tu hipótesis: la revisamos en la clase 7.",
      "Interesante: pensás que la diferencia es mayor. ¿Cuánto mayor? Lo calculamos en la clase 7.",
      "¡Buena intuición! ¿Pero cuántas veces más? En la clase 7 lo calculamos con logaritmos."][b.dataset.voto];
    $("voto-res").textContent = "Elegiste: \"" + b.textContent + "\". " + msj;
  }));

  /* ---------- Traductor potencia ⇄ logaritmo ---------- */
  if ($("tr-ok")) {
    const traducir = () => {
      const a = leerNum("tr-a"), b = leerNum("tr-b");
      if (!Number.isFinite(a) || !Number.isFinite(b)) { $("tr-res").textContent = "Escribí dos números (podés usar coma decimal o 1:8)."; $("tr-exp").textContent = ""; return; }
      const L = "log" + sub(num(a));
      if (a <= 0) { $("tr-res").innerHTML = "No se define con base " + num(a) + "."; $("tr-exp").innerHTML = "La base tiene que ser positiva (a &gt; 0)."; return; }
      if (a === 1) { $("tr-res").innerHTML = "No se define con base 1."; $("tr-exp").innerHTML = "1 elevado a cualquier exponente da 1: no hay un único exponente (a ≠ 1)."; return; }
      if (b <= 0) { $("tr-res").innerHTML = L + " " + num(b) + " no existe."; $("tr-exp").innerHTML = "Una potencia de base positiva nunca da 0 ni un número negativo (b &gt; 0)."; return; }
      const c = lg(a, b), r = racional(c);
      if (r) {
        $("tr-res").innerHTML = `${L} ${num(b)} = ${racH(r[0], r[1])}`;
        $("tr-exp").innerHTML = `Porque ${num(a)}${expH(r[0], r[1])} = ${num(b)}. ` + (r[1] > 1 ? "El exponente es una fracción: es una raíz." : "");
        festejar(FRASES[al(0, FRASES.length - 1)]);
      } else {
        const k = Math.floor(c + 1e-12);
        $("tr-res").innerHTML = `${L} ${num(b)} ≈ ${d4(c)}`;
        $("tr-exp").innerHTML = (a > 1 ? `Está entre ${num(k)} y ${num(k + 1)}, porque ${num(a)}${sup(num(k))} &lt; ${num(b)} &lt; ${num(a)}${sup(num(k + 1))}.` : `Como la base está entre 0 y 1, el logaritmo decrece: está entre ${num(k)} y ${num(k + 1)}.`) + " No es un número \"redondo\": hace falta la calculadora (o el cambio de base).";
      }
    };
    $("tr-ok").onclick = traducir; traducir();
  }

  /* ---------- Contar ceros ---------- */
  if ($("cc-ok")) {
    const ubicar = () => {
      const x = leerNum("cc-n"), cv = $("cc-cv"), c = lienzo(cv);
      if (!Number.isFinite(x) || x <= 0) { $("cc-res").textContent = "Escribí un número positivo."; return; }
      const L = Math.log10(x), k = Math.floor(L + 1e-12);
      const cifras = x >= 1 ? `Tiene ${k + 1} cifra${k ? "s" : ""} en la parte entera.` : "Es menor que 1: su logaritmo es negativo.";
      $("cc-res").innerHTML = `10${sup(num(k))} ≤ ${num(x, 6)} &lt; 10${sup(num(k + 1))}, así que log ${num(x, 6)} ≈ ${d4(L)}. ${cifras}`;
      const lo = Math.min(k - 1, -1), hi = Math.max(k + 2, 3), W = cv.width, X = v => 30 + (v - lo) / (hi - lo) * (W - 60);
      c.strokeStyle = NAVY; c.lineWidth = 3; c.beginPath(); c.moveTo(20, 80); c.lineTo(W - 20, 80); c.stroke();
      c.font = "bold 14px sans-serif"; c.textAlign = "center";
      for (let e = lo; e <= hi; e++) {
        c.strokeStyle = NAVY; c.lineWidth = 2; c.beginPath(); c.moveTo(X(e), 70); c.lineTo(X(e), 90); c.stroke();
        c.fillStyle = NAR; c.fillText(String(e).replace("-", MENOS), X(e), 60);
        c.fillStyle = NAVY; c.fillText("10", X(e) - 5, 115); c.font = "bold 10px sans-serif"; c.fillText(String(e).replace("-", MENOS), X(e) + 9, 106); c.font = "bold 14px sans-serif";
      }
      c.fillStyle = TEAL; c.beginPath(); c.arc(X(L), 80, 8, 0, 7); c.fill();
      c.fillText(num(x, 6), Math.min(Math.max(X(L), 60), W - 60), 140);
      c.fillStyle = NAR; c.textAlign = "left"; c.fillText("log", 4, 30);
    };
    $("cc-ok").onclick = ubicar; ubicar();
  }

  /* ---------- Juego: ¿entre qué enteros? ---------- */
  if ($("ju-nuevo")) {
    let ronda = 0, pts = 0, actual = null;
    const BASES = { 1: [10], 2: [2, 3, 5], 3: [2, 10] };
    const nueva = () => {
      const niv = $("ju-niv").value, b = BASES[niv][al(0, BASES[niv].length - 1)];
      let x;
      if (niv === "3") { x = [0.5, 0.2, 0.05, 0.03, 0.004, 0.25, 0.1, 0.008, 0.3, 0.07][al(0, 9)]; }
      else { do { x = b === 10 ? Math.round(al(11, 99) * 10 ** al(-1, 4) * 10) / 10 : al(3, 900); } while (racional(lg(b, x))); }
      if (racional(lg(b, x))) x = x * 1.5;  // evita los exactos
      actual = { b, x, k: Math.floor(lg(b, x) + 1e-12) };
      $("ju-q").innerHTML = `${nomLog(b)} ${num(x, 4)}`; $("ju-r").value = ""; $("ju-r2").textContent = "y …"; $("ju-fb").textContent = ""; $("ju-r").focus();
    };
    $("ju-nuevo").onclick = () => { ronda = 0; pts = 0; $("ju-pts").textContent = "Ronda 1 de 8 · Puntos: 0"; nueva(); };
    $("ju-r").addEventListener("input", () => { const v = parseInt($("ju-r").value, 10); $("ju-r2").textContent = Number.isFinite(v) ? "y " + num(v + 1) : "y …"; });
    const comprobar = () => {
      if (!actual) { $("ju-fb").textContent = "Primero tocá \"Empezar\"."; return; }
      const v = parseInt($("ju-r").value, 10);
      if (!Number.isFinite(v)) { $("ju-fb").textContent = "Escribí un número entero."; return; }
      const { b, x, k } = actual, B = b === 10 ? "10" : num(b);
      const just = `${B}${sup(num(k))} &lt; ${num(x, 4)} &lt; ${B}${sup(num(k + 1))}`;
      if (v === k) { pts++; $("ju-fb").innerHTML = `✔ ¡Bien! ${just}. Con calculadora: ≈ ${d4(lg(b, x))}.`; }
      else $("ju-fb").innerHTML = `✘ Está entre ${num(k)} y ${num(k + 1)}: ${just}.`;
      ronda++;
      $("ju-pts").textContent = `Ronda ${Math.min(ronda + 1, 8)} de 8 · Puntos: ${pts}`;
      if (ronda >= 8) { $("ju-pts").textContent = `Terminaste: ${pts} de 8. ` + (pts >= 7 ? "¡Probá el nivel siguiente!" : "Volvé a intentarlo: mirá bien las potencias."); if (pts >= 7) festejar("¡Estimación experta! 🎯"); actual = null; }
      else setTimeout(nueva, 1600);
    };
    $("ju-ok").onclick = comprobar;
    $("ju-r").addEventListener("keydown", e => { if (e.key === "Enter") comprobar(); });
  }

  /* ---------- Calculadora log y ln ---------- */
  if ($("ca-ok")) {
    const calc = () => {
      const x = leerNum("ca-x");
      if (!Number.isFinite(x)) { $("ca-res").textContent = "Escribí un número."; return; }
      if (x <= 0) { $("ca-res").innerHTML = "No existe: el argumento tiene que ser positivo. La calculadora muestra \"Error\"."; return; }
      $("ca-res").innerHTML = `log ${num(x, 6)} ≈ ${d4(Math.log10(x))} · ln ${num(x, 6)} ≈ ${d4(Math.log(x))}`;
    };
    $("ca-ok").onclick = calc; calc();
  }

  /* ---------- Contador de cifras de a^n ---------- */
  if ($("gi-ok")) {
    const contar = () => {
      const a = leer("gi-a", 2), n = leer("gi-n", 1);
      if (a === null || n === null || a > 99 || n > 2000) { $("gi-res").textContent = "Usá una base de 2 a 99 y un exponente de 1 a 2000."; $("gi-num").textContent = ""; return; }
      const L = n * Math.log10(a), cifrasLog = Math.floor(L) + 1, exacto = (BigInt(a) ** BigInt(n)).toString();
      $("gi-res").innerHTML = `log ${a}${sup(n)} = ${n} · log ${a} ≈ ${num(L, 2)} → ${fmt(cifrasLog)} cifras. Cuenta exacta: ${fmt(exacto.length)} cifras ${exacto.length === cifrasLog ? "✔" : ""}`;
      $("gi-num").textContent = exacto.length <= 120 ? exacto : exacto.slice(0, 60) + " … " + exacto.slice(-20);
    };
    $("gi-ok").onclick = contar; contar();
  }

  /* ---------- Regla de cálculo ---------- */
  if ($("rc-cv")) {
    const dibujar = () => {
      const x = Number($("rc-x").value), y = Number($("rc-y").value), cv = $("rc-cv"), c = lienzo(cv);
      $("rc-xv").textContent = num(x, 1); $("rc-yv").textContent = num(y, 1);
      const p = x * y, pasa = p > 10, W = cv.width, U = (W - 40) / 2, L0 = pasa ? 20 + U : 20;  // la regla D mide U; se ve el doble para correr C
      const off = pasa ? Math.log10(x) - 1 : Math.log10(x);  // si se pasa de 10, se usa el índice 10 de C
      const escala = (y0, dx, col, nombre, arriba) => {
        c.fillStyle = "#F4F7FB"; c.strokeStyle = col; c.lineWidth = 2; c.fillRect(L0 + dx * U, y0, U, 44); c.strokeRect(L0 + dx * U, y0, U, 44);
        c.fillStyle = col; c.font = "bold 13px sans-serif"; c.textAlign = "center";
        for (let k = 1; k <= 10; k++) {
          const xx = L0 + (dx + Math.log10(k)) * U; c.beginPath();
          if (arriba) { c.moveTo(xx, y0 + 44); c.lineTo(xx, y0 + 28); } else { c.moveTo(xx, y0); c.lineTo(xx, y0 + 16); }
          c.stroke(); if (k < 10 || true) c.fillText(String(k), xx, arriba ? y0 + 20 : y0 + 34);
        }
        c.textAlign = "left"; c.fillText(nombre, L0 + dx * U + 4, arriba ? y0 - 6 : y0 + 60);
      };
      escala(60, 0, NAVY, "Regla D (fija)", true);
      escala(104, off, TEAL, "Regla C (se corre)", false);
      const xr = L0 + (off + Math.log10(y)) * U;
      c.strokeStyle = NAR; c.lineWidth = 3; c.setLineDash([6, 4]); c.beginPath(); c.moveTo(xr, 40); c.lineTo(xr, 170); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.moveTo(L0 + off * U + (pasa ? U : 0), 40); c.lineTo(L0 + off * U + (pasa ? U : 0), 104); c.stroke();
      c.fillStyle = NAR; c.font = "bold 14px sans-serif"; c.textAlign = "center";
      c.fillText(pasa ? "10 de C sobre x" : "1 de C sobre x", L0 + off * U + (pasa ? U : 0), 32); c.fillText("y en C", xr, 190);
      const lect = pasa ? p / 10 : p;
      $("rc-res").innerHTML = `log ${num(x, 1)} + log ${num(y, 1)} = log ${num(p, 2)} → ${num(x, 1)} · ${num(y, 1)} = ${num(p, 2)}` + (pasa ? ` (la regla muestra ${num(lect, 3)}: como se pasó de 10, se usa el 10 de C y el resultado se multiplica por 10)` : "");
    };
    $("rc-x").oninput = dibujar; $("rc-y").oninput = dibujar; dibujar();
  }

  /* ---------- Comprobador de propiedades ---------- */
  if ($("cp-ok")) {
    const comparar = () => {
      const x = leerNum("cp-x"), y = leerNum("cp-y"), bv = $("cp-b").value, b = bv === "e" ? "e" : Number(bv);
      if (!(x > 0) || !(y > 0)) { $("cp-res").innerHTML = "<p>Escribí dos números positivos (el logaritmo de 0 o de un negativo no existe).</p>"; return; }
      const l = v => lg(b, v), N = nomLog(b), X = num(x, 4), Y = num(y, 4);
      const filas = [
        [`${N} (${X} · ${Y})`, l(x * y), `${N} ${X} + ${N} ${Y}`, l(x) + l(y), `${N} (${X} + ${Y})`, l(x + y), `${N} ${X} · ${N} ${Y}`, l(x) * l(y)],
        [`${N} ${frH(X, Y)}`, l(x / y), `${N} ${X} ${MENOS} ${N} ${Y}`, l(x) - l(y), frH(`${N} ${X}`, `${N} ${Y}`), l(x) / l(y), `${N} (${X} ${MENOS} ${Y})`, x > y ? l(x - y) : NaN],
        [`${N} ${X}${sup(3)}`, l(x ** 3), `3 · ${N} ${X}`, 3 * l(x), `(${N} ${X})${sup(3)}`, l(x) ** 3, `${N} (3 · ${X})`, l(3 * x)],
      ];
      const v = t => Number.isFinite(t) ? d4(t) : "no existe";
      $("cp-res").innerHTML = `<table class="tabla-act"><thead><tr><th>Expresión</th><th>Propiedad ✔</th><th>"Propiedades" falsas ✘</th></tr></thead><tbody>` +
        filas.map(f => `<tr><td>${f[0]} ≈ <b>${v(f[1])}</b></td><td style="background:#E6F4F3">${f[2]} ≈ <b>${v(f[3])}</b></td><td>${f[4]} ≈ ${v(f[5])}<br>${f[6]} ≈ ${v(f[7])}</td></tr>`).join("") + "</tbody></table>";
    };
    $("cp-ok").onclick = comparar; comparar();
  }

  /* ---------- Detective V o F ---------- */
  if ($("vf-lista")) {
    const VF = [
      [`log (x + y) = log x + log y`, false, `Falso. La propiedad es para el producto: log (x · y) = log x + log y.`],
      [`log${sub(2)} 8 + log${sub(2)} 4 = log${sub(2)} 32`, true, `Verdadero: 3 + 2 = 5 y 2${sup(5)} = 32.`],
      [`${frH("log 8", "log 2")} = log 4`, false, `Falso. ${frH("log 8", "log 2")} = log${sub(2)} 8 = 3 (cambio de base).`],
      [`log 100${sup(2)} = 4`, true, `Verdadero: log 100${sup(2)} = 2 · log 100 = 4.`],
      [`(log 1 000)${sup(2)} = 2 · log 1 000`, false, `Falso: (log 1 000)${sup(2)} = 9 y 2 · log 1 000 = 6.`],
      [`log${sub(3)} (${MENOS}9) = ${MENOS}2`, false, `Falso: no existe. Lo correcto es log${sub(3)} ${frH(1, 9)} = ${MENOS}2.`],
      [`ln 1 = 0`, true, `Verdadero: e${sup(0)} = 1.`],
      [`log 5 + log 2 = 1`, true, `Verdadero: log 5 + log 2 = log 10 = 1.`],
    ];
    let hechas = 0, ok = 0;
    $("vf-lista").innerHTML = VF.map((v, i) => `<div class="vf" data-i="${i}"><b>${i + 1}.</b> ${v[0]}<br><button class="btn sec" data-r="1">V</button><button class="btn sec" data-r="0">F</button><div class="vf-fb" aria-live="polite"></div></div>`).join("");
    $("vf-lista").addEventListener("click", e => {
      const b = e.target.closest("button[data-r]"); if (!b) return;
      const caja = b.closest(".vf"); if (caja.dataset.hecho) return;
      caja.dataset.hecho = "1"; const v = VF[caja.dataset.i], bien = (b.dataset.r === "1") === v[1];
      hechas++; if (bien) ok++;
      caja.querySelectorAll("button").forEach(x => x.disabled = true);
      caja.querySelector(".vf-fb").innerHTML = (bien ? "✔ ¡Exacto! " : "✘ Revisalo. ") + v[2];
      $("vf-tot").textContent = `Respondidas: ${hechas} de ${VF.length} · Aciertos: ${ok}`;
      if (hechas === VF.length && ok === VF.length) festejar("¡Detective de primera! 🕵️");
    });
  }

  /* ---------- Cambio de base ---------- */
  if ($("cb-ok")) {
    const calc = () => {
      const a = leerNum("cb-a"), b = leerNum("cb-b");
      if (!(a > 0) || a === 1 || !(b > 0)) { $("cb-res").innerHTML = "Revisá los datos: la base tiene que ser positiva y distinta de 1, y el argumento, positivo."; $("cb-ctrl").textContent = ""; return; }
      const A = num(a, 4), B = num(b, 4), c = Math.log(b) / Math.log(a);
      $("cb-res").innerHTML = `log${sub(A)} ${B} = ${frH("log " + B, "log " + A)} = ${frH("ln " + B, "ln " + A)} ≈ ${d4(c)}`;
      $("cb-ctrl").innerHTML = `Control: ${A}${sup(d4(c))} ≈ ${num(a ** c, 4)}`;
    };
    $("cb-ok").onclick = calc; calc();
  }

  /* ---------- Sismos ---------- */
  if ($("si-cv")) {
    const sis = () => {
      const a = Number($("si-a").value), b = Number($("si-b").value), d = b - a;
      $("si-av").textContent = num(a, 1); $("si-bv").textContent = num(b, 1);
      const amp = 10 ** Math.abs(d), en = 10 ** (1.5 * Math.abs(d)), mayor = d >= 0 ? "B" : "A";
      const r = v => v < 1000 ? num(v, 1) : fmt(Math.round(v / (v >= 1e5 ? 1000 : 100)) * (v >= 1e5 ? 1000 : 100));
      $("si-res").innerHTML = Math.abs(d) < 1e-9 ? "Tienen la misma magnitud." : `El sismo ${mayor} tiene una amplitud unas ${r(amp)} veces mayor y libera unas ${r(en)} veces más energía.`;
      const cv = $("si-cv"), c = lienzo(cv), W = cv.width, M = 9 * 1.5;  // barras en escala logarítmica de energía
      [["A", a, NAVY], ["B", b, TEAL]].forEach(([n, m, col], i) => {
        const y = 30 + i * 80, len = (m * 1.5) / M * (W - 140);
        c.fillStyle = col; c.fillRect(100, y, len, 40);
        c.fillStyle = "#333"; c.font = "bold 15px sans-serif"; c.textAlign = "right"; c.fillText(`Sismo ${n} (${num(m, 1)})`, 95, y + 26);
      });
      c.fillStyle = "#555"; c.font = "13px sans-serif"; c.textAlign = "left"; c.fillText("Largo de cada barra: proporcional a la magnitud (escala logarítmica de la energía)", 10, 192);
    };
    $("si-a").oninput = sis; $("si-b").oninput = sis; sis();
  }

  /* ---------- Decibeles ---------- */
  if ($("db-ok")) {
    const mez = () => {
      const L = leer("db-l", 0), n = leer("db-n", 1);
      if (L === null || n === null || L > 130 || n > 1000) { $("db-res").textContent = "Usá un nivel de 0 a 130 dB y de 1 a 1000 parlantes."; return; }
      const T = L + 10 * Math.log10(n);
      $("db-res").innerHTML = `${n} parlante${n > 1 ? "s" : ""}: L = ${L} + 10 · log ${n} ≈ ${num(T, 1)} dB` + (n > 1 ? ` (¡no ${fmt(L * n)} dB!)` : "");
    };
    $("db-ok").onclick = mez; mez();
  }

  /* ---------- pH ---------- */
  if ($("ph-v")) {
    const ph = () => {
      const p = Number($("ph-v").value); $("ph-vv").textContent = p;
      const tipo = p < 7 ? "ácida" : p > 7 ? "básica" : "neutra";
      $("ph-res").innerHTML = `[H${sup("+")}] = 10${sup(p ? MENOS + p : "0")} mol/L · solución ${tipo}` + (p !== 7 ? ` · ${fmt(10 ** Math.abs(p - 7))} veces ${p < 7 ? "más" : "menos"} concentración de H${sup("+")} que el agua pura (pH 7)` : "");
    };
    $("ph-v").oninput = ph; ph();
  }

  /* ---------- Lista de cotejo del estudiante ---------- */
  const lcT = document.querySelector("#lc-tabla tbody");
  if (lcT) {
    const CRIT = [
      ["Explico con mis palabras por qué un logaritmo es un exponente.", "index.html", "Saberes dinámicos"],
      ["Paso de la forma exponencial a la logarítmica y al revés.", "index.html", "Traductor potencia y logaritmo"],
      ["Calculo logaritmos exactos, también negativos y fraccionarios.", "index.html", "Traductor potencia y logaritmo"],
      [`Justifico por qué no existen log${sub(2)} (${MENOS}8), log${sub(5)} 0 o log${sub(1)} 5.`, "index.html", "TIP de condiciones"],
      ["Estimo entre qué enteros está un logaritmo antes de usar la calculadora.", "pagina1.html", "Juego ¿entre qué enteros?"],
      ["Uso las teclas LOG y LN y controlo si el resultado es razonable.", "pagina1.html", "log y ln en la calculadora"],
      ["Aplico las propiedades del producto, el cociente y la potencia para desarrollar y comprimir.", "pagina2.html", "Regla de cálculo y propiedades"],
      ["Calculo logaritmos en cualquier base con el cambio de base.", "pagina3.html", "Calculadora de cambio de base"],
      ["Detecto y corrijo errores como log (x + y) = log x + log y.", "pagina2.html", "Detective de errores"],
      ["Interpreto escalas logarítmicas: sismos, decibeles y pH.", "pagina3.html", "Sismos, decibeles y pH"],
    ];
    const NIV = ["Lo logré", "Casi", "Todavía no"], CLAVE = "lc-el-arte-de-contar-ceros";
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
        const pags = [...new Map(repasar.map(c => [c[1], c[2]])).entries()];
        h += `<p>Te sugerimos repasar: ${pags.map(([u, n]) => `<a href="${u}">${n}</a>`).join(" · ")}. Después volvé a marcar.</p>`;
      } else if (!faltan) { h += "<p>¡Excelente! Marcaste todos los criterios como logrados. Probá la autoevaluación para confirmarlo.</p>"; festejar("¡A la evaluación! 💪"); }
      $("lc-res").innerHTML = h;
    };
    $("lc-borrar").onclick = () => { guardado = {}; try { localStorage.removeItem(CLAVE); } catch (e) { } lcT.querySelectorAll("input").forEach(i => i.checked = false); $("lc-res").innerHTML = ""; };
  }
}
