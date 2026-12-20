# -*- coding: utf-8 -*-
"""MOTOR · Parser de notación matemática (20/12/2026, agregado para 6° CUP).
Admite, anidados: fracciones {num/den} (el / de nivel 0 separa), raíces √{x} y √[n]{x}, y potencias de exponente
fraccionario base{↑m/n} (base = número, letra o paréntesis inmediatamente antes de la llave)."""
import re, html
BASE = re.compile(r"(\([^()]*\)|[0-9A-Za-zα-ωπ]+)$")

def _cierre(s, i):
    d = 0
    for k in range(i, len(s)):
        if s[k] == "{": d += 1
        elif s[k] == "}":
            d -= 1
            if d == 0: return k
    return -1

def _barra(s):
    d = 0
    for k, c in enumerate(s):
        if c == "{": d += 1
        elif c == "}": d -= 1
        elif c == "/" and d == 0: return k
    return -1

def parse(s):
    s = str(s); out = []; buf = ""; i = 0
    def flush():
        nonlocal buf
        if buf: out.append(("txt", buf)); buf = ""
    while i < len(s):
        c = s[i]
        if c == "√":
            j = i + 1; idx = None
            if j < len(s) and s[j] == "[":
                k = s.find("]", j)
                if k > 0: idx = s[j + 1:k]; j = k + 1
            if j < len(s) and s[j] == "{":
                k = _cierre(s, j)
                if k > 0:
                    flush(); out.append(("rad", idx, parse(s[j + 1:k]))); i = k + 1; continue
        if c == "{":
            k = _cierre(s, i)
            if k > 0:
                inner = s[i + 1:k]
                if inner.startswith("↑"):
                    m = BASE.search(buf); b = _barra(inner[1:])
                    if m and b > 0:
                        base = m.group(1); buf = buf[:m.start()]; flush()
                        out.append(("pot", base, parse(inner[1:][:b]), parse(inner[1:][b + 1:]))); i = k + 1; continue
                b = _barra(inner)
                if b > 0:
                    flush(); out.append(("frac", parse(inner[:b]), parse(inner[b + 1:]))); i = k + 1; continue
        buf += c; i += 1
    flush()
    return out

def contar(s, tipo):
    n = 0
    def rec(ns):
        nonlocal n
        for x in ns:
            if x[0] == tipo: n += 1
            for y in x[1:]:
                if isinstance(y, list): rec(y)
    rec(parse(s)); return n

def texto_plano(s):  # lo que queda fuera de la notación (para los controles de verificar.py)
    def rec(ns): return " ".join(x[1] if x[0] == "txt" else " MAT " for x in ns)
    return rec(parse(s))

# ---------- sitio (HTML + MathML) ----------
def _ml(ns):
    o = ""
    for x in ns:
        if x[0] == "txt": o += f"<mtext>{html.escape(x[1], quote=False)}</mtext>"
        elif x[0] == "frac": o += f"<mfrac><mrow>{_ml(x[1])}</mrow><mrow>{_ml(x[2])}</mrow></mfrac>"
        elif x[0] == "rad": o += (f"<mroot><mrow>{_ml(x[2])}</mrow><mn>{x[1]}</mn></mroot>" if x[1] else f"<msqrt><mrow>{_ml(x[2])}</mrow></msqrt>")
        elif x[0] == "pot": o += f"<msup><mtext>{html.escape(x[1], quote=False)}</mtext><mfrac><mrow>{_ml(x[2])}</mrow><mrow>{_ml(x[3])}</mrow></mfrac></msup>"
    return o or "<mtext>&#160;</mtext>"

def a_html(s):
    o = ""
    for x in parse(s):
        if x[0] == "txt": o += html.escape(x[1], quote=False)
        elif x[0] == "frac": o += f'<span class="fr"><span>{a_html_n(x[1])}</span><span>{a_html_n(x[2])}</span></span>'
        elif x[0] == "rad": o += f'<math class="mat" display="inline" displaystyle="true">{_ml([x])}</math>'
        elif x[0] == "pot": o += f'<span class="potfr">{html.escape(x[1], quote=False)}<sup><span class="fr"><span>{a_html_n(x[2])}</span><span>{a_html_n(x[3])}</span></span></sup></span>'
    return o

def a_html_n(ns):  # nodos → html
    return "".join(a_html(_reconstruir([x])) for x in ns)

def _reconstruir(ns):
    o = ""
    for x in ns:
        if x[0] == "txt": o += x[1]
        elif x[0] == "frac": o += "{" + _reconstruir(x[1]) + "/" + _reconstruir(x[2]) + "}"
        elif x[0] == "rad": o += "√" + (f"[{x[1]}]" if x[1] else "") + "{" + _reconstruir(x[2]) + "}"
        elif x[0] == "pot": o += x[1] + "{↑" + _reconstruir(x[2]) + "/" + _reconstruir(x[3]) + "}"
    return o

# ---------- Google Docs (sin ecuaciones por API) ----------
def a_gdoc(s):
    def rec(ns, dentro=False):
        o = ""
        for x in ns:
            if x[0] == "txt": o += html.escape(x[1], quote=False)
            elif x[0] == "frac":
                n, d = rec(x[1], True), rec(x[2], True)
                par = lambda t, raw: f"({t})" if re.search(r"[ +−-]", _reconstruir(raw).strip()) else t
                f = par(n, x[1]) + "/" + par(d, x[2])
                o += f if dentro else f"<b>{f}</b>"
            elif x[0] == "rad":
                o += (f"<sup>{x[1]}</sup>" if x[1] else "") + '<b>√<span style="text-decoration:overline">' + rec(x[2], True) + "</span></b>"
            elif x[0] == "pot": o += html.escape(x[1], quote=False) + f"<sup><b>{rec(x[2], True)}/{rec(x[3], True)}</b></sup>"
        return o
    return rec(parse(s))
