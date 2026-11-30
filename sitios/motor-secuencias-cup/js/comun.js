/* ===== comun.js · utilidades compartidas por todos los sitios (no editar por tema) ===== */
const fmt = n => n.toLocaleString("es-AR");
function leer(id, min = 0) { const v = parseInt(document.getElementById(id).value, 10); return Number.isFinite(v) && v >= min ? v : null; }
const al = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const mezclar = arr => arr.map(v => [Math.random(), v]).sort((p, q) => p[0] - q[0]).map(v => v[1]);

/* ---------- festejo ---------- */
function festejar(texto = "¡Muy bien!") {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colores = ["#F59E0B", "#0E7C7B", "#EF6F6C", "#7C5CC4", "#2E9E5B", "#1E3A5F"];
  for (let i = 0; i < 70; i++) {
    const c = document.createElement("div");
    c.className = "confeti";
    c.style.left = Math.random() * 100 + "vw";
    c.style.background = colores[i % colores.length];
    c.style.animationDuration = 1.6 + Math.random() * 1.6 + "s";
    c.style.animationDelay = Math.random() * .3 + "s";
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 3600);
  }
  const k = document.createElement("div");
  k.className = "cartel"; k.textContent = texto;
  document.body.appendChild(k); setTimeout(() => k.remove(), 1900);
}
const FRASES = ["¡Muy bien! 😊", "¡Excelente! 🌟", "¡Genial! 🎉", "¡Lo lograste! 💪", "¡Impecable! ✨"];
/* ---------- autoevaluación ---------- */
function iniciarQuiz() {
  const cont = document.getElementById("quiz"); if (!cont || !window.QUIZ) return;
  let puntos = 0, respondidas = 0;
  cont.innerHTML = QUIZ.map((p, i) => {
    const ops = mezclar(p.ops.map((o, k) => ({ o, ok: k === 0 })));
    return `<div class="pregunta"><h4>${i + 1}. ${p.q}</h4>${ops.map(x => `<label class="opcion"><input type="radio" name="q${i}" data-ok="${x.ok}"> ${x.o}</label>`).join("")}<div class="pista">💡 ${p.pista}</div></div>`;
  }).join("");
  const marcador = document.getElementById("marcador");
  const i_ = q => [...cont.querySelectorAll(".pregunta")].indexOf(q);
  if (window.REG) REG.quizNuevoIntento(QUIZ.length);
  cont.querySelectorAll(".pregunta").forEach(q => {
    q.querySelectorAll("input").forEach(inp => inp.addEventListener("change", () => {
      if (q.dataset.hecha) return;
      q.dataset.hecha = 1; respondidas++;
      const lab = inp.closest(".opcion");
      if (inp.dataset.ok === "true") { lab.classList.add("bien"); puntos++; }
      else { lab.classList.add("mal"); q.querySelector('input[data-ok="true"]').closest(".opcion").classList.add("bien"); q.querySelector(".pista").style.display = "block"; }
      q.querySelectorAll("input").forEach(x => x.disabled = true);
      if (window.REG) REG.quizRespuesta(i_(q), q.querySelector("h4").innerHTML, lab.innerHTML, q.querySelector('input[data-ok="true"]').closest(".opcion").innerHTML, inp.dataset.ok === "true", QUIZ.length);
      marcador.textContent = `Puntaje: ${puntos} de ${respondidas} respondidas (${QUIZ.length} en total)`;
      if (respondidas === QUIZ.length) {
        const msg = puntos >= 9 ? "¡Excelente!" : puntos >= 7 ? "¡Muy bien!" : puntos >= 5 ? "¡Bien! Repasá lo que falló" : "Repasemos juntos";
        document.getElementById("quiz-fin").innerHTML = `<div class="clave teal"><strong>${msg}</strong> Obtuviste ${puntos} de ${QUIZ.length}. ${puntos === QUIZ.length ? "¡Respondiste todo bien!" : "Leé las pistas de las preguntas que fallaste y volvé a intentarlo."}</div>`;
        if (puntos >= 7) festejar(msg);
      }
    }));
  });
  document.getElementById("quiz-reiniciar").onclick = () => { iniciarQuiz(); document.getElementById("quiz-fin").innerHTML = ""; marcador.textContent = "Puntaje: 0"; window.scrollTo(0, 0); };
}

