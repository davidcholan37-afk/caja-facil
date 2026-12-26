from mas import *
import cv2
FF="@font-face{font-family:Fg;src:url('file:///home/claude/work/logo/gf/ofl/figtree/Figtree[wght].ttf');font-weight:300 900}"
def hoja(c): return f'<meta charset=utf8><style>{FF}*{{box-sizing:border-box;margin:0}}body{{font-family:Fg;background:#fff;width:1440px}}</style>'+c
ST='style="width:100%;height:100%;display:block"'
for n in (6,7,8):
    cv2.imwrite(f'fin/calle{n}.jpg',cv2.imread(f'calle/calle{n}.png'),[1,93])
    b=dib(marca(n,'blanco' if n!=6 else 'sobre'),0,ex=ST);i=svg(icono(n),0,0,100,100,ex=ST)
    open(f'l{n}.html','w').write(hoja(f'<img src="fin/calle{n}.jpg" style="display:block;width:1440px;height:1580px"><div style="display:flex;gap:12px;margin-top:12px;height:900px"><img src="fin/ncr{n}.jpg" style="width:800px;height:900px;object-fit:cover;display:block"><div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:34px 44px 50px"><p style="font-size:40px;font-weight:700;color:#1b1f27;width:100%">{n}. {NOM[n]}</p><div style="width:540px;height:300px">{b}</div><div style="width:220px;height:220px">{i}</div></div></div>'))
f=''
for n,t in ((6,-18),(7,-86),(8,-96)): f+=f'<div style="position:relative;height:640px;margin-bottom:{0 if n==8 else 10}px;overflow:hidden"><img src="fin/calle{n}.jpg" style="position:absolute;left:0;top:{t}px;width:1440px;height:1580px"><b style="position:absolute;left:22px;bottom:10px;font-size:58px;font-weight:800;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.6)">{n}</b></div>'
open('l0.html','w').write(hoja(f))
