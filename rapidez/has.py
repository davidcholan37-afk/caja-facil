import sys,re; sys.path.insert(0,'.'); import rapido as R
css=open(sys.argv[1],encoding='utf-8').read(); css=re.sub(r'/\*.*?\*/','',css,flags=re.S)
# recorrer reglas con su @media
sels=[];pila=[];buf='';p=0;q=None;i=0
while i<len(css):
    c=css[i]
    if q:
        buf+=c
        if c=='\\': buf+=css[i+1]; i+=2; continue
        if c==q: q=None
    elif c in '"\'': q=c; buf+=c
    elif c=='(': p+=1; buf+=c
    elif c==')': p-=1; buf+=c
    elif p==0 and c==';' : buf='' if not pila or pila[-1].startswith('@media') or pila[-1].startswith('@container') or pila[-1].startswith('@supports') else buf+c
    elif p==0 and c=='{':
        s=buf.strip(); buf=''
        if not s.startswith('@') and not any('keyframes' in x for x in pila): sels.append((tuple(pila),s))
        pila.append(s)
    elif p==0 and c=='}': pila.pop(); buf=''
    else: buf+=c
    i+=1
def tiene(comp): # el pedazo trae id, clase, atributo o tipo (algo por lo que buscar)
    for s in R.simples(comp):
        n=R.nombre(s)
        if n in('is','where'):
            if all(tiene(R.ultimo(a)[1]) for a in R.args(s)): return True
        elif s[0] in '#.[' : return True
        elif s[0] not in ':*': return True
    return False
tot=0;out={}
for ctx,l in sels:
    for s,_ in R.partir(l,','):
        s=s.strip(); izq,ult=R.ultimo(s)
        if ':has(' not in izq: continue
        tot+=1
        if not tiene(ult): out.setdefault((ctx,s),0); out[(ctx,s)]+=1
print('selectores con :has() antes del último pedazo:',tot,'· sin nada por qué buscar al final:',len(out))
for (ctx,s),n in out.items(): print(' ',' '.join(ctx)[:60],'|',s)
print('\n=== quién lleva :has() (no al final) y cuántas reglas'); from collections import Counter
C=Counter(); T=Counter(); S=Counter()
for ctx,l in sels:
    for s,_ in R.partir(l,','):
        s=s.strip(); izq,ult=R.ultimo(s)
        for comp in R.compuestos(izq.strip().rstrip('>+~ ')) if izq.strip() else []:
            if ':has(' in comp: C[(' '.join(ctx)[:44],re.sub(r'(#\w+)\1+',r'\1',comp))]+=1
        if ':has(' in ult: S[(' '.join(ctx)[:44],re.sub(r'(#\w+)\1+',r'\1',s)[-150:])]+=1
        if ':has(' in izq:
            f=[x for x in R.simples(ult)]; T['id/clase/atributo' if any(x[0] in '#.[' for x in f) else 'solo tipo: '+f[0]]+=1
for (c,k),n in C.most_common(): print(f'{n:5d} {c:46s} {k[:200]}')
print('\n=== último pedazo de esas reglas'); print(T.most_common(40))
print('\n=== :has() al final (solo se recalcula ese elemento)'); 
for (c,k),n in S.most_common(60): print(f'{n:5d} {c:46s} {k}')