/* ---------- clave de corrección (página de Actividades) ---------- */
function iniciarClave() {
  if (!window.CLAVE) return;
  const acts = document.querySelectorAll(".act");
  acts.forEach((a, i) => {
    if (!CLAVE[i]) return;
    const d = document.createElement("details"); d.className = "resp no-print";
    d.innerHTML = `<summary>✅ Ver respuestas de la actividad</summary><div class="resp-cuerpo">${CLAVE[i]}</div>`;
    a.appendChild(d);
  });
  const b = document.getElementById("clave-todas"); if (!b) return;
  b.onclick = () => {
    const ds = document.querySelectorAll("details.resp"), abrir = [...ds].some(d => !d.open);
    ds.forEach(d => d.open = abrir); b.textContent = abrir ? "🙈 Ocultar todas las respuestas" : "✅ Mostrar todas las respuestas";
  };
}

/* ---------- registro del estudiante y descarga en PDF (pedido de Hugo, 30/11/2026) ----------
   - En Inicio: nombre, apellido, fecha y curso.
   - En las páginas con actividades (y en el examen de práctica): un recuadro «Mi respuesta» por ítem
     y casilleros en las tablas para completar.
   - En la autoevaluación: se registran las respuestas elegidas y el puntaje de cada intento.
   - Botón «Descargar mi práctica en PDF»: arma un informe con todo y abre la ventana de impresión
     del navegador (elegir «Guardar como PDF»).
   Todo queda guardado SOLO en el navegador del estudiante (localStorage); no se envía a ningún lado.
   Se activa en los sitios del CUP (logo del CUP) o si la página trae <html data-registro="1">. */
