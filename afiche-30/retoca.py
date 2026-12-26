# dos retoques sobre los datos del dibujo: el brillo de la botella sin puntitos, y el café y el chocolate sin velo (barniz mate)
import cv2,numpy as np,sys
from taller import revela
def ids(A,px): return [int(round(A[y,x,11])) for x,y in px]
def alisa(D,A,idv,s=3.2):
    """brillo de la botella: los puntitos blancos se juntan en un brillo parejo"""
    M=(np.round(A[...,11]).astype(int)==idv);ys,xs=np.where(M);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;R=D[y0:y1,x0:x1].astype(np.float32);m=M[y0:y1,x0:x1].astype(np.float32);l=R@np.array([.2126,.7152,.0722],np.float32);k=int(s*9)|1
    Z=np.where(m[...,None]>0,R,R[m>0].mean(0));Z=np.stack([cv2.medianBlur(Z[...,c].copy(),5) for c in range(3)],-1);t=int(s*16)|1;fondo=cv2.GaussianBlur(cv2.morphologyEx(Z,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(t,t))),(0,0),s);b=np.clip(R-fondo-.02,0,2.);w=cv2.GaussianBlur(m,(0,0),s)+1e-6;b2=cv2.GaussianBlur(b*m[...,None],(0,0),s)/w[...,None];base=np.minimum(R,fondo+.02);N=base+b2;a=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3),np.uint8)),(0,0),.8)*m;D[y0:y1,x0:x1]=R*(1-a[...,None])+N*a[...,None];return D
def mate(D,A,idm,q=.62):
    """quita parte del reflejo parejo que aclara lo oscuro: D = luz*color + velo"""
    M=np.round(A[...,11]).astype(int)==idm;d=D[M].mean(-1);a=A[...,7:10][M].mean(-1);s=np.polyfit(a,d,1);E=max(s[0],.3);S=np.clip(D-A[...,7:10]*E,0,None);v=float(np.percentile(S[M].mean(-1),30));print('velo %.3f luz %.2f'%(v,E));N=np.clip(D-q*np.minimum(S,v*1.6),0,None);D[M]=N[M];return D
if __name__=='__main__':
    b,sal,esc=sys.argv[1],sys.argv[2],sys.argv[3];D=np.load(b+'.npy').astype(np.float32).copy();H,W=D.shape[:2];A=np.fromfile(b+'.raw','f4').reshape(H,W,12);P=eval(esc);i=ids(A,P);print('materiales',i);D=alisa(D,A,i[0],float(sys.argv[4]) if len(sys.argv)>4 else 3.2);D=mate(D,A,i[1]);D=mate(D,A,i[2]);im=np.clip(revela(D,1.28),0,1);cv2.imwrite(sal,(im[...,::-1]*255+.5).astype(np.uint8))
