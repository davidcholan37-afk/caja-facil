# letras con cantos de verdad: contorno exacto, paredes, chaflán redondo y cara cortada en trapecios (sin escalones)
from taller import *
from skimage import measure
from scipy.ndimage import gaussian_filter1d
import cv2
def contornos(m,s=3.2,eps=.20):
    g=np.pad(cv2.GaussianBlur(m,(0,0),1.3).astype(float)/255,3);R=[]
    for c in measure.find_contours(g,.5):
        p=c[:-1,::-1]
        if len(p)<30: continue
        L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[p,p[:1]],axis=0),axis=1))];n=int(L[-1]);t=np.linspace(0,L[-1],n,endpoint=False);q=np.r_[p,p[:1]];p=np.stack([np.interp(t,L,q[:,k]) for k in (0,1)],1);p=gaussian_filter1d(p,s,axis=0,mode='wrap')
        p=cv2.approxPolyDP(p.astype(np.float32).reshape(-1,1,2),eps,True).reshape(-1,2).astype(float)
        # el relleno tiene que quedar a la izquierda al recorrer (con la y hacia arriba)
        d=np.roll(p,-1,0)-p;i=int(np.argmax(np.linalg.norm(d,axis=1)));u=d[i]/np.linalg.norm(d[i]);c_=p[i]+d[i]/2+2.5*np.array([u[1],-u[0]]);y,x=int(round(c_[1])),int(round(c_[0]))
        if g[np.clip(y,0,g.shape[0]-1),np.clip(x,0,g.shape[1]-1)]<.5: p=p[::-1]
        R.append(p-3)
    return R
def trapecios(P):
    E=[];Y=[]
    for p in P:
        a=p;b=np.roll(p,-1,0);E.append(np.c_[a,b]);Y.append(p[:,1])
    E=np.concatenate(E);E=E[np.abs(E[:,1]-E[:,3])>1e-9];lo=np.minimum(E[:,1],E[:,3]);hi=np.maximum(E[:,1],E[:,3]);Y=np.unique(np.concatenate(Y));V=[];T=[]
    for ya,yb in zip(Y[:-1],Y[1:]):
        if yb-ya<1e-7: continue
        e=E[(lo<=ya+1e-9)&(hi>=yb-1e-9)];f=lambda y:e[:,0]+(e[:,2]-e[:,0])*(y-e[:,1])/(e[:,3]-e[:,1]);xa,xb=f(ya),f(yb);o=np.argsort(xa+xb);xa,xb=xa[o],xb[o]
        for i in range(0,len(o)-1,2): k=len(V);V+=[(xa[i],ya),(xa[i+1],ya),(xb[i+1],yb),(xb[i],yb)];T+=[(k,k+1,k+2),(k,k+2,k+3)]
    return np.array(V),np.array(T)
def letra3(m,S,ox,oy,k,z0,fondo,cara,canto,bis=.055,nb=4):
    """m = máscara (S puntos por unidad); k = tamaño; bis = chaflán en unidades del mundo"""
    q=Pieza();zb=z0+fondo;F=[]
    for p in contornos(m):
        p=np.stack([p[:,0]/S*k+ox,oy-p[:,1]/S*k],1);d=np.roll(p,-1,0)-p;d/=np.linalg.norm(d,axis=1,keepdims=True);n=np.stack([d[:,1],-d[:,0]],1);na=np.roll(n,1,0);co=(n*na).sum(1);mi=(n+na)/np.maximum(1+co,.25)[:,None];su=co>math.cos(math.radians(38));me=nrm(n+na)
        # normal en cada punta de cada tramo: suave en las curvas, partida en las esquinas
        A=np.where(su[:,None],me,n);B=np.where(np.roll(su,-1)[:,None],np.roll(me,-1,0),n);N_=len(p);pb=np.roll(p,-1,0);mb=np.roll(mi,-1,0)
        def anillo_(o0,z_0,o1,z_1,f0,f1,col,mt):
            z3=lambda P,z:np.c_[P,np.full(len(P),z)];V=np.stack([z3(p-mi*o0,z_0),z3(pb-mb*o0,z_0),z3(pb-mb*o1,z_1),z3(p-mi*o1,z_1)],1).reshape(-1,3);nn=lambda M,f:np.c_[M*math.cos(f),np.full(len(M),math.sin(f))];N=np.stack([nn(A,f0),nn(B,f0),nn(B,f1),nn(A,f1)],1).reshape(-1,3);i=4*np.arange(N_)[:,None];q.tri(V,np.concatenate([i+[0,1,2],i+[0,2,3]]),N,col,mt)
        anillo_(0,z0-.02,0,zb-bis,0,0,canto[1],canto[0])
        for j in range(nb):
            f0,f1=j/nb*pi/2,(j+1)/nb*pi/2;anillo_(bis*(1-math.cos(f0)),zb-bis+bis*math.sin(f0),bis*(1-math.cos(f1)),zb-bis+bis*math.sin(f1),f0,f1,cara[1],cara[0])
        F.append(p-mi*bis)
    V,T=trapecios(F);q.tri(np.c_[V,np.full(len(V),zb)],T,np.tile((0,0,1.),(len(V),1)),cara[1],cara[0]);return q
