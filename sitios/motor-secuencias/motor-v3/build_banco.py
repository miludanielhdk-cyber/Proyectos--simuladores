# -*- coding: utf-8 -*-
"""MOTOR v3 · Banco de recursos de Matemática por institución (19/12/2026), al estilo del Banco de recursos DUA.
Uso: python3 <motor>/build_banco.py <carpeta_del_banco>      (ej.: .../sitios/banco-matematica-cup)
Lee <carpeta_del_banco>/banco.json y escribe <carpeta_del_banco>/index.html.
banco.json = {"inst": "CUP" | "718", "secuencias": [ {"curso_id", "anio", "nn", "titulo", "tema", "unidad",
               "descripcion", "carpeta", "emoji", "revisada": "dd/mm/aaaa"} ] }
Cada sitio vive en <carpeta_del_banco>/<anio>/<carpeta>/ (anio = "1", "2", "3", "6").
"""
import json, os, sys, html

MOTOR = os.path.dirname(os.path.abspath(__file__))
B = sys.argv[1]
D = json.load(open(os.path.join(B, "banco.json"), encoding="utf-8"))
C = json.load(open(os.path.join(MOTOR, "cursos.json"), encoding="utf-8"))
REF = next(v for k, v in C.items() if isinstance(v, dict) and (k.startswith("CUP") if D["inst"] == "CUP" else k.startswith("718")))
CUP = D["inst"] == "CUP"
e = lambda t: html.escape(str(t or ""))
secs = sorted(D["secuencias"], key=lambda s: (int(s["anio"]), s["nn"]))
anios = sorted({s["anio"] for s in secs}, key=int)
navy = "#" + REF.get("navy", "1E3A5F")

tarjetas = "".join(f'''<article class="tarjeta" data-anio="{e(s["anio"])}" data-texto="{e((s["titulo"] + " " + s.get("tema", "") + " " + s.get("unidad", "")).lower())}">
  <div class="t-cab"><span class="t-emoji" aria-hidden="true">{e(s.get("emoji", "📘"))}</span><span class="chip">{e(s["anio"])}° año</span><span class="chip suave">Secuencia {e(s["nn"])}</span></div>
  <h3>{e(s["titulo"])}</h3><p class="t-tema">{e(s.get("tema", ""))}</p><p>{e(s.get("descripcion", ""))}</p>
  <p class="t-unidad">📂 {e(s.get("unidad", ""))}</p>
  <a class="btn" href="{e(s["anio"])}/{e(s["carpeta"])}/index.html">Abrir el sitio <span aria-hidden="true">→</span></a>
</article>''' for s in secs)
filtros = '<button class="filtro activo" data-anio="todos" aria-pressed="true">Todos</button>' + "".join(
    f'<button class="filtro" data-anio="{a}" aria-pressed="false">{a}° año</button>' for a in anios)
lic = C["CUP-1"]["licencia"] if CUP else None
pie_lic = (f'<div class="lic"><a class="cc" href="{lic["url"]}" target="_blank" rel="license noopener">CC BY-NC-SA 4.0</a><span>{e(lic["texto"])}</span></div>' if lic else "")
creditos = ('Departamento de Matemática · Colegio Universitario Patagónico "Profesora Adriana Librandi" · Comodoro Rivadavia · Nivel secundario'
            if CUP else 'Prof. y Mg. Hugo D. Karlau · Matemática · Escuela Provincial N° 718 "Libertad" · Rada Tilly · Nivel secundario')
leyenda = ("Sitio diseñado con inteligencia artificial y revisado por los docentes del espacio curricular." if CUP
           else "Sitio diseñado con inteligencia artificial y revisado por el docente.")