window.REG = (() => {
  const activo = document.documentElement.dataset.registro === "1" || !!document.querySelector('img.logo[src*="logo-cup"]');
  if (!activo) return null;
  const sitio = (document.querySelector(".portada .etiqueta")?.textContent || document.title.split(" · ").slice(1).join(" · ") || "sitio").trim();
  const base = location.pathname.replace(/[^/]*$/, "");
  const CLAVE_DATOS = "registro-estudiante:datos";
  const CLAVE_SITIO = "registro-estudiante:" + base + "|" + sitio;
  const pagina = (location.pathname.split("/").pop() || "index.html").replace(/[?#].*$/, "") || "index.html";
  const tituloPag = (document.querySelector(".portada h1")?.textContent || document.title.split(" · ")[0]).trim();

  /* --- almacenamiento seguro (puede no estar disponible) --- */
  const mem = {};
  const leerJSON = (k, def) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return mem[k] ?? def; } };
  const guardarJSON = (k, v) => { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const borrar = k => { delete mem[k]; try { localStorage.removeItem(k); } catch (e) { } };
  const datos = () => leerJSON(CLAVE_DATOS, {});
  const reg = () => leerJSON(CLAVE_SITIO, { paginas: {}, quiz: [] });
  const guardarReg = r => guardarJSON(CLAVE_SITIO, r);

  const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const limpiar = h => String(h || "").replace(/<input[^>]*>/g, "").replace(/<textarea[\s\S]*?<\/textarea>/g, "").trim();
  const hoyISO = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  const fechaAR = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); return m ? `${m[3]}/${m[2]}/${m[1]}` : ""; };
  const completos = d => d.nombre && d.apellido && d.fecha && d.curso;

  /* --- estilos propios (se inyectan para no depender de estilos.css) --- */
  const css = `
.reg-barra{background:#FFF8EC;border-bottom:2px solid var(--naranja,#F59E0B)}
.reg-barra .contenedor{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;padding-top:8px;padding-bottom:8px;font-weight:700}
.reg-barra .reg-quien{color:var(--navy,#1E3A5F)} .reg-barra .reg-falta{color:#9A3412}
.reg-barra .btn{padding:8px 14px;font-size:.95rem}
.reg-form{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:12px 0}
@media (max-width:760px){.reg-form{grid-template-columns:1fr 1fr}}
@media (max-width:420px){.reg-form{grid-template-columns:1fr}}
.reg-form label{display:flex;flex-direction:column;gap:4px;font-weight:800;color:var(--navy,#1E3A5F)}
.reg-form input{font:inherit;font-weight:600;padding:10px 12px;border:2px solid var(--borde,#E5E7EB);border-radius:12px;background:#fff;color:var(--tinta,#1F2937)}
.reg-form input:focus,.reg-resp:focus,.reg-celda:focus{outline:3px solid var(--naranja2,#FFB938);border-color:var(--naranja,#F59E0B)}
.reg-acciones{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.reg-msg{font-weight:800} .reg-msg.ok{color:var(--verde,#2E9E5B)} .reg-msg.error{color:#B91C1C}
.reg-privacidad{font-size:.88rem;color:var(--gris,#6B7280);margin:10px 0 0}
.reg-resp{display:block;width:100%;box-sizing:border-box;min-height:64px;margin:6px 0 10px;padding:10px 12px;font:inherit;border:2px solid var(--borde,#E5E7EB);border-radius:12px;background:#FFFDF7;resize:vertical}
.reg-resp-lbl{display:block;font-size:.85rem;font-weight:800;color:var(--teal,#0E7C7B);margin-top:6px}
.reg-celda{width:100%;min-width:56px;box-sizing:border-box;font:inherit;text-align:center;padding:4px;border:1.5px dashed var(--teal,#0E7C7B);border-radius:8px;background:#FFFDF7}
.reg-guardado{font-size:.8rem;color:var(--verde,#2E9E5B);font-weight:800;margin-left:6px}
.reg-pdf-final{margin:18px 0 4px;text-align:center}
@media screen{.reg-con-resp .renglon{display:none}}
#reporte-pdf{display:none}
@media print{
  body.modo-reporte>*:not(#reporte-pdf){display:none!important}
  body.modo-reporte #reporte-pdf{display:block!important}
  .reg-barra,.reg-resp,.reg-resp-lbl,.reg-pdf-final{display:none!important}
}
#reporte-pdf{font-family:Nunito,Arial,sans-serif;color:#1F2937;font-size:11pt;line-height:1.4}
#reporte-pdf .rp-cab{display:flex;align-items:center;gap:14px;border-bottom:3px solid #F59E0B;padding-bottom:8px;margin-bottom:10px}
#reporte-pdf .rp-cab img{height:56px;width:auto}
#reporte-pdf .rp-cab b{display:block;color:var(--navy,#1E3A5F);font-size:12pt}
#reporte-pdf h1{font-size:16pt;color:var(--navy,#1E3A5F);margin:6px 0 2px}
#reporte-pdf h2{font-size:13pt;color:#fff;background:var(--navy,#1E3A5F);padding:5px 10px;border-radius:6px;margin:16px 0 8px;-webkit-print-color-adjust:exact;print-color-adjust:exact;break-after:avoid}
#reporte-pdf h3{font-size:11.5pt;color:var(--navy,#1E3A5F);margin:10px 0 4px;break-after:avoid}
#reporte-pdf table{border-collapse:collapse;width:100%;margin:6px 0}
#reporte-pdf td,#reporte-pdf th{border:1px solid #CBD5E1;padding:5px 8px;text-align:left;vertical-align:top}
#reporte-pdf th{background:#E8F4FB;-webkit-print-color-adjust:exact;print-color-adjust:exact}
#reporte-pdf .rp-datos td{width:25%}
#reporte-pdf .rp-item{border-left:4px solid #0E7C7B;padding:4px 0 4px 10px;margin:6px 0;break-inside:avoid}
#reporte-pdf .rp-q{font-weight:700}
#reporte-pdf .rp-a{white-space:pre-wrap;background:#FFFDF7;border:1px solid #E5E7EB;border-radius:6px;padding:6px 8px;margin-top:4px}
#reporte-pdf .rp-vacio{color:#9CA3AF;font-style:italic}
#reporte-pdf .ok{color:#15803D;font-weight:800} #reporte-pdf .mal{color:#B91C1C;font-weight:800}
#reporte-pdf .rp-pie{margin-top:18px;border-top:1px solid #CBD5E1;padding-top:6px;font-size:8.5pt;color:#555}
#reporte-pdf .fr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.05;margin:0 .12em;font-weight:800}
#reporte-pdf .fr>span:first-child{border-bottom:1.5px solid currentColor;padding:0 .15em}
#reporte-pdf img{max-width:100%}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* --- formulario de datos (en Inicio) --- */
  function formularioDatos() {
    const d = datos();
    const sec = document.createElement("section");
    sec.className = "bloque no-print"; sec.id = "mis-datos";
    sec.innerHTML = `<h2>👤 Mis datos</h2>
<p>Completá tus datos antes de empezar. Van a aparecer en el PDF con tu práctica (actividades, autoevaluación${document.querySelector('.menu a[href*="examen"]') ? " y examen de práctica" : ""}).</p>
<div class="reg-form">
  <label>Nombre<input id="reg-nombre" autocomplete="given-name" maxlength="40" value="${esc(d.nombre)}"></label>
  <label>Apellido<input id="reg-apellido" autocomplete="family-name" maxlength="40" value="${esc(d.apellido)}"></label>
  <label>Fecha<input id="reg-fecha" type="date" value="${esc(d.fecha || hoyISO())}"></label>
  <label>Curso<input id="reg-curso" maxlength="20" placeholder="Ej.: 1.º A" value="${esc(d.curso)}"></label>
</div>
<div class="reg-acciones">
  <button class="btn" id="reg-guardar">💾 Guardar mis datos</button>
  <button class="btn navy" data-reg-pdf>📄 Descargar mi práctica en PDF</button>
  <span class="reg-msg" id="reg-msg" aria-live="polite"></span>
</div>
<p class="reg-privacidad">🔒 Tus datos y tus respuestas quedan guardados solo en este dispositivo y no se envían a ningún lado. Si usás una computadora compartida, al terminar tocá
<button class="btn sec" id="reg-borrar" style="padding:4px 10px;font-size:.85rem">🗑️ Borrar mis datos y respuestas</button></p>`;
    const cont = document.querySelector("main .contenedor") || document.querySelector("main");
    if (!cont) return;
    cont.insertBefore(sec, cont.firstChild);
    const msg = sec.querySelector("#reg-msg");
    sec.querySelector("#reg-guardar").onclick = () => {
      const v = id => sec.querySelector(id).value.trim();
      const nuevo = { nombre: v("#reg-nombre"), apellido: v("#reg-apellido"), fecha: v("#reg-fecha"), curso: v("#reg-curso") };
      if (!completos(nuevo)) { msg.className = "reg-msg error"; msg.textContent = "Completá los cuatro datos."; return; }
      guardarJSON(CLAVE_DATOS, nuevo); msg.className = "reg-msg ok"; msg.textContent = "✔ Datos guardados."; actualizarBarra();
    };
    let confirmar = false;
    sec.querySelector("#reg-borrar").onclick = e => {
      if (!confirmar) { confirmar = true; e.target.textContent = "⚠️ Tocá otra vez para confirmar"; setTimeout(() => { confirmar = false; e.target.textContent = "🗑️ Borrar mis datos y respuestas"; }, 4000); return; }
      borrar(CLAVE_DATOS); borrar(CLAVE_SITIO); location.reload();
    };
  }

  /* --- barra superior con los datos y el botón de PDF (en todas las páginas) --- */
  let barra;
  function crearBarra() {
    barra = document.createElement("div"); barra.className = "reg-barra no-print";
    const nav = document.querySelector("nav.menu");
    if (nav) nav.after(barra); else document.body.prepend(barra);
    actualizarBarra();
  }
  function actualizarBarra() {
    if (!barra) return;
    const d = datos();
    const quien = completos(d) ? `<span class="reg-quien">👤 ${esc(d.nombre)} ${esc(d.apellido)} · ${esc(d.curso)} · ${fechaAR(d.fecha)}</span>`
      : `<span class="reg-falta">👤 Todavía no completaste tus datos.</span>`;
    const link = pagina === "index.html" ? `<a class="btn sec" href="#mis-datos">✏️ ${completos(d) ? "Editar" : "Completar"} mis datos</a>`
      : `<a class="btn sec" href="index.html#mis-datos">✏️ ${completos(d) ? "Editar" : "Completar"} mis datos</a>`;
    barra.innerHTML = `<div class="contenedor">${quien}<span class="reg-acciones">${link}<button class="btn navy" data-reg-pdf>📄 Descargar PDF</button></span></div>`;
    document.querySelectorAll(".solo-print p").forEach(p => {
      if (completos(d) && /Nombre y apellido/.test(p.textContent)) p.innerHTML = `<b>Nombre y apellido:</b> ${esc(d.nombre)} ${esc(d.apellido)} &nbsp; <b>Curso:</b> ${esc(d.curso)} &nbsp; <b>Fecha:</b> ${fechaAR(d.fecha)}`;
    });
  }

  /* --- respuestas en actividades y examen de práctica --- */
  function prepararActividades() {
    const acts = [...document.querySelectorAll("main .act")].filter(a => !a.closest("details"));
    if (!acts.length) return;
    const r = reg();
    const P = r.paginas[pagina] || (r.paginas[pagina] = { titulo: tituloPag, acts: {} });
    P.titulo = tituloPag; P.total = acts.length;
    let campos = 0;
    acts.forEach((act, ai) => {
      const h4 = act.querySelector("h4");
      const claseTit = (() => { let e = act.previousElementSibling; while (e && !e.classList.contains("clase-tit")) e = e.previousElementSibling; return e ? e.querySelector("h3")?.innerHTML || "" : ""; })();
      const A = P.acts[ai] || (P.acts[ai] = {});
      A.consigna = limpiar(h4 ? h4.innerHTML : ""); A.clase = limpiar(claseTit); A.items = A.items || {};
      act.classList.add("reg-con-resp");
      const agregar = (cont, clave, enunciado, despuesDe) => {
        const id = `reg-${ai}-${clave}`;
        const lbl = document.createElement("label"); lbl.className = "reg-resp-lbl no-print"; lbl.htmlFor = id; lbl.textContent = "✍️ Mi respuesta";
        const ta = document.createElement("textarea"); ta.className = "reg-resp no-print"; ta.id = id; ta.rows = 2;
        ta.placeholder = "Escribí acá tu resultado y los pasos principales…";
        ta.value = A.items[clave]?.a || "";
        if (despuesDe) { despuesDe.after(lbl); lbl.after(ta); } else { cont.appendChild(lbl); cont.appendChild(ta); }
        let t; ta.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => {
          const rr = reg(); const PP = rr.paginas[pagina] || (rr.paginas[pagina] = P); const AA = PP.acts[ai] || (PP.acts[ai] = A);
          AA.items = AA.items || {}; AA.items[clave] = { q: enunciado, a: ta.value }; PP.titulo = tituloPag; PP.total = acts.length;
          AA.consigna = A.consigna; AA.clase = A.clase; guardarReg(rr);
        }, 350); });
        campos++;
      };
      const lis = [...act.querySelectorAll(":scope > ol > li, :scope > ul > li")];
      const lisConRenglon = lis.filter(li => li.querySelector(":scope > .renglon"));
      if (lisConRenglon.length) {
        lisConRenglon.forEach((li, k) => {
          const copia = li.cloneNode(true); copia.querySelectorAll(".renglon").forEach(x => x.remove());
          const rs = li.querySelectorAll(":scope > .renglon");
          agregar(li, "i" + k, limpiar(copia.innerHTML), rs[rs.length - 1]);
        });
      }
      const rsAct = act.querySelectorAll(":scope > .renglon");
      if (rsAct.length) agregar(act, "g", "", rsAct[rsAct.length - 1]);
      // tablas para completar
      act.querySelectorAll("table.tabla-act").forEach((tb, ti) => {
        if (tb.closest("details")) return;
        const vacias = [...tb.querySelectorAll("tbody td")].filter(td => !td.textContent.replace(/ /g, " ").trim() && !td.querySelector("*:not(br)"));
        if (!vacias.length) return;
        const clave = "t" + ti;
        const guardadas = A.items[clave]?.celdas || {};
        vacias.forEach(td => {
          const fila = td.parentElement.rowIndex, col = td.cellIndex, k = fila + "-" + col;
          const inp = document.createElement("input"); inp.className = "reg-celda"; inp.value = guardadas[k] || "";
          inp.setAttribute("aria-label", `Fila ${fila}, columna ${col + 1}`);
          td.textContent = ""; td.appendChild(inp);
          inp.addEventListener("input", () => {
            const rr = reg(); const PP = rr.paginas[pagina] || (rr.paginas[pagina] = P); const AA = PP.acts[ai] || (PP.acts[ai] = A);
            AA.items = AA.items || {}; const it = AA.items[clave] || (AA.items[clave] = { tabla: true, celdas: {} });
            it.celdas[k] = inp.value; it.html = tablaHTML(tb); AA.consigna = A.consigna; AA.clase = A.clase; PP.titulo = tituloPag; PP.total = acts.length; guardarReg(rr);
          });
        });
        campos++;
      });
      // actividad sin renglones ni tablas (ej.: lista de ítems cortos): un recuadro general
      if (!lisConRenglon.length && !rsAct.length && !act.querySelector("input.reg-celda")) agregar(act, "g", "", act.querySelector(":scope > ol, :scope > ul, :scope > .figs, :scope > div") || h4);
    });
    guardarReg(r);
    // botón de PDF al final de la página
    if (campos) {
      const ult = acts[acts.length - 1].closest("section") || acts[acts.length - 1].parentElement;
      const b = document.createElement("div"); b.className = "reg-pdf-final no-print";
      b.innerHTML = `<button class="btn navy" data-reg-pdf>📄 Descargar mi práctica en PDF</button>`;
      ult.appendChild(b);
    }
  }
  function tablaHTML(tb) {
    const c = tb.cloneNode(true);
    c.querySelectorAll("input.reg-celda").forEach(i => { const s = document.createElement("b"); s.textContent = i.value || "—"; i.replaceWith(s); });
    c.removeAttribute("class"); return c.outerHTML;
  }

  /* --- autoevaluación --- */
  let nuevoIntento = true;
  function quizNuevoIntento() { nuevoIntento = true; }
  function quizRespuesta(i, q, elegida, correcta, ok, total) {
    const r = reg(); r.quiz = r.quiz || [];
    if (nuevoIntento || !r.quiz.length) { r.quiz.push({ inicio: new Date().toISOString(), total, resp: {} }); nuevoIntento = false; if (r.quiz.length > 5) r.quiz.shift(); }
    const it = r.quiz[r.quiz.length - 1]; it.total = total;
    it.resp[i] = { q: limpiar(q).replace(/^\s*\d+\.\s*/, ""), elegida: limpiar(elegida), correcta: limpiar(correcta), ok };
    guardarReg(r);
    const n = Object.keys(it.resp).length;
    if (n === total) { const fin = document.getElementById("quiz-fin"); if (fin && !fin.querySelector("[data-reg-pdf]")) { const d = document.createElement("div"); d.className = "reg-pdf-final no-print"; d.innerHTML = `<button class="btn navy" data-reg-pdf>📄 Descargar mi práctica en PDF</button>`; fin.after(d); } }
  }

  /* --- informe para el PDF --- */
  function informeHTML() {
    const d = datos(), r = reg();
    const logo = document.querySelector("img.logo")?.getAttribute("src") || "";
    const escuela = document.querySelector(".encabezado .escuela")?.childNodes[0]?.textContent?.trim() || "";
    const chip = document.querySelector(".curso-chip")?.textContent?.trim() || "";
    const ahora = new Date();
    let h = `<div class="rp-cab">${logo ? `<img src="${esc(new URL(logo, location.href).href)}" alt="">` : ""}<div><b>${esc(escuela)}</b>${esc(chip)}</div></div>
<h1>Registro de práctica · ${esc(sitio)}</h1>
<table class="rp-datos"><tr><th>Nombre</th><th>Apellido</th><th>Curso</th><th>Fecha</th></tr>
<tr><td>${esc(d.nombre) || "&nbsp;"}</td><td>${esc(d.apellido) || "&nbsp;"}</td><td>${esc(d.curso) || "&nbsp;"}</td><td>${fechaAR(d.fecha) || "&nbsp;"}</td></tr></table>
<p style="font-size:9pt;color:#555">PDF generado el ${ahora.toLocaleDateString("es-AR")} a las ${String(ahora.getHours()).padStart(2, "0")}:${String(ahora.getMinutes()).padStart(2, "0")} h.</p>`;
    const paginas = Object.entries(r.paginas || {});
    paginas.sort((a, b) => (/examen/i.test(a[0]) ? 1 : 0) - (/examen/i.test(b[0]) ? 1 : 0));
    let hubo = false;
    paginas.forEach(([, P]) => {
      const acts = Object.entries(P.acts || {}).filter(([, A]) => Object.values(A.items || {}).some(it => (it.a || "").trim() || (it.celdas && Object.values(it.celdas).some(v => (v || "").trim()))));
      if (!acts.length) return;
      hubo = true;
      h += `<h2>${/examen/i.test(P.titulo) ? "📝" : "✏️"} ${esc(P.titulo)}</h2><p>Actividades con respuesta: <b>${acts.length}</b> de ${P.total || acts.length}.</p>`;
      let claseAnt = "";
      acts.sort((a, b) => a[0] - b[0]).forEach(([, A]) => {
        if (A.clase && A.clase !== claseAnt) { h += `<h3>${A.clase}</h3>`; claseAnt = A.clase; }
        h += `<div class="rp-item"><div class="rp-q">${A.consigna}</div>`;
        Object.entries(A.items).sort().forEach(([k, it]) => {
          if (it.tabla) { h += it.html || ""; return; }
          const txt = (it.a || "").trim();
          h += (it.q ? `<div style="margin-top:6px">${it.q}</div>` : "") + `<div class="rp-a">${txt ? esc(txt) : '<span class="rp-vacio">(sin responder)</span>'}</div>`;
        });
        h += `</div>`;
      });
    });
    const intentos = (r.quiz || []).filter(x => Object.keys(x.resp || {}).length);
    if (intentos.length) {
      hubo = true;
      const ult = intentos[intentos.length - 1], res = Object.entries(ult.resp).sort((a, b) => a[0] - b[0]);
      const pts = res.filter(([, x]) => x.ok).length;
      h += `<h2>🏆 Autoevaluación</h2><p>Último intento (${new Date(ult.inicio).toLocaleDateString("es-AR")}): <b>${pts} de ${ult.total}</b> correctas${res.length < ult.total ? ` (respondió ${res.length} de ${ult.total})` : ""}.</p>`;
      if (intentos.length > 1) h += `<p>Intentos anteriores: ${intentos.slice(0, -1).map(x => `${Object.values(x.resp).filter(y => y.ok).length}/${x.total}`).join(" · ")}</p>`;
      h += `<table><tr><th>#</th><th>Pregunta</th><th>Respuesta elegida</th><th></th></tr>` + res.map(([i, x]) =>
        `<tr><td>${+i + 1}</td><td>${x.q}</td><td>${x.elegida}${x.ok ? "" : `<br><small>Correcta: ${x.correcta}</small>`}</td><td class="${x.ok ? "ok" : "mal"}">${x.ok ? "✔" : "✘"}</td></tr>`).join("") + `</table>`;
    }
    if (!hubo) h += `<p class="rp-vacio">Todavía no hay respuestas registradas en este sitio. Resolvé las actividades, la autoevaluación${document.querySelector('.menu a[href*="examen"]') ? " o el examen de práctica" : ""} y volvé a descargar.</p>`;
    const pie = document.querySelector("footer.pie");
    h += `<div class="rp-pie">${pie ? [...pie.children].map(x => esc(x.textContent.trim())).join("<br>") : ""}</div>`;
    return h;
  }

  function descargarPDF(boton) {
    const d = datos();
    if (!completos(d)) {
      if (pagina === "index.html") { const m = document.getElementById("reg-msg"); if (m) { m.className = "reg-msg error"; m.textContent = "Primero completá y guardá tus datos."; } document.getElementById("mis-datos")?.scrollIntoView({ behavior: "smooth" }); }
      else location.href = "index.html#mis-datos";
      return;
    }
    // guardar cualquier respuesta que se esté escribiendo
    document.querySelectorAll("textarea.reg-resp").forEach(t => t.dispatchEvent(new Event("input")));
    setTimeout(() => {
      const nombreArchivo = `${d.apellido}_${d.nombre}_${sitio}`.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w]+/g, "_").slice(0, 80);
      const html = informeHTML();
      const enMarco = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
      if (!enMarco) {
        let rep = document.getElementById("reporte-pdf");
        if (!rep) { rep = document.createElement("div"); rep.id = "reporte-pdf"; document.body.appendChild(rep); }
        rep.innerHTML = html;
        const tit = document.title; document.title = nombreArchivo;
        document.body.classList.add("modo-reporte");
        const fin = () => { document.body.classList.remove("modo-reporte"); document.title = tit; window.removeEventListener("afterprint", fin); };
        window.addEventListener("afterprint", fin);
        setTimeout(() => { window.print(); setTimeout(fin, 1500); }, 300);
        return;
      }
      // dentro de un marco (vista previa): se abre el informe aparte o se descarga
      const doc = `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${esc(nombreArchivo)}</title><style>${css.replace(/#reporte-pdf\{display:none\}/, "")}@page{size:A4;margin:14mm}body{margin:20px}</style></head><body><div id="reporte-pdf" style="display:block">${html}</div><script>window.onload=()=>setTimeout(()=>window.print(),400)<\/script></body></html>`;
      const url = URL.createObjectURL(new Blob([doc], { type: "text/html" }));
      const w = window.open(url, "_blank");
      if (!w) { const a = document.createElement("a"); a.href = url; a.download = nombreArchivo + ".html"; document.body.appendChild(a); a.click(); a.remove(); }
    }, 400);
  }

  function iniciar() {
    if (pagina === "index.html" || !document.querySelector(".menu a.activo") || document.querySelector('.menu a.activo')?.getAttribute("href") === "index.html") formularioDatos();
    crearBarra();
    prepararActividades();
    document.addEventListener("click", e => { const b = e.target.closest("[data-reg-pdf]"); if (b) { e.preventDefault(); descargarPDF(b); } });
    if (location.hash === "#mis-datos") setTimeout(() => document.getElementById("mis-datos")?.scrollIntoView(), 200);
  }
  return { iniciar, quizNuevoIntento, quizRespuesta, informeHTML };
})();

/* El archivo del tema (js/tema.js) define iniciarTema() con sus simuladores. */
document.addEventListener("DOMContentLoaded", () => {
  if (typeof iniciarTema === "function") iniciarTema();
  iniciarQuiz();
  iniciarClave();
  if (window.REG) REG.iniciar();
  document.querySelectorAll("[data-imprimir]").forEach(b => b.addEventListener("click", () => window.print()));
});
