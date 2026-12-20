/* tema.js · Potencias del viento (6° año CUP) · simuladores del tema
   Notación: fracciones apiladas con <span class="fr">, raíces en MathML (msqrt / mroot), potencias con superíndice real. */
const SUP = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻" };
const sup = n => String(n).split("").map(c => SUP[c] || c).join("");
const menos = t => String(t).replace(/-/g, "−");
const FR = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
const MT = t => `<mtext>${t}</mtext>`;
const RAD = (rad, idx) => `<math class="mat" display="inline" displaystyle="true">${(!idx || idx == 2) ? `<msqrt><mrow>${MT(rad)}</mrow></msqrt>` : `<mroot><mrow>${MT(rad)}</mrow><mn>${idx}</mn></mroot>`}</math>`;
const POT = (b, m, n) => `<span class="potfr">${b}<sup>${FR(menos(m), n)}</sup></span>`;
const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const entero = (id, min, max) => { const v = Number(document.getElementById(id).value); return Number.isInteger(v) && v >= min && v <= max ? v : null; };
const num = q => fmt(q);
// fracción simplificada n/d (d > 0) en HTML
function fracHTML(n, d) {
  if (d < 0) { n = -n; d = -d; }
  const g = mcd(n, d) || 1; n /= g; d /= g;
  if (d === 1) return menos(num(n));
  return (n < 0 ? "−" : "") + FR(num(Math.abs(n)), num(d));
}

