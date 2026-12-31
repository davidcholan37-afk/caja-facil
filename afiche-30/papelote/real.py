# «GRAN SORTEO» en 3D de verdad (David: «que se vea más realista»): letra inflada de plástico brillante sobre placa azul con filo blanco, con la misma luz de la canasta
# Uso: python3 real.py escala muestras salida.png
import sys
_a=sys.argv;sys.argv=['x','2','x.png','lilita'];import letras4 as L4;sys.argv=_a
from super2 import *
from letras3 import contornos
import math
E_=2.;mat('bril',.30,.05);mat('brib',.36,.045);mat('azul',.80,.010);mat('azulc',.60,.02);mat('filo',.70,.02)
def paredes(q,m,u,x0,y0,z0,z1,col,mt):
    """solo los costados, siguiendo el contorno"""
    for p in contornos((np.clip(m,0,1)*255).astype(np.uint8),s=2.2,eps=.25):
        p=np.stack([p[:,0]/E_*u+x0,y0-p[:,1]/E_*u],1);d=np.roll(p,-1,0)-p;d/=np.linalg.norm(d,axis=1,keepdims=True);n=np.stack([d[:,1],-d[:,0]],1);na=np.roll(n,1,0);su=(n*na).sum(1)>math.cos(math.radians(38));me=n+na;me/=np.linalg.norm(me,axis=1,keepdims=True)+1e-9
        A=np.where(su[:,None],me,n);B=np.where(np.roll(su,-1)[:,None],np.roll(me,-1,0),n);pb=np.roll(p,-1,0);N_=len(p);z=lambda P,h:np.c_[P,np.full(len(P),h)];V=np.stack([z(p,z0),z(pb,z0),z(pb,z1),z(p,z1)],1).reshape(-1,3);o=lambda M:np.c_[M,np.zeros(len(M))];N=np.stack([o(A),o(B),o(B),o(A)],1).reshape(-1,3);i=4*np.arange(N_)[:,None];q.tri(V,np.concatenate([i+[0,1,2],i+[0,2,3]]),N,col,mt)
def sdf(m,up=3):
    """distancia al borde sin escalones (el borde se busca al triple de tamaño)"""
    r=np.where(m.max(1)>.01)[0];a,b=max(0,r[0]-90),min(m.shape[0],r[-1]+90);b_=(cv2.resize(m[a:b],None,fx=up,fy=up,interpolation=cv2.INTER_CUBIC)>=.5).astype(np.uint8);d=(cv2.distanceTransform(b_,cv2.DIST_L2,5)-cv2.distanceTransform(1-b_,cv2.DIST_L2,5))/(E_*up);o=np.full(m.shape,-60.,np.float32);o[a:b]=cv2.resize(d,(m.shape[1],b-a),interpolation=cv2.INTER_AREA);return o
