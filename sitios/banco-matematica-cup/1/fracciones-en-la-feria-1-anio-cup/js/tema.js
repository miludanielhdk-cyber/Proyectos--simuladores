/* tema.js · Fracciones en la feria del Km 3 (CUP · 1° año)
   Usa de comun.js: fmt, al, mezclar, festejar, FRASES. */
const $ = id => document.getElementById(id);
const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const mcm = (a, b) => a / mcd(a, b) * b;
const FR = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
const ent = id => { const v = Number(String($(id).value).trim()); return Number.isInteger(v) ? v : null; };
const mil = n => n < 1000 ? String(n) : String(n).replace(/\B(?=(\d{3})+$)/g, " ");   // miles con espacio, como en el cuadernillo
const NOM = ["", "enteros", "medios", "tercios", "cuartos", "quintos", "sextos", "séptimos", "octavos", "novenos", "décimos", "onceavos", "doceavos"];
const NOM1 = ["", "entero", "medio", "tercio", "cuarto", "quinto", "sexto", "séptimo", "octavo", "noveno", "décimo", "onceavo", "doceavo"];
const NUM = ["cero", "un", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince", "dieciséis", "diecisiete", "dieciocho", "diecinueve", "veinte", "veintiún", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis", "veintisiete", "veintiocho", "veintinueve", "treinta", "treinta y un", "treinta y dos", "treinta y tres", "treinta y cuatro", "treinta y cinco", "treinta y seis"];
function leerFraccion(n, d) {
  if (d > 12 || n > 36) return "";
  if (d === 1) return n === 1 ? "un entero" : `${NUM[n]} enteros`;
  return n === 1 ? `un ${NOM1[d]}` : `${NUM[n]} ${NOM[d]}`;
}
function mixtoHTML(n, d) { const e = Math.floor(n / d), r = n % d; return r === 0 ? `${e}` : (e === 0 ? FR(r, d) : `${e} ${FR(r, d)}`); }

/* ---------- 1. Constructor de fracciones (Inicio) ---------- */
function iniciarConstructor() {
  if (!$("cf-n")) return;
  const dib = () => {
    const d = +$("cf-d").value; $("cf-n").max = 3 * d; if (+$("cf-n").value > 3 * d) $("cf-n").value = 3 * d;
    const n = +$("cf-n").value; $("cf-nv").textContent = n; $("cf-dv").textContent = d;
    const enteros = Math.max(1, Math.ceil(n / d));
    let h = "";
    for (let k = 0; k < enteros; k++) h += `<div class="barra">${Array.from({ length: d }, (_, i) => `<span class="${k * d + i < n ? "on" : ""}"></span>`).join("")}</div>`;
    $("cf-barras").innerHTML = h;
    let tipo = n < d ? "propia: es menor que 1" : n === d ? "es igual a 1 entero" : (n % d === 0 ? `impropia: es igual a ${n / d} enteros` : `impropia: es mayor que 1, igual a ${mixtoHTML(n, d)}`);
    if (n === 0) tipo = "vale 0: no se tomó ninguna parte";
    $("cf-res").innerHTML = `${FR(n, d)} · se lee \"${leerFraccion(n, d)}\" · ${tipo}`;
  };
  ["cf-n", "cf-d"].forEach(id => $(id).addEventListener("input", dib)); dib();
}

