# piezas del logo 7B para la caja: tira (franja de arriba) y letrero del ticket vacío (letras prendidas, apagadas, luz y bolsa)
import sys,os,json,re,subprocess
os.chdir('/home/claude/work/logo/v3');sys.path.insert(0,'/home/claude/work/logo/v3')
from marca3d import *
S='/home/claude/work/logo/caja/'
T=json.load(open(A))['7'];L=LO[7];u,r=figu('bolsa7');al=L['alto']*1.17;w=al*r;c=T['caja'];x1=c[0]-L['aire'];x0=x1-w;y1=L['base'];y0=y1-al
pl=Plancha(x0-20,-60,c[2]+20,210,13);m,_=linea(pl,'MINIMARKET',x0+w*L['ini'],c[2],L['y'],L['mh'],L['ej'],sk=L['sk']);MM=pl.trazo(m,.04);LE=T['let']
X,Y,W,H=x0-18,y0-4,(c[2]+7+30)-(x0-18),(L['y']+5+30)-(y0-4)
print('caja',X,Y,W,H,'bolsa',x0,y0,w,al)
gr='<defs><linearGradient id="r" x1="0" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#EC2338"/><stop offset="1" stop-color="#D5152B"/></linearGradient><linearGradient id="v" x1="0" y1="117" x2="0" y2="149" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#1BAA4C"/><stop offset="1" stop-color="#12923D"/></linearGradient></defs>'
def letras(ro,vd,lr,lv): return rec3(MM,vd,lv,8,.55,.44)+rec3(LE,ro,lr,12,.58,.46)
P_=dict(
 letras=gr+'<g style="filter:drop-shadow(5px 8px 6px rgba(30,50,90,.32))">'+letras('url(#r)','url(#v)',('#5E0711','#970E1E'),('#07401B','#0B5C28'))+'</g>',
 apagado=letras('#8A1322','#0F5B2B',('#3E060D','#5E0A15'),('#052A12','#083F1C')),
 luz=f'<g style="filter:blur(8px)" opacity=".9"><path d="{LE}" fill="#FF2B45" fill-rule="evenodd"/><path d="{MM}" fill="#19D15C"/></g><path d="{MM}" fill="#2BDB6C"/><path d="{LE}" fill="#FF3D53" fill-rule="evenodd"/><g opacity=".55"><path d="{LE}" fill="none" stroke="#FFC9CF" stroke-width="1.6"/></g>')
LZ=.22*H   # la luz no llega hasta la punta de la bolsa: va sin ese pedazo vacio de arriba
for n,g in P_.items():
    y_,h_=(Y+LZ,H-LZ) if n=='luz' else (Y,H);open(S+n+'.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W*1.6:.2f}" height="{h_*1.6:.2f}" viewBox="{X:.3f} {y_:.3f} {W:.3f} {h_:.3f}">{g}</svg>')
b=(x0,y0,w,al);open(S+'bolsa.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w*1.9:.2f}" height="{al*1.9:.2f}" viewBox="{x0:.3f} {y0:.3f} {w:.3f} {al:.3f}"><image x="{x0:.3f}" y="{y0:.3f}" width="{w:.3f}" height="{al:.3f}" href="{u}" preserveAspectRatio="none"/></svg>')
t=marca(7,'bolsa7',mini=False);a=t[1];h=a[3]-a[1]+1;open(S+'tira.svg','w').write(dib(t,.5).replace('<svg ',f'<svg width="{(a[2]-a[0]+1)*160/h:.2f}" height="160" ',1))
# trozos que se prenden uno por uno: caja en unidades del dibujo y, si hace falta, el recorte
e=7.5
Z=[(0,0,205.4+e,100+e,[(0,0),(205.4+e,0),(205.4+e,23.5),(79.5,23.5),(79.5,100+e),(0,100+e)]),(79.5,23.5,64.6,84,None),(144.1,23.5,205.4+e-144.1,84,None),(212.9,0,489.7+e-212.9,100+e,[(212.9,0),(240.6,0),(240.6,77.9),(489.7+e,77.9),(489.7+e,100+e),(212.9,100+e)]),(240.6,0,61.8,77.9,None),(302.4,0,61.2,77.9,None),(363.6,0,63.7,77.9,None),(427.3,0,489.7+e-427.3,77.9,None),(x0+w*L['ini']-1,115.5,c[2]+e-(x0+w*L['ini']-1),149+e-115.5,None)]
f=lambda v:f'{v:.2f}'.rstrip('0').rstrip('.')
o=[]
for x,y,ww,hh,p in Z:
    st=f"left:{f((x-X)/W*100)}%;top:{f((y-Y)/H*100)}%;width:{f(ww/W*100)}%;height:{f(hh/H*100)}%;background-size:{f(W/ww*100)}% {f(H/hh*100)}%;background-position:{f((x-X)/(W-ww)*100)}% {f((y-Y)/(H-hh)*100)}%"
    if p: st+=';clip-path:polygon('+','.join(f"{f((px-x)/ww*100)}% {f((py-y)/hh*100)}%" for px,py in p)+')'
    o.append(st)
json.dump(dict(w=W,h=H,bolsa=[f((x0-X)/W*100),f((y0-Y)/H*100),f(w/W*100),f(al/H*100)],trozos=o),open(S+'datos.json','w'),indent=1)
print(open(S+'datos.json').read())
