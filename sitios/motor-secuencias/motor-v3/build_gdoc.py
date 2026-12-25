# MOTOR · HTML compacto para convertir a Google Docs (subir con contentMimeType text/html).
# Uso (desde la carpeta de trabajo): python3 <motor>/build_gdoc.py  → out/gdoc_docente.html, gdoc_alumno.html, gdoc_evaluacion.html
# Google Docs ignora los saltos de página del HTML: después de subir, aplicar gdoc_post.py (saltos, A4, pie con créditos).
import json, re, html, os
MOTOR = os.path.dirname(os.path.abspath(__file__))
D = json.load(open('content.json', encoding='utf-8'))
M = dict(json.load(open(os.path.join(MOTOR, 'cursos.json'), encoding='utf-8'))[D['meta']['curso_id']]); M.update(D['meta'])
N = '#' + M.get('navy', '1E3A5F'); O = '#F59E0B'; T = '#0E7C7B'; G = '#6B7280'

import sys; sys.path.insert(0, MOTOR)
from notacion import a_gdoc
def fr(t):  # Docs no tiene ecuaciones por API: fracciones a/b en negrita, √ con barra, exponente fraccionario en superíndice
    return a_gdoc(t)

def cab(tipo):
    filas = [(M['rotulo_escuela'], f'{M["escuela"]} - {M["localidad"]}'), ('Espacio curricular', M['espacio']), ('Curso', M['curso']),
             (M['rotulo_docente'], M['docente']), ('Unidad del programa', M.get('unidad_programa', '')), ('Duración', M['duracion']), ('Ciclo lectivo', M.get('ciclo', ''))]
    return (f'<p style="color:{O};font-weight:bold;font-size:10pt">{tipo.upper()}</p>'
            f'<h1 style="color:{N}">{fr(M["titulo"])}</h1><p style="color:{T};font-size:13pt">{fr(M["subtitulo"])}</p>'
            '<table border="1" cellpadding="5" style="border-collapse:collapse;width:100%">'
            + ''.join(f'<tr><td style="background:#FFF4DC;width:30%"><b>{k}</b></td><td>{fr(v)}</td></tr>' for k, v in filas if v)
            + '</table>')

def creditos():
    ley = M.get('leyenda_ia_doc', '')
    return (f'<p style="text-align:center;font-size:8pt;color:{G}">{fr(M["creditos"])}</p>'
            + (f'<p style="text-align:center;font-size:8pt;color:{G}"><i>🤖 {fr(ley)}</i></p>' if ley else '')
            + (f'<p style="text-align:center;font-size:8pt;color:{G}"><b>{M["licencia"]["sigla"]}</b> · {html.escape(M["licencia"]["texto"])} {M["licencia"]["url"]}</p>' if M.get('licencia') else ''))

L = 'abcdefghij'
def renglones(n): return ''.join('<p style="line-height:2">' + '_' * 70 + '</p>' for _ in range(n))

def tabla_act(t, modo):
    filas = t['resp'] if (modo == 'd' and t.get('resp')) else t['filas']
    s = '<table border="1" cellpadding="6" style="border-collapse:collapse">'
    s += '<tr>' + ''.join(f'<td style="background:{N};color:#fff;text-align:center"><b>{fr(h)}</b></td>' for h in t['cab']) + '</tr>'
    for ri, r in enumerate(filas):
        s += '<tr>' + ''.join(
            f'<td style="text-align:center;min-width:60px">' + (f'<b style="color:{T}">{fr(v)}</b>' if (modo == 'd' and t.get('resp') and str(t['filas'][ri][i]) == '') else (fr(v) if str(v) != '' else '&nbsp;')) + '</td>'
            for i, v in enumerate(r)) + '</tr>'
    return s + '</table>'

def figura_txt(desc):  # Docs no recibe imágenes locales: se describe la figura y se remite al cuadernillo Word / sitio
    return f'<p style="color:{G};border:1px dashed #CBD5E1;padding:6px"><i>🖼️ {fr(desc)} (la figura está en el cuadernillo Word y en el sitio del curso)</i></p>'

def acts(c, modo):
    s = ''
    for i, a in enumerate(c['actividades'], 1):
        s += f'<p><b style="color:{O}">Actividad {i}.</b> <b style="color:{N}">{fr(a["consigna"])}</b></p>'
        if a.get('imagen'): s += figura_txt(a['imagen'].get('alt', 'Figura'))
        if a.get('tabla'): s += tabla_act(a['tabla'], modo)
        if a.get('figuras'):
            for k, f in enumerate(a['figuras']): s += figura_txt(f'{f.get("rotulo", "Figura " + "ABCDEF"[k])}: {f.get("alt", "")}')
            if modo == 'd': s += f'<p style="color:{T}">Respuestas: ' + '; '.join(f'{"ABCDEF"[k]}) {fr(it["a"])}' for k, it in enumerate(a['items'])) + '</p>'
            elif a.get('espacio'): s += renglones(a['espacio'])
            continue
        items = a.get('items') or []
        if not items and modo == 'a': s += renglones(a.get('espacio', 0))
        multi = len(items) > 1
        for k, it in enumerate(items):
            if it['q']: s += f'<p>{(L[k] + ") ") if multi else ""}{fr(it["q"])}</p>'
            s += renglones(max(1, a.get('espacio', 1))) if modo == 'a' else f'<p style="color:{T}">→ {fr(it["a"])}</p>'
    return s