/* ---------- 2. Repartos de pizzas (Inicio) ---------- */
function pizzaSVG(c, marcada) {
  let s = `<svg viewBox="-50 -50 100 100" role="img" aria-hidden="true"><circle r="46" fill="#FDE7B0" stroke="#1E3A5F" stroke-width="3"/>`;
  for (let i = 0; i < c; i++) {
    const a0 = -Math.PI / 2 + 2 * Math.PI * i / c, a1 = a0 + 2 * Math.PI / c;
    const p = (a, r = 46) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
    if (i === marcada) s += `<path d="M0 0 L${p(a0)} A46 46 0 ${c === 1 ? 1 : 0} 1 ${p(a1)} Z" fill="#F59E0B"/>`;
    if (c > 1) s += `<line x1="0" y1="0" x2="${p(a0).split(" ")[0]}" y2="${p(a0).split(" ")[1]}" stroke="#1E3A5F" stroke-width="2.5"/>`;
  }
  return s + `</svg>`;
}
function iniciarRepartos() {
  if (!$("rp-ok")) return;
  const rep = () => {
    const p = ent("rp-p"), c = ent("rp-c");
    if (p === null || c === null || p < 1 || p > 8 || c < 2 || c > 8) { $("rp-res").innerHTML = `<p class="error">Usá entre 1 y 8 pizzas y entre 2 y 8 chicos.</p>`; $("rp-dib").innerHTML = ""; return; }
    $("rp-dib").innerHTML = Array.from({ length: p }, () => pizzaSVG(c, 0)).join("");
    const g = mcd(p, c);
    let t = `<p class="resultado">${p} : ${c} = ${FR(p, c)} de pizza para cada uno</p><ol class="pasos"><li>Cada pizza se corta en ${c} porciones iguales: cada porción es ${FR(1, c)}.</li><li>Cada chico recibe una porción de cada pizza: ${p} porciones de ${FR(1, c)}, o sea ${FR(p, c)}.</li>`;
    if (p >= c && p % c === 0) t += `<li>${FR(p, c)} = ${p / c}: a cada uno le toca${p === c ? " una pizza entera" : "n " + p / c + " pizzas enteras"}.</li>`;
    else if (p > c) t += `<li>Como ${p} &gt; ${c}, a cada uno le toca más de una pizza: ${FR(p, c)} = ${mixtoHTML(p, c)}.</li>`;
    if (g > 1 && p % c !== 0) t += `<li>${FR(p, c)} es equivalente a ${FR(p / g, c / g)}: también se podía repartir de otra manera.</li>`;
    $("rp-res").innerHTML = t + "</ol>";
  };
  $("rp-ok").onclick = rep; rep();
}

/* ---------- 2 bis. La jarra de jugo: razón y parte de un todo (Inicio) ---------- */
function jarraSVG(c, a) {   // todas las jarras se dibujan llenas: se compara la proporción, no la cantidad
  const t = c + a, H = 132, h = H / t; let s = `<svg viewBox="0 0 150 160">`;
  for (let i = 0; i < t; i++) s += `<rect x="20" y="${(144 - h * (i + 1)).toFixed(2)}" width="86" height="${h.toFixed(2)}" fill="${i < c ? "#F59E0B" : "#CFE8F7"}" stroke="#1E3A5F" stroke-width="1"/>`;
  return s + `<path d="M20 6 L20 144 L106 144 L106 6" fill="none" stroke="#1E3A5F" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path d="M106 40 H124 Q134 40 134 52 V92 Q134 104 124 104 H106" fill="none" stroke="#1E3A5F" stroke-width="4"/></svg>`;
}
function iniciarJarras() {
  if (!$("jj-res")) return;
  const vasos = n => n === 1 ? "1 vaso" : `${n} vasos`;
  let halladas = [], base = "";
  const dib = () => {
    const [ca, aa, cb, ab] = ["ca", "aa", "cb", "ab"].map(k => { const v = +$("jj-" + k).value; $(`jj-${k}v`).textContent = v; return v; });
    $("jj-da").innerHTML = jarraSVG(ca, aa); $("jj-db").innerHTML = jarraSVG(cb, ab);
    const ta = ca + aa, tb = cb + ab, m = mcm(ta, tb), x = ca * m / ta, y = cb * m / tb;
    let h = `<ul><li><b>Jarra A:</b> razón entre concentrado y agua ${FR(ca, aa)}; el concentrado es ${FR(ca, ta)} de la jarra (${vasos(ca)} de ${ta}).</li><li><b>Jarra B:</b> razón entre concentrado y agua ${FR(cb, ab)}; el concentrado es ${FR(cb, tb)} de la jarra (${vasos(cb)} de ${tb}).</li></ul>`;
    const com = ta === tb ? "" : ` Con denominador común: ${FR(x, m)} y ${FR(y, m)}.`;
    if (x === y) {
      h += `<p class="ok">✔ ¡Tienen el mismo gusto! ${ca === cb ? "Son dos jarras iguales." : `${FR(ca, aa)} y ${FR(cb, ab)} son equivalentes.`}</p>`;
      if (base !== `${ca}:${aa}`) { base = `${ca}:${aa}`; halladas = []; }
      if (ca !== cb && !halladas.includes(cb)) { halladas.push(cb); }
      if (halladas.length) h += `<p>Maneras encontradas para esta jarra A: <b>${halladas.length}</b>.</p>`;
    } else h += `<p class="resultado">Tiene más gusto la jarra ${x > y ? "A" : "B"}.</p><p>${com.trim() || `Las dos tienen ${ta} vasos: gana la que lleva más concentrado.`}</p>`;
    $("jj-res").innerHTML = h;
  };
  ["ca", "aa", "cb", "ab"].forEach(k => $("jj-" + k).addEventListener("input", dib)); dib();
}

