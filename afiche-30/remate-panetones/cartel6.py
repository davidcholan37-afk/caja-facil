# letreros del remate para llenar la cartulina de 50 x 65 ECHADA, sin cortar: 6 hojas A4 paradas (3 x 2 = 63 x 59,4 cm); los 9,4 cm que sobran abajo se doblan hacia atrás de la cartulina.
# 1 hoja = 1240 x 1754 px de este dibujo. Se ven 2953 px (50 cm); cada panetón va en su propia hoja. Uso: python3 cartel6.py
import cv2,numpy as np
R='/home/claude/work/remate/';D=R+'../afs/n7/';G='/home/claude/work/logo/gf/ofl/';HW,HH=1240,1754;ANCHO,ALTO,VE=HW*3,HH*2,2953
IZ,SUP,INF=26,24,34;TI=634;HC=HH-INF-TI-10                       # título y alto de las tarjetas (las dos filas iguales)
cv2.imwrite(R+'hR6.png',cv2.imread(D+'w_titulos.png'))
px=cv2.imread(R+'p25b.png');AMA='rgb(%d,%d,%d)'%tuple(px[px.shape[0]//6:px.shape[0]*5//6,-8:].reshape(-1,3).mean(0)[::-1].round().astype(int))
S=lambda v:('%.2f'%v if v%1 else '%d'%v)
# precio, antes, ancho del panetón (sin contar 35 px de aire por lado), corrimiento x, y
X=dict(gumi=(14,18,800,0,0),sayon=(14,18,802,0,0),todinnob=(18,26,790,0,0),natale=(18,20,728,0,0),gloriab=(20,25.5,800,0,0),donofriob=(20,27,792,0,0),blancaflor=(20,23,802,0,0),blancaflorc=(22,None,850,0,0),gloriac=(22,28.5,815,0,0),todinnoc=(22,27,708,0,0),donofrioc=(25,30,900,0,0))
P=1.09;OF=18*P+9                                                           # tamaño del precio
P2=1.09;X2=HW+(HW-2*IZ)/2-980*P2/2+4                                 # precio de la caja de 25, centrado en su hoja
def medida(k): i=cv2.imread(R+f'a_{k}.png',-1);return i.shape[1]/2,i.shape[0]/2
def panet(k,cx,h):
    w_,h_=medida(k);W=X[k][2];e=W/(w_-70);return f'<img src="a_{k}.png" style="width:{w_*e:.1f}px;left:{cx-w_*e/2+X[k][3]:.1f}px;top:{(h-h_*e)/2+4+X[k][4]:.1f}px">'
def celda(k,col,y,h):
    p,v,W=X[k][:3];an=f'<div class=an><b>Antes</b><br><b class=aj data-m=344><s>S/ {S(v)}</s></b></div>' if v else ''
    return f'<div class=c style="left:{col*HW+IZ}px;width:{HW-2*IZ}px;top:{y}px;height:{h}px"><div class=am><div style="background-image:url(p{p}b.png)"></div></div>{panet(k,8+W/2,h)}{an}<img src="c{p}b.png" style="width:{760*P:.0f}px;right:{-OF:.0f}px;bottom:{-8}px"></div>'
def ancha(k,col,y,h):
    p,v,W=X[k][:3];return f'<div class=c style="left:{col*HW+IZ}px;width:{2*HW-2*IZ}px;top:{y}px;height:{h}px"><div class="am an2"><div style="background-image:url(p{p}b.png)"></div></div>{panet(k,552,h)}<div class="an gr"><b>Antes <s>S/ {S(v)}</s></b></div><img src="c{p}b.png" style="width:{980*P2:.0f}px;left:{X2:.0f}px;bottom:-6px"></div>'
CSS=f'''@font-face{{font-family:Arc;src:url('file://{G}archivo/Archivo[wdth,wght].ttf');font-weight:100 900;font-stretch:62% 125%}}
*{{margin:0;box-sizing:border-box}}#t{{position:relative;width:{ANCHO}px;height:{ALTO}px;overflow:hidden;background:#C81426;font-family:Arc;white-space:nowrap}}
.h{{position:absolute;left:0;top:0;width:{ANCHO}px;height:{TI}px;display:block}}
.c{{position:absolute;background:#fff;overflow:hidden;border-radius:12px;box-shadow:0 4px 10px rgba(60,0,8,.55)}}
.c img{{position:absolute;display:block}}.am{{position:absolute;left:640px;right:0;top:0;bottom:0;background:{AMA};overflow:hidden;box-shadow:0 0 16px rgba(0,0,0,.3)}}.am div{{position:absolute;right:{-OF:.0f}px;width:{760*P:.0f}px;height:{896*P:.0f}px;bottom:-8px;background:center/100% 100% no-repeat;-webkit-mask-image:linear-gradient(transparent,#000 9%)}}
.an2{{left:1080px}}.an2 div{{left:{X2-1080:.0f}px;right:auto;width:{980*P2:.0f}px;height:{896*P2:.0f}px;bottom:-6px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 90%,transparent),linear-gradient(transparent,#000 9%);-webkit-mask-composite:source-in;mask-composite:intersect}}
.an{{position:absolute;left:824px;right:8px;top:30px;text-align:center;font:900 122px/1.04 Arc;font-stretch:78%;color:#111;letter-spacing:-2px}}.an b{{font-weight:900;display:inline-block}}.an .aj{{font-size:150px;letter-spacing:-3px}}.gr{{left:{HW}px;right:0;top:24px;font-size:176px;line-height:1.05;letter-spacing:-4px}}
s{{position:relative;text-decoration:none;color:#111;font-weight:900}}s::after{{content:'';position:absolute;left:-7px;right:-7px;top:1px;bottom:3px;background:linear-gradient(to top right,transparent calc(50% - 6.5px),#D9001B calc(50% - 5.5px),#D9001B calc(50% + 5.5px),transparent calc(50% + 6.5px))}}
.pie{{position:absolute;left:{HW}px;width:{HW}px;text-align:center;top:{HH+SUP+HC+16}px;font:800 45px/1 Arc;font-stretch:86%;color:#fff}}
.dob{{position:absolute;width:{HW}px;text-align:center;top:3230px;font:700 46px/1.3 Arc;font-stretch:90%;color:rgba(255,255,255,.85)}}'''
def pag(q,F):
    o='';y=(TI+10,HH+SUP)
    for i,L in enumerate(F):
        c=0
        for k in L:
            if k=='donofrioc': o+=ancha(k,c,y[i],HC);c+=2
            else: o+=celda(k,c,y[i],HC);c+=1
    d=''.join(f'<div class=dob style="left:{i*HW}px">Esta parte se dobla hacia atrás de la cartulina</div>' for i in range(3))
    open(R+q+'.html','w').write(f'<!doctype html><html lang=es><meta charset=utf8><title>Remate {q}</title><style>{CSS}</style><div id=t><img class=h src="hR6.png">{o}<div class=pie>Solo jueves 31 de diciembre de 2026 &nbsp;·&nbsp; Hasta agotar stock</div>{d}</div>')
pag('A',[('gumi','sayon','todinnob'),('natale','gloriab','donofriob')])
pag('B',[('blancaflor','blancaflorc','gloriac'),('todinnoc','donofrioc')])
open(R+'alto.txt','w').write(str(ALTO));open(R+'ancho.txt','w').write(str(ANCHO));print(ANCHO,ALTO,HC)
