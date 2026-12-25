# cómo saldría impreso (simulado): python3 impreso.py recorte_1200dpi.png salida.jpg   arriba calidad foto, abajo calidad normal
import cv2,numpy as np,sys
a=cv2.imread(sys.argv[1]).astype(np.float32)/255;K=1200/25.4;rng=np.random.default_rng(1);o=[]
for s,dpi,g,niv in((.035,720,.03,0),(.085,300,.10,3)):       # tinta que se corre (mm), puntos por pulgada, grano, tonos por color
    b=cv2.GaussianBlur(a,(0,0),s*K);n=round(1200/dpi);h,w=b.shape[:2];c=cv2.resize(b,(w//n,h//n),interpolation=cv2.INTER_AREA)
    c=np.clip(c+rng.normal(0,g,c.shape).astype(np.float32),0,1);c=np.round(c*niv)/niv if niv else c
    o.append(cv2.GaussianBlur(cv2.resize(c,(w,h),interpolation=cv2.INTER_NEAREST),(0,0),.05*K))   # y el ojo a 30 cm
cv2.imwrite(sys.argv[2],cv2.resize((np.hstack(o)*255).astype(np.uint8),None,fx=.42,fy=.42,interpolation=cv2.INTER_AREA),[1,92])