/* ---------- 3. Muro de fracciones (página 1) ---------- */
function iniciarMuro() {
  if (!$("muro")) return;
  const DEN = [1, 2, 3, 4, 5, 6, 8, 10, 12], COL = ["#1E3A5F", "#F59E0B", "#0E7C7B", "#EF6F6C", "#2E9E5B", "#7C5CC4", "#3B82C4", "#C2410C", "#0F766E"];
  const sel = {}; let ultima = null;
  $("muro").innerHTML = DEN.map((d, k) => `<div class="fila" data-d="${d}"><span class="rot">${d === 1 ? "1" : FR(1, d)}</span><div class="piezas" style="--c:${COL[k]}">${Array.from({ length: d }, (_, i) => `<button type="button" data-i="${i + 1}" aria-label="Pintar ${i + 1} de ${d}">${d === 1 ? "1" : FR(1, d)}</button>`).join("")}</div><span class="valor"></span></div>`).join("");
  const pintar = () => {
    const filas = [...$("muro").querySelectorAll(".fila")];
    filas.forEach(f => { const d = +f.dataset.d, k = sel[d] || 0; f.querySelectorAll("button").forEach((b, i) => b.classList.toggle("on", i < k)); f.querySelector(".valor").innerHTML = k ? FR(k, d) : ""; });
    const grupos = {};
    DEN.forEach(d => { const k = sel[d] || 0; if (!k) return; const g = mcd(k, d), key = `${k / g}/${d / g}`; (grupos[key] = grupos[key] || []).push([k, d]); });
    filas.forEach(f => f.classList.remove("eq"));
    const txt = [];
    Object.entries(grupos).forEach(([key, l]) => { if (l.length > 1) { l.forEach(([, d]) => $("muro").querySelector(`.fila[data-d="${d}"]`).classList.add("eq")); txt.push(l.map(([k, d]) => FR(k, d)).join(" = ")); } });
    $("muro-res").innerHTML = txt.length ? `<p class="ok">✔ Equivalentes: ${txt.join(" · ")}</p>` : `<p>Pintá dos o más filas con el mismo largo para encontrar fracciones equivalentes.</p>`;
    if (txt.some(t => (t.match(/=/g) || []).length >= 3)) festejar("¡Muro equivalente! 🧱");
  };
  $("muro").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const d = +b.closest(".fila").dataset.d, i = +b.dataset.i;
    sel[d] = sel[d] === i ? i - 1 : i; ultima = d; pintar();
  });
  $("muro-eq").onclick = () => {
    if (!ultima || !sel[ultima]) { $("muro-res").innerHTML = `<p class="error">Primero pintá alguna pieza de una fila.</p>`; return; }
    const k = sel[ultima], d0 = ultima;
    DEN.forEach(d => { if ((k * d) % d0 === 0) sel[d] = k * d / d0; else delete sel[d]; });
    pintar();
    const no = DEN.filter(d => !sel[d]);
    if (no.length) $("muro-res").innerHTML += `<p>En las filas de ${no.map(d => d === 1 ? "1 entero" : FR(1, d)).join(", ")} no hay una cantidad entera de piezas que mida lo mismo que ${FR(k, d0)}.</p>`;
  };
  $("muro-limpiar").onclick = () => { Object.keys(sel).forEach(k => delete sel[k]); ultima = null; pintar(); };
  pintar();
}

