# la canasta de víveres armada: qué va en cada sitio
from packs import *
from luzc import *
def botella_aceite(): 
    q=giro_(suave([(0,0),(1.75,0),(2.05,.35),(2.1,1.2),(1.98,2.6),(2.1,3.4),(2.12,9.6),(1.95,10.6),(2.02,11.2),(1.6,12.6),(.95,13.9),(.80,14.6),(.80,15.0),(0,15.0)],300),140,(.985,.72,.20),'vidrio');q.suma(giro_([(2.16,3.9),(2.16,9.2)],160,m=mt('aceite',.3),uvh=(3.9,9.2),gr=pi*1.35));q.suma(giro_(suave([(0,16.1),(.92,16.1),(1.02,15.95),(1.04,14.7),(.9,14.6)],50),90,(.80,.02,.03),'tapa'));return q
def frasco():
    q=giro_(suave([(0,0),(2.1,0),(2.3,.3),(2.32,4.6),(2.1,5.2),(1.86,5.5),(1.86,6.2),(0,6.2)],140),120,(.80,.035,.03),'vidrio');q.suma(giro_([(2.345,.9),(2.345,4.2)],160,m=mt('merme',.3),uvh=(.9,4.2)));q.suma(giro_(suave([(0,6.95),(1.95,6.95),(2.08,6.8),(2.08,5.75),(1.9,5.72)],60),120,(.90,.55,.06),'tapa'));return q
def caja_paneton(): return caja3(10,11,10,{'z':('paneton',(0,.5,0,1)),'x':('paneton',(.5,1,0,1)),'X':('paneton',(.5,1,0,1)),'*':(.02,.16,.21)},taper=.06)
def chocolate(): return caja3(4.9,8.8,.95,{'z':('choco',(0,1,0,1)),'*':(.12,.03,.012)},r=.12)
def galletas(): return caja3(10.5,3.5,2.9,{'z':('galletas',(0,1,0,1)),'y':(.85,.55,.03),'*':(.75,.03,.03)},r=.35)
mat('tarjeta',.9,0,emi=.30)
RC=15.2;HC=8.6
def canasta_llena(moño=True):
    q=[];A=lambda o,x,y,z,ry=0,rz=0,rx=0,k=1.: q.append(o.mueve(rot('z',rz)@rot('x',rx)@rot('y',ry),(x,y,z),k))
    q.append(canasta_fina(10.6,RC,HC,s=3,alto=17.5).mueve(rot('y',-5)));q.append(viruta(520,RC-3.4,HC-1.2,2,alto=1.4))
    # atras
    A(almohada(8.6,13.6,3.6,'arroz',1),-9.8,6.4,.3,9,8,-7);A(caja_paneton(),-1.9,8.3,-5.0,-10,0,-3,1.02);A(botella_aceite(),5.0,8.9,-4.6,-5,-1.5,-2,.97);A(almohada(4.7,15.8,2.3,'fideos',4,sello=.035),11.6,6.9,-3.0,-10,-13,-5)
    # medio
    A(almohada(7.2,11.2,3.1,'avena',5),7.7,4.9,1.6,-8,-4,-9)
    # adelante
    A(lata(2.2,6.3,'leche'),-10.1,7.0,6.0,8,6,-9);A(almohada(6.3,10.0,2.7,'lenteja',2),-4.5,5.7,7.0,4,2,-13);A(frasco(),.3,7.0,8.6,-4,-1,-10,1.02);A(lata(2.55,2.75,'atun',True),5.4,7.0,8.0,-8,-3,-8);A(lata(2.55,2.75,'atun',True),5.3,9.75,7.6,6,-3,-8);A(chocolate(),10.3,6.8,5.2,-18,-11,-9)
    pf=np.array([(1.5,.8),(1.55,9.4),(1.4,11),(.92,12.4),(.45,13.6)]);yy=np.linspace(.8,13.6,24);ww=np.interp(yy,pf[:,1],pf[:,0]);k=np.linspace(-1,1,13);X=k[:,None]*ww[None];t=Pieza();v=np.clip(np.abs(k),0,1)[:,None,None]**1.6;co=np.array([1.,.86,.52])*(1-v)+np.array([.70,.34,.05])*v;co=np.repeat(co,24,1)*(.80+.20*np.linspace(0,1,24))[None,:,None];t.pon(np.stack([X,np.repeat(yy[None],13,0),0*X-2.4],-1),co,'tarjeta');A(t,5.0,8.9,-4.6,-5,-1.5,-2,.97)   # tarjeta clara detras de la botella: asi se ve dorado el aceite
    if moño: A(mono(5.2,3.2,(.60,.0075,.020),s=1),0.2,HC-1.7,RC+1.0,-2,0,-8,1.0)
    return q
if __name__=='__main__':
    import sys
    q=canasta_llena();X,Z=np.meshgrid(np.linspace(-60,60,4),np.linspace(-30,40,4),indexing='ij');p=Pieza();p.pon(np.stack([X,0*X,Z],-1)[:,::-1],(.78,.77,.75),'mesa');q.append(p);p=Pieza();X,Y=np.meshgrid(np.linspace(-80,80,4),np.linspace(-5,90,4),indexing='ij');p.pon(np.stack([X,Y,0*X-20],-1),(.62,.012,.022),'pared');q.append(p)
    cam=dict(ojo=(0,22,112),mira=(0,22,0),alto=36,dy=-.24);escena(q,cam,estudio(1.),AMB,TEX,'d/c.bin');W,H=900,900;A_=traza('d/c.bin',W,H,int(sys.argv[1]),9,1,'d/c.raw');D=limpia(A_);im=np.clip(revela(D,.95),0,1);cv2.imwrite('c1.png',(im[...,::-1]*255+.5).astype(np.uint8))
