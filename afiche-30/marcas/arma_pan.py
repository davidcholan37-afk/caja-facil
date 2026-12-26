# junta la foto 3D con los textos de abajo (en curvas/letra de verdad) y saca la hoja A4
import sys,base64,cv2,numpy as np
sys.path[:0]=['/home/claude/work/logo/v3']
import os; os.chdir('/home/claude/work/logo/v3')
from marca3d import marca,dib,VD,RO
logo=dib(marca(7,'bolsa7'),0,ex='style="display:block;width:100%;height:auto"')
os.chdir('/home/claude/work/afs/n4')
foto=sys.argv[1];sal=sys.argv[2]
im=cv2.imread(foto);H1=int(round(im.shape[0]*2480/im.shape[1]))
G='/home/claude/work/logo/gf/ofl/'
css=f'''@font-face{{font-family:Arc;src:url('file://{G}archivo/Archivo[wdth,wght].ttf');font-weight:100 900;font-stretch:62% 125%}}@font-face{{font-family:Fg;src:url('file://{G}figtree/Figtree[wght].ttf');font-weight:300 900}}@font-face{{font-family:Lor;src:url('file://{G}lora/Lora-Italic[wght].ttf');font-weight:400 700;font-style:italic}}
@page{{size:210mm 297mm;margin:0}}*{{margin:0;box-sizing:border-box}}html,body{{background:#fff}}#h{{position:relative;width:2480px;height:3508px;overflow:hidden;background:#fff;font-family:Fg;color:#1d1d1f}}
.n{{display:inline-flex;align-items:center;justify-content:center;width:112px;height:112px;border-radius:50%;background:{RO};color:#fff;font:900 74px/1 Arc;margin-right:30px;flex:none}}.p{{display:flex;align-items:center;font:800 78px/1 Fg;letter-spacing:-.8px;white-space:nowrap}}'''
h=f'''<!doctype html><meta charset=utf8><style>{css}</style><div id=h>
<img src="{foto}" style="position:absolute;left:0;top:0;width:2480px;height:{H1}px;display:block">
<div style="position:absolute;left:0;right:0;top:2590px;height:918px;background:linear-gradient(rgba(255,255,255,0),#fff 90px)"></div>
<div style="position:absolute;left:140px;right:140px;top:2690px;display:flex;justify-content:space-between"><div class=p><span class=n>1</span>Compra</div><div class=p><span class=n>2</span>Pide tu ticket</div><div class=p><span class=n>3</span>Echa tu talón al ánfora</div></div>
<div style="position:absolute;left:0;right:0;top:2846px;height:216px;background:#FFD400;border-top:10px solid {RO};border-bottom:10px solid {RO};display:flex;align-items:center;justify-content:center;font:900 124px/1 Arc;font-stretch:80%;letter-spacing:-1.5px;color:{RO};white-space:nowrap"><p id=pan>¡LLEVA UN PANETÓN Y GANA 2 TICKETS!</p></div>
<div style="position:absolute;left:230px;width:760px;top:3086px">{logo}</div>
<div style="position:absolute;left:1190px;top:3112px;width:5px;height:232px;background:{VD}"></div>
<div style="position:absolute;left:1195px;width:1145px;top:3146px;text-align:center"><p style="font:italic 600 68px/1.2 Lor;white-space:nowrap">“Dios ama al dador alegre”</p><p style="font:800 52px/1 Fg;color:{RO};margin-top:26px">2 Corintios 9:7</p></div>
<div style="position:absolute;left:0;right:0;bottom:0;height:112px;background:{RO};color:#fff;display:flex;align-items:center;justify-content:center;font:700 37px/1 Fg;white-space:nowrap">Válido para todos los panetones, hasta agotar stock. Cada persona puede ganar una sola vez. Tickets limitados. Imagen referencial.</div></div>'''
open(sal+'.html','w').write(h)
