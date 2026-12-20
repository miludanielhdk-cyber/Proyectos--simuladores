# -*- coding: utf-8 -*-
"""MOTOR · Arma el sitio del estudiante: plantilla común (encabezado con logo, menú, portada con ilustración, pie con créditos)
+ el contenido de cada página.
Uso (desde la carpeta de trabajo): python3 <motor>/build_site.py
Lee:  content.json (meta + clases + quiz + "sitio"), frag/<archivo>.html (páginas propias del tema), js/tema.js (simuladores),
      fig/*.png (se copian a img/).
Genera: sitio/<carpeta>/   → para Netlify (ZIP)
        sitio_artifact/    → para publicar como artifact (sin botones de imprimir)
Páginas comunes (si no hay frag propio): actividades.html, autoevaluacion.html, recursos.html (sin orientaciones docentes).
"""
import json, re, shutil, os, html, glob

MOTOR = os.path.dirname(os.path.abspath(__file__))
D = json.load(open("content.json", encoding="utf-8"))
M = dict(json.load(open(os.path.join(MOTOR, "cursos.json"), encoding="utf-8"))[D["meta"]["curso_id"]]); M.update(D["meta"])
S = D["sitio"]
PAGINAS = S["paginas"]  # [{archivo, menu, titulo, bajada, hero}]  (hero = SVG en línea, opcional)
COMUNES = {
    "actividades.html": ("Actividades", "Actividades para resolver", "Actividades de las clases para resolver en la carpeta, con respuestas para corroborar al final de cada una.", "✏️"),
    "autoevaluacion.html": ("Autoevaluación", "Autoevaluación", f'{len(D["quiz"])} preguntas con corrección inmediata. Si te equivocás, aparece una pista.', "🏆"),
    "recursos.html": ("Recursos", "Recursos para seguir aprendiendo", "Sitios actualizados, datos curiosos, la matemática en la vida cotidiana y el recorrido completo de la secuencia.", "🔗"),
}
for k, (menu, tit, baj, _) in COMUNES.items():
    if not any(p["archivo"] == k for p in PAGINAS):
        PAGINAS.append({"archivo": k, "menu": menu, "titulo": tit, "bajada": baj})

def _ml(t):  # texto de un radicando (con fracciones {a/b} adentro) → MathML
    partes, last = [], 0
    for m in re.finditer(r"\{([^{}/]+)/([^{}]+)\}", t):
        if m.start() > last: partes.append(f"<mtext>{t[last:m.start()]}</mtext>")
        partes.append(f"<mfrac><mtext>{m.group(1)}</mtext><mtext>{m.group(2)}</mtext></mfrac>")
        last = m.end()
    if last < len(t): partes.append(f"<mtext>{t[last:]}</mtext>")
    return "<mrow>" + "".join(partes or ["<mtext>&#160;</mtext>"]) + "</mrow>"

def _raiz(m):  # √{x} → <msqrt>, √[n]{x} → <mroot> (la barra cubre todo el radicando, como en los libros)
    idx, rad = m.group(1), m.group(2)
    cuerpo = f"<mroot>{_ml(rad)}<mn>{idx}</mn></mroot>" if idx else f"<msqrt>{_ml(rad)}</msqrt>"
    return f'<math class="mat" display="inline" displaystyle="true">{cuerpo}</math>'

import sys; sys.path.insert(0, MOTOR)
from notacion import a_html
def fr(t):  # {a/b} → fracción apilada · √{x}, √[n]{x} → MathML · base{↑m/n} → exponente fraccionario (parser anidado, 20/12/2026)
    return a_html(t)

def hero_emoji(e, color):
    return (f'<svg viewBox="0 0 400 300" role="img" aria-hidden="true"><circle cx="200" cy="150" r="120" fill="{color}" opacity=".18"/>'
            f'<circle cx="200" cy="150" r="86" fill="#fff"/><text x="200" y="182" text-anchor="middle" font-size="96">{e}</text></svg>')

def licencia_html():  # motor v3: licencia Creative Commons (CUP), como en el sitio "Rumbo al CUP"
    L = M.get("licencia")
    if not L: return ""
    return (f'<div class="pie-licencia"><a class="cc-chip" href="{L["url"]}" target="_blank" rel="license noopener"><span class="cc-ico">cc</span>{L["sigla"]}</a>'
            f'<span>{html.escape(L["texto"]).replace(L["sigla"], "")}</span></div>')

def banco_html():  # motor v3: enlace de regreso al Banco de recursos de la institución (si ya está publicado)
    u = M.get("banco_url")
    return f'<div class="pie-banco"><a href="{u}">📚 Volver al Banco de recursos de Matemática</a></div>' if u else ""

