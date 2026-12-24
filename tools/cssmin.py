# Lo usa build.sh para armar style.css desde src/style.css (src se queda igual, con sus comentarios).
# Quita comentarios y declaraciones que nunca pueden ganar: mismo selector (texto normalizado) repetido MÁS ABAJO con la misma
# propiedad e igual o mayor !important, en el mismo contexto (@media…) o arriba del todo. Nunca dentro del mismo bloque.
import re,sys,os
sys.dont_write_bytecode=True; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import cssrapido
src=open(sys.argv[1]).read()
# tokenizar: comentarios fuera
def strip_comments(s):
    out=[];i=0;n=len(s);q=None
    while i<n:
        c=s[i]
        if q:
            out.append(c)
            if c=='\\': out.append(s[i+1]); i+=2; continue
            if c==q: q=None
            i+=1; continue
        if c in '"\'': q=c; out.append(c); i+=1; continue
        if s.startswith('/*',i):
            j=s.find('*/',i+2); i=j+2 if j>=0 else n; continue
        out.append(c); i+=1
    return ''.join(out)
s=strip_comments(src)
# parse en árbol
def parse(s,i,depth):
    items=[]  # ('rule',sel,body) | ('at',prelude,children or raw)
    n=len(s)
    while i<n:
        # saltar espacios
        while i<n and s[i] in ' \t\r\n': i+=1
        if i>=n: break
        if s[i]=='}': return items,i+1
        # leer prelude hasta { o ; (respetando paréntesis y comillas)
        j=i;par=0;q=None
        while j<n:
            c=s[j]
            if q:
                if c=='\\': j+=2; continue
                if c==q: q=None
            elif c in '"\'': q=c
            elif c=='(': par+=1
            elif c==')': par-=1
            elif par==0 and c in '{;': break
            j+=1
        pre=s[i:j].strip()
        if j>=n: break
        if s[j]==';':
            items.append(['stmt',pre,None]); i=j+1; continue
        # bloque
        if pre.startswith('@') and re.match(r'@(media|supports|container|layer|document)\b',pre):
            ch,k=parse(s,j+1,depth+1); items.append(['at',pre,ch]); i=k
        else:
            # cuerpo crudo hasta } que cierra (nivel 1)
            k=j+1;lvl=1;q=None
            while k<n and lvl:
                c=s[k]
                if q:
                    if c=='\\': k+=2; continue
                    if c==q: q=None
                elif c in '"\'': q=c
                elif c=='{': lvl+=1
                elif c=='}': lvl-=1
                k+=1
            body=s[j+1:k-1]
            if pre.startswith('@'): items.append(['raw',pre,body])
            else: items.append(['rule',pre,body])
            i=k
    return items,i
tree,_=parse(s,0,0)
def split_decls(body):
    out=[];cur='';par=0;q=None;i=0
    while i<len(body):
        c=body[i]
        if q:
            cur+=c
            if c=='\\' and i+1<len(body): cur+=body[i+1]; i+=2; continue
            if c==q: q=None
        elif c in '"\'': q=c; cur+=c
        elif c=='(': par+=1; cur+=c
        elif c==')': par-=1; cur+=c
        elif c==';' and par==0: out.append(cur); cur=''
        else: cur+=c
        i+=1
    if cur.strip(): out.append(cur)
    res=[]
    for d in out:
        d=d.strip()
        if not d: continue
        if ':' not in d: res.append([None,d,False,True]); continue
        p,v=d.split(':',1); p=p.strip().lower(); v=v.strip()
        imp=bool(re.search(r'!\s*important\s*$',v,re.I))
        res.append([p,v,imp,True])
    return res
# si lo de abajo usa algo moderno (dvh, cqi, color-mix…), lo de arriba se queda como respaldo para navegadores viejos
NUEVO=re.compile(r'(\d(dvh|svh|lvh|dvw|cqi|cqw|cqh|cqmin|cqmax)\b)|color-mix|light-dark|oklch|oklab',re.I)
norm=lambda x:re.sub(r'\s+',' ',x.strip())
# aplanar reglas con su contexto
rules=[]
def walk(items,ctx):
    for it in items:
        if it[0]=='rule':
            d=split_decls(it[2]); it2=[it[0],it[1],d,ctx]; rules.append(it2); it[2:]=[it2]
        elif it[0]=='at': walk(it[2],ctx+(norm(it[1]),))
walk(tree,())
# índice: (selector) -> lista de (orden, ctx, decls)
from collections import defaultdict
by=defaultdict(list)
for k,r in enumerate(rules): by[norm(r[1])].append((k,r))
removed=0
for sel,lst in by.items():
    if len(lst)<2: continue
    for a in range(len(lst)):
        ka,ra=lst[a]
        for d in ra[2]:
            if d[0] is None or not d[3] or d[0].startswith('--') : continue
            for b in range(a+1,len(lst)):
                kb,rb=lst[b]
                if not (rb[3]==ra[3] or rb[3]==()): continue
                if any(e[0]==d[0] and e[3] and (e[2] or not d[2]) and not NUEVO.search(e[1]) for e in rb[2]):
                    d[3]=False; removed+=1; break
# también variables --x (mismo criterio)
for sel,lst in by.items():
    if len(lst)<2: continue
    for a in range(len(lst)):
        ka,ra=lst[a]
        for d in ra[2]:
            if d[0] is None or not d[3] or not d[0].startswith('--'): continue
            for b in range(a+1,len(lst)):
                kb,rb=lst[b]
                if not (rb[3]==ra[3] or rb[3]==()): continue
                if any(e[0]==d[0] and e[3] and (e[2] or not d[2]) and not NUEVO.search(e[1]) for e in rb[2]):
                    d[3]=False; removed+=1; break
# volver a escribir
def emit(items,ind=''):
    out=[]
    for it in items:
        if it[0]=='stmt': out.append(it[1]+';')
        elif it[0]=='raw': out.append(it[1]+'{'+it[2].strip()+'}')
        elif it[0]=='rule':
            r=it[2]; ds=[ (d[1] if d[0] is None else d[0]+':'+d[1]) for d in r[2] if d[3]]
            if ds: out.append(cssrapido.rapido(norm(r[1]))+'{'+';'.join(ds)+'}')
        elif it[0]=='at':
            inner=emit(it[2])
            if inner.strip(): out.append(norm(it[1])+'{'+inner+'}')
    return '\n'.join(out)
res=emit(tree)
open(sys.argv[2],'w').write(res)
print('style.css:',len(src)//1024,'KB ->',len(res)//1024,'KB; reglas',len(rules),'declaraciones quitadas',removed,'tamaño',len(src),'->',len(res),'· selectores abiertos',cssrapido.cuenta)
