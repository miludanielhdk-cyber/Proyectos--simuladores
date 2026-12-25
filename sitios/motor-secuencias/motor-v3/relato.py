# -*- coding: utf-8 -*-
"""MOTOR · Agrega a un Word "Secuencia docente" el cuadro "La secuencia como relato" y la línea "Puente" al final de las clases 1 a 7.
Uso: python3 relato.py docente.docx salida.docx relato.json   (relato.json: destino, anzuelo, estaciones, puentes, integracion, evidencias, p=[7 puentes])"""
import copy,sys,json,docx
from docx.text.paragraph import Paragraph
from docx.oxml.ns import qn
PARTES=[('1. El destino','destino'),('2. El anzuelo','anzuelo'),('3. Las estaciones','estaciones'),('4. Los puentes','puentes'),('5. La integración','integracion'),('6. El mapa de evidencias','evidencias')]
def poner(p,textos):      # reemplaza el texto conservando el formato de las primeras corridas
    r=p.runs
    for i,t in enumerate(textos): r[i].text=t
    for x in r[len(textos):]: p._p.remove(x._r)
def agregar(d,R):
    ps=d.paragraphs
    h=next(p for p in ps if p.text.strip()=='1. Fundamentación')
    t=copy.deepcopy(d.tables[0]._tbl); fs=t.findall(qn('w:tr'))
    while len(fs)<6: n=copy.deepcopy(fs[0]); fs[-1].addnext(n); fs=t.findall(qn('w:tr'))
    for f in fs[6:]: t.remove(f)
    fs=fs[:6]
    for f,(rot,k) in zip(fs,PARTES):
        for c,x in zip(f.findall(qn('w:tc')),(rot,R[k])):
            pp=c.findall(qn('w:p'))
            for q in pp[1:]: c.remove(q)
            poner(Paragraph(pp[0],None),[x])
    tit=copy.deepcopy(h._p); Paragraph(tit,None).runs; h._p.addprevious(tit)
    q=Paragraph(tit,h._parent); poner(q,['La secuencia como relato']); h._p.addprevious(t)
    # puentes
    n=0; clase=0; prim=None
    for p in ps:
        if p.text.startswith('Clase ') and p.text[6].isdigit(): clase=int(p.text[6])
        if p.text.startswith('Cierre.') and 1<=clase<=7:
            c=copy.deepcopy(p._p); p._p.addnext(c); z=Paragraph(c,p._parent)
            for e in list(c):
                if e.tag not in (qn('w:pPr'),qn('w:r')): c.remove(e)
            for r in z.runs[2:]: c.remove(r._r)
            z.runs[0].text='Puente a la clase %d.'%(clase+1); z.runs[1].text=' '+R['p'][clase-1]
            z.runs[1].font.superscript=None; n+=1
    assert n==7,n
if __name__=='__main__':
    d=docx.Document(sys.argv[1]); agregar(d,json.load(open(sys.argv[3]))); d.save(sys.argv[2])
