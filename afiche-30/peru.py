# canasta con productos peruanos: formas nuevas, manta andina, lazo rojo y blanco y qué va en cada sitio
from packs import *
from luzc import *
from canastaza import botella_aceite,caja_paneton
RC=15.2;HC=8.6
def bolsapie(w,h,d,n,s=0,rug=.40,nu=170,nv=260):
    """bolsa que se para sola: fondo ancho, se afina hacia arriba y termina en un sello plano (café)"""
    m=mt(n,rug);U,V=np.meshgrid(np.linspace(0,1,nu),np.linspace(0,1,nv),indexing='ij');q=Pieza();X=2*U-1;ba=np.clip(1-(V/.93)**2.1,0,1)**.75;p=2.2+3.6*(1-sm(0,.8,V));fo=np.clip(1-np.abs(X)**p,0,1)**.55
    for l in (1,-1):
        P0=np.stack([U*w,V*h,np.full_like(U,l*4.+s)],-1);n1=fbm(P0,.36,3,s+(4 if l<0 else 0))-.5;ar=.055*np.sin(U*34+3*ruido(P0,.5,s+2))*np.exp(-np.abs(V-.86)/.05)+.05*(1-np.abs(2*fbm(P0*np.array([1,.55,1]),.5,3,s+9)-1)-.5)*sm(.1,.4,V)
        z=l*(d/2*ba*fo*(1+.16*n1)+.05+ar*np.clip(fo*2,0,1)*(V<.93));z=np.where(V>.93,l*.05+.018*np.sin(V*h*34),z);z=z+l*.05*np.exp(-((V-.895)/.006)**2);x=X*w/2*(1-.045*ba*(1-np.abs(X)*.2)-.03*sm(.5,.93,V)*(1-sm(.93,.95,V))*0);y=V*h-.010*h*np.abs(X)**2*(V>.93)
        P=np.stack([x,y,z],-1);uv=np.stack([U if l>0 else 1-U,1-V],-1);c=np.ones(P.shape)
        if l>0: q.pon(P,c.reshape(-1,3),m,uv=uv)
        else: q.pon(P[::-1],c[::-1].reshape(-1,3),m,uv=uv[::-1])
    return q
def botella_chicha():
    q=giro_(suave([(0,0),(1.8,0),(2.12,.30),(2.18,1.0),(2.06,2.2),(2.18,3.2),(2.18,10.3),(2.06,11.2),(1.66,12.5),(1.10,13.6),(.86,14.2),(.84,15.0),(0,15.0)],320),150,(.27,.008,.115),'vidrio');q.suma(giro_([(2.225,5.7),(2.225,10.2)],180,m=mt('chicha',.30),uvh=(5.7,10.2),gr=pi*1.145));q.suma(giro_(suave([(0,16.0),(.96,16.0),(1.06,15.85),(1.08,14.7),(.94,14.6)],50),90,(.93,.60,.02),'tapa'))
    for k in range(40):
        a=2*pi*k/40;q.pon(tubo(np.array([[1.075*math.sin(a),14.75,1.075*math.cos(a)],[1.055*math.sin(a),15.75,1.055*math.cos(a)]]),.045,6),(.93,.60,.02),'tapa',cv=True)
    return q
def frasco_aji():
    q=giro_(suave([(0,0),(2.1,0),(2.3,.3),(2.32,4.6),(2.1,5.2),(1.86,5.5),(1.86,6.2),(0,6.2)],140),120,(.95,.36,.012),'pastaaji');q.suma(giro_([(2.345,.9),(2.345,4.2)],170,m=mt('ajia',.30),uvh=(.9,4.2)));q.suma(giro_(suave([(0,6.95),(1.95,6.95),(2.08,6.8),(2.08,5.75),(1.9,5.72)],60),120,(.045,.23,.075),'tapa'));return q
