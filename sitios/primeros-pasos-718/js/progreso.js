/* ===== Primeros pasos en la 718 · barra de progreso de las actividades ===== */
/* ---------- 8. Barra de progreso: actividades resueltas correctamente ----------
   window.CORRIGE (en actividades.html y autoevaluacion.html): para cada .act, en orden,
   { c: [{ s: índice del casillero, v: valor esperado }], j: 1 si además tiene justificaciones que se revisan en clase }.
   Cada respuesta va en su propio casillero, así la corrección automática no depende de cómo se escriban los cálculos. */
const PROG_KEY = "primeros-pasos-718-progreso";
const leerProg = () => { try { return JSON.parse(localStorage.getItem(PROG_KEY)) || {}; } catch (e) { return {}; } };
const guardarProg = p => { try { localStorage.setItem(PROG_KEY, JSON.stringify(p)); } catch (e) { } };
// normaliza lo que escribe el estudiante: sin espacios, sin puntos de miles, sin $ y en mayúsculas (V/F)
const normVal = v => String(v || "").replace(/[\s.$]/g, "").toUpperCase();
function estadoAct(act, spec) {   // "ok" | "revisar" | "proceso" | "vacia"
  const cas = act.querySelectorAll(".reg-casillero");
  const L = (spec && spec.c) || [];
  if (!L.length) return "vacia";
  let llenos = 0, bien = 0;
  L.forEach(c => { const el = cas[c.s]; const v = el ? normVal(el.value) : ""; if (v) { llenos++; if (v === normVal(c.v)) bien++; } });
  if (bien === L.length) return "ok";
  if (llenos === L.length) return "revisar";
  return llenos ? "proceso" : "vacia";
}
const LEYENDA = {
  ok: j => j ? "✔ Resuelta correctamente · las justificaciones se revisan en clase" : "✔ Resuelta correctamente",
  revisar: () => "🔎 En revisión: hay respuestas para corregir. En clase se revisa cada actividad.",
  proceso: () => "⏳ Sin terminar: completá todos los casilleros",
};
function barraHTML(id, titulo) {
  return `<div class="progreso" id="${id}"><div class="prog-cab"><b>${titulo}</b><span class="prog-num"></span></div>
    <div class="prog-pista" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="prog-relleno"></div></div><p class="prog-msg"></p></div>`;
}
function pintarBarra(caja, ok, total, msg) {
  const pct = total ? Math.round(ok / total * 100) : 0;
  caja.querySelector(".prog-num").textContent = `${ok} de ${total} · ${pct} %`;
  caja.querySelector(".prog-relleno").style.width = pct + "%";
  caja.querySelector(".prog-pista").setAttribute("aria-valuenow", pct);
  caja.querySelector(".prog-msg").textContent = msg(pct);
  caja.classList.toggle("completa", ok === total && total > 0);
}
const mensaje = pct => pct === 100 ? "🏆 ¡Felicitaciones! Resolviste todo correctamente." : pct >= 70 ? "💪 ¡Muy bien! Ya falta poco." : pct >= 40 ? "👍 Vas por buen camino. ¡Seguí así!" : pct > 0 ? "🚀 ¡Buen comienzo! Seguí resolviendo." : "Todavía no hay actividades resueltas correctamente. ¡A resolver!";
const BOTON_ENVIO = '<div class="prog-envio"><button class="btn" type="button" data-reg-enviar>📨 Enviar a mi docente</button><span class="prog-envio-txt">Mandá tu práctica y tu progreso cuando quieras: podés volver a enviarla más adelante.</span><p class="reg-msg reg-msg-envio" aria-live="polite"></p></div>';

