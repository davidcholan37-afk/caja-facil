# letras del titular, dibujadas con las mismas reglas que el logo en bloque de Don Lucho
import sys; sys.path[:0]=['/home/claude/work/logo/n','/home/claude/work/logo/m']
import numpy as np,cv2
S=12
def cor(cx,cy,rx,ry,a0,a1,k=.62,n=26):
    """esquina «cuadrada»: Bézier de (a0) a (a1) en cuartos"""
    d={0:(1,0),90:(0,1),180:(-1,0),270:(0,-1)};p0=np.array(d[a0%360])*[rx,ry];p3=np.array(d[a1%360])*[rx,ry];p1=p0+p3*k;p2=p3+p0*k;t=np.linspace(0,1,n)[:,None];return (1-t)**3*p0+3*t*(1-t)**2*p1+3*t*t*(1-t)*p2+t**3*p3+[cx,cy]
def rr(x0,y0,x1,y1,tl,tr,br,bl,k=.62):
    q=lambda r:r if isinstance(r,tuple) else (r,r);tl,tr,br,bl=map(q,(tl,tr,br,bl));return np.vstack([cor(x0+tl[0],y0+tl[1],*tl,180,270,k),cor(x1-tr[0],y0+tr[1],*tr,270,360,k),cor(x1-br[0],y1-br[1],*br,0,90,k),cor(x0+bl[0],y1-bl[1],*bl,90,180,k)])
class Hoja_:
    def __init__(s,w,h=100,m=8): s.m=m;s.im=np.zeros((int((h+2*m)*S),int((w+2*m)*S)),np.uint8)
    def mas(s,P,v=255): cv2.fillPoly(s.im,[np.round((np.asarray(P,float)+s.m)*S*256).astype(np.int32)],int(v),cv2.LINE_AA,8);return s
    def menos(s,P): return s.mas(P,0)
def letra(ch,w,sv,sh,H=100,rx=.5,ry=.44,k=.64):
    h=Hoja_(w,H);wi,hi=w-2*sv,H-2*sh;o=(w*rx,H*ry*min(1,w/62)**.3);i=(wi*.5,min(hi*.42,wi*1.1))
    if ch in 'OCG':
        h.mas(rr(0,0,w,H,o,o,o if ch!='G' else (w*.42,H*.24),o,k)).menos(rr(sv,sh,w-sv,H-sh,i,i,i,i,k))
        if ch=='C': h.menos([(w-sv-.5,H*.395),(w+3,H*.395),(w+3,H*.605),(w-sv-.5,H*.605)])
        if ch=='G':
            h.menos([(w-sv-.5,H*.355),(w+3,H*.355),(w+3,H*.475),(w-sv-.5,H*.475)]);h.mas([(w*.5,H*.475),(w,H*.475),(w,H*.475+sh*.86),(w*.5,H*.475+sh*.86)]);h.mas([(w-sv,H*.475),(w,H*.475),(w,H*.765),(w-sv,H*.765)])
    if ch=='U': h.mas(rr(0,0,w,H,(.6,.6),(.6,.6),o,o,k)).menos(rr(sv,-9,w-sv,H-sh,(.1,.1),(.1,.1),i,i,k))
    if ch=='N': a=sv*.96;d=sv*1.22;h.mas([(0,0),(d,0),(w-a,H*.56),(w-a,0),(w,0),(w,H),(w-d,H),(a,H*.44),(a,H),(0,H)])
    if ch=='A':
        t=.165*w;h.mas([(0,H),(t,0),(w-t,0),(w,H)]);f=lambda y:sv*1.02+t*(1-y/H);c0,c1=H*.60,H*.60+sh*.86;y0=H*.20;h.menos([(f(y0),y0),(w-f(y0),y0),(w-f(c0),c0),(f(c0),c0)]);h.menos([(f(c1),c1),(w-f(c1),c1),(w-f(H+4),H+9),(f(H+4),H+9)])
    if ch=='T': h.mas([(0,0),(w,0),(w,sh*1.04),(w/2+sv/2,sh*1.04),(w/2+sv/2,H),(w/2-sv/2,H),(w/2-sv/2,sh*1.04),(0,sh*1.04)])
    if ch=='S':
        a,b=sv/2,sh/2;ry_=H*.235;B=lambda p,n=60:(lambda t:(1-t)**3*np.array(p[0],float)+3*t*(1-t)**2*np.array(p[1],float)+3*t*t*(1-t)*np.array(p[2],float)+t**3*np.array(p[3],float))(np.linspace(0,1,n)[:,None]);q=.66
        x0,x1=a,w-a;m=w/2;yt=b+ry_;yb=H-b-ry_;C=[B([(x1,H*.345),(x1,H*.34),(x1,yt+1),(x1,yt)],10),B([(x1,yt),(x1,yt-ry_*q),(m+(x1-m)*(1-q)+0,b),(m,b)]),B([(m,b),(m-(m-x0)*(1-(1-q)),b),(x0,yt-ry_*q),(x0,yt)]),B([(x0,yt),(x0,H*.475),(x1,H*.525),(x1,yb)],90),B([(x1,yb),(x1,yb+ry_*q),(m+(x1-m)*q,H-b),(m,H-b)]),B([(m,H-b),(m-(m-x0)*q,H-b),(x0,yb+ry_*q),(x0,yb)]),B([(x0,yb),(x0,yb-1),(x0,H*.66),(x0,H*.655)],10)]
        C[1]=B([(x1,yt),(x1,yt-ry_*q),(m+(x1-m)*q,b),(m,b)]);P=np.vstack(C);t=np.linspace(0,2*np.pi,48,endpoint=False);e=np.c_[np.cos(t)*a,np.sin(t)*b];ant=None
        for p in P:
            E=(p+e+h.m)*S*256
            hh=cv2.convexHull(np.round(E if ant is None else np.vstack([ant,E])).astype(np.int32));cv2.fillConvexPoly(h.im,hh,255,cv2.LINE_AA,8);ant=E
        # las dos puntas van cortadas rectas: se quita solo la media elipse que deja el pincel (sin morder la diagonal)
        th=np.linspace(0,np.pi,40);u=np.c_[x1+(a+.7)*np.cos(th),H*.345+(b+.7)*np.sin(th)];u=np.vstack([[(w+.7,H*.335)],u,[(w-sv-.7,H*.335)]]);h.menos(u);h.menos(np.c_[w-u[:,0],H-u[:,1]])
    if ch=='E': g=sh*.98;h.mas([(0,0),(w,0),(w,g),(sv,g),(sv,H*.5-g*.46),(w*.92,H*.5-g*.46),(w*.92,H*.5+g*.46),(sv,H*.5+g*.46),(sv,H-g),(w,H-g),(w,H),(0,H)])
    if ch=='R':
        W=w*.98;hb=H*.575;ob=(w*.46,hb*.46);wi=W-2*sv;hi=hb-sh*1.95;ib=(wi*.7,hi*.48);h.mas(rr(0,0,W,hb,(.5,.5),ob,ob,(.5,.5),k)).mas([(0,0),(sv,0),(sv,H),(0,H)]);h.mas([(w*.40,hb-sh*.9),(W-sv*.42,hb-sh*.9),(w*1.02,H),(w*1.02-sv*1.06,H)]);h.menos(rr(sv,sh,W-sv,hb-sh*.95,(.5,.5),ib,ib,(.5,.5),k));h.menos([(sv,hb),(w*.40+.5,hb),(w*1.02-sv*1.06,H+9),(sv,H+9)])
    if ch in '!¡':
        P=[(0,0),(w,0),(w*.86,H*.66),(w*.14,H*.66)];D=[(w*.04,H-w*.92),(w*.96,H-w*.92),(w*.96,H),(w*.04,H)]
        f=(lambda p:[(x,H-y) for x,y in p]) if ch=='¡' else (lambda p:p);h.mas(f(P)).mas(f(D))
    return h
