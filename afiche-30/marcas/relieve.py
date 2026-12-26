# de recorte a objeto: cada foto se vuelve una pieza con volumen, para que le caigan la luz y las sombras de la canasta
import sys,os
N3='/home/claude/work/afs/n3';sys.path.insert(0,N3);N4='/home/claude/work/afs/n4';_c=os.getcwd();os.chdir(N3)
from peru import *
import cv2
from scipy.ndimage import distance_transform_edt as edt,map_coordinates
os.chdir(N3)   # las texturas de la escena se leen desde ahí
LI=lambda f:np.where(f<=.04045,f/12.92,((f+.055)/1.055)**2.4).astype(np.float32)
_rz={}
def tex_foto(n,im,rug=.42,f0=.022):
    """im BGR uint8 -> material con esa foto"""
    if n not in _rz: _rz[n]=len(TEX);TEX.append(LI(im[...,::-1].astype(np.float32)/255))
    return mat('f_'+n,rug,f0,tex=_rz[n])
def relieve(n,alto,d,forma='bolsa',paso=None,rug=.42,f0=.022,k_=1.,archivo=None):
    """alto en unidades de la escena; d = grosor; origen abajo al centro"""
    I=cv2.imread(archivo or f'{N4}/pr/{n}.png',-1);im=I[...,:3];a=I[...,3].astype(np.float32)/255;H,W=a.shape;e=alto/H;m=tex_foto(n,im,rug,f0)
    D=edt(a>.5)-edt(a<=.5);D=cv2.GaussianBlur(D.astype(np.float32),(0,0),1.0)
    s=paso or max(W,H)/210.;nx,ny=int(W/s)+2,int(H/s)+2;xs=np.linspace(0,W-1,nx);ys=np.linspace(0,H-1,ny);X,Y=np.meshgrid(xs,ys,indexing='ij');mu=lambda q,X,Y:map_coordinates(q,[Y,X],order=1,mode='constant',cval=-9.)
    # bordes izquierdo y derecho de cada fila
    b=a>.5;fi=np.where(b.any(1))[0];y0,y1=fi[0],fi[-1];xl=np.full(H,W/2.);xr=np.full(H,W/2.)
    for y in fi: q=np.where(b[y])[0];xl[y],xr[y]=q[0],q[-1]
    xl[:y0]=xl[y0];xr[:y0]=xr[y0];xl[y1:]=xl[y1];xr[y1:]=xr[y1];g=lambda v:cv2.GaussianBlur(v.reshape(-1,1).astype(np.float32),(1,0),0,sigmaX=.1,sigmaY=H*.012,borderType=cv2.BORDER_REPLICATE).ravel() if 0 else np.convolve(np.r_[[v[0]]*30,v,[v[-1]]*30],np.hanning(41)/np.hanning(41).sum(),'same')[30:-30]
    xl,xr=g(xl),g(xr)
    def alt(X,Y):
        yy=np.clip(Y,0,H-1);L=np.interp(yy,np.arange(H),xl);R=np.interp(yy,np.arange(H),xr);u=np.clip((X-L)/np.maximum(R-L,1),0,1);v=np.clip((Y-y0)/(y1-y0),0,1);c=np.clip(1-np.abs(2*u-1)**2,0,1)
        if forma=='bolsa': vi=np.clip((v-.05)/.90,0,1);return d/2*np.clip(1-np.abs(2*u-1)**3.,0,1)**.62*np.clip(1-np.abs(2*vi-1)**3.4,0,1)**.58+.03
        if forma=='parada': return d/2*np.clip(1-np.abs(2*u-1)**2.6,0,1)**.6*np.clip(1-((1-v)/.96)**2.4,0,1)**.7+.04   # se para sola: gorda abajo y plana arriba
        if forma=='cil': return np.maximum(R-L,1)*e/2*np.sqrt(c)*k_+.02
        if forma=='caja': s_=np.maximum(mu(D,X,Y),0)*e;r=.35;q=np.clip(s_/r,0,1);return r*np.sqrt(np.clip(1-(1-q)**2,0,1))+.01
        return d/2*np.sqrt(np.clip(np.maximum(mu(D,X,Y),0)*e/.5,0,1))+.02
    F=mu(D,X,Y)-.2;Z=alt(X,Y)
    # triángulos cortados justo en el contorno
    V=[];T=[];ix=-np.ones((nx,ny),int);A_={}
    for i,j in zip(*np.where(F>0)): ix[i,j]=len(V);V.append((X[i,j],Y[i,j]))
    def corte(p,q):
        k=(p,q) if p<q else (q,p)
        if k not in A_: f0_,f1_=F[k[0]],F[k[1]];t=f0_/(f0_-f1_);A_[k]=len(V);V.append((X[k[0]]*(1-t)+X[k[1]]*t,Y[k[0]]*(1-t)+Y[k[1]]*t))
        return A_[k]
    ce=(F[:-1,:-1]>0)|(F[1:,:-1]>0)|(F[1:,1:]>0)|(F[:-1,1:]>0)
    for i,j in zip(*np.where(ce)):
        E=[(i,j),(i+1,j),(i+1,j+1),(i,j+1)];P=[]
        for a_,b_ in zip(E,E[1:]+E[:1]):
            if F[a_]>0: P.append(ix[a_])
            if (F[a_]>0)!=(F[b_]>0): P.append(corte(a_,b_))
        for k in range(1,len(P)-1): T.append((P[0],P[k],P[k+1]))
    V=np.array(V);T=np.array(T);z=alt(V[:,0],V[:,1]);h=1.5;zx=(alt(V[:,0]+h,V[:,1])-alt(V[:,0]-h,V[:,1]))/(2*h*e);zy=(alt(V[:,0],V[:,1]+h)-alt(V[:,0],V[:,1]-h))/(2*h*e);q_=.55 if forma in ('bolsa','parada') else .8;zx=np.clip(zx*q_,-1.1,1.1);zy=np.clip(zy*q_,-.9,.9)
    N=nrm(np.stack([-zx,zy,np.ones(len(V))],-1));uv=np.stack([V[:,0]/(W-1),V[:,1]/(H-1)],-1);P=np.stack([(V[:,0]-W/2)*e,(y1-V[:,1])*e,z],-1)
    q=Pieza();c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])[:,2]
    if np.median(c)<0: T=T[:,::-1]
    q.tri(P,T,N,(1,1,1),m,uv);B_=P*np.array([1,1,-.35])-np.array([0,0,.02]);q.tri(B_,T[:,::-1],N*np.array([1,1,-1]),(1,1,1),m,uv);q.ancho=W*e;return q
