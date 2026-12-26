# Forja: letras como se hacen a mano. Se trabaja en una "plancha" grande (mapa de bits fino) y al final se saca el trazo en curvas.
# Unidades: mayúscula = 100 de alto, y hacia abajo, línea base en y = 100
import sys; sys.path.insert(0,'/home/claude/work/logo')
import numpy as np, cv2, glob, math
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.basePen import decomposeQuadraticSegment
from fontTools.pens.boundsPen import BoundsPen
from skimage import measure
G='/home/claude/work/logo/gf/'
_c={}
def fuente(ruta,**ej):
    k=(ruta,tuple(sorted(ej.items())))
    if k not in _c:
        p=G+ruta if '/' in ruta else glob.glob(G+'*/'+ruta+'/*.ttf')[0]
        t=TTFont(p)
        if ej: t=instancer.instantiateVariableFont(t,ej)
        gs=t.getGlyphSet();cm=t.getBestCmap();b=BoundsPen(gs);gs[cm[ord('H')]].draw(b)
        _c[k]=(t,gs,cm,100/b.bounds[3])
    return _c[k]
def gl(F,n): t,gs,cm,e=F;return n if n in gs else cm[ord(n)]
def contornos(F,n,paso=16):
    t,gs,cm,e=F;r=DecomposingRecordingPen(gs);gs[gl(F,n)].draw(r);C=[];c=[];p0=None
    for op,a in r.value:
        if op=='moveTo': c=[a[0]];p0=a[0]
        elif op=='lineTo': c.append(a[0]);p0=a[0]
        elif op=='qCurveTo':
            if a[-1] is None:
                fin=((a[0][0]+a[-2][0])/2,(a[0][1]+a[-2][1])/2);a=a[:-1]+(fin,)
                c=[fin];p0=fin
            for q1,q2 in decomposeQuadraticSegment(a):
                for i in range(1,paso+1):
                    u=i/paso;c.append(((1-u)**2*p0[0]+2*u*(1-u)*q1[0]+u*u*q2[0],(1-u)**2*p0[1]+2*u*(1-u)*q1[1]+u*u*q2[1]))
                p0=q2
        elif op=='curveTo':
            q1,q2,q3=a
            for i in range(1,paso+1):
                u=i/paso;c.append(tuple((1-u)**3*p0[k]+3*u*(1-u)**2*q1[k]+3*u*u*(1-u)*q2[k]+u**3*q3[k] for k in(0,1)))
            p0=q3
        elif op in('closePath','endPath'):
            if len(c)>2: C.append(np.array(c,float)*[e,-e]+[0,100])
            c=[]
    return C
