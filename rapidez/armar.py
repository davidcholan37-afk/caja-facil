# arma style.css con el paso «rápido» a partir de un style.css ya generado (para medir antes de tocar tools/)
import sys,re; sys.path.insert(0,'/home/claude/work/vel'); import rapido as R
src=open(sys.argv[1],encoding='utf-8').read(); out=[];i=0;n=len(src); lar=0
# recorrer: prelude hasta { ; } fuera de comillas y paréntesis
buf='';p=0;q=None;pila=[]
while i<n:
    c=src[i]
    if src.startswith('/*',i) and not q: j=src.index('*/',i)+2; buf+=src[i:j]; i=j; continue
    if q:
        buf+=c
        if c=='\\': buf+=src[i+1]; i+=2; continue
        if c==q: q=None
    elif c in '"\'': q=c; buf+=c
    elif c=='(' : p+=1; buf+=c
    elif c==')' : p-=1; buf+=c
    elif p==0 and c=='{':
        pre=buf; esp=re.match(r'(\s*(/\*.*?\*/\s*)*)',pre,re.S).group(0); sel=pre[len(esp):]
        en_kf=any(x.startswith('@keyframes') or x.startswith('@-webkit-keyframes') or x.startswith('@font-face') for x in pila)
        if sel.strip().startswith('@') or en_kf: out.append(pre+'{')
        else: out.append(esp+R.rapido(sel.strip())+'{'); lar+=1
        pila.append(sel.strip()); buf=''
    elif p==0 and c=='}': out.append(buf+'}'); buf=''; pila.pop()
    else: buf+=c
    i+=1
out.append(buf); res=''.join(out); open(sys.argv[2],'w',encoding='utf-8').write(res); print('reglas',lar,R.cuenta,len(src)//1024,'KB ->',len(res)//1024,'KB')
