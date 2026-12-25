// MOTOR · Genera los tres Word (docente, cuadernillo, evaluación) a partir de ./content.json
// Uso (desde la carpeta de trabajo): node <motor>/build_docx.js
const fs = require("fs");
const path = require("path");
const MOTOR = __dirname;
const {
  Document, Packer, Paragraph, TextRun, ImageRun, Table, TableRow, TableCell, WidthType, ShadingType,
  AlignmentType, BorderStyle, HeadingLevel, Header, Footer, PageNumber, LevelFormat,
  Math: OMath, MathRun, MathFraction, MathRadical, MathSuperScript, PageBreak, VerticalAlign, TableLayoutType,
} = require("docx");

const D = JSON.parse(fs.readFileSync("content.json", "utf8"));
const CURSOS = JSON.parse(fs.readFileSync(path.join(MOTOR, "cursos.json"), "utf8"));
const M = Object.assign({}, CURSOS[D.meta.curso_id], D.meta);
const NAVY = M.navy || "1E3A5F", ORANGE = "F59E0B", TEAL = "0E7C7B", SOFT = "FFF4DC", SOFT2 = "E6F4F3", GRAY = "6B7280";
const FONT = "Calibri";
const W = 9638; // ancho útil A4 con márgenes de 2 cm (11906 - 2*1134)

