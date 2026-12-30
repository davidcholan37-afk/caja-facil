# letrero para el papelote: «¡YA EMPEZÓ EL GRAN SORTEO!». 2 × 4 hojas A4 echadas; las uniones caen siempre entre dos letras.
# Uso: python3 fiesta.py A|B|C escala muestras salida.png   (A = tres filas rojas, B = hoja de la canasta, C = hoja «ven con tu ticket»)
import sys
sys.path[:0]=['/home/claude/work/afs/n6','/home/claude/work/afs/n5','/home/claude/work/afs/n4','/home/claude/work/afs/n3']
from tiempo import *
N7='/home/claude/work/afs/n7';FI=858.75
_r=letra7
def letra8(ch,w,sv,sh,H=100,rx=.5,ry=.44,k=.64):
    if ch not in 'YZ': return _r(ch,w,sv,sh,H,rx,ry,k)
    h=RO.Hoja_(w,H);g=sh*.98
    if ch=='Y': d=sv*1.14;h.mas([(0,0),(d,0),(w/2,H*.345),(w-d,0),(w,0),(w/2+sv/2,H*.60),(w/2+sv/2,H),(w/2-sv/2,H),(w/2-sv/2,H*.60)])
    if ch=='Z': d=sv*1.22;h.mas([(0,0),(w,0),(w,g*1.04),(d,H-g),(w,H-g),(w,H),(0,H),(0,H-g*1.04),(w-d,g),(0,g)])
    return h
AN_={'T':.92,'S':.98,'A':1.06,'N':1.02,'P':.99,'E':.92,'K':1.03,'L':.86,'M':1.30,'V':1.06,'Y':1.0,'Z':.94,'G':1.02,'X':1.06}
PAR={('Y','A'):-1.3,('T','A'):-.9,('V','E'):-.1,('R','A'):-.4,('L','G'):0,('T','I'):-.1,('E','Z'):-.1,('Z','O'):-.15}
def linea(t,ws,sv,sh,g,esp=26):
    """ws = [(hasta qué letra, ancho)…]; devuelve máscara, total y sitios"""
    X=0;L=[];ant='';S=RO.S;n=0
    for ch in t:
        if ch==' ': X+=esp;ant='';continue
        w=next(a for lim,a in ws if n<lim);W=sv if ch=='I' else sv*1.18 if ch in '!¡' else w*AN_.get(ch,1.);X+=g*PAR.get((ant,ch),0);L.append((ch,X,W));X+=W+g;ant=ch;n+=1
    tot=X-g;m=8;im=np.zeros((int((100+2*m)*S),int((tot+2*m)*S)+4),np.uint8)
    for ch,x,W in L: a=letra8(ch,W,sv,sh).im;x0=int(round(x*S));im[:a.shape[0],x0:x0+a.shape[1]]=np.maximum(im[:a.shape[0],x0:x0+a.shape[1]],a[:,:im.shape[1]-x0])
    d=1.0;dt=lambda q:cv2.distanceTransform(q,cv2.DIST_L2,5);b=(im>127).astype(np.uint8)*255;e=((dt(b)>d*S)*255).astype(np.uint8);b=((dt(255-e)<=d*S)*255).astype(np.uint8)
    return cv2.GaussianBlur(b,(0,0),1.2),tot,L
VETA=[]  # zonas donde no debe caer papel picado (x0,y0,x1,y1)
OCU=[]   # (máscara, x, y, escala) para que el papel picado no tape letras
def pon3(m,px,py,e,prof,col):
    x,y,u=ES.al_mundo(px,py,-20+prof);k=e*u;OCU.append((m,px,py,e));return letra3(m,RO.S,x-8*k,y+8*k,k,-20,prof,*col)
