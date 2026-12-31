# caja Blanca Flor: la foto que mandó David es de 225 px; la forma sale de ella (red x4) y el logo, los octógonos, la tajada y los adornos se pasan de la foto grande de la bolsa (es el mismo arte)
import cv2,numpy as np
N='/home/claude/work/afs/n4/nit/';A=cv2.imread(N+'rm_bfc_upscayl-standard-4x.png');B=cv2.imread(N+'rm_blancaflor_f.png');OX,OY=118,110      # B: px = (coord de la foto de 800 - origen) * 4
E=2.4;T=cv2.resize(A,None,fx=E,fy=E,interpolation=cv2.INTER_CUBIC).astype(np.float32);H,W=T.shape[:2]
g=lambda z:cv2.GaussianBlur(cv2.cvtColor(z.astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32),(0,0),2.2)
def calza(eb,ea,modo=cv2.MOTION_AFFINE,it=200):
    """eb = caja en la bolsa (px de 800), ea = caja en la foto de la caja (px de 900); devuelve la transformación de B a A"""
    x0,y0,x1,y1=eb;u0,v0,u1,v1=ea;sx=(u1-u0)/(x1-x0)/4;sy=(v1-v0)/(y1-y0)/4;M=np.float32([[sx,0,u0-(x0-OX)*4*sx],[0,sy,v0-(y0-OY)*4*sy]])      # de B a A (primera idea)
    m=12;R=[max(0,int(u0)-m),max(0,int(v0)-m),int(u1)+m,int(v1)+m];b=cv2.warpAffine(B,M,(900,900),flags=cv2.INTER_AREA);ga=g(A)[R[1]:R[3],R[0]:R[2]];gb=g(b)[R[1]:R[3],R[0]:R[2]]
    try: cc,D=cv2.findTransformECC(ga,gb,np.eye(2,3,dtype=np.float32),modo,(3,it,1e-6),None,3)      # D: de A(recorte) a b(recorte)
    except cv2.error as e: print('no calzó',e.msg[:60]);return M,0
    Tr=np.float32([[1,0,-R[0]],[0,1,-R[1]],[0,0,1]]);D3=np.linalg.inv(Tr)@np.vstack([D,[0,0,1]])@Tr;P=np.linalg.inv(D3)@np.vstack([M,[0,0,1]]);print('parecido %.3f'%cc);return P[:2],cc
