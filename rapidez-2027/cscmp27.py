import json,glob,os,sys
from collections import Counter
a,b=sys.argv[1:3]; tot=dif=ocu=n=0; C=Counter()
for f in sorted(glob.glob(a+'/*.json')):
    g=b+'/'+os.path.basename(f)
    if not os.path.exists(g): print('falta',g); continue
    x,y=json.load(open(f)),json.load(open(g)); n+=1; x=[e for e in x if e[5]]; y=[e for e in y if e[5]]  # solo lo que se ve: lo escondido que ya no se arma no cuenta
    if len(x)!=len(y): print('cantidad distinta',os.path.basename(f),len(x),len(y))
    for p,q in zip(x,y):
        tot+=1
        if p[1:]!=q[1:]:
            if not p[5] and not q[5]: ocu+=1; continue
            dif+=1; C[(os.path.basename(f)[:22],q[0][:70])]+=1
print(a,'pantallas',n,'elementos',tot,'VISIBLES DISTINTOS',dif,'(ocultos distintos',ocu,')'); print(C.most_common(14))