def plantilla(p, cuerpo):
    menu = "".join(f'<a href="{q["archivo"]}" class="{"activo" if q["archivo"] == p["archivo"] else ""}">{q["menu"]}</a>' for q in PAGINAS)
    hero = p.get("hero") or hero_emoji(COMUNES.get(p["archivo"], (0, 0, 0, "📘"))[3], "#F59E0B")
    return f'''<!DOCTYPE html>
<html lang="es"{' data-registro="1"' if M.get("registro_estudiante") else ""}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{p["titulo"]} · {M["titulo"]}</title>
<meta name="description" content="{html.escape(S.get("descripcion", M["subtitulo"]))}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/estilos.css">
<style>.potfr{{white-space:nowrap}}.potfr sup{{font-size:.62em;vertical-align:1.1em;line-height:0}}.potfr sup .fr>span:first-child{{border-bottom-width:1.5px}}math.mat mfrac{{font-size:.95em}}</style>
<style>:root{{--navy:#{M.get("navy", "1E3A5F")}}}</style>
</head>
<body>
<header class="encabezado"><div class="contenedor">
  <img class="logo" src="img/{M["logo"]}" alt="Logo de la institución" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'"><span class="logo-badge" aria-hidden="true">{M["badge"]}</span>
  <div class="escuela">{M["escuela"]}<small>{M.get("linea_encabezado", M["localidad"])}</small></div>
  <span class="curso-chip">{M["espacio"]} · {M["nivel"]}</span>
</div></header>
<nav class="menu" aria-label="Páginas del sitio"><div class="contenedor">{menu}</div></nav>
<div class="portada"><div class="contenedor">
  <div><span class="etiqueta">{M["titulo"]}</span><h1>{p["titulo"]}</h1><p class="bajada">{p["bajada"]}</p></div>
  <div aria-hidden="true">{hero}</div>
</div></div>
<main><div class="contenedor">
{cuerpo}
</div></main>
<footer class="pie"><div>{M["creditos"]}</div><div class="pie-ia">🤖 {M.get("leyenda_ia", "")}</div>{licencia_html()}{banco_html()}</footer>
<script src="js/comun.js"></script>
<script src="js/tema.js"></script>
</body>
</html>'''

def actividades_html():
    out = []
    for c in D["clases"]:
        if not c["actividades"]: continue
        out.append(f'<div class="clase-tit"><span class="num">{c["n"]}</span><h3>{c.get("icono", "")} {fr(c["titulo"])}</h3></div>')
        for i, a in enumerate(c["actividades"], 1):
            s = f'<div class="act"><h4><b>Actividad {i}.</b> {fr(a["consigna"])}</h4>'
            if a.get("imagen"):
                im = a["imagen"]
                s += f'<div class="figs"><img src="img/{im["img"]}.png" alt="{html.escape(im.get("alt", ""))}" style="max-height:none;max-width:100%;height:auto;width:{round(im["w"] * 1.2)}px"></div>'
            if a.get("tabla"):
                t = a["tabla"]
                s += '<div style="overflow-x:auto"><table class="tabla-act"><thead><tr>' + "".join(f"<th>{fr(h)}</th>" for h in t["cab"]) + "</tr></thead><tbody>" + "".join(
                    "<tr>" + "".join(f'<td>{fr(v) if str(v) != "" else "&nbsp;"}</td>' for v in r) + "</tr>" for r in t["filas"]) + "</tbody></table></div>"
            if a.get("figuras"):
                s += '<div class="figs">' + "".join(f'<figure><img src="img/{f["img"]}.png" alt="{html.escape(f.get("alt", ""))}"><figcaption>{fr(f.get("rotulo", ""))}</figcaption></figure>' for f in a["figuras"]) + "</div>"
                s += '<div class="renglon"></div>' * a.get("espacio", 0)
            else:
                items = [it for it in (a.get("items") or []) if it["q"]]
                cortos = items and all(len(it["q"]) < 26 for it in items) and len(items) > 2
                if items:
                    lis = "".join(f'<li>{fr(it["q"])}' + '<div class="renglon"></div>' * max(1, a.get("espacio", 1)) + "</li>" for it in items)
                    tipo = ' type="a"' if len(items) > 1 else ' style="list-style:none;padding-left:0"'
                    s += f'<ol{tipo} class="{"cols" if cortos else ""}">{lis}</ol>'
                else:
                    s += '<div class="renglon"></div>' * a.get("espacio", 0)
            out.append(s + "</div>")
    return "\n".join(out)

