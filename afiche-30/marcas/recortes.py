# deja cada producto como recorte con transparencia (pr/*.png), ya derecho y con luz de estudio
import cv2,numpy as np
from scipy.ndimage import distance_transform_edt as edt
from masc import blanco
from tienda import curva
CM=dict(paneton=20.5,tallarin=30,aceite=27.5,avena=24.5,arroz=20,harina=18,torta=20.5,opal=20.5,suavitel=20,pomarola=17.5,uchucuta=16.5,gloria=10.8,atun=4.9,fannyf=17,fannyt=7,sol=15.5,soda=13)
def sangra(im,m):
    """color de adentro hacia afuera del borde, para que no quede filo blanco"""
    i=edt(m<=0,return_distances=False,return_indices=True);return im[i[0],i[1]]
def pol(m,P,v): q=np.zeros(m.shape,np.uint8);cv2.fillPoly(q,[np.array(P,np.int32)],1);m[q>0]=v
def guarda(k,im,m,er=2.,alto=None):
    """m 0..1; se come er px del borde y se guarda con suavizado"""
    m=(m>.5).astype(np.uint8);D=edt(m).astype('f4')-edt(1-m).astype('f4');D=cv2.GaussianBlur(D,(0,0),1.6)-er;a=np.clip(D+.5,0,1);c=sangra(im,(D>1.5).astype(np.uint8));x,y,w,h=cv2.boundingRect((a>0).astype(np.uint8));p=6
    c=cv2.copyMakeBorder(c,p,p,p,p,cv2.BORDER_REPLICATE)[y:y+h+2*p,x:x+w+2*p];a=cv2.copyMakeBorder(a,p,p,p,p,cv2.BORDER_CONSTANT,value=0)[y:y+h+2*p,x:x+w+2*p]
    if alto and c.shape[0]>alto: f=alto/c.shape[0];c=cv2.resize(c,None,fx=f,fy=f,interpolation=cv2.INTER_AREA);a=cv2.resize(a,(c.shape[1],c.shape[0]),interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'pr/{k}.png',np.dstack([c,(a*255+.5).astype(np.uint8)]));print(k,c.shape[1],c.shape[0],'%.3f'%(c.shape[1]/c.shape[0]))
def levanta(im,base,zona,k=.8):
    """lo que en la foto quedó en sombra negra toma el color de la bolsa"""
    f=im.astype('f4');b=np.array(base,'f4');L=f@np.array([.11,.59,.30],'f4');lb=float(b@np.array([.11,.59,.30],'f4'))*k;w=np.clip((lb-L)/lb,0,1)*cv2.GaussianBlur(zona.astype('f4'),(0,0),22);w=cv2.GaussianBlur(w,(0,0),1.2)[...,None];return np.clip(f+(b*k*(.86+.5*np.minimum(L/lb,1)[...,None])-f)*w,0,255).astype(np.uint8)
