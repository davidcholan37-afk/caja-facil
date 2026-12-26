# productos de la canasta: bolsas, latas, botella, frasco, cajas, panetón, lazo y viruta. Etiquetas propias, sin marcas
from cosas import *
from granos import lineal
TEX=[];_ti={}
def tx(n):
    if n not in _ti: _ti[n]=len(TEX);TEX.append(lineal(n))
    return _ti[n]
def mt(n,rug=.26,f0=.045,bump=.0,bfre=3.): return mat('e_'+n,rug,f0,bump=bump,bfre=bfre,tex=tx(n))
B1=np.array([1.,1.,1.])
def almohada(w,h,d,n,s=0,sello=.05,nu=200,nv=280,rug=.22,arr=1.):
    """bolsa de plástico sellada arriba y abajo, panzona y con arrugas que nacen en los sellos"""
    u=np.linspace(0,1,nu);v=np.linspace(0,1,nv);U,V=np.meshgrid(u,v,indexing='ij');q=Pieza();m=mt(n,rug)
    vi=np.clip((V-sello)/(1-2*sello),0,1);su=1-np.abs(2*U-1)**3.2;sv=1-np.abs(2*vi-1)**(3.4);pr=np.clip(su,0,1)**.62*np.clip(sv,0,1)**.58
    es=np.exp(-vi/.10)+np.exp(-(1-vi)/.10);la=np.exp(-U/.07)+np.exp(-(1-U)/.07)
    for lado in (1,-1):
        P0=np.stack([U*w,V*h,np.full_like(U,lado*3.+s)],-1);n1=fbm(P0,.34,3,s+(5 if lado<0 else 0))-.5
        ar=np.sin(U*(46+7*math.sin(s))+4*ruido(P0,.5,s+2)+1.6*np.sin(U*9+s))*es*.085+np.sin(U*88+3*ruido(P0,.7,s+4))*es*.03+np.sin(V*36+3*ruido(P0,.6,s+7))*la*.05
        ri=1-np.abs(2*fbm(P0*np.array([1,.6,1]),.42,3,s+11)-1);ar=ar+.075*sm(.86,1,ri)*sv
        z=lado*(d/2*pr*(1+.20*n1)+(ar*arr+.18*n1)*np.clip(su*4,0,1)*np.clip(sv*6,0,1))+.015*lado
        x=(U-.5)*w*(1-.055*np.clip(sv,0,1)**.6*(1-.2*su))+.05*w*0;y=V*h-.012*h*np.sin(pi*U)*0+.10*(ruido(P0,.4,s+9)-.5)*(np.abs(V-.5)>.44)
        cr=(V<sello)|(V>1-sello);z=np.where(cr,.02*lado+.035*np.sin(V*h*30),z)
        P=np.stack([x,y,z],-1);uv=np.stack([U if lado>0 else 1-U,1-V],-1);c=np.ones(P.shape)*(1-.10*sm(.0,.05,.05-np.minimum(U,1-U)))[...,None]
        if lado>0: q.pon(P,c.reshape(-1,3),m,uv=uv)
        else: q.pon(P[::-1],c[::-1].reshape(-1,3),m,uv=uv[::-1])
    return q
def giro_(pr,n=120,col=(1,1,1),m='mate',uvh=None,gr=2*pi,a0=0.):
    """revolución de un perfil [(r,y)…]"""
    pr=np.asarray(pr,float);A=a0+np.linspace(-gr/2,gr/2,n,endpoint=(gr<6.28));AA,_=np.meshgrid(A,np.arange(len(pr)),indexing='ij');R_=pr[None,:,0];Y=np.broadcast_to(pr[None,:,1],AA.shape);P=np.stack([R_*np.sin(AA),Y,R_*np.cos(AA)],-1);uv=None
    if uvh: uv=np.stack([np.broadcast_to(((A-a0)/gr+.5)[:,None],AA.shape),1-(Y-uvh[0])/(uvh[1]-uvh[0])],-1)
    q=Pieza();q.pon(P,col,m,cu=gr>6.28 and uvh is None,uv=uv);return q
