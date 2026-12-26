# las 3 marcas nuevas (6 El torito, 7 El mostrador, 8 Las franjas) listas para usar. Trazos guardados en trazos3.json
import sys; sys.path[:0]=['/home/claude/work/logo/n','/home/claude/work/logo/m']
import json,os,math
import geo
from geo import f,rr,pol,Tipo
from forja import P,svg,Plancha,cv2,hueco
A='/home/claude/work/logo/m/trazos3.json'
AZ='#0A4FB0';AM='#FFC72C';RO='#D3142B';NA='#F0641A';CR='#FFFFFF';LA='#8C1D12';AY='#FFCF3A'
NOM={6:'El torito',7:'El mostrador',8:'Las franjas'};CAMPO={6:AZ,7:'#fff',8:NA}
gr=lambda g,dx,dy,s:f'<g transform="translate({dx:.3f} {dy:.3f}) scale({s:.5f})">{g}</g>'
# ---------- 7: techo y mostrador
def bloque(g=4.2,H=100,sv=23.5,sh=20.5,Dw=77,w=(60.5,59.5),wl=(57.5,57,59.5,60.5),sepa=9.5):
    h=H-sh-g;c=Tipo(sv*.90,sh*.86,e=.6);k=.64;L=lambda *p:' '.join(f(v) for v in p);d=''
    xe=Dw+g+w[0]+g+w[1];o=(Dw*.62,H*.45);wi,hi=Dw-2*sv,H-2*sh;i=(wi*.85,min(hi*.44,wi*1.35));r=3.4
    d+='M'+L(0,0)+'L'+L(xe,0)+'L'+L(xe,sh)+'L'+L(Dw+r,sh)+'C'+L(Dw+r*.45,sh,Dw,sh+r*.45,Dw,sh+r)+'L'+L(Dw,H-o[1])+'C'+L(Dw,H-o[1]+o[1]*k,Dw-o[0]+o[0]*k,H,Dw-o[0],H)+'L'+L(0,H)+'Z'+rr(sv,sh,Dw-sv,H-sh,.6,i,i,.6,k)
    x=Dw+g
    for fn,wd in zip((c.O,c.N),w): a,ww=fn(x,sh+g,wd,h);d+=a;x+=ww+g
    x+=sepa-g;xl=x;x+=sv+g
    for fn,wd in zip((c.U,c.C,c.H,c.O),wl): a,ww=fn(x,0,wd,h);d+=a;x+=ww+g
    xf=x-g;d+=pol((xl,0),(xl+sv,0),(xl+sv,H-sh),(xf,H-sh),(xf,H),(xl,H));return d,xl,xf
def dl(H=100,g=6.2,sv=23.5,sh=20.5,Dw=59.5):
    k=.64;L=lambda *p:' '.join(f(v) for v in p);o=(Dw*.62,H*.45);wi,hi=Dw-2*sv,H-2*sh;i=(wi*.9,min(hi*.44,wi*1.5));r=3.4;xe=100
    d='M'+L(0,0)+'L'+L(xe,0)+'L'+L(xe,sh)+'L'+L(Dw+r,sh)+'C'+L(Dw+r*.45,sh,Dw,sh+r*.45,Dw,sh+r)+'L'+L(Dw,H-o[1])+'C'+L(Dw,H-o[1]+o[1]*k,Dw-o[0]+o[0]*k,H,Dw-o[0],H)+'L'+L(0,H)+'Z'+rr(sv,sh,Dw-sv,H-sh,.6,i,i,.6,k)
    x=Dw+g;s2=sv*.80;return d+pol((x,sh+g),(x+s2,sh+g),(x+s2,H-sh*.86),(xe,H-sh*.86),(xe,H),(x,H))
# ---------- 8: franjas
def franja_D(x,w,H,t,g,n=3,cola=0):
    o=[];R=H/2
    for i in range(n):
        a=i*(t+g);Ro=R-a;Ri=Ro-t;xl=x+a;xr=x+w-a;y0=a;y1=H-a;cx=xr-Ro
        ext=f'A{f(Ro)} {f(Ro)} 0 0 1 {f(cx)} {f(y1)}';inn=f'A{f(Ri)} {f(Ri)} 0 0 0 {f(cx)} {f(y0+t)}'
        if not cola: d=f'M{f(xl)} {f(y0)}H{f(cx)}{ext}H{f(xl)}ZM{f(xl+t)} {f(y0+t)}V{f(y1-t)}H{f(cx)}{inn}Z'
        else: yb=H-n*(t+g);d=f'M{f(xl)} {f(y0)}H{f(cx)}{ext}H{f(x-cola)}V{f(y1-t)}H{f(cx)}{inn}H{f(xl+t)}V{f(yb)}H{f(xl)}Z'
        o.append(d)
    return o
