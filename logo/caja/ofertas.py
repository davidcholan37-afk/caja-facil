# los dos afiches de oferta con el logo nuevo en vez del letrero rojo
import sys,os,json,re,subprocess,base64
os.chdir('/home/claude/work/logo/v3');sys.path.insert(0,'/home/claude/work/logo/v3')
from marca3d import *
from PIL import Image
S='/home/claude/work/logo/caja/';V='/home/claude/work/lt/img/vitrina/'
for a,b in (('huevos-oferta-vitrina','h'),('palta-oferta-don-lucho','p')): Image.open(V+a+'.webp').convert('RGB').save(S+b+'.png')
t=marca(7,'bolsa7');lg=lambda st:dib(t,0,ex=f'style="{st}"')
G='/home/claude/work/logo/gf/ofl/'
css=f"@font-face{{font-family:Fg;src:url('file://{G}figtree/Figtree[wght].ttf');font-weight:300 900}}*{{margin:0;box-sizing:border-box}}body{{background:#fff}}.a{{position:relative;width:900px;height:1080px;overflow:hidden;font-family:Fg}}"
h=f'''<!doctype html><meta charset=utf8><style>{css}</style>
<div class=a id=h><img src="h.png" style="position:absolute;inset:0"><div style="position:absolute;left:22px;top:20px;padding:12px 18px 14px 16px;background:#fff;border-radius:10px;box-shadow:0 3px 14px rgba(0,0,0,.28)">{lg("display:block;width:300px;height:auto")}</div></div>
<div class=a id=p><img src="p.png" style="position:absolute;inset:0"><div style="position:absolute;left:0;right:0;top:882px;bottom:0;background:#fff;border-top:8px solid {VD}"></div>
<div style="position:absolute;left:40px;top:903px">{lg("display:block;height:160px;width:auto")}</div><p style="position:absolute;left:520px;right:40px;top:890px;height:190px;display:flex;align-items:center;justify-content:center;text-align:center;font:700 31px/1.25 Fg;color:#2b2d31">Válido hasta<br>agotar stock</p></div>'''
open(S+'ofertas.html','w').write(h)
