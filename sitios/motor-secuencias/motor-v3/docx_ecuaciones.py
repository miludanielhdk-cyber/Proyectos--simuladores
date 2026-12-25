# -*- coding: utf-8 -*-
"""MOTOR · Pasa las fracciones en línea (a/b) y los períodos de un Word a ecuaciones, e inserta las figuras (25/12/2026).
Sirve para los Google Docs hechos ANTES del 25/12/2026, que muestran 3/4 en línea:
  1) bajar el Doc como .docx (Google Drive download_file_content, exportMimeType de Word)
  2) python3 docx_ecuaciones.py entrada.docx salida.docx ["texto que identifica la figura=ruta.png=ancho_cm" ...]
  3) subir salida.docx con create_file SIN desactivar la conversión: queda un Google Doc con ecuaciones nativas.
Convierte: 3/4 · (a + b)/2 · 0,8 con marcas de período (3 + U+0302) en una raya continua sobre todo el período."""
import re, sys, copy
import docx
from docx.shared import Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

PAT = re.compile("(?<![\\d/])\\(([^()]+)\\)/(\\d+|[a-z])(?![\\w/])"      # 1,2: (16 - 1)/90
                 "|(?<![\\w/,.])(\\d+|a)/(\\d+|b)(?![\\w/]|,\\d)"           # 3,4: 3/4 y a/b
                 "|(\\d[\\d.]*,\\d*?)((?:\\d\u0302)+)")                      # 5,6: 0,8(3)
W = "http://schemas.openxmlformats.org/wordprocessingml/2006/main"

def m(tag, *hijos, **at):
    e = OxmlElement("m:" + tag)
    for k, v in at.items(): e.set(qn("m:" + k), v)
    for h in hijos: e.append(h)
    return e
def mr(texto, rpr, grande=False):
    r = m("r")
    p = OxmlElement("w:rPr"); f = OxmlElement("w:rFonts")
    for a in ("ascii", "hAnsi"): f.set(qn("w:" + a), "Cambria Math")
    p.append(f)
    if rpr is not None:
        x = rpr.find(qn("w:color"))
        if x is not None: p.append(copy.deepcopy(x))
    if grande:                                             # las fracciones, un poco más grandes: se leen mejor impresas
        for t in ("w:sz", "w:szCs"): x = OxmlElement(t); x.set(qn("w:val"), "28"); p.append(x)
    r.append(p); t = m("t"); t.text = texto; t.set("{http://www.w3.org/XML/1998/namespace}space", "preserve"); r.append(t)
    return r
def ecuacion(g, rpr):
    if g[4] is not None:
        per = g[5].replace("\u0302", "")
        return m("oMath", m("bar", m("barPr", m("pos", val="top")), m("e", mr(per, rpr))))
    n, d = (g[0], g[1]) if g[0] is not None else (g[2], g[3])
    return m("oMath", m("f", m("num", mr(n, rpr, True)), m("den", mr(d, rpr, True))))

def texto(r, cont):  # copia el formato de la corrida r con otro texto
    c = copy.deepcopy(r._r)
    for h in list(c):
        if h.tag != qn("w:rPr"): c.remove(h)
    t = OxmlElement("w:t"); t.text = cont; t.set("{http://www.w3.org/XML/1998/namespace}space", "preserve"); c.append(t)
    return c

def convertir(p):
    runs = [r for r in p.runs]
    if not runs: return 0
    txt = "".join(r.text for r in runs); n = 0
    pos, i = [], 0
    for r in runs: pos.append((i, i + len(r.text), r)); i += len(r.text)
    hall = list(PAT.finditer(txt))
    if not hall: return 0
    piezas, ult = [], 0
    for h in hall: piezas += [("t", ult, h.start(), None), ("e", h.start(), h.end(), h.groups())]; ult = h.end()
    piezas.append(("t", ult, len(txt), None))
    ancla = runs[0]._r; padre = ancla.getparent(); k = padre.index(ancla)
    nuevos = []
    for tipo, a, b, g in piezas:
        if tipo == "e":
            r = next(r for x, y, r in pos if x <= a < y)
            if g[4] is not None: nuevos.append(texto(r, g[4]))   # "0,1" va como texto: Docs agrega un espacio tras la coma en las ecuaciones
            nuevos.append(ecuacion(g, r._r.rPr)); n += 1; continue
        for x, y, r in pos:
            s, f = max(a, x), min(b, y)
            if s < f:
                nuevos.append(texto(r, txt[s:f]))
    if len(nuevos) == 1: nuevos = [texto(runs[0], "\u00a0"), nuevos[0], texto(runs[0], "\u00a0")]   # Docs pierde la ecuación si está sola en la celda
    for j, e in enumerate(nuevos): padre.insert(k + j, e)
    for r in runs: padre.remove(r._r)
    return n

def parrafos(d):
    yield from d.paragraphs
    for t in d.tables:
        for f in t.rows:
            for c in f.cells: yield from c.paragraphs

if __name__ == "__main__":
    d = docx.Document(sys.argv[1]); figs = [a.rsplit("=", 2) for a in sys.argv[3:]]; n = 0
    for p in list(parrafos(d)):
        for clave, ruta, ancho in figs:
            if clave in p.text and "la figura está en" in p.text:
                for r in list(p.runs): p._p.remove(r._r)
                p.add_run().add_picture(ruta, width=Cm(float(ancho))); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; print("figura:", clave)
        n += convertir(p)
    d.save(sys.argv[2])
    resto = [p.text for p in parrafos(d) if re.search("\\d/\\d|\u0302|la figura está en", p.text)]
    print("ecuaciones:", n, "· sin convertir:", resto)
