# 1 · La media naranja
from nar2 import *
from m3 import cj
def hace(S=13,g=4.2,R=62,cy=46,palo=17,cas=13.5,luz=4.4,ex=1.02,gap=3.2):
    F=fuente('familjengrotesk',wght=700);pl=Plancha(-20,-45,700,150,S)
    cortes=(-90,-49,-11,26,60,90);cu=((-.17,.60,.97,2.0),(.20,.68,.97,1.7))
    D,ga,fx=d2(pl,0,cy,R,palo,cas,luz,cortes,ex=ex,cu=cu,sep=4.6,rr=3.4)
    # versión para fondo de color: media rodaja blanca entera con sus gajos
    cx=palo;t=np.radians(np.linspace(-90,90,160))
    DB=pl.poli([np.vstack([[0,cy-R],np.c_[cx+R*ex*np.cos(t),cy+R*np.sin(t)],[0,cy+R]])]);DB=pl.redondea(DB,2.6,0)
    g2=gajos2(pl,cx+.6,cy,R-6.5,cortes,ex=ex,cu=((-.17,.62,.97,2.0),(.20,.72,.97,1.6)),sep=4.6,rr=3.6);g2=cv2.subtract(g2,pl.poli([np.array([[-9,-90],[cx-3.5,-90],[cx-3.5,220],[-9,220]],float)]));g2=pl.redondea(g2,1.4,0)
    o=junta(F,'on Lucho',gap+2*g,esp=20)
    LD=lambda y: palo+R*ex*math.sqrt(max(0,1-((y-cy)/R)**2))
    ys=np.arange(-45,150,1.5);Lo,_=perfiles(F,'o',ys);dd=max((LD(y) if abs(y-cy)<R else -99)-l for y,l in zip(ys,Lo) if not np.isnan(l))
    dx=-o[0][1]+dd+3.6+g;m=pl.nueva()
    for c,x in o:
        q=pl.letra(F,c,x+dx);q=pl.engorda(q,g);q=pl.redondea(q,1.5,1.4);m=cv2.max(m,pl.tinta(q,.55))
    xL=o[2][1]+dx;x0,y0,x1,y1=cj(pl,m)
    t,a,w=micro(pl,'MINIMARKET',x1-1,y1+20,14.5,tr=7,al='d')
    return dict(D=pl.trazo(D,.05),DB=pl.trazo(DB,.05),ga=pl.trazo(ga,.04),ga2=pl.trazo(g2,.04),let=pl.trazo(m,.05),mini=pl.trazo(t,.04),caja=(0,cy-R,x1,y1+20),caja0=(0,cy-R,x1,cy+R),ico=(0,cy-R,palo+R*ex,cy+R))