// ---------- utilidades ----------
const LETRAS = "abcdefghij";
function frac(n, d) {
  return new OMath({ children: [new MathFraction({ numerator: [new MathRun(n)], denominator: [new MathRun(d)] })] });
}
// contenido matemático de un radicando: texto con fracciones {a/b} adentro
function mathKids(t) {
  const out = [], re = /\{([^{}\/]+)\/([^{}]+)\}/g;
  let last = 0, m;
  while ((m = re.exec(t)) !== null) {
    if (m.index > last) out.push(new MathRun(t.slice(last, m.index)));
    out.push(new MathFraction({ numerator: [new MathRun(m[1])], denominator: [new MathRun(m[2])] }));
    last = re.lastIndex;
  }
  if (last < t.length) out.push(new MathRun(t.slice(last)));
  return out.length ? out : [new MathRun(" ")];
}
// √{radicando} o √[índice]{radicando} → raíz de ecuación de Word (la barra cubre todo el radicando)
function radical(idx, rad) {
  const o = { children: mathKids(rad) };
  if (idx) o.degree = [new MathRun(idx)];
  return new OMath({ children: [new MathRadical(o)] });
}
// convierte "texto {3/8} texto √{16} √[3]{27}" en runs con fracciones apiladas y raíces en formato de ecuación
// parser de notación anidada (20/12/2026): {num/den}, √{x}, √[n]{x}, base{↑m/n} (mismo criterio que notacion.py)
function cierre(s, i) { let d = 0; for (let k = i; k < s.length; k++) { if (s[k] === "{") d++; else if (s[k] === "}") { d--; if (d === 0) return k; } } return -1; }
function barra(s) { let d = 0; for (let k = 0; k < s.length; k++) { const c = s[k]; if (c === "{") d++; else if (c === "}") d--; else if (c === "/" && d === 0) return k; } return -1; }
function parse(s) {
  s = String(s); const out = []; let buf = "", i = 0;
  const flush = () => { if (buf) { out.push(["txt", buf]); buf = ""; } };
  while (i < s.length) {
    const c = s[i];
    if (c === "√") {
      let j = i + 1, idx = null;
      if (s[j] === "[") { const k = s.indexOf("]", j); if (k > 0) { idx = s.slice(j + 1, k); j = k + 1; } }
      if (s[j] === "{") { const k = cierre(s, j); if (k > 0) { flush(); out.push(["rad", idx, parse(s.slice(j + 1, k))]); i = k + 1; continue; } }
    }
    if (c === "{") {
      const k = cierre(s, i);
      if (k > 0) {
        const inner = s.slice(i + 1, k);
        if (inner.startsWith("↑")) {
          const m = buf.match(/(\([^()]*\)|[0-9A-Za-zα-ωπ]+)$/), r = inner.slice(1), b = barra(r);
          if (m && b > 0) { buf = buf.slice(0, buf.length - m[1].length); flush(); out.push(["pot", m[1], parse(r.slice(0, b)), parse(r.slice(b + 1))]); i = k + 1; continue; }
        }
        const b = barra(inner);
        if (b > 0) { flush(); out.push(["frac", parse(inner.slice(0, b)), parse(inner.slice(b + 1))]); i = k + 1; continue; }
      }
    }
    buf += c; i++;
  }
  flush(); return out;
}
function mnodes(ns) {
  const o = ns.map(x => x[0] === "txt" ? new MathRun(x[1])
    : x[0] === "frac" ? new MathFraction({ numerator: mnodes(x[1]), denominator: mnodes(x[2]) })
    : x[0] === "rad" ? new MathRadical(Object.assign({ children: mnodes(x[2]) }, x[1] ? { degree: [new MathRun(x[1])] } : {}))
    : new MathSuperScript({ children: [new MathRun(x[1])], superScript: [new MathFraction({ numerator: mnodes(x[2]), denominator: mnodes(x[3]) })] }));
  return o.length ? o : [new MathRun(" ")];
}
function runs(text, opts = {}) {
  return parse(text).map(x => x[0] === "txt" ? new TextRun({ text: x[1], font: FONT, ...opts }) : new OMath({ children: mnodes([x]) }));
}
// licencia Creative Commons (CUP) al final de cada documento, después de los créditos (motor v3.2)
function cierreLicencia() {
  const a = [new Paragraph({ spacing: { before: 360 }, alignment: AlignmentType.CENTER, border: { top: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1", space: 6 } }, children: [new TextRun({ text: M.creditos, font: FONT, size: 16, color: GRAY })] })];
  if (M.leyenda_ia_doc) a.push(new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: M.leyenda_ia_doc, font: FONT, size: 15, italics: true, color: GRAY })] }));
  if (M.licencia) a.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 80 }, children: [new TextRun({ text: M.licencia.sigla + " · ", font: FONT, size: 15, bold: true, color: GRAY }), new TextRun({ text: M.licencia.texto + " " + M.licencia.url, font: FONT, size: 15, color: GRAY })] }));
  return a;
}
function P(text, o = {}) {
  return new Paragraph({ children: runs(text, o.run || {}), spacing: { after: o.after ?? 120, before: o.before ?? 0, line: 300 }, alignment: o.align, indent: o.indent, numbering: o.numbering, keepNext: o.keepNext });
}
function H1(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun({ text, font: FONT, bold: true, size: 30, color: NAVY })],
    spacing: { before: 240, after: 140 }, border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: ORANGE, space: 4 } }, keepNext: true });
}
function H2(text, color = TEAL) {
  return new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun({ text, font: FONT, bold: true, size: 25, color })], spacing: { before: 200, after: 100 }, keepNext: true });
}
function bullets(list) { return list.map(t => P(t, { numbering: { reference: "vinetas", level: 0 }, after: 60 })); }
function linea(width) {
  // renglón punteado con tabulación de relleno (no se fusiona con renglones vecinos)
  return new Paragraph({ spacing: { before: 0, after: 0, line: 440 }, tabStops: [{ type: "right", position: width || W - 300, leader: "dot" }],
    children: [new TextRun({ text: "\t", font: FONT, color: "B8C2CC" })] });
}
function espacio(n, w) { const a = []; for (let i = 0; i < n; i++) a.push(linea(w)); return a; }
const noBorder = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder };
const thin = { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1" };
const thinBorders = { top: thin, bottom: thin, left: thin, right: thin };

function cell(children, width, o = {}) {
  return new TableCell({ children, width: { size: width, type: WidthType.DXA }, borders: o.borders || thinBorders,
    shading: o.fill ? { type: ShadingType.CLEAR, color: "auto", fill: o.fill } : undefined,
    margins: { top: 80, bottom: 80, left: 120, right: 120 }, verticalAlign: o.valign || VerticalAlign.TOP, columnSpan: o.span });
}
function tabla(widths, rows) {
  return new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths, layout: TableLayoutType.FIXED, rows });
}
// banda de título de clase
function bandaClase(c) {
  return tabla([1300, W - 1300], [new TableRow({ children: [
    cell([new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "CLASE", font: FONT, bold: true, size: 16, color: "FFFFFF" })] }),
          new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: String(c.n), font: FONT, bold: true, size: 40, color: "FFFFFF" })] })],
         1300, { fill: ORANGE, borders: noBorders, valign: VerticalAlign.CENTER }),
    cell([new Paragraph({ children: [new TextRun({ text: c.titulo, font: FONT, bold: true, size: 32, color: "FFFFFF" })] }),
          new Paragraph({ children: runs(c.proposito, { size: 19, color: "DCE6F0", italics: true }) })],
         W - 1300, { fill: NAVY, borders: noBorders, valign: VerticalAlign.CENTER }),
  ] })]);
}
function encabezado(etiqueta) {
  return new Header({ children: [new Paragraph({ children: [
      new TextRun({ text: `${M.escuela} · ${M.localidad}`, font: FONT, size: 16, color: GRAY }),
      new TextRun({ text: `\t${M.espacio} · ${M.curso} · ${etiqueta}`, font: FONT, size: 16, color: GRAY }) ],
    tabStops: [{ type: "right", position: W }], border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: ORANGE, space: 4 } } })] });
}
function pie() {
  return new Footer({ children: [
    new Paragraph({ alignment: AlignmentType.CENTER, border: { top: { style: BorderStyle.SINGLE, size: 4, color: "CBD5E1", space: 4 } },
      children: [new TextRun({ text: M.creditos, font: FONT, size: 15, color: GRAY })] }),
    ...(M.leyenda_ia_doc ? [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: M.leyenda_ia_doc, font: FONT, size: 14, italics: true, color: GRAY })] })] : []),
    new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ children: ["Página ", PageNumber.CURRENT], font: FONT, size: 15, color: GRAY })] }),
  ] });
}
function logo() {
  return new Paragraph({ children: [new ImageRun({ type: "png", data: fs.readFileSync(path.join(MOTOR, "logos", M.logo)), transformation: { width: M.logo_wh[0], height: M.logo_wh[1] } })], spacing: { before: 200 } });
}
// portada (bloque superior)
function portada(tipo, extra) {
  const filas = [[M.rotulo_escuela, `${M.escuela} - ${M.localidad}`], ["Espacio curricular", M.espacio], ["Curso", M.curso],
    [M.rotulo_docente, M.docente], ["Unidad del programa", M.unidad_programa], ["Duración", M.duracion], ["Ciclo lectivo", M.ciclo || ""]].filter(f => f[1]).concat(extra || []);
  return [
    logo(),
    new Paragraph({ children: [new TextRun({ text: tipo.toUpperCase(), font: FONT, bold: true, size: 20, color: ORANGE, characterSpacing: 40 })], spacing: { before: 240, after: 80 } }),
    new Paragraph({ children: [new TextRun({ text: M.titulo, font: FONT, bold: true, size: 64, color: NAVY })], spacing: { after: 80 } }),
    new Paragraph({ children: [new TextRun({ text: M.subtitulo, font: FONT, size: 28, color: TEAL })], spacing: { after: 360 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 18, color: ORANGE, space: 8 } } }),
    tabla([2600, W - 2600], filas.map(([k, v]) => new TableRow({ children: [
      cell([new Paragraph({ children: [new TextRun({ text: k, font: FONT, bold: true, color: NAVY, size: 21 })] })], 2600, { fill: SOFT }),
      cell([new Paragraph({ children: [new TextRun({ text: v, font: FONT, size: 21 })] })], W - 2600),
    ] }))),
  ];
}
function nombreAlumno() {
  return tabla([W * 0.62, W * 0.38].map(Math.round), [new TableRow({ children: [
    cell([new Paragraph({ children: [new TextRun({ text: "Nombre y apellido: ", font: FONT, bold: true, size: 21, color: NAVY })] })], Math.round(W * 0.62)),
    cell([new Paragraph({ children: [new TextRun({ text: "Fecha: ", font: FONT, bold: true, size: 21, color: NAVY })] })], Math.round(W * 0.38)),
  ] })]);
}
// figuras: [{img, w, h, rotulo}] - imágenes de ./fig/<img>.png en fila, con rótulo debajo
function figuras(figs) {
  const w = Math.floor(W / figs.length);
  return tabla(figs.map(() => w), [new TableRow({ children: figs.map((f, i) => cell([
    new Paragraph({ alignment: AlignmentType.CENTER, children: [new ImageRun({ type: "png", data: fs.readFileSync(`fig/${f.img}.png`), transformation: { width: f.w, height: f.h } })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 80 }, children: runs(f.rotulo || `Figura ${"ABCDEF"[i]}`, { bold: true, size: 21 }) }),
  ], w, { borders: noBorders, valign: VerticalAlign.BOTTOM })) })]);
}
// tabla de datos dentro de una actividad: {cab:[...], filas:[[...]], resp:[[...]] opcional}; celdas "" quedan para completar
function tablaAct(t, modo) {
  const n = t.cab.length, w = Math.floor(Math.min(W, n * 1700) / n), ws = t.cab.map(() => w);
  const filas = (modo === "docente" && t.resp) ? t.resp : t.filas;
  return tabla(ws, [new TableRow({ tableHeader: true, children: t.cab.map((h, i) => cell([new Paragraph({ alignment: AlignmentType.CENTER, children: runs(h, { bold: true, color: "FFFFFF", size: 20 }) })], w, { fill: NAVY })) }),
    ...filas.map((r, ri) => new TableRow({ cantSplit: true, height: { value: 420, rule: "atLeast" }, children: r.map((v, i) => {
      const esResp = modo === "docente" && t.resp && String(t.filas[ri][i]) === "";  // celda que completa el estudiante
      return cell([new Paragraph({ alignment: AlignmentType.CENTER, children: runs(String(v), { size: 21, bold: esResp, color: esResp ? TEAL : undefined }) })], w, { valign: VerticalAlign.CENTER });
    }) }))]);
}
// actividades. modo: "alumno" (con espacio) | "docente" (con respuesta)
function actividades(c, modo) {
  const out = [];
  c.actividades.forEach((act, i) => {
    out.push(new Paragraph({ keepNext: true, spacing: { before: 200, after: 100 }, children: [
      new TextRun({ text: `Actividad ${i + 1}. `, font: FONT, bold: true, color: ORANGE, size: 23 }), ...runs(act.consigna, { bold: true, color: NAVY, size: 23 })] }));
    if (act.imagen) {
      out.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [new ImageRun({ type: "png", data: fs.readFileSync(`fig/${act.imagen.img}.png`), transformation: { width: act.imagen.w, height: act.imagen.h } })] }));
    }
    if (act.tabla) { out.push(tablaAct(act.tabla, modo)); out.push(new Paragraph({ spacing: { after: 80 } })); }
    if (act.figuras) {
      out.push(figuras(act.figuras));
      if (modo === "docente") out.push(P("Respuestas: " + act.items.map((it, k) => `${"ABCDEF"[k]}) ${it.a}`).join("   "), { run: { color: TEAL, size: 21 }, before: 80 }));
      else out.push(...espacio(act.espacio || 0));
      return;
    }
    if (!act.items || !act.items.length) { if (modo === "alumno") out.push(...espacio(act.espacio || 0)); return; }
    const multi = act.items.length > 1;
    const cortos = act.items.every(it => it.q.length < 26) && act.items.length > 2;
    if (cortos && modo === "alumno") {
      // cuadrícula de 2 columnas con espacio para resolver
      const half = Math.floor(W / 2);
      const rows = [];
      for (let k = 0; k < act.items.length; k += 2) {
        rows.push(new TableRow({ cantSplit: true, children: [0, 1].map(j => {
          const it = act.items[k + j];
          if (!it) return cell([new Paragraph("")], half, { borders: noBorders });
          return cell([new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: `${LETRAS[k + j]}) `, font: FONT, bold: true, size: 22 }), ...runs(it.q, { size: 22 })] }),
            ...espacio(Math.max(act.espacio, 1), half - 400)], half, { borders: noBorders });
        }) }));
      }
      out.push(tabla([half, half], rows));
      return;
    }
    act.items.forEach((it, k) => {
      const pre = multi ? [new TextRun({ text: `${LETRAS[k]}) `, font: FONT, bold: true, size: 22 })] : [];
      if (it.q) out.push(new Paragraph({ spacing: { after: 80, line: 300 }, indent: { left: 240 }, keepNext: modo === "alumno", children: [...pre, ...runs(it.q, { size: 22 })] }));
      if (modo === "alumno") out.push(...espacio(act.espacio || 1));
      else out.push(new Paragraph({ spacing: { after: 100 }, indent: { left: 480 }, children: [new TextRun({ text: "→ ", font: FONT, bold: true, color: TEAL }), ...runs(it.a, { color: TEAL, size: 21 })] }));
    });
  });
  return out;
}
const numbering = { config: [{ reference: "vinetas", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 260 } } } }] }] };
const styles = { default: { document: { run: { font: FONT, size: 22 } } },
  paragraphStyles: [
    { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 30, bold: true, color: NAVY }, paragraph: { outlineLevel: 0 } },
    { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 25, bold: true, color: TEAL }, paragraph: { outlineLevel: 1 } }] };
