from geo import *
import math
K=.5523
def aro(cx,cy,R,r): 
    def c(q,s): return f'M{f(cx+q)} {f(cy)}A{f(q)} {f(q)} 0 1 {s} {f(cx-q)} {f(cy)}A{f(q)} {f(q)} 0 1 {s} {f(cx+q)} {f(cy)}Z'
    return c(R,1)+c(r,0)
def franja_D(x,w,H,t,g,n=3,cola=0,R=None):
    """D en n franjas; cola = cuánto viene la franja desde la izquierda"""
    o=[];R=R or H/2
    for i in range(n):
        a=i*(t+g);b=a+t;Ro=R-a;Ri=R-b
        xl=x+a;xr=x+w-a;y0=a;y1=H-a
        if not cola:
            d=f'M{f(xl)} {f(y0)}H{f(xr-Ro)}A{f(Ro)} {f(Ro)} 0 0 1 {f(xr-Ro)} {f(y1)}H{f(xl)}Z' if abs(2*Ro-(y1-y0))<1e-6 else ''
            d+=f'M{f(xl+t)} {f(y0+t)}V{f(y1-t)}H{f(xr-Ro)}A{f(Ri)} {f(Ri)} 0 0 0 {f(xr-Ro)} {f(y0+t)}Z'
        else:
            yb=H-(n*(t+g))        # donde termina el palo: encima de la última franja de abajo
            d=f'M{f(xl)} {f(y0)}H{f(xr-Ro)}A{f(Ro)} {f(Ro)} 0 0 1 {f(xr-Ro)} {f(y1)}H{f(x-cola)}V{f(y1-t)}H{f(xr-Ro)}A{f(Ri)} {f(Ri)} 0 0 0 {f(xr-Ro)} {f(y0+t)}H{f(xl+t)}V{f(yb)}H{f(xl)}Z'
        o.append(d)
    return o
def redonda(s=25,X=73,H=100,g=3.2):
    """n, u, c, h, o de compás (altura X, grueso s); devuelve funciones (x)->(trazo,ancho)"""
    r=X/2
    def o(x): return aro(x+r,H-r,r,r-s),X
    def n(x,al=X,w=None):
        w=w or X*.90;Ro=w/2;Ri=Ro-s*.98;y=H-X;t=H-al
        return f'M{f(x)} {f(H)}V{f(t)}H{f(x+s)}V{f(y+3.)}'+f'A{f(Ro*1.0)} {f(Ro*1.0)} 0 0 1 {f(x+w)} {f(y+Ro)}V{f(H)}H{f(x+w-s)}V{f(y+Ro)}A{f(Ri)} {f(Ri)} 0 0 0 {f(x+s)} {f(y+Ro)}V{f(H)}Z',w
    def n2(x,al=X,w=None):
        w=w or X*.88;Ro=w/2;Ri=Ro-s;y=H-X;t=H-al
        a=f'M{f(x)} {f(H)}V{f(t)}H{f(x+s)}V{f(H)}Z';b=f'M{f(x)} {f(y+Ro)}A{f(Ro)} {f(Ro)} 0 0 1 {f(x+w)} {f(y+Ro)}V{f(H)}H{f(x+w-s)}V{f(y+Ro)}A{f(Ri)} {f(Ri)} 0 0 0 {f(x+s)} {f(y+Ro)}Z';return a+b,w
    def u(x,w=None):
        w=w or X*.88;Ro=w/2;Ri=Ro-s;y=H-X
        return f'M{f(x)} {f(y)}H{f(x+s)}V{f(H-Ro)}A{f(Ri)} {f(Ri)} 0 0 0 {f(x+w-s)} {f(H-Ro)}V{f(y)}H{f(x+w)}V{f(H)}H{f(x+w-s)}V{f(H-Ro*.3)}'+f'L{f(x+w-s)} {f(H-Ro)}M{f(x+w)} {f(H-Ro)}A{f(Ro)} {f(Ro)} 0 0 1 {f(x)} {f(H-Ro)}V{f(y)}H{f(x+s)}V{f(H-Ro)}A{f(Ri)} {f(Ri)} 0 0 0 {f(x+w-s)} {f(H-Ro)}Z',w
    def c(x,ang=38):
        cx,cy=x+r,H-r;a=math.radians(ang);Ri=r-s
        # cortes verticales
        xc=cx+r*math.cos(a);yo=r*math.sin(a);xi=xc;import math as m
        yi=m.sqrt(max(0,Ri*Ri-(xi-cx)**2)) if abs(xi-cx)<Ri else 0
        a2=a
        return f'M{f(cx+r*math.cos(a))} {f(cy-r*math.sin(a))}A{f(r)} {f(r)} 0 1 0 {f(cx+r*math.cos(a))} {f(cy+r*math.sin(a))}L{f(cx+Ri*math.cos(a2))} {f(cy+Ri*math.sin(a2))}A{f(Ri)} {f(Ri)} 0 1 1 {f(cx+Ri*math.cos(a2))} {f(cy-Ri*math.sin(a2))}Z',cx+r*math.cos(a)-x
    def l(x,w=58): return pol((x,0),(x+s*1.04,0),(x+s*1.04,H-s*.92),(x+w,H-s*.92),(x+w,H),(x,H)),w
    return dict(o=o,n=n2,u=u,c=c,h=lambda x:n2(x,H),L=l)
def palabra(cola=0,g=3.4,t=10.6,gg=3.6,Dw=88,s=25,X=73,esp=15):
    G=redonda(s,X);D=franja_D(0,Dw,100,t,gg,3,cola);x=Dw+g;d=''
    for ch in 'on Lucho':
        if ch==' ': x+=esp-g;continue
        a,w=G[ch](x);d+=a;x+=w+(g if ch not in 'c' else g*.6)
    return D,d,x-g
PAL=[('#FFFFFF','#12313F',('#D9261C','#F58220','#FFC629')),('#F26A1B','#FFF8E8',('#FFF8E8','#FFD23F','#8E1B12')),('#0B4F34','#FFFFFF',('#E8432E','#F7941D','#FFD23F')),('#10285A','#FFFFFF',('#E8432E','#F7941D','#FFD23F')),('#00685E','#FFFFFF',('#F0492E','#F9A01B','#FFE07A')),('#4A1942','#FFFFFF',('#EF4E37','#F9A01B','#FFE07A')),('#FFF3DC','#3A1F14',('#C8321E','#EE7A1F','#F6B52B')),('#C8202B','#FFFFFF',('#FFFFFF','#FFC629','#F58220'))]
if __name__=='__main__':
    h=''
    for i,(b,l,S) in enumerate(PAL):
        D,d,x1=palabra(cola=200 if i%2 else 0)
        h+=f'<div style="background:{b};padding:22px 0 22px 60px;overflow:hidden">'+svg(''.join(P(a,c) for a,c in zip(D,S))+P(d,l).replace('evenodd','nonzero'),0,0,x1,100,ex='width=440 style="overflow:visible;display:block"')+'</div>'
    open('f1.html','w').write('<meta charset=utf8><body style="margin:0;background:#ddd;display:grid;grid-template-columns:1fr 1fr">'+h)
