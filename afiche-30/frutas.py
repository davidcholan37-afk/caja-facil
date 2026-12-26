from taller import *
mat('piel',.24,.045);mat('cera',.13,.05);mat('naranja',.34,.045,bump=.05,bfre=6.5);mat('mate',.62,.04);mat('hoja',.42,.04,tras=.38,tipo=1);mat('tallo',.6,.03);mat('uva',.2,.05);mat('pepa',.16,.05);mat('pulpa',.38,.04);mat('pan',.55,.035,bump=.05,bfre=3.);mat('mimbre',.42,.045);mat('papel',.72,.03,bump=.012,bfre=7);mat('loza',.12,.05);mat('platano',.36,.04);mat('cascara',.45,.045,bump=.03,bfre=5)
def esfera(f,nu=180,nv=120):
    """f(th, ph) → radio y desplazamiento; ph 0 arriba"""
    th=np.linspace(0,2*pi,nu,endpoint=False);ph=np.linspace(0,pi,nv);TH,PH=np.meshgrid(th,ph,indexing='ij');return TH,PH
def dirs(TH,PH): return np.stack([np.sin(PH)*np.sin(TH),np.cos(PH),np.sin(PH)*np.cos(TH)],-1)
def hojita(l=3.,a=1.1,curva=.5,col=(.10,.28,.05),n=40,m=18,giro=0):
    v=np.linspace(0,1,n);u=np.linspace(-1,1,m);V,U=np.meshgrid(v,u,indexing='ij');w=a*np.sin(pi*V**.8)**.9*(1-.25*V);x=U*w;y=V*l;z=-curva*V**2*l*.5+.35*np.abs(U)*w*.6;nv=.03*np.cos(V*34-np.abs(U)*7)*(1-np.abs(U));P=np.stack([x,y,z+nv],-1)
    c=np.asarray(col)*(1+.35*(np.exp(-(U/.07)**2))[...,None]+.18*np.cos(V*34-np.abs(U)*7)[...,None]*.5);return Pieza().pon(P,c.reshape(-1,3),'hoja').mueve(rot('y',giro))
def manzana(r=3.7,s=0,roja=1.):
    TH,PH=esfera(0,220,150);d=dirs(TH,PH);k=1-.30*np.exp(-(PH/.36)**2)-.17*np.exp(-((pi-PH)/.30)**2)+.055*np.sin(PH)*np.cos(PH*1.)+.022*np.cos(5*TH+s)*sm(1.4,2.9,PH)+.012*np.cos(3*TH+2*s);P=d*k[...,None]*r*np.array([1,.93,1])
    est=fbm(np.stack([np.sin(TH)*9,PH*.9+s,np.cos(TH)*9],-1),1.,4,s);am=np.clip(sm(.58,.92,est)*.42+.95*np.exp(-(PH/.40)**2)+.22*sm(2.3,3.0,PH),0,1);c=mez((.50,.009,.014),(.74,.36,.05),am*.85*(2-roja))
    pec=ruido(d*r,3.2,s+5);c=c*(1+.35*sm(.80,.9,pec))[...,None]*(1-.25*sm(.35,.1,est))[...,None]
    q=Pieza().pon(P,c,'cera',cu=True);t=np.linspace(0,1,18);C=np.stack([.18*t**2*r*.5,r*(.60+.62*t),.05*t],-1);q.pon(tubo(C,.115+.09*t**6+.05*(1-t)**3,10),(.16,.09,.04),'tallo',cv=True);return q
def naranja(r=3.6,s=0,hoja=False):
    TH,PH=esfera(0,240,160);d=dirs(TH,PH);k=1-.045*np.exp(-(PH/.22)**2)+.012*(fbm(d,2.2,2,s)-.5);P=d*(k*r)[...,None]*np.array([1,.965,1]);poro=ruido(d*r,5.2,s)*.6+ruido(d*r,9.7,s+3)*.4;P=P-d*(.05*sm(.62,.86,poro))[...,None]
    c=mez((.88,.215,.006),(.93,.29,.012),fbm(d,1.7,3,s));c=c*(1-.18*sm(.62,.86,poro))[...,None];q=Pieza().pon(P,c,'naranja',cu=True)
    a=np.linspace(0,2*pi,30,endpoint=False);rr=np.linspace(0,1,6);A,RR=np.meshgrid(a,rr,indexing='ij');w=.44*RR*(1+.28*np.cos(5*A));q.pon(np.stack([w*np.sin(A),r*.925+.10*(1-RR**2),w*np.cos(A)],-1),(.20,.30,.07),'mate',cu=True)
    if hoja: q.suma(hojita(3.6,1.05,.7,giro=40).mueve(rot('x',58),(0,r*.94,.1)))
    return q