def banda(c): return f'<h2 style="color:{N}">Clase {c["n"]}: {fr(c["titulo"])}</h2><p style="color:{T}"><i>{fr(c["proposito"])}</i></p>'
ul = lambda l: '<ul>' + ''.join(f'<li>{fr(x)}</li>' for x in l) + '</ul>'
h2 = lambda t: f'<h2 style="color:{N}">{t}</h2>'

# ---------- docente ----------
d = cab('Secuencia didáctica · versión docente') + (f'<p style="color:{G}"><i>{fr(M["fuente"])}</i></p>' if M.get('fuente') else '')
d += h2('1. Fundamentación') + ''.join(f'<p>{fr(p)}</p>' for p in D['fundamentacion'])
d += h2('2. Propósitos') + ul(D['propositos']) + h2('3. Objetivos') + '<p>Se espera que los estudiantes logren:</p>' + ul(D['objetivos']) + h2('4. Contenidos') + ul(D['contenidos'])
d += h2('5. Cronograma') + f'<table border="1" cellpadding="5" style="border-collapse:collapse;width:100%"><tr style="background:{N};color:#fff"><td><b>Clase</b></td><td><b>Tema</b></td><td><b>Propósito</b></td></tr>' + ''.join(f'<tr><td>{c["n"]}</td><td><b>{fr(c["titulo"])}</b></td><td>{fr(c["proposito"])}</td></tr>' for c in D['clases']) + '</table>'
d += h2('6. Desarrollo de las clases')
for c in D['clases']:
    d += banda(c) + ''.join(f'<p><b style="color:{T}">{k}.</b> {fr(c[v])}</p>' for k, v in [('Inicio', 'inicio'), ('Desarrollo', 'desarrollo'), ('Cierre', 'cierre')])
    d += (f'<h3 style="color:{T}">Actividades y respuestas esperadas</h3>' + acts(c, 'd')) if c['actividades'] else '<p><i>La evaluación escrita está en el documento "Evaluación". La autoevaluación está en el sitio del curso.</i></p>'
E = D['evaluacion']
d += h2('7. Evaluación') + '<h3>Criterios</h3>' + ul(E['criterios']) + '<h3>Instrumentos</h3>' + ul(E['instrumentos']) + '<h3>Rúbrica</h3>'
d += f'<table border="1" cellpadding="5" style="border-collapse:collapse;width:100%"><tr style="background:{N};color:#fff"><td><b>Criterio</b></td><td><b>Logrado</b></td><td><b>En proceso</b></td><td><b>Inicial</b></td></tr>' + ''.join('<tr>' + ''.join(f'<td>{"<b>" + fr(x) + "</b>" if i == 0 else fr(x)}</td>' for i, x in enumerate(r)) + '</tr>' for r in E['rubrica']) + '</table>'
d += '<h3>Respuestas de la evaluación escrita</h3><ol>' + ''.join(f'<li>{fr(it["a"])}</li>' for it in E['prueba']) + '</ol>'
d += h2('8. Recursos') + ul(D['recursos_docente']) + creditos()
AVISO_FR = f'<p style="color:{G};font-size:9pt"><i>📄 Para imprimir, usá el Word de esta secuencia: ahí las fracciones van con el numerador arriba y el denominador abajo y las raíces en formato de ecuación. En este Google Doc las fracciones se ven en línea (a/b).</i></p>'
# ---------- alumno ----------
a = cab('Cuadernillo de actividades') + AVISO_FR + '<p><b>Nombre y apellido:</b> ______________________________ <b>Fecha:</b> ____________</p>' + ul(D['tips_cuadernillo'])
for c in D['clases']:
    if c['actividades']: a += banda(c) + acts(c, 'a')
a += creditos()
# ---------- evaluación ----------
e = (f'<p style="color:{O};font-weight:bold">EVALUACIÓN ESCRITA</p><h1 style="color:{N}">{fr(M["titulo"])}</h1>'
     f'<p>{M["escuela"]} · {M["espacio"]} · {M["curso"]} · {M["docente"]}</p>'
     '<p><b>Nombre y apellido:</b> ______________________________ <b>Fecha:</b> ____________</p>'
     + AVISO_FR + f'<p><i>{fr(E.get("indicacion", "Leé con atención cada consigna. Escribí todos los pasos y revisá tus resultados."))}</i></p>')
for k, it in enumerate(E['prueba'], 1):
    e += f'<p><b style="color:{O}">{k}.</b> {fr(it["q"])}</p>'
    if it.get('tabla'): e += tabla_act(it['tabla'], 'a')
    if it.get('imagen'): e += figura_txt(it['imagen'].get('alt', 'Figura'))
    e += renglones(it['espacio'])
e += creditos()
os.makedirs('out', exist_ok=True)
for n, body in [('docente', d), ('alumno', a), ('evaluacion', e)]:
    open(f'out/gdoc_{n}.html', 'w', encoding='utf-8').write(f'<html><head><meta charset="utf-8"></head><body style="font-family:Calibri,Arial">{body}</body></html>')
    print('ok', f'out/gdoc_{n}.html', len(body), 'caracteres')
