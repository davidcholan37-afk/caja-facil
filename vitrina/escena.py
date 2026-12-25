# escena del afiche para la vitrina: las tres canastas de arriba, enteras, sobre una mesa limpia, con la cinta debajo
import cv2,numpy as np
F=cv2.imread('fondo.png');W=2480
AT,MESA,FIN=1717,1717,1862                       # borde de atrás de la mesa y dónde empieza la tira de la cinta
U=[(.944,-.572,151.87,1049.57),(.9465,-.546,904.36,1047.92),(.9464,-.844,1654.48,1049.96)]
def mat(s,g,x,y):
    a=np.radians(g);return np.float64([[s*np.cos(a),-s*np.sin(a),x],[s*np.sin(a),s*np.cos(a),y]])
R=2692                                           # fila de la tira original (mesa+cinta)
tira=F[R:2928].copy();H=FIN+tira.shape[0];S=np.zeros((H,W,3),np.uint8);S[:FIN]=F[:FIN]
# 1) mesa limpia: la madera entre las dos canastas de abajo, estirada a lo ancho (las vetas son horizontales)
p=F[2519:R,1196:1290];p=cv2.resize(p,(94*7,FIN-MESA),interpolation=cv2.INTER_CUBIC);p=np.hstack([p,p[:,::-1]]*3)[:,:W]
luz=cv2.GaussianBlur(p.mean(2).mean(0)[None].astype(np.float32),(0,0),90)[0];p=np.clip(p*(luz.mean()/luz)[None,:,None],0,255)
a=np.zeros((H,W),np.float32);a[MESA:FIN]=1;a=cv2.GaussianBlur(a,(0,0),1.4);a[FIN-6:]=1;a=a[...,None]
T=np.zeros_like(S,np.float32);T[MESA-8:MESA]=p[0];T[MESA:FIN]=p;T[FIN:]=tira
S=S*(1-a)+T*a
# 2) sombra de cada canasta en la mesa y su base completa (la de la canasta de abajo a la izquierda)
pol=np.float32([(253,0),(262,40),(290,112),(316,160),(321,214),(346,246),(420,269),(540,283),(700,287),(830,276),(921,251),(953,212),(975,152),(1010,92),(1029,20),(1034,-6),(985,20),(700,-20),(330,-20)])+[200,2400]-[490,1880]
for s,g,x,y in U:
    A=mat(s,g,x,y);q=cv2.transform(pol[None],A)[0]
    k=np.zeros((H,W),np.uint8);c=q[:16];cx=c[:,0].mean()
    cv2.ellipse(k,(int(cx),int(q[8][1])-14),(int((c[:,0].max()-c[:,0].min())*.40),26),0,0,360,255,-1,cv2.LINE_AA)
    k=cv2.GaussianBlur(k,(0,0),15).astype(np.float32)/255*.62;k[:MESA]=0
    S=S*(1-k[...,None])
    AA=A.copy();o=np.float64([490,1880]);AA[:,2]-=A[:,:2]@o   # de coordenadas de la canasta de abajo a la de arriba
    Z=cv2.warpAffine(F,AA,(W,H),flags=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC)
    k=np.zeros((H,W),np.uint8);cv2.fillPoly(k,[np.round(q*16).astype(np.int32)],255,cv2.LINE_AA,4)
    k=cv2.GaussianBlur(cv2.erode(k,np.ones((5,5),np.uint8)),(0,0),1.5).astype(np.float32)[...,None]/255
    S=S*(1-k)+Z*k
S=np.clip(S,0,255).astype(np.uint8)
# 3) un regalito en cada hueco
box=np.float32([(80,130),(80,266),(188,287),(303,262),(303,124),(262,112),(252,96),(236,92),(214,97),(206,76),(190,69),(170,70),(160,86),(136,92),(128,104),(134,120)])+[200,2400]
for cx,by,s in ((869,1846,1.0),(1622,1846,1.0)):
    A=np.float64([[s,0,cx-s*392],[0,s,by-s*2688]]);q=cv2.transform(box[None],A)[0]
    k=np.zeros((H,W),np.uint8);cv2.ellipse(k,(cx+4,by-22),(128,20),0,0,360,255,-1,cv2.LINE_AA);k=cv2.GaussianBlur(k,(0,0),11).astype(np.float32)[...,None]/255*.6
    S=(S*(1-k)).astype(np.uint8)
    Z=cv2.warpAffine(F,A,(W,H),flags=cv2.INTER_LINEAR);k=np.zeros((H,W),np.uint8);cv2.fillPoly(k,[np.round(q*16).astype(np.int32)],255,cv2.LINE_AA,4)
    k=cv2.GaussianBlur(cv2.erode(k,np.ones((3,3),np.uint8)),(0,0),1.1).astype(np.float32)[...,None]/255
    S=np.clip(S*(1-k)+Z*k,0,255).astype(np.uint8)
S[FIN:]=np.where(np.zeros_like(tira,bool),tira,tira)
cv2.imwrite('vit/escena_v.png',S);print(S.shape)
cv2.imwrite('vit/e1.jpg',cv2.resize(S,None,fx=.42,fy=.42,interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,93])
cv2.imwrite('vit/e2.jpg',S[1560:2098,480:1980],[cv2.IMWRITE_JPEG_QUALITY,92])
