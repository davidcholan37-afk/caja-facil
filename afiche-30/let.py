# letras de los dos logos mejorados: rojo suelto + MINIMARKET en verde debajo, a todo el ancho
import sys; sys.path[:0]=['/home/claude/work/logo/n','/home/claude/work/logo/m']
import json,math
from forja import *
from m3 import cj
RO='#D3142B';VD='#128A3A'
def linea(pl,txt,x0,x1,y,alto,ej,ruta='ofl/archivo/Archivo[wdth,wght].ttf',sk=0):
    """reparte las letras de x0 a x1, con el mismo aire entre todas"""
    F=fuente(ruta,**ej);e=alto/100;B=[]
    for ch in txt: C=[c*[1,1] for c in contornos(F,ch)];C=[np.c_[c[:,0]+sk*(100-c[:,1]),c[:,1]] for c in C];X=np.vstack(C)[:,0];B.append((C,X.min(),X.max()))
    tot=sum(b-a for _,a,b in B)*e;g=((x1-x0)-tot)/(len(txt)-1);x=x0;m=pl.nueva()
    for C,a,b in B: m=pl.poli([(c-[a,0])*e+[x,y-100*e] for c in C],m);x+=(b-a)*e+g
    return m,g
def siete():
    from mas import bloque
    d,xl,xf=bloque();return d,xf
def bez(p,n): 
    t=np.linspace(0,1,n)[:,None];p=np.asarray(p,float);return (1-t)**3*p[0]+3*t*(1-t)**2*p[1]+3*t*t*(1-t)*p[2]+t**3*p[3]
def cola_(c0,g=15.5):
    """rasgo: sale de la «o», da la vuelta y regresa por debajo de todo el nombre afinándose hasta una punta"""
    X=c0[2];a=bez([(X-40,93),(X-22,92.2),(X-6,92.0),(X+7,96.5)],60);b=bez([(X+7,96.5),(X+23,102.4),(X+25,119.6),(X-2,121.8)],80);c=bez([(X-2,121.8),(X-75,127.75),(X-330,117),(c0[0]-6,138.5)],420)
    P=np.vstack([a,b[1:],c[1:]]);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];u=L/L[-1]
    k=[0,.045,.10,.17,.34,.55,.78,.92,1.];v=[9.,11.2,11.8,13.4,g,g*.94,g*.60,g*.29,1.1]
    from scipy.interpolate import PchipInterpolator
    return np.c_[P,PchipInterpolator(k,v)(u)]
def curva(P,n=500):
    """curva suave por puntos (x,y,grosor), con paso parejo"""
    from scipy.interpolate import CubicSpline
    P=np.asarray(P,float);t=np.r_[0,np.cumsum(np.sqrt(np.linalg.norm(np.diff(P[:,:2],axis=0),axis=1)))];u=np.linspace(0,t[-1],n);C=CubicSpline(t,P[:,:2],bc_type='natural')(u)
    from scipy.interpolate import PchipInterpolator
    return np.c_[C,PchipInterpolator(t,P[:,2])(u)]
EL=[(330.5,34,12.8),(344,28,13.8),(352,14,14.6),(345.5,1.2,15),(327,4.2,15.4),(306,25,15.6),(287.5,52,15.6),(270,72,14.8),(248,77.4,13.2),(227,78.6,12.4),(213,88,12.4),(220,100,13),(240,99.4,13.6),(262,90,14.2),(285,87.6,14.6),(308,93.2,14.4),(332,98.4,13.2)]
def firma(S=13,g=2.7,cola=True,dx=13.):
    F=fuente('yellowtail');pl=Plancha(-60,-45,655,200,S);m=pl.nueva();x=0
    for i,ch in enumerate('Don Lucho'):
        if ch not in ' L': m=pl.letra(F,ch,x+(dx if i>4 else 0),m=m)
        x+=ancho(F,ch)*(1 if ch!=' ' else .5)
    m=pl.engorda(m,g);m=cv2.max(m,pl.pincel(curva([(a+dx,b,c) for a,b,c in EL]),plano=.9,ang=30));c0=cj(pl,m);m=pl.redondea(m,1.1,1.0)
    if cola: r=pl.pincel(cola_(c0),plano=.86,ang=20);m=cv2.max(m,r);m=pl.redondea(m,.4,.8)
    m=pl.tinta(m,.7);return pl,m,cj(pl,m),c0
if __name__=='__main__':
    h='';V=[]
    for cola in (False,True):
        pl,m,c,c0=firma(cola=cola);q,g=linea(pl,'MINIMARKET',c0[0]+2,c0[2]+2,c[3]+31,23,dict(wght=900,wdth=118),sk=.18);print(c,c0,g);h+='<div style="padding:20px;background:#eee7de">'+svg(P(pl.trazo(m,.05),RO)+P(pl.trazo(q,.04),VD),-40,-30,620,180,ex='width=1000')+'</div>'
    open('let.html','w').write('<meta charset=utf8><body style="margin:0">'+h)
