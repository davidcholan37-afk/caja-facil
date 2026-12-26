# taller de modelos 3D: superficies hechas con fórmulas (frutas, canasta, bolsa) → mallas para el trazador
import numpy as np, subprocess, struct, math, os
pi=np.pi; R0=np.random.default_rng(3); _L=R0.random((48,48,48)).astype(np.float32)
def ruido(P,f=1.,s=0):
    q=np.asarray(P,np.float64)*f+s*7.31+100;i=np.floor(q).astype(int);u=q-i;u=u*u*(3-2*u);o=0
    for a in (0,1):
        for b in (0,1):
            for c in (0,1):
                w=(u[...,0] if a else 1-u[...,0])*(u[...,1] if b else 1-u[...,1])*(u[...,2] if c else 1-u[...,2]);o=o+w*_L[(i[...,0]+a)%48,(i[...,1]+b)%48,(i[...,2]+c)%48]
    return o
def fbm(P,f=1.,n=4,s=0): return sum(.5**k*ruido(P,f*2.03**k,s+k) for k in range(n))/sum(.5**k for k in range(n))
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mez=lambda a,b,t:np.asarray(a)*(1-t[...,None])+np.asarray(b)*t[...,None]
def nrm(v): return v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-12)
def rejilla(P,cu=False,cv=False):
    """P (nu,nv,3) → (vértices, triángulos, normales)"""
    nu,nv,_=P.shape;I=np.arange(nu*nv).reshape(nu,nv);a=I if cu else I[:-1];b=np.roll(I,-1,0) if cu else I[1:]
    def q(x): return (x,np.roll(x,-1,1)) if cv else (x[:,:-1],x[:,1:])
    a0,a1=q(a);b0,b1=q(b);T=np.concatenate([np.stack([a0,b0,b1],-1).reshape(-1,3),np.stack([a0,b1,a1],-1).reshape(-1,3)])
    du=(np.roll(P,-1,0)-np.roll(P,1,0)) if cu else np.gradient(P,axis=0);dv=(np.roll(P,-1,1)-np.roll(P,1,1)) if cv else np.gradient(P,axis=1);N=np.cross(du,dv)
    V=P.reshape(-1,3);n=N.reshape(-1,3);m=np.linalg.norm(n,axis=1)<1e-9
    if m.any():   # polos: promedio de los triángulos
        fn=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);ac=np.zeros_like(V)
        for k in range(3): np.add.at(ac,T[:,k],fn)
        n=np.where(m[:,None],ac,n)
        # todos los puntos del polo comparten normal
        for fila in ((0,slice(None)),(-1,slice(None)),(slice(None),0),(slice(None),-1)):
            J=I[fila].ravel()
            if np.ptp(V[J],axis=0).max()<1e-6: n[J]=ac[J].sum(0)
    return V,T,nrm(n)
def marcos(C):
    t=nrm(np.gradient(C,axis=0));n=np.zeros_like(C);a=np.array([0,0,1.]) if abs(t[0][2])<.8 else np.array([1.,0,0]);n[0]=nrm(np.cross(np.cross(t[0],a),t[0]))
    for i in range(1,len(C)): v=n[i-1]-t[i]*np.dot(n[i-1],t[i]);n[i]=nrm(v)
    return t,n,np.cross(t,n)
def tubo(C,r,m=14,cierra=False,forma=None):
    """tubo a lo largo de C; r = radio por punto (n,) o (n,2) para óvalo; forma(ang) = perfil"""
    C=np.asarray(C,float);t,n,b=marcos(C);r=np.broadcast_to(np.asarray(r,float).reshape(len(C) if np.ndim(r) else 1,-1),(len(C),2 if np.ndim(r)==2 else 1));a=np.linspace(0,2*pi,m,endpoint=False);f=forma(a) if forma else np.ones(m)
    ra=r[:,:1];rb=r[:,1:2] if r.shape[1]>1 else ra
    return C[:,None]+n[:,None]*(ra*np.cos(a)*f)[...,None]+b[:,None]*(rb*np.sin(a)*f)[...,None]
def rot(e,g):
    c,s=math.cos(math.radians(g)),math.sin(math.radians(g));return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[e])
class Pieza:
    """conjunto de mallas con su color y material"""
    def __init__(s): s.m=[]
    def pon(s,P,col,mat,cu=False,cv=False,uv=None):
        V,T,N=rejilla(P,cu,cv);c=np.broadcast_to(np.asarray(col,float).reshape(-1,3) if np.ndim(col)>1 else np.asarray(col,float),(len(V),3)).copy();s.m.append([V,T,N,c,mat,np.zeros((len(V),2)) if uv is None else uv.reshape(-1,2)]);return s
    def tri(s,V,T,N,col,mat,uv=None): s.m.append([np.asarray(V,float),np.asarray(T),np.asarray(N,float),np.broadcast_to(np.asarray(col,float),(len(V),3)).copy(),mat,np.zeros((len(V),2)) if uv is None else uv]);return s
    def mueve(s,M=None,t=(0,0,0),k=1.):
        for q in s.m:
            if M is not None: q[0]=q[0]@M.T;q[2]=q[2]@M.T
            q[0]=q[0]*k+np.asarray(t)
        return s
    def suma(s,o): s.m+=o.m;return s
    def copia(s): o=Pieza();o.m=[[q[0].copy(),q[1],q[2].copy(),q[3].copy(),q[4],q[5]] for q in s.m];return o
