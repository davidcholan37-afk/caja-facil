# 3 · El clásico
from l3 import *
def poly(pl,m,pts): cv2.fillPoly(m,[pl.px(pts)],255,cv2.LINE_8,8);return m
def clasico3(S=14,g=4.4,lead=87,gap=3.2):
    F=fuente('corben');b=dict(junta(F,'Lucho'[:4],gap+2*g));b2=junta(F,'Lucho',gap+2*g)
    xL,xu,xc,xh,xo=[x for _,x in b2]
    hs=tramos(F,'h',45)[0];hL,hR=xh+hs[0]-g,xh+hs[1]+g
    ls=tramos(F,'L',50)[0];ds=tramos(F,'D',50)[0]
    a=junta(F,'Don',gap+2*g);xD,xO,xn=[x for _,x in a]
    d=(xL+ls[0])-(xD+ds[0]);xD+=d;xO+=d;xn+=d                    # palo de la D a plomo con el de la L
    ns=tramos(F,'n',80)[-1];e=hR-(xn+ns[1]+g);xO+=e*.5;xn+=e      # el palo de la n cae justo en el de la h
    nL,nR=xn+ns[0]-g,xn+ns[1]+g
    pl=Plancha(-25,-35,460,240,S);sal=pl.nueva()
    def g_(letras,extra=None):
        m=pl.nueva()
        for ch,x,y in letras: m=pl.letra(F,ch,x,y,m=m)
        m=pl.engorda(m,g)
        if extra: m=extra(m)
        m=pl.redondea(m,1.4,1.9);return pl.tinta(m,.6)
    lx=xL+ls[0]-g;lr=xL+ls[1]+g;dr=xD+ds[1]+g
    A=g_([('D',xD,0),('L',xL,lead)],lambda m:poly(pl,m,[(lx,40),(dr,40),(lr,lead+50),(lx,lead+50)]))
    B=g_([('n',xn,0),('h',xh,lead)],lambda m:poly(pl,m,[(nL,66),(nR,66),(hR,lead+50),(hL,lead+50),(hL,86),(nL,84)]))
    for q in (A,B): sal=cv2.max(sal,q)
    for ch,x,y in (('o',xO,0),('u',xu,lead),('c',xc,lead),('o',xo,lead)):
        q=g_([(ch,x,y)]);q=cv2.subtract(q,pl.engorda(sal,gap*.72));sal=cv2.max(sal,q)
    return pl,sal,dict(hR=hR)
def linea3(S=14,g=4.4,gap=3.2,esp=20):
    """en una línea, para franjas"""
    F=fuente('corben');o=junta(F,'Don Lucho',gap+2*g,esp=esp);pl=Plancha(-120,-35,860,160,S);sal=pl.nueva()
    for ch,x in o:
        m=pl.letra(F,ch,x);m=pl.engorda(m,g);m=pl.redondea(m,1.4,1.9);m=pl.tinta(m,.6)
        if sal.any(): m=cv2.subtract(m,pl.engorda(sal,gap*.72))
        sal=cv2.max(sal,m)
    return pl,sal
def cj(pl,m): a,b,c,d=hueco(m);S=pl.S;return a/S+pl.x0,b/S+pl.y0,(c+1)/S+pl.x0,(d+1)/S+pl.y0
def hace():
    pl,m,k=clasico3();x0,y0,x1,y1=cj(pl,m);cx=(k['hR']+x1)/2+3.5;tm,th=tomate(pl,cx,45,30)
    t,a,w=micro(pl,'MINIMARKET',x1-1.5,y1+20.5,14.5,tr=7,al='d')
    R=dict(let=pl.trazo(m,.05),tom=pl.trazo(tm,.05),ho=pl.trazo(th,.05),mini=pl.trazo(t,.04),caja=(x0,y0,x1,y1+20.5))
    p2,m2=linea3();a0,b0,a1,b1=cj(p2,m2);t2,h2=tomate(p2,a0-40,54,33)
    R['lin']=dict(let=p2.trazo(m2,.05),tom=p2.trazo(t2,.05),ho=p2.trazo(h2,.05),caja=(a0-78,min(b0,14),a1,b1))
    p3=Plancha(-60,-60,60,60,24);t3,h3=tomate(p3,0,5,42);R['ico']=dict(tom=p3.trazo(t3,.04),ho=p3.trazo(h3,.04))
    return R