def frustum(alto,t=.783,h=1.961,r=.22):
    """caja del panetón, con sus medidas y las caras de la foto"""
    e=alto/h;im={k:cv2.imread(f'{N4}/mk/pan_{k}.png') for k in ('frente','izq','arriba')};q=Pieza();n=60;s=np.sin(np.linspace(-pi/2,pi/2,n))
    def base(U,V,n1): return U,V
    H=np.array([1,h/2,1.])*e
    for eje,sg,ui,vi,k in ((2,1,0,1,'frente'),(0,-1,2,1,'izq'),(1,1,0,2,'arriba'),(0,1,2,1,'x'),(2,-1,0,1,'z')):
        a,b=np.meshgrid(s,s,indexing='ij');P=np.zeros((n,n,3));P[...,ui]=a*H[ui];P[...,vi]=b*H[vi];P[...,eje]=sg*H[eje];C=np.clip(P,-(H-r),H-r);D=P-C;D/=np.maximum(np.linalg.norm(D,axis=-1,keepdims=True),1e-9);Q=C+D*r;f=1+(t-1)*(Q[...,1:2]/(h*e)+.5);Q[...,[0,2]]*=f
        U=a*.5+.5;Vv=b*.5+.5
        if k in im:
            if k=='arriba': uv=np.stack([U,Vv],-1)
            else: w=1+(t-1)*Vv;uv=np.stack([.5+(U-.5)*w,1-Vv],-1)
            m=tex_foto('pan_'+k,im[k],.34,.03);c=(1,1,1)
        else: uv=None;m=mat('panlado',.62,.018);c=(.0,.225,.235)
        fl=np.dot(np.cross(np.eye(3)[ui],np.eye(3)[vi]),np.eye(3)[eje])*sg<0
        if fl: q.pon(Q[::-1],c,m,uv=None if uv is None else uv[::-1])
        else: q.pon(Q,c,m,uv=uv)
    # cinta para cargarla
    A=np.linspace(0,1,60);C=np.stack([(A-.5)*1.02*e,h*e/2+.62*e*np.sin(pi*A)**.8,0*A],-1);W_=np.stack([.75*np.cos(pi*A),.75*np.sin(pi*A),.66*np.ones_like(A)],-1);c=cinta(C,W_,np.full(60,.11*e),.03,(.0,.20,.26),'raso');q.suma(c)
    return q.mueve(None,(0,h*e/2,0))
def gloria(alto): # lata entera con la etiqueta desenrollada
    im=cv2.imread(f'{N4}/tx/gloria_f.png');tex_foto('gloria',im,.26,.04);r=alto/2.52*1.0;q=Pieza();h=alto
    q.suma(giro_([(r,.26),(r,h-.26)],220,m='f_gloria',uvh=(.26,h-.26)))
    q.suma(giro_(suave([(0,.14),(r*.86,.14),(r*.93,.02),(r*1.0,0),(r*1.03,.08),(r*1.028,.20),(r*.995,.30)],60),140,HOJ,'lata'));q.suma(giro_(suave([(r*.995,h-.30),(r*1.028,h-.22),(r*1.03,h-.07),(r*1.0,h),(r*.95,h-.03),(r*.93,h-.17),(r*.82,h-.17),(r*.80,h-.13),(r*.72,h-.13),(r*.70,h-.17),(0,h-.17)],110),140,HOJ,'lata'));return q
