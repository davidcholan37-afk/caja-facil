# desenrolla la etiqueta de la lata: cámara y cilindro ajustados a los bordes que se ven en la foto
import cv2,numpy as np,math,sys
from scipy.optimize import least_squares
from tienda import lin,srgb
a=cv2.imread('fo/gloria.png');L=cv2.GaussianBlur(a.astype('f4').mean(2),(0,0),2.2);G=np.gradient(L,axis=0);Gx=np.gradient(L,axis=1)
def busca(P,s,r=16):
    """borde más marcado cerca de la curva P; s = signo del cambio hacia abajo"""
    P=np.array(P,float);xs=np.arange(P[0,0],P[-1,0]+1,14);ys=np.interp(xs,P[:,0],P[:,1]);o=[]
    for x,y in zip(xs,ys): v=s*G[int(y)-r:int(y)+r+1,int(x)];j=int(np.argmax(v));o.append((x,int(y)-r+j,v[j]))
    o=np.array(o);return o[o[:,2]>np.median(o[:,2])*.35][:,:2]
med=np.vstack([busca([(195,1064),(250,1082),(300,1090),(400,1098)],-1,10),busca([(965,1067),(1050,1048),(1100,1030),(1145,1012)],-1,10)])
arr=busca([(150,322),(200,300),(250,281),(300,268),(400,250),(500,241),(600,236),(700,235),(800,239),(900,249),(1000,268),(1060,286),(1110,310)],1,14)
aba=busca([(275,1728),(300,1755),(350,1782),(400,1806),(450,1820),(500,1831),(600,1841),(700,1837),(800,1822),(900,1796),(1000,1752),(1050,1722)],1,16)
iz=np.array([(125,360),(133,450),(142,550),(151,650),(160,760),(169,860),(178,970),(194,1160),(203,1260),(212,1360),(221,1460),(230,1560)],float);de=np.array([(1153,360),(1154,450),(1154,550),(1154,650),(1154,760),(1153,860),(1153,970)],float)
# modelo: cilindro de radio 1 y alto H (tb = alto del cambio de color), cámara con giro y distancia
def proy(p,th,y):
    f,D,hc,rx,ry,rz,cx,cy,H,tb=p;X=np.stack([np.sin(th),y-hc,np.cos(th)],-1);X=X-np.array([0,0,D]);cxr,sxr=math.cos(rx),math.sin(rx);cyr,syr=math.cos(ry),math.sin(ry);cz,sz=math.cos(rz),math.sin(rz)
    R=np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[1,0,0],[0,cxr,-sxr],[0,sxr,cxr]])@np.array([[cyr,0,syr],[0,1,0],[-syr,0,cyr]]);q=X@R.T;return np.stack([cx-f*q[...,0]/q[...,2],cy+f*q[...,1]/q[...,2]],-1)
T=np.linspace(-1.5,1.5,241)
def res(p):
    H,tb=p[8],p[9];r=[]
    for P,y in ((arr,H),(med,tb),(aba,0.)):
        q=proy(p,T,np.full_like(T,y));o=np.argsort(q[:,0]);r.append(np.interp(P[:,0],q[o,0],q[o,1])-P[:,1])
    Y=np.linspace(0,H,25);th,yy=np.meshgrid(np.linspace(-1.55,1.55,121),Y,indexing='ij');q=proy(p,th,yy);xi=q[...,0].min(0);yi=q[q[...,0].argmin(0),np.arange(25),1];xd=q[...,0].max(0);yd=q[q[...,0].argmax(0),np.arange(25),1]
    r.append(np.interp(iz[:,1],yi[::-1],xi[::-1])-iz[:,0]);r.append(np.interp(de[:,1],yd[::-1],xd[::-1])-de[:,0]);return np.concatenate(r)
p0=np.array([1500,3.2,1.6,-.05,0,.03,650,1000,2.6,1.3]);best=None
for D in (2.8,3.5,4.5,6.):
    for rx in (-.15,0.,.15):
        q=p0.copy();q[0]=470*D;q[1]=D;q[3]=rx
        try: s=least_squares(res,q,loss='soft_l1',f_scale=3,x_scale=[300,1,.5,.1,.1,.05,100,100,.5,.3],max_nfev=400)
        except Exception as e: continue
        if best is None or s.cost<best.cost: best=s
p=best.x;r=res(p);print('ajuste',np.round(p,3),'error medio %.2f px, max %.1f'%(np.abs(r).mean(),np.abs(r).max()),len(arr),len(med),len(aba));np.save('mk/gloria_p.npy',p)
if __name__=='__main__':
    H=p[8];am=math.acos(1/p[1])*.985;W=1500;hh=int(W/(2*am)*H);th=np.linspace(-am,am,W);y=np.linspace(H,0,hh);TH,Y=np.meshgrid(th,y);q=proy(p,TH,Y).astype('f4');e=cv2.remap(a,q[...,0],q[...,1],cv2.INTER_CUBIC);cv2.imwrite('mk/gloria_c.png',e);print('visible ±%.0f°'%math.degrees(am),e.shape)
    v=np.clip(255*(a/255.)**.6,0,255).astype(np.uint8)
    for yy in (H,p[9],0.): cv2.polylines(v,[proy(p,np.linspace(-am,am,90),np.full(90,yy)).astype(np.int32)],False,(0,255,0),3)
    for t in (-am,am): cv2.polylines(v,[proy(p,np.full(9,t),np.linspace(0,H,9)).astype(np.int32)],False,(0,255,255),3)
    v=cv2.resize(v[100:1960,60:1240],None,fx=.75,fy=.75,interpolation=cv2.INTER_AREA);e2=np.clip(255*(e/255.)**.6,0,255).astype(np.uint8);e2=cv2.resize(e2,(int(e2.shape[1]*v.shape[0]/e2.shape[0]),v.shape[0]),interpolation=cv2.INTER_AREA);cv2.imwrite('m5.png',np.hstack([v,e2]))
