# 5 · El óvalo
from aprieta import *
from firma import micro
from m3 import cj
def elipse_d(cx,cy,a,b): return f'M{cx-a:.2f} {cy:.2f}A{a:.2f} {b:.2f} 0 1 1 {cx+a:.2f} {cy:.2f}A{a:.2f} {b:.2f} 0 1 1 {cx-a:.2f} {cy:.2f}Z'
def hace(S=12,sk=.17,ex=1.22,g=1.7,gap=3.4):
    F=fuente('anton');o=junta(F,'LUCHO',gap+2*g,ex=ex,sk=sk);pl=Plancha(-120,-120,640,280,S);m=pl.nueva()
    for ch,x in o:
        q=pl.letra(F,ch,x,ex=ex,ey=1,sk=sk);q=pl.engorda(q,g);q=pl.redondea(q,1.5,1.2);m=cv2.max(m,pl.tinta(q,.5))
    x0,y0,x1,y1=cj(pl,m)
    # «Don» con pincel, un poco en subida
    F2=fuente('yellowtail');s=.74;x=0;C=[]
    for ch in 'Don': C+=[c*s+[x,0] for c in contornos(F2,ch)];x+=ancho(F2,ch)*s
    r=math.radians(-7);R=np.array([[math.cos(r),math.sin(r)],[-math.sin(r),math.cos(r)]])
    q=pl.poli([c@R+[x0+14,-66] for c in C]);q=pl.engorda(q,3.1);q=pl.redondea(q,1.,.9);q=pl.tinta(q,.6)
    m=cv2.subtract(m,pl.engorda(q,4.2))                                  # filo rojo entre el nombre y la firma
    m=pl.redondea(m,.8,0)
    cx=(x0+x1)/2-2;t,_,_=micro(pl,'MINIMARKET',cx-3,124,14.5,tr=9)
    a=(x1-x0)*.66;b=a*.585;cy=37
    return dict(luc=pl.trazo(m,.05),don=pl.trazo(q,.05),mini=pl.trazo(t,.04),ov=(cx,cy,a,b))
def pinta(R,fondo=None,anillo='#0B2D6B',rojo='#C8102E',bl='#fff',don='#FFC72C'):
    cx,cy,a,b=R['ov'];g=''
    g+=P(elipse_d(cx,cy,a+15,b+15),anillo)+P(elipse_d(cx,cy,a+8.5,b+8.5),bl)+P(elipse_d(cx,cy,a+1.5,b+1.5),rojo)
    return g+P(R['luc'],bl)+P(R['don'],don)+P(R['mini'],bl),(cx-a-15,cy-b-15,cx+a+15,cy+b+15)
