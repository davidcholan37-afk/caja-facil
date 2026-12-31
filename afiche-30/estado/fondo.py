# fondo del estado (1080x1920, al doble): pared con rayos + título en 3D con su sombra. Uso: python3 fondo.py ti2 .871 e
import sys;_a=sys.argv;nom,esc=_a[1],float(_a[2]);sys.argv=['x']
sys.path[:0]=['/home/claude/work/afs/n7'];import os;os.chdir('/home/claude/work/afs/n7')
from titulo import *
O='/home/claude/work/estado/';w,h=int(2480*esc),int(1717*esc);A=np.fromfile(f'{N7}/d/{nom}.raw','f4').reshape(h,w,12);D=limpia(A).astype(np.float32);I=np.round(A[...,11]).astype(int);v,c=np.unique(I[:int(150*esc)],return_counts=True);par=int(v[c.argmax()]);al=A[...,7:10]
def suave(D,M,s):
    a=np.maximum(al,.02);k=M.astype(np.float32);E=D/a;E=np.where(k[...,None]>0,np.minimum(E,np.percentile(E[M],99.7)),0);f=lambda z:cv2.GaussianBlur(z,(0,0),s);q=f(E*k[...,None])/np.maximum(f(k),1e-4)[...,None];D=D.copy();D[M]=(q*a)[M];return D
ids=[i for i in np.unique(I) if i!=par and (I==i).mean()>.002];amar=[i for i in ids if al[I==i].mean(0)[0]>.9 and al[I==i].mean(0)[2]<.3];azul=[i for i in ids if al[I==i].mean(0)[2]>.3 and al[I==i].mean(0)[0]<.1];print('pared',par,'caras',amar,'placa',azul)
for i in amar: D=suave(D,I==i,3.2*esc)
for i in azul: D=suave(D,I==i,2.6*esc)
R=np.clip(revela(D,1.34),0,1)[...,::-1].astype(np.float32)
# reflejo nítido, como en el letrero
def nor(m):
    b=(m>=.5).astype(np.uint8);sd=cv2.GaussianBlur(sdf(m),(0,0),3.6);gx=cv2.Sobel(sd,cv2.CV_32F,1,0,ksize=3);gy=cv2.Sobel(sd,cv2.CV_32F,0,1,ksize=3);g=np.sqrt(gx*gx+gy*gy)+1e-6;s=np.clip(1-np.clip(sd,0,None)/RR[0],0,.995);k=(RR[1]/RR[0])*s/np.sqrt(1-s*s);q=np.minimum(g/np.percentile(g[b>0],60),1.);n=np.stack([-gx/g*k*q,gy/g*k*q,np.ones_like(k)],-1);return n/np.linalg.norm(n,axis=-1,keepdims=True),b
def caja_luz(n,L,wa,wb,s):
    L=np.array(L,float);L/=np.linalg.norm(L);t1=np.cross((0,1,0),L);t1/=np.linalg.norm(t1);t2=np.cross(L,t1);r=2*n[...,2:3]*n-np.array((0,0,1.));c=np.maximum(r@L,1e-3);a,b=(r@t1)/c,(r@t2)/c;f=lambda x,q:np.clip((q-np.abs(x))/s+.5,0,1);return (f(a,wa)*f(b,wb)*(r@L>0)).astype(np.float32)
for m,_,_ in capasT():
    n,b=nor(m);H=caja_luz(n,(-.46,.60,.66),.42,.62,.12)+.35*caja_luz(n,(.70,-.05,.72),.12,.60,.12);H=cv2.GaussianBlur(H,(0,0),1.6)*b;R=R+(1-R)*np.clip(cv2.resize(H,(w,h),interpolation=cv2.INTER_AREA)[...,None]*.8,0,.9)
P=cv2.resize(cv2.imread(N7+'/Fon2.png'),(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255;K=(I!=par).astype(np.float32);K=cv2.GaussianBlur(cv2.dilate(K,np.ones((3,3))),(0,0),.9);G=lambda z,s:cv2.GaussianBlur(z,(0,0),s);kw=(I==par).astype(np.float32);ko=cv2.erode(kw,np.ones((5,5)))
S=G((R/np.maximum(P,.03)).mean(-1)*ko,5*esc)/np.maximum(G(ko,5*esc),1e-3);S=np.where(G(ko,5*esc)>.02,S,1.);S=np.clip(S/np.median(S[:int(170*esc)]),.25,1.0)[...,None]
W_,H_=2160,3840;base=cv2.resize(cv2.imread(N7+'/Fon.png'),(W_,int(H_*1.0)),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255;f=W_/w
for q,(a,b,yt) in enumerate(((225,790,140*2),(935,1500,140*2)),1):
    ya,yb=int(a*esc),int(b*esc);hh=int((yb-ya)*f);r=lambda z:cv2.resize(z[ya:yb],(W_,hh),interpolation=cv2.INTER_CUBIC);C=base.copy();k=r(K)[...,None].clip(0,1);s=r(S[...,0])[...,None];d=np.minimum(np.arange(hh),np.arange(hh)[::-1])[:,None,None];s=1-(1-s)*np.clip(d/60,0,1);C[yt:yt+hh]=C[yt:yt+hh]*s*(1-k)+r(R)*k;cv2.imwrite(f'{O}fondo{q}.jpg',(C*255+.5).clip(0,255).astype(np.uint8),[1,94]);print('fondo',q,'título en y',yt/2,'a',(yt+hh)/2)
