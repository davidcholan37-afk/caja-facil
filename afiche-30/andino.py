# franjas con dibujos andinos (rombos escalonados, olas y chakanas): dibujo propio en cuadritos, como en un telar
import numpy as np
PAL=dict(n='#1B1020',r='#D3142B',f='#D81B72',a='#F6C21C',o='#F07A17',v='#0E8A4A',t='#12A5A0',z='#1B4FA3',b='#FFF6E0',m='#6B1B6E')
ROMBO=["....b....","...bab...","..barab..",".bar.rab.","bar.t.rab",".bar.rab.","..barab..","...bab...","....b...."]
CHAK=["...aaa...","...a.a...","..aa.aa..","aaa...aaa","a...r...a","aaa...aaa","..aa.aa..","...a.a...","...aaa..."]
OLA=["a........","aa.......","aaa......","aaaa.....","aaaaa..aa","aaaaaaaa.","aaaaaaaaa"]
def rects(filas,x,y,c,cambia=None):
    o=''
    for j,f in enumerate(filas):
        i=0
        while i<len(f):
            if f[i]=='.': i+=1;continue
            k=i
            while k<len(f) and f[k]==f[i]: k+=1
            co=(cambia or {}).get(f[i],f[i]);o+=f'<rect x="{x+i*c:.2f}" y="{y+j*c:.2f}" width="{(k-i)*c+.4:.2f}" height="{c+.4:.2f}" fill="{PAL[co]}"/>';i=k
    return o
def franja(w,y,h,fondo='m',dib=ROMBO,cambios=({},{'r':'v','t':'a','a':'o'},{'r':'t','t':'f','a':'b','b':'a'}),orilla=('a','t'),x0=0.,cose=False):
    """franja de lado a lado: fondo, dos orillas finas y el dibujo repetido con colores que cambian"""
    c=h*.74/len(dib);n=len(dib[0])+2;rep=max(len(cambios),int(round(w/(c*n)/len(cambios)))*len(cambios)) if cose else 0;pa=w/rep if cose else c*n;o=f'<rect x="0" y="{y}" width="{w}" height="{h}" fill="{PAL[fondo]}"/><rect x="0" y="{y}" width="{w}" height="{h*.055:.2f}" fill="{PAL[orilla[0]]}"/><rect x="0" y="{y+h*.945:.2f}" width="{w}" height="{h*.055:.2f}" fill="{PAL[orilla[0]]}"/>'
    k=0;x=(0 if cose else -c*n*.5)+x0+(pa-c*len(dib[0]))/2*(1 if cose else 0)
    while x<w-(1 if cose else 0): o+=rects(dib,x,y+h*.13,c,cambios[k%len(cambios)]);x+=pa;k+=1
    return o
def maiz(cx,cy,s=1.,g=0):
    """choclo morado dibujado"""
    o=f'<g transform="translate({cx} {cy}) rotate({g}) scale({s})"><path d="M0 -150C46 -130 58 -60 54 20 50 90 30 130 0 140-30 130-50 90-54 20-58 -60-46 -130 0 -150Z" fill="#3B0A3A"/>'
    for j in range(15):
        y=-128+j*17.5;r=52*np.sqrt(max(0,1-((y+4)/146)**2))**.7
        for i in range(-3,4):
            x=i*r/3.4;k=abs(i)/3.4;o+=f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{r/7.4*(1.12-k*.35):.1f}" ry="8" fill="{["#7A1B78","#8E2A8C","#5C1160"][(i+j)%3]}"/><ellipse cx="{x-1.5:.1f}" cy="{y-2.6:.1f}" rx="{r/19:.1f}" ry="2.4" fill="#D58AD2" opacity=".75"/>'
    return o+'<path d="M0 150C-70 130-96 40-70 -50-58 30-40 90 0 128 40 90 58 30 70 -50 96 40 70 130 0 150Z" fill="#8FB03A"/><path d="M0 150C-44 126-70 60-70 -50-58 30-40 90 0 128Z" fill="#A9C653"/></g>'
def aji(cx,cy,s=1.,g=0):
    """ají amarillo dibujado"""
    return f'<g transform="translate({cx} {cy}) rotate({g}) scale({s})"><path d="M-150 -10C-150 -46-96 -52-40 -44 40 -32 110 -14 172 34 104 26 40 34-30 34-96 34-150 26-150 -10Z" fill="#F08A12"/><path d="M-140 -14C-134 -38-90 -40-40 -34 26 -26 84 -14 128 8 70 0 6 2-40 2-92 2-138 6-140 -14Z" fill="#FFB52E"/><path d="M-150 -10C-160 -26-150 -44-136 -44-128 -20-130 6-140 18-150 14-154 4-150 -10Z" fill="#3E8E2F"/><path d="M-150 -12C-176 -14-196 -30-206 -52L-192 -58C-184 -42-168 -32-146 -30Z" fill="#4FA53C"/></g>'