def clave_html():  # respuestas de cada actividad (en orden), para "Ver respuestas" en la página de Actividades
    out = []
    for c in D["clases"]:
        for a in c["actividades"]:
            h = ""
            if a.get("tabla") and a["tabla"].get("resp"):
                t = a["tabla"]
                h += '<div style="overflow-x:auto"><table class="tabla-act"><thead><tr>' + "".join(f"<th>{fr(x)}</th>" for x in t["cab"]) + "</tr></thead><tbody>" + "".join(
                    "<tr>" + "".join(f'<td>{fr(v)}</td>' for v in r) + "</tr>" for r in t["resp"]) + "</tbody></table></div>"
            its = [it for it in (a.get("items") or []) if str(it.get("a", "")).strip()]
            if its:
                if len(its) > 1: h += '<ol type="a">' + "".join(f'<li>{fr(it["a"])}</li>' for it in its) + "</ol>"
                else: h += f'<p>{fr(its[0]["a"])}</p>'
            out.append(h)
    return out

def secuencia_html():  # cuadro resumen en voz del estudiante (sin orientaciones docentes)
    filas = "".join(f'<tr style="border-bottom:1px solid var(--borde)"><td style="padding:8px"><b>{c["n"]}</b></td><td style="padding:8px">{c.get("icono", "")} {fr(c["titulo"])}</td><td style="padding:8px">{fr(c.get("aprendo", c["proposito"]))}</td></tr>' for c in D["clases"])
    return f'<table style="width:100%;border-collapse:collapse" class="tabla-sec"><thead><tr style="background:var(--navy);color:#fff"><th style="padding:8px">Clase</th><th style="padding:8px;text-align:left">Tema</th><th style="padding:8px;text-align:left">¿Qué vamos a aprender?</th></tr></thead><tbody>{filas}</tbody></table>'

def recursos_frag():
    """Pestaña Recursos (motor v2): enlaces verificados + ¿Sabías que…? + vida cotidiana + para explorar + recorrido."""
    colores = ["var(--naranja)", "var(--teal)", "var(--coral)", "var(--violeta)", "var(--verde)", "var(--navy)"]
    def tarjetas(lista, enlace=True):
        out = ""
        for i, e in enumerate(lista):
            tag, attrs = ("a", f' href="{e["url"]}" target="_blank" rel="noopener"') if (enlace and e.get("url")) else ("div", "")
            fuente = (f'<p class="fuente">Fuente: <a href="{e["fuente_url"]}" target="_blank" rel="noopener">{e.get("fuente", "ver más")}</a></p>'
                      if e.get("fuente_url") and tag == "div" else "")
            tipo = f'<span class="tipo">{e["tipo"]}</span>' if e.get("tipo") else ""
            out += (f'<{tag} class="tarjeta"{attrs} style="--c:{colores[i % 6]}"><span class="emoji">{e.get("emoji", "🔗")}</span>{tipo}'
                    f'<h3>{fr(e.get("nombre") or e.get("titulo", ""))}</h3><p>{fr(e.get("desc") or e.get("texto", ""))}</p>{fuente}</{tag}>')
        return out
    R = S.get("recursos", {})
    enlaces = R.get("enlaces", S.get("enlaces", []))
    h = ""
    if enlaces:
        ver = f'<p class="verif">✔️ Enlaces revisados el {R["verificado"]}.</p>' if R.get("verificado") else ""
        h += f'<section class="bloque"><h2>🔗 Para seguir practicando</h2>{ver}<div class="grid3">{tarjetas(enlaces)}</div></section>'
    if R.get("curiosidades"):
        h += f'<section class="bloque"><h2>🤓 ¿Sabías que…?</h2><div class="grid3">{tarjetas(R["curiosidades"], enlace=False)}</div></section>'
    if R.get("vida_cotidiana"):
        h += f'<section class="bloque"><h2>🏙️ La matemática de todos los días</h2><div class="grid3">{tarjetas(R["vida_cotidiana"], enlace=False)}</div></section>'
    if R.get("explorar"):
        h += f'<section class="bloque"><h2>🚀 Para explorar: recursos novedosos</h2><div class="grid3">{tarjetas(R["explorar"])}</div></section>'
    if R.get("reto"):
        r = R["reto"]
        h += (f'<section class="bloque"><h2>🧩 Desafío de la semana</h2><div class="clave"><strong>{fr(r["titulo"])}</strong><br>{fr(r["texto"])}</div>'
              f'<details class="resp"><summary>✅ Ver una solución</summary><div class="resp-cuerpo">{fr(r["solucion"])}</div></details></section>')
    h += (f'<section class="bloque"><h2>🗺️ El recorrido de la secuencia</h2><p>Estas son las clases de "{M["titulo"]}". Podés usar el cuadro para ubicarte y repasar.</p>{{{{SECUENCIA}}}}</section>')
    return h

