# letreros grandes del remate: tres filas, un precio gigante al medio y los panetones a los lados. Uso: python3 cartel2.py prefijo carpeta_salida [cartulina|a4]
import sys,os,cv2,numpy as np
R='/home/claude/work/remate/';D=R+'../afs/n7/';pre=sys.argv[1];MOD=sys.argv[2] if len(sys.argv)>2 else 'cartulina';G='/home/claude/work/logo/gf/ofl/'
H0=676;FI=(840,840,870) if MOD=='cartulina' else (944,944,970);PIE=52;ALTO=H0+sum(FI);MA=26           # px del afiche: 50 px = 1 cm
def viva(I):                                                 # sube el amarillo hasta el del marco sin quemar los blancos
    f=I.astype(np.float32)/255*np.array([1.,1.055,1.078]);return ((np.where(f>.94,.94+.06*np.tanh((f-.94)/.06),f))*255+.5).clip(0,255).astype(np.uint8)
T=cv2.imread(D+pre+'titulos.png');h=T.shape[0]//2;cv2.imwrite(R+'hA.png',T[:h]);cv2.imwrite(R+'hB.png',T[h:2*h])
for p in (14,18,20,22,25,'22n','20n'): cv2.imwrite(R+f'p{p}.png',viva(cv2.imread(D+pre+f'{p}.png')))
PF='g_' if MOD=='cartulina' else 'k_';alt=lambda k:cv2.imread(R+PF+k+'.jpg').shape[0]//2
S=lambda v:('%.2f'%v if v%1 else '%d'%v)
X=dict(gumi=('Doña Gumi',18),sayon=('Sayon',18),todinnob=('Todinno bolsa',26),natale=('Buon Natale',20),gloriab=('Gloria bolsa',25.5),gloriac=('Gloria caja',28.5),blancaflorc=('Blanca Flor',None),donofriob=('D’Onofrio bolsa',27),blancaflor=('Blanca Flor',23),todinnoc=('Todinno',27),donofrioc=('D’Onofrio',30))
def lado(k,cl):
    n,a=X[k]
    if a is None: return f'<div class="l {cl}"><div class=f><img src="{PF}{k}.jpg" style="height:{alt(k)}px"></div><div class=n><b class=aj>{n}</b><i>en caja</i></div></div>'      # sin «Antes»: no se sabe a cuánto se vendía
    return f'<div class="l {cl}"><div class=f><img src="{PF}{k}.jpg" style="height:{alt(k)}px"></div><div class=n><b class=aj>{n}</b><i>Antes <s>S/ {S(a)}</s></i></div></div>'
def media(k,p,cl,y,h,sub): n,v=X[k];return f'<div class="c {cl}" style="top:{y}px;height:{h}px"><div class=f><img src="{PF}{k}.jpg" style="height:{alt(k)}px"></div><div class=n><b class=aj data-m=490>{n}</b><em class=aj data-m=490>{sub}</em><i>Antes <s>S/ {S(v)}</s></i></div><div class=p style="background-image:url(p{p}n.png)"></div></div>'
def fila(y,h,p,a,b=None,ex=''):
    if isinstance(p,tuple): return media(a,p[0],'h1',y,h,ex[0])+media(b,p[1],'h2',y,h,ex[1])
    o=f'<div class=c style="top:{y}px;height:{h}px">'
    if b: o+=lado(a,'iz')+f'<div class=p style="background-image:url(p{p}.png)"><u>c/u</u></div>'+lado(b,'de')
    else: n,v=X[a];o+=f'<div class="l iz solo"><div class=f><img src="{PF}{a}.jpg" style="height:{alt(a)}px"></div></div><div class=p style="background-image:url(p{p}.png)"></div><div class="l de tx"><b class=aj>{n}</b><b class="aj cj">en caja</b>{"<em class=aj>"+ex+"</em>" if ex else ""}<i>Antes <s>S/ {S(v)}</s></i></div>'
    return o+'</div>'
