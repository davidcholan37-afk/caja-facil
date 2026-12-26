# junta la foto 3D con los textos de abajo (en curvas/letra de verdad) y saca la hoja A4
import sys,base64,cv2,numpy as np
sys.path[:0]=['/home/claude/work/logo/v3']
import os; os.chdir('/home/claude/work/logo/v3')
from marca3d import marca,dib,VD,RO
logo=dib(marca(7,'bolsa7'),0,ex='style="display:block;width:100%;height:auto"')
os.chdir('/home/claude/work/afs/n2')
foto=sys.argv[1];sal=sys.argv[2]
im=cv2.imread(foto);H1=int(round(im.shape[0]*2480/im.shape[1]))
G='/home/claude/work/logo/gf/ofl/'
css=f'''@font-face{{font-family:Arc;src:url('file://{G}archivo/Archivo[wdth,wght].ttf');font-weight:100 900;font-stretch:62% 125%}}@font-face{{font-family:Fg;src:url('file://{G}figtree/Figtree[wght].ttf');font-weight:300 900}}@font-face{{font-family:Lor;src:url('file://{G}lora/Lora-Italic[wght].ttf');font-weight:400 700;font-style:italic}}
@page{{size:210mm 297mm;margin:0}}*{{margin:0;box-sizing:border-box}}html,body{{background:#fff}}#h{{position:relative;width:2480px;height:3508px;overflow:hidden;background:#fff;font-family:Fg;color:#1d1d1f}}
.n{{display:inline-flex;align-items:center;justify-content:center;width:112px;height:112px;border-radius:50%;background:{RO};color:#fff;font:900 74px/1 Arc;margin-right:30px;flex:none}}.p{{display:flex;align-items:center;font:800 78px/1 Fg;letter-spacing:-.8px;white-space:nowrap}}'''
h=f'''<!doctype html><meta charset=utf8><style>{css}</style><div id=h>
<img src="{foto}" style="position:absolute;left:0;top:0;width:2480px;height:{H1}px;display:block">
<div style="position:absolute;left:0;right:0;top:2640px;height:868px;background:linear-gradient(rgba(255,255,255,0),#fff 90px)"></div>
<div style="position:absolute;left:140px;right:140px;top:2728px;display:flex;justify-content:space-between"><div class=p><span class=n>1</span>Compra</div><div class=p><span class=n>2</span>Pide tu ticket</div><div class=p><span class=n>3</span>Echa tu talón al ánfora</div></div>
<div style="position:absolute;left:140px;width:1220px;top:2898px">{logo}</div>
<div style="position:absolute;left:1412px;top:3030px;width:5px;height:278px;background:{VD}"></div>
<div style="position:absolute;left:1417px;width:923px;top:3082px;text-align:center"><p style="font:italic 600 68px/1.2 Lor;white-space:nowrap">“Dios ama al dador alegre”</p><p style="font:800 52px/1 Fg;color:{RO};margin-top:26px">2 Corintios 9:7</p></div>
<div style="position:absolute;left:0;right:0;bottom:0;height:112px;background:{RO};color:#fff;display:flex;align-items:center;justify-content:center;font:700 42px/1 Fg">Cada persona puede ganar una sola vez. Tickets limitados. Imagen referencial.</div></div>'''
open(sal+'.html','w').write(h)