def redondas(txt,x,s=25,X=73,H=100,g=3.4,esp=15):
    r=X/2;d='';w=X*.885;Ro=w/2;Ri=Ro-s*.985;y=H-X;q=(w-2*Ri)/2
    for ch in txt:
        if ch==' ': x+=esp-g;continue
        if ch=='o': d+=f'M{f(x+X)} {f(H-r)}A{f(r)} {f(r)} 0 1 1 {f(x)} {f(H-r)}A{f(r)} {f(r)} 0 1 1 {f(x+X)} {f(H-r)}ZM{f(x+X-s)} {f(H-r)}A{f(r-s)} {f(r-s)} 0 1 0 {f(x+s)} {f(H-r)}A{f(r-s)} {f(r-s)} 0 1 0 {f(x+X-s)} {f(H-r)}Z';x+=X+g
        elif ch in 'nh':
            t=y if ch=='n' else 0;pre=f'M{f(x)} {f(H)}V{f(t)}'+(f'H{f(x+q)}V{f(y)}' if ch=='h' else '')
            d+=pre+f'H{f(x+w-Ro)}A{f(Ro)} {f(Ro)} 0 0 1 {f(x+w)} {f(y+Ro)}V{f(H)}H{f(x+w-q)}V{f(y+Ro)}A{f(Ri)} {f(Ri)} 0 0 0 {f(x+q)} {f(y+Ro)}V{f(H)}Z';x+=w+g
        elif ch=='u': d+=f'M{f(x+w)} {f(y)}V{f(H)}H{f(x+Ro)}A{f(Ro)} {f(Ro)} 0 0 1 {f(x)} {f(H-Ro)}V{f(y)}H{f(x+q)}V{f(H-Ro)}A{f(Ri)} {f(Ri)} 0 0 0 {f(x+w-q)} {f(H-Ro)}V{f(y)}Z';x+=w+g
        elif ch=='c':
            a=math.radians(37);cx,cy=x+r,H-r;R2=r-s;ex=cx+r*math.cos(a)
            d+=f'M{f(ex)} {f(cy-r*math.sin(a))}A{f(r)} {f(r)} 0 1 0 {f(ex)} {f(cy+r*math.sin(a))}L{f(cx+R2*math.cos(a))} {f(cy+R2*math.sin(a))}A{f(R2)} {f(R2)} 0 1 1 {f(cx+R2*math.cos(a))} {f(cy-R2*math.sin(a))}Z';x=ex+g*.55
        elif ch=='L': w2=59;d+=pol((x,0),(x+s*1.05,0),(x+s*1.05,H-s*.94),(x+w2,H-s*.94),(x+w2,H),(x,H));x+=w2+g*.8
    return d,x-g
def saca():
    from aprieta import fuente,junta,pon
    from firma import micro
    T={}
    # 6
    g=.6;ex=.94;F=fuente('delagothicone');o=junta(F,'Don Lucho',3.2+2*g,ex=ex,esp=20);S=13;pl=Plancha(-20,-40,o[-1][1]+190,170,S);m=pon(pl,F,o,ex=ex,ey=1);m=pl.redondea(pl.engorda(m,g),1.1,.9)
    x0,y0,x1,y1=[v/S for v in hueco(m)];b=(x0-20,y0-40,x1-20,y1-40);q,_,_=micro(pl,'MINIMARKET',b[2]-1,b[3]+24.5,17.5,tr=8,al='d')
    T['6']=dict(let=pl.trazo(m,.05),mini=pl.trazo(q,.04),caja0=b,caja=(b[0],b[1],b[2],b[3]+24.5),toro=json.load(open('/home/claude/work/logo/m/toro.json')))
    # 7
    d,xl,xf=bloque();pl=Plancha(-10,-10,xf+10,112,16);q,x,w=micro(pl,'MINIMARKET',xf-6,95,10.4,tr=9,al='d');T['7']=dict(let=d,mini=pl.trazo(q,.03,sg=.12,mini=.3),caja=(0,0,xf,100),xl=xl,dl=dl())
    # 8
    d,xf=redondas('on Lucho',88+3.4);pl=Plancha(-10,-10,xf+10,140,14);q,x,w=micro(pl,'MINIMARKET',xf-1,124,17.5,tr=8,al='d');T['8']=dict(let=d,mini=pl.trazo(q,.04),caja0=(0,0,xf,100),caja=(0,0,xf,124))
    json.dump(T,open(A,'w'))
