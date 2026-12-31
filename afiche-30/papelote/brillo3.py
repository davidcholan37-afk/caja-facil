# reflejo nítido de la luz sobre la letra inflada (la misma dirección de la luz principal). Uso: python3 brillo3.py entrada.png salida.png [fuerza]
import sys;_a=sys.argv;sys.argv=['x','2','x.png','lilita']
from real import *
im=cv2.imread(f'{N7}/{_a[1]}').astype(np.float32)/255;h,w=im.shape[:2];esc=w/2480;F_=float(_a[3]) if len(_a)>3 else .62
def nor(m,R,Rz):
    b=(m>=.5).astype(np.uint8);sd=(cv2.distanceTransform(b,cv2.DIST_L2,5)-cv2.distanceTransform(1-b,cv2.DIST_L2,5))/E_;sd=cv2.GaussianBlur(sd,(0,0),5.);gx=cv2.Sobel(sd,cv2.CV_32F,1,0,ksize=3);gy=cv2.Sobel(sd,cv2.CV_32F,0,1,ksize=3);g=np.sqrt(gx*gx+gy*gy)+1e-6;s=np.clip(1-np.clip(sd,0,None)/R,0,.995);k=(Rz/R)*s/np.sqrt(1-s*s);q=np.minimum(g/np.percentile(g[b>0],60),1.);n=np.stack([-gx/g*k*q,gy/g*k*q,np.ones_like(k)],-1);return n/np.linalg.norm(n,axis=-1,keepdims=True),b
def caja_luz(n,L,wa,wb,s):
    L=np.array(L,float);L/=np.linalg.norm(L);t1=np.cross((0,1,0),L);t1/=np.linalg.norm(t1);t2=np.cross(L,t1);r=2*n[...,2:3]*n-np.array((0,0,1.));c=np.maximum(r@L,1e-3);a,b=(r@t1)/c,(r@t2)/c;f=lambda x,q:np.clip((q-np.abs(x))/s+.5,0,1);return (f(a,wa)*f(b,wb)*(r@L>0)).astype(np.float32)
for (m,p1,pl),(R,Rz) in zip(capas(),((72,50),(60,44))):
    n,b=nor(m,R,Rz);H=caja_luz(n,(-.46,.60,.66),.42,.62,.12)+.35*caja_luz(n,(.70,-.05,.72),.12,.60,.12);H=cv2.GaussianBlur(H,(0,0),2.2)*b;H=cv2.resize(H,(w,h),interpolation=cv2.INTER_AREA)[...,None]*F_;im=im+(1-im)*np.clip(H,0,.9)
cv2.imwrite(f'{N7}/{_a[2]}',(im*255+.5).clip(0,255).astype(np.uint8))
