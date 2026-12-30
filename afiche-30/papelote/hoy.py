# misma marquesina, frase nueva (David, 30 dic: «no pongas ya empezó, pon gran sorteo o cosas así, y mejóralo más»): «¡HOY / GRAN / SORTEO!»
# Uso: python3 hoy.py escala muestras salida.png   (deja en focos.json dónde van los focos de SORTEO)
from fiesta import *
import json
from skimage.morphology import skeletonize
PAR.update({('O','Y'):-.7,('H','O'):0,('G','R'):0,('A','N'):-.2,('S','O'):-.1,('O','!'):-.4})
OR2=(('caraoro',(1.0,.375,.0022)),('cantooro',(.78,.22,.002)))
def trazos(ch,W,sv,sh,H=100):
    """las letras rectas llevan sus focos por reglas: puntas y esquinas parejas"""
    a,b=sv/2,sh/2;p=b*1.12
    return dict(T=[[(p,b),(W-p,b)],[(W/2,b),(W/2,H-a)]],E=[[(a,b),(a,H-b)],[(a,b),(W-p,b)],[(a,H*.5),(W*.94-p,H*.5)],[(a,H-b),(W-p,H-b)]],R=[[(a,b),(a,H-a)]]).get(ch,[])
def eje(m,S,corta):
    """línea del centro de la letra, sin las ramitas de las esquinas; devuelve tramos de puntos (en unidades)"""
    k=skeletonize(cv2.GaussianBlur(m,(0,0),3)>127).astype(np.uint8);K=np.ones((3,3),np.float32);K[1,1]=0
    for _ in range(int(corta*S)):
        v=cv2.filter2D(k.astype(np.float32),-1,K)*k;f=(k>0)&(v<=1)
        if not f.any(): break
        k[f]=0
    k=skeletonize(k>0).astype(np.uint8);v=(cv2.filter2D(k.astype(np.float32),-1,K)*k).astype(int);P={(y,x) for y,x in zip(*np.nonzero(k))};nod={p for p in P if v[p]!=2};viz=lambda p:[(p[0]+a,p[1]+b) for a,b in ((0,1),(1,0),(0,-1),(-1,0),(1,1),(1,-1),(-1,1),(-1,-1)) if (p[0]+a,p[1]+b) in P];usa=set();T=[]
    for n in sorted(nod):
        for q in viz(n):
            if (n,q) in usa: continue
            c=[n,q];usa.add((n,q))
            while c[-1] not in nod:
                s=[r for r in viz(c[-1]) if r not in c[-3:]]
                if not s: break
                c.append(s[0])
            usa.add((c[-1],c[-2]));T.append(c)
    vis=set().union(*[set(c) for c in T]) if T else set();res=P-vis
    while res:                                                               # la O: una vuelta cerrada, sin puntas
        c=[res.pop()]
        while True:
            s=[r for r in viz(c[-1]) if r in res]
            if not s: break
            c.append(s[0]);res.discard(s[0])
        if len(c)>40: T.append(c+[c[0]])
    return [np.array(c,float)[:,::-1]/S for c in T]
def reparte(T,paso,O=()):
    R=[];O=list(O)
    for c in T:
        L=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))]
        if L[-1]<paso*.55: continue
        cer=np.hypot(*(c[0]-c[-1]))<1;n=max(1,int(round(L[-1]/paso)));t=np.linspace(0,L[-1],n+1);t=t[:-1] if cer else t;R+=[(np.interp(a,L,c[:,0]),np.interp(a,L,c[:,1])) for a in t]
    for p in R:
        if all(np.hypot(p[0]-q[0],p[1]-q[1])>paso*.74 for q in O): O.append(p)
    return O
def focos(m,px,py,e,paso=11.4):
    S=RO.S;_,tot,L=linea('SORTEO!',[(3,48.6),(9,43.0)],19.2,16.2,8);F=[]
    for ch,X,W in L:
        if ch=='!': Q=[(W/2,y) for y in np.linspace(9.5,56,5)]+[(W/2,88.6)]
        else:
            x0,x1=int((X)*S),int((X+W+16)*S);z=m[:,x0:x1].copy();n,lab=cv2.connectedComponents((z>127).astype(np.uint8));cen=[(np.abs(np.nonzero(lab==k)[1].mean()/S-8-W/2),k) for k in range(1,n)];z[lab!=min(cen)[1]]=0
            Q=reparte([np.array(t,float) for t in trozos_(ch,W)],paso);
            if ch!='T' and ch!='E': Q=reparte([c-8 for c in eje(z,S,7.0 if ch=='S' else 9.6)],paso,Q)
        F+=[(px+(X+x)*e,py+y*e) for x,y in Q]
    json.dump(F,open(N7+'/focos.json','w'));print(len(F),'focos')
trozos_=lambda ch,W: trazos(ch,W,19.2,16.2)
def armarA():
    q=[rayos('rj',1240,1330,(208,24,38),(150,11,25),32,luz=((240,52,46),980,.62))]
    a,_=pon_linea('¡HOY',150,[(9,44.5)],18.6,15.4,8,alto=606,xc=650,prof=2.5);q+=a
    a,_=pon_linea('GRAN',FI+66,[(9,69.5)],25,19.6,8.4,alto=722,corte=2,prof=2.8);q+=a
    n0=len(OCU);a,(xa,xb,_)=pon_linea('SORTEO!',2*FI+98,[(3,48.6),(9,43.0)],19.2,16.2,8,alto=656,corte=3,prof=2.6,col=OR2);q+=a
    m,px,py,e=OCU[n0];focos(m,px,py,e)
    VETA[:]=[(1240,0,2480,859)];q.append(picado(150,(74,74,2406,2570),21,['am','az','ve','ce','na','am','ro','ce','ve','az'],t=(32,50)));return q,ES.recorte(0,0,2480,2576),(2480,2576),ES.luces()
if __name__=='__main__' and sys.argv[1]=='focos':
    m,tot,L=linea('SORTEO!',[(3,48.6),(9,43.0)],19.2,16.2,8);e=6.56;px=1240-(L[3][1]-4)*e;print(px,px+tot*e);focos(m,px,2*FI+98,e);sys.exit()
if __name__=='__main__':
    t=time.time();esc,n,sal=float(sys.argv[1]),int(sys.argv[2]),sys.argv[3];q,cam,(w_,h_),L=armarA();w,h=int(w_*esc),int(h_*esc);b=N7+'/d/'+sal[:-4];escena(q,cam,L,ES.AM2,TEX,b+'.bin');print('armado %.0f s'%(time.time()-t),flush=True)
    A_=traza(b+'.bin',w,h,n,7,1,b+'.raw');D=limpia(A_);im=np.clip(revela(D,1.34),0,1);cv2.imwrite(f'{N7}/{sal}',(im[...,::-1]*255+.5).astype(np.uint8));print('%.0f s'%(time.time()-t),w,h);os.remove(b+'.bin')
