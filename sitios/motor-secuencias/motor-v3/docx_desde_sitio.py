# -*- coding: utf-8 -*-
"""MOTOR v3.9 (25/12/2026) · Word para subir a Google Docs con ecuaciones nativas, tomando la notación del SITIO.
1) Docs viejos con a/b, "√16 · 25" o "la figura está en el cuadernillo Word" (bajados como .docx):
     python3 docx_desde_sitio.py convertir <carpeta_sitio> <entrada.docx> <salida.docx> [cua|doc|eva]
   Cada texto se busca en actividades.html del sitio y se copia de ahí la fracción, raíz o exponente. Lo que no está en el sitio se deduce
   de las negritas; los casos dudosos (raíz de una fracción o fracción con raíz) se imprimen como DUDA: revisalos uno por uno.
2) Word nuevos de build_docx.js, antes de subirlos:   python3 docx_desde_sitio.py terminar <entrada.docx> <salida.docx> [cua|doc|eva]
   (tamaño de las ecuaciones, letra de ℝ ℚ ℤ y márgenes; Google toma el tamaño de la ecuación del espacio invisible que la precede)
3) Control Drive = sitio:   python3 docx_desde_sitio.py comparar <carpeta_sitio> <docente.docx> <cuadernillo.docx>   -> tiene que dar 0 diferencias"""
import os
sys_path_ok=__import__('sys').path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from docx_ecuaciones import m,texto
dudas=[]
# --- leer Word
import docx
from docx.oxml.ns import qn
W='{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'; M='{http://schemas.openxmlformats.org/officeDocument/2006/math}'
def mt(e):
    t=e.tag
    if t==M+'f': return '{'+mt(e.find(M+'num'))+'/'+mt(e.find(M+'den'))+'}'
    if t==M+'rad':
        g=e.find(M+'deg'); d=mt(g) if g is not None else ''
        return '√'+('['+d+']' if d else '')+'{'+mt(e.find(M+'e'))+'}'
    if t==M+'sSup': return mt(e.find(M+'e'))+'{↑'+mt(e.find(M+'sup'))+'}'
    if t==M+'sSub': return mt(e.find(M+'e'))+'{↓'+mt(e.find(M+'sub'))+'}'
    if t==M+'bar': return '‾('+mt(e.find(M+'e'))+')'
    if t==M+'t': return e.text or ''
    return ''.join(mt(c) for c in e if c.tag.startswith(M))
def pt(p):
    p=getattr(p,'_p',p)
    s=''
    for e in p.iter():
        if e.tag==W+'t':
            r=e.getparent(); v=r.find(W+'rPr/'+W+'vertAlign') if r is not None else None
            v=v.get(W+'val') if v is not None else ''
            s+= ('{↑'+e.text+'}' if v=='superscript' else '{↓'+e.text+'}' if v=='subscript' else (e.text or ''))
        elif e.tag==W+'br': s+=' '
        elif e.tag==M+'oMath': s+=mt(e)
        elif e.tag==W+'drawing': s+='[FIG]'
    return s
def lineas(f):
    b=docx.Document(f).element.body; o=[]
    for p in b.iter(W+'p'):
        t=' '.join(pt(p).replace('\xa0',' ').split())
        if t.strip(' _'): o.append(t)
    return o
# --- leer el sitio
import re,json
from bs4 import BeautifulSoup,NavigableString
def mk(e):
    if isinstance(e,NavigableString): return str(e)
    k=[c for c in e.children if not (isinstance(c,NavigableString) and not c.strip())] ; c=e.get('class') or []
    if 'renglon' in c: return ''
    J=lambda x:''.join(mk(y) for y in x.children)
    if e.name=='span' and 'fr' in c or e.name=='mfrac': return '{'+J(k[0])+'/'+J(k[1])+'}'
    if e.name=='msqrt': return '√{'+J(e)+'}'
    if e.name=='mroot': return '√['+J(k[1])+']{'+J(k[0])+'}'
    if e.name=='msup': return J(k[0]) +'{↑'+J(k[1])+'}'
    if e.name=='sup':
        t=J(e); return '{↑'+(t[1:-1] if t.startswith('{') else t)+'}'
    if e.name=='sub': return '{↓'+J(e)+'}'
    if e.name=='span' and 'per' in c: return '‾('+J(e)+')'
    if e.name=='br': return ' '
    return J(e)
