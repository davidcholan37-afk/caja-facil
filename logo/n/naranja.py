from aprieta import *
from firma import micro
VE='#0B5D34';NA='#F47A12'
def sector(cx,cy,r0,r1,a0,a1,n=40):
    """gajo entre dos ángulos (grados, 0 = derecha, 90 = abajo)"""
    t=np.radians(np.linspace(a0,a1,n));ext=np.c_[cx+r1*np.cos(t),cy+r1*np.sin(t)]
    if r0<=0: return np.vstack([[cx,cy],ext])
    i=np.radians(np.linspace(a1,a0,8));return np.vstack([ext,np.c_[cx+r0*np.cos(i),cy+r0*np.sin(i)]])
def gajos(pl,cx,cy,r,cortes,sep=3.2,rr=2.6,hundido=0,muescas=True,seed=3):
    """gajos de naranja: cada uno se achica 'sep/2' por lado, esquinas redondas y muescas de pulpa como cortadas con gubia"""
    rng=np.random.default_rng(seed);o=pl.nueva()
    for a0,a1 in zip(cortes[:-1],cortes[1:]):
        t=pl.poli([sector(cx,cy,0,r,a0,a1)]);t=pl.adelgaza(t,sep/2);t=pl.redondea(t,rr,0)
        if muescas:
            c=(a0+a1)/2;w=a1-a0
            for f,lr0,lr1,g in ((-.17,.50,.80,1.5),(.15,.58,.86,1.7),(-.02,.36,.56,1.2)):
                a=math.radians(c+f*w+rng.uniform(-1.5,1.5));k=[]
                for u in np.linspace(0,1,14):
                    rad=r*(lr0+(lr1-lr0)*u);k.append((cx+rad*math.cos(a),cy+rad*math.sin(a),max(.25,g*math.sin(math.pi*min(1,u*.92+.05))**.8)))
                q=pl.pincel(k,plano=.95,ang=0);t=cv2.subtract(t,q)
        o=cv2.max(o,t)
    return o
def d_naranja(pl,x,base=100,alto=100,palo=13,cas=10,luz=3.4,cortes=(-90,-52,-14,20,55,90),muescas=True,ex=1.0):
    """D: palo + media rodaja. Devuelve (cáscara, gajos)"""
    r=alto/2;cy=base-r;cx=x+palo
    t=np.radians(np.linspace(-90,90,120))
    fuera=np.vstack([[x,base-alto],np.c_[cx+(r*ex)*np.cos(t),cy+r*np.sin(t)],[x,base]])
    m=pl.poli([fuera])
    ri=r-cas;den=np.c_[cx+(ri*ex)*np.cos(t),cy+ri*np.sin(t)]
    h=pl.poli([den]);m=cv2.subtract(m,h);m=pl.redondea(m,2.2,1.4)
    g=gajos(pl,cx-1.2,cy,ri-luz,cortes,muescas=muescas)
    # el gajo no pasa del palo
    g=cv2.subtract(g,pl.poli([np.array([[x-5,0],[cx+luz,0],[cx+luz,200],[x-5,200]],float)]))
    g=pl.redondea(g,1.2,0)
    return m,g,x+palo+r*ex
if __name__=='__main__':
    h=''
    for nom,ej,g in (('familjengrotesk',{'wght':700},4),('bricolagegrotesque',{'wght':800},1.6),('ofl/montserrat/Montserrat[wght].ttf',{'wght':900},.5),('signika',{'wght':700},3.4),('ofl/mitr/Mitr-Bold.ttf',{},1),('corben',{},4)):
        F=fuente(nom,**ej);pl=Plancha(-20,-30,620,150,10)
        D,ga,fx=d_naranja(pl,0)
        o=junta(F,'on Lucho',2.6+2*g,esp=24);dx=fx+3-(-0)+g
        # acerca la «o» a la curva de la D
        o=[(c,x+dx) for c,x in o]
        m=pon(pl,F,o);m=pl.engorda(m,g);m=pl.redondea(m,.9,.9)
        x0,y0,x1,y1=hueco(m);W=x1/10-20
        a=P(pl.trazo(D,.06),VE)+P(pl.trazo(ga,.05),NA)+P(pl.trazo(m,.06),VE)
        b=P(pl.trazo(D,.06),NA)+P(pl.trazo(ga,.05),NA)+P(pl.trazo(m,.06),VE)
        h+=f'<div style="padding:8px"><small style="display:block">{nom.split("/")[-1]}</small>'+svg(a,-10,-25,W+10,115,ex='width=600')+svg(b,-10,-25,W+10,115,ex='width=600')+'</div>'
    open('t9.html','w').write('<meta charset=utf8><body style="margin:0;background:#fff;display:grid;grid-template-columns:repeat(3,1fr);font:11px Arial">'+h)
