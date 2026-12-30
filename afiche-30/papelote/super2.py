# el afiche de supermercado, más llamativo (David, 30 dic, 2:54 p. m.): rayos, placa azul detrás de las letras y estallido «¡GANA!»
# Uso: python3 super2.py arriba|abajo|todo escala muestras salida.png
from super import *
AZ=(('mate',(.006,.040,.30)),('mateb',(.004,.024,.17)));AM_=(('caraoro',(1.0,.50,.003)),('cantooro',(.86,.26,.002)));RJ_=(('mate',(.62,.009,.020)),('mateb',(.33,.005,.012)))
def placa(i0,r,prof=1.3):
    """contorno grueso detrás de lo que se puso desde OCU[i0]"""
    q=[]
    for m,px,py,e in list(OCU[i0:]):
        R=int(r*RO.S);k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*R+1,2*R+1));d=cv2.dilate(((m>127)*255).astype(np.uint8),k);d[:3]=0;d[-3:]=0;d[:,:3]=0;d[:,-3:]=0;x,y,u=ES.al_mundo(px,py,-20+prof);z=e*u;q.append(letra3(cv2.GaussianBlur(d,(0,0),2.),RO.S,x-8*z,y+8*z,z,-20,prof,*AZ))
    return q
def giro(P,cx,cy,g):
    x,y,_=ES.al_mundo(cx,cy,-18)
    for p in P: p.mueve(None,(-x,-y,0));p.mueve(rot('z',g));p.mueve(None,(x,y,0))
    return P
def estallido(cx,cy,rx,ry,n=20,den=.80,prof=1.7):
    H=RO.Hoja_(200,100);a=np.pi*np.arange(2*n)/n-np.pi/2;k=np.where(np.arange(2*n)%2==0,1,den);H.mas([(100+99*k[i]*np.cos(a[i]),50+49.5*k[i]*np.sin(a[i])) for i in range(2*n)]);m=cv2.GaussianBlur(H.im,(0,0),1.2);x,y,u=ES.al_mundo(cx-rx,cy-ry,-20+prof);e=2*rx/200;z=e*u;p=letra3(m,RO.S,x-8*z,y+8*z,z,-20,prof,*AM_)
    return p
def armarS2():
    f=ES.fondo();f.m=f.m[1:];y=lambda a:a-DY_;q=[rayos('rjS',1240,y(1900),(224,24,38),(166,10,26),30,luz=((255,92,30),1250,.62),giro=.05),f]
    i=len(OCU);a,_=pon_linea('GRAN',y(98),[(9,66.5)],24.4,19.4,10.5,alto=712,corte=2,prof=3.0);q+=a+placa(i,5.6)
    i=len(OCU);a,_=pon_linea('SORTEO',y(FI+74),[(3,46.2),(9,48.2)],19.2,16.2,10.2,alto=682,corte=3,prof=2.8,col=OR);q+=a+placa(i,5.6)
    for p in canasta(True)+productos(): q.append(p)
    e=[estallido(2086,y(1886),354,172,den=.83)];a,_=pon_linea('¡GANA!',y(1886-70),[(9,60)],22.5,18.4,8.0,alto=140,xc=2086,prof=2.7,col=RJ_);q+=giro(e+a,2086,y(1886),5)
    q.append(cartel_hoy().mueve(rot('x',-3)@rot('y',-8),(15.75,0,9.4)));return q
if __name__=='__main__':
    t=time.time();cual,esc,n,sal=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4];y0,h_={'arriba':(0,1717),'abajo':(1717,1718),'todo':(0,3435)}[cual];w_=2480
    q=armarS2();cam=ES.recorte(0,y0-DY_,w_,h_);w,h=int(w_*esc),int(h_*esc);b=N7+'/d/'+sal[:-4];escena(q,cam,ES.luces(),ES.AM2,TEX,b+'.bin');print('armado %.0f s'%(time.time()-t),flush=True)
    A_=traza(b+'.bin',w,h,n,7,1,b+'.raw');D=limpia(A_);im=np.clip(revela(D,1.34),0,1);cv2.imwrite(f'{N7}/{sal}',(im[...,::-1]*255+.5).astype(np.uint8));print('%.0f s'%(time.time()-t),w,h);os.remove(b+'.bin')
