# Mejoras del motor (20/12/2026, secuencia CUP-6 · 01 "Potencias del viento")

Propuesta para sumar al artifact "Motor de secuencias" (no reemplaza nada por sí sola):

- `notacion.py` (nuevo): parser anidado de la notación. Admite fracciones con raíces adentro (`{6/√{3}}`, `{√{5} + 1/2}`),
  raíz de raíz (`√[3]{√{64}}`) y **exponentes fraccionarios apilados** con la sintaxis `base{↑m/n}` (ej. `8{↑2/3}`, `a{↑−1/2}`).
- `build_site.py`, `build_gdoc.py`, `build_docx.js`: usan ese parser (Word: ecuaciones OMML con fracciones, radicales y superíndices anidados).
- `build_site.py`: la autoevaluación (quiz) ahora también convierte la notación (antes mostraba las llaves tal cual).
- `build_docx.js` y `build_gdoc.py`: agregan al final de cada documento los créditos, la leyenda de IA y la licencia CC BY-NC-SA 4.0 (cursos del CUP, regla v3.2).

Para usarlas: copiar los cuatro archivos a la carpeta del motor (junto a `cursos.json`).

**25/12/2026:** estas mejoras ya están incorporadas al motor (carpeta `motor-v3/` y artifact "Motor de secuencias").
