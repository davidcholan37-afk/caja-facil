# pares (selector viejo, selector nuevo) entre dos src/style.css: mismas reglas en el mismo orden
import re,json,sys
def quita(s): return re.sub(r'/\*.*?\*/','',s,flags=re.S)
def reglas(css):
    css=quita(css); out=[]; i=0; n=len(css); pila=[]
    ini=0
    while i<n:
        c=css[i]
        if c in '"\'':
            j=i+1
            while css[j]!=c: j+=2 if css[j]=='\\' else 1
            i=j+1; continue
        if c=='(':  # url(data:...) y demás: saltar hasta cerrar
            d=1; j=i+1
            while d:
                if css[j] in '"\'':
                    q=css[j]; j+=1
                    while css[j]!=q: j+=2 if css[j]=='\\' else 1
                elif css[j]=='(': d+=1
                elif css[j]==')': d-=1
                j+=1
            i=j; continue
        if c=='{':
            pre=css[ini:i].strip(); 
            if pre.startswith('@') and not pre.startswith(('@font-face','@property','@page')): pila.append(pre); i+=1; ini=i; continue
            j=css.index('}',i); # cuerpo simple (sin anidar)
            # saltar comillas dentro del cuerpo
            k=i+1
            while css[k]!='}':
                if css[k] in '"\'':
                    q=css[k]; k+=1
                    while css[k]!=q: k+=2 if css[k]=='\\' else 1
                k+=1
            out.append(('|'.join(pila),re.sub(r'\s+',' ',pre),re.sub(r'\s+',' ',css[i+1:k].strip()))); i=k+1; ini=i; continue
        if c=='}':
            if pila: pila.pop()
            i+=1; ini=i; continue
        if c==';' and css[ini:i].strip().startswith('@'): ini=i+1
        i+=1
    return out
a=reglas(open(sys.argv[1],encoding='utf-8').read()); b=reglas(open(sys.argv[2],encoding='utf-8').read())
print(len(a),len(b))
P=[]; i=j=0; sobra=[]
while i<len(a):
    x=a[i]; y=b[j] if j<len(b) else None
    if y and x[0]==y[0] and x[2]==y[2]:
        if x[1]!=y[1]: P.append((x[0],x[1],y[1]))
        i+=1; j+=1; continue
    sobra.append(x); i+=1
print('distintas',len(P),'quitadas',len(sobra),[s[1][:160] for s in sobra],'faltan',len(b)-j)
json.dump(P,open('pares.json','w'))