def tomate(r=3.5,s=0):
    TH,PH=esfera(0,240,140);d=dirs(TH,PH);lob=np.cos(6*TH+s)+.4*np.cos(3*TH+1.3*s);k=1-.20*np.exp(-(PH/.34)**2)+.026*lob*np.exp(-((PH-.75)/.6)**2)+.012*lob;P=d*(k*r)[...,None]*np.array([1.04,.84,1.04]);c=mez((.62,.018,.008),(.80,.12,.02),np.exp(-(PH/.55)**2)*.8+.15*fbm(d,2,2,s));q=Pieza().pon(P,c,'cera',cu=True)
    for i in range(6):
        g=i*60+s*20+8*math.sin(i*3.1);l=2.5+.5*math.sin(i*2.3+s);v=np.linspace(0,1,22);u=np.linspace(-1,1,7);V,U=np.meshgrid(v,u,indexing='ij');w=.36*(1-V)**.75+.01;z=V*l;y=r*.70+.16+.30*np.sin(V*2.6)*(1 if i%2 else .55)-.55*sm(.35,1.,V)*(.4 if i%2 else 1.)+.08*np.abs(U)*(1-V);q.pon(np.stack([U*w,y,z],-1)@rot('y',g).T,(.11,.27,.045),'hoja')
    t=np.linspace(0,1,14);q.pon(tubo(np.stack([.25*t**2,r*.70+1.25*t,.1*t],-1),.17+.05*t**4,9),(.13,.28,.05),'tallo',cv=True);return q
def platano(L=1.,s=0,arco=98,Rm=9.6,verde=.0):
    t=np.linspace(0,1,150);a=np.radians(-arco*.42+arco*t);C=np.stack([Rm*np.sin(a),-Rm*np.cos(a)+Rm,np.zeros_like(a)],-1);r=1.62*(sm(-.02,.17,t)**.7)*(1-sm(.80,1.0,t)*.80)*(1-.10*(t-.5)**2);r=np.maximum(r,.36*(t<.2)+.30*(t>.9));r=np.where(t<.10,.40+.05*np.cos(t*60),r);r=np.convolve(np.r_[[r[0]]*4,r,[r[-1]]*4],np.ones(9)/9,'valid')
    P=tubo(C,r,56,forma=lambda q:1+.050*np.cos(5*q+.4)+.012*np.cos(10*q));P[-1]=C[-1];P[0]=C[0];TT=np.repeat(t[:,None],56,1);c=mez((.88,.50,.018),(.93,.60,.05),fbm(P,.5,3,s));c=mez(c,(.42,.50,.06),(1-sm(.03,.20,TT))*.75+verde*.4);c=mez(c,(.30,.36,.07),sm(.90,.965,TT)*.6);c=mez(c,(.055,.035,.02),np.clip(sm(.968,.985,TT)+(1-sm(.0,.018,TT))*.8,0,1))
    m=ruido(P*np.array([1,1,1]),2.6,s+9);c=c*(1-.55*sm(.86,.93,m)*sm(.12,.3,TT))[...,None];return Pieza().pon(P,c,'platano',cv=True)
def penca(n=5,s=0,paso=13):
    q=Pieza()
    for i in range(n): k=(i-(n-1)/2);q.suma(platano(s=s+i*3).mueve(rot('y',90*0)).mueve(rot('x',k*paso),(0,abs(k)*.10,0)).mueve(None,(0,0,k*.42)))
    # corona: se juntan los cabos
    return q