def pon_linea(t,y,ws,sv,sh,g,alto=None,ancho=None,corte=None,xc=1240,prof=2.2,col=BL,esp=26,tilde=None):
    m,tot,L=linea(t,ws,sv,sh,g,esp);e=alto/100 if alto else ancho/tot;px=xc-(L[corte][1]-g/2)*e if corte else xc-tot*e/2;R=[pon3(m,px,y,e,prof,col)];print(t,'x %d–%d y %d–%d'%(px,px+tot*e,y,y+100*e),'uniones',[int(px+(b[1]+(a[1]+a[2]))*e/2) for a,b in zip(L[:-1],L[1:])])
    if tilde is not None:
        _,XA,WA=L[tilde];hT=16.5;H=RO.Hoja_(32,hT);H.mas([(8.5,0),(29.5,0),(15.5,hT),(1.0,hT)]);R.append(pon3(cv2.GaussianBlur(H.im,(0,0),1.2),px+(XA+WA*.5-14.5)*e,y-(hT+5)*e,e,prof,col))
    return R,(px,px+tot*e,y+100*e)
def estrella(cx,cy,r,col=OR,prof=1.2,g=0):
    H=RO.Hoja_(100,100);a=np.pi*np.arange(10)/5-np.pi/2+g;q=np.where(np.arange(10)%2==0,50,21.5);H.mas([(50+q[i]*np.cos(a[i]),52+q[i]*np.sin(a[i])) for i in range(10)]);e=2*r/100;return pon3(cv2.GaussianBlur(H.im,(0,0),1.2),cx-r,cy-r,e,prof,col)
def rayos(nom,cx,cy,c1,c2,n=30,caja=(-1600,-1600,4100,5200),luz=None,s=2.,z=-20.,giro=0.):
    """pared con rayos que salen de (cx,cy), en pixeles del afiche"""
    x0,y0,x1,y1=caja;w,h=int((x1-x0)/s),int((y1-y0)/s);Y,X=np.mgrid[0:h,0:w].astype(np.float32);a=np.arctan2(Y-(cy-y0)/s,X-(cx-x0)/s)+giro;r=np.hypot(Y-(cy-y0)/s,X-(cx-x0)/s)+1e-3;q=np.sin(a*n/2)*r*(n/2)**-1*1.0;t=np.clip(q/1.4+.5,0,1)[...,None]
    im=np.array(c1,np.float32)*t+np.array(c2,np.float32)*(1-t)
    if luz is not None: g=np.exp(-(r*s/luz[1])**2)[...,None]*luz[2];im=im*(1-g)+np.array(luz[0],np.float32)*g
    m=tex_foto(nom,im[...,::-1].clip(0,255).astype(np.uint8),.75,.012);U,V=np.meshgrid(np.linspace(0,1,3),np.linspace(0,1,3),indexing='ij');P=np.zeros((3,3,3))
    for i in range(3):
        for j in range(3): xx,yy,_=ES.al_mundo(x0+U[i,j]*(x1-x0),y0+V[i,j]*(y1-y0),z);P[i,j]=(xx,yy,z)
    q=Pieza();q.pon(P,(1,1,1),m,uv=np.stack([U,V],-1));V_,T,N=q.m[0][:3]
    if np.median(np.cross(V_[T[:,1]]-V_[T[:,0]],V_[T[:,2]]-V_[T[:,0]])[:,2])<0: q.m[0][1]=T[:,::-1]
    if np.median(N[:,2])<0: q.m[0][2]=-N
    return q
