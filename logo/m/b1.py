from geo import *
RO='#D3142B'
def bloque(unido=True,g=4.4,H=100,sv=23,sh=19,Dw=76,w=(60,59),wl=(57,56,59,60),sepa=9,sq=1.0):
    B=Tipo(sv,sh);h=H-sh-g;c=Tipo(sv*.90,sh*.90);d=''
    # D con techo
    x=0;xe=Dw+g+w[0]+g+w[1]
    o=(Dw*.62,H*.44);k=.64;wi,hi=Dw-2*sv,H-2*sh;i=(wi*.8,min(hi*.42,wi*1.3))
    L=lambda *p:' '.join(f(v) for v in p)
    if unido:
        r=3.2
        d+='M'+L(0,0)+'L'+L(xe,0)+'L'+L(xe,sh)+'L'+L(Dw+r,sh)+'C'+L(Dw+r*.45,sh,Dw,sh+r*.45,Dw,sh+r)+'L'+L(Dw,H-o[1])+'C'+L(Dw,H-o[1]+o[1]*k,Dw-o[0]+o[0]*k,H,Dw-o[0],H)+'L'+L(0,H)+'Z'
        d+=rr(sv,sh,Dw-sv,H-sh,.6,i,i,.6,k)
    else:
        d+=B.D(0,0,Dw,H)[0]
        import math
        # techo aparte: su punta sigue la curva de la D
        P0=(Dw-o[0],0);pts=[];
        def bz(t): 
            a=(Dw-o[0],0);b=(Dw-o[0]+o[0]*k,0);c_=(Dw,o[1]-o[1]*k);e=(Dw,o[1]);return tuple((1-t)**3*a[j]+3*t*(1-t)**2*b[j]+3*t*t*(1-t)*c_[j]+t**3*e[j] for j in(0,1))
        def nb(t,e=1e-3): p,q=bz(max(0,t-e)),bz(min(1,t+e));dx,dy=q[0]-p[0],q[1]-p[1];n=math.hypot(dx,dy);p=bz(t);return (p[0]+dy/n*g,p[1]-dx/n*g)
        q=[nb(t/60) for t in range(61)];q=[p for p in q if 0<=p[1]<=sh];d+=pol((q[0][0],0),(xe,0),(xe,sh),(q[-1][0],sh),*q[::-1])
    x=Dw+g
    a,ww=c.O(x,sh+g,w[0],h);d+=a;x+=ww+g
    a,ww=c.N(x,sh+g,w[1],h);d+=a;x+=ww
    # L con mostrador
    x+=sepa;xl=x;x+=sv+g
    for fn,wd in zip((c.U,c.C,c.H,c.O),wl): a,ww=fn(x,0,wd,h);d+=a;x+=ww+g
    xf=x-g;d+=pol((xl,0),(xl+sv,0),(xl+sv,H-sh),(xf,H-sh),(xf,H),(xl,H));return d,xl,xf
h=''
for u in (True,False):
    d,xl,xf=bloque(u);h+='<div style="padding:26px 30px;background:#fff">'+svg(P(d,RO),0,0,xf,100,ex='width=1000')+'</div><div style="padding:26px 30px;background:#D3142B">'+svg(P(d,'#fff'),0,0,xf,100,ex='width=1000')+'</div>'
open('b1.html','w').write('<meta charset=utf8><body style="margin:0;background:#ddd">'+h)
