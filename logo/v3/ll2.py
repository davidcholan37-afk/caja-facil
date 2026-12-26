from luzc import *
import sys
PB=[-3.0,24.6,2.8,.70]
def llenab(marca=None):
    q=[bolsa(marca=marca).mueve(rot('y',-20))]
    A=lambda o,M=None,t=(0,0,0),k=1.: q.append(o.mueve(M,t,k))
    A(baguette(13.5,2.25,s=1),rot('z',-11)@rot('y',-22)@rot('x',-3),(5.4,26.6,-3.0));A(baguette(13.,2.15,s=4),rot('z',-20)@rot('y',14)@rot('x',-8),(7.0,24.8,-4.6))
    for x,z,ry,rx,rz,l,s in [(-5.6,-3.4,28,-10,15,15.0,1),(-2.2,-4.8,4,-8,3,17.0,2.6),(-6.2,-2.2,44,-6,25,13.0,4),(-3.8,-2.4,16,2,9,14.2,5.5),(1.2,-5.0,-14,-10,-6,15.5,7.1)]: A(lechuga(l,l*.40,s,1.15),rot('z',rz)@rot('y',ry)@rot('x',rx),(x,18.6,z))
    A(botella(),rot('z',3)@rot('y',10),(1.5,16.2,-.6),1.0)
    A(mano(3,s=2),rot('z',204)@rot('y',10)@rot('x',8),PB[:3],PB[3])
    A(manzana(3.35,s=1),rot('z',12)@rot('x',24),(-1.1,22.3,1.3));A(naranja(3.25,s=2),rot('z',-22)@rot('x',30),(4.7,21.9,.0));A(tomate(2.7,s=1),rot('z',-14)@rot('x',30),(2.1,21.8,2.0))
    return q
D_=1-cv2.imread('d2.png',cv2.IMREAD_UNCHANGED)[...,3].astype(float)/255;D_=1-D_
MARCA=(D_,0.,9.4,8.2)
C=dict(ojo=(0,36,95),mira=(-1.2,19.5,0),alto=45)
if __name__=='__main__':
    w,h,n=map(int,sys.argv[1:4]);tira(llenab(MARCA),C,w,h,n,sys.argv[4],exp=.80,guarda=sys.argv[4][:-4])
