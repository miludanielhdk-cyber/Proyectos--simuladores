/* ===== Primeros pasos en la 718 · diagnóstico (forma A) y cierre (forma B) =====
   No muestra aciertos mientras se resuelve. Guarda el avance en el dispositivo, por estudiante.
   Al terminar muestra un resumen por eje y envía el detalle a la planilla del docente. */
window.addEventListener("load", () => {
  const caja = document.getElementById("diag"); if (!caja || !window.REG) return;
  const forma = caja.dataset.forma, P = FORMAS[forma], NOMBRE = forma === "A" ? "Diagnóstico inicial" : "Cierre del repaso";
  const d = REG.datos(), $ = s => caja.querySelector(s);
  const plano = t => String(t).replace(/<span class="fr"><span>(.*?)<\/span><span>(.*?)<\/span><\/span>/g, "$1/$2").replace(/<[^>]+>/g, "");
  if (!REG.completos(d)) {
    caja.innerHTML = '<h2>👤 Primero, tus datos</h2><p>Para empezar necesitás completar tu nombre, apellido, fecha y curso en la página de inicio.</p><a class="btn" href="index.html#mis-datos">Completar mis datos</a>';
    return;
  }
  const norm = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, "");
  const KEY = "pasos718-diag:" + forma + ":" + [d.curso, d.apellido, d.nombre].map(norm).join("|");
  let mem = null;
  const leerE = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return mem; } };
  const guardarE = () => { mem = E; try { localStorage.setItem(KEY, JSON.stringify(E)); } catch (e) { } };
  const E = leerE() || { i: -1, r: {}, orden: P.map(p => p.t === "op" ? mezclar(p.ops.map((_, k) => k)) : null), fin: null, txt: "" };
  const numero = v => { const t = String(v).replace(/[\s.$]/g, ""); return /^\d+(,0+)?$/.test(t) ? parseInt(t, 10) : NaN; };
  const ok = i => { const r = E.r[i]; if (!r || r.ns) return false; return P[i].t === "op" ? r.v === 0 : numero(r.v) === P[i].v; };
  const pinta = i => { const r = E.r[i]; if (!r) return "sin responder"; if (r.ns) return "no lo sabe todavía"; if (P[i].t === "op") return P[i].err[r.v] || ""; return P[i].err[numero(r.v)] || "otro error"; };
  const dada = i => { const r = E.r[i]; if (!r || r.ns) return "no lo sé"; return P[i].t === "op" ? plano(P[i].ops[r.v]) : r.v; };
  const porEje = () => EJES.map(e => { const ids = P.map((p, i) => p.e === e.id ? i : -1).filter(i => i >= 0), b = ids.filter(ok).length; return { ...e, b, t: ids.length, pct: b / ids.length }; });
  const nivel = x => x.pct >= .75 ? ["Bien afianzado", "💪"] : x.pct >= .5 ? ["En camino", "🚶"] : ["Para repasar", "🔁"];

  function inicio() {
    const hay = Object.keys(E.r).length;
    caja.innerHTML = `<h2>${forma === "A" ? "🧭 Antes de empezar" : "🏁 Antes de empezar el cierre"}</h2>
<ul class="lista"><li>Son <b>20 preguntas</b>. Te puede llevar entre 30 y 40 minutos.</li>
<li><b>No lleva nota.</b> Sirve para que tu profe sepa por dónde empezar.</li>
<li>Resolvé con lápiz y papel, sin calculadora, sin ayuda y sin inteligencia artificial.</li>
<li>Si algo no lo sabés, elegí <b>"Todavía no lo sé"</b>. Esa respuesta también ayuda.</li>
<li>Podés volver atrás y cambiar tus respuestas antes de terminar.</li></ul>
<button class="btn" id="dg-ir">${hay ? "Seguir donde dejé" : "Empezar"}</button>`;
    $("#dg-ir").onclick = () => { E.i = Math.max(0, E.i); guardarE(); pregunta(); };
  }
  function pregunta() {
    const i = E.i, p = P[i], r = E.r[i] || {}, eje = EJES.find(e => e.id === p.e);
    caja.innerHTML = `<div class="dg-cab"><span>Pregunta ${i + 1} de ${P.length}</span><span class="dg-eje">${eje.n}</span></div>
<div class="dg-pista" role="progressbar" aria-label="Avance" aria-valuemin="0" aria-valuemax="${P.length}" aria-valuenow="${i}"><div style="width:${i / P.length * 100}%"></div></div>
<div class="dg-q" tabindex="-1">${p.q}</div>${p.fig ? `<div class="dg-fig">${p.fig}</div>` : ""}
${p.t === "op" ? `<div class="dg-ops" role="radiogroup" aria-label="Opciones">${E.orden[i].map(k => `<label class="dg-op"><input type="radio" name="dg" value="${k}" ${r.v === k ? "checked" : ""}><span>${p.ops[k]}</span></label>`).join("")}<label class="dg-op nose"><input type="radio" name="dg" value="ns" ${r.ns ? "checked" : ""}><span>Todavía no lo sé</span></label></div>`
      : `<div class="dg-num"><label for="dg-n">Tu respuesta:</label>${p.pre || ""}<input id="dg-n" inputmode="numeric" autocomplete="off" maxlength="12">${p.pos || ""}</div><label class="dg-op nose"><input type="checkbox" id="dg-ns" ${r.ns ? "checked" : ""}><span>Todavía no lo sé</span></label>`}
<p class="error" id="dg-av" aria-live="polite"></p>
<div class="dg-nav"><button class="btn sec" id="dg-at" ${i ? "" : "disabled"}>Anterior</button><button class="btn" id="dg-sg">${i === P.length - 1 ? "Revisar y terminar" : "Siguiente"}</button></div>`;
    const n = $("#dg-n"), ns = $("#dg-ns");
    if (n) { n.value = r.v ?? ""; n.oninput = () => { if (n.value) ns.checked = false; }; ns.onchange = () => { if (ns.checked) n.value = ""; }; n.onkeydown = e => { if (e.key === "Enter") $("#dg-sg").click(); }; }
    const tomar = () => {
      if (p.t === "op") { const s = $("input[name=dg]:checked"); if (!s) return false; E.r[i] = s.value === "ns" ? { ns: 1 } : { v: +s.value }; return true; }
      if (ns.checked) { E.r[i] = { ns: 1 }; return true; }
      const v = n.value.trim(); if (!v) return false;
      if (Number.isNaN(numero(v))) return null;
      E.r[i] = { v }; return true;
    };
    $("#dg-at").onclick = () => { tomar(); E.i--; guardarE(); pregunta(); };
    $("#dg-sg").onclick = () => {
      const t = tomar();
      if (!t) { $("#dg-av").textContent = t === null ? "Escribí solo el número, con cifras." : 'Escribí o elegí una respuesta. Si no la sabés, marcá "Todavía no lo sé".'; return; }
      if (i < P.length - 1) { E.i++; guardarE(); pregunta(); } else { guardarE(); revisar(); }
    };
    $(".dg-q").focus({ preventScroll: true }); caja.scrollIntoView({ block: "start" });
  }
  function revisar() {
    caja.innerHTML = `<h2>📝 Última parada</h2><p>Respondiste las ${P.length} preguntas. Si querés, volvé a revisar alguna antes de terminar.</p>
<label for="dg-t">¿Qué tema de Matemática te gustó más en la primaria y cuál te costó más? (opcional)</label>
<textarea class="dg-txt" id="dg-t" maxlength="400"></textarea>
<div class="dg-nav"><button class="btn sec" id="dg-at">Volver a revisar</button><button class="btn" id="dg-fin">Terminar y ver mi resumen</button></div>`;
    $("#dg-t").value = E.txt || "";
    $("#dg-at").onclick = () => { E.txt = $("#dg-t").value; E.i = 0; guardarE(); pregunta(); };
    $("#dg-fin").onclick = () => { E.txt = $("#dg-t").value.trim(); E.fin = new Date().toISOString(); guardarE(); resultado(); enviar(); };
    caja.scrollIntoView({ block: "start" });
  }
  function resultado() {
    const R = porEje(), flojo = R.filter(x => x.pct < .75);
    caja.innerHTML = `<h2>${forma === "A" ? "🧭 Tu punto de partida" : "🏁 Tu cierre"}</h2><p>${flojo.length ? "Esto es lo que ya sabés y lo que conviene repasar. Es una foto de hoy, no una nota." : "¡Muy buen trabajo! Mostraste que tenés afianzados los seis ejes."}</p>
<div class="dg-res">${R.map(x => { const [t, em] = nivel(x); return `<div class="dg-tar" style="--c:${x.c}"><h3>${x.n}</h3><p>${em} ${t}</p>${x.pct < .75 ? `<a href="repaso.html#${x.id}">Ir al repaso</a>` : ""}</div>`; }).join("")}</div>
<div class="reg-acciones"><button class="btn" id="dg-env">📨 Enviar a mi docente</button>${forma === "A" ? '<a class="btn sec" href="repaso.html">Empezar el repaso</a>' : ""}</div><p class="reg-msg" id="dg-msg" aria-live="polite"></p>
<p class="reg-privacidad">Tus respuestas se envían a tu docente con tu nombre y tu curso. Las respuestas correctas las van a ver juntos en clase.</p>`;
    $("#dg-env").onclick = enviar; caja.scrollIntoView({ block: "start" });
  }
  let enviando = false;
  async function enviar() {
    if (enviando) return; enviando = true;
    const msg = (t, c) => { const m = $("#dg-msg"); if (m) { m.className = "reg-msg " + c; m.textContent = t; } };
    msg("⏳ Enviando…", "");
    const R = porEje(), b = R.reduce((s, x) => s + x.b, 0);
    const ejes = R.map(x => `${x.n}: ${x.b}/${x.t}`).join(" | ");
    const det = P.map((p, i) => `${i + 1}. ${ok(i) ? "✔" : "✘"} ${dada(i)}${ok(i) ? "" : ` (${pinta(i)})`}`).join("\n");
    const carga = { clave: REG.CLAVE_ENVIO, inst: REG.INST, anio: REG.ANIO, curso: d.curso, apellido: d.apellido, nombre: d.nombre, fecha: REG.fechaAR(d.fecha),
      sitio: "Primeros pasos en la 718 · " + NOMBRE, url: location.href.split("#")[0], auto: `${b} de ${P.length}`, autoPct: Math.round(b / P.length * 100), intentos: 1,
      acts: `${Object.keys(E.r).length} de ${P.length}`, examen: "", respuestas: `EJES | ${ejes} |\n${det}${E.txt ? `\nComentario: ${E.txt}` : ""}`, progreso: ejes };
    try {
      const url = await REG.endpoint();
      await fetch(url, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(carga) });
      msg("✔ Enviado a tu docente.", "ok");
    } catch (e) { msg("No se pudo enviar. Revisá la conexión y tocá de nuevo el botón: tus respuestas quedaron guardadas en este dispositivo.", "error"); }
    enviando = false;
  }
  E.fin ? resultado() : inicio();
});