def renglon(t,w,sv,sh,g,esp=26,wa=None):
    """texto → máscara; medidas en unidades de letra (alto 100)"""
    X=0;L=[];an={'!':sv*1.18,'¡':sv*1.18,'T':w*.92,'S':w*.98,'A':w*1.06,'N':w*1.02}
    ant=''
    for ch in t:
        if ch==' ': X+=esp;ant='';continue
        W=an.get(ch,w);X+=(-g*1.25 if (ant,ch) in (('T','A'),) else 0);L.append((ch,X,W));X+=W+g;ant=ch
    tot=X-g;m=8;im=np.zeros((int((100+2*m)*S),int((tot+2*m)*S)+4),np.uint8)
    for ch,x,W in L: a=letra(ch,W,sv,sh).im;x0=int(round(x*S));im[:a.shape[0],x0:x0+a.shape[1]]=np.maximum(im[:a.shape[0],x0:x0+a.shape[1]],a[:,:im.shape[1]-x0])
    # cantos apenas redondeados, como cortados con fresa
    d=1.0;b=(im>127).astype(np.uint8)*255;dt=lambda q:cv2.distanceTransform(q,cv2.DIST_L2,5);e=((dt(b)>d*S)*255).astype(np.uint8);b=((dt(255-e)<=d*S)*255).astype(np.uint8);e=((dt(255-b)>.7*S)*255).astype(np.uint8);b=((dt(e)>.7*S)*255).astype(np.uint8) if 0 else b
    return cv2.GaussianBlur(b,(0,0),1.2),tot
if __name__=='__main__':
    a,ta=renglon('¡GANA',82,26,20.5,5.2);b,tb=renglon('UNA CANASTA!',61,21.5,18.2,4.6);c,tc=renglon('GRAN SORTEO',66,20.5,17.5,8.5,esp=32);print(ta,tb)
    W=1500;f=lambda im,t:cv2.resize(im,(W,int(im.shape[0]*W/im.shape[1])),interpolation=cv2.INTER_AREA);A=f(a,ta);B=f(b,tb);im=np.zeros((A.shape[0]+B.shape[0],W,3),np.uint8);im[:]=(43,20,211)
    m=(A/255.)[...,None];im[:A.shape[0]]=im[:A.shape[0]]*(1-m)+255*m;m=(B/255.)[...,None];im[A.shape[0]:]=im[A.shape[0]:]*(1-m)+np.array([30,205,255])*m;c=cv2.resize(c,(W,int(c.shape[0]*W/c.shape[1])),interpolation=cv2.INTER_AREA);m=(c/255.)[...,None];cv2.imwrite('rot.png',np.vstack([(np.array([43,20,211])*(1-m)+255*m).astype(np.uint8),im]))
