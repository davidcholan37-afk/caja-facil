from frutas import *
def anillo(th,r,y,a,b,m=10):
    f=np.linspace(0,2*pi,m,endpoint=False);rr=r[:,None]+a*np.cos(f);yy=y[:,None]+b*np.sin(f);return np.stack([rr*np.sin(th)[:,None],yy,rr*np.cos(th)[:,None]],-1)
def tono(P,base,g,fr=.9):
    k=g.uniform(.80,1.16);h=g.uniform(-.03,.03);c=np.asarray(base)*k*np.array([1+h,1,1-h*2]);v=.78+.44*fbm(P*np.array([fr,fr*3.2,fr]),1.,3,int(g.integers(99)));return c*v[...,None]
def canasta(R0=8.7,R1=12.5,Hh=10.4,N=36,alto=17.5,s=1):
    g=np.random.default_rng(s);q=Pieza();Rf=lambda y:R0+(R1-R0)*np.clip(y/Hh,0,1)**.78;dy=.70;n=int(Hh/dy);ba=(.52,.275,.095);th=np.linspace(pi,3*pi,N*16,endpoint=False)
    for i in range(n):
        y0=(i+.5)*dy+.15
        for sub in (-.175,.175):
            y=np.full_like(th,y0+sub)+.05*np.sin(th*5+i)+.03*np.sin(th*17+i*2);r=Rf(y)+.40*np.cos(N/2*th+pi*i)+.02*np.sin(th*9+i);P=anillo(th,r,y,.235,.225);q.pon(P,tono(P,ba,g),'mimbre',cu=True,cv=True)
    for j in range(N):
        a=(j+.5)*2*pi/N*1.;y=np.linspace(-.1,Hh+.3,40);r=Rf(y);C=np.stack([r*np.sin(a),y,r*np.cos(a)],-1);P=tubo(C,.30,9);q.pon(P,tono(P,(.42,.215,.07),g),'mimbre',cv=True)
    def soga(R,y0,d,rr,k,ns=3,base=ba):
        for u in range(ns): f=k*th+2*pi*u/ns;P=anillo(th,R+d*np.cos(f),y0+d*1.05*np.sin(f),rr,rr,14);q.pon(P,tono(P,base,g,.6),'mimbre',cu=True,cv=True)
    soga(R1+.10,Hh+.35,.56,.60,26);soga(R0+.10,.05,.42,.46,24)
    # asa: arco de tres varas trenzadas
    t=np.linspace(-.07,pi+.07,420);C=np.stack([-(R1-.95)*np.cos(t)*(1-.02*np.sin(t)**2),Hh-.2+alto*np.sin(t),np.zeros_like(t)],-1);tg=nrm(np.gradient(C,axis=0));nn=np.stack([-tg[:,1],tg[:,0],0*t],-1);bb=np.array([0,0,1.])
    for u in range(4): f=t*19+2*pi*u/4;D=C+.50*(np.cos(f)[:,None]*nn+np.sin(f)[:,None]*bb);P=tubo(D,.50,12);q.pon(P,tono(P,ba,g,.5),'mimbre',cv=True)
    # forro oscuro para que no se vea vacío entre las varas
    y=np.linspace(.3,Hh-.6,20);A=np.linspace(0,2*pi,90,endpoint=False);r=Rf(y)-.75;q.pon(np.stack([r[:,None]*np.sin(A),np.repeat(y[:,None],90,1),r[:,None]*np.cos(A)],-1),(.10,.052,.018),'mate',cv=True)
    a=np.linspace(0,2*pi,60,endpoint=False);rr=np.linspace(0,1,8);A,RR=np.meshgrid(a,rr,indexing='ij');q.pon(np.stack([RR*(R1-.7)*np.sin(A),np.full_like(A,Hh-3.2),RR*(R1-.7)*np.cos(A)],-1),(.09,.06,.03),'mate',cu=True);return q
