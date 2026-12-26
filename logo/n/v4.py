from m4 import *
NV='#0B2D6B';RO='#C8102E'
B=busto()
def color(B,dx=0,dy=0,s=1,tinta=NV,mandil=NV,filo=None):
    g=(f'<path d="{B["todo"]}" fill="{filo}" stroke="{filo}" stroke-width="9" stroke-linejoin="round"/>' if filo else '')+P(B['todo'],'#fff')+P(B['piel'],'#F6D3AE')+P(B['paja'],'#F7C548')+P(B['camisa'],'#fff')+P(B['mandil'],mandil)+P(B['tinta'],tinta)
    return f'<g transform="translate({dx:.2f} {dy:.2f}) scale({s})">{g}</g>'
h=''
for nom,ej,g,tx,ex,dos in (('alfaslabone',{},.6,'Don Lucho',1,0),('bevan',{},.4,'Don Lucho',1,0),('ofl/archivo/Archivo[wdth,wght].ttf',{'wght':900,'wdth':80},1.6,'DON LUCHO',1,0),('passionone',{},.8,'DON LUCHO',1,1),('sofiasansextracondensed',{'wght':900},2.6,'DON LUCHO',1.25,1),('familjengrotesk',{'wght':700},4.4,'Don Lucho',1,1),('corben',{},4.6,'DON LUCHO',.9,1),('yesevaone',{},3,'Don Lucho',1,1),('youngserif',{},4,'DON LUCHO',.9,1),('suezone',{},1.4,'Don Lucho',1,1)):
    F=fuente(nom,**ej);pl=Plancha(-30,-50,760,270,8);m=pl.nueva()
    L=tx.split(' ') if dos else [tx]
    y=0
    for k,s in enumerate(L):
        o=junta(F,s,3.2+2*g,ex=ex,esp=20)
        q=pl.nueva()
        for c,x in o: q=pl.letra(F,c,x,ex=ex,ey=1,m=q)
        if dos:
            a,b,c_,d=cj(pl,q);w=c_-a
        q=np.roll(q,int(y*pl.S),0);m=cv2.max(m,q);y+=112
    m=pl.engorda(m,g);m=pl.redondea(m,1.4,1.);m=pl.tinta(m,.5)
    x0,y0,x1,y1=cj(pl,m);t,_,_=micro(pl,'MINIMARKET',x0+2,y1+22,15.5,tr=9,al='i')
    b=color(B,-96,y1+22,(y1+22-y0+30)/200 if dos else .88)
    h+='<div><small>'+nom[-24:]+'</small><br>'+svg(b+P(pl.trazo(m,.08),NV)+P(pl.trazo(t,.05),RO),-210,-70,max(x1,300)+14,y1+34,ex='height=230')+'</div>'
open('t15.html','w').write('<meta charset=utf8><body style="margin:14px;background:#fff;display:flex;flex-wrap:wrap;gap:14px 26px;align-items:center;font:11px Arial">'+h)
