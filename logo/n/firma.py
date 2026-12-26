from aprieta import *
def base(S=12,g=3.0,rf=1.0,rd=.9):
    F=fuente('yellowtail');pl=Plancha(-45,-45,560,190,S);m=None;x=0;X={}
    for i,ch in enumerate('Don Lucho'):
        if ch!=' ': m=pl.letra(F,ch,x,m=m);X[(ch,i)]=x
        x+=ancho(F,ch)*(1 if ch!=' ' else .5)
    m=pl.engorda(m,g);m=pl.redondea(m,rf,rd);return pl,m,X,x
def micro(pl,txt,cx,y,alto,tr=6,ej=dict(wght=800,wdth=112),al='c',m=None,rot=0):
    F=fuente('ofl/archivo/Archivo[wdth,wght].ttf',**ej);e=alto/100;w=0;o=[]
    for ch in txt: o.append((ch,w));w+=(ancho(F,ch)+tr)*e if ch!=' ' else 30*e
    w-=tr*e;x0=cx-w/2 if al=='c' else cx if al=='i' else cx-w
    for ch,x in o: m=pl.letra(F,ch,x0+x,y-100+alto-alto+0,e,e,m=m) if False else pl.poli([c*e+[x0+x,y-100*e] for c in contornos(F,ch)],m)
    return m,x0,w
if __name__=='__main__':
    h=''
    pl,m,X,x=base()
    x0,y0,x1,y1=[v/pl.S for v in hueco(m)];print(x0+pl.x0,y0+pl.y0,x1+pl.x0,y1+pl.y0,X)
    # A: solo letra + MINIMARKET debajo de «ucho»
    t,a,w=micro(pl,'MINIMARKET',X[('u',5)]+140,140,17,al='c')
    h+='<div>'+svg(P(pl.trazo(m),'#C8102E')+P(pl.trazo(t),'#C8102E'),-45,-45,560,190,ex='width=900')+'</div>'
    # B: raya de pincel que sale de la o final y vuelve por debajo
    b=trayecto((x-14,78,12),(x+26,70),(x+44,92),(x+6,110,17),(x-70,140),(x-250,124),(60,142,29),(30,145),(-4,150),(-16,156,5),n=40)
    r=pl.pincel(b,plano=.5,ang=30)
    m2=cv2.max(m,r)
    h+='<div>'+svg(P(pl.trazo(m2),'#C8102E'),-45,-45,600,190,ex='width=900')+'</div>'
    # C: caja con raya, como letrero
    h+='<div style="background:#C8102E">'+svg(P(pl.trazo(m),'#fff')+P(pl.trazo(t),'#fff'),-65,-65,580,170,ex='width=900')+'</div>'
    open('t7.html','w').write('<meta charset=utf8><body style="margin:0;background:#fff;display:grid;grid-template-columns:repeat(2,1fr);font:11px Arial">'+h)
