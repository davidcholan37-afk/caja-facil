# hoja blanca de abajo a la derecha: logo y qué se sortea
import sys,os
sys.path[:0]=['/home/claude/work/logo/v3'];os.chdir('/home/claude/work/logo/v3')
from marca3d import marca,dib,VD,RO
logo=dib(marca(7,'bolsa7'),0,ex='style="display:block;width:100%;height:auto"');os.chdir('/home/claude/work/afs/n7');G='/home/claude/work/logo/gf/ofl/'
open('d.html','w').write(f'''<!doctype html><meta charset=utf8><title>Hoja del logo</title><style>@font-face{{font-family:Arc;src:url('file://{G}archivo/Archivo[wdth,wght].ttf');font-weight:100 900;font-stretch:62% 125%}}*{{margin:0;box-sizing:border-box}}html,body{{background:#fff}}
#h{{position:relative;width:1240px;height:859px;background:#fff;overflow:hidden;font-family:Arc;white-space:nowrap}}#h div{{position:absolute}}.c{{left:0;width:1182px;text-align:center}}</style><div id=h><div style="left:206px;width:770px;top:58px">{logo}</div>
<div class=c style="top:430px;font:900 107px/1 Arc;font-stretch:72%;color:{RO};letter-spacing:-1px"><span>Canastas y más sorpresas</span></div><div style="left:0;top:588px;width:1240px;height:213px;background:{VD}"></div><div class=c style="top:636px;font:900 118px/1 Arc;font-stretch:80%;color:#fff;letter-spacing:-.6px"><span>Sorteo para clientes</span></div></div>''')
