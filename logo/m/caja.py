import sys; sys.path[:0]=['/home/claude/work/logo/m']
import json,base64
from mas import *
def img(t,st,m=1.6):
    g,a=t;w,h=a[2]-a[0]+2*m,a[3]-a[1]+2*m;x=svg(g,a[0]-m,a[1]-m,a[2]+m,a[3]+m).replace('<svg ',f'<svg width="{w*4:.0f}" height="{h*4:.0f}" ',1)
    return f'<img alt="" style="display:block;max-width:none;{st}" src="data:image/svg+xml;base64,{base64.b64encode(x.encode()).decode()}">'
som='drop-shadow(2px 1px 0 rgba(0,0,0,.30)) drop-shadow(4px 3px 3px rgba(0,0,0,.24))'
caj=lambda c1,c2,p:f'padding:{p};background:linear-gradient({c1},{c2});box-shadow:inset 0 0 0 1px rgba(255,255,255,.18),0 0 0 1px rgba(0,0,0,.05)'
# 8: la franja entra desde el borde izquierdo de la placa
def ocho(alto,lado,v='sobre',izq=26,der=18):
    g,a=marca(8,v,cola=300);w=a[2]-a[0];return svg(g,a[0]-izq,(a[1]+a[3])/2-alto/2,a[2]+der,(a[1]+a[3])/2+alto/2,NA),(w+izq+der)/alto
b8,r8=ocho(124,0,'franja',30,16);s8,q8=ocho(196,0,'sobre',46,30)
uri=lambda s:'data:image/svg+xml;base64,'+base64.b64encode(s.encode()).decode()
def tam(s,w,h): return s.replace('<svg ',f'<svg width="{w:.0f}" height="{h:.0f}" ',1)
Q={6:dict(bar=img(marca(6,'franja'),'height:38px;width:auto',.5),bg=AZ,pad='0 13px 0 9px',sig=img(marca(6),'width:400px;filter:drop-shadow(2px 0 0 #06327A) drop-shadow(3px 0 0 #06327A) drop-shadow(8px 6px 7px rgba(10,30,80,.35))',1),clf='padding:0;background:none;box-shadow:none',cle='none'),
   7:dict(bar=img(marca(7,'franja'),'height:30px;width:auto'),bg=RO,pad='0 14px',sig=img(marca(7),'width:392px;filter:'+som),clf=caj('#DA1830','#C61026','26px 30px 26px'),cle='linear-gradient(#8E0A1C,#740716)'),
   8:dict(bar=f'<img alt="" style="display:block;max-width:none;height:42px;width:auto" src="{uri(tam(b8,r8*400,400))}">',bg=NA,pad='0',sig=f'<img alt="" style="display:block;max-width:none;width:450px;height:auto" src="{uri(tam(s8,q8*500,500))}">',clf='padding:0;background:'+NA+';box-shadow:inset 0 0 0 1px rgba(255,255,255,.18)',cle='linear-gradient(#A83F0C,#8A3209)')}
json.dump(Q,open('ops3.json','w'))
D='/home/claude/work/afs/vit/';h=open(D+'afiche_v.html',encoding='utf-8').read();Y3,Hh,Wd=1344,1525.6,1240;b=Hh-Y3
i=h.index('<g id="franja">');vi=h.index('<rect x="805"',i)
def pon(t,w,cx=402,dy=0): g,a=t;s=w/(a[2]-a[0]);return f'<g transform="translate({cx-(a[0]+a[2])/2*s:.1f} {Y3+b/2+dy-(a[1]+a[3])/2*s:.1f}) scale({s:.4f})">{g}</g>'
FR={6:(AZ,pon(marca(6,'franja'),660,dy=-2),'#fff',AM),7:(RO,pon(marca(7),610),'#fff','#FFE2A8'),8:(NA,pon(marca(8,'sobre',cola=300),560,cx=446,dy=2),'#fff','#FFE9A0')}
for n,(fo,g,c1,c2) in FR.items():
    k=f'<g id="franja"><rect x="0" y="{Y3}" width="{Wd}" height="{b+2}" fill="{fo}"/>'+g+h[vi:];k=k.replace("'chx','dl'","'chx'")
    k=k.replace('fill="#fff" opacity=".5"',f'fill="{c1}" opacity=".4"',1).replace('font-weight="700" fill="#fff" text-anchor="middle"',f'font-weight="700" fill="{c1}" text-anchor="middle"',1).replace('font-size="31" fill="#FFE500"',f'font-size="31" fill="{c2}"',1)
    open(D+f'_op{n}.html','w',encoding='utf-8').write(h[:i]+k)