/* ---------- 4. Simplificador con DCM (página 1) ---------- */
function divisores(n) { const l = []; for (let i = 1; i <= n; i++) if (n % i === 0) l.push(i); return l; }
function iniciarSimplificador() {
  if (!$("sp-ok")) return;
  const go = () => {
    const a = ent("sp-a"), b = ent("sp-b");
    if (a === null || b === null || a < 1 || b < 1 || a > 999 || b > 999) { $("sp-res").innerHTML = `<p class="error">Escribí números naturales entre 1 y 999.</p>`; return; }
    const g = mcd(a, b);
    let h = "";
    if (a <= 120 && b <= 120) h += `<p>Divisores de ${a}: ${divisores(a).join(", ")}<br>Divisores de ${b}: ${divisores(b).join(", ")}</p>`;
    h += `<p class="resultado">DCM(${a}; ${b}) = ${g}</p>`;
    h += g === 1 ? `<p class="ok">${FR(a, b)} ya es irreducible: el único divisor común es 1.</p>` : `<p class="resultado">${FR(a, b)} = ${FR(a + " : " + g, b + " : " + g)} = ${FR(a / g, b / g)} <span class="ok">✔ irreducible</span></p>`;
    const i0 = a / g, j0 = b / g;
    h += `<p>Algunas equivalentes (amplificando la irreducible): ${[2, 3, 4, 5].map(k => FR(i0 * k, j0 * k)).join(" = ")}</p>`;
    $("sp-res").innerHTML = h;
  };
  $("sp-ok").onclick = go; go();
}

/* ---------- 5. ¿Son equivalentes? (página 1) ---------- */
function iniciarParesEq() {
  if (!$("pe-enun")) return;
  let par, pts = 0, resp = false;
  const nuevo = () => {
    const d = al(2, 9), n = al(1, d - 1), k1 = al(1, 4), k2 = al(2, 5);
    let c = n * k2, e = d * k2;
    if (Math.random() < .5) { if (Math.random() < .5) c += 1; else e += 1; }
    par = [n * k1, d * k1, c, e]; resp = false;
    $("pe-enun").innerHTML = `${FR(par[0], par[1])} y ${FR(par[2], par[3])}`; $("pe-fb").innerHTML = "";
  };
  const contestar = dice => {
    if (resp) return; resp = true;
    const [a, b, c, d] = par, eq = a * d === b * c;
    const exp = `${a} · ${d} = ${a * d} y ${b} · ${c} = ${b * c}`;
    if (dice === eq) { pts++; $("pe-pts").textContent = `Aciertos: ${pts}`; $("pe-fb").innerHTML = `<span class="ok">✔ ¡Correcto! ${exp}.</span>`; if (pts % 5 === 0) festejar(FRASES[al(0, FRASES.length - 1)]); }
    else $("pe-fb").innerHTML = `<span class="error">✘ Revisá: ${exp}, ${eq ? "son iguales: SÍ son equivalentes" : "son distintos: NO son equivalentes"}.</span>`;
  };
  $("pe-si").onclick = () => contestar(true); $("pe-no").onclick = () => contestar(false); $("pe-otro").onclick = nuevo; nuevo();
}

/* ---------- 6. Comparador (página 2) ---------- */
function iniciarComparador() {
  if (!$("cp-ok")) return;
  const go = () => {
    const a = ent("cp-a"), b = ent("cp-b"), c = ent("cp-c"), d = ent("cp-d");
    if ([a, b, c, d].some(v => v === null) || a < 0 || c < 0 || b < 1 || d < 1 || b > 99 || d > 99 || a > 99 || c > 99) { $("cp-res").innerHTML = `<p class="error">Usá numeradores de 0 a 99 y denominadores de 1 a 99.</p>`; return; }
    const m = mcm(b, d), x = a * m / b, y = c * m / d, s = x < y ? "&lt;" : x > y ? "&gt;" : "=";
    let h = `<p>Denominador común: MCM(${b}; ${d}) = ${m}</p>`;
    h += `<p>${FR(a, b)} = ${FR(x, m)} &nbsp; y &nbsp; ${FR(c, d)} = ${FR(y, m)}</p>`;
    h += `<p class="resultado">${FR(a, b)} ${s} ${FR(c, d)}</p>`;
    const max = Math.max(1, Math.ceil(a / b), Math.ceil(c / d)), ancho = v => Math.min(100, v / max * 100).toFixed(1);
    if (m <= 60) h += `<div style="max-width:560px"><div style="height:26px;background:#fff;border:2px solid var(--navy);border-radius:8px;overflow:hidden;margin:6px 0"><div style="height:100%;width:${ancho(a / b)}%;background:var(--naranja)"></div></div><div style="height:26px;background:#fff;border:2px solid var(--navy);border-radius:8px;overflow:hidden;margin:6px 0"><div style="height:100%;width:${ancho(c / d)}%;background:var(--teal)"></div></div><p class="ley"><span><i style="background:var(--naranja)"></i>${FR(a, b)}</span><span><i style="background:var(--teal)"></i>${FR(c, d)}</span>${max > 1 ? "<span>(la barra completa vale " + max + ")</span>" : "<span>(la barra completa vale 1)</span>"}</p></div>`;
    $("cp-res").innerHTML = h;
  };
  $("cp-ok").onclick = go; go();
}

