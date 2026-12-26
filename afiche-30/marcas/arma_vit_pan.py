# el afiche a la medida de la vitrina de la caja (900 x 1107): se ve a 354 px de ancho en la NCR, por eso va con menos texto y mas grande
import sys,os
sys.path[:0]=['/home/claude/work/logo/v3'];os.chdir('/home/claude/work/logo/v3')
from marca3d import marca,dib,VD,RO
logo=dib(marca(7,'bolsa7'),0,ex='style="display:block;width:100%;height:auto"')
os.chdir('/home/claude/work/afs/n4');foto=sys.argv[1]
G='/home/claude/work/logo/gf/ofl/';k=900/2480;y0=34;hf=(2640-y0)*k
css=f'''@font-face{{font-family:Arc;src:url('file://{G}archivo/Archivo[wdth,wght].ttf');font-weight:100 900;font-stretch:62% 125%}}@font-face{{font-family:Fg;src:url('file://{G}figtree/Figtree[wght].ttf');font-weight:300 900}}*{{margin:0;box-sizing:border-box}}body{{background:#fff}}#h{{position:relative;width:900px;height:1107px;overflow:hidden;background:#fff;font-family:Fg}}'''
h=f'''<!doctype html><meta charset=utf8><style>{css}</style><div id=h><img src="{foto}" style="position:absolute;left:0;top:{-y0*k:.1f}px;width:900px;display:block">
<div style="position:absolute;left:0;right:0;top:{hf-14:.0f}px;bottom:0;background:linear-gradient(rgba(255,255,255,0),#fff 16px)"></div>
<div style="position:absolute;left:0;right:0;top:946px;height:74px;background:#FFD400;border-top:4px solid {RO};border-bottom:4px solid {RO};display:flex;align-items:center;justify-content:center"><p style="font:900 53px/1 Arc;font-stretch:73%;color:{RO};letter-spacing:-.4px;white-space:nowrap">¡LLEVA UN PANETÓN Y GANA 2 TICKETS!</p></div>
<div style="position:absolute;left:26px;width:200px;top:1025px">{logo}</div>
<div style="position:absolute;left:244px;right:14px;top:1020px;height:87px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;white-space:nowrap"><p style="font:900 47px/1 Arc;font-stretch:78%;color:#26282c;letter-spacing:-.3px">Compra y pide aquí tu ticket</p><p style="font:700 21px/1 Fg;color:#26282c;margin-top:8px">Panetones hasta agotar stock. Cada persona puede ganar una vez.</p></div></div>'''
open('vitrina.html','w').write(h)