function iniciarTema() {
  /* ---------- Inicio: simulador de potencia eólica ---------- */
  const evV = document.getElementById("ev-v");
  if (evV) {
    let vRef = null;
    const pintar = () => {
      const v = Number(evV.value), A = Number(document.getElementById("ev-a").value);
      document.getElementById("ev-vtxt").textContent = v;
      const res = document.getElementById("ev-res");
      if (!(A > 0 && A <= 20000)) { res.innerHTML = '<span class="error">Escribí un área entre 1 y 20 000 m².</span>'; return; }
      const P = 0.6 * A * v ** 3;
      res.innerHTML = `P = 0,6 · ${fmt(A)} · ${v}³ = <b>${fmt(Math.round(P))} W</b>` + (P >= 1e6 ? ` ≈ ${(P / 1e6).toLocaleString("es-AR", { maximumFractionDigits: 2 })} MW` : "");
      document.getElementById("ev-barra").style.width = Math.min(100, (v / 25) ** 3 * 100) + "%";
      const comp = document.getElementById("ev-comp");
      if (vRef !== null && vRef !== v) {
        const r = (v / vRef) ** 3;
        comp.innerHTML = `Antes: ${vRef} m/s · ahora: ${v} m/s. La velocidad se multiplicó por ${fracHTML(v, vRef)} y la potencia por (${fracHTML(v, vRef)})³ = <b>${r >= 1 ? fmt(Math.round(r * 1000) / 1000) : fracHTML(v ** 3, vRef ** 3)}</b>.`;
      } else comp.textContent = "Tocá \"Duplicar la velocidad\" o \"Velocidad a la mitad\" para comparar.";
    };
    evV.addEventListener("input", () => { vRef = null; pintar(); });
    document.getElementById("ev-a").addEventListener("input", pintar);
    document.getElementById("ev-doble").onclick = () => { const v = Number(evV.value); if (v * 2 > 25) { document.getElementById("ev-comp").textContent = "El doble supera los 25 m/s del deslizador: elegí una velocidad menor."; return; } vRef = v; evV.value = v * 2; pintar(); };
    document.getElementById("ev-mitad").onclick = () => { const v = Number(evV.value); if (v % 2) { document.getElementById("ev-comp").textContent = "Elegí una velocidad par para poder dividirla por 2."; return; } vRef = v; evV.value = v / 2; pintar(); };
    pintar();
  }

  /* ---------- Potencias: laboratorio de exponentes ---------- */
  const labBtn = document.getElementById("lab-calc");
  if (labBtn) {
    labBtn.onclick = () => {
      const n = entero("lab-n", -20, 20), d = entero("lab-d", 1, 20), e = entero("lab-e", -6, 6), out = document.getElementById("lab-res");
      if (n === null || d === null || e === null) { out.innerHTML = '<p class="error">Usá enteros: numerador entre −20 y 20, denominador entre 1 y 20 y exponente entre −6 y 6.</p>'; return; }
      if (n === 0 && e <= 0) { out.innerHTML = '<p class="error">Con base 0, el exponente tiene que ser positivo: 0⁰ y las potencias negativas de 0 no están definidas.</p>'; return; }
      const base = d === 1 ? menos(n) : fracHTML(n, d);
      const baseP = (n < 0 || d !== 1) ? `(${base})` : base;
      const pasos = [];
      if (e === 0) pasos.push(`${baseP}⁰ = 1 (todo número distinto de 0 elevado a 0 da 1)`);
      else {
        let nn = n, dd = d, ee = e;
        if (e < 0) { pasos.push(`Exponente negativo: se invierte la base y el exponente cambia de signo → ${baseP}${sup(e)} = (${fracHTML(d, n)})${sup(-e)}`); [nn, dd] = [d, n]; ee = -e; if (dd < 0) { nn = -nn; dd = -dd; } }
        const rn = nn ** ee, rd = dd ** ee;
        if (dd !== 1) pasos.push(`Distributiva respecto del cociente: ${FR(menos(nn < 0 ? "(" + nn + ")" : nn) + sup(ee), dd + sup(ee))} = ${FR(menos(num(rn)), num(rd))}`);
        else pasos.push(`${menos(nn < 0 ? "(" + nn + ")" : nn)}${sup(ee)} = ${menos(num(rn))}`);
        if (nn < 0) pasos.push(ee % 2 === 0 ? "Base negativa con exponente par: el resultado es positivo." : "Base negativa con exponente impar: el resultado es negativo.");
        pasos.push(`Resultado: <b>${fracHTML(rn, rd)}</b>`);
      }
      out.innerHTML = `<p class="resultado">${baseP}${sup(e)}</p><ol class="pasos">${pasos.map(p => `<li>${p}</li>`).join("")}</ol>`;
    };
    labBtn.click();
  }

  /* ---------- Potencias: ¿qué propiedad se usó? ---------- */
  const qpEn = document.getElementById("qp-enun");
  if (qpEn) {
    const PROPS = ["Producto de igual base", "Cociente de igual base", "Potencia de potencia", "Distributiva", "Exponente negativo"];
    const gen = [
      () => { const b = al(2, 9), m = al(2, 6), n = al(2, 6); return [`${b}${sup(m)} · ${b}${sup(n)} = ${b}${sup(m + n)}`, 0]; },
      () => { const b = al(2, 9), n = al(2, 5), m = n + al(1, 5); return [`${FR(b + sup(m), b + sup(n))} = ${b}${sup(m - n)}`, 1]; },
      () => { const b = al(2, 9), m = al(2, 5), n = al(2, 4); return [`(${b}${sup(m)})${sup(n)} = ${b}${sup(m * n)}`, 2]; },
      () => { const a = al(2, 7), b = al(2, 7), n = al(2, 4); return [`(${a} · ${b})${sup(n)} = ${a}${sup(n)} · ${b}${sup(n)}`, 3]; },
      () => { const b = al(2, 9), n = al(2, 4); return [`${b}${sup(-n)} = ${FR(1, b + sup(n))}`, 4]; },
    ];
    let racha = 0, actual = null;
    const nueva = () => {
      actual = gen[al(0, gen.length - 1)]();
      qpEn.innerHTML = actual[0];
      document.getElementById("qp-fb").textContent = "";
      document.getElementById("qp-ops").innerHTML = PROPS.map((p, i) => `<button class="btn sec" data-i="${i}">${p}</button>`).join("");
      document.querySelectorAll("#qp-ops button").forEach(b => b.onclick = () => {
        const ok = Number(b.dataset.i) === actual[1], fb = document.getElementById("qp-fb");
        if (ok) { racha++; fb.innerHTML = `<span class="ok">✔ ¡Correcto! Racha: ${racha}</span>`; if (racha % 5 === 0) festejar(`¡${racha} seguidas! 🔥`); setTimeout(nueva, 900); }
        else { racha = 0; fb.innerHTML = `<span class="error">✘ No es esa. Mirá la tabla de propiedades y volvé a intentar.</span>`; }
      });
    };
    document.getElementById("qp-otra").onclick = nueva;
    nueva();
  }

  /* ---------- Raíces: conversor potencia ↔ raíz ---------- */
  const cvBtn = document.getElementById("cv-calc");
  if (cvBtn) {
    cvBtn.onclick = () => {
      const a = entero("cv-a", 1, 100000), m = entero("cv-m", -9, 9), n = entero("cv-n", 1, 9), out = document.getElementById("cv-res");
      if (a === null || m === null || n === null || m === 0) { out.innerHTML = '<p class="error">Usá una base natural entre 1 y 100 000, un numerador entero entre −9 y 9 (distinto de 0) y un denominador entre 1 y 9.</p>'; return; }
      const g = mcd(m, n), ms = m / g, ns = n / g;
      const raizA = Math.round(a ** (1 / ns)), exacta = raizA ** ns === a;
      const pasos = [`${POT(a, m, n)} = ${RAD(a + sup(m), n)}${n === 1 ? " (con índice 1 no hay raíz)" : ""}`];
      if (g > 1) pasos.push(`Se simplifica el exponente: ${FR(menos(m), n)} = ${FR(menos(ms), ns)}, entonces ${POT(a, ms, ns)}`);
      if (exacta) {
        pasos.push(`Conviene calcular primero la raíz: ${RAD(a, ns)} = ${raizA}`);
        const v = Math.abs(ms);
        pasos.push(`Luego la potencia: ${raizA}${sup(v)} = ${fmt(raizA ** v)}` + (ms < 0 ? ` y, como el exponente es negativo, se invierte: ${FR(1, fmt(raizA ** v))}` : ""));
        out.innerHTML = `<ol class="pasos">${pasos.map(p => `<li>${p}</li>`).join("")}</ol><p class="resultado">Resultado exacto: <b>${ms < 0 ? FR(1, fmt(raizA ** -ms)) : fmt(raizA ** ms)}</b></p>`;
      } else {
        const val = a ** (m / n);
        pasos.push(`${a} no es una potencia ${ns === 2 ? "cuadrada" : "de exponente " + ns} perfecta: el resultado es irracional (o no entero). Con calculadora: ≈ ${val.toLocaleString("es-AR", { maximumFractionDigits: 4 })}`);
        out.innerHTML = `<ol class="pasos">${pasos.map(p => `<li>${p}</li>`).join("")}</ol>`;
      }
    };
    cvBtn.click();
  }

  /* ---------- Raíces: extractor de factores ---------- */
  const exBtn = document.getElementById("ex-calc");
  if (exBtn) {
    exBtn.onclick = () => {
      const n = entero("ex-n", 1, 1000000), i = Number(document.getElementById("ex-i").value), out = document.getElementById("ex-res");
      if (n === null) { out.innerHTML = '<p class="error">Escribí un número natural entre 1 y 1 000 000.</p>'; return; }
      const f = {}; let r = n;
      for (let p = 2; p * p <= r; p++) while (r % p === 0) { f[p] = (f[p] || 0) + 1; r /= p; }
      if (r > 1) f[r] = (f[r] || 0) + 1;
      let afuera = 1, adentro = 1;
      const desc = Object.entries(f).map(([p, e]) => `${p}${e > 1 ? sup(e) : ""}`).join(" · ") || "1";
      Object.entries(f).forEach(([p, e]) => { afuera *= Number(p) ** Math.floor(e / i); adentro *= Number(p) ** (e % i); });
      const pasos = [`Factorizamos: ${fmt(n)} = ${desc}`, `Por cada grupo de ${i} factores iguales sale uno fuera de la raíz (distributiva y simplificación).`];
      const res = adentro === 1 ? fmt(afuera) : `${afuera === 1 ? "" : fmt(afuera)}${RAD(fmt(adentro), i)}`;
      pasos.push(`${RAD(fmt(n), i)} = <b>${res}</b>` + (afuera === 1 ? " (no hay factores para extraer)" : ""));
      out.innerHTML = `<ol class="pasos">${pasos.map(p => `<li>${p}</li>`).join("")}</ol>`;
    };
    exBtn.click();
  }

  /* ---------- Racionalizar: paso a paso ---------- */
  const raBtn = document.getElementById("ra-calc");
  if (raBtn) {
    const tipo = document.getElementById("ra-tipo");
    const vista = () => {
      const t = tipo.value, a = document.getElementById("ra-a").value || "a", b = document.getElementById("ra-b").value || "b", c = document.getElementById("ra-c").value || "c";
      document.getElementById("ra-wc").style.display = t === "m" ? "none" : "";
      document.getElementById("ra-vista").innerHTML = FR(a, t === "m" ? RAD(b) : `${RAD(b)} ${t === "s" ? "+" : "−"} ${c}`);
    };
    ["ra-tipo", "ra-a", "ra-b", "ra-c"].forEach(id => document.getElementById(id).addEventListener("input", vista));
    raBtn.onclick = () => {
      vista();
      const t = tipo.value, a = entero("ra-a", 1, 999), b = entero("ra-b", 2, 999), c = entero("ra-c", 1, 99), out = document.getElementById("ra-res");
      if (a === null || b === null || (t !== "m" && c === null)) { out.innerHTML = '<p class="error">Usá naturales: a entre 1 y 999, b entre 2 y 999 y c entre 1 y 99.</p>'; return; }
      const rb = Math.round(b ** 0.5);
      if (rb * rb === b) { out.innerHTML = `<p class="clave">${RAD(b)} = ${rb} es un número entero: el denominador ya es racional y no hace falta racionalizar.</p>`; return; }
      // extraemos factores de b: b = k² · r
      let k = 1, r = b; for (let p = 2; p * p <= r; p++) while (r % (p * p) === 0) { k *= p; r /= p * p; }
      const raiz = (k > 1 ? k : "") + RAD(r);
      const pasos = [];
      if (t === "m") {
        if (k > 1) pasos.push(`Primero extraemos factores: ${RAD(b)} = ${raiz}`);
        pasos.push(`Multiplicamos numerador y denominador por ${RAD(r)}: ${FR(a + " · " + RAD(r), raiz + " · " + RAD(r))} = ${FR(a + RAD(r), (k * r))}`);
        const g = mcd(a, k * r), na = a / g, de = k * r / g;
        const numer = (na === 1 ? "" : na) + RAD(r);
        pasos.push(`Simplificamos: <b>${de === 1 ? numer : FR(numer, de)}</b>`);
      } else {
        const s = t === "s" ? 1 : -1, conj = `${RAD(b)} ${s === 1 ? "−" : "+"} ${c}`, den = b - c * c;
        pasos.push(`El conjugado de ${RAD(b)} ${s === 1 ? "+" : "−"} ${c} es ${conj}.`);
        pasos.push(`Multiplicamos arriba y abajo por el conjugado: ${FR(`${a}(${conj})`, `(${RAD(b)})² − ${c}²`)} = ${FR(`${a}(${conj})`, menos(den))}`);
        const g = mcd(a, den), na = a / g, de = den / g, sg = de < 0 ? -1 : 1;
        const sgB = s === 1 ? "−" : "+";
        let resultado;
        if (Math.abs(de) === 1) resultado = sg * na === 1 ? `${RAD(b)} ${sgB} ${c}` : sg * na === -1 ? `−${RAD(b)} ${s === 1 ? "+" : "−"} ${c}` : `${menos(sg * na)}(${conj})`;
        else resultado = (sg < 0 ? "−" : "") + FR(na === 1 ? conj : `${na}(${conj})`, Math.abs(de));
        pasos.push(`Simplificamos: <b>${resultado}</b>`);
      }
      out.innerHTML = `<ol class="pasos">${pasos.map(p => `<li>${p}</li>`).join("")}</ol>`;
    };
    raBtn.click();
  }

  /* ---------- Detective de errores ---------- */
  const deCaso = document.getElementById("de-caso");
  if (deCaso) {
    const CASOS = [
      { t: `Calcular (3²)³ · 3${sup(-4)}`, p: [`(3²)³ · 3${sup(-4)} = 3⁵ · 3${sup(-4)}`, `= 3¹`, `= 3`], e: 0, x: "En la potencia de potencia los exponentes se <b>multiplican</b>: (3²)³ = 3⁶. Entonces 3⁶ · 3⁻⁴ = 3² = 9." },
      { t: `Calcular ${RAD("16 + 9")}`, p: [`${RAD("16 + 9")} = ${RAD(16)} + ${RAD(9)}`, `= 4 + 3`, `= 7`], e: 0, x: `La radicación no es distributiva respecto de la suma. Correcto: ${RAD("16 + 9")} = ${RAD(25)} = 5.` },
      { t: `Calcular 5${sup(-2)} · 5⁰`, p: [`5${sup(-2)} · 5⁰ = 5${sup(-2)} · 1`, `= 5${sup(-2)}`, `= −25`], e: 2, x: `El exponente negativo indica el inverso, no el signo: 5⁻² = ${FR(1, 25)}.` },
      { t: `Calcular ${RAD(50)} + ${RAD(8)}`, p: [`${RAD(50)} + ${RAD(8)} = 5${RAD(2)} + 2${RAD(2)}`, `= 7${RAD(4)}`, `= 14`], e: 1, x: `Al sumar radicales semejantes se suman los coeficientes y el radical se conserva: 5${RAD(2)} + 2${RAD(2)} = 7${RAD(2)}.` },
      { t: `Racionalizar ${FR(6, RAD(3))}`, p: [`${FR(6, RAD(3))} = ${FR("6 · " + RAD(3), RAD(3) + " · " + RAD(3))}`, `= ${FR("6" + RAD(3), 9)}`, `= ${FR("2" + RAD(3), 3)}`], e: 1, x: `${RAD(3)} · ${RAD(3)} = 3, no 9. Correcto: ${FR("6" + RAD(3), 3)} = 2${RAD(3)}.` },
      { t: `Calcular ${POT(8, 2, 3)}`, p: [`${POT(8, 2, 3)} = ${FR("8 · 2", 3)}`, `= ${FR(16, 3)}`], e: 0, x: `El exponente fraccionario indica una raíz: ${POT(8, 2, 3)} = (${RAD(8, 3)})² = 2² = 4.` },
      { t: `Desarrollar (x + 2)²`, p: [`(x + 2)² = x² + 2²`, `= x² + 4`], e: 0, x: "La potencia no es distributiva respecto de la suma. Correcto: (x + 2)² = x² + 4x + 4 (falta el doble producto)." },
      { t: `Calcular ${RAD("(−3)²")}`, p: [`${RAD("(−3)²")} = ${RAD(9)}`, `= −3`], e: 1, x: `La raíz cuadrada (principal) nunca es negativa: ${RAD("x²")} = |x|, así que ${RAD("(−3)²")} = 3.` },
    ];
    let orden = mezclar(CASOS.map((_, i) => i)), k = 0, pts = 0, resuelto = false;
    const mostrar = () => {
      const c = CASOS[orden[k]]; resuelto = false;
      document.getElementById("de-num").textContent = `Caso ${k + 1} de ${CASOS.length}`;
      deCaso.innerHTML = `<p><b>${c.t}</b></p>` + c.p.map((s, i) => `<button class="opcion" data-i="${i}" style="display:block;width:100%;text-align:left;margin:6px 0;cursor:pointer;background:#fff">Paso ${i + 1}: ${s}</button>`).join("");
      document.getElementById("de-fb").innerHTML = "";
      deCaso.querySelectorAll("button").forEach(b => b.onclick = () => {
        if (resuelto) return;
        const ok = Number(b.dataset.i) === c.e, fb = document.getElementById("de-fb");
        if (ok) { resuelto = true; pts++; b.classList.add("bien"); fb.innerHTML = `<div class="clave teal">🔎 ¡Lo encontraste! ${c.x}</div>`; festejar(FRASES[al(0, FRASES.length - 1)]); }
        else { b.classList.add("mal"); fb.innerHTML = `<p class="error">Ese paso está bien. Seguí buscando.</p>`; }
        document.getElementById("de-pts").textContent = `Aciertos: ${pts}`;
      });
    };
    document.getElementById("de-sig").onclick = () => {
      if (k < CASOS.length - 1) { k++; mostrar(); }
      else document.getElementById("de-fb").innerHTML = `<div class="clave">🏁 Terminaste los ${CASOS.length} casos con ${pts} errores encontrados al primer intento o después de buscar. Tocá "Empezar de nuevo" para repetir en otro orden.</div>`;
    };
    document.getElementById("de-rein").onclick = () => { orden = mezclar(CASOS.map((_, i) => i)); k = 0; pts = 0; document.getElementById("de-pts").textContent = "Aciertos: 0"; mostrar(); };
    mostrar();
  }

  /* ---------- Lista de cotejo del estudiante ---------- */
  const lcT = document.querySelector("#lc-tabla tbody");
  if (lcT) {
    const CRIT = [
      ["Calculo potencias de exponente entero (positivo, cero y negativo).", "pagina1.html", "Potencias"],
      ["Aplico las propiedades de la potenciación y reconozco que no es distributiva respecto de la suma.", "pagina1.html", "Potencias"],
      ["Decido si una raíz existe en ℝ y aplico las propiedades de la radicación.", "pagina2.html", "Raíces"],
      ["Paso de exponente fraccionario a raíz y al revés, y opero con exponentes fraccionarios.", "pagina2.html", "Raíces"],
      ["Extraigo factores y sumo, resto y multiplico radicales.", "pagina2.html", "Raíces"],
      ["Racionalizo denominadores monomios y binomios (con el conjugado).", "pagina3.html", "Racionalizar"],
      ["Resuelvo cálculos combinados respetando la jerarquía de las operaciones.", "actividades.html", "Actividades"],
      ["Encuentro y explico errores con vocabulario matemático.", "pagina3.html", "Racionalizar (Detective de errores)"],
      ["Resuelvo problemas en contexto (como el del viento) y verifico el resultado.", "actividades.html", "Actividades"],
    ];
    const NIV = ["Lo logré", "Casi", "Todavía no"], CLAVE = "lc-potencias-del-viento";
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
