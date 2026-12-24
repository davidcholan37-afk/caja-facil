from reglas import *; from collections import defaultdict
src,L=reglas('/home/claude/caja-facil/src/style.css'); C=defaultdict(list)
for ln,ctx,s,a,b in L:
    if ':has(' not in s: continue
    for x,_ in R.partir(s,','):
        for comp in R.compuestos(re.sub(r'\s+',' ',x.strip())):
            if ':has(' in comp: C[re.sub(r'(#\w+)\1+',r'\1~',comp)].append(ln)
for t,l in sorted(C.items(),key=lambda x:-len(x[1])): print(len(l),t[:200],sorted(set(l))[:7])
