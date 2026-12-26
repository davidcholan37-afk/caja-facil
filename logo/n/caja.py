import json,re,base64
from marcas import *
def img(t,st,m=1.6):
    g,a=t;w,h=a[2]-a[0]+2*m,a[3]-a[1]+2*m;x=svg(g,a[0]-m,a[1]-m,a[2]+m,a[3]+m).replace('<svg ',f'<svg width="{w*4:.0f}" height="{h*4:.0f}" ',1)
    return f'<img alt="" style="display:block;max-width:none;{st}" src="data:image/svg+xml;base64,{base64.b64encode(x.encode()).decode()}">'
som='drop-shadow(2px 1px 0 rgba(0,0,0,.30)) drop-shadow(4px 3px 3px rgba(0,0,0,.24))'
caj=lambda c1,c2,p:f'padding:{p};background:linear-gradient({c1},{c2});box-shadow:inset 0 0 0 1px rgba(255,255,255,.18),0 0 0 1px rgba(0,0,0,.05)'
Q={1:dict(bar=img(marca(1,'franja'),'height:33px;width:auto'),bg=VE,pad='0 14px',sig=img(marca(1),'width:392px;filter:'+som),clf=caj('#0C6739','#0A5530','26px 32px 24px'),cle='linear-gradient(#073E22,#052F19)'),
   2:dict(bar=img(marca(2,'franja'),'height:33px;width:auto'),bg=RO,pad='0 14px',sig=img(marca(2),'width:392px;filter:'+som),clf=caj('#D0142F','#BD0E27','24px 32px 22px'),cle='linear-gradient(#8E0A1C,#740716)'),
   3:dict(bar=img(marca(3,'franja'),'height:33px;width:auto'),bg=AM,pad='0 12px',sig=img(marca(3),'width:318px'),clf=caj('#FFCB38','#FDBE1C','18px 26px 18px'),cle='linear-gradient(#C68E10,#A87506)'),
   4:dict(bar=img(marca(4,'franja'),'height:41px;width:auto',0),bg='#fff',pad='0 12px 0 8px',sig=img(marca(4),'width:350px'),clf=caj('#0E3478','#0A2860','18px 28px 16px'),cle='linear-gradient(#071D44,#051534)'),
   5:dict(bar=img(marca(5),'height:42px;width:auto',.5),bg='transparent',pad='0',sig=img(marca(5),'width:400px;filter:drop-shadow(2px 0 0 #071D44) drop-shadow(3px 0 0 #071D44) drop-shadow(8px 6px 7px rgba(10,30,80,.35))'),clf='padding:0;background:none;box-shadow:none',cle='none')}
json.dump(Q,open('ops3.json','w'))
D='/home/claude/work/afs/vit/';h=open(D+'afiche_v.html',encoding='utf-8').read();Y3,Hh,Wd=1344,1525.6,1240;b=Hh-Y3
i=h.index('<g id="franja">');vi=h.index('<rect x="805"',i)
def pon(t,w,cx=402,dy=0): g,a=t;s=w/(a[2]-a[0]);return f'<g transform="translate({cx-(a[0]+a[2])/2*s:.1f} {Y3+b/2+dy-(a[1]+a[3])/2*s:.1f}) scale({s:.4f})">{g}</g>'
FR={1:(VE,pon(marca(1),640,dy=2),'#fff','#FFB765'),2:(RO,pon(marca(2),590),'#fff','#FFE2A8'),3:(AM,pon(marca(3,'franja'),640),VB,TO),4:(NV,pon(marca(4),330,dy=4),'#fff',AO),5:(NV,pon(marca(5),288),'#fff',AO)}
for n,(f,g,c1,c2) in FR.items():
    k=f'<g id="franja"><rect x="0" y="{Y3}" width="{Wd}" height="{b+2}" fill="{f}"/>'+g+h[vi:];k=k.replace("'chx','dl'","'chx'")
    k=k.replace('fill="#fff" opacity=".5"',f'fill="{c1}" opacity=".4"',1).replace('font-weight="700" fill="#fff" text-anchor="middle"',f'font-weight="700" fill="{c1}" text-anchor="middle"',1).replace('font-size="31" fill="#FFE500"',f'font-size="31" fill="{c2}"',1)
    open(D+f'_op{n}.html','w',encoding='utf-8').write(h[:i]+k)