const page = { page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134, header: 567, footer: 567 } } };
const salto = () => new Paragraph({ children: [new PageBreak()] });

// ---------- 1. SECUENCIA (DOCENTE) ----------
// v3.9 · "La secuencia como relato": destino, anzuelo, estaciones, puentes, integración y mapa de evidencias
function relato() {
  const r = D.relato; if (!r) return [];
  const f = [["1. El destino", r.destino], ["2. El anzuelo", r.anzuelo], ["3. Las estaciones", r.estaciones], ["4. Los puentes", r.puentes], ["5. La integración", r.integracion], ["6. El mapa de evidencias", r.evidencias]];
  return [H1("La secuencia como relato"), tabla([2700, W - 2700], f.map(([k, v]) => new TableRow({ cantSplit: true, children: [
    cell([new Paragraph({ children: [new TextRun({ text: k, font: FONT, bold: true, color: NAVY })] })], 2700, { fill: SOFT }),
    cell([new Paragraph({ children: runs(v || "", { size: 21 }) })], W - 2700)] })))];
}
function docente() {
  const ch = [...portada("Secuencia didáctica · versión docente"),
    P(M.fuente || "", { run: { italics: true, color: GRAY, size: 19 }, before: 240 }),
    ...relato(),
    salto(),
    H1("1. Fundamentación"), ...D.fundamentacion.map(t => P(t, { align: AlignmentType.JUSTIFIED })),
    H1("2. Propósitos"), ...bullets(D.propositos),
    H1("3. Objetivos"), P("Se espera que los estudiantes logren:"), ...bullets(D.objetivos),
    H1("4. Contenidos"), ...bullets(D.contenidos),
    H1("5. Cronograma"),
    tabla([900, 3700, W - 4600], [
      new TableRow({ tableHeader: true, children: ["Clase", "Tema", "Propósito"].map((t, i) => cell([new Paragraph({ children: [new TextRun({ text: t, font: FONT, bold: true, color: "FFFFFF" })] })], [900, 3700, W - 4600][i], { fill: NAVY })) }),
      ...D.clases.map((c, i) => new TableRow({ cantSplit: true, children: [
        cell([new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: String(c.n), font: FONT, bold: true, color: ORANGE, size: 24 })] })], 900, { fill: i % 2 ? undefined : SOFT }),
        cell([new Paragraph({ children: [new TextRun({ text: c.titulo, font: FONT, bold: true, color: NAVY })] })], 3700, { fill: i % 2 ? undefined : SOFT }),
        cell([new Paragraph({ children: runs(c.proposito, { size: 20 }) })], W - 4600, { fill: i % 2 ? undefined : SOFT }),
      ] })) ]),
    H1("6. Desarrollo de las clases"),
  ];
  D.clases.forEach((c, i) => {
    if (i > 0) ch.push(salto());
    ch.push(bandaClase(c));
    [["Inicio", c.inicio], ["Desarrollo", c.desarrollo], ["Cierre", c.cierre], ...(c.puente ? [[c.n < 8 ? `Puente a la clase ${c.n + 1}` : "Puente", c.puente]] : [])].forEach(([k, v]) => {
      ch.push(new Paragraph({ spacing: { before: 140, after: 80, line: 300 }, alignment: AlignmentType.JUSTIFIED, children: [new TextRun({ text: k + ". ", font: FONT, bold: true, color: TEAL }), ...runs(v)] }));
    });
    if (c.actividades.length) { ch.push(H2("Actividades y respuestas esperadas")); ch.push(...actividades(c, "docente")); }
    else ch.push(P("La evaluación escrita está en el archivo \"Evaluación\". La autoevaluación está en el sitio del curso.", { run: { italics: true, color: GRAY }, before: 120 }));
  });
  ch.push(salto(), H1("7. Evaluación"), H2("Criterios"), ...bullets(D.evaluacion.criterios), H2("Instrumentos"), ...bullets(D.evaluacion.instrumentos), H2("Rúbrica"));
  const rw = [2000, 2546, 2546, 2546];
  ch.push(tabla(rw, [new TableRow({ tableHeader: true, children: ["Criterio", "Logrado", "En proceso", "Inicial"].map((t, i) => cell([new Paragraph({ children: [new TextRun({ text: t, font: FONT, bold: true, color: "FFFFFF" })] })], rw[i], { fill: [NAVY, TEAL, ORANGE, "9CA3AF"][i] })) }),
    ...D.evaluacion.rubrica.map(r => new TableRow({ cantSplit: true, children: r.map((t, i) => cell([new Paragraph({ children: [new TextRun({ text: t, font: FONT, size: 19, bold: i === 0, color: i === 0 ? NAVY : undefined })] })], rw[i], { fill: i === 0 ? SOFT : undefined })) }))]));
  ch.push(H2("Respuestas de la evaluación escrita"));
  D.evaluacion.prueba.forEach((it, k) => ch.push(new Paragraph({ spacing: { after: 80, line: 300 }, children: [new TextRun({ text: `${k + 1}. `, font: FONT, bold: true, color: NAVY }), ...runs(it.a, { color: TEAL })] })));
  ch.push(H1("8. Recursos"), ...bullets(D.recursos_docente), ...cierreLicencia());
  return new Document({ creator: M.docente, title: `${M.titulo} – Secuencia docente`, styles, numbering,
    sections: [{ properties: page, headers: { default: encabezado("Secuencia docente") }, footers: { default: pie() }, children: ch }] });
}

