# letreros del remate, última versión: sin nombres; el panetón llena su recuadro y se monta un poco en el amarillo, «Antes» va arriba del precio. Uso: python3 cartel4.py [cartulina|a4] [prefijo del título, precios, crudo]
import sys,os,cv2,numpy as np
R='/home/claude/work/remate/';D=R+'../afs/n7/';MOD=sys.argv[1] if len(sys.argv)>1 else 'cartulina';G='/home/claude/work/logo/gf/ofl/'
PT,PP,PC=(sys.argv[2:5]) if len(sys.argv)>4 else ('t_','u_','z_');H0=460;FI=(912,912,942) if MOD=='cartulina' else (1015,1015,1044);PIE=52;ALTO=H0+sum(FI);MA=26           # px del afiche: 50 px = 1 cm
def viva(I):                                                 # sube el amarillo hasta el del marco sin quemar los blancos
    f=I.astype(np.float32)/255*np.array([1.,1.055,1.078]);return ((np.where(f>.94,.94+.06*np.tanh((f-.94)/.06),f))*255+.5).clip(0,255).astype(np.uint8)
T=cv2.imread(D+PT+'titulos.png');cv2.imwrite(R+'hR.png',T)
def suelto(p):                                                # el precio recortado (sin la pared amarilla), para montarlo sobre el panetón
    im=viva(cv2.imread(D+PP+p+'.png'));h,w=im.shape[:2];A=np.fromfile(D+'d/'+PC+p+'.raw','f4').reshape(h,w,12);I=np.round(A[...,11]).astype(int);pa=I[2:12,w//2-20:w//2+20].ravel();m=(I!=np.bincount(pa).argmax()).astype(np.uint8);n,L,S_,_=cv2.connectedComponentsWithStats(m);m=np.isin(L,[i for i in range(1,n) if S_[i][4]>.004*h*w]).astype(np.float32);m=cv2.resize(m,None,fx=1.7,fy=1.7,interpolation=cv2.INTER_CUBIC);m=np.clip((cv2.GaussianBlur(m,(0,0),1.3)-.42)/.5,0,1);x=cv2.resize(im,(m.shape[1],m.shape[0]),interpolation=cv2.INTER_CUBIC);cv2.imwrite(R+f'c{p}.png',np.dstack([x,m*255]).clip(0,255).astype(np.uint8));cv2.imwrite(R+f'p{p}.png',im);return im
P25=None
for p in ('14b','18b','20b','22b','25b'): z=suelto(p);P25=z if p=='25b' else P25
am=P25[P25.shape[0]//6:P25.shape[0]*5//6,-8:].reshape(-1,3).mean(0)[::-1].round().astype(int);AMA='rgb(%d,%d,%d)'%tuple(am)
S=lambda v:('%.2f'%v if v%1 else '%d'%v)
BO,CA='en bolsa','en caja'
X=dict(gumi=('Doña Gumi',BO,14,18),sayon=('Sayon',BO,14,18),todinnob=('Todinno',BO,18,26),natale=('Buon Natale',BO,18,20),gloriab=('Gloria',BO,20,25.5),donofriob=('D’Onofrio',BO,20,27),blancaflor=('Blanca Flor',BO,20,23),blancaflorc=('Blanca Flor',CA,22,None),gloriac=('Gloria',CA,22,28.5),todinnoc=('Todinno','en caja, con todinnito',22,27),donofrioc=('D’Onofrio',CA,25,30))
ESC=1. if MOD=='cartulina' else 1.07
def medida(k): i=cv2.imread(R+f'a_{k}.png',-1);return i.shape[1]/2*ESC,i.shape[0]/2*ESC       # con 35 px de aire por lado para la sombra
def celda(k,cl,y,h):
    n,sub,p,v=X[k];w_,h_=medida(k);an=f'<div class=an><b class=aj data-m=474>Antes <s>S/ {S(v)}</s></b></div>' if v else ''
    return f'<div class="c {cl}" style="top:{y}px;height:{h}px"><div class=am><div style="background-image:url(p{p}b.png)"></div></div>{an}<img src="a_{k}.png" style="width:{w_}px;left:{353+(ESC-1)*300-w_/2}px;top:{(h-h_)/2+4}px"><img src="c{p}b.png" style="width:760px;left:438px;bottom:0"></div>'
def ancha(k,y,h):
    n,sub,p,v=X[k];w_,h_=medida(k);return f'<div class=c style="top:{y}px;height:{h}px"><div class="am an2"><div style="background-image:url(p{p}b.png)"></div></div><div class="an gr">Antes<br><s>S/ {S(v)}</s></div><img src="a_{k}.png" style="width:{w_}px;left:{404-w_/2}px;top:{(h-h_)/2+2}px"><img src="c{p}b.png" style="width:980px;left:726px;bottom:0"></div>'
CSS=f'''@font-face{{font-family:Arc;src:url('file://{G}archivo/Archivo[wdth,wght].ttf');font-weight:100 900;font-stretch:62% 125%}}
*{{margin:0;box-sizing:border-box}}#t{{position:relative;width:2480px;height:{ALTO}px;overflow:hidden;background:#C81426;font-family:Arc;white-space:nowrap}}
.h{{position:absolute;left:0;top:0;width:2480px;height:{H0}px;display:block}}.m{{position:absolute;inset:0;border:{MA}px solid #FFD400;border-bottom-width:{PIE}px;box-shadow:inset 0 0 0 2px rgba(120,0,10,.3)}}
.c{{position:absolute;left:{MA+8}px;width:{2480-2*MA-16}px;background:#fff;overflow:hidden;border-radius:10px;box-shadow:0 4px 10px rgba(60,0,8,.55)}}
.c img{{position:absolute;display:block}}.am{{position:absolute;left:640px;right:0;top:0;bottom:0;background:{AMA};overflow:hidden;box-shadow:0 0 16px rgba(0,0,0,.3)}}.am div{{position:absolute;left:-202px;width:760px;height:896px;bottom:0;background:center/100% 100% no-repeat}}
.an2{{left:790px}}.an2 div{{left:-64px;width:980px;-webkit-mask-image:linear-gradient(90deg,#000 78%,transparent)}}
.an{{position:absolute;left:700px;right:16px;top:44px;text-align:center;font:900 90px/1 Arc;font-stretch:78%;color:#111;letter-spacing:-1.5px}}.an b{{font-weight:900;display:inline-block}}.gr{{left:1640px;right:40px;top:50%;margin-top:-190px;font-size:200px;line-height:.98;letter-spacing:-5px}}.gr s{{font-size:270px}}
s{{position:relative;text-decoration:none;color:#111;font-weight:900}}s::after{{content:'';position:absolute;left:-7px;right:-7px;top:1px;bottom:3px;background:linear-gradient(to top right,transparent calc(50% - 5.5px),#D9001B calc(50% - 4.5px),#D9001B calc(50% + 4.5px),transparent calc(50% + 5.5px))}}
.h1,.h2{{width:1198px}}.h2{{left:1248px}}
.pie{{position:absolute;left:0;right:0;bottom:0;height:{PIE}px;font:800 35px/{PIE}px Arc;font-stretch:88%;color:#3a0006}}.pie span{{position:absolute;left:0;width:1240px;text-align:center}}.pie span+span{{left:1240px}}'''
def pag(q,F):
    y=H0;o=''
    for i,(L,h) in enumerate(zip(F,FI)):
        hh=h-16-(PIE if i==2 else 0);o+=celda(L[0],'h1',y+8,hh)+celda(L[1],'h2',y+8,hh) if len(L)==2 else ancha(L[0],y+8,hh);y+=h
    open(R+q+'.html','w').write(f'<!doctype html><html lang=es><meta charset=utf8><title>Remate {q}</title><style>{CSS}</style><div id=t><img class=h src="hR.png">{o}<div class=m></div><div class=pie><span>Solo jueves 31 de diciembre de 2026</span><span>Hasta agotar stock</span></div></div>')
pag('A',[('gumi','sayon'),('todinnob','natale'),('gloriab','donofriob')])
pag('B',[('blancaflor','blancaflorc'),('gloriac','todinnoc'),('donofrioc',)])
open(R+'alto.txt','w').write(str(ALTO));print(MOD,2480,ALTO,FI)