def ancho(F,n): t,gs,cm,e=F;return gs[gl(F,n)].width*e
def caja(F,n): C=np.vstack(contornos(F,n,6));return C[:,0].min(),C[:,1].min(),C[:,0].max(),C[:,1].max()
class Plancha:
    """mapa de bits con unidades; S = puntos por unidad"""
    def __init__(s,x0,y0,x1,y1,S=14):
        s.x0,s.y0,s.x1,s.y1,s.S=x0,y0,x1,y1,S;s.w=int(math.ceil((x1-x0)*S));s.h=int(math.ceil((y1-y0)*S))
    def nueva(s): return np.zeros((s.h,s.w),np.uint8)
    def px(s,P): return np.round((np.asarray(P,float)-[s.x0,s.y0])*s.S*256-128).astype(np.int32)
    def poli(s,C,m=None):
        """rellena contornos con la regla «nonzero» (las letras con trazos encimados quedan bien)"""
        w=np.zeros((s.h,s.w),np.int8)
        for c in C:
            t=s.nueva();cv2.fillPoly(t,[s.px(c)],1,cv2.LINE_8,8)
            a=np.sum(c[:,0]*np.roll(c[:,1],-1)-np.roll(c[:,0],-1)*c[:,1])
            w+=t.astype(np.int8)*(1 if a>0 else -1)
        o=((w!=0)*255).astype(np.uint8)
        return o if m is None else cv2.max(m,o)
    def letra(s,F,n,x=0,y=0,ex=1,ey=None,sk=0,m=None,rot=0,cen=(0,0)):
        ey=ey or ex;C=[]
        for c in contornos(F,n):
            q=c.copy();q[:,0]=(q[:,0]+sk*(100-q[:,1]))*ex;q[:,1]=100-(100-q[:,1])*ey
            if rot:
                r=math.radians(rot);d=q-cen;q=np.c_[d[:,0]*math.cos(r)-d[:,1]*math.sin(r),d[:,0]*math.sin(r)+d[:,1]*math.cos(r)]+cen
            C.append(q+[x,y])
        return s.poli(C,m)
    # ---- operaciones de forma (r en unidades)
    def _dt(s,m): return cv2.distanceTransform(m,cv2.DIST_L2,5)
    def engorda(s,m,r): return ((s._dt(255-m)<=r*s.S)*255).astype(np.uint8) if r>0 else s.adelgaza(m,-r) if r<0 else m
    def adelgaza(s,m,r): return ((s._dt(m)>r*s.S)*255).astype(np.uint8) if r>0 else m
    def engorda_dir(s,m,a,b,ang):
        """engorda como una pluma ancha: elipse de semiejes a,b girada ang grados"""
        S=s.S;R=int(math.ceil(max(a,b)*S))+2;k=np.zeros((2*R+1,2*R+1),np.uint8)
        cv2.ellipse(k,(R,R),(max(1,round(a*S)),max(1,round(b*S))),ang,0,360,1,-1);return cv2.dilate(m,k)
    def redondea(s,m,fuera=0,dentro=0):
        """redondea esquinas salientes (fuera) y entrantes (dentro), como al cortar con cuchilla"""
        if dentro: m=s.adelgaza(s.engorda(m,dentro),dentro)
        if fuera: m=s.engorda(s.adelgaza(m,fuera),fuera)
        return m
    def tinta(s,m,sg): return ((cv2.GaussianBlur(m,(0,0),sg*s.S)>127)*255).astype(np.uint8)
    # ---- trazos de pincel
    def pincel(s,pts,m=None,plano=.45,ang=35):
        """pts = [(x,y,grosor)], pincel ovalado: plano = relación entre lado corto y largo, ang = inclinación"""
        o=s.nueva() if m is None else m;t=np.linspace(0,2*np.pi,40,endpoint=False);a=math.radians(ang)
        ant=None
        for x,y,g in pts:
            r=g/2;ex=np.cos(t)*r;ey=np.sin(t)*r*plano
            e=np.c_[x+ex*math.cos(a)-ey*math.sin(a),y+ex*math.sin(a)+ey*math.cos(a)]
            q=e if ant is None else np.vstack([ant,e]);h=cv2.convexHull(s.px(q));cv2.fillConvexPoly(o,h,255,cv2.LINE_8,8);ant=e
        return o
    # ---- sacar el trazo en curvas
    def trazo(s,m,tol=.06,sg=.22,esq=38,mini=2.):
        """contorno suave con curvas de Bézier. sg = suavizado en unidades; tol = error máximo en unidades"""
        f=cv2.GaussianBlur(cv2.copyMakeBorder(m,4,4,4,4,cv2.BORDER_CONSTANT,value=0),(0,0),max(.8,sg*s.S)).astype(np.float32)
        d=[]
        for c in measure.find_contours(f,127.5):
            P=np.c_[(c[:,1]-4+.5)/s.S+s.x0,(c[:,0]-4+.5)/s.S+s.y0]
            a=abs(np.sum(P[:-1,0]*P[1:,1]-P[1:,0]*P[:-1,1])/2)
            if a<mini: continue
            d.append(ajusta(P[:-1],tol,esq,s.S))
        return ''.join(d)
# ---------- ajuste de curvas (Schneider)
def _bez(b,t): t=np.asarray(t)[:,None];return (1-t)**3*b[0]+3*t*(1-t)**2*b[1]+3*t*t*(1-t)*b[2]+t**3*b[3]
def _uno(P,t1,t2,u):
    A1=(3*u*(1-u)**2)[:,None]*t1;A2=(3*u*u*(1-u))[:,None]*t2
    c00=(A1*A1).sum();c01=(A1*A2).sum();c11=(A2*A2).sum()
    q=P-((1-u)**3+3*u*(1-u)**2)[:,None]*P[0]-(u**3+3*u*u*(1-u))[:,None]*P[-1]
    x0=(A1*q).sum();x1=(A2*q).sum();D=c00*c11-c01*c01;L=np.linalg.norm(P[-1]-P[0])
    if abs(D)<1e-9: a=b=L/3
    else: a=(x0*c11-x1*c01)/D;b=(c00*x1-c01*x0)/D
    if a<L*1e-3 or b<L*1e-3 or a>L*3 or b>L*3: a=b=L/3
    return np.array([P[0],P[0]+t1*a,P[-1]+t2*b,P[-1]])
def _fit(P,t1,t2,tol,prof=0):
    if len(P)==2:
        L=np.linalg.norm(P[1]-P[0])/3;return [np.array([P[0],P[0]+t1*L,P[1]+t2*L,P[1]])]
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];u=s/s[-1]
    for k in range(6):
        b=_uno(P,t1,t2,u);Q=_bez(b,u);e=((Q-P)**2).sum(1);i=int(e.argmax())
        if e[i]<tol*tol: return [b]
        if e[i]>(tol*6)**2: break
        d1=3*(b[1:]-b[:-1]);d2=2*(d1[1:]-d1[:-1]);t=u[:,None]
        q1=(1-t)**2*d1[0]+2*t*(1-t)*d1[1]+t*t*d1[2];q2=(1-t)*d2[0]+t*d2[1]
        n=((Q-P)*q1).sum(1);dd=(q1*q1).sum(1)+((Q-P)*q2).sum(1);u=np.clip(np.where(abs(dd)>1e-9,u-n/np.where(abs(dd)>1e-9,dd,1),u),0,1)
        u=np.maximum.accumulate(u)
    i=min(max(i,1),len(P)-2);w=min(6,i,len(P)-1-i);v=P[i-w]-P[i+w];n=np.linalg.norm(v);v=v/n if n>0 else t1
    return _fit(P[:i+1],t1,v,tol,prof+1)+_fit(P[i:],-v,t2,tol,prof+1)
