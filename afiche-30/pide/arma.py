# junta la foto en 3D con los textos de abajo: uso python3 arma.py foto.png salida
import sys,base64,os
sys.path[:0]=['/home/claude/work/logo/v3'];os.chdir('/home/claude/work/logo/v3')
from marca3d import marca,dib,VD,RO
logo=dib(marca(7,'bolsa7'),0,ex='style="display:block;width:100%;height:auto"')
os.chdir('/home/claude/work/afs/n5');foto,sal=sys.argv[1:3]
G='/home/claude/work/logo/gf/ofl/';H1=2740
css=f'''@font-face{{font-family:Arc;src:url('file://{G}archivo/Archivo[wdth,wght].ttf');font-weight:100 900;font-stretch:62% 125%}}@font-face{{font-family:Fg;src:url('file://{G}figtree/Figtree[wght].ttf');font-weight:300 900}}
@page{{size:210mm 297mm;margin:0}}*{{margin:0;box-sizing:border-box}}html,body{{background:#fff}}#h{{position:relative;width:2480px;height:3508px;overflow:hidden;background:#fff;font-family:Fg;color:#1d1d1f}}
#h>div{{position:absolute}}'''
open(sal+'.html','w').write(f'''<!doctype html><meta charset=utf8><title>Pide tu ticket</title><style>{css}</style><div id=h>
<img src="{foto}" style="position:absolute;left:0;top:0;width:2480px;height:{H1}px;display:block">
<div style="left:0;right:0;top:2650px;height:90px;background:linear-gradient(rgba(255,255,255,0),#fff)"></div>
<div style="left:0;right:0;top:2706px;height:246px;background:#FFD400;border-top:10px solid {RO};border-bottom:10px solid {RO};display:flex;align-items:center;justify-content:center;font:900 142px/1 Arc;font-stretch:77%;letter-spacing:-1.4px;color:{RO};white-space:nowrap"><p id=ex>SORTEO EXCLUSIVO PARA CLIENTES</p></div>
<div style="left:0;right:0;top:2990px;text-align:center;font:800 103px/1 Fg;letter-spacing:-1.8px;white-space:nowrap"><p id=re>¿No te lo dieron? Recuérdaselo al cajero.</p></div>
<div style="left:306px;width:640px;top:3124px">{logo}</div>
<div style="left:1100px;top:3146px;width:5px;height:214px;background:{VD}"></div>
<div style="left:1168px;top:3143px;width:1160px;color:{RO};font-family:Arc;font-stretch:84%;white-space:nowrap"><p style="font-size:98px;line-height:1;font-weight:850;letter-spacing:-1px">Miércoles 30 de diciembre</p><p style="font-size:104px;line-height:1;font-weight:900;margin-top:10px">5:00 p. m.</p></div>
<div style="left:0;right:0;bottom:0;height:104px;background:{RO};color:#fff;display:flex;align-items:center;justify-content:center;font:700 40px/1 Fg;white-space:nowrap">Cada persona puede ganar una sola vez. Tickets limitados. Imagen referencial.</div></div>''')