page = f'''<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Banco de recursos de Matemática · {e(REF["escuela"])}</title>
<meta name="description" content="Todas las secuencias interactivas de Matemática, organizadas por año: teoría, simuladores, actividades con respuestas y autoevaluación.">
<style>
:root{{--navy:{navy};--naranja:#F59E0B;--teal:#0E7C7B;--fondo:#FFF8EE;--borde:#E5E7EB;--radio:16px}}
*{{box-sizing:border-box}}body{{margin:0;font-family:system-ui,"Segoe UI",Roboto,Arial,sans-serif;background:var(--fondo);color:#1F2937;line-height:1.55;font-size:17px}}
body.grande{{font-size:20px}}a{{color:var(--navy)}}
.saltar{{position:absolute;left:-999px}}.saltar:focus{{left:12px;top:12px;background:#fff;padding:8px 12px;border-radius:8px;z-index:9}}
header{{background:#fff;border-bottom:4px solid var(--naranja)}}.cont{{max-width:1150px;margin:0 auto;padding:0 16px}}
.cab{{display:flex;align-items:center;gap:14px;padding:12px 0;flex-wrap:wrap}}.cab img{{width:60px;height:60px;object-fit:contain}}
.cab .inst{{font-weight:800;color:var(--navy);flex:1;min-width:200px}}.cab small{{display:block;font-weight:600;color:#6B7280}}
.acc{{border:2px solid var(--navy);background:#fff;color:var(--navy);border-radius:999px;padding:8px 14px;font-weight:700;min-height:44px;cursor:pointer;font-size:15px}}
.portada{{background:linear-gradient(135deg,var(--navy),#0E7C7B);color:#fff;padding:36px 0 30px}}.portada h1{{margin:0 0 8px;font-size:clamp(1.7rem,4.5vw,2.6rem);line-height:1.15}}
.portada p{{max-width:760px;margin:0;opacity:.95}}
.pilares{{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:18px}}.pilares div{{background:rgba(255,255,255,.14);border-radius:12px;padding:12px;font-size:.92rem}}
.barra{{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:22px 0 14px}}
.filtro{{border:2px solid var(--navy);background:#fff;color:var(--navy);border-radius:999px;padding:8px 16px;font-weight:700;cursor:pointer;min-height:44px;font-size:16px}}
.filtro.activo{{background:var(--navy);color:#fff}}
.buscar{{flex:1 1 240px;min-height:44px;border:2px solid var(--borde);border-radius:12px;padding:8px 12px;font-size:16px}}
.grid{{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-bottom:30px}}
.tarjeta[hidden]{{display:none!important}}.tarjeta{{background:#fff;border-radius:var(--radio);box-shadow:0 6px 18px rgba(0,0,0,.07);padding:18px;display:flex;flex-direction:column;border-top:5px solid var(--naranja)}}
.tarjeta:nth-child(3n+2){{border-top-color:var(--teal)}}.tarjeta:nth-child(3n){{border-top-color:var(--navy)}}
.t-cab{{display:flex;align-items:center;gap:8px;flex-wrap:wrap}}.t-emoji{{font-size:1.8rem}}
.chip{{background:var(--navy);color:#fff;border-radius:999px;padding:2px 10px;font-size:.8rem;font-weight:700}}.chip.suave{{background:#EEF2F7;color:var(--navy)}}
.tarjeta h3{{margin:10px 0 4px;color:var(--navy);font-size:1.15rem}}.t-tema{{font-weight:600;margin:0 0 6px}}.t-unidad{{color:#6B7280;font-size:.9rem;margin-top:auto}}
.btn{{display:inline-block;text-align:center;background:var(--naranja);color:#1F2937;font-weight:800;text-decoration:none;border-radius:12px;padding:10px 14px;min-height:44px;margin-top:8px}}
.vacio{{display:none;text-align:center;padding:30px}}
footer{{background:var(--navy);color:#DCE6F0;text-align:center;padding:22px 16px;font-size:.92rem}}footer .ia{{font-style:italic;opacity:.85;margin-top:6px}}
.lic{{display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap;max-width:900px;margin:12px auto 0;font-size:.85rem;text-align:left}}
.lic .cc{{background:#111827;color:#fff;border-radius:10px;padding:6px 12px;font-weight:800;text-decoration:none;white-space:nowrap}}.lic span{{flex:1 1 280px}}
@media (max-width:1000px){{.grid{{grid-template-columns:repeat(2,1fr)}}}}
@media (max-width:640px){{.grid,.pilares{{grid-template-columns:1fr}}.lic{{text-align:center}}}}
@media (prefers-reduced-motion:reduce){{*{{transition:none!important}}}}
</style></head>
<body>
<a class="saltar" href="#recursos">Saltar a los recursos</a>
<header><div class="cont cab"><img src="img/{e(REF["logo"])}" alt="Logo de la institución">
<div class="inst">{e(REF["escuela"])}<small>{e(REF["linea_encabezado"])} · Matemática</small></div>
<button class="acc" id="grande" aria-pressed="false">A+ Letra más grande</button></div></header>
<section class="portada"><div class="cont"><h1>Banco de recursos de Matemática</h1>
<p>Todas las secuencias interactivas de Matemática, ordenadas por año. En cada sitio encontrás la teoría con ejemplos, simuladores, actividades con sus respuestas, autoevaluación y recursos para seguir aprendiendo. Podés descargar tu práctica en PDF y enviarla a tus docentes.</p>
<div class="pilares"><div><b>👀 Ver y entender</b><br>Teoría breve, gráficos y simuladores para explorar.</div><div><b>✏️ Hacer y expresar</b><br>Actividades con respuestas para corroborar y PDF de tu práctica.</div><div><b>🎯 Motivarte</b><br>Autoevaluación, desafíos y la matemática de todos los días.</div></div></div></section>
<main class="cont" id="recursos">
<div class="barra" role="group" aria-label="Filtrar por año">{filtros}<input class="buscar" id="buscar" type="search" placeholder="Buscar un tema (ej.: fracciones, logaritmos)" aria-label="Buscar un tema"></div>
<div class="grid" id="grid">{tarjetas}</div><p class="vacio" id="vacio"{' style="display:block"' if not secs else ""}>{"Las secuencias se van sumando a este banco a medida que se revisan. ¡Volvé pronto!" if not secs else "No encontramos secuencias con ese criterio."}</p>
</main>
<footer><div>{e(creditos)}</div><div class="ia">🤖 {e(leyenda)}</div>{pie_lic}</footer>
<script>
(() => {{
  let anio = "todos";
  const tarj = [...document.querySelectorAll(".tarjeta")], q = document.getElementById("buscar");
  const aplicar = () => {{ const t = q.value.trim().toLowerCase(); let n = 0;
    tarj.forEach(c => {{ const ok = (anio === "todos" || c.dataset.anio === anio) && (!t || c.dataset.texto.includes(t)); c.hidden = !ok; if (ok) n++; }});
    document.getElementById("vacio").style.display = n ? "none" : "block"; }};
  document.querySelectorAll(".filtro").forEach(b => b.addEventListener("click", () => {{ anio = b.dataset.anio;
    document.querySelectorAll(".filtro").forEach(x => {{ x.classList.toggle("activo", x === b); x.setAttribute("aria-pressed", x === b); }}); aplicar(); }}));
  q.addEventListener("input", aplicar);
  const g = document.getElementById("grande"); g.addEventListener("click", () => {{ const on = document.body.classList.toggle("grande"); g.setAttribute("aria-pressed", on); }});
}})();
</script>
</body></html>'''
os.makedirs(os.path.join(B, "img"), exist_ok=True)
import shutil; shutil.copy(os.path.join(MOTOR, "logos", REF["logo"]), os.path.join(B, "img", REF["logo"]))
open(os.path.join(B, "index.html"), "w", encoding="utf-8").write(page)
print("Banco:", os.path.join(B, "index.html"), "·", len(secs), "secuencias")
