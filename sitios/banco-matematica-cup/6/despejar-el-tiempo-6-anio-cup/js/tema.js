/* Despejar el tiempo · simuladores del tema (ecuaciones exponenciales y logarítmicas) · CUP 6° año */
const $ = id => document.getElementById(id);
const MENOS = "−";
const NAVY = "#174A86", NAR = "#F59E0B", TEAL = "#0E7C7B";
function frH(n, d) { return `<span class="fr"><span>${n}</span><span>${d}</span></span>`; }
function sup(t) { return `<sup>${t}</sup>`; }
function sub(t) { return `<sub>${t}</sub>`; }
/* número con formato argentino (coma decimal) y signo menos tipográfico */
function ar(v, dec = 2) {
  if (!Number.isFinite(v)) return "?";
  const s = Math.abs(v).toLocaleString("es-AR", { minimumFractionDigits: 0, maximumFractionDigits: dec });
  return (v < 0 && s !== "0" ? MENOS : "") + s;
}
function pesos(v) { return "$" + Math.abs(v).toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
/* lee un número: admite coma decimal, signo menos tipográfico y fracción escrita "3:2" */
function leerNum(id) {
  let t = String($(id).value).trim().replace(/\s/g, "").replace(MENOS, "-");
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) t = t.replace(/\./g, "");
  t = t.replace(",", ".");
  if (/^-?\d+(\.\d+)?:\d+(\.\d+)?$/.test(t)) { const [a, b] = t.split(":").map(Number); return b ? a / b : NaN; }
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
}
function lienzo(cv) { const c = cv.getContext("2d"); c.clearRect(0, 0, cv.width, cv.height); c.fillStyle = "#fff"; c.fillRect(0, 0, cv.width, cv.height); return c; }
function ejes(cv, x0, x1, y0, y1, pasoX = 1, pasoY = 1) {
  const c = lienzo(cv), W = cv.width, H = cv.height, m = 34;
  const X = x => m + (x - x0) / (x1 - x0) * (W - m - 12), Y = y => H - m + 4 - (y - y0) / (y1 - y0) * (H - m - 12);
  c.font = "12px Nunito, sans-serif"; c.lineWidth = 1;
  for (let x = Math.ceil(x0 / pasoX) * pasoX; x <= x1 + 1e-9; x += pasoX) { c.strokeStyle = "#E3E8EF"; c.beginPath(); c.moveTo(X(x), Y(y0)); c.lineTo(X(x), Y(y1)); c.stroke(); c.fillStyle = "#555"; c.textAlign = "center"; c.fillText(ar(x), X(x), H - m + 20); }
  for (let y = Math.ceil(y0 / pasoY) * pasoY; y <= y1 + 1e-9; y += pasoY) { c.strokeStyle = "#E3E8EF"; c.beginPath(); c.moveTo(X(x0), Y(y)); c.lineTo(X(x1), Y(y)); c.stroke(); c.fillStyle = "#555"; c.textAlign = "right"; c.fillText(ar(y), m - 4, Y(y) + 4); }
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
function punto(E, x, y, color = NAVY, r = 6) { const { c, X, Y } = E; c.fillStyle = color; c.beginPath(); c.arc(X(x), Y(y), r, 0, 7); c.fill(); }
function horizontal(E, y, color = TEAL) { const { c, X, Y, x0, x1 } = E; c.save(); c.setLineDash([7, 5]); c.strokeStyle = color; c.lineWidth = 2.5; c.beginPath(); c.moveTo(X(x0), Y(y)); c.lineTo(X(x1), Y(y)); c.stroke(); c.restore(); }
function vertical(E, x, y, color = NAR) { const { c, X, Y } = E; c.save(); c.setLineDash([5, 5]); c.strokeStyle = color; c.lineWidth = 2; c.beginPath(); c.moveTo(X(x), Y(0)); c.lineTo(X(x), Y(y)); c.stroke(); c.restore(); }
const mezclarA = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const LG = (b, x) => Math.log(x) / Math.log(b);

function iniciarTema() {
  /* ---------- Inicio: ¿cuándo se multiplica mi ahorro? ---------- */
  if ($("du-ok")) {
    $("du-ok").onclick = () => {
      const C = leerNum("du-c"), i = leerNum("du-i"), k = Number($("du-k").value);
      if (!(C > 0) || !(i > 0 && i <= 50)) { $("du-res").innerHTML = "<p>⚠️ Escribí un capital positivo y una tasa entre 0 y 50 (por ejemplo, 5 o 2,5).</p>"; return; }
      const q = 1 + i / 100, meta = C * k, t = Math.log(k) / Math.log(q), n = Math.ceil(t - 1e-9);
      const desde = Math.max(0, n - 4), filas = [];
      for (let m = desde; m <= n; m++) filas.push(`<tr><td${m === n ? ' class="hit"' : ""}>${m}</td><td${m === n ? ' class="hit"' : ""}>${pesos(C * q ** m)}</td></tr>`);
      const nombre = { 2: "el doble", 3: "el triple", 10: "diez veces" }[k];
      $("du-res").innerHTML = `<div style="overflow-x:auto"><table class="tabla-act tabla-dup"><thead><tr><th>Mes</th><th>Dinero</th></tr></thead><tbody>${filas.join("")}</tbody></table></div>`
        + `<p>La meta es ${pesos(meta)} (${nombre}). El mes <b>${n}</b> es el primero en que se supera.</p>`
        + `<details class="resp"><summary>🔑 Ver la cuenta exacta con logaritmos</summary><div class="resp-cuerpo"><p>${ar(C)} · ${ar(q, 4)}${sup("t")} = ${ar(meta)} ⇒ ${ar(q, 4)}${sup("t")} = ${k} ⇒ t = ${frH("log " + k, "log " + ar(q, 4))} ≈ <b>${ar(t)}</b> meses.</p><p>¿Notaste que el capital se simplifica? El tiempo para llegar a ${nombre} no depende de cuánto se deposita.</p></div></details>`;
    };
  }

  /* ---------- Inicio: juego ¿qué camino elijo? ---------- */
  if ($("ce-eq")) {
    const CAM = ["Definición", "Igualar bases", "Factor común", "Logaritmos"];
    const POOL = [
      [`log${sub(3)} x = 4`, 0, "Un solo logaritmo igualado a un número: x = 3" + sup(4) + " = 81."],
      [`log${sub(2)}(x + 3) = 5`, 0, "x + 3 = 2" + sup(5) + " = 32, x = 29."],
      [`4${sup("x")} = 32`, 1, "4 = 2" + sup(2) + " y 32 = 2" + sup(5) + ": 2x = 5."],
      [`27${sup("x−1")} = 9`, 1, "Todo es potencia de 3: 3x − 3 = 2."],
      [`5${sup("x+1")} + 5${sup("x")} = 150`, 2, "Se repite 5" + sup("x") + ": 5" + sup("x") + " · 6 = 150."],
      [`2${sup("x+3")} − 2${sup("x")} = 56`, 2, "2" + sup("x") + " · (8 − 1) = 56, 2" + sup("x") + " = 8."],
      [`3${sup("x")} = 50`, 3, "50 no es potencia de 3: x = " + frH("log 50", "log 3") + " ≈ 3,56."],
      [`1,08${sup("t")} = 2`, 3, "t = " + frH("log 2", "log 1,08") + " ≈ 9,01."],
      [`ln x = 2`, 0, "Definición con base e: x = e" + sup(2) + " ≈ 7,39."],
      [`6${sup("x")} = 2${sup("x+1")}`, 3, "Las bases no se igualan: x · log 6 = (x + 1) · log 2."],
    ];
    let ronda = 0, pts = 0, orden = mezclarA(POOL).slice(0, 8), resp = false;
    const mostrar = () => {
      resp = false; $("ce-res").innerHTML = "";
      if (ronda >= orden.length) { $("ce-eq").innerHTML = `🏁 Terminaste: ${pts} de ${orden.length}.`; if (pts >= 6) festejar("¡Sabés elegir el camino! 🧭"); $("ce-sig").textContent = "Jugar de nuevo"; return; }
      $("ce-eq").innerHTML = `Ronda ${ronda + 1}: ${orden[ronda][0]}`; $("ce-pts").textContent = `Puntos: ${pts}`; $("ce-sig").textContent = "Siguiente";
    };
    document.querySelectorAll("[data-camino]").forEach(b => b.onclick = () => {
      if (resp || ronda >= orden.length) return; resp = true;
      const [, c, exp] = orden[ronda], elegido = Number(b.dataset.camino);
      if (elegido === c) { pts++; $("ce-res").innerHTML = `<span class="ok">✔️ ¡Bien! ${CAM[c]}.</span> ${exp}`; }
      else $("ce-res").innerHTML = `❌ Conviene: <b>${CAM[c]}</b>. ${exp}`;
      $("ce-pts").textContent = `Puntos: ${pts}`;
    });
    $("ce-sig").onclick = () => { if (ronda >= orden.length) { ronda = 0; pts = 0; orden = mezclarA(POOL).slice(0, 8); } else ronda++; mostrar(); };
    mostrar();
  }

  /* ---------- Página 1: ¿qué potencia es? ---------- */
  if ($("qp-eq")) {
    const P = [ // base, número en HTML, exponente (valor), exponente en HTML
      [2, "32", 5, "5"], [2, frH(1, 8), -3, MENOS + "3"], [3, frH(1, 81), -4, MENOS + "4"], [10, "0,001", -3, MENOS + "3"],
      [9, "27", 1.5, frH(3, 2)], [4, "8", 1.5, frH(3, 2)], [8, "4", 2 / 3, frH(2, 3)], [27, "3", 1 / 3, frH(1, 3)],
      [16, frH(1, 2), -0.25, MENOS + frH(1, 4)], [5, "1", 0, "0"], [25, "125", 1.5, frH(3, 2)], [100, "10", 0.5, frH(1, 2)]];
    let act = null, pts = 0, resp = false;
    const nueva = () => { let n; do { n = P[Math.floor(Math.random() * P.length)]; } while (n === act); act = n; resp = false; $("qp-eq").innerHTML = `${act[0]}${sup("x")} = ${act[1]}`; $("qp-x").value = ""; $("qp-res").innerHTML = ""; };
    $("qp-ok").onclick = () => {
      const v = leerNum("qp-x");
      if (!Number.isFinite(v)) { $("qp-res").innerHTML = "⚠️ Escribí un número (por ejemplo, −3, 1,5 o 3:2)."; return; }
      if (Math.abs(v - act[2]) < 1e-6) { if (!resp) pts++; $("qp-res").innerHTML = `<span class="ok">✔️ ¡Correcto! x = ${act[3]}.</span>`; $("qp-pts").textContent = `Aciertos: ${pts}`; if (pts % 5 === 0 && !resp) festejar("¡Cinco seguidas! 🔥"); }
      else $("qp-res").innerHTML = "❌ Todavía no. Pista: escribí los dos miembros como potencias de una misma base y compará los exponentes.";
      resp = true;
    };
    $("qp-otro").onclick = nueva; nueva();
  }

  /* ---------- Página 1: rompecabezas de pasos (novedad) ---------- */
  if ($("rp-lista")) {
    const R = [
      [`3${sup("x+2")} − 3${sup("x")} = 72`, [`3${sup("x")} · 3${sup(2)} − 3${sup("x")} = 72`, `3${sup("x")} · (9 − 1) = 72`, `3${sup("x")} = 9`, `3${sup("x")} = 3${sup(2)}`, "x = 2"]],
      [`8${sup("x−1")} = 4${sup("x+1")}`, [`2${sup("3(x−1)")} = 2${sup("2(x+1)")}`, "3x − 3 = 2x + 2", "x = 5", `Verificación: 8${sup(4)} = 4096 = 4${sup(6)}`]],
      [`5 · 2${sup("x")} = 60`, [`2${sup("x")} = 12`, `log 2${sup("x")} = log 12`, "x · log 2 = log 12", `x = ${frH("log 12", "log 2")} ≈ 3,58`]],
      [`log${sub(3)} x + log${sub(3)}(x − 8) = 2`, [`log${sub(3)}[x · (x − 8)] = 2`, `x${sup(2)} − 8x = 9`, `x${sup(2)} − 8x − 9 = 0`, `x = 9 o x = ${MENOS}1`, `Se descarta ${MENOS}1: log${sub(3)}(${MENOS}1) no existe. Solución: x = 9`]],
    ];
    let idx = -1, ord = [];
    const pintar = (marcar = false) => {
      $("rp-lista").innerHTML = ord.map((p, i) => `<div role="listitem" class="paso ${marcar ? (p === i ? "bien" : "mal") : ""}"><b>${i + 1}.</b> <span class="t">${R[idx][1][p]}</span><button class="btn sec" data-sube="${i}" aria-label="Subir este paso">▲</button><button class="btn sec" data-baja="${i}" aria-label="Bajar este paso">▼</button></div>`).join("");
    };
    const nuevo = () => { idx = (idx + 1) % R.length; const n = R[idx][1].length; do { ord = mezclarA([...Array(n).keys()]); } while (ord.every((p, i) => p === i)); $("rp-tit").innerHTML = `Resolvé: ${R[idx][0]}`; $("rp-res").innerHTML = ""; pintar(); };
    $("rp-lista").addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      let i = b.dataset.sube !== undefined ? Number(b.dataset.sube) : Number(b.dataset.baja), j = b.dataset.sube !== undefined ? i - 1 : i + 1;
      if (j < 0 || j >= ord.length) return; [ord[i], ord[j]] = [ord[j], ord[i]]; pintar(); $("rp-res").innerHTML = "";
    });
    $("rp-ok").onclick = () => {
      const bien = ord.filter((p, i) => p === i).length; pintar(true);
      if (bien === ord.length) { $("rp-res").innerHTML = '<span class="ok">✔️ ¡Resolución ordenada! Cada paso sale del anterior.</span>'; festejar("¡Rompecabezas resuelto! 🧩"); }
      else $("rp-res").innerHTML = `Tenés ${bien} de ${ord.length} pasos en su lugar (en verde). Preguntate: ¿qué propiedad lleva de un paso al siguiente?`;
    };
    $("rp-otro").onclick = nuevo; nuevo();
  }

  /* ---------- Detectives de errores ---------- */
  const detective = (nombre, correcta, bien, mal) => {
    if (!$(nombre + "-ok")) return;
    $(nombre + "-ok").onclick = () => {
      const s = document.querySelector(`input[name=${nombre}]:checked`);
      if (!s) { $(nombre + "-res").innerHTML = "⚠️ Elegí una línea."; return; }
      $(nombre + "-res").innerHTML = Number(s.value) === correcta ? `<span class="ok">✔️ ¡Bien visto!</span> ${bien}` : `❌ Esa línea está bien. ${mal}`;
    };
  };
  detective("de1", 3, `De 3${sup("x")} = 9 = 3${sup(2)} sale x = 2, no x = 3. Verificación: 3${sup(4)} − 3${sup(2)} = 81 − 9 = 72.`, "Revisá el último paso: ¿3 elevado a qué da 9?");
  detective("de2", 3, `Falta verificar: con x = ${MENOS}2 aparece log(${MENOS}5), que no existe. La única solución es x = 5.`, "Pensá en la regla de oro: ¿los dos valores dejan los argumentos positivos?");

  /* ---------- Página 2: resolución gráfica en vivo ---------- */
  if ($("rg-cv")) {
    const dib = () => {
      const a = Number($("rg-a").value), k = Number($("rg-k").value); $("rg-kv").textContent = ar(k);
      const x = k > 0 ? LG(a, k) : NaN;
      const xm = Number.isFinite(x) ? Math.max(6, Math.ceil(Math.abs(x)) + 1) : 6, x0 = -xm, x1 = xm, paso = xm > 12 ? 5 : xm > 6 ? 2 : 1;
      const E = ejes($("rg-cv"), x0, x1, -3, 13, paso, 1);
      curva(E, t => a ** t, NAR); horizontal(E, k);
      let h = `<p><b>Ecuación:</b> ${ar(a)}${sup("x")} = ${ar(k)}</p>`;
      if (Number.isFinite(x)) {
        punto(E, x, k, NAVY); vertical(E, x, k);
        h += `<p>Las gráficas se cortan en (${ar(x)}; ${ar(k)}). Cuenta: x = ${frH("log " + ar(k), "log " + ar(a))} ≈ <b>${ar(x)}</b>.</p>`;
      } else h += `<p>❌ La recta y = ${ar(k)} no corta a la exponencial: ${ar(a)}${sup("x")} es siempre positivo. La ecuación <b>no tiene solución</b>.</p>`;
      $("rg-res").innerHTML = h;
    };
    $("rg-a").onchange = dib; $("rg-k").oninput = dib; dib();
  }

  /* ---------- Página 2: carbono 14 ---------- */
  if ($("c14-p")) {
    const calc = () => {
      const p = Number($("c14-p").value), f = p / 100, t = 5730 * Math.log(f) / Math.log(0.5); $("c14-pv").textContent = p + " %";
      $("c14-res").innerHTML = `<p><span class="potfr">0,5${sup(frH("t", 5730))}</span> = ${ar(f)} ⇒ ${frH("t", 5730)} = ${frH("log " + ar(f), "log 0,5")} ⇒ t ≈ <b>${Math.round(t).toLocaleString("es-AR")} años</b>.</p>`
        + (p === 50 ? "<p>¡Justo una vida media!</p>" : p === 25 ? "<p>Dos vidas medias: 2 · 5730 = 11 460 años.</p>" : "");
    };
    $("c14-p").oninput = calc; calc();
  }

  /* ---------- Página 2: práctica con calculadora ---------- */
  if ($("pc-eq")) {
    const P = [[3, 1, 20], [2, 1, 50], [7, 1, 30], [1.05, 1, 2], [5, 3, 75], [4, 2, 90], [1.5, 1, 10], [6, 5, 100]];
    let act = null, pts = 0, resp = false;
    const nueva = () => { let n; do { n = P[Math.floor(Math.random() * P.length)]; } while (n === act); act = n; resp = false; $("pc-x").value = ""; $("pc-res").innerHTML = "";
      $("pc-eq").innerHTML = (act[1] === 1 ? "" : act[1] + " · ") + `${ar(act[0])}${sup("x")} = ${act[2]}`; };
    $("pc-ok").onclick = () => {
      const v = leerNum("pc-x"), x = LG(act[0], act[2] / act[1]);
      if (!Number.isFinite(v)) { $("pc-res").innerHTML = "⚠️ Escribí un número con coma decimal, por ejemplo 2,73."; return; }
      if (Math.abs(v - Math.round(x * 100) / 100) < 0.0051) { if (!resp) pts++; $("pc-res").innerHTML = `<span class="ok">✔️ ¡Bien! x = ${frH("log " + ar(act[2] / act[1]), "log " + ar(act[0]))} ≈ ${ar(x)}.</span>`; $("pc-pts").textContent = `Aciertos: ${pts}`; }
      else $("pc-res").innerHTML = (act[1] !== 1 ? `Primero dividí por ${act[1]}. ` : "") + "Después aplicá log en los dos miembros y dividí. Revisá que redondeaste al centésimo.";
      resp = true;
    };
    $("pc-otro").onclick = nueva; nueva();
  }

  /* ---------- Página 3: verificador de soluciones ---------- */
  if ($("vs-e")) {
    const L = Math.log10;
    const E = [ // texto, argumentos (función de x), lado izquierdo, lado derecho
      [`log${sub(3)} x + log${sub(3)}(x − 8) = 2`, x => [x, x - 8], x => LG(3, x) + LG(3, x - 8), () => 2],
      [`log(x + 2) + log(x − 1) = 1`, x => [x + 2, x - 1], x => L(x + 2) + L(x - 1), () => 1],
      [`log${sub(2)}(x + 1) + log${sub(2)}(x − 1) = 3`, x => [x + 1, x - 1], x => LG(2, x + 1) + LG(2, x - 1), () => 3],
      [`log${sub(6)} x + log${sub(6)}(x + 1) = 1`, x => [x, x + 1], x => LG(6, x) + LG(6, x + 1), () => 1],
      [`log(x − 4) = log(2x − 1)`, x => [x - 4, 2 * x - 1], x => L(x - 4), x => L(2 * x - 1)],
      [`log(x + 3) − log(x − 1) = log 3`, x => [x + 3, x - 1], x => L(x + 3) - L(x - 1), () => L(3)],
    ];
    const tmp = document.createElement("div");
    $("vs-e").innerHTML = E.map((e, i) => { tmp.innerHTML = e[0]; return `<option value="${i}">${tmp.textContent}</option>`; }).join("");
    $("vs-ok").onclick = () => {
      const e = E[Number($("vs-e").value)], x = leerNum("vs-x");
      if (!Number.isFinite(x)) { $("vs-res").innerHTML = "<p>⚠️ Escribí un número (por ejemplo, 9 o −1).</p>"; return; }
      const args = e[1](x), malos = args.filter(a => !(a > 0));
      let h = `<p>Argumentos con x = ${ar(x)}: ${args.map(a => ar(a)).join(" y ")}.</p>`;
      if (malos.length) h += `<p>❌ Hay un argumento ${malos[0] === 0 ? "nulo" : "negativo"} (${ar(malos[0])}): ese logaritmo no existe. <b>x = ${ar(x)} no es solución.</b></p>`;
      else {
        const i = e[2](x), d = e[3](x);
        h += Math.abs(i - d) < 1e-9 ? `<p><span class="ok">✔️ Los argumentos son positivos y los dos miembros valen ${ar(d, 4)}. x = ${ar(x)} es solución.</span></p>`
          : `<p>Los argumentos son positivos, pero el primer miembro vale ${ar(i, 4)} y el segundo ${ar(d, 4)}: no son iguales. x = ${ar(x)} no es solución.</p>`;
      }
      $("vs-res").innerHTML = h;
    };
  }

  /* ---------- Lista de cotejo del estudiante ---------- */
  const lcT = document.querySelector("#lc-tabla tbody");
  if (lcT) {
    const CRIT = [
      ["Reconozco qué camino conviene según la forma de la ecuación.", "index.html", "Juego: ¿qué camino elijo?"],
      ["Resuelvo ecuaciones logarítmicas sencillas con la definición de logaritmo.", "pagina3.html", "Saberes dinámicos"],
      ["Escribo números como potencias de una misma base, con exponentes negativos o fraccionarios.", "pagina1.html", "Juego: ¿qué potencia es?"],
      ["Resuelvo ecuaciones exponenciales igualando las bases.", "pagina1.html", "Saberes dinámicos"],
      ["Saco factor común una potencia y evito sumar exponentes.", "pagina1.html", "Rompecabezas de pasos"],
      ["Aplico logaritmos en ambos miembros y aproximo con calculadora.", "pagina2.html", "Práctica con calculadora"],
      ["Interpreto la solución como la intersección de y = a" + sup("x") + " e y = k.", "pagina2.html", "Resolución gráfica en vivo"],
      ["Uso las propiedades del logaritmo para agrupar y resolver.", "pagina3.html", "Saberes dinámicos"],
      ["Verifico las soluciones y descarto las que dejan un argumento no positivo.", "pagina3.html", "Verificador de soluciones"],
      ["Planteo problemas de modelos, despejo el tiempo e interpreto la respuesta.", "index.html", "Simulador del ahorro"],
    ];
    const NIV = ["Lo logré", "Casi", "Todavía no"], CLAVE = "lc-despejar-el-tiempo";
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
