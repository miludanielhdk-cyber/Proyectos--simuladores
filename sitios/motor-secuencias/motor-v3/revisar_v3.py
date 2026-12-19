# -*- coding: utf-8 -*-
"""MOTOR v3 · Revisión y mejora de un sitio de secuencia ya publicado (19/12/2026).
Uso: python3 <motor>/revisar_v3.py <carpeta_del_sitio_descargado> <curso_id> <carpeta_salida>
Hace los ajustes mecánicos que pidió Hugo y deja un informe (informe_v3.json) para la revisión pedagógica:
  1. Escritura: N° (no N.º/N.°), 1° 2° 3° (no 1.º, 3.er), comillas comunes (no « »), sin guiones largos.
  2. Licencia Creative Commons BY-NC-SA 4.0 en el pie (cursos del CUP) y enlace al Banco de recursos (si existe).
  3. Diseño adaptable: reemplaza css/estilos.css y js/comun.js por los del motor v3 y asegura el viewport.
  4. Informe: fracciones en línea, raíces sueltas, "^", videos (para controlar el idioma) y enlaces externos.
No cambia el contenido matemático: eso lo revisa la tarea (y después Atlas) con el informe.
"""
import json, os, re, shutil, sys, html

MOTOR = os.path.dirname(os.path.abspath(__file__))
ORIG, CURSO, SALIDA = sys.argv[1], sys.argv[2], sys.argv[3]
M = json.load(open(os.path.join(MOTOR, "cursos.json"), encoding="utf-8"))[CURSO]

REEMPLAZOS = [  # (patrón, reemplazo) para texto visible
    (r"N\s?\.\s?[º°]", "N°"), (r"\b(\d)\s?\.\s?º", r"\1°"), (r"\b(\d)\s?\.\s?er\b", r"\1°"),
    (r"\b(\d)\s?\.\s?ª", r"\1°"), (r"\s—\s", " - "), (r"—", "-"),
]

def texto(s, comilla):
    for a, b in REEMPLAZOS: s = re.sub(a, b, s)
    return s.replace("«", comilla).replace("»", comilla)

def procesar_html(h):
    """Separa scripts, etiquetas y texto: en cada parte la comilla latina se cambia de la forma segura."""
    partes = re.split(r"(<script[\s\S]*?</script>|<style[\s\S]*?</style>|<[^>]+>)", h)
    out = []
    for p in partes:
        if p.startswith("<script"): out.append(texto(p, '\\"'))
        elif p.startswith("<style"): out.append(p)
        elif p.startswith("<"): out.append(texto(p, "&quot;"))
        else: out.append(texto(p, '"'))
    return "".join(out)

def licencia():
    L = M.get("licencia")
    if not L: return ""
    return (f'<div class="pie-licencia"><a class="cc-chip" href="{L["url"]}" target="_blank" rel="license noopener"><span class="cc-ico">cc</span>{L["sigla"]}</a>'
            f'<span>{html.escape(L["texto"])}</span></div>')

def banco():
    u = M.get("banco_url")
    return f'<div class="pie-banco"><a href="{u}">📚 Volver al Banco de recursos de Matemática</a></div>' if u else ""

def completar_esqueleto(h, titulo):  # el index del artifact se publica sin <head>: para Netlify se reconstruye
    if re.match(r"\s*<!DOCTYPE", h, re.I): return h
    cab = ('<!DOCTYPE html>\n<html lang="es" data-registro="1">\n<head>\n<meta charset="utf-8">\n'
           '<meta name="viewport" content="width=device-width, initial-scale=1">\n')
    i = h.find('<header class="encabezado"')
    if i < 0: i = h.find("<header")
    cuerpo = h[:i] + "</head>\n<body>\n" + h[i:] if i >= 0 else h
    if "<title>" not in cuerpo: cab += f"<title>{html.escape(titulo)}</title>\n"
    return cab + cuerpo + "\n</body>\n</html>\n"

if os.path.exists(SALIDA): shutil.rmtree(SALIDA)
shutil.copytree(ORIG, SALIDA)
inf = {"curso": CURSO, "paginas": [], "fracciones_en_linea": [], "raices_sueltas": [], "circunflejos": [], "videos": [], "enlaces": [], "comillas_latinas_restantes": 0}
for raiz, _, archivos in os.walk(SALIDA):
    for f in archivos:
        ruta = os.path.join(raiz, f); rel = os.path.relpath(ruta, SALIDA)
        if f.endswith(".html"):
            h = open(ruta, encoding="utf-8").read()
            h = completar_esqueleto(h, M["escuela"]) if rel == "index.html" else h
            h = procesar_html(h)
            if 'name="viewport"' not in h: h = h.replace("<head>", '<head>\n<meta name="viewport" content="width=device-width, initial-scale=1">', 1)
            if "pie-licencia" not in h and "</footer>" in h: h = h.replace("</footer>", licencia() + banco() + "</footer>", 1)
            open(ruta, "w", encoding="utf-8").write(h)
            inf["paginas"].append(rel)
            visible = re.sub(r"<script[\s\S]*?</script>|<style[\s\S]*?</style>|<math[\s\S]*?</math>|<[^>]+>", " ", h)
            visible = re.sub(r"https?://\S+|\b\d{1,2}/\d{1,2}(/\d{2,4})?\b(?=\s*(de|del|$))|\b(km|m|cm)/h\b|\$/\w+", " ", visible)
            for m in re.finditer(r"\d\s*/\s*\d", visible): inf["fracciones_en_linea"].append(f"{rel}: ...{visible[max(0, m.start()-30):m.end()+30].strip()}...")
            for m in re.finditer(r"√", visible): inf["raices_sueltas"].append(f"{rel}: ...{visible[max(0, m.start()-20):m.end()+20].strip()}...")
            for m in re.finditer(r"\^", visible): inf["circunflejos"].append(f"{rel}: ...{visible[max(0, m.start()-20):m.end()+20].strip()}...")
            for u in re.findall(r'(?:href|src)="(https?://[^"]+)"', h):
                (inf["videos"] if re.search(r"youtu\.?be|vimeo|educ\.ar/recursos/\d+.*video", u) else inf["enlaces"]).append({"pagina": rel, "url": u})
            inf["comillas_latinas_restantes"] += h.count("«") + h.count("»")
        elif f.endswith(".js") and f != "comun.js":
            s = open(ruta, encoding="utf-8").read(); open(ruta, "w", encoding="utf-8").write(texto(s, '\\"'))
# Base v3 (diseño adaptable, licencia, registro del estudiante)
os.makedirs(os.path.join(SALIDA, "css"), exist_ok=True); os.makedirs(os.path.join(SALIDA, "js"), exist_ok=True)
shutil.copy(os.path.join(MOTOR, "base", "css", "estilos.css"), os.path.join(SALIDA, "css", "estilos.css"))
shutil.copy(os.path.join(MOTOR, "base", "js", "comun.js"), os.path.join(SALIDA, "js", "comun.js"))
for k in ("fracciones_en_linea", "raices_sueltas", "circunflejos"): inf[k] = inf[k][:40]
json.dump(inf, open(SALIDA.rstrip("/") + "_informe_v3.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(json.dumps({k: (len(v) if isinstance(v, list) else v) for k, v in inf.items()}, ensure_ascii=False))
