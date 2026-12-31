# 3D del remate de panetones: títulos «¡REMATE!» y «¡ÚLTIMO DÍA!» y los 5 precios. Uso: python3 remate3d.py titulos|precios escala muestras salida.png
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
def pone(grupos,T,B,sep,esp=100):
    """grupos: [(texto, x0, x1)] cada uno llena su ancho"""
    M=None
    for txt,x0,x1 in grupos:
        G,h=glf(txt);n=sum(g is not None for g in G);k=((x1-x0)-sep*(n-1)-esp*(len(G)-n))/sum(g.shape[1] for g in G if g is not None);x=x0
        if M is None: M=np.zeros((h+800,2480*3),np.uint8)
        for g in G:
            if g is None: x+=esp;continue
            w=g.shape[1]*k;a,b=round(x*3),round((x+w)*3);M[:,a:b]=np.maximum(M[:,a:b],cv2.resize(g,(b-a,g.shape[0]),interpolation=cv2.INTER_AREA));x+=w+sep
        print(txt,'estira %.2f'%((B(0)-T(0))/(h*k)))
    v=(Y_-T(X_))/(B(X_)-T(X_))*h+400;return cv2.remap(M,(X_*3-.5).astype(np.float32),(v-.5).astype(np.float32),cv2.INTER_LINEAR,borderValue=0).astype(np.float32)/255
def placas(m,R1,R2,C):
    out,_=L4.dist(m);q=(out<R1+C).astype(np.uint8);q[0]=0;q[-1]=0;din=cv2.distanceTransform(q,cv2.DIST_L2,5)/E_;p1=L4.tapa(np.clip((din-C)*E_+.5,0,1).astype(np.float32));o1=cv2.distanceTransform((p1<.5).astype(np.uint8),cv2.DIST_L2,5)/E_;return p1,L4.tapa(np.where(o1<=0,1.,np.clip((R2-o1)*E_+.5,0,1)).astype(np.float32))
K_=lambda v:(lambda X:v+0*X)
O_=859   # el segundo encabezado va una hoja más abajo
TIT=[([('¡REM',150,1228),('ATE!',1252,2316)],122,570,(58,40),'am'),([('PANETONES',150,1190),('DESDE S/ 14',1290,2330)],664,800,(24,18),'bl'),
     ([('¡ÚLTIM',92,1231),('O DÍA!',1249,2372)],O_+205,O_+574,(44,31),'am'),([('REMATE DE',190,1190),('PANETONES',1290,2290)],O_+664,O_+800,(24,18),'bl')]
PRE=[(14,0,0),(18,826,0),(20,1653,0),(22,0,858),(25,826,858)]      # precio y esquina de su tarjeta amarilla (620 x 838, corrida 103 y 10)
mat('rojo',.36,.020);mat('rojoc',.45,.02);mat('blan',.34,.04)
def escena_(que):
    y=lambda a:a-DY_;f=ES.fondo();f.m=f.m[1:];Q=[]
    if que=='titulos':
        q=[rayos('rj%d'%i,1240,y(1900+i*O_),(224,24,38),(166,10,26),30,caja=(-1600,(-1600,y(O_))[i],4100,(y(O_),5200)[i]),luz=((255,92,30),1250,.62),giro=.05) for i in (0,1)]+[f]
        for gr,T,B,RR,co in TIT:
            am=co=='am';m=pone(gr,K_(T),K_(B),15 if am else 9,100 if am else 46);p1,pl=placas(m,*((33,10,24) if am else (24,8,20)));c=lambda X,Y,T=T,B=B:np.stack([np.ones_like(X),.53-.27*np.clip((Y-T-.3*(B-T))/(.7*(B-T)),0,1)**1.3,.004+0*X],-1);Q.append((m,RR))
            q+=[inflada(pl,2.3,('filo',(.92,.92,.92)),('azulc',(.006,.035,.30)),7,5,paso=3.),inflada(p1,2.6,('azul',(.006,.050,.42)),('azulc',(.006,.04,.32)),10,7,paso=3.),inflada(m,4.6 if am else 3.7,('bril',c) if am else ('blan',(.93,.93,.93)),('brib',(.80,.20,.002)) if am else ('blan',(.62,.64,.70)),*RR,paso=2.2)]
    elif que=='hoy':                                            # recuadro final: 1180 x 420 en (650,650)
        q=[rayos('rjH',1240,y(1500),(224,24,38),(166,10,26),30,luz=((255,92,30),700,.55),giro=.05),f];T,B,RR=650+56,650+244,(32,24);m=pone([('SOLO',738,1262),('HOY',1346,1742)],K_(T),K_(B),12);p1,pl=placas(m,26,8,20);c=lambda X,Y:np.stack([np.ones_like(X),.53-.27*np.clip((Y-T-.3*(B-T))/(.7*(B-T)),0,1)**1.3,.004+0*X],-1)
        q+=[inflada(pl,2.0,('filo',(.92,.92,.92)),('azulc',(.006,.035,.30)),6,4,paso=2.6),inflada(p1,2.3,('azul',(.006,.050,.42)),('azulc',(.006,.04,.32)),9,6,paso=2.6),inflada(m,3.8,('bril',c),('brib',(.80,.20,.002)),*RR,paso=2.)]
    else:
        q=[rayos('amT',1240,y(860),(255,176,0),(255,176,0),30,luz=((255,200,30),1500,.25),giro=0),f];M=np.zeros((H2,W2),np.float32);RR=(54,38)
        for p,x,yy in PRE: x+=103;yy+=10;M=np.maximum(M,np.maximum(pone([('S/',x+26,x+134)],K_(yy+178),K_(yy+340),6),pone([(str(p),x+150,x+596)],K_(yy+178),K_(yy+642),14)))
        p1,pl=placas(M,16,.01,16);Q.append((M,RR));rj=lambda X,Y:np.stack([.66-.12*np.clip(((Y%858)-190)/450,0,1),.004+0*X,.010+0*X],-1)
        q+=[inflada(p1,2.0,('filo',(.93,.93,.93)),('rojoc',(.20,.004,.008)),8,6,paso=3.),inflada(M,4.0,('rojo',rj),('rojoc',(.34,.004,.010)),*RR,paso=2.2)]
    return q,Q
if __name__=='__main__':
    t=time.time();que,esc,n,sal=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4];w_,h_=(1180,476) if que=='hoy' else (2480,1717);q,_=escena_(que);cam=ES.recorte(650,650-DY_,w_,h_) if que=='hoy' else ES.recorte(0,-DY_,w_,h_);w,h=int(w_*esc),int(h_*esc);b=N7+'/d/'+sal[:-4];escena(q,cam,ES.luces(),ES.AM2,TEX,b+'.bin');print('armado %.0f s'%(time.time()-t),flush=True)
    A_=traza(b+'.bin',w,h,n,7,1,b+'.raw');D=limpia(A_);im=np.clip(revela(D,1.34),0,1);cv2.imwrite(f'{N7}/{sal}',(im[...,::-1]*255+.5).astype(np.uint8));print('%.0f s'%(time.time()-t),w,h);os.remove(b+'.bin')