mat('pastaaji',.10,.05,bump=.03,bfre=2.2);mat('lana',.85,.02,bump=.05,bfre=5.)
def chocolate(): return caja3(4.9,8.8,.95,{'z':('choco',(0,1,0,1)),'*':(.12,.03,.012)},r=.12)
def cinta3(C,W,an,grosor,m,ond,nv=61,blanco=.34):
    """cinta de tres franjas: rojo, blanco y rojo"""
    n=len(C);v=np.linspace(-1,1,nv);T=nrm(np.gradient(C,axis=0));W=nrm(W-T*(W*T).sum(1,keepdims=True));N=np.cross(T,W);P=C[:,None]+W[:,None]*(an[:,None]/2*v)[...,None];P=P+N[:,None]*ond(np.linspace(0,1,n)[:,None],v[None])[...,None]
    co=np.where((np.abs(v)<blanco)[:,None],np.array([[.88,.87,.85]]),np.array([[.62,.0075,.022]]));co=np.repeat(co[None],n,0).reshape(-1,3);q=Pieza();q.pon(P+N[:,None]*grosor/2,co,m);q.pon((P-N[:,None]*grosor/2)[::-1],co,m);return q
def mono_pe(R=4.6,an=3.0,s=1):
    """lazo de raso rojo, blanco y rojo"""
    q=Pieza()
    def oreja(R,an,ang,inc,z0,fa,sq=.62):
        t=np.linspace(0,1,170);X=R*np.sin(pi*t)**1.25;Y=R*sq*np.sin(2*pi*t)*-.62*np.sin(pi*t)**.25;Z=.16*R*np.sin(pi*t);C=np.stack([X,Y,Z],-1);W=np.stack([.10*np.ones_like(t),.06*np.cos(2*pi*t),np.ones_like(t)],-1);w=an*(.34+.66*sm(0,.30,np.minimum(t,1-t)*2.*.62))
        f=lambda u,v:(.20*np.sin(v*7+fa)+.10*np.sin(v*13+fa*2))*np.exp(-np.minimum(u,1-u)/.13)*an*.42+.05*np.sin(v*3+u*9+fa)*an*.4
        return cinta3(C,W,w,.05,'raso',f).mueve(rot('z',ang)@rot('x',inc),(0,0,z0))
    for sg in (1,-1):
        for o in (oreja(R,an,14,-34,.1,.4+s),oreja(R*.74,an*.92,-24,-46,.55,1.7+s)):
            if sg<0:
                for m_ in o.m: m_[0]=m_[0]*np.array([-1,1,1]);m_[2]=m_[2]*np.array([-1,1,1]);m_[1]=m_[1][:,::-1]
            q.suma(o)
    for sg,l,g in ((1,R*.92,16),(-1,R*.84,-20)):
        t=np.linspace(0,1,120);C=np.stack([sg*(.25+.34*l*t+.10*l*np.sin(t*4.4)*t),-l*t,.35+.55*np.sin(t*5.2+g)*t],-1);W=np.stack([np.ones_like(t),.12*sg*np.ones_like(t),.55*np.sin(t*3.6+g*.1)],-1);w=an*(.42+.42*sm(0,.35,t));q.suma(cinta3(C,W,w,.05,'raso',lambda u,v:(.16*np.sin(v*6+g))*np.exp(-u/.14)*an*.4+.05*np.sin(u*10+v*2)))
    a=np.linspace(0,2*pi,64,endpoint=False);v=np.linspace(-1,1,22);A,Vv=np.meshgrid(a,v,indexing='ij');r=.62*an*.42*(1-.16*np.abs(Vv)**2.2)*(1+.05*np.sin(6*Vv+2*np.cos(A)));P=np.stack([r*1.10*np.sin(A),Vv*an*.40+.04*np.sin(3*A),.52+r*.92*np.cos(A)],-1);q.pon(P,(.62,.0075,.022),'raso',cu=True);return q
