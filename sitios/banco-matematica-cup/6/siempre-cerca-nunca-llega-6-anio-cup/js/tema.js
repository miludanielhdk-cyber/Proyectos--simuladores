/* Siempre cerca, nunca llega · simuladores del tema (función racional y homográfica) · CUP 6° año */
const $ = id => document.getElementById(id);
const MENOS = "−";
function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; }
function frH(n, d) { return `<span class="fr"><span>${n}</span><span>${d}</span></span>`; }
function ent(n) { return (n < 0 ? MENOS : "") + Math.abs(n); }
/* racional p/q (enteros) en HTML: entero o fracción apilada, con signo adelante */
function racH(p, q) {
  if (q === 0) return "no existe";
  if (q < 0) { p = -p; q = -q; }
  const g = mcd(p, q); p /= g; q /= g;
  if (q === 1) return ent(p);
  return (p < 0 ? MENOS : "") + frH(Math.abs(p), q);
}
function decH(v) { return Number.isInteger(v) ? ent(v) : (v < 0 ? MENOS : "") + Math.abs(v).toLocaleString("es-AR", { maximumFractionDigits: 4 }); }
function binH(h) { return h === 0 ? "x" : (h > 0 ? `x ${MENOS} ${h}` : `x + ${-h}`); }   // x − h
function linH(a, b) {  // ax + b
  let s = a === 0 ? "" : (a === 1 ? "x" : a === -1 ? MENOS + "x" : ent(a) + "x");
  if (b !== 0) s += s ? (b > 0 ? ` + ${b}` : ` ${MENOS} ${-b}`) : ent(b);
  return s || "0";
}
function canonH(k, h, v) {  // k/(x − h) + v
  if (k === 0) return ent(v);
  let s = (k < 0 ? MENOS : "") + frH(Math.abs(k), binH(h));
  if (v) s += v > 0 ? ` + ${v}` : ` ${MENOS} ${-v}`;
  return s;
}

