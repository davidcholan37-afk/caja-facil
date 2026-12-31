# 3D del remate de panetones (versión grande): títulos y un precio gigante por tarjeta. Uso: python3 remate3d2.py titulos,14,18,20,22,25 escala muestras prefijo_
from real import *
from PIL import Image,ImageDraw,ImageFont
W2,H2=int(2480*E_),int(1717*E_);X_,Y_=np.meshgrid((np.arange(W2)+.5)/E_,(np.arange(H2)+.5)/E_)
def glf(txt,tipo='lilita'):
    """letras sueltas con la misma altura de mayúscula; las tildes sobresalen por arriba"""
    ft=ImageFont.truetype(L4.F[tipo],1400);base='H';b=ft.getbbox('H');m=Image.new('L',(b[2]+40,2600),0);ImageDraw.Draw(m).text((20,500),'H',font=ft,fill=255);r=np.where(np.array(m).max(1)>128)[0];y0,y1=r[0],r[-1]+1;h=y1-y0;G=[]
    for c in txt:
        if c==' ': G.append(None);continue
        b=ft.getbbox(c);m=Image.new('L',(b[2]-b[0]+40,2600),0);ImageDraw.Draw(m).text((20-b[0],500),c,font=ft,fill=255);g=np.array(m)[:,20:-20]
        if c in '¡!/': q=np.where(g.max(1)>128)[0];z=np.zeros((h+2*400,g.shape[1]),np.uint8);z[400:400+h]=cv2.resize(g[q[0]:q[-1]+1],(g.shape[1],h),interpolation=cv2.INTER_AREA);g=z
        else: g=g[y0-400:y1+400]
        G.append(g)
    return G,h
def pone(grupos,T,B,sep,esp=100,ap=1.7):
    """grupos: [(texto, x0, x1)] cada uno llena su ancho; ap = cuánto se aplasta la tilde"""
    M=None
    for txt,x0,x1 in grupos:
        G,h=glf(txt);n=sum(g is not None for g in G);k=((x1-x0)-sep*(n-1)-esp*(len(G)-n))/sum(g.shape[1] for g in G if g is not None);x=x0
        if M is None: M=np.zeros((h+800,2480*3),np.uint8)
        for g in G:
            if g is None: x+=esp;continue
            w=g.shape[1]*k;a,b=round(x*3),round((x+w)*3);M[:,a:b]=np.maximum(M[:,a:b],cv2.resize(g,(b-a,g.shape[0]),interpolation=cv2.INTER_AREA));x+=w+sep
        print(txt,'estira %.2f'%((B-T)/(h*k)))
    v=(Y_-T)/(B-T)*h+400;v=np.where(v<400,400-(400-v)*ap,v);return cv2.remap(M,(X_*3-.5).astype(np.float32),(v-.5).astype(np.float32),cv2.INTER_LINEAR,borderValue=0).astype(np.float32)/255
def placas(m,R1,R2,C):
    out,_=L4.dist(m);q=(out<R1+C).astype(np.uint8);q[0]=0;q[-1]=0;din=cv2.distanceTransform(q,cv2.DIST_L2,5)/E_;p1=L4.tapa(np.clip((din-C)*E_+.5,0,1).astype(np.float32));o1=cv2.distanceTransform((p1<.5).astype(np.uint8),cv2.DIST_L2,5)/E_;return p1,L4.tapa(np.where(o1<=0,1.,np.clip((R2-o1)*E_+.5,0,1)).astype(np.float32))
O_=676      # alto de cada encabezado
TIT=[([('¡ÚLTIM',92,1231),('O DÍA!',1249,2372)],134,462,(42,30),'am'),([('REMATE DE',170,1196),('PANETONES',1284,2310)],510,617,(20,15),'bl'),
     ([('¡REM',150,1228),('ATE!',1252,2316)],O_+94,O_+462,(54,38),'am'),([('PANETONES',170,1196),('SOLO HOY',1284,2310)],O_+510,O_+617,(20,15),'bl')]
