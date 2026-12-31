# junta las letras 3D (R.png) con la pared sin letras (Fon2.png) hacia la unión, para que calce con las hojas 5 a 8. Uso: python3 une3.py R.png salida.png [escala]
import sys,cv2,numpy as np
a=cv2.imread(sys.argv[1]);h,w=a.shape[:2];I=np.load('d/'+sys.argv[1][:-4]+'_id.npy');esc=w/2480
f=cv2.resize(cv2.imread('Fon2.png'),(w,h),interpolation=cv2.INTER_CUBIC).astype(np.float32);I=np.round(I).astype(int);v,c=np.unique(I[:int(60*esc)],return_counts=True);par=int(v[c.argmax()]);m=(I!=par).astype(np.uint8)
m[int(1700*esc):]=0;n,L,S,_=cv2.connectedComponentsWithStats(m);k=np.isin(L,[i for i in range(1,n) if S[i][4]>(200*esc)**2]);k=cv2.GaussianBlur(cv2.dilate(k.astype(np.float32),np.ones((3,3))),(0,0),1.0*esc)
y=np.arange(h)/esc;t=np.clip((y-1560)/145,0,1);t=(t*t*(3-2*t))[:,None]*(1-k);t[int(1712*esc):]=1
o=a.astype(np.float32);d=f/np.maximum(cv2.GaussianBlur(f,(0,0),1),1);o=o*(1-t[...,None])+f*t[...,None];print('pared',par,'letras %.2f'%k.mean(),w,h)
cv2.imwrite(sys.argv[2],(o+.5).clip(0,255).astype(np.uint8))
