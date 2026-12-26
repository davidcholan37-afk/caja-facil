# letras de construcción propia: rectas y curvas «cuadradas» (superelipse), en unidades de 100 de alto
def f(v): return ('%.3f'%v).rstrip('0').rstrip('.')
def rr(x0,y0,x1,y1,tl=(0,0),tr=(0,0),br=(0,0),bl=(0,0),k=.62,rev=False):
    """rectángulo con cada esquina a su medida; k = qué tan cuadrada es la curva (.55 = círculo)"""
    a=lambda r:(r,r) if not isinstance(r,tuple) else r
    (tx,ty),(sx,sy),(bx,by),(lx,ly)=map(a,(tl,tr,br,bl))
    P=[('M',(x0+tx,y0)),('L',(x1-sx,y0)),('C',(x1-sx+sx*k,y0),(x1,y0+sy-sy*k),(x1,y0+sy)),('L',(x1,y1-by)),('C',(x1,y1-by+by*k),(x1-bx+bx*k,y1),(x1-bx,y1)),('L',(x0+lx,y1)),('C',(x0+lx-lx*k,y1),(x0,y1-ly+ly*k),(x0,y1-ly)),('L',(x0,y0+ty)),('C',(x0,y0+ty-ty*k),(x0+tx-tx*k,y0),(x0+tx,y0))]
    return ''.join(p[0]+' '.join(f(a)+' '+f(b) for a,b in p[1:]) for p in P)+'Z'
def pol(*p): return 'M'+'L'.join(f(x)+' '+f(y) for x,y in p)+'Z'
class Tipo:
    """sv/sh = grueso vertical/horizontal, R = redondez de los lados curvos (parte del ancho, parte del alto)"""
    def __init__(s,sv=23,sh=19,rx=.5,ry=.44,k=.64,e=1.2): s.sv,s.sh,s.rx,s.ry,s.k,s.e=sv,sh,rx,ry,k,e
    def O(s,x,y,w,h):
        o=(w*s.rx,h*s.ry);wi,hi=w-2*s.sv,h-2*s.sh;i=(wi*.5,min(hi*.42,wi*1.1))
        return rr(x,y,x+w,y+h,o,o,o,o,s.k)+rr(x+s.sv,y+s.sh,x+w-s.sv,y+h-s.sh,i,i,i,i,s.k),w
    def D(s,x,y,w,h):
        o=(w*.62,h*s.ry);wi,hi=w-2*s.sv,h-2*s.sh;i=(wi*.8,min(hi*.42,wi*1.3))
        return rr(x,y,x+w,y+h,s.e,o,o,s.e,s.k)+rr(x+s.sv,y+s.sh,x+w-s.sv,y+h-s.sh,.6,i,i,.6,s.k),w
    def U(s,x,y,w,h):
        o=(w*s.rx,h*s.ry);wi,hi=w-2*s.sv,h-s.sh;i=(wi*.5,min(hi*.34,wi*1.1));k=s.k;e=s.e
        X0,X1,Y1=x,x+w,y+h;a,b=x+s.sv,x+w-s.sv;c=y+h-s.sh
        return ('M%s %sL%s %sL%s %s'%tuple(map(f,(X0,y,a,y,a,c-i[1])))+'C%s %s %s %s %s %s'%tuple(map(f,(a,c-i[1]+i[1]*k,a+i[0]-i[0]*k,c,a+i[0],c)))+'L%s %s'%(f(b-i[0]),f(c))+'C%s %s %s %s %s %s'%tuple(map(f,(b-i[0]+i[0]*k,c,b,c-i[1]+i[1]*k,b,c-i[1])))+'L%s %sL%s %sL%s %s'%tuple(map(f,(b,y,X1,y,X1,Y1-o[1])))
          +'C%s %s %s %s %s %s'%tuple(map(f,(X1,Y1-o[1]+o[1]*k,X1-o[0]+o[0]*k,Y1,X1-o[0],Y1)))+'L%s %s'%(f(X0+o[0]),f(Y1))+'C%s %s %s %s %s %sZ'%tuple(map(f,(X0+o[0]-o[0]*k,Y1,X0,Y1-o[1]+o[1]*k,X0,Y1-o[1])))),w
    def C(s,x,y,w,h,ab=.17):
        """boca de altura ab*h, cortes horizontales"""
        o=(w*s.rx,h*s.ry);wi,hi=w-2*s.sv,h-2*s.sh;i=(wi*.5,min(hi*.42,wi*1.1));k=s.k;m=y+h/2;q=ab*h/2;a,b=x+s.sv,x+w-s.sv;t,c=y+s.sh,y+h-s.sh;X1,Y1=x+w,y+h
        L=lambda *p:' '.join(f(v) for v in p)
        return 'M'+L(X1,m-q)+'L'+L(X1,y+o[1])+'C'+L(X1,y+o[1]-o[1]*k,X1-o[0]+o[0]*k,y,X1-o[0],y)+'L'+L(x+o[0],y)+'C'+L(x+o[0]-o[0]*k,y,x,y+o[1]-o[1]*k,x,y+o[1])+'L'+L(x,Y1-o[1])+'C'+L(x,Y1-o[1]+o[1]*k,x+o[0]-o[0]*k,Y1,x+o[0],Y1)+'L'+L(X1-o[0],Y1)+'C'+L(X1-o[0]+o[0]*k,Y1,X1,Y1-o[1]+o[1]*k,X1,Y1-o[1])+'L'+L(X1,m+q)+'L'+L(b,m+q)+'L'+L(b,c-i[1])+'C'+L(b,c-i[1]+i[1]*k,b-i[0]+i[0]*k,c,b-i[0],c)+'L'+L(a+i[0],c)+'C'+L(a+i[0]-i[0]*k,c,a,c-i[1]+i[1]*k,a,c-i[1])+'L'+L(a,t+i[1])+'C'+L(a,t+i[1]-i[1]*k,a+i[0]-i[0]*k,t,a+i[0],t)+'L'+L(b-i[0],t)+'C'+L(b-i[0]+i[0]*k,t,b,t+i[1]-i[1]*k,b,t+i[1])+'L'+L(b,m-q)+'Z',w
    def H(s,x,y,w,h,sb=None):
        b=sb or s.sh*.95;m=y+h*.49;return pol((x,y),(x+s.sv,y),(x+s.sv,m-b/2),(x+w-s.sv,m-b/2),(x+w-s.sv,y),(x+w,y),(x+w,y+h),(x+w-s.sv,y+h),(x+w-s.sv,m+b/2),(x+s.sv,m+b/2),(x+s.sv,y+h),(x,y+h)),w
    def N(s,x,y,w,h,d=None):
        a=s.sv*.96;d=d or s.sv*1.22;return pol((x,y),(x+d,y),(x+w-a,y+h*.56),(x+w-a,y),(x+w,y),(x+w,y+h),(x+w-d,y+h),(x+a,y+h*.44),(x+a,y+h),(x,y+h)),w
    def L(s,x,y,w,h): return pol((x,y),(x+s.sv,y),(x+s.sv,y+h-s.sh),(x+w,y+h-s.sh),(x+w,y+h),(x,y+h)),w
def P(d,c,ex=''): return f'<path fill="{c}" d="{d}" fill-rule="evenodd" {ex}/>'
def svg(g,x0,y0,x1,y1,fondo=None,ex=''): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.2f} {y0:.2f} {x1-x0:.2f} {y1-y0:.2f}" {ex}>'+(f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" fill="{fondo}"/>' if fondo else '')+g+'</svg>'
