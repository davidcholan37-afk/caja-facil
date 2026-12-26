# granos peruanos que se ven por la ventana: quinua de tres colores y frejol canario
from granos import *
def _bola(im,x,y,rx,ry,a,c,som,luz=1.25,dy=2.2):
    cv2.ellipse(im,((x+dy*.6,y+dy),(2*rx+1.6,2*ry+1.6),a),som,-1,cv2.LINE_AA);cv2.ellipse(im,((x,y),(2*rx,2*ry),a),tuple(float(v) for v in c),-1,cv2.LINE_AA);cv2.ellipse(im,((x-rx*.22,y-ry*.30),(rx*1.0,ry*.8),a),tuple(float(min(255,v*luz)) for v in c),-1,cv2.LINE_AA)
def quinua(w,h):
    P=[((168,214,238),.62),((58,70,150),.24),((38,34,46),.14)]
    def f(im,g,t):
        x,y=g.uniform(-8,im.shape[1]+8),g.uniform(-8,im.shape[0]+8);r=g.uniform(6.6,8.4);k=g.random();c=P[0][0] if k<.62 else P[1][0] if k<.86 else P[2][0];c=np.array(c,float)*(.70+.40*t)*g.uniform(.90,1.10);a=g.uniform(0,180);_bola(im,x,y,r,r*g.uniform(.86,1),a,c,(40,58,78))
        q=np.radians(g.uniform(0,360));cv2.ellipse(im,((x,y),(2*r*.96,2*r*.90),a),tuple(float(v*.80) for v in c),1,cv2.LINE_AA) if k<.62 else None
        cv2.circle(im,(int(x+np.cos(q)*r*.6),int(y+np.sin(q)*r*.6)),1,tuple(float(v*.66) for v in c),-1,cv2.LINE_AA)
    return montón(w,h,int(w*h/52),f,(70,96,120),7)
def canario(w,h):
    def f(im,g,t):
        x,y=g.uniform(-14,im.shape[1]+14),g.uniform(-14,im.shape[0]+14);rx=g.uniform(20,24);ry=rx*g.uniform(.60,.68);a=g.uniform(0,180);c=np.array([(92,196,236),(80,184,228),(104,206,242),(74,172,216)][g.integers(4)],float)*(.66+.40*t)*g.uniform(.93,1.06)
        _bola(im,x,y,rx,ry,a,c,(20,70,104),1.16,3.6);q=np.radians(a);n=np.array([-np.sin(q),np.cos(q)])*(1 if g.random()<.5 else -1);p=np.array([x,y])+n*ry*.72;cv2.ellipse(im,((float(p[0]),float(p[1])),(rx*.46,ry*.30),a),(196,226,238),-1,cv2.LINE_AA);cv2.ellipse(im,((float(p[0]),float(p[1])),(rx*.26,ry*.12),a),(60,110,150),-1,cv2.LINE_AA)
    return montón(w,h,int(w*h/330),f,(24,84,120),8)
def compon2():
    for n,f in (('quinua',quinua),('canario',canario)):
        a=cv2.imread(f'tx/{n}.png',-1).astype(np.float32);h,w=a.shape[:2];r=f(w,h);al=a[...,3:]/255;cv2.imwrite(f'tx/{n}_f.png',np.clip(a[...,:3]*al+r*(1-al),0,255).astype(np.uint8))
    a=cv2.imread('tx/arroz.png')[...,:3].astype(np.float32);h,w=a.shape[:2];r=arroz(w,h);m=np.zeros((h,w),np.float32);cv2.ellipse(m,(415,905),(300,188),0,0,360,1,-1,cv2.LINE_AA);cv2.imwrite('tx/arroz_f.png',np.clip(a*(1-m[...,None])+r*m[...,None],0,255).astype(np.uint8))
    for n in ('cafe','choco','ajia','chicha'): cv2.imwrite(f'tx/{n}_f.png',cv2.imread(f'tx/{n}.png')[...,:3])
    a=cv2.imread('tx/manta.png')[...,:3];a=cv2.resize(a,None,fx=.72,fy=.72,interpolation=cv2.INTER_AREA);h,w=a.shape[:2];g=np.random.default_rng(3)
    a=np.hstack([a,a,a]).astype(np.float32);H,W=a.shape[:2];Y,X=np.mgrid[0:H,0:W];te=1+.075*np.sin(X*2*np.pi/5.)*np.sin(Y*2*np.pi/4.)+.05*cv2.GaussianBlur(g.normal(0,1,(H,W)).astype(np.float32),(0,0),1.2)*2;cv2.imwrite('tx/manta_f.png',np.clip(a*te[...,None],0,255).astype(np.uint8));print('manta',W,H)
if __name__=='__main__': compon2()
