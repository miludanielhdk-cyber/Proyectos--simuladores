/* ===== Primeros pasos en la 718 · versión en papel del diagnóstico (sin respuestas) ===== */
(() => {
  // orden fijo de las opciones en el papel, para que la respuesta correcta no quede siempre primera
  const ORD = [[1, 0, 2, 3], [3, 1, 0, 2], [2, 1, 3, 0], [0, 2, 1, 3]]; let k = 0, n = 0;
  document.getElementById("papel").innerHTML = EJES.map(e => `<h3>${e.n}</h3>` + FORMAS.A.filter(p => p.e === e.id).map(p => { n++;
    const nose = '<span class="o">Todavía no lo sé</span>';
    const r = p.t === "op" ? ORD[k++ % 4].map(j => `<span class="o">${p.ops[j]}</span>`).join("") + nose : `<span>Respuesta: ${p.pre || ""} ______________ ${p.pos || ""}</span>` + nose;
    return `<div class="papel-it"><b>${n}.</b><div>${p.q}${p.fig ? `<div class="dg-fig">${p.fig}</div>` : ""}<div class="papel-ops">${r}</div></div></div>`; }).join("")).join("");
  document.getElementById("pap-btn").onclick = () => { window.print(); if (window.self !== window.top) document.getElementById("pap-msg").textContent = "Si no se abrió la impresión, abrí el sitio publicado en una pestaña nueva."; };
})();
