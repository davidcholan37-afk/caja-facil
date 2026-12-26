from aprieta import *
FS=[('ibarrarealnova',{'wght':700},4.2),('gloock',{},3),('ofl/playfairdisplay/PlayfairDisplay[wght].ttf',{'wght':900},1.8),('youngserif',{},3.2),('abrilfatface',{},1.4),('purplepurse',{},2.),('gorditas',{},.6),('domine',{'wght':700},4),('chonburi',{},2),('suezone',{},1),('caprasimo',{},.6),('salsa',{},4),('kavoon',{},.6),('corben',{},4),('yesevaone',{},2.4),('coustard',{},2.6)]
h=''
for nom,ej,g in FS:
    F=fuente(nom,**ej)
    a=junta(F,'Don',1.4+2*g);b=junta(F,'Lucho',1.4+2*g)
    lead=88
    pl=Plancha(-20,-30,420,240,7);m=pon(pl,F,a);m=pon(pl,F,b,y=lead,m=m)
    # palo compartido
    m=pl.engorda(m,g);m=pl.redondea(m,.9,.9)
    x0,y0,x1,y1=hueco(m)
    h+=f'<div style="padding:4px 10px"><small style="display:block">{nom.split("/")[-1]} +{g}</small>'+svg(P(pl.trazo(m,.09),'#C8102E'),-10,-25,x1/7-15,215,ex='style="height:250px;display:block"')+'</div>'
open('t4.html','w').write('<meta charset=utf8><body style="margin:0;background:#fff;display:grid;grid-template-columns:repeat(4,1fr);font:11px Arial">'+h)