/* ---------- 7. Juego de la recta para arrastrar (página 2) ---------- */
function iniciarRectaJuego() {
  if (!$("rj-svg")) return;
  const NIV = {
    1: { max: 1, dens: [2, 3, 4], marcas: true },
    2: { max: 2, dens: [2, 3, 4, 5, 6, 8], marcas: true },
    3: { max: 2, dens: [2, 3, 4, 6, 8, 12], marcas: false },
  };
  const W = 640, X0 = 40, X1 = 600, Y = 70;
  let nivel = 1, aciertos = 0, obj, pos, paso, intentos = 0, bloq = false;
  const xDe = v => X0 + (X1 - X0) * v / NIV[nivel].max;
  const vDe = x => (x - X0) / (X1 - X0) * NIV[nivel].max;
  function nuevo() {
    const L = NIV[nivel], d = L.dens[al(0, L.dens.length - 1)];
    let n; do { n = al(1, d * L.max - 1); } while (n % d === 0);
    obj = [n, d]; intentos = 0; bloq = false;
    paso = L.marcas ? 1 / d : 1 / 24; pos = 0;
    $("rj-obj").innerHTML = FR(n, d) + (n > d ? ` <span style="font-size:.9rem;color:var(--gris)">(= ${mixtoHTML(n, d)})</span>` : "");
    $("rj-fb").innerHTML = ""; dibujar();
    $("rj-nivel").textContent = `Nivel ${nivel}`; $("rj-estrellas").textContent = "★".repeat(aciertos) + "☆".repeat(5 - aciertos);
  }
  function dibujar() {
    const L = NIV[nivel], d = obj[1];
    let s = `<svg viewBox="0 0 ${W} 130" aria-hidden="false" role="group" aria-label="Recta numérica">`;
    s += `<line x1="${X0 - 15}" y1="${Y}" x2="${X1 + 22}" y2="${Y}" stroke="#1E3A5F" stroke-width="4" stroke-linecap="round"/><path d="M${X1 + 22} ${Y - 8} L${X1 + 36} ${Y} L${X1 + 22} ${Y + 8} Z" fill="#1E3A5F"/>`;
    if (L.marcas) for (let i = 0; i <= d * L.max; i++) { const x = xDe(i / d); s += `<line x1="${x}" y1="${Y - 9}" x2="${x}" y2="${Y + 9}" stroke="#1E3A5F" stroke-width="2"/>`; }
    for (let u = 0; u <= L.max; u++) { const x = xDe(u); s += `<line x1="${x}" y1="${Y - 16}" x2="${x}" y2="${Y + 16}" stroke="#1E3A5F" stroke-width="4"/><text x="${x}" y="${Y + 44}" text-anchor="middle" font-size="24" font-weight="800" fill="#1E3A5F" font-family="Nunito,sans-serif">${u}</text>`; }
    s += `<g class="marcador-r" id="rj-m" tabindex="0" role="slider" aria-label="Punto a ubicar" aria-valuemin="0" aria-valuemax="${L.max}" aria-valuenow="${pos.toFixed(3)}" transform="translate(${xDe(pos)},${Y})"><circle r="15" fill="#F59E0B" stroke="#1E3A5F" stroke-width="3"/><path d="M0 -17 L-8 -30 L8 -30 Z" fill="#F59E0B" stroke="#1E3A5F" stroke-width="2"/></g>`;
    s += `<g id="rj-sol"></g></svg>`;
    $("rj-svg").innerHTML = s; enganchar(); mostrarPos();
  }
  function mostrarPos() {
    const L = NIV[nivel];
    if (nivel === 1) { const k = Math.round(pos / paso); $("rj-pos").innerHTML = `· el punto está en ${k === 0 ? "0" : FR(k, obj[1])}`; }
    else $("rj-pos").textContent = L.marcas ? "· contá las partes desde el 0" : "· sin marcas: ¡calculá a ojo!";
  }
  function mover(v) {
    const L = NIV[nivel]; v = Math.max(0, Math.min(L.max, Math.round(v / paso) * paso)); pos = v;
    const m = $("rj-m"); m.setAttribute("transform", `translate(${xDe(pos)},${Y})`); m.setAttribute("aria-valuenow", pos.toFixed(3)); mostrarPos();
  }
  function enganchar() {
    const svg = $("rj-svg").querySelector("svg"), m = $("rj-m"); let arr = false;
    const aX = e => { const r = svg.getBoundingClientRect(); return (e.clientX - r.left) * W / r.width; };
    m.addEventListener("pointerdown", e => { arr = true; m.setPointerCapture(e.pointerId); m.style.cursor = "grabbing"; });
    m.addEventListener("pointermove", e => { if (arr) mover(vDe(aX(e))); });
    m.addEventListener("pointerup", () => { arr = false; m.style.cursor = "grab"; });
    svg.addEventListener("click", e => { if (e.target.closest("#rj-m")) return; mover(vDe(aX(e))); });
    m.addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowUp") { mover(pos + paso); e.preventDefault(); } if (e.key === "ArrowLeft" || e.key === "ArrowDown") { mover(pos - paso); e.preventDefault(); } });
  }
  function comprobar() {
    const [n, d] = obj, v = n / d, L = NIV[nivel], tol = L.marcas ? 1e-9 : 1 / 24 + 1e-9;
    if (bloq) return; const sol = $("rj-sol"); intentos++;
    if (Math.abs(pos - v) <= tol) {
      sol.innerHTML = `<line x1="${xDe(v)}" y1="${Y - 22}" x2="${xDe(v)}" y2="${Y + 22}" stroke="#2E9E5B" stroke-width="4"/>`;
      bloq = true; aciertos++; $("rj-estrellas").textContent = "★".repeat(aciertos) + "☆".repeat(5 - aciertos);
      if (aciertos >= 5) {
        if (nivel < 3) { festejar(`¡Nivel ${nivel} superado! 🚀`); $("rj-fb").innerHTML = `<span class="ok">✔ ¡Superaste el nivel ${nivel}! Ahora, nivel ${nivel + 1}.</span>`; nivel++; aciertos = 0; setTimeout(nuevo, 1500); }
        else { festejar("¡Campeona o campeón de la recta! 🏆"); $("rj-fb").innerHTML = `<span class="ok">🏆 ¡Completaste los tres niveles! Podés volver a empezar cuando quieras.</span>`; }
      } else { $("rj-fb").innerHTML = `<span class="ok">✔ ¡Bien! ${FR(n, d)} está ahí${L.marcas ? "" : " (con una tolerancia muy chiquita)"}.</span>`; setTimeout(nuevo, 1200); }
    } else {
      const pista = pos < v ? "Te quedaste corto: movelo hacia la derecha." : "Te pasaste: movelo hacia la izquierda.";
      $("rj-fb").innerHTML = `<span class="error">✘ ${pista}</span> Pista: dividí cada unidad en ${d} partes iguales y contá ${n}.`;
      if (intentos >= 3) { sol.innerHTML = `<line x1="${xDe(v)}" y1="${Y - 22}" x2="${xDe(v)}" y2="${Y + 22}" stroke="#EF6F6C" stroke-width="4" stroke-dasharray="5 4"/>`; $("rj-fb").innerHTML += " La línea roja muestra el lugar correcto."; }
    }
  }
  $("rj-comp").onclick = comprobar; $("rj-saltar").onclick = nuevo; $("rj-reiniciar").onclick = () => { nivel = 1; aciertos = 0; nuevo(); };
  nuevo();
}

