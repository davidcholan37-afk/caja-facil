# foto de cada panetón sobre blanco limpio, con su sombra (borde suave y piso). Salen a 2 px por cada px del afiche
import cv2,numpy as np,sys,os
MED=('todinnoc','blancaflor')
NUE=('todinnob','gumi','natale','blancaflor','gloriac')      # agrandadas con la red (x4) y usadas a la mitad
N4='/home/claude/work/afs/n4/';BF=[(128.8,121.3),(670,120.8),(670.8,211.7),(669,232.5),(664,256),(653,300),(648.8,370.8),(644.6,454),(635.8,516.7),(626.7,583),(625,621),(625,716),(526.7,721.7),(401.7,722.5),(276.7,720.8),(176.7,714.6),(176.7,621),(172.5,579),(164,508),(156.7,450),(151.7,375),(143.3,308),(141,248),(130.8,233),(128.3,212.5)]
BO=dict(gumi=4,natale=3,gloriac=3,gloriab=3,donofriob=4,sayon=3,donofrioc=2,todinnob=1,todinnoc=1)      # cuánto se mete el recorte para no llevarse el filo blanco
TH=dict(blancaflorc=20,gumi=46,todinnob=26,todinnoc=26,natale=24,gloriac=24,gloriab=24,donofriob=24,sayon=22,donofrioc=16)
def coh(img,n=2,bl=.4):
    img=img.astype(np.float32)
    for _ in range(n):
        g=cv2.cvtColor(img,cv2.COLOR_BGR2GRAY);e=cv2.cornerEigenValsAndVecs(g,7,3).reshape(*g.shape,3,2);x,y=e[:,:,1,0],e[:,:,1,1];gg=lambda a,b:cv2.Sobel(g,cv2.CV_32F,a,b,ksize=5);v=x*x*gg(2,0)+2*x*y*gg(1,1)+y*y*gg(0,2);m=(v<0)[...,None];img=img*(1-bl)+np.where(m,cv2.dilate(img,None),cv2.erode(img,None))*bl
    return img
def base(k):
    if k=='blancaflorc': return cv2.resize(cv2.imread('/home/claude/work/remate/bf1.png'),None,fx=.75,fy=.75,interpolation=cv2.INTER_AREA).astype(np.float32)
    f=N4+f'nit/rm_{k}_f.png'
    if k in NUE and os.path.exists(f): return cv2.resize(cv2.imread(f),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA).astype(np.float32)
    if k in ('gloriab','donofriob','todinnoc','sayon'): return cv2.imread(N4+f'nit/rm_{k}_f.png').astype(np.float32)
    if k=='donofrioc': return cv2.resize(cv2.imread(N4+'nit/paneton_f.png'),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA).astype(np.float32)
    x0,y0,x1,y1={'todinnob':(100,140,700,690),'gloriac':(262,60,990,960),'gumi':(0,0,872,872),'natale':(322,0,1000,1000),'blancaflor':(110,100,690,740)}[k];a=cv2.imread(k+'_o.png')[y0:y1,x0:x1];s={'todinnob':2.4,'gloriac':1.7,'gumi':2.1,'natale':2.0,'blancaflor':2.1}[k];a=cv2.resize(a,None,fx=s,fy=s,interpolation=cv2.INTER_LANCZOS4);a=coh(a);return np.clip(a+(a-cv2.GaussianBlur(a,(0,0),2.4))*.6,0,255)
def masc(k,a):
    H,W=a.shape[:2]
    if k=='blancaflorc':                                     # caja: silueta por sus esquinas (px de 900) y el asa de cinta por color
        q=[(170.5,726),(214,190.5),(333,170.5),(687,172),(693,190),(727,648),(660,755)];m=np.zeros((H*2,W*2),np.uint8);cv2.fillPoly(m,[np.int32([(x*1.8*2,y*1.8*2) for x,y in q])],255);m=cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA);d=(255-cv2.GaussianBlur(a,(0,0),1.)).max(2);z=(d>26).astype(np.uint8);w_=np.zeros_like(z);w_[int(118*1.8):int(176*1.8),int(322*1.8):int(606*1.8)]=1;z=cv2.morphologyEx(z*w_,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8));return cv2.GaussianBlur(np.maximum(m,z*255).astype(np.float32)/255,(0,0),1.1)
    if k=='blancaflor': m=np.zeros((H*4,W*4),np.uint8);q=(118,110,2.) if os.path.exists(N4+'nit/rm_blancaflor_f.png') else (110,100,2.1);cv2.fillPoly(m,[np.int32([((x-q[0])*q[2]*4,(y-q[1])*q[2]*4) for x,y in BF])],255);return cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    d=cv2.GaussianBlur((255-a).max(2),(0,0),1.2);nb=(d>TH[k]).astype(np.uint8);nb=cv2.morphologyEx(nb,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
    if k.startswith('todinno'):                               # la sombra gris del piso no es parte del producto
        c=a.max(2)-a.min(2);nb=nb*((c>30)|(a.max(2)<150)).astype(np.uint8);nb=cv2.morphologyEx(nb,cv2.MORPH_CLOSE,np.ones((41,41) if k=='todinnob' else (15,15),np.uint8))
    f=cv2.copyMakeBorder(nb,1,1,1,1,cv2.BORDER_CONSTANT,value=0);mk=np.zeros((f.shape[0]+2,f.shape[1]+2),np.uint8);cv2.floodFill(f,mk,(0,0),2);g=(f!=2).astype(np.uint8)[1:-1,1:-1];g=cv2.morphologyEx(g,cv2.MORPH_OPEN,np.ones((9,9),np.uint8));n,L,S,_=cv2.connectedComponentsWithStats(g);g=np.isin(L,[i for i in range(1,n) if S[i][4]>.01*g.size]);g=(cv2.GaussianBlur(g.astype(np.float32),(0,0),5.)>.5).astype(np.uint8);g=cv2.erode(g,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*BO.get(k,2)+1,)*2));return cv2.GaussianBlur(g.astype(np.float32),(0,0),1.1)
