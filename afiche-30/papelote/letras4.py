# «GRAN SORTEO» con letra de verdad (tipo de letra de cartel), borde redondeado, contorno azul, filo claro y bloque 3D hacia el centro
# Uso: python3 letras4.py escala salida.png [lilita|barlow|titan] [fondo.png]
import sys,cv2,numpy as np,time
from PIL import Image,ImageDraw,ImageFont
P='/home/claude/work/logo/gf/ofl/';F={'lilita':P+'lilitaone/LilitaOne-Regular.ttf','barlow':P+'barlowcondensed/BarlowCondensed-Black.ttf','titan':P+'titanone/TitanOne-Regular.ttf','kanit':P+'kanit/Kanit-Black.ttf'}
e=float(sys.argv[1]);sal=sys.argv[2];tipo=sys.argv[3] if len(sys.argv)>3 else 'lilita';fon=sys.argv[4] if len(sys.argv)>4 else 'Fon2.png'
W,H=int(2480*e),int(1717*e);t0=time.time()
def glifos(txt):
    ft=ImageFont.truetype(F[tipo],2000);L=[]
    for c in txt:
        b=ft.getbbox(c);m=Image.new('L',(b[2]-b[0]+40,2900),0);ImageDraw.Draw(m).text((20-b[0],200),c,font=ft,fill=255);L.append(np.array(m)[:,20:-20])
    f=np.max([l.max(1) for l in L],0);y=np.where(f>128)[0];
    return [l[y[0]:y[-1]+1] for l in L]
def palabra(txt,mitad,x0,x1,T,B,sep,hueco):
    """dos mitades iguales a cada lado de la unión (x=1240); arriba y abajo siguen las curvas T(x) y B(x)"""
    L=glifos(txt);h=L[0].shape[0];M=np.zeros((h,2480*3),np.uint8)
    for grupo,a,b in ((L[:mitad],x0,1240-hueco/2),(L[mitad:],1240+hueco/2,x1)):
        tot=sum(l.shape[1] for l in grupo);k=((b-a)-sep*(len(grupo)-1))/tot;x=a
        for l in grupo:
            w=l.shape[1]*k;xa,xb=int(round(x*3)),int(round((x+w)*3));M[:,xa:xb]=np.maximum(M[:,xa:xb],cv2.resize(l,(xb-xa,h),interpolation=cv2.INTER_AREA));x+=w+sep
    X,Y=np.meshgrid((np.arange(W)+.5)/e,(np.arange(H)+.5)/e);t,b=T(X),B(X);v=(Y-t)/(b-t);return cv2.remap(M,(X*3-.5).astype(np.float32),(v*h-.5).astype(np.float32),cv2.INTER_LINEAR,borderValue=0).astype(np.float32)/255
sm=lambda a,s:cv2.GaussianBlur(a,(0,0),s*e) if s*e>.25 else a
def dist(m): return cv2.distanceTransform((m<.5).astype(np.uint8),cv2.DIST_L2,5)/e,cv2.distanceTransform((m>=.5).astype(np.uint8),cv2.DIST_L2,5)/e
hexa=lambda s:np.array([int(s[i:i+2],16) for i in (5,3,1)],np.float32)/255
def grad(cols,y,a,b):
    t=np.clip((y-a)/(b-a),0,1);xs=[c[0] for c in cols];return np.stack([np.interp(t,xs,[hexa(c[1])[k] for c in cols]) for k in range(3)],-1).astype(np.float32)
over=lambda im,c,a:im*(1-a[...,None])+c*a[...,None]
def tapa(a):
    b=(a>.5).astype(np.uint8);c,_=cv2.findContours(b,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);z=np.zeros_like(b);cv2.drawContours(z,c,-1,1,-1);z=cv2.erode(z,np.ones((3,3),np.uint8));return np.maximum(a,z.astype(np.float32))
def pinta(IM,M,ya,yb,*r,**k):
    a,b=int(ya*e),int(yb*e);IM[a:b]=pinta_(IM[a:b],M[a:b],ya,*r,**k);return IM
