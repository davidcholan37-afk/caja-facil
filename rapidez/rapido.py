# Selectores más rápidos, sin cambiar qué pintan: si el ÚLTIMO pedazo de un selector es un grupo «:is(.a, .b)», Chrome no sabe
# en qué cajón ponerlo y lo prueba con TODOS los elementos de la pantalla. Escrito aparte («… .a, … .b») solo se prueba con los
# que tienen esa clase. Misma fuerza (especificidad): si un miembro del grupo es más débil, se le suma con :not(._), que siempre se cumple.
import re
def partir(s, seps):
    # corta por separadores que están fuera de paréntesis, corchetes y comillas; devuelve [(texto, separador que sigue)]
    out=[];cur='';p=0;q=None;i=0
    while i<len(s):
        c=s[i]
        if q:
            cur+=c
            if c=='\\': cur+=s[i+1]; i+=2; continue
            if c==q: q=None
        elif c=='\\': cur+=c+s[i+1]; i+=2; continue
        elif c in '"\'': q=c; cur+=c
        elif c in '([': p+=1; cur+=c
        elif c in ')]': p-=1; cur+=c
        elif p==0 and c in seps: out.append((cur,c)); cur=''
        else: cur+=c
        i+=1
    out.append((cur,'')); return out
def ultimo(sel):
    # (izquierda con su combinador, último pedazo)
    p=0;q=None;corte=0;i=0
    while i<len(sel):
        c=sel[i]
        if q:
            if c=='\\': i+=2; continue
            if c==q: q=None
        elif c=='\\': i+=2; continue
        elif c in '"\'': q=c
        elif c in '([': p+=1
        elif c in ')]': p-=1
        elif p==0 and c in ' >+~': corte=i+1
        i+=1
    return sel[:corte],sel[corte:]
def simples(comp):
    # pedazos simples de un compuesto: tipo, #id, .clase, [attr], :pseudo(…), ::pseudo
    out=[];i=0;n=len(comp)
    while i<n:
        j=i;c=comp[i]
        if c=='[': 
            q=None;j+=1
            while comp[j]!=']' or q:
                if q and comp[j]==q: q=None
                elif not q and comp[j] in '"\'': q=comp[j]
                j+=1
            j+=1
        elif c in '#.:':
            j+=1
            if c==':' and j<n and comp[j]==':': j+=1
            while j<n and (comp[j].isalnum() or comp[j] in '-_\\' or ord(comp[j])>127): j+=2 if comp[j]=='\\' else 1
            if c==':' and j<n and comp[j]=='(':
                p=0;q=None
                while True:
                    d=comp[j]
                    if q:
                        if d==q: q=None
                    elif d in '"\'': q=d
                    elif d=='(': p+=1
                    elif d==')':
                        p-=1
                        if p==0: j+=1; break
                    j+=1
        else:
            while j<n and (comp[j].isalnum() or comp[j] in '-_*|' or ord(comp[j])>127): j+=1
            if j==i: raise ValueError('no entiendo «'+comp+'»')
        out.append(comp[i:j]); i=j
    return out
def nombre(s):
    m=re.match(r':([\w-]+)\(',s); return m.group(1).lower() if m and not s.startswith('::') else ''
def args(s): return [a.strip() for a,_ in partir(s[s.index('(')+1:-1],',') if a.strip()]
def compuestos(sel):
    out=[];resto=sel
    while resto.strip():
        izq,ult=ultimo(resto.strip()); out.append(ult); resto=re.sub(r'[\s>+~]+$','',izq)
    return out
def fuerza(sel):
    a=b=c=0
    for comp in compuestos(sel):
        for s in simples(comp):
            n=nombre(s)
            if n in('is','not','has','-webkit-any','matches'):
                x=max(fuerza(k) for k in args(s)); a+=x[0]; b+=x[1]; c+=x[2]
            elif n=='where': pass
            elif s.startswith('::') or s.lower() in(':before',':after',':first-line',':first-letter'): c+=1
            elif s.startswith('#'): a+=1
            elif s[0] in '.[:': b+=1
            elif s!='*': c+=1
    return (a,b,c)
SEUDO=re.compile(r'::|:(before|after|first-line|first-letter)\b',re.I)
cuenta={'reglas':0,'grupos':0,'quedan':0}
def abrir(sel):
    izq,comp=ultimo(sel); S=simples(comp)
    k=next((i for i,s in enumerate(S) if nombre(s)=='is'),None)
    if k is None: return [sel]
    otros=[s for i,s in enumerate(S) if i!=k]
    if any(s[0] in '#.' for s in otros): return [sel]        # ya tiene su cajón (id o clase)
    A=args(S[k])
    if len(A)<2 or any(SEUDO.search(a) for a in A): return [sel]
    F=[fuerza(a) for a in A]; m=max(F); out=[]
    if any(any(m[i]<f[i] for i in range(3)) for f in F): cuenta['quedan']+=1; return [sel]
    tipo=next((s for s in otros if s[0] not in '#.:['),''); resto=[s for s in otros if s is not tipo] if tipo else otros
    pe=[s for s in resto if SEUDO.match(s)]; resto=[s for s in resto if not SEUDO.match(s)]
    for a,f in zip(A,F):
        suma=':not(#_)'*(m[0]-f[0])+':not(._)'*(m[1]-f[1])+':not(_)'*(m[2]-f[2])
        i2,c2=ultimo(a)
        if i2.strip(): nuevo=tipo+':is('+a+')'+''.join(resto)+suma+''.join(pe)   # miembro con espacios: se queda en su :is() de uno solo
        else:
            T=simples(c2); t2=next((s for s in T if s[0] not in '#.:['),''); T=[s for s in T if s is not t2] if t2 else T
            if tipo and t2 and t2!='*' and tipo!='*' and tipo!=t2: continue           # «button:is(label)» nunca pasa
            if tipo and t2 and t2!='*' and tipo!='*': suma+=':not(_)'                 # el tipo se escribe una sola vez: se repone su fuerza
            nuevo=(t2 if t2 and t2!='*' else tipo or t2)+''.join(T)+''.join(resto)+suma+''.join(pe)
        assert fuerza(izq+nuevo)==fuerza(sel),(sel,izq+nuevo)
        out+=abrir(izq+nuevo)
    cuenta['grupos']+=1; return out
def rapido(lista):
    out=[]
    for s,_ in partir(lista,','): out+=abrir(re.sub(r'\s+',' ',s.strip()))
    if len(out)>1: cuenta['reglas']+=1
    return ','.join(out)
if __name__=='__main__':
    for x in ['html body .a :is(.b, .c)','html :is(.a.b, .c):hover::before','x :is(button, label)','x span:is(.a, b.c, span.d)','x > :is(.a .b, .c)','.k :is(#p, .q)','.k :is(#p.a, .q.r)','a :is([data-a="x,y"], .z) , b','.t :is(.x, .y):not(:is(.p, .q)) > i:is(.m, .n)','.w :is(.a, .b) .c','.w :is(.x:not(.y), .z > i)::after',':is(.a, .b)']: print(x,' => ',rapido(x),fuerza(x.split(' , ')[0]))