def ajusta(P,tol,esq,S):
    """P cerrado (sin repetir el último). Busca esquinas y ajusta curvas entre ellas"""
    n=len(P);L=np.linalg.norm(np.roll(P,-1,0)-P,axis=1);med=L.mean()
    k=max(3,int(round(.9/med)))
    v1=P-np.roll(P,k,0);v2=np.roll(P,-k,0)-P
    an=np.degrees(np.abs(np.arctan2(v1[:,0]*v2[:,1]-v1[:,1]*v2[:,0],(v1*v2).sum(1))))
    esqs=[i for i in range(n) if an[i]>esq and an[i]>=max(an[(i+np.arange(-k,k+1))%n])]
    lim=[]
    for i in esqs:
        if not lim or (i-lim[-1])>k: lim.append(i)
    f=lambda v:('%.2f'%v).rstrip('0').rstrip('.')
    if not lim:
        # sin esquinas: corta en los extremos para que los nudos queden en su sitio
        lim=[int(P[:,1].argmin()),int(P[:,0].argmax()),int(P[:,1].argmax()),int(P[:,0].argmin())];lim=sorted(set(lim))
    esqset=set(esqs)
    if len(lim)==1: lim=sorted({lim[0],(lim[0]+n//3)%n,(lim[0]+2*n//3)%n})
    d='';m=len(lim)
    for j in range(m):
        a=lim[j];b=lim[(j+1)%m];b2=b if b>a else b+n
        Q=P[np.arange(a,b2+1)%n]
        if len(Q)<2: continue
        w=min(max(2,int(.5/med)),len(Q)-1)
        t1=(Q[w]-Q[0]) if a in esqset else P[(a+w)%n]-P[(a-w)%n]
        t2=(Q[-1-w]-Q[-1]) if b in esqset else P[(b-w)%n]-P[(b+w)%n]
        t1=t1/(np.linalg.norm(t1) or 1);t2=t2/(np.linalg.norm(t2) or 1)
        if not d: d='M%s %s'%(f(Q[0][0]),f(Q[0][1]))
        # tramo recto
        c=Q[-1]-Q[0];lc=np.linalg.norm(c);dist=abs((Q[:,0]-Q[0,0])*c[1]-(Q[:,1]-Q[0,1])*c[0])/(lc or 1)
        if lc>1e-6 and dist.max()<tol*1.2: d+='L%s %s'%(f(Q[-1][0]),f(Q[-1][1]));continue
        for B in _fit(Q,t1,t2,tol): d+='C'+' '.join('%s %s'%(f(x),f(y)) for x,y in B[1:])
    return d+'Z'
# ---------- armado
def curva(pts,n=24):
    """pts = lista de cúbicas encadenadas [(x,y,g)...] en grupos: p0,(c1,c2,p1),(c1,c2,p2)…; el grosor se interpola entre nudos"""
    o=[];p0=pts[0]
    for c1,c2,p1 in pts[1:]:
        for i in range(0 if not o else 1,n+1):
            u=i/n;x=(1-u)**3*p0[0]+3*u*(1-u)**2*c1[0]+3*u*u*(1-u)*c2[0]+u**3*p1[0];y=(1-u)**3*p0[1]+3*u*(1-u)**2*c1[1]+3*u*u*(1-u)*c2[1]+u**3*p1[1]
            v=u*u*(3-2*u);o.append((x,y,p0[2]*(1-v)+p1[2]*v))
        p0=p1
    return o
def P(d,c,ex=''): return f'<path fill="{c}" d="{d}" fill-rule="evenodd" {ex}/>'
def svg(g,x0,y0,x1,y1,fondo=None,ex=''): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.1f} {y0:.1f} {x1-x0:.1f} {y1-y0:.1f}" {ex}>'+(f'<rect x="{x0}" y="{y0}" width="{x1-x0}" height="{y1-y0}" fill="{fondo}"/>' if fondo else '')+g+'</svg>'
def hueco(m): 
    ys,xs=np.where(m>0);return xs.min(),ys.min(),xs.max(),ys.max()
def trayecto(*p,n=24):
    """p = p0, c1, c2, p1, c1, c2, p2 … (los nudos llevan grosor)"""
    return curva([p[0]]+[(p[i],p[i+1],p[i+2]) for i in range(1,len(p),3)],n)
