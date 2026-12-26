# 2 · La firma
from firma import *
from m3 import cj
def hace(S=13,g=3.2):
    F=fuente('yellowtail');pl=Plancha(-45,-45,620,190,S);m=pl.nueva();x=0;X=[]
    for ch in 'Don Lucho':
        if ch!=' ': m=pl.letra(F,ch,x,m=m);X.append(x)
        x+=ancho(F,ch)*(1 if ch!=' ' else .5)
    m=pl.engorda(m,g);m=pl.redondea(m,1.2,1.1);m=pl.tinta(m,.9)
    x0,y0,x1,y1=cj(pl,m)
    t,a,w=micro(pl,'MINIMARKET',x1-26,y1+21,15,tr=8,al='d')
    # inicial para el ícono
    q=pl.letra(F,'D',0);q=pl.engorda(q,4.6);q=pl.redondea(q,1.2,1.1);q=pl.tinta(q,.9);c=cj(pl,q)
    return dict(let=pl.trazo(m,.05),mini=pl.trazo(t,.04),caja=(x0,y0,x1,y1+21),caja0=(x0,y0,x1,y1),D=pl.trazo(q,.05),dcaja=c)
