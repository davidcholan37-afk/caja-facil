# pie del letrero: logo en la hoja 7 y letras en la hoja 8 (nada de texto cruza la unión del medio)
import sys,os
sys.path[:0]=['/home/claude/work/logo/v3'];os.chdir('/home/claude/work/logo/v3')
from marca3d import marca,dib,VD,RO
logo=dib(marca(7,'bolsa7'),0,ex='style="display:block;width:100%;height:auto"');os.chdir('/home/claude/work/afs/n7');G='/home/claude/work/logo/gf/ofl/'
open('pie.html','w').write(f'''<!doctype html><meta charset=utf8><title>Pie</title><style>@font-face{{font-family:Arc;src:url('file://{G}archivo/Archivo[wdth,wght].ttf');font-weight:100 900;font-stretch:62% 125%}}@font-face{{font-family:Fg;src:url('file://{G}figtree/Figtree[wght].ttf');font-weight:300 900}}*{{margin:0;box-sizing:border-box}}html,body{{background:transparent}}
#h{{position:relative;width:2480px;height:312px;overflow:hidden;white-space:nowrap}}#h div{{position:absolute}}</style><div id=h><div style="left:286px;width:655px;top:14px">{logo}</div>
<div style="left:1296px;top:20px;font:900 104px/1 Arc;font-stretch:73%;color:{RO};letter-spacing:-1px"><span>Canastas y más sorpresas</span></div><div style="left:1296px;top:131px;font:900 84px/1 Arc;font-stretch:86%;color:#1a1a1a;letter-spacing:-.6px"><span>Sorteo para clientes</span></div>
<div style="left:1298px;top:226px;font:650 29.5px/1 Fg;color:#4a4a4a"><span>Cada persona puede ganar una sola vez. Tickets limitados. Imagen referencial.</span></div><div style="left:0;right:0;bottom:0;height:34px;background:{RO}"></div></div>''')