/* ---------- gráfico genérico ---------- */
function plot(cv, o) {
  const c = cv.getContext("2d"), W = cv.width, H = cv.height, [x0, x1] = o.xr, [y0, y1] = o.yr;
  const X = x => (x - x0) / (x1 - x0) * W, Y = y => H - (y - y0) / (y1 - y0) * H;
  c.clearRect(0, 0, W, H); c.fillStyle = "#fff"; c.fillRect(0, 0, W, H);
  const pasoX = o.px || 1, pasoY = o.py || 1;
  c.strokeStyle = "#E3E9F0"; c.lineWidth = 1;
  for (let x = Math.ceil(x0 / pasoX) * pasoX; x <= x1; x += pasoX) { c.beginPath(); c.moveTo(X(x), 0); c.lineTo(X(x), H); c.stroke(); }
  for (let y = Math.ceil(y0 / pasoY) * pasoY; y <= y1; y += pasoY) { c.beginPath(); c.moveTo(0, Y(y)); c.lineTo(W, Y(y)); c.stroke(); }
  c.strokeStyle = "#333"; c.lineWidth = 1.4;
  if (y0 <= 0 && y1 >= 0) { c.beginPath(); c.moveTo(0, Y(0)); c.lineTo(W, Y(0)); c.stroke(); }
  if (x0 <= 0 && x1 >= 0) { c.beginPath(); c.moveTo(X(0), 0); c.lineTo(X(0), H); c.stroke(); }
  c.fillStyle = "#555"; c.font = "12px Nunito, sans-serif";
  const ex = o.etX || pasoX, ey = o.etY || pasoY;
  for (let x = Math.ceil(x0 / ex) * ex; x <= x1; x += ex) if (x !== 0) c.fillText(String(x).replace("-", MENOS), X(x) + 2, Math.min(H - 4, Math.max(12, Y(0) + 13)));
  for (let y = Math.ceil(y0 / ey) * ey; y <= y1; y += ey) if (y !== 0) c.fillText(String(y).replace("-", MENOS), Math.max(2, Math.min(W - 30, X(0) + 4)), Y(y) - 2);
  c.setLineDash([8, 6]); c.lineWidth = 2;
  (o.av || []).forEach(a => { c.strokeStyle = "#F59E0B"; c.beginPath(); c.moveTo(X(a), 0); c.lineTo(X(a), H); c.stroke(); });
  (o.ah || []).forEach(a => { c.strokeStyle = "#0E7C7B"; c.beginPath(); c.moveTo(0, Y(a)); c.lineTo(W, Y(a)); c.stroke(); });
  c.setLineDash([]);
  (o.fns || []).forEach(F => {
    c.strokeStyle = F.color || "#174A86"; c.lineWidth = F.w || 3; c.setLineDash(F.dash || []);
    let antes = null; c.beginPath();
    for (let i = 0; i <= W; i++) {
      const x = x0 + (x1 - x0) * i / W, y = F.f(x);
      const valido = Number.isFinite(y) && Math.abs(y) < 1e6;
      const salto = antes !== null && valido && (Math.abs(y - antes) > (y1 - y0) * 2 || (F.cortes || []).some(a => (x - a) * (x - (x1 - x0) / W - a) <= 0));
      if (!valido || antes === null || salto) c.moveTo(X(x), Y(valido ? y : 0)); else c.lineTo(X(x), Y(y));
      antes = valido ? y : null;
    }
    c.stroke(); c.setLineDash([]);
  });
  (o.huecos || []).forEach(p => { c.fillStyle = "#fff"; c.strokeStyle = "#174A86"; c.lineWidth = 2.5; c.beginPath(); c.arc(X(p[0]), Y(p[1]), 6, 0, 7); c.fill(); c.stroke(); });
  (o.pts || []).forEach(p => { c.fillStyle = p[2] || "#E4572E"; c.beginPath(); c.arc(X(p[0]), Y(p[1]), 6, 0, 7); c.fill(); });
}