def manta(R1=RC,Hh=HC,ab=81,cae=2.5,s=2):
    """manta andina que forra la canasta: sale de adentro, pasa por encima del borde y cuelga con pliegues y flecos"""
    g=np.random.default_rng(s);nt=1500;th=np.radians(np.linspace(-ab,ab,nt));pun=np.clip(1-np.abs(th)/math.radians(ab),0,1);ca=sm(0,.16,pun)
    pf=suave([(R1-3.4,Hh-2.4),(R1-1.5,Hh-.1),(R1-.62,Hh+1.05),(R1+.12,Hh+1.40),(R1+.86,Hh+1.10),(R1+1.20,Hh+.20),(R1+1.26,Hh-.35*cae),(R1+1.22,Hh-.7*cae),(R1+1.16,Hh-cae)],150);L=np.r_[0,np.cumsum(np.hypot(*np.diff(pf,axis=0).T))];Lt=L[-1];nv=len(pf);v=L/Lt;i0=np.argmax(pf[:,1]);vb=v[i0]
    Th,V=np.meshgrid(th,v,indexing='ij');r=np.broadcast_to(pf[:,0],Th.shape).copy();y=np.broadcast_to(pf[:,1],Th.shape).copy();f=np.clip((V-vb)/(1-vb),0,1)   # f: 0 en lo alto del borde, 1 en la orilla de abajo
    on=.55*np.sin(Th*15+.9*np.sin(Th*4+1)+.4)+.30*np.sin(Th*27+1.3*np.sin(Th*3)+2.)+.16*np.sin(Th*47+.6)
    r=r+on*(.10+.92*f**1.1)*(f>0)*.9*(.45+.55*ca[:,None])+.10*np.sin(Th*33)*np.exp(-f*3)*(V>vb*.6)*.35;y=y+np.where(f>0,f*(1-ca[:,None])*cae,0)-f*(.40*np.sin(Th*3.1+.7)+.22*np.sin(Th*7.3))*.8+.035*np.sin(Th*40)*(1-f)
    r=r-.9*(1-ca[:,None])*f
    # no atraviesa la soga del borde ni la trama
    so=R1+.10+np.sqrt(np.clip(.99**2-(y-(Hh+.30))**2,0,None))+.05;r=np.where((V>vb*.93)&(y>Hh-.70),np.maximum(r,so),r);tr=10.6+(R1-10.6)*np.clip(y/Hh,0,1)**.80+.72;r=np.where((f>0)&(y<=Hh-.70),np.maximum(r,tr),r)
    P=np.stack([r*np.sin(Th),y,r*np.cos(Th)],-1);W,H=5184,681;px=.732*H/(Lt-L[i0]);uu=(Th*R1*px+W/2)/W;vv=np.clip((V*Lt-L[i0]+.35)*px/H,0,1);q=Pieza();m=mt('manta',.85);mat('e_manta',.85,.02,bump=.03,bfre=6.,tex=tx('manta'));q.pon(P,np.ones((nt*nv,3)),m,uv=np.stack([uu,vv],-1))
    # flecos: manojitos de lana de colores que cuelgan de la orilla
    col=[(.60,.010,.022),(.62,.012,.16),(.90,.52,.02),(.84,.20,.01),(.015,.36,.34),(.82,.78,.68),(.02,.24,.08)];bo=P[:,-1];arc=np.r_[0,np.cumsum(np.linalg.norm(np.diff(bo,axis=0),axis=1))];n=int(arc[-1]/.30)
    for i in range(n):
        a=(i+.5)*.30;p=np.array([np.interp(a,arc,bo[:,k]) for k in range(3)]);k=np.interp(a,arc,ca)
        if k<.5: continue
        c=np.array(col[(i//2)%7]);ou=np.array([p[0],0,p[2]]);ou/=np.linalg.norm(ou)+1e-9;tg=np.array([ou[2],0,-ou[0]])
        for j in range(5):
            l=g.uniform(.95,1.22);t=np.linspace(0,1,9);d=g.normal(0,.10,2);C=p+tg*((j-2)*.045)+np.outer(t,tg*(d[0]+(j-2)*.05)+ou*(d[1]*.6)+np.array([0,-l,0]))+np.outer(np.sin(t*3+g.uniform(0,6))*.03*t,tg)+np.array([0,.06,0]);q.pon(tubo(C,np.linspace(.050,.036,9)[:,None],6),c*g.uniform(.75,1.2),'lana',cv=True)
        q.suma(Pieza().pon(tubo(np.array([p+[0,-.16,0],p+[0,-.30,0]]),.135,9),c*.8,'lana',cv=True))
    return q
def asa(R1=RC,Hh=HC,alto=17.7,incl=-24,s=5):
    """asa de soga trenzada, echada un poco hacia atrás para que no tape los productos"""
    g=np.random.default_rng(s);q=Pieza();ba=np.array((.50,.262,.088));t=np.linspace(-.06,pi+.06,620);C=np.stack([-(R1-.75)*np.cos(t)*(1-.02*np.sin(t)**2),alto*np.sin(t),np.zeros_like(t)],-1);tg=nrm(np.gradient(C,axis=0));nn=np.stack([-tg[:,1],tg[:,0],0*t],-1);bb=np.array([0,0,1.])
    for u in range(4): f=t*27+2*pi*u/4;D=C+.38*(np.cos(f)[:,None]*nn+np.sin(f)[:,None]*bb);P=tubo(D,.375,10);c=ba*1.05*g.uniform(.80,1.18)*np.array([1,g.uniform(.95,1.04),g.uniform(.86,1.1)]);v=.70+.55*fbm(P*np.array([.6,3.,.6]),1.1,3,int(g.integers(99)));q.pon(P,c*v[...,None],'mimbref',cv=True)
    return q.mueve(rot('x',incl),(0,Hh-.2,0))
def tarjeta_luz(col0,col1,an=1.55,y1=13.6):
    pf=np.array([(1.5,.8),(1.58,9.2),(1.45,10.6),(1.0,12.2),(.5,y1)]);yy=np.linspace(.8,y1,24);ww=np.interp(yy,pf[:,1],pf[:,0]);k=np.linspace(-1,1,13);X=k[:,None]*ww[None];t=Pieza();v=np.clip(np.abs(k),0,1)[:,None,None]**1.6;co=np.array(col0)*(1-v)+np.array(col1)*v;co=np.repeat(co,24,1)*(.80+.20*np.linspace(0,1,24))[None,:,None];t.pon(np.stack([X,np.repeat(yy[None],13,0),0*X-2.45],-1),co,'tarjeta');return t
mat('tarjeta',.9,0,emi=.30)
def canasta_llena(moño=True):
    q=[];A=lambda o,x,y,z,ry=0,rz=0,rx=0,k=1.: q.append(o.mueve(rot('z',rz)@rot('x',rx)@rot('y',ry),(x,y,z),k))
    q.append(canasta_fina(10.6,RC,HC,s=3,asa=False).mueve(rot('y',-5)));q.append(asa().mueve(rot('y',-3)));q.append(viruta(300,RC-3.8,HC-2.4,2,alto=.8));q.append(manta())
    # atrás
    A(almohada(8.6,13.6,3.6,'arroz',1),-9.8,6.6,.3,9,8,-7);A(caja_paneton(),-1.9,8.6,-5.0,-10,0,-3,1.02);A(botella_chicha(),5.1,8.9,-4.4,-4,-1.5,-2,.97);A(tarjeta_luz((.95,.55,.80),(.60,.14,.40)),5.1,8.9,-4.4,-4,-1.5,-2,.97)
    A(bolsapie(6.7,11.6,3.4,'cafe',4),10.5,8.7,-1.5,-12,-11,-4)
    # adelante
    A(lata(2.2,6.3,'leche'),-10.6,7.6,5.6,10,6,-9);A(almohada(7.0,10.9,3.0,'quinua',2),-5.2,6.0,6.6,5,2.5,-12);A(frasco_aji(),.5,7.8,8.4,-4,-1,-10,1.02);A(almohada(6.4,10.1,2.9,'canario',5),5.5,5.9,5.8,-6,-4,-11);A(chocolate(),10.7,7.6,4.6,-20,-10,-9)
    if moño: A(mono_pe(4.4,2.8),.2,HC-1.9,RC+2.6,-2,0,-8,1.0)
    return q
if __name__=='__main__':
    import sys
    q=canasta_llena();X,Z=np.meshgrid(np.linspace(-60,60,4),np.linspace(-30,40,4),indexing='ij');p=Pieza();p.pon(np.stack([X,0*X,Z],-1)[:,::-1],(.78,.77,.75),'mesa');q.append(p);p=Pieza();X,Y=np.meshgrid(np.linspace(-80,80,4),np.linspace(-5,90,4),indexing='ij');p.pon(np.stack([X,Y,0*X-20],-1),(.62,.012,.022),'pared');q.append(p)
    cam=dict(ojo=(0,22,112),mira=(0,22,0),alto=36,dy=-.24);escena(q,cam,estudio(1.),AMB,TEX,'d/c.bin');W=H=int(sys.argv[2]) if len(sys.argv)>2 else 900;A_=traza('d/c.bin',W,H,int(sys.argv[1]),9,1,'d/c.raw');D=limpia(A_);im=np.clip(revela(D,.95),0,1);cv2.imwrite('c1.png',(im[...,::-1]*255+.5).astype(np.uint8))