function iniciarProgreso() {
  if (!window.CORRIGE) return;
  const acts = [...document.querySelectorAll("main .act")].filter(a => !a.closest("details"));
  const esAuto = !!document.getElementById("quiz");
  acts.forEach(a => { const h = a.querySelector("h4"); if (h && !h.querySelector(".insignia")) h.insertAdjacentHTML("beforeend", ' <span class="insignia no-print" hidden></span>'); });
  let caja, sticky;
  if (esAuto) {
    caja = document.createElement("section"); caja.className = "bloque no-print"; caja.innerHTML = barraHTML("prog-auto", "📊 Mi progreso en la autoevaluación") + '<p class="prog-detalle"></p>' + BOTON_ENVIO;
    const ult = [...document.querySelectorAll("main section.bloque")].pop(); ult.after(caja);
  } else {
    caja = document.createElement("section"); caja.className = "bloque no-print"; caja.innerHTML = barraHTML("prog-act", "📊 Mi progreso: actividades resueltas correctamente") + '<div class="prog-bloques"></div>' + BOTON_ENVIO;
    const primero = document.querySelector("main section.bloque"); primero.after(caja);
    sticky = document.createElement("div"); sticky.className = "prog-flotante no-print"; sticky.innerHTML = '<span></span><div class="prog-pista"><div class="prog-relleno"></div></div>';
    document.body.appendChild(sticky);
    new IntersectionObserver(([e]) => sticky.classList.toggle("visible", !e.isIntersecting && e.boundingClientRect.top < 0)).observe(caja);
  }
  const calcular = () => {
    const est = acts.map((a, ai) => {
      const spec = CORRIGE[ai], e = estadoAct(a, spec), ins = a.querySelector(".insignia");
      if (ins) { ins.hidden = e === "vacia"; ins.className = "insignia no-print est-" + e; ins.textContent = e === "vacia" ? "" : LEYENDA[e](spec && spec.j); }
      a.classList.toggle("act-ok", e === "ok"); a.classList.toggle("act-revisar", e === "revisar");
      return e;
    });
    const bien = est.map(e => e === "ok"), okActs = bien.filter(Boolean).length, P = leerProg();
    if (esAuto) {
      const q = document.getElementById("quiz"), nq = (window.QUIZ || []).length;
      const resp = q.querySelectorAll(".pregunta[data-hecha]").length, okq = q.querySelectorAll(".opcion.bien input:checked").length;
      let quizOk = okq; if (!resp && P.quizOk !== undefined) quizOk = P.quizOk;   // al recargar, se conserva el último intento
      const total = nq + acts.length, ok = quizOk + okActs;
      pintarBarra(caja, ok, total, mensaje);
      caja.querySelector(".prog-detalle").textContent = `Parte 1: ${quizOk} de ${nq} preguntas correctas · Parte 2: ${okActs} de ${acts.length} ejercicios resueltos correctamente.`;
      P.auto = { ok, total }; P.quizOk = quizOk;
    } else {
      pintarBarra(caja, okActs, acts.length, mensaje);
      caja.querySelector(".prog-bloques").innerHTML = [...document.querySelectorAll(".clase-tit")].map(ct => {
        const sec = ct.closest("section"); const idx = acts.map((a, i) => sec.contains(a) ? i : -1).filter(i => i >= 0);
        const n = idx.filter(i => bien[i]).length; return `<span class="prog-chip${n === idx.length ? " lleno" : ""}">Bloque ${ct.querySelector(".num").textContent}: ${n} de ${idx.length}</span>`;
      }).join("");
      const pct = Math.round(okActs / acts.length * 100);
      sticky.querySelector("span").textContent = `📊 ${okActs} de ${acts.length} actividades correctas`;
      sticky.querySelector(".prog-relleno").style.width = pct + "%";
      P.acts = { ok: okActs, total: acts.length };
    }
    guardarProg(P);
  };
  let t; const programar = () => { clearTimeout(t); t = setTimeout(calcular, 250); };
  document.addEventListener("input", programar); document.addEventListener("change", programar);
  document.getElementById("quiz-reiniciar")?.addEventListener("click", () => { const P = leerProg(); delete P.quizOk; guardarProg(P); setTimeout(calcular, 50); });
  calcular();
}
// Texto que viaja a la planilla en la columna "Progreso"
window.progresoSitio = () => {
  const P = leerProg(), partes = [];
  if (P.acts) partes.push(`Actividades correctas: ${P.acts.ok} de ${P.acts.total} (${Math.round(P.acts.ok / P.acts.total * 100)} %)`);
  if (P.auto) partes.push(`Autoevaluación: ${P.auto.ok} de ${P.auto.total} (${Math.round(P.auto.ok / P.auto.total * 100)} %)`);
  return partes.join(" · ");
};
window.addEventListener("load", () => setTimeout(iniciarProgreso, 60));
