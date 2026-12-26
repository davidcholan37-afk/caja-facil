# el logo nuevo en la caja (solo para la foto): placa de arriba, letrero del ticket vacío y franja del afiche del sorteo
import json,base64
from marca3d import *
uri=lambda s:'data:image/svg+xml;base64,'+base64.b64encode(s.encode()).decode()
def img(t,st,m=1.5):
    g,a=t;w,h=a[2]-a[0]+2*m,a[3]-a[1]+2*m;return f'<img alt="" style="display:block;max-width:none;{st}" src="{uri(dib(t,m).replace("<svg ",f"""<svg width="{w*3:.0f}" height="{h*3:.0f}" """,1))}">'
Q={}
for n in (7,2):
    Q[n]=dict(bar=img(marca(n,mini=False),'height:'+('39px' if n==7 else '38px')+';width:auto',.5),bg='#fff',pad='0 12px 0 9px',sig=img(marca(n,v='3d'),'width:520px;height:auto;filter:drop-shadow(5px 8px 7px rgba(30,50,90,.30))',10),clf='padding:0;background:none;box-shadow:none',cle='none')
json.dump(Q,open('ops3.json','w'))
D='/home/claude/work/afs/vit/';h=open(D+'afiche_v.html',encoding='utf-8').read();Y3,Hh,Wd=1344,1525.6,1240;b=Hh-Y3
i=h.index('<g id="franja">');vi=h.index('<rect x="805"',i)
def pon(t,w,cx=402,dy=0): g,a=t;s=w/(a[2]-a[0]);return f'<g transform="translate({cx-(a[0]+a[2])/2*s:.1f} {Y3+b/2+dy-(a[1]+a[3])/2*s:.1f}) scale({s:.4f})">{g}</g>'
for n,w in ((7,470),(2,446)):
    k=f'<g id="franja"><rect x="0" y="{Y3}" width="{Wd}" height="{b+2}" fill="#fff"/>'+pon(marca(n),w,cx=392,dy=-7)+h[vi:];k=k.replace("'chx','dl'","'chx'")
    k=k.replace('fill="#fff" opacity=".5"','fill="#128A3A" opacity=".45"',1).replace('font-weight="700" fill="#fff" text-anchor="middle"','font-weight="700" fill="#0B5C28" text-anchor="middle"',1).replace('font-size="31" fill="#FFE500"',f'font-size="31" fill="{RO}"',1)
    open(D+f'_op{n}.html','w',encoding='utf-8').write(h[:i]+k)
