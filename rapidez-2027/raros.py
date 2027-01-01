import json,glob,os,sys
for a in sorted(glob.glob('/home/claude/work/vel/cs27/A-*')):
    b=a.replace('/A-','/B-'); n=0; R=[]
    for f in sorted(glob.glob(a+'/*.json')):
        g=b+'/'+os.path.basename(f)
        if not os.path.exists(g): continue
        x=[e for e in json.load(open(f)) if e[5]]; y=[e for e in json.load(open(g)) if e[5]]
        if len(x)!=len(y): R.append((os.path.basename(f),'CANTIDAD',len(x),len(y)))
        for p,q in zip(x,y):
            if p[1:]==q[1:]: continue
            if p[0]=='DIV#app.' or ('noscroll' in p[0] and p[0].startswith('BODY')) or p[0] in ('I#.cll','IMG#.clp'): n+=1; continue
            R.append((os.path.basename(f)[:24],p[0][:60],[i for i in range(1,5) if p[i]!=q[i]]))
    print(os.path.basename(a),'esperados',n,'raros',len(R)); [print('   ',r) for r in R[:40]]
