#!/usr/bin/env python3
# ============================================================
#  Botito718 - Generador de la base de conocimiento
#  Prof. y Mg. Hugo D. Karlau
#
#  Qué hace:
#   1. Lee las instrucciones (instrucciones_botito718.md).
#   2. Lee los fragmentos de los cuadernillos ya cargados
#      (cuadernillos_718.json).
#   3. Extrae el texto de todos los PDF que estén en la carpeta
#      herramientas/pdfs/ y los divide en fragmentos.
#   4. Escribe dos módulos que usa la función de Netlify:
#        netlify/functions/chat/instrucciones.mjs
#        netlify/functions/chat/base.mjs
#
#  Uso (desde la carpeta botito718):
#     pip install pypdf
#     python3 herramientas/construir_base.py
#
#  Después: guardar los cambios en GitHub (o volver a publicar).
# ============================================================

import json
import re
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent             # carpeta herramientas/
RAIZ = AQUI.parent                                  # carpeta botito718/
SALIDA = RAIZ / "netlify" / "functions" / "chat"

TAM_FRAGMENTO = 1800      # caracteres aproximados por fragmento
MAX_PAGINAS = 600         # tope de páginas por PDF (los libros muy largos se recortan)


def limpiar(texto: str) -> str:
    """Quita espacios repetidos y líneas vacías de más."""
    texto = texto.replace("\x00", " ")
    texto = re.sub(r"[ \t]+", " ", texto)
    texto = re.sub(r"\n{3,}", "\n\n", texto)
    return texto.strip()


def fragmentar(texto: str, tam: int = TAM_FRAGMENTO):
    """Divide un texto largo en fragmentos, cortando en párrafos."""
    parrafos = [p.strip() for p in texto.split("\n\n") if p.strip()]
    actual, lista = "", []
    for p in parrafos:
        if len(actual) + len(p) + 2 > tam and actual:
            lista.append(actual)
            actual = ""
        # un párrafo enorme se corta en pedazos
        while len(p) > tam:
            lista.append(p[:tam])
            p = p[tam:]
        actual = (actual + "\n\n" + p) if actual else p
    if actual:
        lista.append(actual)
    return lista


def leer_pdf(ruta: Path):
    """Devuelve el texto de un PDF, con la marca de página."""
    try:
        from pypdf import PdfReader
    except ImportError:
        sys.exit("Falta instalar pypdf: pip install pypdf")
    lector = PdfReader(str(ruta))
    partes = []
    for n, pagina in enumerate(lector.pages[:MAX_PAGINAS], start=1):
        try:
            t = pagina.extract_text() or ""
        except Exception:
            t = ""
        t = limpiar(t)
        if len(t) > 40:                        # se saltean páginas casi vacías
            partes.append(f"[pág. {n}]\n{t}")
    return "\n\n".join(partes)


def materia_de(nombre: str) -> str:
    """Etiqueta simple para el buscador según el nombre del archivo."""
    n = nombre.lower()
    if any(p in n for p in ("ingl", "english", "booklet", "teens")):
        return "ingles english"
    return "matematica"


def main():
    # 1) Instrucciones
    instrucciones = (AQUI / "instrucciones_botito718.md").read_text(encoding="utf-8")

    # 2) Cuadernillos ya cargados
    base = json.loads((AQUI / "cuadernillos_718.json").read_text(encoding="utf-8"))
    print(f"Cuadernillos ya cargados: {len(base)} fragmentos")

    # 3) PDFs nuevos
    pdfs = sorted((AQUI / "pdfs").glob("*.pdf"))
    for pdf in pdfs:
        texto = leer_pdf(pdf)
        if not texto:
            print(f"  ATENCIÓN: {pdf.name} no tiene texto extraíble (¿es un escaneo?). Se omite.")
            continue
        frs = fragmentar(texto)
        for f in frs:
            base.append({"fuente": pdf.stem, "texto": f, "etiquetas": materia_de(pdf.name)})
        print(f"  {pdf.name}: {len(frs)} fragmentos")

    # 4) Módulos para la función
    SALIDA.mkdir(parents=True, exist_ok=True)
    (SALIDA / "instrucciones.mjs").write_text(
        "// Generado por herramientas/construir_base.py - no editar a mano.\n"
        "export default " + json.dumps(instrucciones, ensure_ascii=False) + ";\n",
        encoding="utf-8")
    (SALIDA / "base.mjs").write_text(
        "// Generado por herramientas/construir_base.py - no editar a mano.\n"
        "export default " + json.dumps(base, ensure_ascii=False) + ";\n",
        encoding="utf-8")
    total = sum(len(f["texto"]) for f in base)
    print(f"Listo: {len(base)} fragmentos ({total // 1000} mil caracteres).")


if __name__ == "__main__":
    main()