def corre(m,dx,dy): return cv2.warpAffine(m,np.float32([[1,0,dx],[0,1,dy]]),(m.shape[1],m.shape[0]))
PF='g_'
def foto(k,BW,BH):
    """entra en una caja de BW x BH (px del afiche); devuelve la foto con aire para la sombra"""
    a=base(k);m=masc(k,a);ys,xs=np.where(m>.5);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;s=min(2*BW/(x1-x0),2*BH/(y1-y0));P=64;W,H=2*BW+2*P,2*BH+2*P
    ox=P+(2*BW-(x1-x0)*s)/2-x0*s;oy=P+2*BH-(y1-y0)*s-y0*s;M=np.float32([[s,0,ox],[0,s,oy]]);q=dict(flags=cv2.INTER_AREA if s<.7 else cv2.INTER_CUBIC)
    if s<.7: f=cv2.GaussianBlur(a,(0,0),.35/s);a=f
    A=cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_CUBIC,borderValue=(255,255,255)).clip(0,255);Mk=cv2.warpAffine(m,M,(W,H),flags=cv2.INTER_LINEAR).clip(0,1)
    F=np.clip((A-8)*255/240,0,255) if k.startswith('todinno') else np.full_like(A,255.)
    yy=np.arange(H,dtype=np.float32)[:,None];alt=(y1-y0)*s;abajo=np.clip((yy-(P+2*BH-.42*alt))/(.42*alt),0,1)
    halo=cv2.GaussianBlur(Mk,(0,0),20)*.26+cv2.GaussianBlur(corre(Mk,0,8),(0,0),7)*.20
    piso=cv2.GaussianBlur(corre(Mk,8,20),(0,0),11)*.55*abajo**1.5+cv2.GaussianBlur(corre(Mk,16,40),(0,0),26)*.35*abajo**2
    if k.startswith('todinno'): piso=piso*.45
    S=(1-(1-halo)*(1-piso))*(1-Mk);bx=np.minimum(np.arange(W),np.arange(W)[::-1]);by=np.minimum(np.arange(H),np.arange(H)[::-1]);ve=np.clip(np.minimum(bx[None],by[:,None])/46.,0,1);ve=ve*ve*(3-2*ve);S=S*ve;F=255-(255-F)*ve[...,None];K3=Mk[...,None];o=A*K3+F*(1-S[...,None]*np.array([.92,.95,1.]))*(1-K3);cv2.imwrite(f'{PF}{k}.jpg',o.clip(0,255).astype(np.uint8),[1,95]);print(k,'x%.2f'%s,o.shape,flush=True);return o
def foto_a(k,BW,BH,sal,centro=True):
    """recorte con transparencia y su sombra: puede salirse del recuadro blanco y montarse en el amarillo"""
    a=base(k);m=masc(k,a);ys,xs=np.where(m>.5);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;s=min(2*BW/(x1-x0),2*BH/(y1-y0));P=70;w,h=(x1-x0)*s,(y1-y0)*s;W,H=int(w)+2*P,int(h)+2*P;M=np.float32([[s,0,P-x0*s],[0,s,P-y0*s]])
    if s<.7: a=cv2.GaussianBlur(a,(0,0),.35/s)
    A=cv2.warpAffine(a,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,255);Mk=cv2.warpAffine(m,M,(W,H),flags=cv2.INTER_LINEAR).clip(0,1)
    yy=np.arange(H,dtype=np.float32)[:,None];ab=np.clip((yy-(P+.58*h))/(.42*h),0,1);halo=cv2.GaussianBlur(Mk,(0,0),20)*.24+cv2.GaussianBlur(corre(Mk,2,9),(0,0),7)*.22;piso=cv2.GaussianBlur(corre(Mk,8,20),(0,0),11)*.55*ab**1.5+cv2.GaussianBlur(corre(Mk,16,40),(0,0),26)*.35*ab**2
    S=1-(1-halo)*(1-piso);bx=np.minimum(np.arange(W),np.arange(W)[::-1]);by=np.minimum(np.arange(H),np.arange(H)[::-1]);ve=np.clip(np.minimum(bx[None],by[:,None])/46.,0,1);S=S*ve*ve*(3-2*ve)
    al=Mk+S*(1-Mk);c=(A*Mk[...,None]+np.array([26,20,16.])*(S*(1-Mk))[...,None])/np.maximum(al,1e-4)[...,None];cv2.imwrite(sal,np.dstack([c,al*255]).clip(0,255).astype(np.uint8));print(k,'%d x %d px'%(w/2,h/2),flush=True)
if __name__=='__main__':
    K=['gumi','sayon','todinnob','natale','gloriab','gloriac','donofriob','blancaflor','todinnoc','donofrioc','blancaflorc']
    for k in sys.argv[1:] or K: foto_a(k,*((800,850) if k=='donofrioc' else (690,790)),f'a_{k}.png')