function iniciarTema() {
  /* ---------- Inicio: costo por socio ---------- */
  if ($("co-cv")) {
    const act = () => {
      const F = Math.max(1, Math.min(500, +$("co-f").value || 1)), m = Math.max(0, Math.min(500, +$("co-m").value || 0)), x = +$("co-x").value;
      $("co-xv").textContent = fmt(x);
      const c = F * 1e6 / x + m * 1000;
      $("co-res").innerHTML = `Costo por socio: $ ${fmt(Math.round(c))}` + (m ? ` · nunca baja de $ ${fmt(m * 1000)} (A.H.)` : " · se acerca a $ 0 pero nunca llega (A.H. en y = 0)") + " · gráfico en miles de $";
      const ymax = (F * 1e6 / 10 + m * 1000) / 1000;
      plot($("co-cv"), { xr: [-60, 2000], yr: [-ymax * 0.08, ymax * 1.05], px: 200, py: Math.pow(10, Math.floor(Math.log10(ymax))) , etX: 400,
        fns: [{ f: t => t >= 10 ? (F * 1e6 / t + m * 1000) / 1000 : NaN }], ah: [m], pts: [[x, c / 1000]] });
    };
    ["co-f", "co-m", "co-x"].forEach(i => $(i).addEventListener("input", act)); act();
  }

  /* ---------- Inicio: zoom al infinito ---------- */
  if ($("zm-cv")) {
    let paso = 0;
    const tb = document.querySelector("#zm-tabla tbody");
    const valor = (modo, p) => ({ der: Math.pow(10, -p), izq: -Math.pow(10, -p), inf: Math.pow(10, p), minf: -Math.pow(10, p) })[modo];
    const numTxt = v => (v < 0 ? MENOS : "") + Math.abs(v).toLocaleString("es-AR", { maximumFractionDigits: 8 });
    const dibujar = () => {
      const modo = $("zm-modo").value, x = valor(modo, paso);
      const lejos = modo === "inf" || modo === "minf";
      const xr = lejos ? [-12, 12] : [-3, 3], yr = lejos ? [-3, 3] : [-12, 12];
      const vis = [Math.max(xr[0], Math.min(xr[1], x)), Math.max(yr[0], Math.min(yr[1], 1 / x))];
      plot($("zm-cv"), { xr, yr, px: lejos ? 2 : 1, py: lejos ? 1 : 2, fns: [{ f: t => 1 / t, cortes: [0] }], av: [0], ah: [0], pts: [vis] });
    };
    const reini = () => { paso = 0; tb.innerHTML = ""; $("zm-msj").textContent = ""; dibujar(); };
    $("zm-paso").onclick = () => {
      if (paso >= 6) { $("zm-msj").textContent = "Podríamos seguir para siempre: f(x) nunca llega a la asíntota."; return; }
      paso++; const modo = $("zm-modo").value, x = valor(modo, paso);
      tb.insertAdjacentHTML("beforeend", `<tr><td>${numTxt(x)}</td><td class="zoom-num">${numTxt(1 / x)}</td></tr>`);
      const m = { der: "f(x) crece sin límite: la gráfica sube pegada a la A.V. x = 0.", izq: "f(x) toma valores negativos cada vez más grandes en valor absoluto: baja pegada a la A.V.", inf: "f(x) se acerca a 0 por arriba: la gráfica se pega a la A.H. y = 0.", minf: "f(x) se acerca a 0 por debajo: se pega a la A.H. y = 0." }[modo];
      $("zm-msj").textContent = m; dibujar();
    };
    $("zm-reini").onclick = reini; $("zm-modo").onchange = reini; reini();
  }

  /* ---------- Página 1: explorador de corrimientos ---------- */
  if ($("ex-cv")) {
    const act = () => {
      const k = +$("ex-k").value, h = +$("ex-h").value, v = +$("ex-v").value;
      $("ex-kv").textContent = ent(k); $("ex-hv").textContent = ent(h); $("ex-vv").textContent = ent(v);
      if (k === 0) { $("ex-form").innerHTML = `f(x) = ${ent(v)} · con k = 0 no es una hipérbola: es una recta horizontal.`; }
      else $("ex-form").innerHTML = `f(x) = ${canonH(k, h, v)} &nbsp;·&nbsp; A.V. en x = ${ent(h)} · A.H. en y = ${ent(v)} · Dom f = ℝ ${MENOS} {${ent(h)}} · Im f = ℝ ${MENOS} {${ent(v)}}`;
      plot($("ex-cv"), { xr: [-8, 8], yr: [-7, 7], fns: [{ f: t => 1 / t, color: "#B8C4D3", w: 2, cortes: [0] }, { f: t => k / (t - h) + v, cortes: [h] }], av: k ? [h] : [], ah: k ? [v] : [] });
    };
    ["ex-k", "ex-h", "ex-v"].forEach(i => $(i).addEventListener("input", act)); act();
  }

  /* ---------- Página 1: juego "Imitá la gráfica" ---------- */
  if ($("jg-cv")) {
    let nivel = 1, puntos = 0, intentos = 3, obj = null;
    const NIV = { 1: "Nivel 1: solo se mueve h", 2: "Nivel 2: se mueven h y v", 3: "Nivel 3: h, v y k (puede estar reflejada)" };
    const nuevo = () => {
      let h, v, k;
      do { h = al(-4, 4); v = nivel >= 2 ? al(-3, 3) : 0; k = nivel >= 3 ? mezclar([-4, -3, -2, -1, 2, 3, 4])[0] : 1; } while (h === 0 && v === 0 && k === 1);
      obj = { k, h, v }; intentos = 3;
      $("jg-k").value = 1; $("jg-h").value = 0; $("jg-v").value = 0;
      $("jg-k").disabled = nivel < 3; $("jg-v").disabled = nivel < 2;
      $("jg-fb").textContent = ""; act();
    };
    const act = () => {
      const k = +$("jg-k").value, h = +$("jg-h").value, v = +$("jg-v").value;
      $("jg-kv").textContent = ent(k); $("jg-hv").textContent = ent(h); $("jg-vv").textContent = ent(v);
      $("jg-estado").innerHTML = `${NIV[nivel]} · Puntos: ${puntos} · Intentos: ${intentos}<br>Tu función: f(x) = ${k ? canonH(k, h, v) : ent(v)}`;
      plot($("jg-cv"), { xr: [-8, 8], yr: [-7, 7], fns: [{ f: t => obj.k / (t - obj.h) + obj.v, color: "#F59E0B", w: 4, dash: [6, 6], cortes: [obj.h] }, { f: t => k ? k / (t - h) + v : v, cortes: [h] }] });
    };
    ["jg-k", "jg-h", "jg-v"].forEach(i => $(i).addEventListener("input", act));
    $("jg-comp").onclick = () => {
      if (intentos <= 0) return;
      const k = +$("jg-k").value, h = +$("jg-h").value, v = +$("jg-v").value;
      if (k === obj.k && h === obj.h && v === obj.v) {
        puntos += intentos; festejar(mezclar(FRASES)[0]);
        $("jg-fb").innerHTML = `✔ ¡Exacto! Era f(x) = ${canonH(obj.k, obj.h, obj.v)}: A.V. en x = ${ent(obj.h)} y A.H. en y = ${ent(obj.v)}.` + (nivel < 3 ? " Pasás al nivel siguiente." : " ¡Seguí jugando en el nivel 3!");
        if (nivel < 3) nivel++; setTimeout(nuevo, 2200);
      } else {
        intentos--;
        const pistas = [];
        if (h !== obj.h) pistas.push(`la A.V. de la naranja está en x = ${ent(obj.h)}`);
        if (v !== obj.v) pistas.push("mirá a qué altura se aplana la naranja (la A.H.)");
        if (k !== obj.k) pistas.push(Math.sign(k) !== Math.sign(obj.k) ? "las ramas están en otros cuadrantes: probá cambiar el signo de k" : "la curva se abre más o menos: ajustá k");
        $("jg-fb").innerHTML = intentos ? `✘ Todavía no. Pista: ${pistas[0]}.` : `✘ Sin intentos. Era f(x) = ${canonH(obj.k, obj.h, obj.v)}. Tocá "Otro desafío".`;
        act();
      }
    };
    $("jg-nuevo").onclick = nuevo; nuevo();
  }

  /* ---------- Página 2: analizador de homográficas ---------- */
  if ($("an-cv")) {
    const ir = () => {
      const v = ["an-a", "an-b", "an-c", "an-d"].map(i => parseInt($(i).value, 10));
      if (v.some(n => !Number.isFinite(n) || Math.abs(n) > 50)) { $("an-res").innerHTML = "<p>Escribí números enteros entre −50 y 50.</p>"; return; }
      const [a, b, c, d] = v;
      $("an-vista").innerHTML = `f(x) = ${frH(linH(a, b), linH(c, d))}`;
      if (c === 0) { $("an-res").innerHTML = '<div class="clave">Con c = 0 el denominador no tiene x: es una función lineal, no una homográfica.</div>'; plot($("an-cv"), { xr: [-8, 8], yr: [-7, 7], fns: d ? [{ f: t => (a * t + b) / d }] : [] }); return; }
      const det = a * d - b * c;
      if (det === 0) {
        $("an-res").innerHTML = `<div class="clave">a · d ${MENOS} b · c = ${ent(a)} · ${ent(d)} ${MENOS} ${ent(b)} · ${ent(c)} = 0: la expresión se simplifica y vale ${racH(a, c)} para x ≠ ${racH(-d, c)}. Es una recta horizontal con un hueco: no es una homográfica.</div>`;
        plot($("an-cv"), { xr: [-8, 8], yr: [-7, 7], fns: [{ f: t => a / c }], huecos: [[-d / c, a / c]] }); return;
      }
      // forma canónica: k/(x − h) + v con h = −d/c, v = a/c, k = −det/c²
      const h = -d / c, vv = a / c, k = -det / (c * c);
      const canonEnt = Number.isInteger(h) && Number.isInteger(k);
      const N = b * c - a * d, gN = mcd(N, c);
      const filas = [
        ["Dom f", `ℝ ${MENOS} {${racH(-d, c)}}`], ["A.V.", `x = ${racH(-d, c)}`], ["A.H.", `y = ${racH(a, c)}`],
        ["C⁰", a === 0 ? "∅ (el numerador nunca se anula: no tiene raíz)" : `{${racH(-b, a)}}`], ["f(0)", d === 0 ? "no existe (x = 0 no está en el dominio)" : racH(b, d)],
        ["Im f", `ℝ ${MENOS} {${racH(a, c)}}`],
        ["Forma canónica", canonEnt ? `f(x) = ${canonH(k, h, 0)} ${Number.isInteger(vv) ? (vv ? (vv > 0 ? "+ " + vv : MENOS + " " + (-vv)) : "") : (vv > 0 ? "+ " : MENOS + " ") + racH(Math.abs(a), Math.abs(c))}` : `f(x) = ${racH(a, c)} ${N * c < 0 ? MENOS : "+"} ${frH(Math.abs(N / gN), (Math.abs(c / gN) === 1 ? "" : Math.abs(c / gN) + " · ") + "(" + linH(c, d) + ")")}`]];
      $("an-res").innerHTML = '<div style="overflow-x:auto"><table class="tabla-act"><tbody>' + filas.map(f => `<tr><th>${f[0]}</th><td>${f[1]}</td></tr>`).join("") + "</tbody></table></div>";
      const cx = Math.max(-40, Math.min(40, h)), cy = Math.max(-40, Math.min(40, vv));
      plot($("an-cv"), { xr: [Math.floor(cx) - 8, Math.floor(cx) + 8], yr: [Math.floor(cy) - 7, Math.floor(cy) + 7], fns: [{ f: t => (a * t + b) / (c * t + d), cortes: [h] }], av: [h], ah: [vv],
        pts: [a !== 0 ? [-b / a, 0, "#0E7C7B"] : null, d !== 0 ? [0, b / d, "#E4572E"] : null].filter(Boolean) });
    };
    $("an-ir").onclick = ir; ir();
  }

  /* ---------- Página 2: desafío rápido ---------- */
  if ($("dr-enun")) {
    let ok = 0, tot = 0;
    const nuevo = () => {
      let a, b, c, d; do { a = al(-4, 5); b = al(-6, 6); c = mezclar([1, 1, 2, -1])[0]; d = al(-5, 5); } while (a === 0 || a * d - b * c === 0 || d === 0);
      const tipo = al(0, 3), nom = ["la A.V.", "la A.H.", "la raíz", "la ordenada al origen"][tipo];
      const cor = [`x = ${racH(-d, c)}`, `y = ${racH(a, c)}`, `x = ${racH(-b, a)}`, `f(0) = ${racH(b, d)}`][tipo];
      const malas = [[`x = ${racH(d, c)}`, `y = ${racH(a, c)}`, `x = ${racH(-b, a)}`], [`y = ${ent(a)}`, `y = ${racH(b, d)}`, `x = ${racH(-d, c)}`], [`x = ${racH(b, a)}`, `x = ${racH(-d, c)}`, `x = ${racH(-a, b || 1)}`], [`f(0) = ${racH(a, c)}`, `f(0) = ${racH(-b, d)}`, `f(0) = ${racH(d, b || 1)}`]][tipo];
      const ops = [...new Set([cor, ...malas])];
      $("dr-enun").innerHTML = `Para f(x) = ${frH(linH(a, b), linH(c, d))}, ¿cuál es ${nom}?`;
      $("dr-ops").innerHTML = mezclar(ops).map(o => `<button class="btn sec" data-c="${o === cor ? 1 : 0}">${o}</button>`).join("");
      $("dr-fb").textContent = "";
      $("dr-ops").querySelectorAll("button").forEach(bt => bt.onclick = () => {
        tot++; if (bt.dataset.c === "1") { ok++; $("dr-fb").textContent = "✔ ¡Correcto!"; festejar(mezclar(FRASES)[0]); }
        else $("dr-fb").innerHTML = "✘ No. Recordá: A.V. → x = " + MENOS + frH("d", "c") + "; A.H. → y = " + frH("a", "c") + "; raíz → x = " + MENOS + frH("b", "a") + "; f(0) = " + frH("b", "d") + ".";
        $("dr-ops").querySelectorAll("button").forEach(x => x.disabled = true);
        $("dr-tot").textContent = `Aciertos: ${ok} de ${tot}`;
      });
    };
    $("dr-nuevo").onclick = nuevo; nuevo();
  }

  /* ---------- Página 3: constructor de racionales ---------- */
  if ($("rc-cv")) {
    const leerE = id => { const s = $(id).value.trim(); if (s === "") return null; const n = parseInt(s, 10); return Number.isFinite(n) && Math.abs(n) <= 9 ? n : NaN; };
    const facH = arr => arr.length ? arr.map(r => r === 0 ? "x" : `(${binH(r)})`).join("") : "1";
    const ir = () => {
      const a = parseInt($("rc-a").value, 10);
      const R = ["rc-r1", "rc-r2"].map(leerE), S = ["rc-s1", "rc-s2"].map(leerE);
      if (!Number.isFinite(a) || a === 0 || Math.abs(a) > 9 || [...R, ...S].some(v => Number.isNaN(v))) { $("rc-res").innerHTML = "<p>Usá enteros entre −9 y 9 (a distinto de 0). Dejá vacío un casillero para no usar ese factor.</p>"; return; }
      const r = R.filter(v => v !== null), s = S.filter(v => v !== null);
      if (!s.length) { $("rc-res").innerHTML = "<p>Poné al menos un factor en el denominador.</p>"; return; }
      $("rc-vista").innerHTML = `f(x) = ${a === 1 ? "" : ent(a) + " · "}${frH(facH(r), facH(s))}`;
      // simplificación de factores comunes
      const rr = [...r], ss = [...s], huecosX = [];
      for (let i = rr.length - 1; i >= 0; i--) { const j = ss.indexOf(rr[i]); if (j >= 0) { huecosX.push(rr[i]); rr.splice(i, 1); ss.splice(j, 1); } }
      const g = t => a * rr.reduce((p, v) => p * (t - v), 1) / ss.reduce((p, v) => p * (t - v), 1);
      const gH = t => racH(a * rr.reduce((p, v) => p * (t - v), 1), ss.reduce((p, v) => p * (t - v), 1));
      const f = t => s.includes(t) ? NaN : g(t);
      const dom = [...new Set(s)].sort((x, y) => x - y);
      const av = [...new Set(ss)].sort((x, y) => x - y);
      const raices = [...new Set(r.filter(v => !s.includes(v)))].sort((x, y) => x - y);
      const huecos = [...new Set(huecosX)].filter(hx => !av.includes(hx)).map(hx => [hx, g(hx)]);
      const ah = r.length < s.length ? "y = 0" : r.length === s.length ? `y = ${ent(a)}` : "no tiene (el grado del numerador es mayor)";
      const lista = v => v.map(ent).join("; ");
      const filas = [["Dom f", dom.length ? `ℝ ${MENOS} {${lista(dom)}}` : "ℝ"], ["C⁰", raices.length ? `{${lista(raices)}}` : "∅ (no tiene raíces)"],
        ["f(0)", s.includes(0) ? "no existe" : gH(0)], ["A.V.", av.length ? av.map(v => `x = ${ent(v)}`).join(" y ") : "no tiene"],
        ["Huecos", huecos.length ? huecos.map(p => `(${ent(p[0])}; ${gH(p[0])})`).join(" y ") : "no tiene"], ["A.H.", ah]];
      $("rc-res").innerHTML = '<div style="overflow-x:auto"><table class="tabla-act"><tbody>' + filas.map(x => `<tr><th>${x[0]}</th><td>${x[1]}</td></tr>`).join("") + "</tbody></table></div>"
        + (huecos.length ? `<div class="clave teal">El factor ${huecos.map(p => `(${binH(p[0])})`).join(" y ")} se simplifica: en lugar de asíntota hay un <b>hueco</b> (círculo vacío en el gráfico).</div>` : "");
      plot($("rc-cv"), { xr: [-8, 8], yr: [-8, 8], fns: [{ f, cortes: av }], av, ah: r.length <= s.length ? [r.length < s.length ? 0 : a] : [], huecos: huecos.filter(p => Math.abs(p[1]) < 8),
        pts: raices.map(x => [x, 0, "#0E7C7B"]) });
    };
    $("rc-ir").onclick = ir; ir();
  }

  /* ---------- Página 3: costo medio ---------- */
  if ($("cm-cv")) {
    const act = () => {
      const F = Math.max(1, Math.min(5000, +$("cm-f").value || 1)), m = Math.max(0, Math.min(500, +$("cm-m").value || 0)), x = +$("cm-x").value;
      $("cm-xv").textContent = x;
      const C = (m * x + F) / x;
      $("cm-res").innerHTML = `C(${x}) = ${frH(`${fmt(m)} · ${x} + ${fmt(F)}`, x)} ≈ ${C.toLocaleString("es-AR", { maximumFractionDigits: 2 })} miles de pesos · A.H. en y = ${fmt(m)}: el costo medio nunca baja de $ ${fmt(m * 1000)}.`;
      const ymax = m + F / 5;
      plot($("cm-cv"), { xr: [-10, 300], yr: [-ymax * 0.06, ymax], px: 25, py: Math.pow(10, Math.floor(Math.log10(ymax))), etX: 50,
        fns: [{ f: t => t >= 1 ? (m * t + F) / t : NaN }], ah: [m], pts: [[x, C]] });
    };
    ["cm-f", "cm-m", "cm-x"].forEach(i => $(i).addEventListener("input", act)); act();
  }

  /* ---------- Página 3: detective de errores ---------- */
  if ($("de-casos")) {
    const DE = [
      { t: `Análisis de f(x) = ${frH("4x " + MENOS + " 1", "2x + 6")}`, p: ["A.V.: 2x + 6 = 0, entonces x = " + MENOS + "3.", "A.H.: y = 4, porque el coeficiente de x en el numerador es 4.", "Dom f = ℝ " + MENOS + " {" + MENOS + "3}."], mal: 1, exp: "La A.H. es el cociente de los coeficientes principales: y = " + frH(4, 2) + " = 2." },
      { t: `Raíces de f(x) = ${frH("x² " + MENOS + " 1", "x " + MENOS + " 1")}`, p: ["Numerador: x² " + MENOS + " 1 = (x " + MENOS + " 1)(x + 1).", "Se anula en x = 1 y en x = " + MENOS + "1.", "Entonces C⁰ = {" + MENOS + "1; 1}."], mal: 2, exp: "x = 1 anula el denominador: no está en el dominio (ahí hay un hueco). C⁰ = {" + MENOS + "1}." },
      { t: `Corrimiento de f(x) = ${frH(1, "x + 3")} ${MENOS} 2`, p: ["Tiene la forma " + frH("k", "x " + MENOS + " h") + " + v con h = " + MENOS + "3 y v = " + MENOS + "2.", "La gráfica de " + frH(1, "x") + " se corre 3 unidades a la derecha.", "Y se corre 2 unidades hacia abajo."], mal: 1, exp: "Con x + 3 (h = " + MENOS + "3) la gráfica se corre 3 unidades a la izquierda: la A.V. es x = " + MENOS + "3." },
      { t: `Fórmula con A.V. en x = 2, A.H. en y = 3 que pasa por (3; 7)`, p: ["f(x) = " + frH("k", "x " + MENOS + " 2") + " + 3.", "Reemplazo el punto: 7 = " + frH("k", "3 " + MENOS + " 2") + " + 3.", "k = 7 + 3 = 10."], mal: 2, exp: "Se resta 3: 7 " + MENOS + " 3 = k, entonces k = 4 y f(x) = " + frH(4, "x " + MENOS + " 2") + " + 3." },
    ];
    let ok = 0, hechas = 0;
    $("de-casos").innerHTML = DE.map((c, i) => `<div class="de-caso" data-i="${i}"><p><b>Caso ${i + 1}.</b> ${c.t}</p>` +
      c.p.map((p, j) => `<label><input type="radio" name="de${i}" value="${j}"> Paso ${j + 1}: ${p}</label>`).join("") + '<p class="de-fb" aria-live="polite"></p></div>').join("");
    $("de-casos").addEventListener("change", e => {
      const caja = e.target.closest(".de-caso"); if (!caja || caja.dataset.hecha) return;
      const c = DE[+caja.dataset.i], bien = +e.target.value === c.mal;
      caja.dataset.hecha = 1; hechas++; if (bien) ok++;
      caja.querySelectorAll("input").forEach(x => x.disabled = true);
      caja.querySelector(".de-fb").innerHTML = (bien ? "✔ ¡Exacto! " : `✘ El error está en el paso ${c.mal + 1}. `) + c.exp;
      $("de-tot").textContent = `Resueltos: ${hechas} de ${DE.length} · Aciertos: ${ok}`;
      if (hechas === DE.length && ok === DE.length) festejar("¡Detective de primera! 🕵️");
    });
  }

  /* ---------- Lista de cotejo del estudiante ---------- */
  const lcT = document.querySelector("#lc-tabla tbody");
  if (lcT) {
    const CRIT = [
      ["Explico por qué " + frH(1, "x") + " nunca vale 0 y qué pasa cerca de x = 0 y para valores grandes de x.", "index.html", "Zoom al infinito"],
      ["Describo los corrimientos de " + frH("k", "x " + MENOS + " h") + " + v respecto de " + frH(1, "x") + ".", "pagina1.html", "Corrimientos"],
      ["Escribo la fórmula de una función a partir de sus asíntotas y de un punto.", "pagina1.html", "Juego Imitá la gráfica"],
      ["Calculo Dom f, A.V., A.H., C⁰ y f(0) de una función homográfica.", "pagina2.html", "Analizador de homográficas"],
      ["Paso una homográfica a la forma " + frH("k", "x " + MENOS + " h") + " + v.", "pagina2.html", "Forma canónica"],
      ["Grafico una homográfica sin tabla y la controlo con GeoGebra.", "pagina1.html", "GeoGebra"],
      ["Factorizo para hallar el dominio, las raíces, las A.V. y los huecos de una función racional.", "pagina3.html", "Constructor de racionales"],
      ["Decido si hay A.H. comparando los grados.", "pagina3.html", "Saberes dinámicos"],
      ["Resuelvo problemas e interpreto las asíntotas en el contexto.", "pagina3.html", "Costo medio"],
      ["Detecto y corrijo errores frecuentes.", "pagina3.html", "Detective de errores"],
    ];
    const NIV = ["Lo logré", "Casi", "Todavía no"], CLAVE = "lc-siempre-cerca-nunca-llega";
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
