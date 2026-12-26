from luzc import *
import sys
PL=[199,8,8,-4.2,14.9,3.2,.76]
def llena(det=1):
    q=[canasta().mueve(rot('y',-24))]
    A=lambda o,M=None,t=(0,0,0),k=1.: q.append(o.mueve(M,t,k))
    A(pina(s=2),rot('y',20)@rot('z',-9),(4.6,16.4,-4.6),1.0)
    for i,(x,z,ry,rx,rz,l,s) in enumerate([(-6.6,-5.4,30,-12,13,13.5,1),(-2.8,-6.8,4,-9,3,14.5,2.6),(-8.6,-2.2,52,-14,20,12,4),(-5.2,-1.5,18,-4,8,12.0,5.5),(.6,-6.4,-18,-8,-6,12,7.1)]): A(lechuga(l,l*.46,s,1.15),rot('z',rz)@rot('y',ry)@rot('x',rx),(x,9.6,z))
    b=mano(4);A(b,rot('z',PL[0])@rot('y',PL[1])@rot('x',PL[2]),PL[3:6],PL[6])
    A(naranja(3.7,s=2),rot('z',-22)@rot('x',24),(1.4,13.5,4.2));A(naranja(3.5,s=5),rot('x',50),(9.4,12.6,-1.2))
    A(manzana(3.75,s=1),rot('z',14)@rot('x',26),(-3.3,12.2,8.9));A(manzana(3.6,s=4),rot('z',-16)@rot('x',30),(6.4,14.8,1.2))
    A(tomate(3.4,s=1),rot('z',-10)@rot('x',34),(8.2,12.2,6.0))
    A(palta_media(2.75),rot('z',-14)@rot('y',6)@rot('x',-24),(2.7,13.9,9.5))
    g=np.random.default_rng(5);pt=[]
    for y,n,rx,rz in ((0,5,2.0,1.4),(-1.5,5,1.9,1.3),(-3.0,4,1.5,1.0),(-4.4,3,1.0,.8),(-5.7,1,0,0)):
        for i in range(n): a=2*pi*i/n+y;pt.append((rx*np.cos(a)+g.normal()*.12,y+g.normal()*.15,rz*np.sin(a)+g.normal()*.1))
    A(uvas(pt,1.0,s=3),rot('z',4),(-9.6,12.6,7.0));return q
C=dict(ojo=(0,34,95),mira=(0,15.0,0),alto=37.5)
if __name__=='__main__':
    w,h,n=map(int,sys.argv[1:4]);tira(llena(),C,w,h,n,sys.argv[4],exp=.80,guarda=sys.argv[4][:-4])
