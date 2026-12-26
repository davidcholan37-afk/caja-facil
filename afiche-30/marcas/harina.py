# cara de adelante de la bolsa de harina: se estira entre sus cuatro bordes y se empareja la luz del papel
import cv2,numpy as np
from tienda import lin,srgb
from luz import med,campo
a=lin(cv2.imread('fo/harina.png')[...,::-1].astype('f4')/255);H,W=a.shape[:2]
ar=[(205,306),(500,303),(800,300),(1100,300),(1302,300)];ab=[(385,1885),(500,1871),(700,1855),(900,1835),(1100,1805),(1236,1784)]
iz=[(205,306),(214,500),(236,700),(258,900),(276,1100),(288,1320),(306,1500),(344,1700),(385,1885)];de=[(1302,300),(1300,500),(1292,700),(1284,900),(1280,1100),(1272,1250),(1252,1350),(1247,1500),(1256,1650),(1236,1784)]
def cur(P,n):
    P=np.array(P,float);t=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))];t/=t[-1];u=np.linspace(0,1,n);q=np.stack([np.interp(u,t,P[:,0]),np.interp(u,t,P[:,1])],-1);k=np.hanning(n//10*2+1);k/=k.sum();p=len(k)//2
    s=np.stack([np.convolve(np.r_[2*c[0]-c[p:0:-1],c,2*c[-1]-c[-2:-p-2:-1]],k,'valid') for c in q.T],-1);s[0]=q[0];s[-1]=q[-1];return s
w,h=1000,1560;T,Bo,I_,D=cur(ar,w),cur(ab,w),cur(iz,h),cur(de,h);u=np.linspace(0,1,w)[None,:,None]
# la foto está tomada desde arriba: lo de abajo se ve más chico
k=.80;v0=np.linspace(0,1,h);v=(v0*k/(1-v0*(1-k)));v=v0*(1-.55)+v*.55;vi=np.clip(v*(h-1),0,h-1.001);j=vi.astype(int);f=(vi-j)[:,None];I_=I_[j]*(1-f)+I_[j+1]*f;D=D[j]*(1-f)+D[j+1]*f;v=v[:,None,None]
P=(1-v)*T[None]+v*Bo[None]+(1-u)*I_[:,None]+u*D[:,None]-((1-u)*(1-v)*T[0]+u*(1-v)*T[-1]+(1-u)*v*Bo[0]+u*v*Bo[-1]);P=P.astype('f4')
bl=[(545,390,8),(620,520,8),(860,520,8),(620,660,8),(1040,540,6),(340,730,10),(700,715,10),(1195,650,8),(1190,860,10),(340,960,10),(480,1020,12),(1080,960,12),(1120,1180,14),(450,1200,14),(470,1370,10),(1150,1320,12),(1190,1550,14),(480,1680,16),(700,1680,16),(1120,1650,16),(560,1800,14),(1050,1760,12),(420,1500,10)]
Q=[(x,y,np.maximum(med(a,(x,y,r)),1e-3)) for x,y,r in bl];q=np.array([p[2] for p in Q]);co=np.median(q/(q@np.array([.2126,.7152,.0722]))[:,None],0)**.75;c=campo(Q,(H,W),.16)
y=a/(c[...,None]*co.astype('f4'))*.78;l=(y@np.array([.2126,.7152,.0722],'f4'))[...,None];y=np.clip(l+(y-l)*1.18,0,None);y=np.where(y>.78,.78+(1-np.exp(-(y-.78)/.18))*.14,y);y=np.clip(y-.004,0,None)
e=cv2.remap(srgb(y).astype('f4'),P[...,0],P[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);cv2.imwrite('mk/harina_c.png',np.clip(e[...,::-1]*255,0,255).astype(np.uint8))
# esquina de arriba tapada por otra bolsa: el cuadriculado se repite cada 140 px y el celeste es liso
o=e.copy();yy,xx=np.mgrid[0:h,0:w].astype('f4')
m=np.zeros((h,w),'f4');cv2.fillPoly(m,[np.array([(505,-5),(786,-5),(786,126),(505,126)])],1.);m=cv2.GaussianBlur(m,(0,0),2)*(xx<787);src=np.roll(e,-140,0);o=o*(1-m[...,None])+src*m[...,None]
ce=np.median(e[60:115,905:955].reshape(-1,3),0);ru=cv2.GaussianBlur(np.random.default_rng(1).normal(0,1,(h,w)).astype('f4'),(0,0),1.2)*.012+cv2.GaussianBlur(np.random.default_rng(2).normal(0,1,(h,w)).astype('f4'),(0,0),25)*.35
m=np.zeros((h,w),'f4');cv2.fillPoly(m,[np.array([(787,-5),(1005,-5),(1005,30),(905,34),(880,96),(787,150)])],1.);m2=cv2.GaussianBlur(m,(0,0),7);m2=np.where(xx<787,0,np.where(xx<800,np.maximum(m2,m),m2));o=o*(1-m2[...,None])+np.clip(ce+ru[...,None]*.5,0,1)*m2[...,None]
# pliegue oscuro de abajo a la izquierda, más claro
l=cv2.GaussianBlur(o@np.array([.3,.6,.1],'f4'),(0,0),14);k=np.clip(.80/np.maximum(l,.2),1,2.6);z=np.clip((150-xx)/90,0,1)*np.clip((yy-1090)/40,0,1);k=1+(k-1)*z*.85;g=o.mean(2,keepdims=True);o=(o*(1-.6*z[...,None])+g*np.array([1.01,1.,.965],'f4')*.6*z[...,None])*k[...,None]
o=np.clip(o,0,1);cv2.imwrite('mk/harina_c.png',(o[...,::-1]*255+.5).astype(np.uint8))
