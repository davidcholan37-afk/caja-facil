# las 5 marcas, listas para usar: trazos guardados en trazos.json y armado de cada versión
import json,os,sys
from forja import *
VE='#0B5D34';NA='#F47A12';RO='#C8102E';VB='#0F4A2C';TO='#D22B1F';AM='#FFC629';VH='#2C7A3A';NV='#0B2D6B';AO='#FFC72C'
A='/home/claude/work/logo/n/trazos.json'
def saca():
    import m1,m2,m3,m4,m5
    from firma import micro
    T={'1':m1.hace(),'2':m2.hace(),'3':m3.hace(),'5':m5.hace()}
    B=m4.busto(210);b=m4.busto(210,True)
    from aprieta import junta,pon
    F=fuente('sofiasansextracondensed',wght=900);g=2.6;ex=1.25
    def dos():
        pl=Plancha(-30,-50,520,270,13);m=pl.nueva()
        for k,s in enumerate(('DON','LUCHO')):
            q=pl.nueva()
            for c,x in junta(F,s,3.4+2*g,ex=ex): 
                z=pl.letra(F,c,x,k*113,ex=ex,ey=1);z=pl.engorda(z,g);z=pl.redondea(z,1.5,1.);q=cv2.max(q,pl.tinta(z,.5))
            m=cv2.max(m,q)
        c=m3.cj(pl,m);t,_,_=micro(pl,'MINIMARKET',c[0]+1,c[3]+22,16,tr=9,al='i');return dict(let=pl.trazo(m,.05),mini=pl.trazo(t,.04),caja=(c[0],c[1],c[2],c[3]+22))
    def una():
        pl=Plancha(-30,-50,860,180,13);m=pl.nueva()
        for c,x in junta(F,'DON LUCHO',3.4+2*g,ex=ex,esp=24):
            z=pl.letra(F,c,x,0,ex=ex,ey=1);z=pl.engorda(z,g);z=pl.redondea(z,1.5,1.);m=cv2.max(m,pl.tinta(z,.5))
        c=m3.cj(pl,m);t,_,_=micro(pl,'MINIMARKET',c[2]-1,c[3]+21,15,tr=8,al='d');return dict(let=pl.trazo(m,.05),mini=pl.trazo(t,.04),caja=(c[0],c[1],c[2],c[3]+21),caja0=c)
    T['4']=dict(B=B,b=b,dos=dos(),una=una());json.dump(T,open(A,'w'))
if not os.path.exists(A): saca()
T=json.load(open(A))
import re as _re
_n=[float(x) for x in _re.findall(r'-?\d+\.?\d*',T['4']['B']['todo'])];BX=(min(_n[0::2]),min(_n[1::2]),max(_n[0::2]),max(_n[1::2]))   # caja real del retrato
def gr(g,dx,dy,s): return f'<g transform="translate({dx:.2f} {dy:.2f}) scale({s:.4f})">{g}</g>'
def persona(simple=False,filo=None,tinta=NV,color=True,grueso=8):
    B=T['4']['B'];q=T['4']['b' if simple else 'B'];g=''
    if filo: g+=f'<path d="{B["todo"]}" fill="{filo}" stroke="{filo}" stroke-width="{grueso}" stroke-linejoin="round"/>'
    if color: g+=P(B['todo'],'#fff')+P(B['piel'],'#F6D3AE')+P(B['paja'],'#F7C548')+P(B['camisa'],'#fff')+P(B['mandil'],tinta)
    return g+P(q['tinta'],tinta)
