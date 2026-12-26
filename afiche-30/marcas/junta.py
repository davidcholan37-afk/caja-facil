# pega la parte de abajo nueva (desde y=1080) a la de arriba que ya estaba lista, con un borde difuminado de 1092 a 1148
import cv2,numpy as np
A=cv2.imread('../n3/fin/toda2.png').astype(np.float32);B=cv2.imread('final_abajo.png').astype(np.float32);y0=1080;N=A.copy();h=min(B.shape[0],A.shape[0]-y0)
m=np.clip((np.arange(h)-12)/56.,0,1);m=m*m*(3-2*m);m=m[:,None,None];d=np.abs(A[y0+12:y0+68]-B[12:68]).mean();print('diferencia en la franja de unión (0 a 255): %.2f'%d);N[y0:y0+h]=A[y0:y0+h]*(1-m)+B[:h]*m;N=np.clip(N+.5,0,255).astype(np.uint8);cv2.imwrite('fin/marcas.png',N);cv2.imwrite('fin/marcas.jpg',N,[1,95])