mat('rojo',.36,.020);mat('rojoc',.45,.02);mat('blan',.34,.04);CX,CY,CW,CH=734,400,1012,960       # tarjeta amarilla del precio
def escena_(que):
    y=lambda a:a-DY_;f=ES.fondo();f.m=f.m[1:]
    if que=='titulos':
        q=[rayos('rj%d'%i,1240,y(1500+i*O_),(224,24,38),(166,10,26),30,caja=(-1600,(-1600,y(O_))[i],4100,(y(O_),5200)[i]),luz=((255,92,30),1100,.62),giro=.05) for i in (0,1)]+[f]
        for gr,T,B,RR,co in TIT:
            am=co=='am';m=pone(gr,T,B,15 if am else 8,96 if am else 44);p1,pl=placas(m,*((30,9,22) if am else (21,8,18)));z=0 if am else 1.2;c=lambda X,Y,T=T,B=B:np.stack([np.ones_like(X),.53-.27*np.clip((Y-T-.3*(B-T))/(.7*(B-T)),0,1)**1.3,.004+0*X],-1)
            q+=[inflada(pl,2.2+z,('filo',(.92,.92,.92)),('azulc',(.006,.035,.30)),7,5,paso=3.),inflada(p1,2.5+z,('azul',(.006,.050,.42)),('azulc',(.006,.04,.32)),10,7,paso=3.),inflada(m,(4.4 if am else 3.4)+z,('bril',c) if am else ('blan',(.93,.93,.93)),('brib',(.80,.20,.002)) if am else ('blan',(.62,.64,.70)),*RR,paso=2.2)]
        return q,(0,0,2480,2*O_)
    an=que.endswith('n');p=que.strip('n');T,B=(CY+200,CY+760) if an else (CY+160,CY+800);q=[rayos('amT',1240,y(860),(255,176,0),(255,176,0),30,luz=((255,200,30),1500,.25),giro=0),f];G,h=glf(p);w=[g.shape[1] for g in G]
    if an:                                                       # angosto: dos productos con su precio en la misma fila (tarjeta de 690)
        k=(530-14)/sum(w);w1=w[0]*k;sw=84;gs=8;x1=895+(690-622)/2+sw+gs;x2=x1+w1+14;caj=(895,CY,690,CH)
    else: k=340/max(w[1],1);w1=w[0]*k;x1=1228-w1;x2=1252;gs=16;sw=min(158,x1-gs-CX-24);caj=(CX,CY,CW,CH)
    M=np.maximum(pone([(p[0],x1,x1+w1)],T,B,0),pone([(p[1],x2,x2+w[1]*k)],T,B,0));M=np.maximum(M,pone([('S/',x1-gs-sw,x1-gs)],T,T+sw*1.62,7 if not an else 5));p1,pl=placas(M,19,.01,18)
    rj=lambda X,Y:np.stack([.66-.10*np.clip((Y-T)/(B-T),0,1),.004+0*X,.010+0*X],-1);return q+[inflada(p1,1.5,('filo',(.93,.93,.93)),('rojoc',(.20,.004,.008)),8,6,paso=3.),inflada(M,3.4,('rojo',rj),('rojoc',(.34,.004,.010)),*((40,24) if an else (46,27)),paso=2.4)],caj
if __name__=='__main__':
    for que in sys.argv[1].split(','):
        t=time.time();esc,n,sal=float(sys.argv[2]),int(sys.argv[3]),sys.argv[4]+que+'.png';q,(x0,y0,w_,h_)=escena_(que);cam=ES.recorte(x0,y0-DY_,w_,h_);w,h=int(w_*esc),int(h_*esc);b=N7+'/d/'+sal[:-4];escena(q,cam,ES.luces(),ES.AM2,TEX,b+'.bin')
        A_=traza(b+'.bin',w,h,n,7,1,b+'.raw');D=limpia(A_);im=np.clip(revela(D,1.34),0,1);cv2.imwrite(f'{N7}/{sal}',(im[...,::-1]*255+.5).astype(np.uint8));print(sal,'%.0f s'%(time.time()-t),w,h,flush=True);os.remove(b+'.bin')
