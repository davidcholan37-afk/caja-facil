# reglas cuyo :has() está puesto en html, body, #view, main o #app (cualquier cambio en la pantalla las vuelve a revisar): número de línea en src/style.css
import sys,re; sys.path.insert(0,'/home/claude/work/vel'); import rapido as R
src=open('/home/claude/caja-facil/src/style.css',encoding='utf-8').read(); lim=re.sub(r'/\*.*?\*/',lambda m:re.sub(r'[^\n]',' ',m.group(0)),src,flags=re.S)
i=0;ini=0;p=0;q=None;pila=[]
def linea(k): return lim.count('\n',0,k)+1
while i<len(lim):
    c=lim[i]
    if q:
        if c=='\\': i+=2; continue
        if c==q: q=None
    elif c in '"\'': q=c
    elif c=='(': p+=1
    elif c==')': p-=1
    elif p==0 and c==';': ini=i+1
    elif p==0 and c=='{':
        s=lim[ini:i].strip(); k0=ini+len(lim[ini:i])-len(lim[ini:i].lstrip())
        if not s.startswith('@') and not any('keyframes' in x for x in pila) and ':has(' in s:
            for x,_ in R.partir(s,','):
                x=re.sub(r'\s+',' ',x.strip()); izq,ult=R.ultimo(x)
                for comp in R.compuestos(x):
                    if ':has(' in comp and re.match(r'(html|body|main|:root|#view|#app)\b',comp): print(linea(k0),' '.join(pila)[:50],'|',re.sub(r'(#\w+)\1+',r'\1~',x)[:230],'{',lim[i+1:lim.index('}',i)].strip()[:150],'}'); break
        pila.append(s); ini=i+1
    elif p==0 and c=='}': pila.pop(); ini=i+1
    i+=1