def suave(p,n=80):
    p=np.asarray(p,float);t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];t/=t[-1];u=np.linspace(0,1,n);x=np.stack([np.interp(u,t,p[:,0]),np.interp(u,t,p[:,1])],-1);k=np.array([1,2,3,2,1.])/9;y=np.stack([np.convolve(np.r_[[a[0]]*2,a,[a[-1]]*2],k,'valid') for a in x.T],-1);y[0]=x[0];y[-1]=x[-1];return y
mat('lata',.20,.9,tipo=2);mat('oro',.24,.9,tipo=2);mat('vidrio',.0,.04,bfre=2.6,tipo=4);mat('tapa',.22,.05);mat('raso',.30,.07);mat('cinta',.26,.06);mat('miga',.8,.02,bump=.10,bfre=2.6);mat('corteza',.42,.045,bump=.05,bfre=3.2);mat('papelm',.6,.03,bump=.03,bfre=4);mat('pasa',.42,.045);mat('viruta',.7,.03);mat('pared',.70,.004,bump=.004,bfre=3.);mat('pintura',.28,.05);mat('mesa',.34,.045);mat('regalo',.34,.05)
HOJ=(.78,.79,.81)
def lata(r,h,n,abre=False):
    q=giro_([(r,.28),(r,h-.28)],180,m=mt(n,.24),uvh=(.28,h-.28))
    q.suma(giro_(suave([(0,.16),(r*.86,.16),(r*.93,.02),(r*1.0,0),(r*1.035,.10),(r*1.03,.24),(r*.995,.32)],60),120,HOJ,'lata'));q.suma(giro_(suave([(r*.995,h-.32),(r*1.03,h-.24),(r*1.035,h-.08),(r*1.0,h),(r*.94,h-.04),(r*.92,h-.22),(r*.80,h-.22),(r*.78,h-.17),(r*.70,h-.17),(r*.68,h-.22),(0,h-.22)],110),120,HOJ,'lata'))
    if abre:
        a=np.linspace(0,2*pi,60);C=np.stack([.52*r*np.cos(a)*.62,np.full_like(a,h-.06),.52*r*np.sin(a)*.8+.18*r],-1);q.pon(tubo(C,.085,10),HOJ,'lata',cv=True);q.suma(giro_([(0,h-.02),(.2,h-.02),(.22,h-.12)],24,HOJ,'lata').mueve(None,(0,0,-.30*r)))
    return q
def caja3(w,h,d,ns,r=.18,n=44,taper=0.,rug=.3):
    """caja con cantos redondeados. ns = textura o color por cara (+z,+x,-x,+y)"""
    q=Pieza();H=np.array([w/2,h/2,d/2]);t=np.sin(np.linspace(-pi/2,pi/2,n))
    for eje,sg,ui,vi,k in ((2,1,0,1,'z'),(0,1,2,1,'x'),(0,-1,2,1,'X'),(1,1,0,2,'y'),(2,-1,0,1,'Z'),(1,-1,0,2,'Y')):
        a,b=np.meshgrid(t,t,indexing='ij');P=np.zeros((n,n,3));P[...,ui]=a*H[ui];P[...,vi]=b*H[vi];P[...,eje]=sg*H[eje];C=np.clip(P,-(H-r),H-r);D=P-C;D=D/np.maximum(np.linalg.norm(D,axis=-1,keepdims=True),1e-9);Q=C+D*r
        if taper: Q[...,[0,2]]*=(1-taper*(Q[...,1:2]/h+.5))
        U=(P[...,ui]/w if ui==0 else P[...,ui]/d)+.5;V=(P[...,vi]/(h if vi==1 else d))+.5
        if k in ('X','Z'): U=1-U
        if k=='x': U=1-U
        e=ns.get(k,ns.get('*'));fl=np.dot(np.cross(np.eye(3)[ui],np.eye(3)[vi]),np.eye(3)[eje])*sg<0
        if isinstance(e,tuple) and isinstance(e[0],str): nm,(u0,u1,v0,v1)=e;uv=np.stack([u0+(u1-u0)*U,v0+(v1-v0)*(1-V)],-1);m=mt(nm,rug);c=(1,1,1)
        else: uv=None;m='cinta';c=e
        if fl: q.pon(Q[::-1],c,m,uv=None if uv is None else uv[::-1])
        else: q.pon(Q,c,m,uv=uv)
    return q.mueve(None,(0,h/2,0))
