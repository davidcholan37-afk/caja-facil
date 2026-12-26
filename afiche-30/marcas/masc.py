import cv2,numpy as np,sys
def blanco(k,t=9,ab=5,ci=9,tope=None):
    """contorno de un producto sobre fondo blanco: lo que no se alcanza desde la orilla"""
    a=cv2.imread(f'nit/{k}_f.png') if k!='paneton' else cv2.imread('fo/paneton.png');d=255-a.astype(int).min(2);d=cv2.GaussianBlur(d.astype('f4'),(0,0),1.2);b=(d<t).astype(np.uint8);h,w=b.shape;m=np.zeros((h+2,w+2),np.uint8);B=cv2.copyMakeBorder(b,1,1,1,1,cv2.BORDER_CONSTANT,value=1);M=np.zeros((h+4,w+4),np.uint8);cv2.floodFill(B,M,(0,0),2);f=(B[1:-1,1:-1]!=2).astype(np.uint8)
    f=cv2.morphologyEx(f,cv2.MORPH_OPEN,cv2.getStructuringElement(2,(ab,ab)));f=cv2.morphologyEx(f,cv2.MORPH_CLOSE,cv2.getStructuringElement(2,(ci,ci)));n,L,S,_=cv2.connectedComponentsWithStats(f);j=1+np.argmax(S[1:,4]);f=(L==j).astype(np.uint8);C,_=cv2.findContours(f,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);g=np.zeros_like(f);cv2.drawContours(g,C,-1,1,-1);return a,g
if __name__=='__main__':
    t=[]
    for k in ('tallarin','arroz','fannyt','fannyf','avena','aceite','soda','sol','paneton'):
        a,g=blanco(k);x,y,w,h=cv2.boundingRect(g);print(k,(x,y,w,h),a.shape);v=a.copy();v[g==0]=(v[g==0]*.0+np.array([255,0,255])).astype(np.uint8);v=v[max(0,y-20):y+h+20,max(0,x-20):x+w+20];t.append(cv2.resize(v,(int(v.shape[1]*620/v.shape[0]),620),interpolation=cv2.INTER_AREA))
    f1=np.hstack(t[:5]);f2=np.hstack(t[5:]);W=max(f1.shape[1],f2.shape[1]);p=lambda q:np.hstack([q,np.zeros((620,W-q.shape[1],3),np.uint8)]);cv2.imwrite('m1.png',np.vstack([p(f1),p(f2)]))
