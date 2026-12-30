# la pared con rayos, sin las letras (para ponerles encima las letras nuevas)
from super2 import *
def solo():
    f=ES.fondo();f.m=f.m[1:];y=lambda a:a-DY_;q=[rayos('rjS',1240,y(1900),(224,24,38),(166,10,26),30,luz=((255,92,30),1250,.62),giro=.05),f]
    for p in canasta(True)+productos(): q.append(p)
    e=[estallido(2086,y(1886),354,172,den=.83)];a,_=pon_linea('¡GANA!',y(1886-70),[(9,60)],22.5,18.4,8.0,alto=140,xc=2086,prof=2.7,col=RJ_);q+=giro(e+a,2086,y(1886),5)
    q.append(cartel_hoy().mueve(rot('x',-3)@rot('y',-8),(15.75,0,9.4)));return q
t=time.time();esc,n,sal=.8,10,'Fon.png';y0,h_=0,1717;w_=2480;q=solo();cam=ES.recorte(0,y0-DY_,w_,h_);w,h=int(w_*esc),int(h_*esc);b=N7+'/d/Fon';escena(q,cam,ES.luces(),ES.AM2,TEX,b+'.bin');print('armado %.0f s'%(time.time()-t),flush=True)
A_=traza(b+'.bin',w,h,n,7,1,b+'.raw');D=limpia(A_);im=np.clip(revela(D,1.34),0,1);cv2.imwrite(f'{N7}/{sal}',(im[...,::-1]*255+.5).astype(np.uint8));print('%.0f s'%(time.time()-t),w,h);os.remove(b+'.bin')