def lleva(P,z,fl=cv2.INTER_AREA): return cv2.warpAffine(z.astype(np.float32),(np.diag([E,E,1])@np.vstack([P,[0,0,1]]))[:2],(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
def rect(eb): z=np.zeros(B.shape[:2],np.float32);x0,y0,x1,y1=[int(v) for v in ((eb[0]-OX)*4,(eb[1]-OY)*4,(eb[2]-OX)*4,(eb[3]-OY)*4)];z[y0:y1,x0:x1]=1;return z
# fondo liso de la cara: se mira solo lo que es casi blanco
F=np.float32([(212/5*4,240/5*4),(785/5*4,246/5*4),(824/5*4,944/5*4),(213/5*4,908/5*4)]);F[0]=(268/5*4,238/5*4);cara=np.zeros((900,900),np.uint8);cv2.fillPoly(cara,[np.int32(F)],1)
mx,mn=A.max(2).astype(int),A.min(2).astype(int);li=(cara>0)&(mn>222)&(mx-mn<12);li=cv2.erode(li.astype(np.uint8),np.ones((5,5)));Y,X=np.mgrid[0:900,0:900]/900.-.5;Q=np.stack([np.ones_like(X),X,Y,X*Y,X*X,Y*Y],-1);C=np.linalg.lstsq(Q[li>0],A[li>0].astype(float),rcond=None)[0];Fo=cv2.resize((Q@C).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)
def tapa(ea,r=7):
    """borra lo que había (pone el fondo liso) con borde suave"""
    global T
    m=np.zeros((H,W),np.float32);u0,v0,u1,v1=[v*E for v in ea];m[int(v0):int(v1),int(u0):int(u1)]=1;m=cv2.GaussianBlur(m,(0,0),r)[...,None];T=T*(1-m)+Fo*m
Bf=B.astype(np.float32);hsv=cv2.cvtColor(B,cv2.COLOR_BGR2HSV).astype(np.float32)
def suelto(eb,ea,al,col=None,**k):
    """pasa una pieza de la bolsa con su silueta 'al' (en px de B)"""
    global T
    P,_=calza(eb,ea,**k);a=lleva(P,al*rect(eb)).clip(0,1)[...,None];c=lleva(P,Bf);T=T*(1-a)+c*a
LAB=(308,362,494,467);LAC=(303,326,528,458)
if __name__=='__main__':
    import sys
    s_=hsv[...,1]/255;v_=hsv[...,2]/255;YB,XB=np.mgrid[0:B.shape[0],0:B.shape[1]]/4.;XB=XB+OX;YB=YB+OY
    cm=cv2.erode(cara,np.ones((9,9),np.uint8));cm=cv2.GaussianBlur(cv2.resize(cm,(W,H),interpolation=cv2.INTER_LINEAR).astype(np.float32),(0,0),6.)[...,None];T=T*(1-cm)+Fo*cm
    lz=np.zeros((H,W),np.float32);lz[int(236*E):int(404*E),int(196*E):int(226*E)]=1;lz=cv2.GaussianBlur(lz,(0,0),5)*cv2.GaussianBlur(cv2.resize(cv2.erode(cara,np.ones((3,3),np.uint8)),(W,H),interpolation=cv2.INTER_LINEAR).astype(np.float32),(0,0),1.6);T=T*(1-lz[...,None])+Fo*lz[...,None]
    for x,y0_,y1_ in ((232,193,253),(289,193,428),(591,193,397)): cv2.line(T,(int(x*E),int(y0_*E)),(int(x*E),int(y1_*E)),(196,203,206),2,cv2.LINE_AA)
    # silueta del logo (azul + borde naranja, relleno)
    x0,y0,x1,y1=[int(v) for v in ((LAB[0]-OX)*4,(LAB[1]-OY)*4,(LAB[2]-OX)*4,(LAB[3]-OY)*4)];z=((s_>.35)&(rect(LAB)>0)).astype(np.uint8);z=cv2.morphologyEx(z,cv2.MORPH_CLOSE,np.ones((15,15),np.uint8));cn,_=cv2.findContours(z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);z=np.zeros_like(z);cv2.drawContours(z,[max(cn,key=cv2.contourArea)],-1,1,-1);al=cv2.GaussianBlur(cv2.erode(z,np.ones((3,3))).astype(np.float32),(0,0),1.2)
    suelto(LAB,LAC,al)
    # tajada con sus frutas: la misma foto, con su miga de verdad
    TAB=(293,494,524,686);TAC=(277,496,565,711);
    z=(((s_>.17)|(v_<.42))&(rect(TAB)>0)&~(np.hypot(XB-290.5,YB-489)<35.5)&~((XB>478)&(YB>664))&~((XB<306)&(YB>604))).astype(np.uint8);z=cv2.morphologyEx(z,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(27,27)));z=cv2.morphologyEx(z,cv2.MORPH_OPEN,np.ones((9,9),np.uint8));n,L,S,_=cv2.connectedComponentsWithStats(z);z=np.isin(L,[i for i in range(1,n) if S[i][4]>900]).astype(np.uint8);cn,_=cv2.findContours(z,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);cv2.drawContours(z,[max(cn,key=cv2.contourArea)],-1,1,-1);al=cv2.GaussianBlur(z.astype(np.float32),(0,0),1.6)
    P,cc=calza(TAB,TAC);sm=lleva(P,al*rect(TAB)).clip(0,1);sh=cv2.warpAffine(sm,np.float32([[1,0,6],[0,1,16]]),(W,H));yy=np.arange(H)[:,None]/E;sh=cv2.GaussianBlur(sh,(0,0),13)*np.clip((yy-640)/50,0,1)*.42;T=T*(1-sh[...,None]);c=lleva(P,Bf);T=T*(1-sm[...,None])+c*sm[...,None]
    # adornos: en la caja son plateados
    def tinta(eb,ea,col,mask,mx_=1.):
        global T
        u0,v0,u1,v1=ea;x0,y0,x1,y1=eb;sx=(u1-u0)/(x1-x0)/4;sy=(v1-v0)/(y1-y0)/4;P=np.float32([[sx,0,u0-(x0-OX)*4*sx],[0,sy,v0-(y0-OY)*4*sy]]);a=lleva(P,mask*rect(eb)).clip(0,1)*mx_*CA;T=T*(1-a[...,None])+np.float32(col)*a[...,None]
    CA=cv2.GaussianBlur(cv2.resize(cara,(W,H),interpolation=cv2.INTER_LINEAR).astype(np.float32),(0,0),1.5)
    oro=np.clip((s_-.22)/.25,0,1)*((hsv[...,0]>8)&(hsv[...,0]<32))
    bola=lambda cx,cy,r,bx,by:((np.hypot(XB-cx,YB-cy)<r)|((np.abs(XB-cx)<bx)&(YB<cy)&(YB>by))).astype(np.float32)
    zon=[bola(231,366,58,28,298),bola(290.5,489,34.5,14,438),((YB<456)|(XB>536)).astype(np.float32)]
    for (eb,ea),zo in zip((((177,300,284,419),(203,251,286,381)),((254,440,331,521),(250,426,319,512)),((526,388,630,490),(540,392,638,487))),zon): tinta(eb,ea,(128,142,150),oro*zo)
    br=cv2.GaussianBlur(Bf.max(2),(0,0),1.);fo=cv2.morphologyEx(cv2.resize(Bf.max(2),None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),cv2.MORPH_CLOSE,np.ones((25,25)));fo=cv2.resize(cv2.GaussianBlur(fo,(0,0),4),(B.shape[1],B.shape[0]));osc=np.clip((fo-br-24)/62,0,1)
    tinta((189,628,302,682),(184,660,316,716),(120,124,126),osc);tinta((553,625,613,665),(565.5,677.5,641,722),(120,124,126),osc);tinta((501,667,613,682),(496,724.5,641,743),(120,124,126),osc)
    # octógonos y su letrero (los de ley), dibujados nítidos
    from PIL import Image,ImageDraw,ImageFont
    k=8;fnt=lambda q:ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',int(q*k));o=Image.new('RGBA',(200*k,120*k),(0,0,0,0));d=ImageDraw.Draw(o)
    def oct_(cx,cy,r,ls,q):
        p=lambda R:[((cx+R*np.cos(np.pi/8+i*np.pi/4))*k,(cy+R*np.sin(np.pi/8+i*np.pi/4))*k) for i in range(8)];d.polygon(p(r),fill=(16,16,16,255));d.polygon(p(r-2.6),fill=(255,255,255,255));d.polygon(p(r-4.6),fill=(16,16,16,255));y=cy-(len(ls)-1)*q*.5
        for i,t in enumerate(ls): d.text((cx*k,(y+i*q)*k),t,font=fnt(q*.98),fill=(255,255,255,255),anchor='mm')
    oct_(54,48,44,('ALTO EN','GRASAS','SATURADAS'),11.6);oct_(146,48,44,('ALTO EN','AZÚCAR'),13);d.rectangle((52*k,88*k,148*k,114*k),fill=(255,255,255,255),outline=(16,16,16,255),width=int(1.2*k));d.text((100*k,96*k),'EVITAR SU CONSUMO',font=fnt(8.2),fill=(16,16,16,255),anchor='mm');d.text((100*k,106*k),'EXCESIVO',font=fnt(8.2),fill=(16,16,16,255),anchor='mm')
    o=np.array(o).astype(np.float32);q=np.float32([(0,0),(200*k,0),(200*k,120*k),(0,120*k)]);ce,wi=(537.5,263),182/.93;f=wi/200;r=np.radians(.9);rot=lambda x,y:((ce[0]+((x-100)*np.cos(r)-(y-48)*np.sin(r))*f)*E,(ce[1]+((x-100)*np.sin(r)+(y-48)*np.cos(r))*f)*E);M=cv2.getPerspectiveTransform(q,np.float32([rot(0,0),rot(200,0),rot(200,120),rot(0,120)]));pq=cv2.warpPerspective(cv2.GaussianBlur(o,(0,0),1.6),M,(W,H),flags=cv2.INTER_AREA);a=pq[...,3:]/255;T=T*(1-a)+pq[...,2::-1]*a
    cv2.imwrite('bf1.png',T.clip(0,255).astype(np.uint8));print(T.shape,'fondo',Fo[H//2,W//2])
