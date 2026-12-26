from frutas import *
import cv2,time,sys
L=[((-26,34,30),(9,0,9),(0,8,-6),(17,16.4,15.5),0),((34,18,22),(5,0,-8),(0,9,0),(5.2,5.6,6.4),0),((6,26,-34),(12,0,0),(0,7,5),(12,12,12.5),0)]
def lz(c,u,w,e,ve):  # orientar para que alumbre al centro
    c,u,w=map(np.asarray,(c,u,w));n=np.cross(u,w)
    if np.dot(n,-c)<0: u=-u
    return (c,u,w,e,ve)
L=[lz(*l) for l in L]
E_={0:0,1:(.55,.60,.70),4:(.75,.76,.78),7:(.42,.40,.38)}
ob=[manzana(s=1),naranja(s=2,hoja=True),tomate(s=1),penca(5),palta_media(),pina(),lechuga(s=1),baguette(),zanahoria(),botella(),uvas([(0,0,0),(1.7,.3,.3),(.8,-1.4,.6),(-1,-1.2,.8),(2.3,-1.5,0),(.6,-2.9,.5)]),lechuga(s=4,rizo=1.3)]
pos=[(-15,17,0),(-5,17,0),(5,17,0),(16,14,0),(-15,6,0),(-4,5,0),(6,2,0),(17,4,0),(-16,-4,0),(-6,-14,0),(3,-6,0),(13,-14,0)]
esc=[1,1,1,.55,1,.72,.9,.42,.8,.7,1.2,.9]
P=[o.mueve(rot('y',-18) if i not in(3,4) else rot('y',20),p,k) for i,(o,p,k) in enumerate(zip(ob,pos,esc))]
t=time.time();escena(P,dict(ojo=(0,24,95),mira=(0,3,0),alto=50),L,E_);A=traza('d/e.bin',900,900,int(sys.argv[1]) if len(sys.argv)>1 else 24,4);print('seg',time.time()-t)
D=limpia(A);a=A[...,3:4];im=revela(D/np.maximum(a,.02));im=im*a+1*(1-a);cv2.imwrite('p1.png',(np.clip(im[...,::-1],0,1)*255).astype(np.uint8))
