# los dos letreros del remate de panetones (cada uno para una cartulina de 50 x 65). Uso: python3 cartel.py titulos.png precios.png
import sys,os,cv2,numpy as np
R='/home/claude/work/remate/';T,P,Z=[cv2.imread(R+'../afs/n7/'+f) for f in sys.argv[1:4]];cv2.imwrite(R+'hoy.png',Z);e=T.shape[1]/2480
# encabezados: el de «¡REMATE!» es la mitad de arriba y el de «¡ÚLTIMO DÍA!» la de abajo
c=lambda I,x0,y0,x1,y1:I[round(y0*e):round(y1*e),round(x0*e):round(x1*e)]
cv2.imwrite(R+'hB.png',c(T,0,0,2480,859));cv2.imwrite(R+'hA.png',c(T,0,859,2480,1717))
PRE={14:(0,0),18:(826,0),20:(1653,0),22:(0,858),25:(826,858)}
def viva(I):                                                 # sube el amarillo hasta el del marco sin quemar los blancos
    f=I.astype(np.float32)/255*np.array([1.,1.055,1.078]);return ((np.where(f>.94,.94+.06*np.tanh((f-.94)/.06),f))*255+.5).clip(0,255).astype(np.uint8)
for p,(x,y) in PRE.items(): cv2.imwrite(R+f'p{p}.png',viva(c(P,x+94,y+10,x+732,y+848)))
sys.path[:0]=['/home/claude/work/logo/v3'];os.chdir('/home/claude/work/logo/v3')
from marca3d import marca,dib
logo=dib(marca(7,'bolsa7'),0,ex='style="display:block;width:100%;height:auto"');os.chdir(R);G='/home/claude/work/logo/gf/ofl/'
X=dict(gumi=('Doña Gumi','en bolsa',14,18),todinnob=('Todinno','en bolsa',18,26),gloriab=('Gloria','en bolsa',20,25.5),donofriob=('D’Onofrio','en bolsa',20,27),donofrioc=('D’Onofrio','en caja',25,30),
       sayon=('Sayon','en bolsa',14,18),natale=('Buon Natale','en bolsa',18,20),blancaflor=('Blanca Flor','en bolsa',20,23),gloriac=('Gloria','en caja',20,28.5),todinnoc=('Todinno','en caja, con todinnito',22,27))
S=lambda v:('%.2f'%v if v%1 else '%d'%v)
def carta(k,x,y,w,h):
    n,t,p,a=X[k];return f'''<div class=c style="left:{x}px;top:{y}px;width:{w}px;height:{h}px"><div class=f><img src="f_{k}.jpg"></div><div class=n><b>{n}</b><i class="{'l' if len(t)>10 else ''}">{t}</i></div>
<div class=p style="background-image:url(p{p}.png)"><div class=a><span>Antes</span> <span class=x>S/ {S(a)}</span></div><div class=o><span>AHORRA</span> <b>S/ {S(a-p)}</b></div></div></div>'''.replace('class=o','class="o r"' if (a-p)%1 else 'class=o')
def cierre(x,y,w,h): return f'''<div class="c z" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px"><div class=g>{logo}</div><div class=s><span>jueves 31 de diciembre</span><i>Hasta agotar stock</i></div></div>'''
CSS=f'''@font-face{{font-family:Arc;src:url('file://{G}archivo/Archivo[wdth,wght].ttf');font-weight:100 900;font-stretch:62% 125%}}
*{{margin:0;box-sizing:border-box}}#t{{position:relative;width:2480px;height:3435px;overflow:hidden;background:#C81426;font-family:Arc;white-space:nowrap}}
.h{{position:absolute;left:0;top:0;width:2480px;height:859px;display:block}}.m{{position:absolute;inset:0;border:36px solid #FFD400;box-shadow:inset 0 0 0 3px rgba(120,0,10,.35)}}.m::after{{content:'';position:absolute;inset:0;box-shadow:inset 0 0 22px rgba(70,0,8,.45)}}
.c{{position:absolute;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 5px 12px rgba(60,0,8,.55)}}
.f{{position:absolute;left:0;top:0;width:544px;bottom:136px;display:flex;align-items:flex-end;justify-content:center}}.f img{{height:100%;max-height:676px;max-width:none;object-fit:contain;object-position:bottom}}
.n{{position:absolute;left:0;width:544px;bottom:20px;height:128px;text-align:center}}.n b{{display:block;font:900 76px/.95 Arc;font-stretch:80%;color:#151515;letter-spacing:-1.2px}}.n i{{display:block;margin-top:4px;font:800 50px/1 Arc;font-stretch:84%;color:#C8102E;letter-spacing:-.3px}}.n i.l{{font-size:46px;font-stretch:76%}}
.p{{position:absolute;right:0;top:0;bottom:0;width:638px;background:center/638px 838px no-repeat #F0CB00;box-shadow:-6px 0 14px rgba(0,0,0,.28)}}
.a{{position:absolute;left:0;right:0;top:calc(50% - 377px);text-align:center;font:800 82px/1 Arc;font-stretch:84%;color:#141414;letter-spacing:-.8px}}.a .x{{position:relative;font-weight:900}}.a .x::after{{content:'';position:absolute;left:-8px;right:-8px;top:2px;bottom:4px;background:linear-gradient(to top right,transparent calc(50% - 5.5px),#D9001B calc(50% - 4.5px),#D9001B calc(50% + 4.5px),transparent calc(50% + 5.5px))}}
.o{{position:absolute;left:0;right:0;bottom:0;height:140px;background:linear-gradient(#0F55CF,#0A3FA6);display:flex;align-items:center;justify-content:center;gap:20px;color:#fff;font:900 78px/1 Arc;font-stretch:80%}}.o b{{color:#FFE100;font-size:104px;letter-spacing:-1.5px}}.o.r{{font-size:69px;gap:16px}}.o.r b{{font-size:92px}}
.z .g{{position:absolute;left:0;right:0;top:24px;width:760px;margin:auto}}.z .s{{position:absolute;left:0;right:0;bottom:0;height:476px;background:top/1180px 476px no-repeat url(hoy.png);color:#fff;text-align:center;padding-top:303px;box-shadow:0 -5px 14px rgba(0,0,0,.3)}}.z span{{display:block;font:900 84px/1 Arc;font-stretch:82%;letter-spacing:-.6px;text-shadow:0 3px 7px rgba(70,0,8,.6)}}.z i{{display:block;font:700 45px/1 Arc;margin-top:13px;text-shadow:0 2px 6px rgba(70,0,8,.6)}}'''
C=[(50,1180),(1250,1180)];F=[(867,840),(1727,839),(2586,799)]
for q,L in dict(A=['gumi','todinnob','gloriab','donofriob','donofrioc'],B=['sayon','natale','blancaflor','gloriac','todinnoc']).items():
    o=''
    for i in range(6):
        (x,w),(y,h)=C[i%2],F[i//2];o+=carta(L[i],x,y,w,h) if i<5 else cierre(x,y,w,h)
    open(R+q+'.html','w').write(f'<!doctype html><html lang=es><meta charset=utf8><title>Remate {q}</title><style>{CSS}</style><div id=t><img class=h src="h{q}.png">{o}<div class=m></div></div>')
