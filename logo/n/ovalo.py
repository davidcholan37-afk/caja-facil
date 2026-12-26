from aprieta import *
from firma import micro
def elipse(cx,cy,a,b,n=240,ang=0):
    t=np.linspace(0,2*np.pi,n,endpoint=False);return np.c_[cx+a*np.cos(t),cy+b*np.sin(t)]
def elipse_d(cx,cy,a,b): return f'M{cx-a:.2f} {cy:.2f}A{a:.2f} {b:.2f} 0 1 1 {cx+a:.2f} {cy:.2f}A{a:.2f} {b:.2f} 0 1 1 {cx-a:.2f} {cy:.2f}Z'
RO='#C8102E';AZ='#0B2D6B';AM='#FFC72C'
def bloque(nom,ej,g,txt,sk,ex,gap=2.4,S=10,rf=.9,rd=.9,x1=700):
    F=fuente(nom,**ej);o=junta(F,txt,gap+2*g,ex=ex,sk=sk);pl=Plancha(-70,-120,x1,260,S);m=pon(pl,F,o,ex=ex,sk=sk);m=pl.engorda(m,g);m=pl.redondea(m,rf,rd);a,b,c,d=hueco(m);return pl,m,(a/S+pl.x0,b/S+pl.y0,c/S+pl.x0,d/S+pl.y0)
if __name__=='__main__':
    h=''
    V=[('ofl/archivo/Archivo[wdth,wght].ttf',{'wght':900,'wdth':88},1.0,'LUCHO',.17,1),
       ('anton',{},1.6,'LUCHO',.17,1.25),
       ('passionone',{},.6,'LUCHO',.17,1.),
       ('squadaone',{},3,'LUCHO',.17,1.2),
       ('ofl/archivo/Archivo[wdth,wght].ttf',{'wght':900,'wdth':100},1.0,'LUCHO',0,1),
       ('changaone',{},1.4,'LUCHO',.15,1.)]
    for nom,ej,g,txt,sk,ex in V:
        pl,m,(x0,y0,x1,y1)=bloque(nom,ej,g,txt,sk,ex)
        cx=(x0+x1)/2-sk*6;w=x1-x0
        # Don en letra de pincel
        F2=fuente('yellowtail');q=pl.nueva();s=.62;x=0;L=[]
        for ch in 'Don': L.append((ch,x));x+=ancho(F2,ch)*s
        dx=x0+4;dy=-58
        for ch,xx in L: q=pl.letra(F2,ch,dx+xx,dy+38,s,s,m=q) if False else pl.poli([c*s+[dx+xx,dy] for c in contornos(F2,ch)],q)
        q=pl.engorda(q,2.4);q=pl.redondea(q,.8,.8)
        t,_,_=micro(pl,'MINIMARKET',cx,126,13,tr=8)
        a=w*.66;b=a*.56;cy=50
        g_=P(elipse_d(cx,cy,a+16,b+16),AZ)+P(elipse_d(cx,cy,a+10,b+10),'#fff')+P(elipse_d(cx,cy,a+3,b+3),RO)
        g_+=P(pl.trazo(m,.08),'#fff')+P(pl.trazo(q,.08),AM)+P(pl.trazo(t,.05),'#fff')
        h+=f'<div style="padding:6px"><small>{nom.split("/")[-1]} {ej}</small>'+svg(g_,cx-a-20,cy-b-20,cx+a+20,cy+b+20,ex='width=560')+'</div>'
    open('t8.html','w').write('<meta charset=utf8><body style="margin:0;background:#fff;display:grid;grid-template-columns:repeat(3,1fr);font:11px Arial">'+h)