def lim(t): return ' '.join(t.replace('\xa0',' ').split())
def clave(h):
    i=h.find('window.CLAVE='); return json.JSONDecoder().raw_decode(h[i+13:])[0]
def actos(carpeta):
    h=open(carpeta+'/actividades.html').read(); s=BeautifulSoup(h,'html.parser'); cl=clave(h); o=[]
    for a,c in zip(s.select('.act'),cl+['']*99):
        c=BeautifulSoup(c,'html.parser')
        f=lambda x,q:[lim(mk(z)) for z in x.select(q)]
        o.append(dict(cons=lim(mk(a.h4)),q=f(a,'ol > li'),a=f(c,'ol > li') or f(c,'p'),t=f(a,'td,th'),ta=f(c,'td,th'),img=[(i['src'],i.get('alt','')) for i in a.select('img')],n=len(cl)))
    return o
def norm(t):
    t=re.sub(r'√\[(.+?)\]',r'\1√',t).replace('∛','3√').replace('⁴√','4√').replace('⁵√','5√')
    return re.sub(r'[\u200b\s{}()\[\]↑↓‾\u0302"“”]','',t).rstrip('.').replace('−','-')
# --- notación
import re,docx,sys
from docx.oxml.ns import qn
PRE=re.compile(r'^(Actividad \d+\. |[a-z]\) |→ )')
def runs(p):
    o=[]
    for r in p.runs:
        t=r.text
        if not t: continue
        o.append([t,bool(r.bold),bool(r.font.superscript),r])
    return o
def comp(x): return re.sub(r'[\s\u200b]','',PRE.sub('',x))   # igual que norm, pero conserva los paréntesis
def variantes(k):
    """norm -> [(es_respuesta, texto)]: la consigna y su respuesta pueden diferir SOLO en los paréntesis (Detective de errores, "colocá paréntesis")"""
    D={}
    for a in actos(k):
        for resp,L in((False,[a['cons']]+a['q']+a['t']),(True,a['a']+a['ta'])):
            for x in L:
                x=PRE.sub('',x); v=D.setdefault(norm(x),[])
                if norm(x) and all(comp(y)!=comp(x) or z!=resp for z,y in v): v.append((resp,x))
    return D
def dicc(k): return {n:v for n,v in variantes(k).items() if any(re.search(r'[{√]',x) for _,x in v)}
def elegir(v,t,z):
    """v: variantes; t: texto del párrafo; en el cuadernillo y la evaluación nunca se toma la respuesta si existe la consigna"""
    preg=[x for q,x in v if not q]
    if z!='doc' and preg: return preg[0]
    esr=t.startswith('→'); par=lambda x:x.count('(')
    return min(v,key=lambda y:(abs(par(y[1])-par(t)),y[0]!=esr))[1]
def plano(p): return ''.join(r.text for r in p.runs)
def interno(t):
    """t: texto de una corrida en negrita (una fracción o una raíz)"""
    amb=False
    def pares(s):
        return s[1:-1] if s.startswith('(') and s.endswith(')') and _cie(s,0)==len(s)-1 else s
    def _cie(s,i):
        d=0
        for k in range(i,len(s)):
            d+= (s[k]=='(')-(s[k]==')')
            if d==0: return k
    def rad(s):   # raíces dentro de una fracción: radicando = número o letra
        return re.sub(r'√(\d+|[a-z])([²³]?)',r'√{\1\2}',s)
    d=0;b=-1
    for i,c in enumerate(t):
        d+=(c=='(')-(c==')')
        if c=='/' and d==0: b=i;break
    if t.startswith('√'):
        if b>=0: amb=True; return '√{{'+t[1:b]+'/'+t[b+1:]+'}}',amb
        return '√{'+rad(t[1:])+'}',amb
    if b>=0: return '{'+rad(pares(t[:b]))+'/'+rad(pares(t[b+1:]))+'}',amb
    return t,amb
def de_corridas(p,titulo):
    R=runs(p); s='';amb=False;i=0
    # unir corridas contiguas del mismo tipo
    U=[]
    for t,b,su,_ in R:
        if U and U[-1][1]==b and U[-1][2]==su: U[-1][0]+=t
        else: U.append([t,b,su])
    for j,(t,b,su) in enumerate(U):
        sig=U[j+1] if j+1<len(U) else None
        if su and sig and sig[1] and sig[0].startswith('√'): s+='\x01'+t+'\x02'; continue
        if su: s+='{↑'+t+'}'; continue
        if b and ('/' in t or '√' in t) and not titulo:
            x,a=interno(t); amb|=a
            m=re.search('\x01(.*)\x02$',s)
            if m: s=s[:m.start()]; x='√['+m[1]+']'+x[1:]
            s+=x; continue
        s+=t
    return s.replace('\x01','{↑').replace('\x02','}'),amb