mat('papel',.55,.03)
COL=dict(am=(1.0,.52,.006),bl=(.93,.93,.91),az=(.012,.13,.62),ve=(.015,.40,.075),ro=(.88,.05,.24),na=(1.0,.21,.006),ce=(.03,.50,.82),rj=(.62,.01,.02))
def picado(n,caja,s,cols,zz=(-17.6,-9),t=(30,46),evita=True):
    """papel picado de fiesta cayendo, sin tapar las letras"""
    r=np.random.default_rng(s);x0,y0,x1,y1=caja;M=np.zeros((int((y1-y0)/4),int((x1-x0)/4)),np.uint8)
    for m,px,py,e in OCU:
        k=e/RO.S/4;w,h=max(1,int(m.shape[1]*k)),max(1,int(m.shape[0]*k));a=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA);X,Y=int((px-8*e-x0)/4),int((py-8*e-y0)/4);xa,ya=max(0,X),max(0,Y);xb,yb=min(M.shape[1],X+w),min(M.shape[0],Y+h)
        if xb>xa and yb>ya: M[ya:yb,xa:xb]=np.maximum(M[ya:yb,xa:xb],a[ya-Y:yb-Y,xa-X:xb-X])
    M=((M>60)*255).astype(np.uint8);M=cv2.morphologyEx(cv2.copyMakeBorder(M,60,60,60,60,cv2.BORDER_CONSTANT),cv2.MORPH_CLOSE,np.ones((37,37),np.uint8))[60:-60,60:-60]
    for a,b,c_,d in VETA: M[int((b-y0)/4):int((d-y0)/4),int((a-x0)/4):int((c_-x0)/4)]=255
    D=cv2.distanceTransform(255-M,cv2.DIST_L2,5).astype(float)*4;q=Pieza();P0=[];k=0
    while k<n*40 and len(P0)<n:
        k+=1;px,py=r.uniform(x0,x1),r.uniform(y0,y1);w=r.uniform(*t);l=w*r.uniform(1.5,2.2)
        if evita and D[min(M.shape[0]-1,int((py-y0)/4)),min(M.shape[1]-1,int((px-x0)/4))]<l*.62: continue
        if any(np.hypot(px-a,py-b)<l*1.35 for a,b in P0): continue
        P0.append((px,py));z=r.uniform(*zz);x,y,u=ES.al_mundo(px,py,z);U,V=np.meshgrid(np.linspace(-.5,.5,9),np.linspace(-.5,.5,3),indexing='ij');b=r.uniform(-1.1,1.1);A=U*b*2.2;Lh=l*u;P=np.stack([np.sin(A)/(b*2.2+1e-6)*Lh,V*w*u,(1-np.cos(A))/(b*2.2+1e-6)*Lh],-1)
        R=rot('z',r.uniform(0,360))@rot('x',r.uniform(-52,52))@rot('y',r.uniform(-48,48));o=Pieza();o.pon(P,COL[cols[r.integers(len(cols))]],'papel');V_,T,N,c,mt,uv=o.m[0]
        if np.sum(np.cross(V_[T[:,1]]-V_[T[:,0]],V_[T[:,2]]-V_[T[:,0]])*N[T[:,0]])<0: o.m[0][1]=T=T[:,::-1]
        o.tri(V_-N*.03,T[:,::-1],-N,c[0],'papel');q.suma(o.mueve(R,(x,y,z)))
    return q
def hojaA():
    q=[rayos('rj',1240,1330,(205,24,38),(158,13,27),30,luz=((232,44,48),900,.55))]
    a,_=pon_linea('¡YA',138,[(9,64)],23.5,18.5,8,alto=636,xc=652,prof=2.4);q+=a
    a,_=pon_linea('EMPEZO',FI+168,[(3,49),(9,53.2)],19.8,16.4,8,alto=636,corte=3,prof=2.4,tilde=5);q+=a
    a,(xa,xb,_)=pon_linea('EL GRAN',2*FI+44,[(9,60)],21,17.5,8,alto=172,corte=3,prof=1.2,esp=30);q+=a
    for i in range(3): q+=[estrella(xa-128-i*188,2*FI+130,74-i*6,g=0),estrella(xb+128+i*188,2*FI+130,74-i*6,g=0)]
    a,_=pon_linea('SORTEO!',2*FI+266,[(3,59),(9,53)],21.5,17.4,8.5,alto=543,corte=3,prof=2.4,col=OR);q+=a
    VETA[:]=[(500,1735,1940,1950),(1930,850,2260,1040),(1240,0,2480,859)]
    q.append(picado(int(os.environ.get('NP','120')),(74,74,2406,2570),11,['am','az','ve','ce','na','am','ro','ce','ve']));return q,ES.recorte(0,0,2480,2576),(2480,2576),ES.luces()
