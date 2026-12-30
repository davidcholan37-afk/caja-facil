# arma el letrero: 3 hojas echadas que se pegan una debajo de otra, y la versión de 1 hoja. Sin ninguna hora (David, 30 dic: «no pongas hora, solo pon palabras»). Uso: python3 arma7.py foto1 foto2 foto3 fotobanda sufijo
import sys,os
sys.path[:0]=['/home/claude/work/logo/v3'];os.chdir('/home/claude/work/logo/v3')
from marca3d import marca,dib,VD,RO
logo=dib(marca(7,'bolsa7'),0,ex='style="display:block;width:100%;height:auto"')
os.chdir('/home/claude/work/afs/n6');f1,f2,f3,fb,suf=sys.argv[1:6];SUB='Pide tu ticket al pagar, antes de que se acaben.'
G='/home/claude/work/logo/gf/ofl/';AM='#FFD400';NE='#151515'
base=lambda w,h:f'''<!doctype html><meta charset=utf8><title>Solo para clientes</title><style>@font-face{{font-family:Arc;src:url('file://{G}archivo/Archivo[wdth,wght].ttf');font-weight:100 900;font-stretch:62% 125%}}@font-face{{font-family:Fg;src:url('file://{G}figtree/Figtree[wght].ttf');font-weight:300 900}}
*{{margin:0;box-sizing:border-box}}html,body{{background:#fff}}#h{{position:relative;width:{w}px;height:{h}px;overflow:hidden;background:#fff;font-family:Arc;color:{NE};white-space:nowrap}}#h div{{position:absolute}}.c{{left:0;right:0;text-align:center}}</style><div id=h>'''
def t(x,top,px,st,col,ls=0,w=900,ex='',cl='c',fam='Arc'): return f'<div class="{cl}" style="top:{top}px;font:{w} {px}px/1 {fam};font-stretch:{st}%;letter-spacing:{ls}px;color:{col};{ex}"><span>{x}</span></div>'
def pie(x,y,wl,k,wt):
    return f'''<div style="left:{x}px;width:{wl}px;top:{y}px">{logo}</div>'''
W,H=3508,2480;m=59;P=lambda f,alto:f'<img src="{f}" style="position:absolute;left:{m}px;top:{m}px;width:{W-2*m}px;height:{alto}px;display:block">'
A=W-2*m;B=H-2*m
open(f'h1{suf}.html','w').write(base(W,H)+P(f1,B)+'</div>')
open(f'h2{suf}.html','w').write(base(W,H)+P(f2,B)+t(SUB,2182,138,100,NE,-2.4,800,fam='Fg')+'</div>')
r=round(A*1210/2480);z=m+r
fin=lambda x,y,k:f'<div style="left:{x}px;top:{y}px;color:{RO};font-family:Arc"><p style="font-size:{104*k:.0f}px;line-height:1;font-weight:850;font-stretch:84%;letter-spacing:-1px;color:{NE}">Sorteo de canastas</p><p style="font-size:{232*k:.0f}px;line-height:.98;font-weight:900;font-stretch:64%;letter-spacing:{-1*k:.0f}px;word-spacing:{12*k:.0f}px;margin:{30*k:.0f}px 0 {4*k:.0f}px">HOY MIÉRCOLES</p><p style="font-size:{104*k:.0f}px;line-height:1;font-weight:850;font-stretch:84%;letter-spacing:-1px;color:{NE}">30 de diciembre</p></div>'
open(f'h3{suf}.html','w').write(base(W,H)+P(f3,r)+f'<div style="left:{m}px;right:{m}px;top:{z}px;bottom:{m}px;border:16px solid {RO};border-top:0"></div><div style="left:235px;width:1180px;top:{z+110}px">{logo}</div><div style="left:1565px;top:{z+110}px;width:9px;height:480px;background:{VD}"></div>'+fin(1680,z+84,1.12)+'</div>')
# una hoja
W,H=2480,3508;a1=1700;a2=a1+12;a3=a2+880;a4=a3+12;a5=a4+346
open(f'u{suf}.html','w').write(base(W,H)+f'<div style="left:0;top:0;width:{W}px;height:{a1}px;overflow:hidden"><img src="{f1}" style="position:absolute;left:0;top:-14px;width:{W}px;height:1728px;display:block"></div>'
 +f'<div style="left:0;right:0;top:{a2}px;height:880px"><img src="{fb}" style="position:absolute;left:0;top:0;width:{W}px;height:880px;display:block">'+t(SUB,741,94,100,NE,-1.6,800,fam='Fg')+'</div>'
 +f'<div style="left:0;right:0;top:{a4}px;height:346px;background:{RO}">'+t('NO HABRÁ EXCEPCIONES',57,240,62,'#fff',0,ex='word-spacing:26px')+'</div>'
 +f'<div style="left:170px;width:840px;top:{a5+78}px">{logo}</div><div style="left:1112px;top:{a5+70}px;width:6px;height:338px;background:{VD}"></div>'+fin(1190,a5+50,.80)+f'<div style="left:0;right:0;bottom:0;height:56px;background:{RO}"></div></div>')
