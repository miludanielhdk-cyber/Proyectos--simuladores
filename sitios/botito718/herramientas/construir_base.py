#!/usr/bin/env python3
# ============================================================
#  Botito718 - Arma la base de conocimiento y las instrucciones
#
#  Uso (desde la carpeta del sitio):
#      python3 herramientas/construir_base.py
#
#  Lee:
#    herramientas/textos/indice.tsv   archivo <TAB> título <TAB> año (1 o 3) <TAB> materia (matematica o ingles)
#    herramientas/textos/*.txt        texto de cada cuadernillo
#    netlify/functions/chat/instrucciones/botito.md
#  Genera:
#    netlify/functions/chat/base_conocimiento.mjs
#    netlify/functions/chat/instrucciones.mjs
# ============================================================
import json
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
TEXTOS = RAIZ / "herramientas" / "textos"
FUNC = RAIZ / "netlify" / "functions" / "chat"


def limpiar(t):
    """Quita marcas que no aportan al contenido y normaliza la escritura."""
    t = t.replace("\ufeff", "").replace("\f", "\n")
    t = re.sub(r"📄 Para imprimir, usá el Word[^\n]*", "", t)       # aviso técnico del Google Doc
    t = re.sub(r"\(la figura está en el cuadernillo[^)]*\)", "(ver la figura en el cuadernillo)", t)
    t = re.sub(r"(?m)^[^\n]*Material diseñado con inteligencia artificial[^\n]*$", "", t)
    t = re.sub(r"(?m)^Nombre y apellido:[^\n]*$", "", t)
    t = re.sub(r"(?m)^[\s\-+=|]*-{4,}[\s\-+=|]*$", "", t)           # bordes de tablas
    t = re.sub(r"_{4,}[_ \t]*", "____ ", t)                          # renglones para completar
    t = re.sub(r"(?:____ \s*){2,}", "____ \n", t)                    # varios renglones seguidos
    t = t.replace("«", '"').replace("»", '"').replace(" — ", " - ")
    t = re.sub(r"N\.º", "N°", t)
    t = re.sub(r"(\d)\.º", r"\1°", t)
    t = re.sub(r"(\d)\.ª", r"\1ª", t)
    t = re.sub(r"[ \t\xa0]{2,}", "  ", t)
    return re.sub(r"\n\s*\n+", "\n", t).strip()


def fragmentar(texto, tam=1600, solape=150):
    """Corta en fragmentos de unos 1600 caracteres, respetando párrafos.
    Cada fragmento recuerda la clase a la que pertenece, para poder citarla."""
    partes, actual, clase, clase_inicio = [], "", "", ""

    def cerrar():
        if actual.strip():
            pre = f"[{clase_inicio.strip('[]')}]\n" if clase_inicio and not actual.startswith(clase_inicio) else ""
            partes.append(pre + actual)

    for par in texto.split("\n"):
        par = par.strip()
        if not par:
            continue
        nueva = re.match(r"Clase \d+\s*[:·]|\[Página \d+\]$", par)
        if (nueva and len(actual) > tam // 2) or (len(actual) + len(par) + 1 > tam and actual):
            cerrar()
            actual = "" if nueva or not solape else actual[-solape:]
            clase_inicio = "" if nueva else clase
        if nueva:
            clase = par
        actual = (actual + "\n" + par) if actual else par
    cerrar()
    return partes


fragmentos, indice = [], {}
for linea in (TEXTOS / "indice.tsv").read_text(encoding="utf-8").splitlines():
    if not linea.strip():
        continue
    archivo, titulo, anio, materia = [c.strip() for c in linea.split("\t")]
    # Control: cada material tiene que tener su año y su materia (el buscador filtra por ambos)
    if anio not in ("1", "3") or materia not in ("matematica", "ingles"):
        raise SystemExit(f"Revisá el año o la materia de {archivo} en indice.tsv")
    texto = limpiar((TEXTOS / archivo).read_text(encoding="utf-8", errors="ignore"))
    # Índice por año y materia: título y tema de cada material (Botito lo recibe siempre)
    tema = re.search(r"Secuencia didáctica: ([^\n]+)|CAPÍTULO \d+: ([^\n]+)|^Unidad 1: ([^\n]+)|(Números naturales)\.$", texto, re.M)
    tema = next((g for g in tema.groups() if g), "") if tema else ""
    indice.setdefault(anio + materia, []).append(f"{titulo}" + (f": {tema}" if tema else ""))
    # Las guías van sin solape, para que cada tema conserve su número de página
    for p in fragmentar(texto, solape=0) if "guia" in archivo else fragmentar(texto):
        fragmentos.append({"anio": anio, "materia": materia, "fuente": f"Cuadernillo {titulo}", "texto": p})

AVISO = "// Archivo generado por herramientas/construir_base.py: no editar a mano.\n"
(FUNC / "base_conocimiento.mjs").write_text(
    AVISO + "export default " + json.dumps(fragmentos, ensure_ascii=False) +
    ";\nexport const INDICE = " + json.dumps(indice, ensure_ascii=False) + ";\n", encoding="utf-8")
instrucciones = (FUNC / "instrucciones" / "botito.md").read_text(encoding="utf-8").strip()
(FUNC / "instrucciones.mjs").write_text(
    AVISO + "export default " + json.dumps(instrucciones, ensure_ascii=False) + ";\n", encoding="utf-8")

for a in ("1", "3"):
    for m in ("matematica", "ingles"):
        s = [f for f in fragmentos if f["anio"] == a and f["materia"] == m]
        print(f"{a}° año, {m}: {len(s)} fragmentos de {len(set(f['fuente'] for f in s))} materiales")
