import json,sys
a,b,o=sys.argv[1:4]
for n in o.split(','):
    x,y=json.load(open(f'{a}/{n}.json')),json.load(open(f'{b}/{n}.json')); print('==',n,len(x),len(y)); k=0
    for i,(p,q) in enumerate(zip(x,y)):
        for j,ps in enumerate(['','::before','::after','::placeholder']):
            if p[j+1]!=q[j+1]:
                d={z:(p[j+1].get(z),q[j+1].get(z)) for z in set(p[j+1])|set(q[j+1]) if p[j+1].get(z)!=q[j+1].get(z)}
                k+=1
                if k<=14: print('  ',i,p[0][:60],ps,'|',{z:d[z] for z in sorted(d)[:7]},'…' if len(d)>7 else '')
    print('   total',k)
