import cv2,numpy as np
from tienda import lin,srgb
e=cv2.imread('mk/gloria_c.png')[...,::-1];a=lin(e.astype('f4')/255);H,W=a.shape[:2];l=a@np.array([.2126,.7152,.0722],'f4');sat=(a.max(2)-a.min(2))/(a.max(2)+.02);B=lambda x,s:cv2.GaussianBlur(x.astype('f4'),(0,0),s)
Y,X=np.mgrid[0:H,0:W];yb=int(H*(1-1.24/2.52));print('cambio de color en',yb)
lim=np.where(Y<yb,1408,1306);vale=(X>40)&(X<lim);rojo=(sat>.62)&(a[...,0]>.02);flor=B(rojo,6)>.25
C,_=cv2.findContours((cv2.morphologyEx(flor.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((61,61),np.uint8))),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);c=max(C,key=cv2.contourArea);fl=np.zeros((H,W),np.uint8);cv2.drawContours(fl,[c],-1,1,-1);fl=fl>0
# blanco y oscuro de cada zona
KK=6;pq=lambda v:cv2.resize(v.astype('f4'),(W//KK,H//KK),interpolation=cv2.INTER_AREA);gr=lambda v:cv2.resize(v,(W,H),interpolation=cv2.INTER_LINEAR)
def rellena(v,m,ss=(5,10,20,43)):
    """media de las muestras; donde faltan, usa las de más lejos (a un sexto del tamaño)"""
    m=m.astype('f4');v3=v if v.ndim==3 else v[...,None];n0=pq(v3*m[...,None]).reshape(H//KK,W//KK,-1);d0=pq(m);o=None
    for s_ in ss[::-1]:
        d=B(d0,s_)[...,None];n=B(n0,s_).reshape(n0.shape);q=n/np.maximum(d,1e-7);w=np.clip(d/.06,0,1);o=q if o is None else o*(1-w)+q*w
    r=gr(o);return r if v.ndim==3 else r.reshape(H,W)
xs=np.array([0,60,180,300,420,700,1000,1140,1260,1400]);ws=np.array([170,176,196,191,187,150,112,94,103,106])/255.
Wf=np.broadcast_to(np.interp(np.arange(W),xs,lin(ws)),(H,W)).astype('f4').copy();Nf=Wf*.035
for it in range(6):
    q=(l-Nf)/np.maximum(Wf-Nf,.01);mb=(q>.60)&vale&~fl;mn=(q<.36)&vale&~fl;Wf=rellena(l,mb);Nf=np.minimum(rellena(l,mn,(3,6,15,33)),Wf*.6)
Wc=rellena(a,mb);Nc=np.minimum(rellena(a,mn,(3,6,15,33)),Wc*.6);t=np.clip((a-Nc)/np.maximum(Wc-Nc,.01),-.05,1.15)
nav=lin(np.array([24,22,47],'f4')/255);bl=lin(np.array([240,240,236],'f4')/255);tl=t@np.array([.2126,.7152,.0722],'f4')
# lo que no es la flor va de oscuro a blanco, sin color raro de los reflejos
u=np.clip((B(tl,1.4)-.18)/.62,0,1)[...,None];plano=nav*(1-u)+bl*u
# flor y vaca: con su color, sin velo
f=np.clip(t,0,None);lf=(f@np.array([.2126,.7152,.0722],'f4'))[...,None];f=np.clip(lf+(f-lf)*1.12,0,None);fr=nav*.25*(1-np.clip(lf*8,0,1))+f*bl*1.12
m=B(cv2.dilate(fl.astype('f4'),np.ones((5,5))),2.2)[...,None];o=plano*(1-m)+np.clip(fr,0,.92)*m
# orillas que no se ven en la foto
base=np.where(Y[...,None]<yb,bl,nav);iz=np.clip((X-58)/14.,0,1)[...,None];de=1-np.clip((X-lim+6)/8.,0,1)[...,None];v=iz*de
o=base*(1-v)+o*v
# letras que el reflejo de la lata dejó mordidas: se completan por sus propios bordes
def pinta(P,c):
    m_=np.zeros((H,W),np.uint8);cv2.fillPoly(m_,[np.round(np.array(P,float)*16).astype(np.int32)],255,cv2.LINE_AA,4);m_=cv2.GaussianBlur(m_.astype('f4')/255,(0,0),1.1)[...,None];o[:]=o*(1-m_)+c*m_
pinta([(421,80),(505,80),(503,335),(564,319),(565,386),(421,425)],nav)
pinta([(335,96),(352,102),(366,111),(378,124),(386,141),(390,165),(390,207),(335,209)],nav);pinta([(335,252),(396,246),(396,417),(380,430),(335,440)],nav)
pinta([(620,92),(600,101),(585,113),(573,130),(563,153),(555,188),(552,222),(553,250),(558,280),(568,309),(583,334),(600,351),(620,360)],nav)
def tapa(x0,y0,x1,y1): o[y0:y1,x0:x1]=np.where(Y[y0:y1,x0:x1,None]<yb,bl,nav)
tapa(0,1100,240,H);tapa(60,0,330,66);tapa(1080,0,W,66);tapa(1260,480,W,yb);tapa(1390,0,W,330);tapa(0,0,W,22);tapa(0,H-26,W,H);tapa(1240,1180,W,H);tapa(170,yb+90,330,1100) if 0 else None
cv2.imwrite('mk/gloria_l.png',np.clip(srgb(o)[...,::-1]*255,0,255).astype(np.uint8))
# etiqueta completa alrededor de la lata
am=73.;w3=int(W*180/am);b=np.zeros((H,w3,3),'f4');b[:yb]=bl;b[yb:]=nav;x0=(w3-W)//2;b[:,x0:x0+W]=o;b=cv2.resize(b,None,fx=.62,fy=.62,interpolation=cv2.INTER_AREA);cv2.imwrite('tx/gloria_f.png',np.clip(srgb(b)[...,::-1]*255+.5,0,255).astype(np.uint8));print(b.shape)