def marca(n,v='sobre',**k):
    """v: sobre (fondo de color), blanco, uno (una tinta), franja (un renglón). Devuelve (dibujo, caja)"""
    R=T[str(n)];c=k.get('c')
    if n==1:
        mi=R['mini'] if v!='franja' else '';caja=R['caja'] if v!='franja' else R['caja0']
        if v in('sobre','franja'): return P(R['DB']+R['let']+mi,'#fff')+P(R['ga2'],NA),caja
        if v=='blanco': return P(R['D']+R['let']+mi,VE)+P(R['ga'],NA),caja
        return P(R['D']+R['let']+mi+R['ga'],c),caja
    if n==2:
        f={'sobre':'#fff','franja':'#fff','blanco':RO}.get(v,c);return P(R['let']+('' if v=='franja' else R['mini']),f),R['caja0'] if v=='franja' else R['caja']
    if n==3:
        if v=='franja': L=R['lin'];return P(L['let'],VB)+P(L['tom'],TO)+P(L['ho'],VH),L['caja']
        x0,y0,x1,y1=R['caja']
        if v=='uno': return P(R['let']+R['tom']+R['ho']+R['mini'],c),R['caja']
        g=P(R['let'],VB)+P(R['tom'],TO)+P(R['ho'],VH)+P(R['mini'],VB)
        if v=='blanco': return f'<rect x="{x0-20}" y="{y0-18}" width="{x1-x0+40}" height="{y1-y0+35}" rx="9" fill="{AM}"/>'+g,(x0-20,y0-18,x1+20,y1+17)
        return g,R['caja']
    if n==4:
        D=R['una' if v=='franja' else 'dos'];x0,y0,x1,y1=D['caja0'] if v=='franja' else D['caja'];osc=v in('sobre',)
        al=(y1-y0)*(1.10 if v!='franja' else 1.62);s=al/210;aire=20 if osc else 15;px=x0-aire-BX[2]*s;iz=px+BX[0]*s;to=y1+BX[1]*s
        if v=='uno': return gr(persona(tinta=c,color=False),px,y1,s)+P(D['let']+D['mini'],c),(iz,to,x1,y1)
        if v=='franja':
            px=x0-9-BX[2]*s;iz=px+BX[0]*s;y=y1+al*.20;return f'<clipPath id="kf"><path d="M{iz-9} {y0-90}H{x0+20}V{y1}H{iz-9}Z"/></clipPath><g clip-path="url(#kf)">{gr(persona(simple=True),px,y,s)}</g>'+P(D['let'],k.get('l',NV)),(iz,y+BX[1]*s,x1,y1)
        m=5.5*s if osc else 0
        return gr(persona(filo='#fff' if osc else None),px,y1,s)+P(D['let'],'#fff' if osc else NV)+P(D['mini'],AO if osc else RO),(iz-m,to-m,x1,y1+m*.8)
    if n==5:
        import m5;ro=k.get('ro',RO)
        if v=='uno':
            cx,cy,a,b=R['ov'];q=m5.elipse_d
            return P(q(cx,cy,a+15,b+15)+q(cx,cy,a+8,b+8)+q(cx,cy,a+2,b+2)+R['luc']+R['don']+R['mini'],c),(cx-a-15,cy-b-15,cx+a+15,cy+b+15)
        return m5.pinta(R)
def icono(n,r=22):
    """ícono cuadrado de 100"""
    k=f'<clipPath id="i{n}"><rect width="100" height="100" rx="{r}"/></clipPath>'
    def cab(g,b,m): w,h=b[2]-b[0],b[3]-b[1];s=min((100-2*m)/w,(100-2*m)/h);return gr(g,50-(b[0]+b[2])/2*s,50-(b[1]+b[3])/2*s,s)
    if n==1: R=T['1'];f,g=VE,cab(P(R['DB'],'#fff')+P(R['ga2'],NA),R['ico'],15)
    if n==2: R=T['2'];f,g=RO,cab(P(R['D'],'#fff'),R['dcaja'],16)
    if n==3: R=T['3']['ico'];f,g=AM,cab(P(R['tom'],TO)+P(R['ho'],VH),(-47,-42,47,46),14)
    if n==4: f,g='#F7C548',gr(persona(simple=True).replace('#F7C548','#FFF3D6').replace('"#fff"','"#FFF3D6"'),51,122,.60)
    if n==5: import m5;f,g='#fff',cab(*m5.pinta(T['5']),4)
    return k+f'<g clip-path="url(#i{n})"><rect width="100" height="100" fill="{f}"/>{g}</g>'
CAMPO={1:VE,2:RO,3:AM,4:NV,5:'#fff'};NOM={1:'La media naranja',2:'La firma',3:'El clásico',4:'El casero',5:'El óvalo'}
def dib(t,m=6,fondo=None,ex=''): g,a=t;return svg(g,a[0]-m,a[1]-m,a[2]+m,a[3]+m,fondo,ex)
