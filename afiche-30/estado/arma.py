# arma las dos fotos del estado (HTML). Los recortes salen de recorta.py; solo se empareja la luz de cada foto entera
import sys,os,cv2,numpy as np
from PIL import Image
from recorta import C,U,F,caja,AN
def arregla(a,noche):
    x=np.asarray(a).astype(np.float32)/255;lab=cv2.cvtColor(x,cv2.COLOR_RGB2LAB);L=lab[...,0];lo,hi=np.percentile(L,(.6,99.4));k=.75;L2=(L-lo)/(hi-lo)*98+1;L=L*(1-k)+L2*k;m=np.median(L)/100;t=.50 if not noche else .42;g=np.clip(np.log(t)/np.log(max(m,.05)),.82,1.18);L=100*np.clip(L/100,0,1)**g;lab[...,0]=L
    if noche: lab[...,2]+=3.0;lab[...,1]+=.6
    lab[...,1:]*=1.06;y=cv2.cvtColor(lab,cv2.COLOR_LAB2RGB);return Image.fromarray((np.clip(y,0,1)*255+.5).astype(np.uint8))
A=[7,2,3,8,10,12,5];B=[18,20,16,13,19,15,17]
for i in A+B:
    b=caja(i);a=Image.open(U%F[i-1]).convert('RGB').crop(b);w=1000 if C[i][0]==AN else 650;a=arregla(a,i>=12);a=a.resize((w,round(w*a.height/a.width)),Image.LANCZOS);a.save(f'f{i}.jpg',quality=95,subsampling=0)
sys.path[:0]=['/home/claude/work/logo/v3'];os.chdir('/home/claude/work/logo/v3')
from marca3d import marca,dib
logo=dib(marca(7,'bolsa7'),0,ex='style="display:block;width:100%;height:auto"');os.chdir('/home/claude/work/estado');G='/home/claude/work/logo/gf/ofl/'
def pag(n,L,sub):
    c=''.join(f'<div class="c {"a" if j in (0,1,5,6) else "p"}"><img src="f{i}.jpg"></div>' for j,i in enumerate(L))
    open(f'e{n}.html','w').write(f'''<!doctype html><meta charset=utf8><title>Estado {n}</title><style>@font-face{{font-family:Arc;src:url('file://{G}archivo/Archivo[wdth,wght].ttf');font-weight:100 900;font-stretch:62% 125%}}*{{margin:0;box-sizing:border-box}}
body{{width:1080px;height:1920px;position:relative;overflow:hidden;background:#d9141f url(fondo{n}.jpg) 0 0/1080px 1920px}}
.s{{position:absolute;left:0;right:0;top:366px;text-align:center;font:900 43px/1 Arc;font-stretch:82%;color:#fff;letter-spacing:.2px;text-shadow:0 2px 3px rgba(90,0,8,.55)}}.s b{{color:#FFE500;font-weight:900}}
.g{{position:absolute;left:26px;top:428px;width:1028px;display:grid;grid-template-columns:repeat(6,1fr);gap:13px;grid-auto-rows:416px}}
.c{{border:7px solid #fff;background:#fff;box-shadow:0 3px 5px rgba(70,0,6,.35),0 12px 22px rgba(70,0,6,.30);overflow:hidden;min-width:0}}.c img{{display:block;width:100%;height:100%;object-fit:cover}}.a{{grid-column:span 3}}.p{{grid-column:span 2}}
.f{{position:absolute;left:0;right:0;top:1724px;bottom:0;background:#fff;border-top:10px solid #FFD400}}.f .l{{position:absolute;left:44px;top:22px;width:352px}}.f .t{{position:absolute;left:446px;top:24px;right:20px;font:900 75px/1.0 Arc;font-stretch:78%;color:#D3142B;letter-spacing:-.4px}}</style>
<div class=s>{sub}</div><div class=g>{c}</div><div class=f><div class=l>{logo}</div><div class=t>¡Gracias a todos<br>por participar!</div></div>''')
pag(1,A,'del sorteo de canastas, <b>30 de diciembre</b>');pag(2,B,'a los ganadores del <b>sorteo de canastas</b>')