def mano(n=4,s=0,abre=13.,sep=.95,ns=1.):
    """mano de plátanos: todos salen de la misma corona y se abren como abanico hacia el que mira"""
    q=Pieza();a0=math.radians(-98*.42);c0=np.array([9.6*math.sin(a0),9.6-9.6*math.cos(a0),0.])
    for i in range(n): k=i-(n-1)/2;b=platano(s=s+i*3,arco=98-3*abs(k));a=b.m[0][0][:56].mean(0);b.mueve(None,-a).mueve(rot('z',k*abre)@rot('x',k*5),(0,0,-i*sep*ns));q.suma(b)
    t=np.linspace(0,1,24);C=np.stack([-1.15*t+.5,.95*t-.3,np.full_like(t,-(n-1)*sep*ns/2)],-1);q.pon(tubo(C,np.stack([.62-.16*t,.7+.36*(n-1)*(1-.5*t)],-1),20,forma=lambda a:1+.05*np.cos(9*a)),(.40,.38,.075),'tallo',cv=True)
    return q
def palta_media(r=3.0,s=0):
    """media palta mirando a +z: pulpa, borde de cáscara y pepa"""
    a=np.linspace(0,2*pi,200,endpoint=False);x=np.sin(a);y=np.cos(a);per=np.stack([r*x*(1-.20*y-.05*np.cos(2*a)),r*1.36*y+.35*r*np.maximum(y,0)**2],-1)
    rr=np.linspace(0,1,60);A,RR=np.meshgrid(a,rr,indexing='ij');XY=per[:,None]*RR[...,None];z=.10*(1-RR**6)*0-.30*np.exp(-((1-RR)/.03)**2);P=np.stack([XY[...,0],XY[...,1],z],-1);c=mez((.80,.74,.30),(.62,.70,.17),sm(.35,.80,RR));c=mez(c,(.30,.46,.06),sm(.86,.95,RR));c=mez(c,(.05,.075,.02),sm(.968,.985,RR));c=c*(1+.10*(fbm(P,1.3,3,s)-.5))[...,None];q=Pieza().pon(P,c,'pulpa',cu=True)
    ph=np.linspace(pi/2,pi,40);A,PH=np.meshgrid(a,ph,indexing='ij');b=per[:,None]*np.sin(PH)[...,None];P=np.stack([b[...,0],b[...,1],np.cos(PH)*r*.92-.29],-1);q.pon(P[:,::-1],(.045,.07,.018),'cascara',cu=True)
    TH,PH=esfera(0,120,70);d=dirs(TH,PH);k=1+.02*(fbm(d,2,3,s)-.5);P=d*(k*r*.47)[...,None]+np.array([0,-r*.40,.12]);c=mez((.23,.085,.03),(.40,.18,.07),fbm(d*np.array([1,.3,1]),4,4,s));q.pon(P,c,'pepa',cu=True);return q
def pina(rx=4.1,ry=6.0,s=0,hojas=46):
    nu,nv=420,420;th=np.linspace(0,2*pi,nu,endpoint=False);v=np.linspace(-1,1,nv);TH,Vv=np.meshgrid(th,v,indexing='ij');prof=(1-np.abs(Vv)**2.7)**.5;prof=prof*(1-.05*Vv);y=Vv*ry
    a=TH*8/(2*pi)+Vv*4.6;b=TH*8/(2*pi)-Vv*4.6;fa=np.abs((a%1)-.5)*2;fb_=np.abs((b%1)-.5)*2;e=np.maximum(fa,fb_);oj=1-e;k=.52*(1-e**3.2)*np.clip(prof*1.5,0,1);esp=np.exp(-((1-oj)/.20)**2);rr=rx*prof+k+.20*esp*prof;P=np.stack([rr*np.sin(TH),y,rr*np.cos(TH)],-1)
    c=mez((.20,.13,.03),(.74,.40,.055),sm(.02,.42,oj));c=mez(c,(.55,.42,.10),sm(.55,.82,oj)*.75);c=mez(c,(.30,.15,.05),esp*.85);c=mez(c,(.28,.34,.07),sm(-.15,.95,Vv)*.45);c=c*(.85+.35*fbm(P,1.1,3,s))[...,None];q=Pieza().pon(P,c,'mate',cu=True)
    g=np.random.default_rng(s+11)
    for i in range(hojas):
        u=i/hojas;ang=i*137.508;l=(4.2+5.4*u)*(1+.10*g.normal());inc=78*(1-u)**1.15+5+4*g.normal();v=np.linspace(0,1,40);w_=np.linspace(-1,1,9);V,U=np.meshgrid(v,w_,indexing='ij');w=(.74-.12*u)*(1-V)**.62*(1-.35*np.exp(-V*9))+.012;curv=(1-u)*1.05+.18;az=V*l*np.cos(curv*V*.6);dz=V*l*np.sin(curv*V*.9)*.62;x=U*w;zz=dz-.42*(1-U**2)*w
        P=np.stack([x,az,zz],-1)@rot('x',inc).T;P=P@rot('y',ang).T+np.array([0,ry*.93+1.15*u,0]);c=mez((.10,.21,.075),(.22,.36,.12),V*.6+.25*np.abs(U)**2);c=c*(.85+.3*g.random())*(1+.12*np.cos(U*18))[...,None]*(.55+.45*sm(0,.25,V))[...,None];q.pon(P,c,'hoja')
    return q
