from clas import *
from firma import micro
VB='#0F4A2C';ROJ='#D22B1F';AMA='#FFC629';VH='#2C7A3A'
def tomate(pl,cx,cy,r):
    """tomate cortado a gubia: cuerpo, brillos y hojas. Devuelve (cuerpo, hojas)"""
    # silueta: ancho, con lomos arriba y un poco caído a un lado (nada de círculo)
    t=np.linspace(0,2*np.pi,400,endpoint=False)
    rad=1+.030*np.cos(5*t+.4)*np.clip(-np.sin(t),0,1)+.018*np.cos(2*t+.7)-.075*np.exp(-((t-4.62)/.30)**2)
    c=np.c_[cx+r*1.10*rad*np.cos(t),cy+r*.93*rad*np.sin(t)*(1+.05*np.cos(t))]
    m=pl.poli([c])
    f=lambda *p,**k:trayecto(*[(cx+r*q[0],cy+r*q[1],r*q[2]) if len(q)==3 else (cx+r*q[0],cy+r*q[1]) for q in p],**k)
    # luz a la izquierda y canales de los lomos
    for p in ([(-.72,-.30,.03),(-.92,-.02),(-.90,.28),(-.66,.52,.03)],):
        k=f(*p);n=len(k);k=[(x,y,g+r*.15*math.sin(math.pi*i/(n-1))**1.1) for i,(x,y,g) in enumerate(k)];m=cv2.subtract(m,pl.pincel(k,plano=.9,ang=0))
    for p,g0 in (([(-.34,-.40,.02),(-.52,-.16),(-.55,.12),(-.44,.40,.0)],.055),([(.30,-.46,.02),(.52,-.24),(.60,.02),(.54,.26,.0)],.045)):
        k=f(*p);n=len(k);k=[(x,y,g+r*g0*math.sin(math.pi*min(1,.18+.82*i/(n-1)))**.9) for i,(x,y,g) in enumerate(k)];m=cv2.subtract(m,pl.pincel(k,plano=.95,ang=0))
    # hojas: cinco puntas torcidas y el rabito
    h=pl.nueva();o=(cx+.02*r,cy-.66*r)
    for a,l,cur,g in ((196,.74,-.20,.24),(238,.44,.10,.20),(322,.50,-.10,.20),(352,.78,.20,.25),(158,.50,.16,.20),(28,.46,-.18,.20)):
        q=math.radians(a);d=np.array([math.cos(q),math.sin(q)]);n=np.array([-d[1],d[0]]);P0=np.array(o);k=[]
        for u in np.linspace(0,1,26):
            pt=P0+d*l*r*u+n*cur*r*math.sin(math.pi*u*.9)*.8;k.append((pt[0],pt[1],r*g*(math.sin(math.pi*min(1,.30+.70*u))**1.15)+.15))
        h=pl.pincel(k,h,plano=.9,ang=20)
    k=f((.02,-.62,.17),(.03,-.80),(.09,-.92),(.17,-1.06,.13));h=pl.pincel(k,h,plano=.7,ang=-25)
    h=pl.redondea(h,.35,.9)
    m=cv2.subtract(m,pl.engorda(h,.055*r))
    return m,h
def l3(S=14,g=4.4,lead=87,gap=2.0):
    pl,m,k=clasico('corben',{},g,lead,gap=gap,S=S)
    F=k['F']
    # los dos palos izquierdos, a plomo; el de la n baja y se vuelve la h
    L=min(k['dL'],k['lL']);R=max(k['dR'],k['lR'])
    rect(pl,m,L,70,R-1.2,lead+34)
    xa=(k['nL']+k['hL'])/2;xb=k['hR'];rect(pl,m,k['hL'],58,xb,lead+40)
    m=pl.redondea(m,1.3,1.7);m=pl.tinta(m,.55)
    return pl,m,k
if __name__=='__main__':
    pl,m,k=l3();x0,y0,x1,y1=[v/pl.S for v in hueco(m)];x0+=pl.x0;x1+=pl.x0;y0+=pl.y0;y1+=pl.y0;print(x0,y0,x1,y1)
    cx=(k['hR']+x1)/2+3.5;tm,th=tomate(pl,cx,46,30)
    t,a,w=micro(pl,'MINIMARKET',x1-1,y1+20,14.5,tr=7,al='d')
    d=pl.trazo(m,.05);D=dict(m=d,tom=pl.trazo(tm,.05),ho=pl.trazo(th,.05),mm=pl.trazo(t,.04))
    v=(x0-22,y0-20,x1+22,y1+36)
    h=''
    h+=svg(f'<rect x="{v[0]}" y="{v[1]}" width="{v[2]-v[0]}" height="{v[3]-v[1]}" rx="9" fill="{AMA}"/>'+P(D['m'],VB)+P(D['tom'],ROJ)+P(D['ho'],VH)+P(D['mm'],VB),*v,ex='width=760')
    h+=svg(P(D['m'],ROJ)+P(D['tom'],ROJ)+P(D['ho'],VH)+P(D['mm'],ROJ),*v,ex='width=760')
    h+=svg(P(D['m'],'#fff')+P(D['tom'],'#fff')+P(D['ho'],'#fff')+P(D['mm'],'#fff'),*v,'#C0281C',ex='width=380')
    h+=svg(P(D['m'],'#fff')+P(D['tom'],AMA)+P(D['ho'],AMA)+P(D['mm'],'#fff'),*v,VB,ex='width=380')
    open('t11.html','w').write('<meta charset=utf8><body style="margin:20px;background:#fff;display:flex;flex-wrap:wrap;gap:24px">'+h)