def todos(d):
    yield from d.paragraphs
    for t in d.tables:
        for f in t.rows:
            for c in f.cells: yield from c.paragraphs
MAT=re.compile(r'[^ ]/[^ ]|√|∛')
def cruda(t): return re.sub(r'http\S+|\d\d/\d\d/\d{4}|m/s|km/h|\(a/b\)','',t)
import copy,re,sys,docx,json
from docx.shared import Cm,Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH as AL
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from notacion import parse
MANO={}   # excepciones: norm(texto del párrafo) -> notación correcta
def simple(t):  # raíces sin formato (1° CUP)
    I={'∛':'√[3]','⁴√':'√[4]','⁵√':'√[5]','√':'√'}
    def f(x):
        r=x[2]; r=r[1:-1] if r[0]=='(' else r
        return I[x[1]]+'{'+r+'}'
    return re.sub(r'(⁴√|⁵√|∛|√)(\([^()]*\)|\d{1,3}(?: \d{3})+|\d+)',f,t)
def mr(t,rpr):
    r=m('r'); p=OxmlElement('w:rPr'); f=OxmlElement('w:rFonts')
    for a in('ascii','hAnsi'): f.set(qn('w:'+a),'Cambria Math')
    p.append(f)
    if rpr is not None:
        x=rpr.find(qn('w:color'))
        if x is not None: p.append(copy.deepcopy(x))
    r.append(p); e=m('t'); e.text=t; e.set('{http://www.w3.org/XML/1998/namespace}space','preserve'); r.append(e); return r
def om(ns,rpr):
    o=[]
    for x in ns:
        if x[0]=='txt': o.append(mr(x[1],rpr))
        elif x[0]=='frac': o.append(m('f',m('num',*om(x[1],rpr)),m('den',*om(x[2],rpr))))
        elif x[0]=='rad':
            pr=m('radPr') if x[1] else m('radPr',m('degHide',val='1'))
            o.append(m('rad',pr,m('deg',*([mr(x[1],rpr)] if x[1] else [])),m('e',*om(x[2],rpr))))
        elif x[0]=='pot': o.append(m('sSup',m('e',mr(x[1],rpr)),m('sup',m('f',m('num',*om(x[2],rpr)),m('den',*om(x[3],rpr))))))
    return o
IGN=' \xa0()[]'
def nn(t): return norm(t)
def cadena(x):
    if isinstance(x,list): return ''.join(cadena(y) for y in x)
    if x[0]=='txt': return x[1]
    if x[0]=='frac': return cadena(x[1])+'/'+cadena(x[2])
    if x[0]=='rad': return (x[1] or '')+'√'+cadena(x[2])
    return x[1]+cadena(x[2])+'/'+cadena(x[3])