def cuerpo_de(archivo):
    f = os.path.join("frag", archivo)
    if os.path.exists(f): c = open(f, encoding="utf-8").read()
    elif archivo == "recursos.html": c = recursos_frag()
    else: c = open(os.path.join(MOTOR, "frag_comun", archivo), encoding="utf-8").read()
    if "{{ACTIVIDADES}}" in c:  # actividades + clave de corrección (oculta hasta que el estudiante la abre)
        c = c.replace("{{ACTIVIDADES}}", actividades_html()) + "<script>window.CLAVE=" + json.dumps(clave_html(), ensure_ascii=False) + ";</script>"
    c = c.replace("{{QUIZ}}", "<script>window.QUIZ=" + json.dumps([{k: (fr(v) if isinstance(v, str) else [fr(x) for x in v]) for k, v in q.items()} for q in D["quiz"]], ensure_ascii=False) + ";</script>") if "{{QUIZ}}" in c else c
    c = c.replace("{{SECUENCIA}}", secuencia_html()) if "{{SECUENCIA}}" in c else c
    return c

def armar(destino, artifact=False):
    if os.path.exists(destino): shutil.rmtree(destino)
    os.makedirs(os.path.join(destino, "img")); os.makedirs(os.path.join(destino, "js")); os.makedirs(os.path.join(destino, "css"))
    shutil.copy(os.path.join(MOTOR, "base", "css", "estilos.css"), os.path.join(destino, "css"))
    shutil.copy(os.path.join(MOTOR, "base", "js", "comun.js"), os.path.join(destino, "js"))
    shutil.copy("js/tema.js" if os.path.exists("js/tema.js") else os.path.join(MOTOR, "base", "js", "tema_vacio.js"), os.path.join(destino, "js", "tema.js"))
    shutil.copy(os.path.join(MOTOR, "logos", M["logo"]), os.path.join(destino, "img"))
    for f in glob.glob("fig/*.png"): shutil.copy(f, os.path.join(destino, "img"))
    for p in PAGINAS:
        h = plantilla(p, cuerpo_de(p["archivo"]))
        if artifact:  # en el artifact no se imprime: se quitan los botones y la línea de nombre para imprimir
            h = re.sub(r'<button class="btn"[^>]*data-imprimir[^>]*>.*?</button>', "", h)
            if p["archivo"] == "index.html":  # la página principal del artifact se publica sin esqueleto (el publicador lo agrega)
                h = re.sub(r'<!DOCTYPE html>\s*<html[^>]*>\s*<head>\s*<meta charset="utf-8">\s*<meta name="viewport"[^>]*>\s*', "", h)
                h = h.replace("</head>\n<body>\n", "\n").replace("</body>\n</html>", "")
        open(os.path.join(destino, p["archivo"]), "w", encoding="utf-8").write(h)
    if not artifact:
        open(os.path.join(destino, "LEEME.txt"), "w", encoding="utf-8").write(
            f'SITIO "{M["titulo"]}" · {M["espacio"]} {M["nivel"]} · {M["escuela"]}\n{M["creditos"]}\n\n'
            "PUBLICAR EN NETLIFY\n1. Descomprimí el ZIP: queda una carpeta.\n2. Sitio nuevo: entrá a https://app.netlify.com/drop y arrastrá la carpeta completa.\n"
            "   Sitio existente: entrá al sitio > 'Deploys' > arrastrá la carpeta al recuadro.\n3. Arrastrá siempre la CARPETA, no los archivos sueltos ni el ZIP.\n\nPÁGINAS\n"
            + "".join(f'- {p["archivo"]} · {p["titulo"]}\n' for p in PAGINAS)
            + "\nEDITAR\n- Colores: css/estilos.css (variables :root).\n- Autoevaluación: window.QUIZ dentro de autoevaluacion.html; la PRIMERA opción de cada pregunta es la correcta (el sitio las mezcla).\n")

if __name__ == "__main__":
    carpeta = S["carpeta"]
    armar(os.path.join("sitio", carpeta)); armar("sitio_artifact", artifact=True)
    shutil.make_archive(os.path.join("out", f'{M["prefijo"]}-{M["nn"]}_{M["archivo"]}_sitio'), "zip", "sitio", carpeta)
    print("Sitio:", os.path.join("sitio", carpeta), "· artifact: sitio_artifact · ZIP en out/")