def pinta_(im,m,ya,y0,y1,cara,filo,R1=38,R2=11,V=(1240,1500),K=.045,bis=17):
    H=m.shape[0];V=(V[0],V[1]-ya);out,inn=dist(m);Y=((np.arange(H)+.5)/e+ya)[:,None]*np.ones((1,W),np.float32);A=lambda r:np.clip((r-out)*e+.5,0,1)
    C=26;q_=(out<R1+C).astype(np.uint8);q_[0]=0;q_[-1]=0;din=cv2.distanceTransform(q_,cv2.DIST_L2,5)/e;p1=tapa(np.clip((din-C)*e+.5,0,1).astype(np.float32));o1=cv2.distanceTransform((p1<.5).astype(np.uint8),cv2.DIST_L2,5)/e;pl=tapa(sm(np.where(o1<=0,1.,np.clip((R2-o1)*e+.5,0,1)).astype(np.float32),.8));gx=cv2.Sobel(sm(out-inn,3),cv2.CV_32F,1,0,ksize=5);gy=cv2.Sobel(sm(out-inn,3),cv2.CV_32F,0,1,ksize=5);g=np.sqrt(gx*gx+gy*gy)+1e-6;gx/=g;gy/=g
    # sombra en la pared
    M_=np.float32([[1-K,0,V[0]*K*e],[0,1-K,V[1]*K*e]]);s=cv2.warpAffine(pl,M_,(W,H));s=sm(cv2.warpAffine(s,np.float32([[1,0,0],[0,1,22*e]]),(W,H)),20);s=s*np.clip((1712-Y)/60,0,1);im=over(im,np.float32([.02,.0,.10]),s*.62)
    # bloque 3D: del fondo hacia adelante, con luz según el lado
    luz=np.clip(.50-.30*gx*0-.62*gy*-1*-1,0,1);lado=np.clip(.42+.30*(-gx)-.34*gy,0,1)[...,None];c0,c1=hexa('#04164F'),hexa('#1B57D6');col=c0*(1-lado)+c1*lado;n=int(62*e/1.25)+2
    for i in range(n,0,-1):
        k=K*i/n;M_=np.float32([[1-k,0,V[0]*k*e],[0,1-k,V[1]*k*e]]);a=cv2.warpAffine(pl,M_,(W,H));c=cv2.warpAffine(col.astype(np.float32),M_,(W,H),borderMode=cv2.BORDER_REPLICATE);im=over(im,c*(1-.22*i/n),a)
    im=over(im,np.broadcast_to(filo,im.shape),pl)                                           # filo claro
    p1=sm(p1,.5);az=grad([(0,'#2A6BF2'),(.5,'#0C46C8'),(1,'#0A2F98')],Y,y0-R1,y1+R1);im=over(im,az,p1)
    # sombra chica de la letra sobre el azul y canto de la letra
    s=sm(cv2.warpAffine(m,np.float32([[1,0,0],[0,1,13*e]]),(W,H)),7);im=over(im,np.float32([.20,.03,.01]),s*.75*p1)
    n2=int(11*e)+1;co=hexa(cara['canto'])
    for i in range(n2,0,-1): im=over(im,co*(1-.25*i/n2),cv2.warpAffine(m,np.float32([[1,0,0],[0,1,11*e*i/n2]]),(W,H)))
    # cara: degradado y bisel
    f=grad(cara['col'],Y,y0,y1);u=np.clip(inn/bis,0,1);an=(1-u)**1.25*1.12;nx,ny,nz=gx*np.sin(an),gy*np.sin(an),np.cos(an);l=np.clip(nx*-.42+ny*-.70+nz*.58,0,1)/.58;l=sm(l.astype(np.float32),1.6)[...,None]
    osc=hexa(cara['osc']);cl=np.float32([1,1,1]);f=np.where(l<1,f*l**.9+osc*(1-l**.9)*f**.0*.55,f+(cl-f)*np.clip((l-1)*1.25,0,.92));im=over(im,f,m)
    return im
def brillo(im,cx,cy,r,g=0):
    X,Y=np.meshgrid(np.arange(W)/e-cx,np.arange(H)/e-cy);c,s=np.cos(g),np.sin(g);X,Y=X*c-Y*s,X*s+Y*c;d=(np.abs(X)/r)**.5+(np.abs(Y)/r)**.5;a=np.clip((1-d)*r*.55*e*.5,0,1);h=np.exp(-(X*X+Y*Y)/(2*(r*.26)**2))*.75;return over(over(im,np.float32([1,1,1]),h.astype(np.float32)),np.float32([1,1,1]),a.astype(np.float32))
BL={'col':[(0,'#FFFFFF'),(.55,'#FFFFFF'),(1,'#DCE8FF')],'canto':'#8FA6D8','osc':'#6E8FD8'};AM={'col':[(0,'#FFF36B'),(.35,'#FFE100'),(.72,'#FFC400'),(1,'#FF9E00')],'canto':'#D96A00','osc':'#C85A00'}
if __name__=='__main__':
    im=cv2.resize(cv2.imread(fon),(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255
    arco=lambda c,o:(lambda X:c+(o-c)*((X-1240)/1136)**2)
    T1,B1=arco(104,176),arco(742,742);T2,B2=arco(928,928),arco(1592,1548)
    m1=palabra('GRAN',2,110,2370,T1,B1,16,20);m2=palabra('SORTEO',3,108,2372,T2,B2,14,20);w=hexa('#FFFFFF')
    im=pinta(im,m2,840,1717,928,1590,AM,w,V=(1240,2750),K=.038);im=pinta(im,m1,0,930,100,742,BL,w,V=(1240,2150),K=.038)
    for b in ((212,210,104,.12),(2312,1004,112,-.12)): im=brillo(im,*b)
    cv2.imwrite(sal,(np.clip(im,0,1)*255+.5).astype(np.uint8));print(sal,W,H,'%.1f s'%(time.time()-t0))
