#!/usr/bin/env python3
# ============================================================
#  Convierte un cuadernillo en PDF (con el texto dibujado como imagen)
#  en un .txt con marcas [Página N], usando OCR (tesseract, español).
#
#  Uso:
#      python3 herramientas/ocr_cuadernillo.py cuadernillo.pdf herramientas/textos/anual_1A_p1.txt
#
#  Requiere: pdftoppm (poppler-utils) y tesseract con el idioma "spa".
#  Después: agregar una línea en herramientas/textos/indice.tsv, por ejemplo
#      anual_1A_p1.txt<TAB>Cuadernillo anual de 1.º año 2026 (primera parte)<TAB>1
#  y correr herramientas/construir_base.py.
#
#  Aviso: el OCR lee bien el texto común, pero suele leer mal fracciones,
#  potencias y raíces. Por eso las instrucciones de Albus le piden que no
#  copie fórmulas de estos fragmentos tal cual.
# ============================================================
import os
import re
import subprocess
import sys
import tempfile


def limpiar_pagina(texto):
    # Descarta renglones que son solo ruido del OCR (muy cortos o casi sin letras)
    utiles = []
    for linea in texto.splitlines():
        l = linea.strip()
        letras = sum(c.isalpha() for c in l)
        if len(l) < 3 or letras < 2 or letras < len(l) * 0.35:
            continue
        utiles.append(l)
    return "\n".join(utiles)


def paginas_de(pdf):
    salida = subprocess.run(["pdfinfo", pdf], capture_output=True, text=True).stdout
    return int(re.search(r"Pages:\s+(\d+)", salida).group(1))


def main(pdf, destino):
    partes = []
    with tempfile.TemporaryDirectory() as tmp:
        for n in range(1, paginas_de(pdf) + 1):
            base = os.path.join(tmp, "pag")
            # 1) Página a imagen en escala de grises (220 ppp alcanza para el OCR)
            subprocess.run(["pdftoppm", "-r", "220", "-gray", "-f", str(n), "-l", str(n), "-png", pdf, base], check=True)
            imagen = [f for f in os.listdir(tmp) if f.endswith(".png")][0]
            # 2) OCR en español
            txt = subprocess.run(["tesseract", os.path.join(tmp, imagen), "-", "-l", "spa", "--psm", "3"],
                                 capture_output=True, text=True).stdout
            os.remove(os.path.join(tmp, imagen))
            texto = limpiar_pagina(txt)
            if texto:
                partes.append(f"[Página {n}]\n{texto}")
            print(f"página {n} lista", file=sys.stderr)
    with open(destino, "w", encoding="utf-8") as f:
        f.write("\n\n".join(partes) + "\n")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
