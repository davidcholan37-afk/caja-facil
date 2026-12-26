from forja import *
import time
t=time.time()
h=''
for fam,k in (('mrdafoe',0),('yellowtail',0),('yesteryear',0),('kaushanscript',0),('damion',0),('lobstertwo',0)):
    F=fuente(fam) if fam!='lobstertwo' else fuente('ofl/lobstertwo/LobsterTwo-BoldItalic.ttf')
    for g in (0,2.2,4.2):
        pl=Plancha(-20,-40,520,170,10);m=None;x=0
        for ch in 'Don Lucho':
            if ch!=' ': m=pl.letra(F,ch,x,m=m)
            x+=ancho(F,ch)*(1 if ch!=' ' else .55)
        m=pl.engorda(m,g);m=pl.redondea(m,.8,.8);d=pl.trazo(m)
        h+=f'<div style="padding:10px"><small>{fam} +{g}</small>'+svg(P(d,'#C8102E'),-20,-40,max(x,1)+20,170,ex='width=520')+'</div>'
open('/home/claude/work/logo/n/t1.html','w').write('<meta charset=utf8><body style="margin:0;background:#fff;display:grid;grid-template-columns:repeat(3,1fr);font:12px Arial">'+h)
print(time.time()-t)