MAT={} # nombre: (rug,f0,tras,emi,bump,bfre,tex,tipo)
def mat(n,rug=.5,f0=.04,tras=0,emi=0,bump=0,bfre=1,tex=-1,tipo=0): MAT[n]=(rug,f0,tras,emi,bump,bfre,tex,tipo);return n
def escena(piezas,cam,luces=(),env=None,tex=(),ruta='d/e.bin'):
    """cam = dict(ojo,mira,alto,rot,dx,dy)"""
    m=[q for p in piezas for q in p.m];nom=sorted({q[4] for q in m});k=0;Vs,Ns,Cs,Us,Ts,Is=[],[],[],[],[],[]
    for V,T,N,c,mt,uv in m: Vs.append(V);Ns.append(N);Cs.append(np.clip(c,0,50));Us.append(uv);Ts.append(T+k);Is.append(np.full(len(T),nom.index(mt)));k+=len(V)
    V=np.concatenate(Vs);T=np.concatenate(Ts);E=np.zeros(32,np.float32)
    for i,v in (env or {}).items(): E[i:i+len(np.atleast_1d(v))]=v
    C=np.zeros(16,np.float32);C[:3]=cam['ojo'];C[3:6]=cam['mira'];C[6]=cam['alto'];C[7]=math.radians(cam.get('rot',0));C[8]=cam.get('dx',0);C[9]=cam.get('dy',0)
    with open(ruta,'wb') as f:
        f.write(struct.pack('6i',len(V),len(T),len(nom),len(luces),len(tex),0));f.write(V.astype('f4').tobytes());f.write(np.concatenate(Ns).astype('f4').tobytes());f.write(np.concatenate(Cs).astype('f4').tobytes());f.write(np.concatenate(Us).astype('f4').tobytes());f.write(T.astype('i4').tobytes());f.write(np.concatenate(Is).astype('i4').tobytes())
        for n in nom: f.write(struct.pack('8f',*MAT[n]))
        for c,u,w,e,ve in luces: f.write(struct.pack('13f',*c,*u,*w,*e,ve))
        f.write(C.tobytes());f.write(E.tobytes())
        for t in tex: h,w,_=t.shape;f.write(struct.pack('2i',w,h));f.write(t.astype('f4').tobytes())
    return nom
def traza(ruta,W,H,spp=64,reb=4,fondo=0,sal='d/s.raw'):
    r=subprocess.run([os.environ.get('TRAZA','./traza2'),ruta,sal,str(W),str(H),str(spp),str(reb),str(fondo)],capture_output=True,text=True)
    if r.returncode: raise SystemExit(r.stderr)
    return np.fromfile(sal,'f4').reshape(H,W,12)
def limpia(A,n=4,fuerza=1.):
    """quita el grano sin tocar bordes ni colores: filtra solo la luz, guiado por color, forma y distancia"""
    import cv2
    al=A[...,3:4];alb=np.maximum(A[...,7:10],.02);L=A[...,:3]/np.maximum(alb,.02);N=A[...,4:7];z=A[...,10];Z=np.where(z<1e5,z,0);L=np.log1p(np.clip(L,0,60));k=np.array([1,4,6,4,1],np.float32)/16
    g=A[...,7:10]
    for it in range(n):
        p=2**it;S=np.zeros_like(L);Wt=np.zeros(L.shape[:2],np.float32);sl=.55*fuerza*.62**it
        for dy in range(-2,3):
            for dx in range(-2,3):
                M=lambda a:np.roll(a,(dy*p,dx*p),(0,1));L2=M(L);w=k[dy+2]*k[dx+2]*np.exp(-((L2-L)**2).sum(-1)/(sl*sl))*np.exp(-((M(N)-N)**2).sum(-1)/.035)*np.exp(-((M(g)-g)**2).sum(-1)/.004)*np.exp(-np.abs(M(Z)-Z)/(.02*np.abs(Z)+1e-3)*.6)
                S+=L2*w[...,None];Wt+=w
        L=S/np.maximum(Wt,1e-6)[...,None]
    return np.expm1(L)*np.maximum(alb,.02)*1.
def revela(x,exp=1.,sat=1.06):
    """curva de foto de producto: comprime las luces sin apagar el color"""
    x=np.clip(x*exp,0,None);l=(x@np.array([.2126,.7152,.0722]))[...,None];x=np.clip(l+(x-l)*sat,0,None);a=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);t=np.clip(x*1.02,0,1);y=np.clip(a*.55+(1-np.exp(-x*1.45))*.45,0,1)
    return np.where(y<=.0031308,y*12.92,1.055*np.clip(y,1e-9,None)**(1/2.4)-.055)