CSS=f'''@font-face{{font-family:Arc;src:url('file://{G}archivo/Archivo[wdth,wght].ttf');font-weight:100 900;font-stretch:62% 125%}}
*{{margin:0;box-sizing:border-box}}#t{{position:relative;width:2480px;height:{ALTO}px;overflow:hidden;background:#C81426;font-family:Arc;white-space:nowrap}}
.h{{position:absolute;left:0;top:0;width:2480px;height:{H0}px;display:block}}.m{{position:absolute;inset:0;border:{MA}px solid #FFD400;border-bottom-width:{PIE}px;box-shadow:inset 0 0 0 2px rgba(120,0,10,.3)}}
.c{{position:absolute;left:{MA+8}px;width:{2480-2*MA-16}px;background:#fff;overflow:hidden;border-radius:10px;box-shadow:0 4px 10px rgba(60,0,8,.55)}}
.p{{position:absolute;left:700px;top:0;bottom:0;width:1012px;background:center/1012px 960px no-repeat #FFD400;box-shadow:0 0 16px rgba(0,0,0,.34);z-index:2}}.p u{{position:absolute;right:18px;bottom:calc(50% - 322px);text-decoration:none;font:900 104px/1 Arc;font-stretch:74%;color:#141414;letter-spacing:-2px}}
.l{{position:absolute;top:0;bottom:0;width:700px}}.iz{{left:0}}.de{{right:0}}.f{{position:absolute;left:0;right:0;top:0;bottom:184px;display:flex;align-items:flex-end;justify-content:center}}.f img{{display:block;margin-bottom:-14px}}.solo .f{{bottom:0}}.solo .f img{{margin-bottom:-8px}}
.n{{position:absolute;left:0;right:0;bottom:16px;text-align:center}}.n b{{display:block;font:900 112px/.92 Arc;font-stretch:76%;color:#111;letter-spacing:-2px}}.n i,.tx i{{display:block;font:800 74px/1 Arc;font-style:normal;font-stretch:80%;color:#C8102E;letter-spacing:-.8px}}
s{{position:relative;text-decoration:none;color:#111;font-weight:900}}s::after{{content:'';position:absolute;left:-7px;right:-7px;top:1px;bottom:3px;background:linear-gradient(to top right,transparent calc(50% - 5.5px),#D9001B calc(50% - 4.5px),#D9001B calc(50% + 4.5px),transparent calc(50% + 5.5px))}}
.tx{{display:flex;flex-direction:column;align-items:center;justify-content:center;padding-bottom:6px}}.tx b{{font:900 190px/.94 Arc;font-stretch:76%;color:#111;letter-spacing:-4px}}.tx .cj{{font-size:150px;color:#C8102E}}.tx em{{font:800 88px/1 Arc;font-stretch:78%;color:#111;margin-top:12px;letter-spacing:-1px}}.tx i{{font-size:112px;margin-top:34px}}
/* media fila: cada producto con su precio en su propia hoja */
.h1,.h2{{width:1198px}}.h2{{left:1248px}}.h1 .p,.h2 .p{{left:auto;right:0;width:686px;background-size:690px 960px}}.h1 .f,.h2 .f{{right:auto;width:512px;bottom:248px}}.h1 .n,.h2 .n{{right:auto;width:512px;bottom:14px}}.h1 .f img,.h2 .f img{{margin-bottom:-22px}}.n em{{display:block;font:800 60px/1.02 Arc;font-style:normal;font-stretch:76%;color:#111;letter-spacing:-.8px;margin:2px 0 6px}}
.pie{{position:absolute;left:0;right:0;bottom:0;height:{PIE}px;font:800 35px/{PIE}px Arc;font-stretch:88%;color:#3a0006}}.pie span{{position:absolute;left:0;width:1240px;text-align:center}}.pie span+span{{left:1240px}}'''
def pag(q,F):
    y=H0;o=''
    for (p,a,b,ex),h in zip(F,FI): u=h==FI[2] and F.index((p,a,b,ex))==2;o+=fila(y+8,h-16-(PIE if u else 0),p,a,b,ex);y+=h
    open(R+q+'.html','w').write(f'<!doctype html><html lang=es><meta charset=utf8><title>Remate {q}</title><style>{CSS}</style><div id=t><img class=h src="h{q}.png">{o}<div class=m></div><div class=pie><span>Solo jueves 31 de diciembre de 2026</span><span>Hasta agotar stock</span></div></div>')
pag('A',[(14,'gumi','sayon',''),(20,'gloriab','donofriob',''),(25,'donofrioc',None,'')])
pag('B',[(18,'todinnob','natale',''),(22,'gloriac','blancaflorc',''),((22,20),'todinnoc','blancaflor',('en caja, con todinnito','en bolsa'))])
open(R+'alto.txt','w').write(str(ALTO));print(MOD,2480,ALTO,FI)
