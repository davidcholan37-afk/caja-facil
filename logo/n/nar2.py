from naranja import *
def gajos2(pl,cx,cy,r,cortes,sep=4,rr=3.2,ex=1,cu=((-.2,.52,.9,3.2),(.2,.60,.93,2.8)),r0=0):
    o=pl.nueva()
    for i,(a0,a1) in enumerate(zip(cortes[:-1],cortes[1:])):
        s=sector(cx,cy,0,r,a0,a1);s[:,0]=cx+(s[:,0]-cx)*ex
        t=pl.poli([s]);t=pl.adelgaza(t,sep/2);t=pl.redondea(t,rr,0)
        c=(a0+a1)/2;w=a1-a0
        for j,(f,l0,l1,g) in enumerate(cu):
            f=f*(1 if i%2==0 else -1);dl=(.0,.05,-.03,.04,.02,-.02)[(i*2+j)%6]
            a=math.radians(c+f*w);k=[]
            # muesca: entra por fuera, ancha afuera y en punta hacia el centro (como corte de gubia)
            for u in np.linspace(0,1,16):
                rad=r*((l0+dl)+(l1-l0)*u);k.append((cx+rad*math.cos(a)*ex,cy+rad*math.sin(a),max(.2,g*u**.75*(1 if u<.86 else math.sqrt(max(0,1-((u-.86)/.14)**2))*1+.02))))
            t=cv2.subtract(t,pl.pincel(k,plano=.98,ang=0))
        o=cv2.max(o,t)
    return o
def d2(pl,x,cy,R,palo,cas,luz,cortes,ex=1.0,**kw):
    cx=x+palo;t=np.radians(np.linspace(-90,90,160))
    m=pl.poli([np.vstack([[x,cy-R],np.c_[cx+R*ex*np.cos(t),cy+R*np.sin(t)],[x,cy+R]])])
    ri=R-cas;h=pl.poli([np.c_[cx+ri*ex*np.cos(t),cy+ri*np.sin(t)]]);m=cv2.subtract(m,h);m=pl.redondea(m,2.6,1.8)
    g=gajos2(pl,cx+luz*.2,cy,ri-luz,cortes,ex=ex,**kw)
    g=cv2.subtract(g,pl.poli([np.array([[x-9,-90],[cx+luz,-90],[cx+luz,220],[x-9,220]],float)]));g=pl.redondea(g,1.4,0)
    return m,g,cx+R*ex
if __name__=='__main__':
    h=''
    for nom,ej,g in (('signika',{'wght':700},3.6),('familjengrotesk',{'wght':700},4.2),('ofl/mitr/Mitr-Bold.ttf',{},1.2)):
        F=fuente(nom,**ej)
        for R,cy,palo,cas,luz,cortes in ((62,46,17,14,4.2,(-90,-50,-13,24,58,90)),(50,50,16,12.5,3.6,(-90,-42,3,46,90))):
            pl=Plancha(-20,-40,700,150,10)
            D,ga,fx=d2(pl,0,cy,R,palo,cas,luz,cortes,ex=1.02)
            o=junta(F,'on Lucho',2.6+2*g,esp=22)
            # la «o» entra bajo la panza de la D
            LD=lambda y: palo+R*1.02*math.sqrt(max(0,1-((y-cy)/R)**2))
            ys=np.arange(-45,150,1.5);Lo,_=perfiles(F,'o',ys);dd=max((LD(y) if abs(y-cy)<R else -99)-l for y,l in zip(ys,Lo) if not np.isnan(l))
            o=[(c,x-o[0][1]+dd+3.4+g) for c,x in o]
            m=pon(pl,F,o);m=pl.engorda(m,g);m=pl.redondea(m,1.2,1.1)
            x0,y0,x1,y1=hueco(m);W=x1/10-20
            t,_,_=micro(pl,'MINIMARKET',o[2][1]+4,128,15,tr=8,al='i')
            a=P(pl.trazo(D,.05)+pl.trazo(m,.05)+pl.trazo(t,.04),VE)+P(pl.trazo(ga,.04),NA)
            b=P(pl.trazo(D,.05)+pl.trazo(m,.05)+pl.trazo(t,.04),'#fff')+P(pl.trazo(ga,.04),'#FF9A2E')
            h+=f'<div style="padding:14px 10px">'+svg(a,-10,-25,W+10,135,ex='width=880')+'</div><div style="padding:14px 10px;background:#0B5D34">'+svg(b,-10,-25,W+10,135,ex='width=880')+'</div>'
    open('t10.html','w').write('<meta charset=utf8><body style="margin:0;background:#fff;display:grid;grid-template-columns:repeat(2,1fr);font:11px Arial">'+h)