// ---------- 2. CUADERNILLO (ESTUDIANTE) ----------
function alumno() {
  const ch = [...portada("Cuadernillo de actividades"), new Paragraph({ spacing: { before: 300 } }), nombreAlumno(),
    new Paragraph({ spacing: { before: 300, after: 100 }, children: [new TextRun({ text: "¿Cómo usar este cuadernillo?", font: FONT, bold: true, color: TEAL, size: 24 })] }),
    ...bullets(D.tips_cuadernillo)];
  D.clases.filter(c => c.actividades.length).forEach(c => { ch.push(salto(), bandaClase(c), ...actividades(c, "alumno")); });
  ch.push(...cierreLicencia());
  return new Document({ creator: M.docente, title: `${M.titulo} – Cuadernillo`, styles, numbering,
    sections: [{ properties: page, headers: { default: encabezado("Cuadernillo") }, footers: { default: pie() }, children: ch }] });
}

// ---------- 3. EVALUACIÓN ----------
function evaluacion() {
  const ch = [
    new Paragraph({ children: [new TextRun({ text: "EVALUACIÓN ESCRITA", font: FONT, bold: true, size: 20, color: ORANGE, characterSpacing: 40 })], spacing: { after: 60 } }),
    new Paragraph({ children: [new TextRun({ text: M.titulo, font: FONT, bold: true, size: 44, color: NAVY })], spacing: { after: 160 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: ORANGE, space: 6 } } }),
    nombreAlumno(),
    P(D.evaluacion.indicacion || "Leé con atención cada consigna. Escribí todos los pasos y revisá tus resultados.", { run: { italics: true, color: GRAY }, before: 160 }),
  ];
  D.evaluacion.prueba.forEach((it, k) => {
    ch.push(new Paragraph({ keepNext: true, spacing: { before: 200, after: 80, line: 300 }, children: [new TextRun({ text: `${k + 1}. `, font: FONT, bold: true, color: ORANGE, size: 23 }), ...runs(it.q, { size: 22 })] }));
    if (it.imagen) ch.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [new ImageRun({ type: "png", data: fs.readFileSync(`fig/${it.imagen.img}.png`), transformation: { width: it.imagen.w, height: it.imagen.h } })] }));
    if (it.tabla) ch.push(tablaAct(it.tabla, "alumno"));
    ch.push(...espacio(it.espacio));
  });
  ch.push(...cierreLicencia());
  return new Document({ creator: M.docente, title: `${M.titulo} – Evaluación`, styles, numbering,
    sections: [{ properties: page, headers: { default: encabezado("Evaluación") }, footers: { default: pie() }, children: ch }] });
}

(async () => {
  fs.mkdirSync("out", { recursive: true });
  const pre = `${M.prefijo}-${M.nn}_${M.archivo}`;
  const files = [[`${pre}_Secuencia_docente.docx`, docente()], [`${pre}_Cuadernillo_estudiante.docx`, alumno()], [`${pre}_Evaluacion.docx`, evaluacion()]];
  for (const [n, d] of files) { fs.writeFileSync("out/" + n, await Packer.toBuffer(d)); console.log("ok", n); }
})();
