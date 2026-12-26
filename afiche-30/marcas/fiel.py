# donde la mejora inventa letras chicas, vuelve a la foto original (más suave, pero bien escrita)
import cv2,numpy as np
SRR='upscayl-standard-4x'
def fiel(k,zonas=(),t0=.045,t1=.085):
    o=cv2.imread(f'fo/{k}.png');a=cv2.imread(f'nit/{k}_{SRR}.png');H,W=a.shape[:2];h,w=o.shape[:2]
    of=o.astype('f4')/255;d=cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA).astype('f4')/255
    # color de la original en lo ancho (la mejora corre un poco el tono)
    dif=cv2.GaussianBlur(of-d,(0,0),3.);af=a.astype('f4')/255+cv2.resize(dif,(W,H),interpolation=cv2.INTER_CUBIC)
    e=np.abs(of-d-dif).mean(2);e=cv2.GaussianBlur(e,(0,0),1.3);m=np.clip((e-t0)/(t1-t0),0,1)
    for x0,y0,x1,y1 in zonas: m[y0:y1,x0:x1]=1
    m=cv2.GaussianBlur(cv2.dilate(m.astype('f4'),np.ones((3,3))),(0,0),1.0);M=cv2.resize(m,(W,H),interpolation=cv2.INTER_LINEAR)[...,None]
    b=cv2.resize(of,(W,H),interpolation=cv2.INTER_LANCZOS4);b=b+.9*(b-cv2.GaussianBlur(b,(0,0),3.2));b=b+.5*(b-cv2.GaussianBlur(b,(0,0),6))*0
    r=af*(1-M)+b*M;return (np.clip(r,0,1)*255+.5).astype(np.uint8),m
if __name__=='__main__':
    import sys
    ZON=dict(tallarin=[(183,146,263,157)],arroz=[(49,22,77,38),(135,27,162,50)],soda=[(89,231,169,273),(312,219,348,257),(312,165,368,183)],fannyt=[(86,125,133,145),(49,144,80,162)],avena=[(60,90,101,101),(77,123,106,138),(60,138,108,152)])
    for k in sys.argv[1:]: r,m=fiel(k,ZON.get(k,()));cv2.imwrite(f'nit/{k}_f.png',r);cv2.imwrite(f'nit/{k}_m.png',(m*255).astype(np.uint8));print(k,'%.3f'%m.mean())
