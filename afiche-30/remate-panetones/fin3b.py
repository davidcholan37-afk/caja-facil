# limpia el brillo granulado de las letras y revela. Uso: python3 fin3.py R 1.2 sigma salida.png
import sys;_a=sys.argv;from super2 import *
nom,esc,sg,sal=_a[1],float(_a[2]),float(_a[3]),_a[4];w,h=int(int(os.environ.get('AN','2480'))*esc),int(int(os.environ.get('AL','1717'))*esc);A=np.fromfile(f'{N7}/d/{nom}.raw','f4').reshape(h,w,12);D=limpia(A).astype(np.float32);I=np.round(A[...,11]).astype(int);N=A[...,4:7] if 0 else None
for i,c in zip(*np.unique(I,return_counts=True)): print(i,c,A[...,7:10][I==i].mean(0).round(3).tolist())
def suave(D,M,s):
    """promedio dentro de la misma pieza, sin salirse del borde y sin pasar de un relieve a otro"""
    al=np.maximum(A[...,7:10],.02);E=D/al;k=M.astype(np.float32);lum=np.median(E[M]);E=np.where(k[...,None]>0,np.minimum(E,np.percentile(E[M],99.7)),0);f=lambda z:cv2.GaussianBlur(z,(0,0),s);q=f(E*k[...,None])/np.maximum(f(k),1e-4)[...,None];R=q;D=D.copy();D[M]=(R*al)[M];return D
b=int(os.environ.get('IDB','-1'))
for i in [int(x) for x in os.environ.get('IDS','').split(',') if x]: D=suave(D,I==i,sg*esc)
im=np.clip(revela(D,1.34),0,1);cv2.imwrite(f'{N7}/{sal}',(im[...,::-1]*255+.5).astype(np.uint8));np.save(f'{N7}/d/{sal[:-4]}_id.npy',A[...,11].astype('f4'));print(sal)
