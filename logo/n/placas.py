# caras de los letreros (PNG con transparencia) para la escena de la calle
from marcas import *
import subprocess,json
def caja(n,pad,rx=0,fondo=None,v='sobre',ar=None):
    g,a=marca(n,v);px,py=pad;x0,y0,x1,y1=a[0]-px,a[1]-py,a[2]+px,a[3]+py
    if ar:
        w,h=x1-x0,y1-y0
        if w/h<ar: d=(h*ar-w)/2;x0-=d;x1+=d
        else: d=(w/ar-h)/2;y0-=d;y1+=d
    return svg(f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" rx="{rx}" fill="{fondo or CAMPO[n]}"/>'+g,x0,y0,x1,y1),(x1-x0)/(y1-y0)
L={1:caja(1,(46,30),3),2:caja(2,(48,26),3),3:caja(3,(34,20),6),4:caja(4,(30,18),3),5:(dib(marca(5),0),None)}
h=''
for n,(s,ar) in L.items(): open(f'calle/p{n}.svg','w').write(s)
json.dump({str(n):dict(forma='oval' if n==5 else 'caja',ancho={1:1370,2:1330,3:930,4:1090,5:880}[n],cy=402,brillo={1:1.5,2:1.5,3:1.22,4:1.6,5:1.45}[n]) for n in L},open('calle/placas.json','w'))
