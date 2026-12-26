from forja import *
h=''
for fam,gs_,esp in (('mrdafoe',(1.4,2.4,3.4),.5),('yesteryear',(0,1.6,3.0),.2),('yellowtail',(1.6,3.0),.5),('knewave',(0,),.5),('molle',(0,),.5),('kaushanscript',(1.5,3.),.5)):
    F=fuente(fam)
    for g in gs_:
        pl=Plancha(-30,-40,620,175,9);m=None;x=0
        for ch in 'Don Lucho':
            if ch!=' ': m=pl.letra(F,ch,x,m=m)
            x+=ancho(F,ch)*(1 if ch!=' ' else esp)
        m=pl.engorda(m,g);m=pl.redondea(m,.8,.8);d=pl.trazo(m)
        h+=f'<div style="padding:6px"><small>{fam} +{g}</small>'+svg(P(d,'#C8102E'),-30,-40,x+30,175,ex='width=780')+'</div>'
open('t2.html','w').write('<meta charset=utf8><body style="margin:0;background:#fff;display:grid;grid-template-columns:repeat(2,1fr);font:12px Arial">'+h)