def convertir(p,D,simples,z='doc'):
    t=plano(p)
    if not MAT.search(cruda(t)): return 0
    pre=PRE.match(t); pre=pre[0] if pre else ''; c=norm(PRE.sub('',lim(t)))
    if c in D: x=pre+elegir(D[c],t,z)
    elif c in MANO: x=MANO[c]
    elif simples: x=simple(t)
    else: x,a=de_corridas(p,t.startswith('Actividad')); dudas.append(x) if a else None
    x=x.replace('√{{','√{ {').replace('√{ {','√{{')
    N=parse(x)
    if all(y[0]=='txt' for y in N) : 
        if '√' in t or '∛' in t: raise SystemExit('sin convertir: '+t)
        return 0
    R=[r for r in p.runs]; ch=[(q,r) for r in R for q in r.text]
    ancla=R[0]._r; padre=ancla.getparent(); pos=padre.index(ancla); nuevos=[];i=0;n=0
    fam=dict(zip('∛⁴⁵','345'))
    for y in N:
        if y[0]=='txt':
            u=y[1]; j=0;seg=None;bf=''
            def vol():
                nonlocal bf,seg
                if bf: nuevos.append(texto(seg,bf)); bf=''
            for q in u:
                e='↑' ; 
                while i<len(ch) and ch[i][0]!=q and not(q==' ' and ch[i][0]=='\xa0'):
                    if ch[i][0] in IGN: i+=1
                    else: break
                if i<len(ch) and (ch[i][0]==q or q==' ' and ch[i][0]=='\xa0'): r=ch[i][1]; i+=1
                elif q in IGN: r=seg or ch[min(i,len(ch)-1)][1]
                else: raise SystemExit(f'desfase {t!r} | {x!r} | {q!r} vs {ch[i:i+5] and "".join(z[0] for z in ch[i:i+9])}')
                if r is not seg: vol(); seg=r
                bf+=q
            vol()
        else:
            falta=''.join(fam.get(z,z) for z in re.sub(r'[\s()\[\]]','',cadena(y))); 
            while i<len(ch) and ch[i][0] in ' \xa0' : i+=1
            r=ch[i][1]
            for q in falta:
                while i<len(ch) and ch[i][0] in IGN+'(': i+=1
                a=ch[i][0]
                if a=='∛': 
                    if q=='3': continue
                    if q=='√': i+=1; continue
                a=fam.get(a,a)
                if a!=q: raise SystemExit(f'desfase eq {t!r} | {x!r} | {q!r} vs {a!r}')
                i+=1
            ab=''.join(z[0] for z in ch[max(0,i-60):i]);
            # paréntesis de cierre que agregó el pasaje a línea
            resto=N[N.index(y)+1:] if y in N else []
            sig=cadena(resto[0])[:1] if resto else ''
            while i<len(ch) and ch[i][0]==')' and sig!=')': i+=1
            for o in [m('oMath',*om([y],r._r.rPr))]: nuevos.append(o); n+=1
    if n and all(e.tag.endswith('oMath') for e in nuevos): nuevos=[texto(R[0],'\xa0')]+nuevos+[texto(R[0],'\xa0')]
    for r in R: padre.remove(r._r)
    for j,e in enumerate(nuevos): padre.insert(pos+j,e)
    ob=norm(re.sub(r'\u0302','',pt(p)))
    es=norm(x)
    if ob!=es: raise SystemExit(f'control: {ob} != {es}')
    return n
# --- terminación
import docx,copy,re,glob,os
from docx.shared import Pt
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
SP='{http://www.w3.org/XML/1998/namespace}space'
def corrida(t,sz=None,fuente=None,rpr=None):
    r=OxmlElement('w:r'); p=copy.deepcopy(rpr) if rpr is not None else OxmlElement('w:rPr')
    for x in p.findall(qn('w:vertAlign')): p.remove(x)
    if fuente:
        for x in p.findall(qn('w:rFonts')): p.remove(x)
        f=OxmlElement('w:rFonts'); [f.set(qn('w:'+a),fuente) for a in('ascii','hAnsi','cs','eastAsia')]; p.insert(0,f)
    if sz:
        for t0 in('w:sz','w:szCs'):
            for x in p.findall(qn(t0)): p.remove(x)
            x=OxmlElement(t0); x.set(qn('w:val'),str(int(sz*2))); p.append(x)
    r.append(p); e=OxmlElement('w:t'); e.text=t; e.set(SP,'preserve'); r.append(e); return r
def post(d,grande,chico):
    n=0
    for p in todos(d):
        for o in p._p.findall('{http://schemas.openxmlformats.org/officeDocument/2006/math}'+'oMath'):
            fr=o.find('.//'+'{http://schemas.openxmlformats.org/officeDocument/2006/math}'+'f') is not None
            o.addprevious(corrida('\u200b',grande if fr else chico)); n+=1
        for r in list(p._p.findall(qn('w:r'))):
            t=r.find(qn('w:t'))
            if t is not None and re.search('[ℝℚℤℕ]',t.text or '') and len(r.findall(qn('w:t')))==1:
                for z in re.split('([ℝℚℤℕ])',t.text):
                    if z:
                        q=copy.deepcopy(r) if z not in 'ℝℚℤℕ' else corrida(z,None,'Cambria Math',r.find(qn('w:rPr')))
                        if z not in 'ℝℚℤℕ': q.find(qn('w:t')).text=z; q.find(qn('w:t')).set(SP,'preserve')
                        r.addprevious(q)
                p._p.remove(r)
    # renglones de build_docx.js (tabulación con relleno de puntos): Google Docs los pierde, así que pasan a borde inferior punteado
    for p in todos(d):
        pr=p._p.pPr; tb=pr.find(qn('w:tabs')) if pr is not None else None
        if tb is None or p.text.strip() or not any(x.get(qn('w:leader'))=='dot' for x in tb): continue
        b=OxmlElement('w:pBdr')
        for lado in('w:bottom','w:between'):
            x=OxmlElement(lado); [x.set(qn('w:'+q),v) for q,v in(('val','dotted'),('sz','6'),('space','0'),('color','94A3B8'))]; b.append(x)
        tb.addprevious(b); pr.remove(tb)
        for r in p.runs: p._p.remove(r._r)
    for s in d.sections:
        if any(p.text.strip() for p in s.header.paragraphs) or s.header.tables: continue   # con encabezado, los márgenes quedan como están
        s.top_margin=Pt(36); s.bottom_margin=Pt(45); s.footer_distance=Pt(24)
    return n