if __name__=='__main__' or not os.path.exists(A): saca()
T=json.load(open(A))
def toro(f=AZ,c=AM,ojo='#fff'): t=T['6']['toro'];return P(t['cuerpo'],c)+P(t['surcos'],f)+P(t['blanco'],ojo)+P(t['pupila'],f)
TB=T['6']['toro']['caja']
def D3(S,cola=0,x=0): return ''.join(P(a,c) for a,c in zip(franja_D(x,88,100,10.8,3.4,3,cola),S))
def marca(n,v='sobre',c='#111',cola=0,barra=True):
    """v: sobre, blanco, uno (una tinta), franja (un renglón). Devuelve (dibujo, caja)"""
    R=T[str(n)]
    if n==6:
        x0,y0,x1,y1=R['caja0'] if v=='franja' else R['caja']
        if v=='franja':   # torito a la izquierda, un renglón
            s=124/187;w=(TB[2]-TB[0])*s;dx=x0-16-w;return gr(toro(),dx-TB[0]*s,y1+6-187*s,s)+P(R['let'],'#fff'),(dx,y1+6-(187-TB[1])*s,x1,y1+6)
        s=.80;X0,Y0,X1,Y1=x0-24,y0-20,x1+24,y1+17;bx=X0+(X1-X0)*.075
        if v=='uno':
            return f'<path d="M{f(X0)} {f(Y0)}H{f(X1)}V{f(Y1)}H{f(X0)}Z'+R['let']+R['mini']+f'" fill="{c}" fill-rule="evenodd"/>'+gr(P(R['toro']['uno'],c),bx-TB[0]*s,Y0-187*s+.4,s),(X0,Y0-(187-TB[1])*s,X1,Y1)
        g=(f'<rect x="{f(X0)}" y="{f(Y0)}" width="{f(X1-X0)}" height="{f(Y1-Y0)}" rx="3" fill="{AZ}"/>' if barra else '')+P(R['let'],'#fff')+P(R['mini'],AM)+gr(toro(),bx-TB[0]*s,Y0-187*s+.4,s)
        return g,(X0,Y0-(187-TB[1])*s,X1,Y1)
    if n==7:
        a,b={'sobre':('#fff',RO),'franja':('#fff',None),'blanco':(RO,'#fff'),'uno':(c,'#fff')}[v]
        if v=='uno': return P(R['let']+R['mini'],a),R['caja']
        return P(R['let'],a)+(P(R['mini'],b) if b else ''),R['caja']
    if n==8:
        S,l={'sobre':((CR,AY,LA),CR),'franja':((CR,AY,LA),CR),'blanco':((NA,'#FFB81C',LA),NA),'uno':((c,c,c),c)}[v]
        return D3(S,cola)+P(R['let']+('' if v=='franja' else R['mini']),l),R['caja0'] if v=='franja' else R['caja']
def icono(n,r=22):
    k=f'<clipPath id="i{n}"><rect width="100" height="100" rx="{r}"/></clipPath>'
    if n==6: s=.375;g=gr(toro(),50-(TB[0]+TB[2])/2*s,50-(TB[1]+187)/2*s-1,s);b=AZ
    if n==7: s=.62;g=gr(P(T['7']['dl'],'#fff'),19,19,s);b=RO
    if n==8: s=.60;g=gr(D3((CR,AY,LA),cola=90),30,20,s);b=NA
    return k+f'<g clip-path="url(#i{n})"><rect width="100" height="100" fill="{b}"/>{g}</g>'
def dib(t,m=6,fondo=None,ex=''): g,a=t;return svg(g,a[0]-m,a[1]-m,a[2]+m,a[3]+m,fondo,ex)
