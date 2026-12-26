import sys; sys.path[:0]=['/home/claude/work/logo/n']
import json
from aprieta import *
from firma import micro
AZ='#0A4FB0';AM='#FFC72C'
t=json.load(open('toro.json'))
def toro(f=AZ,c=AM): return P(t['cuerpo'],c)+P(t['surcos'],f)+P(t['blanco'],'#fff')+P(t['pupila'],f)
def letras(txt='Don Lucho',g=.6,gap=3.2,ex=.94,esp=20,font='delagothicone',ej={},rf=1.1,rd=.9,S=12):
    F=fuente(font,**ej);o=junta(F,txt,gap+2*g,ex=ex,esp=esp);pl=Plancha(-20,-40,o[-1][1]+190,170,S);m=pon(pl,F,o,ex=ex,ey=1);m=pl.engorda(m,g);m=pl.redondea(m,rf,rd)
    x0,y0,x1,y1=[v/S for v in hueco(m)];return pl,m,(x0-20,y0-40,x1-20,y1-40)
def gr(g,dx,dy,s): return f'<g transform="translate({dx:.2f} {dy:.2f}) scale({s:.4f})">{g}</g>'
if __name__=='__main__':
    h=''
    for font,ej,ex in (('delagothicone',{},.94),('bowlbyonesc',{},1),('rubik',{},1),('unbounded',{'wght':900},.86)):
        for txt in (('Don Lucho',) if font!='bowlbyonesc' else ('DON LUCHO',)):
            try: pl,m,b=letras(txt,font=font,ej=ej,ex=ex)
            except Exception as e: print(font,e);continue
            q,_,_=micro(pl,'MINIMARKET',b[2]-1,b[3]+24,17,tr=8,al='d')
            L=P(pl.trazo(m,.05),'#fff')+P(pl.trazo(q,.04),AM);x0,y0,x1,y1=b[0]-26,b[1]-20,b[2]+26,b[3]+24+16
            for px,s in ((.10,.66),(.62,.66)):
                bw=(t['caja'][2]-t['caja'][0])*s;bx=x0+(x1-x0)*px
                g=f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" rx="7" fill="{AZ}"/>'+L+gr(toro(),bx-t['caja'][0]*s,y0-187*s+.4,s)
                h+='<div style="padding:16px 20px;background:#cfd6dc">'+svg(g,x0-2,y0-125,x1+2,y1+2,ex='width=600 style="display:block"')+'</div>'
    open('c6.html','w').write('<meta charset=utf8><body style="margin:0;background:#cfd6dc;display:grid;grid-template-columns:1fr 1fr">'+h)