def inflada(m,prof,cara,canto,R,Rz,paso=2.4,z0=-20.,domo=0.):
    """tapa con el borde redondo (R, Rz en pixeles del afiche) y costados"""
    sd=cv2.GaussianBlur(sdf(m),(0,0),2.0);gx=cv2.Sobel(cv2.GaussianBlur(sd,(0,0),2.2),cv2.CV_32F,1,0,ksize=3);gy=cv2.Sobel(cv2.GaussianBlur(sd,(0,0),2.2),cv2.CV_32F,0,1,ksize=3);g=np.sqrt(gx*gx+gy*gy)+1e-6;gx/=g;gy/=g
    h,w=sd.shape;X,Y=np.meshgrid(np.arange(0,w-1,paso*E_),np.arange(0,h-1,paso*E_));sa=lambda I:cv2.remap(I,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_LINEAR);d=sa(sd);a,c=sa(gx),sa(gy);n=np.sqrt(a*a+c*c)+1e-6;a/=n;c/=n
    ny_,nx_=d.shape;id_=np.arange(ny_*nx_).reshape(ny_,nx_);dn=d>0;ce=dn[:-1,:-1]|dn[1:,:-1]|dn[:-1,1:]|dn[1:,1:];us=np.zeros_like(dn);us[:-1,:-1]|=ce;us[1:,:-1]|=ce;us[:-1,1:]|=ce;us[1:,1:]|=ce
    f=us&(d<=0);PX=X/E_+np.where(f,-d*a,0);PY=Y/E_+np.where(f,-d*c,0);dd=np.clip(d,0,None);s=np.clip(1-dd/R,0,.995);rz=np.sqrt(1-s*s);x0,y0,u=ES.al_mundo(0,-DY_,z0+prof);Z=z0+prof-Rz*u*(1-rz);k=(Rz/R)*s/rz;V=np.stack([x0+PX*u,y0-PY*u,Z],-1);N=np.stack([-a*k,c*k,np.ones_like(k)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True)
    I=np.nonzero(ce);v0,v1,v2,v3=id_[:-1,:-1][I],id_[1:,:-1][I],id_[1:,1:][I],id_[:-1,1:][I];T=np.concatenate([np.stack([v0,v1,v2],1),np.stack([v0,v2,v3],1)]);re=np.full(ny_*nx_,-1);o=np.unique(T);re[o]=np.arange(len(o));q=Pieza();co=cara[1](PX,PY).reshape(-1,3)[o] if callable(cara[1]) else cara[1];q.tri(V.reshape(-1,3)[o],re[T],N.reshape(-1,3)[o],co,cara[0]);paredes(q,m,u,x0,y0,z0-.02,z0+prof-Rz*u*(1-np.sqrt(1-.995**2)),canto[1],canto[0]);return q
def capas():
    e=E_;arco=lambda c,o:(lambda X:c+(o-c)*((X-1240)/1136)**2);m1=L4.palabra('GRAN',2,110,2370,arco(104,176),arco(742,742),16,20);m2=L4.palabra('SORTEO',3,108,2372,arco(928,928),arco(1592,1548),14,20);S=[]
    for m in (m1,m2):
        out,_=L4.dist(m);C=26;q=(out<38+C).astype(np.uint8);q[0]=0;q[-1]=0;din=cv2.distanceTransform(q,cv2.DIST_L2,5)/e;p1=L4.tapa(np.clip((din-C)*e+.5,0,1).astype(np.float32));o1=cv2.distanceTransform((p1<.5).astype(np.uint8),cv2.DIST_L2,5)/e;pl=L4.tapa(np.where(o1<=0,1.,np.clip((11-o1)*e+.5,0,1)).astype(np.float32));S.append((m,p1,pl))
    return S
def armarR():
    f=ES.fondo();f.m=f.m[1:];y=lambda a:a-DY_;q=[rayos('rjS',1240,y(1900),(224,24,38),(166,10,26),30,luz=((255,92,30),1250,.62),giro=.05),f]
    am=lambda X,Y:np.stack([np.ones_like(X),.53-.27*np.clip((Y-1080)/470,0,1)**1.3,.004+0*X],-1)
    for (m,p1,pl),cara,canto in zip(capas(),(('bril',(.84,.85,.88)),('bril',am)),(('brib',(.72,.76,.84)),('brib',(.80,.20,.002)))):
        q.append(inflada(pl,3.0,('filo',(.92,.92,.92)),('azulc',(.006,.035,.30)),8,5,paso=3.));q.append(inflada(p1,3.35,('azul',(.006,.050,.42)),('azulc',(.006,.04,.32)),12,8,paso=3.));q.append(inflada(m,5.8,cara,canto,*( (72,50) if m is not None and cara[1] is not am else (60,44) )))
    r=[estallido(2086,y(1886),354,172,den=.83)];a,_=pon_linea('¡GANA!',y(1886-70),[(9,60)],22.5,18.4,8.0,alto=140,xc=2086,prof=2.7,col=RJ_);q+=giro(r+a,2086,y(1886),5);return q
if __name__=='__main__':
    t=time.time();esc,n,sal=float(sys.argv[1]),int(sys.argv[2]),sys.argv[3];w_,h_=2480,1717;q=armarR();cam=ES.recorte(0,-DY_,w_,h_);w,h=int(w_*esc),int(h_*esc);b=N7+'/d/'+sal[:-4];escena(q,cam,ES.luces(),ES.AM2,TEX,b+'.bin');print('armado %.0f s, u=%.4f'%(time.time()-t,ES.al_mundo(0,0,-15)[2]),sum(len(m[1]) for p in q for m in p.m),flush=True)
    A_=traza(b+'.bin',w,h,n,7,1,b+'.raw');D=limpia(A_);np.save(b+'_id.npy',A_[...,11].astype('f4'));im=np.clip(revela(D,1.34),0,1);cv2.imwrite(f'{N7}/{sal}',(im[...,::-1]*255+.5).astype(np.uint8));print('%.0f s'%(time.time()-t),w,h);os.remove(b+'.bin')