/* ---------- 8. Una fracción en el medio (página 2) ---------- */
function iniciarEnMedio() {
  if (!$("em-enun")) return;
  let A, B;
  const nuevo = () => {
    const d = al(3, 9); let n = al(1, d - 2); const g = mcd(n, d);
    A = [n / g, d / g]; const d2 = al(2, 8); let n2;
    do { n2 = al(1, d2); } while (n2 / d2 <= A[0] / A[1] + 1e-9 || n2 / d2 > 1);
    const g2 = mcd(n2, d2); B = [n2 / g2, d2 / g2];
    $("em-enun").innerHTML = `${FR(A[0], A[1])} &lt; ? &lt; ${B[1] === 1 ? B[0] : FR(B[0], B[1])}`; $("em-fb").innerHTML = ""; $("em-n").value = ""; $("em-d").value = "";
  };
  $("em-ver").onclick = () => {
    const n = ent("em-n"), d = ent("em-d");
    if (n === null || d === null || n < 0 || d < 1) { $("em-fb").innerHTML = `<span class="error">Escribí una fracción con numerador natural y denominador mayor que 0.</span>`; return; }
    const ok1 = n * A[1] > A[0] * d, ok2 = n * B[1] < B[0] * d;
    if (ok1 && ok2) { $("em-fb").innerHTML = `<span class="ok">✔ ¡Sí! ${FR(n, d)} está entre las dos.</span>`; festejar(FRASES[al(0, FRASES.length - 1)]); }
    else {
      const m = mcm(A[1], B[1]) * 2, x = A[0] * m / A[1], y = B[0] * m / B[1];
      $("em-fb").innerHTML = `<span class="error">✘ ${FR(n, d)} ${ok1 ? "es mayor o igual que " + (B[1] === 1 ? B[0] : FR(B[0], B[1])) : "es menor o igual que " + FR(A[0], A[1])}.</span> Pista: pasá las dos a denominador ${m}: ${FR(x, m)} y ${FR(y, m)}.`;
    }
  };
  $("em-otro").onclick = nuevo; nuevo();
}

