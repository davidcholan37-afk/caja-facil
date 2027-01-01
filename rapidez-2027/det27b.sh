# det27.sh <W> <H> <DARK 0|1> <pantalla> : corre pub dos veces y la nueva, y dice qué propiedades cambian
cd /home/claude/work/vel; export NODE_PATH=$(npm root -g); D=""; [ $3 = 1 ] && D=1
for r in pub pubb n7; do R=/home/claude/work/nuevo/pub/; [ $r = n7 ] && R=/home/claude/work/nuevo/n7/; W=$1 H=$2 DARK=$D DET=1 ONLY="$4" VIEW=${5:-vit} ROOT=$R OUT=/home/claude/work/vel/cs27/x/$r timeout 100 node csv_det.js > /dev/null 2>&1; done
python3 - "$4" <<'P'
import json,sys
for n in sys.argv[1].split(','):
    L={r:[e for e in json.load(open(f'/home/claude/work/vel/cs27/x/{r}/{n}.json')) if e[5]] for r in ('pub','pubb','n7')}
    print('==',n,[len(L[r]) for r in L])
    for c in ('pubb','n7'):
        z={}
        for p,q in zip(L['pub'],L[c]):
            if p[0]!=q[0]: continue
            for i in range(1,5):
                for k in set(p[i])|set(q[i]):
                    if p[i].get(k)!=q[i].get(k): z.setdefault((p[0][:50],i),[]).append((k,p[i].get(k),q[i].get(k)))
        print('  pub contra',c,':',{k:[x for x in v][:4] for k,v in list(z.items())[:8]})
P
