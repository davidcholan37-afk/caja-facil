# el afiche a la medida de la vitrina de la caja (900 x 1107): se ve a 354 px de ancho en la NCR, por eso va con menos texto y mas grande
import sys,os
sys.path[:0]=['/home/claude/work/logo/v3'];os.chdir('/home/claude/work/logo/v3')
from marca3d import marca,dib,VD,RO
logo=dib(marca(7,'bolsa7'),0,ex='style="display:block;width:100%;height:auto"')
os.chdir('/home/claude/work/afs/n2');foto=sys.argv[1]
G='/home/claude/work/logo/gf/ofl/';k=900/2480;y0=34;hf=(2640-y0)*k
css=f'''@font-face{{font-family:Arc;src:url('file://{G}archivo/Archivo[wdth,wght].ttf');font-weight:100 900;font-stretch:62% 125%}}@font-face{{font-family:Fg;src:url('file://{G}figtree/Figtree[wght].ttf');font-weight:300 900}}*{{margin:0;box-sizing:border-box}}body{{background:#fff}}#h{{position:relative;width:900px;height:1107px;overflow:hidden;background:#fff;font-family:Fg}}'''
h=f'''<!doctype html><meta charset=utf8><style>{css}</style><div id=h><img src="{foto}" style="position:absolute;left:0;top:{-y0*k:.1f}px;width:900px;display:block">
<div style="position:absolute;left:0;right:0;top:{hf-14:.0f}px;bottom:0;background:linear-gradient(rgba(255,255,255,0),#fff 16px)"></div>
<div style="position:absolute;left:26px;width:346px;top:961px">{logo}</div>
<div style="position:absolute;left:396px;top:968px;width:4px;height:112px;background:{VD}"></div>
<div style="position:absolute;left:400px;right:0;top:952px;height:148px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center"><p style="font:900 55px/1.02 Arc;font-stretch:80%;color:{RO};letter-spacing:-.4px">Compra y pide<br>aquí tu ticket</p><p style="font:700 26px/1 Fg;color:#26282c;margin-top:12px">Cada persona puede ganar una sola vez</p></div></div>'''
open('vitrina.html','w').write(h)