/* ---------- 9. Convertidor (página 3) ---------- */
function decimalHTML(n, d) {  // división larga con detección de período
  const e = Math.floor(n / d); let r = n % d; const vistos = {}, dig = [];
  while (r !== 0 && !(r in vistos) && dig.length < 40) { vistos[r] = dig.length; r *= 10; dig.push(Math.floor(r / d)); r %= d; }
  if (r === 0) return { html: dig.length ? `${e},${dig.join("")}` : `${e}`, tipo: "finita" };
  if (dig.length >= 40) return { html: `${e},${dig.join("")}…`, tipo: "larga" };
  const i = vistos[r], ante = dig.slice(0, i).join(""), per = dig.slice(i).join("");
  return { html: `${e},${ante}<span class="periodo">${per}</span> (es decir, ${e},${ante}${per}${per}${per.length < 3 ? per : ""}…)`, tipo: ante ? "periódica mixta" : "periódica pura", per };
}
function iniciarConvertidor() {
  if (!$("cv-ok")) return;
  const go = () => {
    const a = ent("cv-a"), b = ent("cv-b");
    if (a === null || b === null || a < 0 || b < 1 || a > 9999 || b > 999) { $("cv-res").innerHTML = `<p class="error">Usá un numerador entre 0 y 9 999 y un denominador entre 1 y 999.</p>`; return; }
    const g = mcd(a, b) || 1, dec = decimalHTML(a, b);
    let h = `<ol class="pasos">`;
    h += `<li>Irreducible: ${g > 1 ? `DCM(${a}; ${b}) = ${g} → ${FR(a, b)} = ${FR(a / g, b / g)}` : `${FR(a, b)} ya es irreducible`}.</li>`;
    h += `<li>${a < b ? `Es <b>propia</b> (menor que 1).` : a === b ? "Es igual a 1." : `Es <b>impropia</b>: ${a} : ${b} da cociente ${Math.floor(a / b)} y resto ${a % b}, entonces ${FR(a, b)} = ${mixtoHTML(a, b)}.`}</li>`;
    h += `<li>Expresión decimal: ${a} : ${b} = <b>${dec.html}</b> (${dec.tipo === "finita" ? "expresión decimal finita" : dec.tipo === "larga" ? "la división sigue: mostramos 40 cifras" : `expresión ${dec.tipo}: el período es ${dec.per}`}).</li></ol>`;
    $("cv-res").innerHTML = h;
  };
  $("cv-ok").onclick = go; go();
  const dc = () => {
    const s = String($("dc-x").value).trim().replace(".", ",");
    if (!/^\d{1,4}(,\d{1,4})?$/.test(s)) { $("dc-res").innerHTML = `<p class="error">Escribí un decimal como 0,45 o 1,5 (hasta 4 cifras después de la coma).</p>`; return; }
    const [e, f = ""] = s.split(","), den = 10 ** f.length, num = Number(e) * den + Number(f || 0), g = mcd(num, den) || 1;
    $("dc-res").innerHTML = `<p class="resultado">${s} = ${f.length ? FR(mil(num), mil(den)) : num}${g > 1 && f.length ? ` = ${den / g === 1 ? num / g : FR(mil(num / g), mil(den / g))}` : ""} ${f.length ? `<span style="font-size:.95rem;color:var(--gris);font-weight:600">(${f.length} cifra${f.length > 1 ? "s" : ""} decimal${f.length > 1 ? "es" : ""} → denominador ${mil(den)}${g > 1 ? `; simplificamos por ${g}` : ""})</span>` : ""}</p>`;
  };
  $("dc-ok").onclick = dc; dc();
}