def bolsa(w=16.,d=9.5,h=21.,s=2,marca=None,nu=1000,nv=520):
    """bolsa de papel: caras planas con dobleces, fuelle a los lados y borde dentado"""
    v=np.linspace(0,1,nv);per=2*(w+d);u=np.linspace(0,1,nu,endpoint=False);V,U=np.meshgrid(v,u,indexing='ij');S=U*per;g=2.3*np.clip(V*1.02-.10,0,1)**1.1;X=np.zeros_like(S);Z=X.copy();W=w*(1+.03*V**2)
    a=S<w;X=np.where(a,-W/2+S/w*W,X);Z=np.where(a,d/2,Z);t=(S-w)/d;a=(S>=w)&(S<w+d);X=np.where(a,W/2-g*(1-np.abs(2*t-1)),X);Z=np.where(a,d/2-t*d,Z);t=(S-w-d)/w;a=(S>=w+d)&(S<2*w+d);X=np.where(a,W/2-t*W,X);Z=np.where(a,-d/2,Z);t=(S-2*w-d)/d;a=S>=2*w+d;X=np.where(a,-W/2+g*(1-np.abs(2*t-1)),X);Z=np.where(a,-d/2+t*d,Z)
    dien=.24*(np.abs(((S*1.9)%1)*2-1)*2-1);Y=V*(h+dien*sm(.9,1,V))
    P=np.stack([X,Y,Z],-1)
    for _ in range(5): P=(np.roll(P,1,1)+2*P+np.roll(P,-1,1))/4   # canto del papel, no filo de cuchillo
    du=np.roll(P,-1,1)-np.roll(P,1,1);dv=np.gradient(P,axis=0);N=nrm(np.cross(du,dv));n1=fbm(P,.13,3,s);r1=1-np.abs(2*fbm(P*np.array([1,.8,1]),.17,3,s+4)-1);r2=1-np.abs(2*fbm(P,.42,3,s+8)-1);r3=1-np.abs(2*ruido(P@rot('z',31).T*np.array([.35,1.5,.6]),.17,s+31)-1);D=.80*(n1-.5)*sm(0,.2,V)+.085*sm(.90,1.,r1)*(.35+.65*V)+.10*sm(.955,1.,r3)-.10*np.exp(-((V-.36)/.004)**2)-.07*np.exp(-((V-.045)/.006)**2);D+=.55*(fbm(P,.09,2,s+20)-.5)*V**2
    P=P+N*D[...,None];c=np.array([.46,.262,.118])*(.90+.20*fbm(P*np.array([3.,.7,3.]),1.1,4,s))[...,None]*(1+.12*sm(.92,1.,r1)+.10*sm(.96,1.,r3))[...,None]*(1+.10*(ruido(P,11.,s)-.5))[...,None]
    if marca is not None:   # impreso en la cara de adelante: (imagen 0-1, centro x, centro y, ancho)
        im,cx,cy,an=marca;hh,ww=im.shape[:2];al=an*hh/ww;px=((-w/2+S)-cx+an/2)/an;py=1-(Y-cy+al/2)/al;f=(S<w)&(px>=0)&(px<1)&(py>=0)&(py<1)&True;ix=np.clip(px*ww-.5,0,ww-1.001);iy=np.clip(py*hh-.5,0,hh-1.001);i0=ix.astype(int);j0=iy.astype(int);fx=ix-i0;fy=iy-j0;m=im[j0,i0]*(1-fx)*(1-fy)+im[j0,i0+1]*fx*(1-fy)+im[j0+1,i0]*(1-fx)*fy+im[j0+1,i0+1]*fx*fy;m=np.where(f,m,0)*(.90+.10*ruido(P,5,3));c=c*(1-m[...,None])+np.array([.56,.012,.025])*m[...,None]
    q=Pieza().pon(P[:,::-1],c[:,::-1].reshape(-1,3),'papel',cv=True);a=np.linspace(0,1,2);A,B_=np.meshgrid(a,a,indexing='ij');q.pon(np.stack([(A-.5)*w,np.full_like(A,.05),(B_-.5)*d],-1),(.4,.26,.14),'papel');q.pon(np.stack([(A-.5)*(w-3),np.full_like(A,h-4.5),(B_-.5)*(d-1)],-1),(.10,.07,.04),'mate');return q