def octogono(a,cx,cy,w,t1,t2,giro=0.):
    """advertencia oficial «ALTO EN…» con letra nítida (en la foto chica no se leía)"""
    from PIL import Image,ImageDraw,ImageFont
    k=8;n=int(w*k*1.3);im=Image.new('RGBA',(n,n),(0,0,0,0));d=ImageDraw.Draw(im);c=n/2;oc=lambda r:[(c+r*np.cos(np.pi/8+i*np.pi/4)/np.cos(np.pi/8),c+r*np.sin(np.pi/8+i*np.pi/4)/np.cos(np.pi/8)) for i in range(8)];R=w*k/2
    d.polygon(oc(R),fill=(8,8,8,255));d.polygon(oc(R*.93),fill=(255,255,255,255));d.polygon(oc(R*.875),fill=(8,8,8,255));f=ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',int(R*.335))
    for t,y in ((t1,-.19),(t2,.19)): d.text((c,c+y*R),t,font=f,fill=(255,255,255,255),anchor='mm')
    im=np.array(im.rotate(giro,resample=Image.BICUBIC).resize((n//k,n//k),Image.LANCZOS)).astype('f4');h=im.shape[0];x0,y0=int(round(cx-h/2)),int(round(cy-h/2));al=im[...,3:]/255;q=a[y0:y0+h,x0:x0+h];a[y0:y0+h,x0:x0+h]=(q*(1-al)+im[...,2::-1]*al).astype(np.uint8);return a
def viva(a,k): f=a.astype('f4');l=(f@np.array([.11,.59,.30],'f4'))[...,None];return np.clip(l*.985+(f-l)*k,0,255).astype(np.uint8)
def zona(sh,P): z=np.zeros(sh[:2],np.uint8);cv2.fillPoly(z,[np.array(P,np.int32)],1);return z
def opal(a,c):
    """la parte de arriba estaba tapada por otra bolsa: se aclara la sombra y se le pone su sello"""
    H,W=a.shape[:2];mo=(92,28,66);a=levanta(a,mo,zona(a.shape,[(0,0),(W,0),(W,H),(940,H),(960,560),(1000,330),(1010,130),(620,120),(440,130),(300,300),(150,460),(150,H),(0,H)]),.95);n=84;y0=46
    y=np.arange(n)[:,None];x=np.arange(W)[None];g=np.random.default_rng(4);r=cv2.GaussianBlur(g.normal(0,1,(n,W)).astype('f4'),(0,0),sigmaX=16,sigmaY=1.2)*4.;r2=cv2.GaussianBlur(g.normal(0,1,(n,W)).astype('f4'),(0,0),sigmaX=70,sigmaY=30)*38;k=1.05+.16*np.sin(y*2*np.pi/7.5)*(y<n-14)+r*.16+r2*.25+.20*np.exp(-((y-n+10)/5.)**2);s_=np.clip(np.array(mo,'f4')*k[...,None]*1.08,0,255).astype(np.uint8)
    o=np.vstack([s_,a[y0:]]);d=n-y0;c=c+[0,d];top=c[:,1]<c[:,1].min()+16;c=c.copy();c=c[~top];i=np.argmin(np.hypot(c[:,0]-1105,c[:,1]-(n+4)));L=c[np.argsort(np.arange(len(c)))];
    # el contorno empieza en la esquina de arriba a la izquierda y sigue por la derecha
    j=int(np.argmax(np.hypot(*(np.roll(L,-1,0)-L).T)));L=np.roll(L,-(j+1),0);L=np.vstack([L,[(118,n+20),(112,n-4),(106,4),(1122,4),(1116,n-4),(1112,n+14)]]);return o,L
def suavitel(a,c): H,W=a.shape[:2];return levanta(a,(205,125,20),zona(a.shape,[(0,0),(W,0),(W,130),(960,105),(300,100),(215,150),(200,420),(130,620),(0,640)]),.8),c
if __name__=='__main__':
    for k in ('tallarin','arroz','fannyt','fannyf','avena','aceite','soda','sol'):
        a,m=blanco(k)
        if k=='fannyt':
            # la sombra de abajo no es del pote
            q=np.zeros_like(m);cv2.fillPoly(q,[np.round(curva([(60,302,1),(74,250),(90,238),(400,236),(700,238),(830,250),(842,300,1),(842,330,1),(790,338),(783,352),(768,430),(745,540),(722,640),(706,652),(500,664),(300,660),(195,654),(180,636),(160,540),(137,420),(125,348),(112,338),(60,326,1)])).astype(np.int32)],1);m=m&q
        if k=='sol': pol(m,[(446,14),(640,20),(900,16),(1150,12),(1372,8),(1366,60),(1350,150),(480,170),(466,110),(450,60)],1)
        if k=='aceite': a=viva(a,1.22)
        if k=='fannyt': a=octogono(a,57+582,235+220,121,'ALTO EN','AZÚCAR')
        guarda(k,a,m,{'arroz':3.5,'fannyt':2.5,'avena':3.5,'soda':5,'sol':5,'tallarin':5,'aceite':5,'fannyf':5}[k],1500)
    a=cv2.imread('nit/atun_f.png');m=np.zeros(a.shape[:2],np.uint8);t=np.linspace(np.pi,2*np.pi,60);R=[(840+549*np.cos(x),859+50*np.sin(x)) for x in t];B=[(1389,885),(1384,898),(1375,902),(1373,1100),(1371,1290),(1362,1335),(1336,1366),(1290,1381),(1200,1394),(1000,1409),(840,1413),(680,1409),(480,1394),(390,1381),(344,1366),(318,1335),(309,1290),(307,1100),(305,902),(296,898),(291,885)];cv2.fillPoly(m,[np.round(np.array(R+B)*16).astype(np.int32)],1,cv2.LINE_8,4)
    # letras que se salían de la lata
    guarda('atun',a,m,2.5,900)
    for k in ('torta','pomarola','opal','suavitel','uchucuta'):
        a=cv2.imread(f'mk/{k}.png');c=np.load(f'mk/{k}.npy');a,c=dict(opal=opal,suavitel=suavitel).get(k,lambda a,c:(a,c))(a,c);m=np.zeros(a.shape[:2],np.uint8);cv2.fillPoly(m,[np.round(c*16).astype(np.int32)],1,cv2.LINE_8,4);guarda(k,a,m,3.,1500)
    a=cv2.imread('mk/harina_c.png');m=np.zeros(a.shape[:2],np.uint8);cv2.rectangle(m,(6,4),(a.shape[1]-14,a.shape[0]-10),1,-1);guarda('harina',a,m,0.,1500)
    a,m=blanco('paneton');pol(m,[(0,0),(872,0),(872,60),(505,78),(300,88),(112,102),(0,130)],0);pol(m,[(275,60),(560,60),(555,80),(300,92)],0);guarda('paneton',a,m,2.)
