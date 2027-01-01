# video del remate para la tele (1920 x 1080): portada + un panetón por pantalla, del más barato al más caro. Uso: python3 tv.py → tv.html
import json
G='/home/claude/work/logo/gf/ofl/'
L=[('gumi',14,18),('sayon',14,18),('todinnob',18,26),('natale',18,20),('gloriab',20,25.5),('donofriob',20,27),('blancaflor',20,23),('blancaflorc',22,None),('gloriac',22,28.5),('todinnoc',22,27),('donofrioc',25,30)]
S=lambda v:('%.2f'%v if v%1 else '%d'%v)
esc=''
for k,p,a in L:
    an=f'<div class=an><b>Antes</b><br><b class=aj><span class=q>S/ {S(a)}<i></i></span></b></div>' if a else ''
    esc+=f'<section class="p p{p}{"" if a else " solo"}"><div class=pan><img src="../a_{k}.png"></div><img class=pre src="../tv_{p}.png">{an}</section>'
fila=[('natale',214,5),('donofriob',585,3),('todinnob',965,6),('gloriab',1345,3),('blancaflor',1700,4)]
pf=''.join(f'<img src="../a_{k}.png" style="left:{x}px;z-index:{z}">' for k,x,z in fila)
open('tv.html','w').write('''<!doctype html><html lang=es><meta charset=utf8><title>Remate de panetones</title><style>
@font-face{font-family:Arc;src:url('file://'''+G+'''archivo/Archivo[wdth,wght].ttf');font-weight:100 900;font-stretch:62% 125%}
*{margin:0;box-sizing:border-box}body{width:1920px;height:1080px;overflow:hidden;background:#C81426;font-family:Arc;white-space:nowrap}
#f{position:absolute;inset:0;background:radial-gradient(1200px 520px at 50% 10%,#F0362F,rgba(200,20,38,0) 70%),#C4122A}
.ti{position:absolute;left:0;right:0;top:0;height:206px;display:flex;align-items:center;justify-content:center;gap:34px}
.ti b{font:900 104px/1 Arc;font-stretch:84%;color:#fff;letter-spacing:-1px;text-shadow:0 5px 0 rgba(110,0,16,.55),0 10px 18px rgba(80,0,10,.35)}.ti img{height:172px;filter:drop-shadow(0 10px 12px rgba(70,0,8,.45))}
.card{position:absolute;left:22px;top:210px;width:1876px;height:812px;border-radius:18px;background:#fff;overflow:hidden;box-shadow:0 10px 26px rgba(70,0,8,.55)}.am{position:absolute;left:850px;right:0;top:0;bottom:0;background:radial-gradient(900px 700px at 45% 40%,#FFE51F,#FFD800);box-shadow:0 0 26px rgba(0,0,0,.28)}
.pie{position:absolute;left:0;right:0;bottom:11px;text-align:center;font:800 32px/1 Arc;font-stretch:92%;color:#fff}
section{position:absolute;left:22px;top:210px;width:1876px;height:812px;overflow:hidden;border-radius:18px;visibility:hidden}
.pan{position:absolute;left:10px;top:6px;width:836px;height:800px;display:flex;align-items:center;justify-content:center}.pan img{max-width:836px;max-height:800px}
.pre{position:absolute;height:742px;top:38px;left:728px;filter:drop-shadow(0 16px 14px rgba(120,70,0,.42));transform-origin:58% 55%}.solo .pre{height:768px;top:24px;left:930px}
.an{position:absolute;left:1492px;right:16px;top:50%;margin-top:-176px;text-align:center;font:900 138px/1.14 Arc;font-stretch:78%;color:#111;letter-spacing:-3px}.an b{display:inline-block;font-weight:900}.an .aj{font-size:176px}
.q{position:relative;display:inline-block}.q i{position:absolute;left:-8px;right:-8px;top:50%;height:15px;margin-top:-4px;background:#D9001B;transform-origin:0 50%;transform:rotate(-17deg) scaleX(var(--r,1))}
#h{position:absolute;inset:0;background:radial-gradient(1100px 620px at 50% 34%,#FF5A2A,rgba(200,20,38,0) 72%),#C4122A;overflow:hidden}
#h::before{content:'';position:absolute;left:-400px;top:-700px;width:2720px;height:2200px;background:repeating-conic-gradient(from 3deg at 50% 50%,rgba(255,255,255,.07) 0 6deg,transparent 6deg 12deg)}
#h b{position:absolute;left:0;right:0;top:44px;text-align:center;font:900 168px/1 Arc;font-stretch:96%;color:#fff;letter-spacing:-2px;text-shadow:0 7px 0 rgba(110,0,16,.55),0 14px 22px rgba(80,0,10,.35)}
#h .r{position:absolute;left:60px;width:1800px;top:212px;filter:drop-shadow(0 18px 20px rgba(70,0,8,.5))}
.fl{position:absolute;left:0;right:0;bottom:0;height:250px;background:linear-gradient(#FFE11A,#FFC400);box-shadow:0 -10px 30px rgba(80,0,10,.35)}.fi img{position:absolute;bottom:40px;height:512px;transform:translateX(-50%);filter:drop-shadow(0 14px 14px rgba(60,20,0,.35))}
#g{position:absolute;inset:0;transform:scale(.948)}.p25 .pre{height:684px;top:66px}
</style><div id=f></div><div id=g><div class=ti><b>PANETONES EN</b><img src="../tv_rem.png"></div><div class=card><div class=am></div></div>'''+esc+'''<div class=pie>Hasta agotar stock</div></div>
<div id=h><b>PANETONES EN</b><img class=r src="../tv_rem.png"><div class=fl></div><div class=fi>'''+pf+'''</div></div>
<script>const P=[...document.querySelectorAll('section')],H=document.getElementById('h');
for(const a of document.querySelectorAll('.aj')){let f=176;while(a.scrollWidth>356&&f>60){f-=2;a.style.fontSize=f+'px'}}
const bz=(x1,y1,x2,y2)=>t=>{if(t<=0)return 0;if(t>=1)return 1;let u=t;for(let i=0;i<8;i++){const x=3*(1-u)**2*u*x1+3*(1-u)*u*u*x2+u**3-t,d=3*(1-u)**2*x1+6*(1-u)*u*(x2-x1)+3*u*u*(1-x2);u-=x/(d||1e-6)}return 3*(1-u)**2*u*y1+3*(1-u)*u*u*y2+u**3},E=bz(.23,1,.32,1),B=bz(.34,1.45,.64,1),k=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)));
// escena n (0 = portada), t = segundos desde que entra, s = salida 0..1
window.pon=(n,t,s)=>{H.style.visibility=n?'hidden':'visible';P.forEach((e,i)=>e.style.visibility=i===n-1?'visible':'hidden');
 if(!n){const r=H.querySelector('.r'),q=B(k(t,0,.5));r.style.transform=`scale(${1.18-.18*q})`;r.style.opacity=k(t,0,.14);[...H.querySelectorAll('.fi img')].forEach((e,i)=>{const q=E(k(t,.1+i*.05,.6+i*.05));e.style.transform=`translate(-50%,${(1-q)*120}px)`;e.style.opacity=k(t,.1+i*.05,.28+i*.05)});return}
 const e=P[n-1],g=e.querySelector('.pan'),p=e.querySelector('.pre'),a=e.querySelector('.an'),o=1-s;g.style.transform=`translateX(${-110*(1-E(k(t,0,.45)))-60*s}px)`;g.style.opacity=k(t,0,.16)*o;p.style.transform=`scale(${1.3-.3*B(k(t,.12,.55))-.04*s})`;p.style.opacity=k(t,.12,.24)*o;if(a){a.style.opacity=k(t,.36,.52)*o;a.style.transform=`translateY(${16*(1-E(k(t,.36,.6)))}px)`;a.style.setProperty('--r',E(k(t,.58,.84)))}}
pon(0,9,0)</script>''')
print(len(L))