def uvas(pts,r=1.02,s=0,col=((.105,.012,.05),(.20,.03,.09))):
    q=Pieza();g=np.random.default_rng(s)
    for p in pts:
        TH,PH=esfera(0,64,44);d=dirs(TH,PH);R=r*(1+.10*g.normal());c=mez(col[0],col[1],np.full(TH.shape,g.random()));bl=fbm(d+g.random(3)*9,1.6,3);c=mez(c,(.34,.26,.42),sm(.45,.8,bl)*.30);q.pon((d*R*np.array([1,1.10,1]))@rot('z',g.uniform(-25,25)).T+p,c,'uva',cu=True)
    return q
def lechuga(l=9.5,a=4.4,s=0,rizo=1.,n=150,m=110,col=((.62,.72,.30),(.16,.42,.05))):
    """una hoja crespa: nervio al centro y borde rizado"""
    v=np.linspace(0,1,n);u=np.linspace(-1,1,m);V,U=np.meshgrid(v,u,indexing='ij');w=a*(np.sin(pi*np.clip(V*.86+.07,0,1))**.75)*(.55+.6*V);bo=np.clip(np.maximum(np.abs(U),(V-.55)/.45),0,1);f=V*17+s
    on=rizo*bo**2.4*(.62*np.sin(f*1.25+np.sign(U)*1.1+2*U)+.42*np.sin(f*2.7+3*np.sign(U)+s)+.25*np.sin(U*15+V*9+s))+.16*np.sin(U*11+V*20+s)*(1-np.exp(-(U/.12)**2))*.8;x=U*w+.25*rizo*bo**3*np.cos(f*2.1+s);y=V*l+.35*rizo*bo**3*np.sin(U*17+s)*sm(.6,1,V);z=on+.55*w*U**2*.55-.10*l*V**2
    ner=np.exp(-(U/(.10*(1-V*.7)+.015))**2);r2=np.exp(-((((np.abs(U)*2.4-V*7.5)%1)-.5)/.12)**2)*(1-bo)**.6*.5;c=mez(col[1],col[0],np.clip(ner*.95+r2*.55+(1-sm(.02,.38,V))*.6,0,1));c=c*(1+.35*bo**2)[...,None]*(.88+.25*fbm(np.stack([x,y,z],-1),.9,3,s))[...,None];return Pieza().pon(np.stack([x,y,z],-1),c,'hoja')
