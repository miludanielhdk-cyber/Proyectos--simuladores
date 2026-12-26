/* raices.js · Revisión final (10/12/2026)
   Convierte las raíces escritas como texto (√64, √(x + 1), ∛27, √x) en raíces
   en formato de ecuación (MathML): la barra del radical cubre todo el radicando
   y el índice 3 queda arriba a la izquierda, como en los libros.
   Funciona también con el contenido que se agrega después (clave de corrección,
   autoevaluación y simuladores), gracias a un MutationObserver. */
(function () {
  "use strict";
  var NS = "http://www.w3.org/1998/Math/MathML";
  var SALTAR = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, OPTION: 1, SELECT: 1, INPUT: 1, math: 1, MATH: 1 };
  // Radicando: (…) con paréntesis balanceados de un nivel, o letras+(…) (ej. DCM(32; 48)),
  // o número con miles separados por espacio o punto, o una letra / casillero.
  var RE = /([√∛])(\((?:[^()]|\([^()]*\))*\)|[A-Za-z]+\([^()]*\)|\d+(?:[ .  ]\d{3})*(?:,\d+)?|[A-Za-z▢])/g;

  function el(tag, txt) { var e = document.createElementNS(NS, tag); if (txt != null) e.textContent = txt; return e; }

  // Arma una fila MathML a partir de un texto simple (números, letras y operadores).
  function fila(txt) {
    var row = el("mrow");
    var tokens = txt.match(/\d+(?:[ .  ]\d{3})*(?:,\d+)?|[A-Za-z]+|▢|[²³]|\S/g) || [];
    tokens.forEach(function (t) {
      if (/^[²³]$/.test(t) && row.lastChild) {
        var base = row.lastChild; row.removeChild(base);
        var sup = el("msup"); sup.appendChild(base); sup.appendChild(el("mn", t === "²" ? "2" : "3"));
        row.appendChild(sup);
      } else if (/^\d/.test(t)) row.appendChild(el("mn", t));
      else if (/^[A-Za-z]+$/.test(t) && t.length > 1) row.appendChild(el("mi", t)).setAttribute("mathvariant", "normal");
      else if (/^[A-Za-z▢]$/.test(t)) row.appendChild(el("mi", t));
      else { var op = el("mo", t); if (t === ":") { op.setAttribute("lspace", ".22em"); op.setAttribute("rspace", ".22em"); } row.appendChild(op); }
    });
    return row;
  }

  function raiz(sim, rad) {
    if (rad.charAt(0) === "(" && rad.charAt(rad.length - 1) === ")") rad = rad.slice(1, -1);
    var m = el("math"); m.setAttribute("class", "mat");
    var r;
    if (sim === "√") { r = el("msqrt"); r.appendChild(fila(rad)); }
    else { r = el("mroot"); r.appendChild(fila(rad)); r.appendChild(el("mn", "3")); }
    m.appendChild(r);
    return m;
  }

  function procesarTexto(nodo) {
    var t = nodo.nodeValue;
    if (!t || t.indexOf("√") < 0 && t.indexOf("∛") < 0) return;
    RE.lastIndex = 0;
    if (!RE.test(t)) return;
    RE.lastIndex = 0;
    var frag = document.createDocumentFragment(), ult = 0, m;
    while ((m = RE.exec(t))) {
      if (m.index > ult) frag.appendChild(document.createTextNode(t.slice(ult, m.index)));
      frag.appendChild(raiz(m[1], m[2]));
      ult = m.index + m[0].length;
    }
    if (ult < t.length) frag.appendChild(document.createTextNode(t.slice(ult)));
    nodo.parentNode.replaceChild(frag, nodo);
  }

  function recorrer(raizNodo) {
    if (!raizNodo) return;
    if (raizNodo.nodeType === 3) { if (raizNodo.parentNode && !saltar(raizNodo.parentNode)) procesarTexto(raizNodo); return; }
    if (raizNodo.nodeType !== 1 || saltar(raizNodo)) return;
    var w = document.createTreeWalker(raizNodo, NodeFilter.SHOW_TEXT, null), lista = [], n;
    while ((n = w.nextNode())) if (!saltar(n.parentNode)) lista.push(n);
    lista.forEach(procesarTexto);
  }

  function saltar(e) {
    while (e && e.nodeType === 1) {
      if (SALTAR[e.nodeName] || e.namespaceURI === NS) return true;
      e = e.parentNode;
    }
    return false;
  }

  function iniciar() {
    recorrer(document.body);
    new MutationObserver(function (muts) {
      muts.forEach(function (mu) {
        if (mu.type === "characterData") recorrer(mu.target);
        mu.addedNodes.forEach(function (n) { recorrer(n); });
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
