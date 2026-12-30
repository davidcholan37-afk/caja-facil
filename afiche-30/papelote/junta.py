# junta las tres fotos, la hoja blanca del logo y el marco con focos; y parte todo en 8 hojas A4 echadas.
# Uso: python3 junta.py A.png B.png C.png D.png escala salida   (escala 1 = 2480 px de ancho)
import sys,json,cv2,numpy as np
fA,fB,fC,fD=sys.argv[1:5];e=float(sys.argv[5]);sal=sys.argv[6];W,H=int(2480*e),int(3435*e);FI=858.75*e;q=lambda f,w,h:cv2.resize(cv2.imread(f),(int(w),int(h)),interpolation=cv2.INTER_AREA if cv2.imread(f).shape[1]>w else cv2.INTER_CUBIC).astype(np.float32)
o=np.zeros((H,W,3),np.float32);y3=int(round(3*FI));o[:y3]=q(fA,W,y3);f1=int(round(FI));m=W//2;o[:f1,m:]=q(fB,W-m,f1);o[y3:,:m]=q(fC,m,H-y3);o[y3:,m:]=q(fD,W-m,H-y3)
LE=json.load(open('focos.json')) if len(sys.argv)>7 else []
if LE:                                                     # la puntita del pie de la R pasaba medio milímetro a la hoja de al lado
    wv=int(4*e)+2;ya,yb=int(1580*e),int(1665*e);o[ya:yb,m:m+wv]=o[ya:yb,m+wv+2:m+2*wv+2]
# marco de marquesina: franja granate con filo dorado y focos prendidos
g=58*e;Y,X=np.mgrid[0:H,0:W].astype(np.float32);d=np.minimum(np.minimum(X,W-1-X),np.minimum(Y,H-1-Y));s=np.clip(g-d,0,1)[...,None]
som=np.exp(-np.clip(d-g,0,None)/(13*e))[...,None]*.42*(d>g)[...,None];o*=1-som                                    # sombra del marco sobre el dibujo
t=np.clip(d/g,0,1);cur=np.clip(np.sin(t*np.pi),0,1)**.6;base=np.stack([14+16*cur,8+8*cur,62+62*cur],-1);o=o*(1-s)+base*s
for a,b in ((0,5.5),(52.5,58)):                                                                                       # filos dorados
    k=(np.clip(d-a*e+.5,0,1)*np.clip(b*e-d+.5,0,1))[...,None];o=o*(1-k)+np.array((40,170,242),np.float32)*(1+.18*np.sin((X+Y)/(37*e)))[...,None]*k
c=g/2;N1,N2=24,32;P=[(c+i*(W-2*c)/(N1-1),y) for i in range(N1) for y in (c,H-c)]+[(x,c+j*(H-2*c)/(N2-1)) for j in range(1,N2-1) for x in (c,W-c)]
R=int(92*e);yy,xx=np.mgrid[-R:R+1,-R:R+1].astype(np.float32);r=np.hypot(xx,yy)/e
halo=np.exp(-(r/27)**2)*.80+np.exp(-(r/56)**2)*.26;foco=np.clip((19.5-r)*e+.5,0,1);cas=np.clip((23.5-r)*e+.5,0,1);cas2=np.clip((27-r)*e+.5,0,1);halo2=np.exp(-(r/33)**2)*.62
nuc=np.exp(-(np.hypot(xx/e+4,yy/e+5)/12.5)**2)[...,None];cb=np.array((120,222,255),np.float32)*(1-nuc)+np.array((255,255,255),np.float32)*nuc
# los de adentro de las letras: portalámpara naranja oscuro y un poco más de resplandor
for x,y,le in [(x,y,0) for x,y in P]+[(x*e,y*e,1) for x,y in LE]:
    xi,yi=int(round(x)),int(round(y));xa,ya,xb,yb=max(0,xi-R),max(0,yi-R),min(W,xi+R+1),min(H,yi+R+1);S=(slice(ya-yi+R,yb-yi+R),slice(xa-xi+R,xb-xi+R));z=o[ya:yb,xa:xb]
    h=(halo2 if le else halo)[S][...,None];Cs=(cas2 if le else cas)[S][...,None];z=z*(1-Cs)+np.array((6,52,138) if le else (20,90,150),np.float32)*Cs;z=255-(255-z)*(1-h*np.array((.30,.70,1.),np.float32));k=foco[S][...,None];o[ya:yb,xa:xb]=z*(1-k)+cb[S]*k
o=o.clip(0,255).astype(np.uint8);cv2.imwrite(sal,o);print(o.shape)