def hojaC():
    q=[rayos('am2',620,430,(255,190,0),(255,170,0),26,luz=((255,214,60),420,.6))]
    a,(_,_,y)=pon_linea('¡VEN CON',92,[(9,46)],17.5,14.6,8,ancho=1064,xc=649,prof=.9,col=RJ,esp=28);q+=a
    a,_=pon_linea('TU TICKET!',y+54,[(12,42)],16.6,13.8,8.4,ancho=1064,xc=649,prof=1.0,col=NG,esp=28);q+=a
    return q,ES.recorte(0,0,1240,859),(1240,859),ES.luces()
CB=(-262,1058,2380,1648)
def hojaB():
    X_,Y_,w_,h_=CB;q=[rayos('am',890,1900,(255,196,0),(255,150,0),28,caja=(-3200,-2600,5200,5200),luz=((255,232,120),900,.75),s=2.6)]
    z1=17.5;zz=np.linspace(-20,z1,5);X,Z=np.meshgrid(np.linspace(-110,110,5),zz,indexing='ij');m=mat('piso',.6,.02);p=Pieza();p.pon(np.stack([X,0*X-.0,Z],-1),(1.0,.50,.002),m);V_,T,N=p.m[0][:3]
    if np.median(np.cross(V_[T[:,1]]-V_[T[:,0]],V_[T[:,2]]-V_[T[:,0]])[:,1])<0: p.m[0][1]=T[:,::-1]
    if np.median(N[:,1])<0: p.m[0][2]=-N
    fr=Pieza();Xf,Yf=np.meshgrid(np.linspace(-110,110,5),np.linspace(0,-60,3),indexing='ij');fr.pon(np.stack([Xf,Yf,0*Xf+z1],-1),(1.0,.50,.002),m);V_,T,N=fr.m[0][:3]
    if np.median(np.cross(V_[T[:,1]]-V_[T[:,0]],V_[T[:,2]]-V_[T[:,0]])[:,2])<0: fr.m[0][1]=T[:,::-1]
    if np.median(N[:,2])<0: fr.m[0][2]=-N
    q+=[p,fr]+canasta(True)+productos();q.append(picado(26,(X_+60,Y_+150,40,2050),3,['az','rj','ve','ro','bl','ce'],zz=(-14,-4),t=(56,80),evita=False));q.append(picado(26,(1770,Y_+170,X_+w_-190,2120),5,['az','rj','ve','ro','bl','ce'],zz=(-14,-4),t=(56,80),evita=False))
    return q,ES.recorte(*CB),(w_,h_),ES.luces()
if __name__=='__main__':
    t=time.time();cual,esc,n,sal=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4];q,cam,(w_,h_),L=dict(A=hojaA,B=hojaB,C=hojaC)[cual]();w,h=int(w_*esc),int(h_*esc);b=N7+'/d/'+sal[:-4];escena(q,cam,L,ES.AM2,TEX,b+'.bin');print('armado %.0f s'%(time.time()-t),flush=True)
    A_=traza(b+'.bin',w,h,n,7,1,b+'.raw');D=limpia(A_);np.save(b+'.npy',D.astype('f4'));im=np.clip(revela(D,float(os.environ.get('EX',dict(A='1.34',B='1.40',C='1.70')[cual]))),0,1);cv2.imwrite(f'{N7}/{sal}',(im[...,::-1]*255+.5).astype(np.uint8));print('%.0f s'%(time.time()-t),w,h);os.remove(b+'.bin')