/* ---------- 10. Tarjetas de repaso (página 3) ---------- */
const TARJETAS = [
  ["¿Qué indica el denominador?", "En cuántas partes iguales se dividió el entero."],
  ["¿Qué indica el numerador?", "Cuántas de esas partes iguales se toman."],
  [`3 pizzas entre 4 chicos: ¿cuánto le toca a cada uno?`, `${FR(3, 4)} de pizza (3 : 4).`],
  [`¿${FR(4, 6)} y ${FR(6, 9)} son equivalentes?`, `Sí: 4 · 9 = 36 = 6 · 6. Las dos son ${FR(2, 3)}.`],
  [`Fracción irreducible de ${FR(18, 24)}`, `${FR(3, 4)} (dividimos por el DCM, que es 6).`],
  [`${FR(17, 5)} como número mixto`, `3 ${FR(2, 5)} (17 : 5 da 3 y resto 2).`],
  [`2 ${FR(3, 4)} como fracción`, `${FR(11, 4)} (2 · 4 + 3 = 11).`],
  [`¿Cuál es mayor: ${FR(2, 5)} o ${FR(2, 7)}?`, `${FR(2, 5)}: con igual numerador, los quintos son más grandes que los séptimos.`],
  [`Ordená: ${FR(2, 3)}, ${FR(3, 4)}, ${FR(7, 12)}`, `${FR(7, 12)} < ${FR(2, 3)} < ${FR(3, 4)} (en doceavos: 7, 8 y 9).`],
  [`¿En cuántas partes divido la unidad para ubicar ${FR(1, 2)} y ${FR(3, 4)}?`, "En 4 partes (el MCM de 2 y 4)."],
  [`Expresión decimal de ${FR(3, 4)}`, "0,75"],
  ["0,25 como fracción irreducible", `${FR(25, 100)} = ${FR(1, 4)}`],
  [`¿${FR(1, 3)} tiene expresión decimal finita?`, "No: 1 : 3 = 0,333… es periódica (el 3 se repite)."],
  ["¿Por qué un pedazo de una pizza mal cortada no es un tercio?", "Porque para hablar de fracciones las partes tienen que ser iguales."],
];
function iniciarTarjetas() {
  if (!$("fc-tar")) return;
  let mazo, i, sabidas;
  const mostrar = () => {
    const t = $("fc-tar"); t.classList.remove("girada");
    if (!mazo.length) { $("fc-frente").innerHTML = `🎉 ¡Terminaste el mazo!<small>Sabías ${sabidas} de ${TARJETAS.length}. Tocá \"Mezclar de nuevo\" para repasar otra vez.</small>`; $("fc-dorso").innerHTML = "¡Excelente repaso!"; $("fc-prog").textContent = ""; festejar("¡Mazo completo! 🃏"); return; }
    const [p, r] = mazo[0];
    setTimeout(() => { $("fc-frente").innerHTML = `<span>${p}</span><small>Tocá para ver la respuesta</small>`; $("fc-dorso").innerHTML = `<span>${r}</span>`; }, 150);
    $("fc-prog").textContent = `Quedan ${mazo.length} tarjetas · sabidas: ${sabidas}`;
  };
  const girar = () => { if (mazo.length) $("fc-tar").classList.toggle("girada"); };
  const empezar = () => { mazo = mezclar(TARJETAS.slice()); sabidas = 0; mostrar(); };
  $("fc-tar").onclick = girar;
  $("fc-tar").onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); girar(); } };
  $("fc-si").onclick = () => { if (!mazo.length) return; mazo.shift(); sabidas++; mostrar(); };
  $("fc-no").onclick = () => { if (!mazo.length) return; mazo.push(mazo.shift()); mostrar(); };
  $("fc-mezclar").onclick = empezar;
  empezar();
}

function iniciarTema() {
  iniciarConstructor(); iniciarRepartos(); iniciarJarras(); iniciarMuro(); iniciarSimplificador(); iniciarParesEq();
  iniciarComparador(); iniciarRectaJuego(); iniciarEnMedio(); iniciarConvertidor(); iniciarTarjetas();
}