def baguette(l=15.,r=2.0,s=0):
    TH,PH=esfera(0,150,360);y=-np.cos(PH);prof=np.sin(PH)**.42;k=np.zeros_like(TH);cor=0
    for i in range(6):
        c0=-.72+.29*i;t=(y-c0-.20*np.sin(TH)*1.0)/.105;fr=np.clip(np.cos(TH),0,1)**.55;b=np.exp(-t**2)*fr;k=np.maximum(k,b);cor=np.maximum(cor,np.exp(-((t-1.25)/.5)**2)*fr)
    rr=r*prof*(1+.03*(fbm(np.stack([np.sin(TH),y*4,np.cos(TH)],-1),1.4,3,s)-.5))-.30*k+.24*cor;P=np.stack([rr*np.sin(TH),y*l,rr*np.cos(TH)],-1);c=mez((.60,.27,.055),(.78,.45,.13),fbm(P,.55,4,s));c=mez(c,(.34,.12,.02),sm(.45,.9,cor)*.8);c=mez(c,(.90,.66,.33),k**1.4*.85);c=c*(.9+.25*ruido(P,4.2,s))[...,None];return Pieza().pon(P[:,::-1],c.reshape(TH.shape+(3,))[:,::-1],'pan',cu=True)
def zanahoria(l=9.,r=1.35,s=0):
    t=np.linspace(0,1,200);TH=np.linspace(0,2*pi,60,endpoint=False);T_,A=np.meshgrid(t,TH,indexing='ij');an=.05*np.sin(T_*70+np.sin(A*2+s))*sm(.02,.1,T_)*(1-T_)+.03*fbm(np.stack([np.sin(A),T_*9,np.cos(A)],-1),2,2,s);rr=r*(np.sin(np.clip(T_*9,0,pi/2))**.5)*(1-T_**1.6*.93)+an*.6;P=np.stack([rr*np.sin(A),-T_*l,rr*np.cos(A)],-1);c=mez((.92,.24,.012),(.97,.36,.03),fbm(P,.8,3,s));c=mez(c,(.60,.13,.01),sm(.5,1,np.sin(T_*70+np.sin(A*2+s)))*.35);q=Pieza().pon(P[::-1],c.reshape(200,60,3)[::-1],'piel',cv=True)
    g=np.random.default_rng(s+3)
    for i in range(7):
        a=g.uniform(0,2*pi);b=g.uniform(.05,.42);tt=np.linspace(0,1,20);L=g.uniform(4.5,7.5);C=np.stack([b*L*tt*np.cos(a)*(1+.4*tt),tt*L*(1-.12*tt),b*L*tt*np.sin(a)*(1+.4*tt)],-1);q.pon(tubo(C,.14*(1-.6*tt),7),(.20,.38,.07),'tallo',cv=True)
        for k in range(26):
            u=.25+.75*k/26;p=np.array([np.interp(u,tt,C[:,j]) for j in range(3)]);h=hojita(g.uniform(.6,1.25)*(1.25-u*.5),.20,.3,(.10,.32,.045),8,5,0);h.mueve(rot('x',g.uniform(25,75))).mueve(rot('y',g.uniform(0,360)),p);q.suma(h)
    return q
def botella(s=0):
    y=np.array([0,.15,.5,9.6,10.6,12.2,13.6,14.4,14.6,15.4]);r=np.array([2.6,2.85,2.95,2.95,2.75,1.75,1.32,1.28,1.45,1.45]);t=np.linspace(0,1,200);d=np.r_[0,np.cumsum(np.hypot(np.diff(y),np.diff(r)))];d/=d[-1];Y=np.interp(t,d,y);Rr=np.interp(t,d,r);k=np.ones(9)/9;Rr=np.convolve(np.r_[[Rr[0]]*4,Rr,[Rr[-1]]*4],k,'valid')
    A=np.linspace(0,2*pi,90,endpoint=False);q=Pieza().pon(np.stack([Rr[:,None]*np.sin(A),np.repeat(Y[:,None],90,1),Rr[:,None]*np.cos(A)],-1),(.86,.87,.86),'loza',cv=True);yy=np.array([14.5,14.5,16.1,16.35,16.35]);r2=np.array([0,1.62,1.62,1.45,0]);A2=np.linspace(0,2*pi,120,endpoint=False);q.pon(np.stack([r2[:,None]*np.sin(A2)*(1+.02*np.cos(30*A2)),np.repeat(yy[:,None],120,1),r2[:,None]*np.cos(A2)*(1+.02*np.cos(30*A2))],-1),(.62,.02,.03),'piel',cv=True);return q
