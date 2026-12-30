# la misma foto, aclarada para papel bond en la Canon (curva sacada del afiche anterior, que ya se probó) y PDF de una sola imagen opaca
import cv2,numpy as np,sys
A='/home/claude/work/afs/n4/fin/marcas.jpg';B='/home/claude/work/afs/n4/fin/marcas_bond.jpg'
def curva():
    a,b=[cv2.GaussianBlur(cv2.imread(f),(0,0),2).astype(np.float32) for f in (A,B)];L=[]
    for c in range(3):
        x=a[...,c].ravel().astype(int);y=b[...,c].ravel();n=np.bincount(x,minlength=256);m=np.bincount(x,y,minlength=256)/np.maximum(n,1);ok=n>400;i=np.arange(256);v=np.interp(i,np.r_[0,i[ok],255],np.r_[max(0,m[ok][0]-i[ok][0]),m[ok],255]);v=np.convolve(np.r_[[v[0]]*12,v,[v[-1]]*12],np.hanning(25)/np.hanning(25).sum(),'same')[12:-12];L.append(np.maximum.accumulate(v))
    return np.stack(L,-1)
if __name__=='__main__':
    im=cv2.imread(sys.argv[1]);L=curva();o=np.stack([np.interp(im[...,c],np.arange(256),L[:,c]) for c in range(3)],-1);cv2.imwrite(sys.argv[2],(o+.5).clip(0,255).astype(np.uint8));print([int(round(L[v,2])) for v in (0,32,64,128,192,224,255)],[int(round(L[v,1])) for v in (0,32,64,128,192,224,255)])
