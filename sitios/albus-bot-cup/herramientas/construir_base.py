#!/usr/bin/env python3
# ============================================================
#  Arma la base de conocimiento de Albus Bot (CUP).
#
#  Uso (desde la carpeta del sitio):
#      python3 herramientas/construir_base.py
#
#  Lee:
#    herramientas/textos/indice.tsv      lista de cuadernillos (archivo<TAB>título[<TAB>año])
#    herramientas/textos/*.txt           texto de cada cuadernillo (exportado de Google Docs)
#    herramientas/textos/sintesis_cuadernillos_anuales.txt
#    netlify/functions/chat/instrucciones/albus.md
#  Genera:
#    netlify/functions/chat/base_conocimiento.mjs   fragmentos para el buscador
#    netlify/functions/chat/instrucciones.mjs       instrucciones de Albus
#
#  Para sumar un cuadernillo nuevo: exportalo como texto (.txt),
#  guardalo en herramientas/textos/, agregá una línea en indice.tsv
#  con el formato "archivo.txt<TAB>CUP-1A-10 · Título" y volvé a correr el script.
#  Para los cuadernillos anuales escaneados se usa herramientas/ocr_cuadernillo.py,
#  que deja el texto con marcas [Página N] para que Albus pueda citar la página.
# ============================================================
import json
import os
import re

# Carpetas del proyecto (se calculan a partir de la ubicación de este archivo)
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEXTOS = os.path.join(RAIZ, "herramientas", "textos")
FUNC = os.path.join(RAIZ, "netlify", "functions", "chat")


def limpiar(t):
    # Quita marcas que no aportan al contenido y normaliza espacios
    t = t.replace("﻿", "").replace("\f", "\n")
    t = re.sub(r"📄 Para imprimir, usá el Word[^\n]*", "", t)   # aviso técnico del Google Doc
    t = re.sub(r"(?m)^Matemática \d\.º año · Colegio Universitario[^\n]*$", "", t)   # pie de página
    t = re.sub(r"(?m)^[^\n]*Material diseñado con inteligencia artificial[^\n]*$", "", t)
    t = re.sub(r"(?m)^Nombre y apellido:[^\n]*$", "", t)
    t = re.sub(r"_{4,}[_ \t]*", "____ ", t)                      # renglones para completar
    t = re.sub(r"[ \t]{2,}", "  ", t)
    t = re.sub(r"\n\s*\n\s*\n+", "\n\n", t)
    return t.strip()


def fragmentar(texto, tam=1600, solape=150):
    # Corta el texto en fragmentos de ~1600 caracteres, respetando los párrafos
    # y repitiendo un poco del final anterior (solape) para no perder contexto.
    partes, actual = [], ""
    for par in re.split(r"\n", texto):
        par = par.strip()
        if not par:
            continue
        while len(par) > tam:                       # párrafos muy largos
            corte = par.rfind(" ", 0, tam)
            corte = corte if corte > tam // 2 else tam
            if actual:
                partes.append(actual)
                actual = ""
            partes.append(par[:corte])
            par = par[corte:].strip()
        if len(actual) + len(par) + 1 > tam and actual:
            partes.append(actual)
            actual = actual[-solape:] + "\n" + par
        else:
            actual = (actual + "\n" + par) if actual else par
    if actual:
        partes.append(actual)
    return partes


fragmentos = []

# 1) Cuadernillos de las secuencias didácticas (uno por línea del índice)
with open(os.path.join(TEXTOS, "indice.tsv"), encoding="utf-8") as f:
    for linea in f:
        if not linea.strip():
            continue
        columnas = linea.rstrip("\n").split("\t")
        archivo, titulo = columnas[0], columnas[1]
        # Año: tercera columna (si está) o según el código del título (CUP-1A / CUP-2A)
        if len(columnas) > 2 and columnas[2].strip():
            anio = columnas[2].strip()
        else:
            anio = "1" if "-1A-" in titulo else "2" if "-2A-" in titulo else ""
        with open(os.path.join(TEXTOS, archivo), encoding="utf-8", errors="ignore") as g:
            texto = limpiar(g.read())
        for p in fragmentar(texto):
            fragmentos.append({
                "inst": "cup", "tipo": "cuadernillo", "anio": anio,
                "fuente": titulo if titulo.startswith("Cuadernillo") else f"Cuadernillo {titulo}",
                "texto": p,
                "etiquetas": f"cuadernillo {anio}.º año",
            })

# 2) Síntesis de los cuadernillos anuales (índice y temas)
with open(os.path.join(TEXTOS, "sintesis_cuadernillos_anuales.txt"), encoding="utf-8") as f:
    for p in fragmentar(limpiar(f.read()), tam=1400, solape=0):
        fragmentos.append({
            "inst": "cup", "tipo": "cuadernillo", "anio": "",
            "fuente": "Síntesis de los cuadernillos anuales 2026 del CUP (1.º y 2.º año)",
            "texto": p, "etiquetas": "cuadernillo anual índice temas autoevaluación",
        })

# Numera los fragmentos y los guarda como módulo JavaScript
for i, fr in enumerate(fragmentos):
    fr["id"] = i
with open(os.path.join(FUNC, "base_conocimiento.mjs"), "w", encoding="utf-8") as f:
    f.write("// Archivo generado por herramientas/construir_base.py: no editar a mano.\n")
    f.write("export default ")
    json.dump(fragmentos, f, ensure_ascii=False)
    f.write(";\n")

# 3) Instrucciones de Albus (archivo .md) convertidas en módulo JavaScript
with open(os.path.join(FUNC, "instrucciones", "albus.md"), encoding="utf-8") as f:
    instrucciones = f.read().strip()
with open(os.path.join(FUNC, "instrucciones.mjs"), "w", encoding="utf-8") as f:
    f.write("// Archivo generado por herramientas/construir_base.py a partir de instrucciones/albus.md: no editar a mano.\n")
    f.write("export default " + json.dumps(instrucciones, ensure_ascii=False) + ";\n")

print(f"Listo: {len(fragmentos)} fragmentos de {len(set(x['fuente'] for x in fragmentos))} materiales.")
