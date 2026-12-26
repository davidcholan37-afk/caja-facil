# rellenos que se ven por la ventana de cada paquete: arroz, lentejas, fideos y hojuelas
import numpy as np,cv2
def montón(w,h,n,forma,fondo,s=0):
    g=np.random.default_rng(s);im=np.full((h,w,3),fondo,np.float32);im*=1+.10*cv2.GaussianBlur(g.normal(0,1,(h,w)).astype(np.float32),(0,0),3)[...,None]
    for i in range(n): forma(im,g,i/n)
    return np.clip(im,0,255)
def arroz(w,h):
    def f(im,g,t):
        x,y=g.uniform(-10,im.shape[1]+10),g.uniform(-10,im.shape[0]+10);a=g.uniform(0,180);l=g.uniform(15,20);r=g.uniform(4.2,5.4);k=.80+.24*t*g.uniform(.8,1)
        cv2.ellipse(im,((x+1.6,y+2.4),(2*l+2,2*r+2),a),(150,158,166),-1,cv2.LINE_AA);c=np.array([236,244,250])*k;cv2.ellipse(im,((x,y),(2*l,2*r),a),tuple(float(v) for v in c),-1,cv2.LINE_AA);q=np.radians(a);cv2.ellipse(im,((x-1.2*np.sin(q),y-1.6),(1.3*l,.7*r),a),tuple(float(min(255,v*1.08)) for v in c),-1,cv2.LINE_AA)
    return montón(w,h,int(w*h/75),f,(170,180,188),1)
def lenteja(w,h):
    P=[(52,92,120),(58,104,128),(44,82,104),(66,112,140),(50,100,112)]
    def f(im,g,t):
        x,y=g.uniform(-10,im.shape[1]+10),g.uniform(-10,im.shape[0]+10);r=g.uniform(9.5,13);e=g.uniform(.62,1);a=g.uniform(0,180);c=np.array(P[g.integers(5)],float)*(.62+.52*t)*g.uniform(.88,1.12)
        cv2.ellipse(im,((x+1.8,y+2.8),(2*r+2,2*r*e+2),a),(18,30,40),-1,cv2.LINE_AA);cv2.ellipse(im,((x,y),(2*r,2*r*e),a),tuple(float(v) for v in c),-1,cv2.LINE_AA);cv2.ellipse(im,((x-r*.22,y-r*.28),(r*.95,r*.7*e),a),tuple(float(min(255,v*1.32)) for v in c),-1,cv2.LINE_AA)
    return montón(w,h,int(w*h/90),f,(30,46,58),2)
def fideo(w,h):
    g=np.random.default_rng(3);im=np.zeros((h,w,3),np.float32);x=0;Y=np.arange(h)
    im[:]=(60,140,200)
    for k in range(int(w/4.2)):
        x0=g.uniform(0,w);r=g.uniform(4.4,5.6);d=g.uniform(-.006,.006)*h;c=np.array([92,196,246])*g.uniform(.78,1.06);n=40;xs=np.linspace(x0,x0+d,n)+1.2*np.sin(np.linspace(0,4,n)+k)
        for dr,m in ((r,.62),(r*.74,.88),(r*.42,1.04),(r*.16,1.16)): cv2.polylines(im,[np.stack([(xs-r*.12*(1-dr/r))*16,np.linspace(0,h,n)*16],-1).astype(np.int32)],False,tuple(float(min(255,v*m)) for v in c),max(1,int(round(2*dr))),cv2.LINE_AA,4)
    return im
def hojuela(w,h):
    def f(im,g,t):
        x,y=g.uniform(0,im.shape[1]),g.uniform(0,im.shape[0]);r=g.uniform(8,13);a=g.uniform(0,180);c=np.array([150,205,236])*(.74+.32*t)*g.uniform(.92,1.06);cv2.ellipse(im,((x+1.5,y+2),(2*r,1.5*r),a),(80,120,150),-1,cv2.LINE_AA);cv2.ellipse(im,((x,y),(2*r,1.45*r),a),tuple(float(min(255,v)) for v in c),-1,cv2.LINE_AA);cv2.ellipse(im,((x,y),(1.6*r,.18*r),a),tuple(float(v*.86) for v in c),-1,cv2.LINE_AA)
    return montón(w,h,int(w*h/100),f,(120,170,205),4)
def compon():
    T={}
    for n in ('arroz','lenteja','azucar','fideos','avena','choco','galletas','aceite','leche','atun','merme','paneton'):
        a=cv2.imread(f'tx/{n}.png',-1).astype(np.float32);T[n]=a
    a=T['arroz'];h,w=a.shape[:2];r=arroz(w,h);m=np.zeros((h,w),np.float32);cv2.ellipse(m,(415,905),(300,188),0,0,360,1,-1,cv2.LINE_AA);y=np.arange(h)[:,None];r=r*(1-.18*np.clip((905-y+150)/330,0,1)[...,None]*.0);T['arroz'][...,:3]=a[...,:3]*(1-m[...,None])+r*m[...,None]
    for n,f in (('lenteja',lenteja),('fideos',fideo)):
        a=T[n];h,w=a.shape[:2];r=f(w,h);al=a[...,3:]/255;T[n]=np.dstack([a[...,:3]*al+r*(1-al),np.full((h,w),255,np.float32)])
    a=T['avena'];h,w=a.shape[:2];r=hojuela(w,h);m=np.zeros((h,w),np.float32);cv2.ellipse(m,(360,760),(238,62),0,0,360,1,-1,cv2.LINE_AA);T['avena'][...,:3]=a[...,:3]*(1-m[...,None])+r*m[...,None]
    for n,a in T.items(): cv2.imwrite(f'tx/{n}_f.png',np.clip(a[...,:3],0,255).astype(np.uint8))
def lineal(n):
    f=cv2.imread(f'tx/{n}_f.png')[...,::-1].astype(np.float32)/255;return np.where(f<=.04045,f/12.92,((f+.055)/1.055)**2.4).astype(np.float32)
if __name__=='__main__': compon()
