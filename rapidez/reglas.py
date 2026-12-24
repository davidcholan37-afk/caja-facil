# recorre src/style.css: da (línea, @media, selector) de cada regla
import sys,re; sys.path.insert(0,'/home/claude/work/vel'); import rapido as R
def reglas(ruta):
    src=open(ruta,encoding='utf-8').read(); lim=re.sub(r'/\*.*?\*/',lambda m:re.sub(r'[^\n]',' ',m.group(0)),src,flags=re.S)
    i=0;ini=0;p=0;q=None;pila=[];n=len(lim);ln=1;out=[];l0=1
    while i<n:
        c=lim[i]
        if c=='\n': ln+=1
        if q:
            if c=='\\': i+=2; continue
            if c==q: q=None
        elif c in '"\'': q=c
        elif c=='(': p+=1
        elif c==')': p-=1
        elif p==0 and c==';': ini=i+1
        elif p==0 and c=='{':
            s=lim[ini:i]; k=len(s)-len(s.lstrip()); s2=s.strip()
            if not s2.startswith('@') and not any('keyframes' in x for x in pila): out.append((ln-s2.count('\n'),tuple(pila),s2,ini+k,i))
            pila.append(s2); ini=i+1
        elif p==0 and c=='}': pila.pop(); ini=i+1
        i+=1
    return src,out
