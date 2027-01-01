# textos y logo encima del 3D. Uso: python3 pone.py fondo.png → estado.html (1080 x 1920) y a4.html (2480 x 3508)
import sys
G='/home/claude/work/logo/gf/ofl/';F=sys.argv[1]
def pag(n,W,H,y0):
    # coordenadas del dibujo: 2480 de ancho, el 3D va de -900 a 3509
    k=W/2480;open(n+'.html','w').write(f'''<!doctype html><html lang=es><meta charset=utf8><title>Feliz Año Nuevo 2027</title><style>
@font-face{{font-family:Ol;src:url('file://{G}oleoscript/OleoScript-Bold.ttf')}}@font-face{{font-family:Fg;src:url('file://{G}figtree/Figtree[wght].ttf');font-weight:300 900}}
*{{margin:0;box-sizing:border-box}}body{{width:{W}px;height:{H}px;overflow:hidden;background:#0b1f5c}}#p{{position:absolute;left:0;top:0;width:2480px;height:4409px;transform-origin:0 0;transform:scale({k}) translateY({-(y0+900)}px)}}
#p>img.f{{position:absolute;left:0;top:0;width:2480px;height:4409px}}.a,.b{{position:absolute;left:0;right:0;text-align:center;color:#fff}}
.a{{top:{1858+900}px;font:700 112px/1.1 Fg;letter-spacing:-.5px;text-shadow:0 4px 14px rgba(4,14,52,.55)}}.b{{top:{1988+900}px;font:400 172px/1.15 Ol;color:#FFD874;text-shadow:0 5px 0 rgba(70,38,0,.45),0 10px 22px rgba(4,14,52,.55)}}
.l{{position:absolute;left:{1240-590}px;width:1180px;top:{2510-217+900}px;mix-blend-mode:multiply}}</style>
<div id=p><img class=f src="{F}"><div class=a>Gracias por acompañarnos este año</div><div class=b>De nuestra familia a la tuya</div><img class=l src="/home/claude/work/logo/v3/sv_7_bolsa7.png"></div>''')
pag('estado',1080,1920,-900);pag('a4',2480,3508,-450)