def cinta(C,W,an,grosor=.05,col=(.93,.55,.05),m='raso',ond=None):
    """cinta plana: C (n,3) línea central, W (n,3) dirección del ancho, an (n,) ancho; ond(u,v) = pliegues"""
    n=len(C);v=np.linspace(-1,1,25);T=nrm(np.gradient(C,axis=0));W=nrm(W-T*(W*T).sum(1,keepdims=True));N=np.cross(T,W);P=C[:,None]+W[:,None]*(an[:,None]/2*v)[...,None]
    if ond is not None: P=P+N[:,None]*ond(np.linspace(0,1,n)[:,None],v[None])[...,None]
    q=Pieza();q.pon(P+N[:,None]*grosor/2,col,m);q.pon((P-N[:,None]*grosor/2)[::-1],col,m);return q
def mono(R=4.2,an=2.6,col=(.93,.50,.035),s=0,colas=True):
    """lazo de raso: dos orejas grandes, dos chicas, nudo y colas"""
    q=Pieza()
    def oreja(R,an,ang,inc,z0,fa,sq=.62):
        t=np.linspace(0,1,150);a=2*pi*t;rr=np.sin(pi*t)**.72;x=R*rr*(1-.0)*np.cos((t-.5)*pi*1.0)**.0;X=R*np.sin(pi*t)**1.25;Y=R*sq*np.sin(2*pi*t)*-.62*np.sin(pi*t)**.25;Z=.16*R*np.sin(pi*t)
        C=np.stack([X,Y,Z],-1);W=np.stack([.10*np.ones_like(t),.06*np.cos(2*pi*t),np.ones_like(t)],-1);w=an*(.34+.66*sm(0,.30,np.minimum(t,1-t)*2.*.62))
        f=lambda u,v:(.20*np.sin(v*7+fa)+.10*np.sin(v*13+fa*2))*np.exp(-np.minimum(u,1-u)/.13)*an*.42+.05*np.sin(v*3+u*9+fa)*an*.4
        o=cinta(C,W,w,col=col,ond=f);o.mueve(rot('z',ang)@rot('x',inc),(0,0,z0));return o
    for sg in (1,-1):
        A=oreja(R,an,14,-16,.1,.4+s);B=oreja(R*.74,an*.92,-24,-30,.55,1.7+s)
        for o in (A,B):
            if sg<0:
                for m_ in o.m: m_[0]=m_[0]*np.array([-1,1,1]);m_[2]=m_[2]*np.array([-1,1,1]);m_[1]=m_[1][:,::-1]
            q.suma(o)
    if colas:
        for sg,l,g in ((1,R*1.12,16),(-1,R*1.02,-20)):
            t=np.linspace(0,1,110);C=np.stack([sg*(.25+.34*l*t+.10*l*np.sin(t*4.4)*t),-l*t,.35+.55*np.sin(t*5.2+g)*t],-1);W=np.stack([np.ones_like(t),.12*sg*np.ones_like(t),.55*np.sin(t*3.6+g*.1)],-1);w=an*(.42+.42*sm(0,.35,t))
            o=cinta(C,W,w,col=col,ond=lambda u,v:(.16*np.sin(v*6+g))*np.exp(-u/.14)*an*.4+.05*np.sin(u*10+v*2))
            for m_ in o.m:   # corte en V
                V=m_[0];q_=V.reshape(-1,25,3) if len(V)==110*25 else None
                if q_ is not None:
                    v=np.abs(np.linspace(-1,1,25));k=np.linspace(0,1,110)[:,None];i=0
            q.suma(o)
    a=np.linspace(0,2*pi,64,endpoint=False);v=np.linspace(-1,1,22);A,Vv=np.meshgrid(a,v,indexing='ij');r=.62*an*.42*(1-.16*np.abs(Vv)**2.2)*(1+.05*np.sin(6*Vv+2*np.cos(A)));P=np.stack([r*1.10*np.sin(A),Vv*an*.40+.04*np.sin(3*A),.52+r*.92*np.cos(A)],-1);q.pon(P,col,'raso',cu=True);return q
