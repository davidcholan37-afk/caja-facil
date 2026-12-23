from PIL import Image
import os,glob
S='/home/claude/work/web/s/';D='/home/claude/caja-facil/web/img/';V='/home/claude/caja-facil/web/video/'
def sv(im,n,w,q=80):
    im=im.convert('RGB'); h=round(im.height*w/im.width); im=im.resize((w,h),Image.LANCZOS) if w!=im.width else im; im.save(D+n,quality=q,method=6); print(n,im.size,os.path.getsize(D+n)//1024,'KB')
a=Image.open(S+'arqueo.png'); k=a.width/780
def box(im,k,x0,y0,x1,y1): return im.crop((round(x0*k),round(y0*k),round(x1*k),round(y1*k)))
sv(box(a,k,0,0,780,582),'arqueo-1560.webp',1560,82)
sv(box(a,k,14,84,386,582),'arqueo-cel-930.webp',930,82)
n=Image.open(S+'num_pc.png'); sv(box(n,2,0,0,1024,722),'numeros-2048.webp',2048,80); sv(box(n,2,0,0,1024,722),'numeros-1280.webp',1280,80)
n=Image.open(S+'num_cel.png'); sv(box(n,2,0,218,390,806),'numeros-cel-780.webp',780,82)
c=Image.open(S+'pc_cli.png'); sv(box(c,2,0,248,1024,540),'fiado-1600.webp',1600,80)
for f,(y0,y1),o in (('cel_cli',(384,632),'fiado-cel-1000.webp'),('cel_prov',(498,770),'proveedores-1000.webp'),('cel_pers',(308,582),'personal-1000.webp')):
    im=Image.open(S+f+'.png'); sv(box(im,3,0,y0,390,y1),o,1000,82); print(f,im.convert('RGB').getpixel((9,3*(y0+2))))
sv(Image.open(S+'cel_ficha.png'),'cel-precio-780.webp',780,82); sv(Image.open('/home/claude/work/web/s/cel_rep.png'),'cel-ventas-780.webp',780,82)
sv(Image.open('/home/claude/work/web/src/palta-rosa.png'),'oferta-900.webp',900,80)
g=Image.open(S+'guia.png'); sv(box(g,2,0,0,1024,700),'guia-1600.webp',1600,80)
for f,o in (('_v_leche','leche'),('_v_arroz','arroz'),('_v_pan','pan'),('_v_aceite','aceite'),('tomate','tomate'),('palta','palta')):
    sv(Image.open(f'/home/claude/work/web/src/f_{f}.webp'),f'p-{o}.webp',240,72)
p=Image.open('/home/claude/work/web/v/011.png'); sv(p,'../video/venta-poster.webp',1280,78)
os.system('cp /home/claude/work/web/v/caja.mp4 '+V+'venta.mp4; cp /home/claude/work/web/v/caja.webm '+V+'venta.webm')
