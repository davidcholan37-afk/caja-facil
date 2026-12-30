# junta arriba + abajo + pie. Uso: python3 junta2.py arriba.png abajo.png escala salida [todo.png]
import sys,cv2,numpy as np
a,b,e,sal=sys.argv[1],sys.argv[2],float(sys.argv[3]),sys.argv[4];W,H=int(2480*e),int(3435*e);y=int(round(1717*e));R=lambda I,w,h:cv2.resize(I,(w,h),interpolation=cv2.INTER_AREA if I.shape[1]>w else cv2.INTER_CUBIC)
o=np.vstack([R(cv2.imread(a),W,y),R(cv2.imread(b),W,H-y)]) if b!='-' else R(cv2.imread(a),W,H)
if len(sys.argv)<=5:
  m=W//2;wv=int(4*e)+2;ya,yb=int(735*e),int(852*e);o[ya:yb,m:m+wv]=o[ya:yb,m+wv+2:m+2*wv+2]      # la puntita del pie de la R no pasa a la otra hoja
p=cv2.imread('pie.png',-1).astype(np.float32);h=int(round(312*e));p=cv2.resize(p,(W,h),interpolation=cv2.INTER_AREA);k=p[...,3:]/255;z=o[H-h:].astype(np.float32);o[H-h:]=(z*(1-k)+p[...,:3]*k+.5).clip(0,255).astype(np.uint8);
if len(sys.argv)>5:                                      # marco amarillo
    g=int(round(36*e));A=(0,212,255);o[:g]=A;o[-g:]=A;o[:,:g]=A;o[:,-g:]=A
cv2.imwrite(sal,o);print(o.shape)