def viruta(n,Rm,y0,s=0,col=((.80,.62,.34),(.90,.76,.50)),alto=1.2):
    """papel picado crespo que rellena la canasta"""
    g=np.random.default_rng(s);q=Pieza()
    for i in range(n):
        a=g.uniform(0,2*pi);r=Rm*math.sqrt(g.random());L=g.uniform(3.5,7);t=np.linspace(0,1,34);f=g.uniform(6,15);am=g.uniform(.25,.7);d=nrm(g.normal(size=3)*np.array([1,.35,1]));e=nrm(np.cross(d,g.normal(size=3)));b=np.cross(d,e);C=np.array([r*math.sin(a),y0+g.uniform(-.6,alto),r*math.cos(a)])+d*(L*(t-.5))[:,None]+e*(am*np.cos(f*t))[:,None]+b*(am*np.sin(f*t))[:,None]
        c=np.array(col[0])+(np.array(col[1])-np.array(col[0]))*g.random();W=e*np.cos(f*t)[:,None]+b*np.sin(f*t)[:,None]+d*.3;T=nrm(np.gradient(C,axis=0));W=nrm(np.cross(T,W));w=.30;P=C[:,None]+W[:,None]*(np.linspace(-1,1,3)*w/2)[:,None];q.pon(P,c,'viruta')
    return q
def panetonito(R=4.8,H=5.4,s=0,corte=0.):
    """panetón: molde de papel, cúpula dorada, pasas y frutas"""
    q=Pieza();n=300;a=np.linspace(0,2*pi,n,endpoint=False)
    y=np.linspace(0,1,40);A,Y=np.meshgrid(a,y,indexing='ij');pl=.055*np.abs(np.sin(A*42))*(.5+.5*Y);r=R*(1+.03*Y)+pl;P=np.stack([r*np.sin(A),Y*H,r*np.cos(A)],-1);c=mez((.20,.085,.028),(.30,.14,.05),fbm(P,.7,3,s));o=np.exp(-((Y-.86)/.035)**2)+np.exp(-((Y-.14)/.035)**2);ro=np.exp(-((Y-.5)/.16)**2)*sm(.55,.9,np.cos(A*14)*np.cos((Y-.5)*24));c=mez(c,(.80,.50,.12),np.clip(o+ro,0,1));q.pon(P,c,'papelm',cu=True)
    ph=np.linspace(0,pi/2,150);A,PH=np.meshgrid(a,ph,indexing='ij');d=np.stack([np.sin(PH)*np.sin(A),np.cos(PH),np.sin(PH)*np.cos(A)],-1);bul=1+.085*(fbm(d,1.6,4,s+3)-.5)*2+.05*np.sin(PH*2)**2;ab=.13*np.exp(-((np.abs(np.sin(2*A+.5+.5*np.sin(PH*3)))-.0)/.16)**2)*sm(.15,.5,PH)*(1-sm(1.0,1.45,PH));rr=R*1.05*np.sin(PH)**.86*bul;yy=H*.97+R*.80*np.cos(PH)**.92*bul-ab*R*.5;P=np.stack([rr*np.sin(A),yy,rr*np.cos(A)],-1)
    t=fbm(P,.62,4,s);c=mez((.30,.085,.012),(.60,.24,.045),t);c=mez(c,(.17,.045,.010),sm(.35,.0,PH)*.6);c=mez(c,(.86,.56,.20),np.clip(ab*7,0,1)*.9);c=mez(c,(.72,.38,.10),sm(1.15,1.5,PH)*.7);q.pon(P,c,'corteza',cu=True)
    g=np.random.default_rng(s+4)
    for i in range(46):
        A0=g.uniform(0,2*pi);p0=g.uniform(.25,1.32);d0=np.array([math.sin(p0)*math.sin(A0),math.cos(p0),math.sin(p0)*math.cos(A0)]);j=int(A0/(2*pi)*n)%n;k=int(p0/(pi/2)*149);c0=P[j,k];TH,PH2=esfera(0,20,14);dd=dirs(TH,PH2);dd=dd*(1+.22*(fbm(dd*1.4+i*3.1,1.5,3)-.5)*2)[...,None]*np.array([.36,.24,.27])*g.uniform(.65,1.15);col=[(.040,.016,.012),(.050,.020,.012),(.070,.026,.013),(.045,.017,.013),(.42,.035,.018),(.13,.26,.045),(.62,.29,.04)][g.integers(7)];ej=nrm(np.cross([0,1,0],d0)+1e-6);an=math.degrees(math.acos(d0[1]));K=np.array([[0,-ej[2],ej[1]],[ej[2],0,-ej[0]],[-ej[1],ej[0],0]]);M=np.eye(3)+math.sin(math.radians(an))*K+(1-math.cos(math.radians(an)))*K@K;q.pon(dd@rot('y',g.uniform(0,180)).T@M.T+c0-d0*.09,col,'pasa',cu=True)
    return q