def convertir_doc(carpeta,ent,sal,z='doc'):
    from PIL import Image
    d=docx.Document(ent); D=dicc(carpeta); figs={norm(a):s for x in actos(carpeta) for s,a in x['img']}
    simples=not any('√' in r.text and r.bold for p in todos(d) for r in p.runs); n=f=0
    for p in list(todos(d)):
        t=plano(p)
        if 'Para imprimir, usá el Word' in t: p._p.getparent().remove(p._p); continue
        if 'la figura está' in t:
            a=norm(re.sub(r'^🖼️?\s*|\s*\(la figura está.*$','',t)); s=[v for q,v in figs.items() if q and a.endswith(q)]
            if not s: print('FIGURA SIN UBICAR:',t); continue
            for r in list(p.runs): p._p.remove(r._r)
            ruta=carpeta+'/'+s[0]; w,h=Image.open(ruta).size
            p.add_run().add_picture(ruta,width=Cm(min(11,7.5*w/h))); p.alignment=AL.CENTER; f+=1; continue
        n+=convertir(p,D,simples,z)
    if z=='cua':
        for p in d.paragraphs:
            if re.match(r'(Actividad \d|[a-z]\) )',pt(p)): p.paragraph_format.keep_with_next=True; p.paragraph_format.keep_together=True
    post(d,*((14,11.5) if z=='doc' else (15,12))); d.save(sal)
    print('ecuaciones',n,'· figuras',f); [print('DUDA:',x) for x in dudas]
def comparar(carpeta,docente,cuad):
    def L(f):
        o=set()
        for l in lineas(f):
            l=re.sub(r'^Respuestas: ','',l)
            for x in [l]+re.split(r'; (?=[A-C]\) )',l):
                x=re.sub(r'^([a-zA-Z]\)|→) ?','',x); o.add(norm(x)); o.add('='+comp(x))
        return o
    d,c=L(docente),L(cuad); n=0; mal=[]; V=variantes(carpeta)
    exacto=lambda x:len({comp(y) for _,y in V.get(norm(PRE.sub('',x)),[])})>1   # hay otra versión con otros paréntesis: tiene que coincidir también en eso
    for i,a in enumerate(actos(carpeta),1):
        for t in('cons','q','t','a','ta'):
            for x in ([a[t]] if t=='cons' else a[t]):
                if not norm(x): continue
                n+=1
                if exacto(x):
                    if '='+comp(x) not in d: mal.append(('docente, PARÉNTESIS','actividad',i,t,x))
                    if t in('cons','q','t') and '='+comp(x) not in c: mal.append(('cuadernillo, PARÉNTESIS (¿quedó la respuesta?)','actividad',i,t,x))
                if norm(x) not in d: mal.append(('docente','actividad',i,t,x))
                if t in('cons','q','t') and norm(x) not in c: mal.append(('cuadernillo','actividad',i,t,x))
    print('textos comparados',n,'· diferencias',len(mal)); [print('  ',x) for x in mal]
if __name__=='__main__':
    a=sys.argv[1:]
    if a[0]=='convertir': convertir_doc(*a[1:])
    elif a[0]=='terminar':
        d=docx.Document(a[1]); n=post(d,*((14,11.5) if (a[3:] or ['doc'])[0]=='doc' else (15,12))); d.save(a[2]); print('ecuaciones ajustadas',n)
    elif a[0]=='comparar': comparar(*a[1:])