mat('mimbref',.50,.04,bump=.055,bfre=7.)
def canasta_fina(R0=10.6,R1=15.2,Hh=8.6,N=54,alto=19.,s=3,dy=.56,asa=True):
    """canasta de mimbre de trama fina, con soga en el borde y asa delgada"""
    g=np.random.default_rng(s);q=Pieza();Rf=lambda y:R0+(R1-R0)*np.clip(y/Hh,0,1)**.80;n=int((Hh-.1)/dy);ba=np.array((.50,.262,.088));th=np.linspace(pi,3*pi,N*14,endpoint=False)
    def ton(P,k0,g,fr=1.):
        c=ba*k0*g.uniform(.80,1.18)*np.array([1,g.uniform(.95,1.04),g.uniform(.86,1.1)]);v=.70+.55*fbm(P*np.array([fr,fr*5,fr]),1.1,3,int(g.integers(99)));return c*v[...,None]
    for i in range(n):
        y0=(i+.5)*dy+.12
        for sub in (-.15,.15):
            y=np.full_like(th,y0+sub)+.05*np.sin(th*5+i)+.035*np.sin(th*17+i*2)+.02*np.sin(th*41+i);r=Rf(y)+.33*np.cos(N/2*th+pi*i)+.03*np.sin(th*9+i);P=anillo(th,r,y,.20*g.uniform(.9,1.1),.185*g.uniform(.9,1.08),9);q.pon(P,ton(P,1.,g),'mimbref',cu=True,cv=True)
    for j in range(N):
        a=(j+.5)*2*pi/N;y=np.linspace(-.1,Hh+.3,34);r=Rf(y);C=np.stack([r*np.sin(a),y,r*np.cos(a)],-1);P=tubo(C,.24,8);q.pon(P,ton(P,.78,g),'mimbref',cv=True)
    def soga(R,y0,d,rr,k,ns):
        for u in range(ns): f=k*th+2*pi*u/ns;P=anillo(th,R+d*np.cos(f),y0+d*1.05*np.sin(f),rr,rr,12);q.pon(P,ton(P,1.05,g,.7),'mimbref',cu=True,cv=True)
    soga(R1+.10,Hh+.30,.44,.46,40,4);soga(R0+.12,.08,.34,.37,34,3)
    if asa:
        t=np.linspace(-.06,pi+.06,620);C=np.stack([-(R1-.75)*np.cos(t)*(1-.02*np.sin(t)**2),Hh-.2+alto*np.sin(t),np.zeros_like(t)],-1);tg=nrm(np.gradient(C,axis=0));nn=np.stack([-tg[:,1],tg[:,0],0*t],-1);bb=np.array([0,0,1.])
        for u in range(4): f=t*27+2*pi*u/4;D=C+.38*(np.cos(f)[:,None]*nn+np.sin(f)[:,None]*bb);P=tubo(D,.375,10);q.pon(P,ton(P,1.05,g,.6),'mimbref',cv=True)
    y=np.linspace(.3,Hh-.5,20);A=np.linspace(0,2*pi,90,endpoint=False);r=Rf(y)-.62;q.pon(np.stack([r[:,None]*np.sin(A),np.repeat(y[:,None],90,1),r[:,None]*np.cos(A)],-1),(.10,.052,.018),'mate',cv=True);return q
