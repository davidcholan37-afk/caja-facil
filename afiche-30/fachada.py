# fachada de supermercado al anochecer: pared clara, cornisa, franja oscura, columnas con piedra y la bodega de verdad adentro
from luzc import *
from skimage import measure
import sys; sys.path[:0]=['/home/claude/work/logo/n','/home/claude/work/logo/m']
mat('estuco',.85,.03,bump=.05,bfre=5.);mat('oscuro',.55,.04,bump=.012,bfre=5.);mat('piedra',.8,.03,bump=.16,bfre=1.6);mat('piso',.8,.03,bump=.05,bfre=3.);mat('asfalto',.75,.04,bump=.14,bfre=5.);mat('foto',.9,0,emi=1.05,tex=0);mat('negro',.35,.05);mat('foco',.5,0,emi=3.2)
def cubo(x0,x1,y0,y1,z0,z1,caras='xXyYzZ'):
    F={'x':[(x0,y0,z0),(x0,y0,z1),(x0,y1,z1),(x0,y1,z0)],'X':[(x1,y0,z1),(x1,y0,z0),(x1,y1,z0),(x1,y1,z1)],'y':[(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)],'Y':[(x0,y1,z1),(x1,y1,z1),(x1,y1,z0),(x0,y1,z0)],'z':[(x1,y0,z0),(x0,y0,z0),(x0,y1,z0),(x1,y1,z0)],'Z':[(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)]}
    N={'x':(-1,0,0),'X':(1,0,0),'y':(0,-1,0),'Y':(0,1,0),'z':(0,0,-1),'Z':(0,0,1)};V=[];T=[];Q=[]
    for c in caras: k=len(V);V+=F[c];Q+=[N[c]]*4;T+=[(k,k+1,k+2),(k,k+2,k+3)]
    return np.array(V,float),np.array(T),np.array(Q,float)
def bisel(x0,x1,y0,y1,z0,z1,b=.12):
    """bloque con cantos matados: caras + chaflanes (esfera de 26 puntos)"""
    xs=[x0,x0+b,x1-b,x1];ys=[y0,y0+b,y1-b,y1];zs=[z0,z0+b,z1-b,z1];V=[];T=[];N=[]
    def cara(P,n): k=len(V);V.extend(P);N.extend([n]*4);T.extend([(k,k+1,k+2),(k,k+2,k+3)])
    a,b_,c,d=xs;e,f,g,h=ys;i,j,k_,l=zs;r=.7071
    cara([(b_,f,l),(c,f,l),(c,g,l),(b_,g,l)],(0,0,1));cara([(d,f,k_),(d,f,j),(d,g,j),(d,g,k_)],(1,0,0));cara([(a,f,j),(a,f,k_),(a,g,k_),(a,g,j)],(-1,0,0));cara([(b_,h,k_),(c,h,k_),(c,h,j),(b_,h,j)],(0,1,0));cara([(b_,e,j),(c,e,j),(c,e,k_),(b_,e,k_)],(0,-1,0))
    cara([(c,f,l),(d,f,k_),(d,g,k_),(c,g,l)],(r,0,r));cara([(a,f,k_),(b_,f,l),(b_,g,l),(a,g,k_)],(-r,0,r));cara([(b_,g,l),(c,g,l),(c,h,k_),(b_,h,k_)],(0,r,r));cara([(b_,e,k_),(c,e,k_),(c,f,l),(b_,f,l)],(0,-r,r));return np.array(V,float),np.array(T),np.array(N,float)
def perfil(pts,x0,x1):
    """moldura: perfil (z,y) corrido a lo largo de x"""
    V=[];T=[];N=[]
    for (z0,y0),(z1,y1) in zip(pts[:-1],pts[1:]):
        n=np.array([0,-(z1-z0),(y1-y0)],float);n/=np.linalg.norm(n);n=n if True else -n;k=len(V);V+=[(x0,y0,z0),(x1,y0,z0),(x1,y1,z1),(x0,y1,z1)];N+=[n]*4;T+=[(k,k+1,k+2),(k,k+2,k+3)]
    return np.array(V,float),np.array(T),np.array(N,float)
def corporea(mask,S,ox,oy,k,z0,fondo,cara,canto,borde=1.5,prof=.16,red=5,hunde=.22,dibuja=None,nuc=None):
    """letra corpórea: canto pintado, vivo alrededor y cara de acrílico prendida. mask en puntos (S por unidad); k = tamaño en la fachada"""
    import cv2
    q=Pieza();m=cv2.copyMakeBorder(mask,3*red,3*red,3*red,3*red,cv2.BORDER_CONSTANT,value=0);d=(cv2.distanceTransform(m,cv2.DIST_L2,5)-cv2.distanceTransform(255-m,cv2.DIST_L2,5))/S;d=cv2.GaussianBlur(d,(0,0),red*.45)[::red,::red]
    paso=red/S;h,w=d.shape
    def solido(dd,za,zb,mt,col,nu=None):
        zz=np.array([za-.02,za,za+(zb-za)*.5,zb-.03,zb,zb+.02]) if 0 else np.linspace(za-(zb-za)*.25,zb+(zb-za)*.25,9);vol=np.minimum(dd[None]*k,((zb-za)/2-np.abs(zz-(za+zb)/2))[:,None,None]).astype(np.float32);V,T,N,_=measure.marching_cubes(vol,0,spacing=(zz[1]-zz[0],paso,paso));V=V[:,[2,1,0]];N=N[:,[2,1,0]]
        P=np.stack([(V[:,0]-3*red/S)*k+ox,oy-(V[:,1]-3*red/S)*k,V[:,2]+zz[0]],-1);n=np.stack([N[:,0],-N[:,1],N[:,2]],-1)
        fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);ok=np.linalg.norm(fn,axis=1)>1e-10;T=T[ok];fn=nrm(fn[ok])
        # orientación hacia afuera: la cara de adelante mira a +z
        a=(fn[:,2]>.9)&(P[T[:,0],2]>zb-.05*(zb-za)-1e-3);s=np.sign((fn*n[T[:,0]]).sum(1).mean()+1e-9)
        if a.sum()<(fn[:,2]<-.9).sum()*.0+1: s=-s
        # normales planas en caras y cantos: se separan los vértices por triángulo de la cara
        Vn=P[T].reshape(-1,3);g=n[T].reshape(-1,3);g=nrm(g)
        zc=(P[T][:,:,2].min(1)>zb-1.2*(zz[1]-zz[0]));nf=np.repeat(zc&(np.abs(fn[:,2])>.75),3);g[nf]=(0,0,1);xy=g.copy();xy[:,2]=0;lado=np.repeat(np.abs(fn[:,2])<=.75,3);g[lado]=nrm(xy[lado]);Tn=np.arange(len(Vn)).reshape(-1,3)
        c=np.broadcast_to(np.asarray(col,float),(len(Vn),3)).copy()
        if nu is not None:
            from scipy.ndimage import map_coordinates
            ds=map_coordinates(dd,[V[T].reshape(-1,3)[:,1]/paso,V[T].reshape(-1,3)[:,0]/paso],order=1,mode='nearest');f=sm(0,nu[1],ds)[:,None]*nf[:,None];c=c*(1-f)+np.asarray(nu[0],float)*f
        if dibuja is not None and mt.startswith('cara'): c=c*dibuja(Vn)[:,None]
        q.tri(Vn,Tn,g,c,mt)
    solido(d,z0,z0+fondo,canto[0],canto[1]);  # caja completa
    solido(d-borde,z0+fondo*.5,z0+fondo+.0+prof*.12,cara[0],cara[1],nuc)
    return q
def base(cam_x=0):
    q=Pieza();g=np.random.default_rng(8)
    be=np.array([.66,.575,.485]);os_=(.040,.030,.025)
    # pared principal (malla fina para manchas suaves)
    x=np.linspace(-95,95,380);y=np.linspace(27,57,90);X,Y=np.meshgrid(x,y,indexing='ij');P=np.stack([X,Y,0*X],-1);c=be*(1+.07*(fbm(P,.09,3,2)-.5)-.05*sm(.55,.8,ruido(P*np.array([1,.16,1]),.55,5))*sm(57,40,Y)+.02*(fbm(P,.8,2,4)-.5))[...,None];q.pon(P,c.reshape(-1,3),'estuco')
    if q.m[-1][2][:,2].mean()<0: q.m[-1][2]*=-1
    # juntas del estuco
    for xx in (-46.,46.): q.tri(*cubo(xx,xx+.12,28,56,-.05,.015,'Z'),(.36,.32,.28),'estuco')
    # cornisa
    pr=[(0,56),(1.0,56),(1.0,57.0),(1.5,57.0),(1.9,57.5),(2.6,58.6),(3.6,59.4),(4.2,59.6),(4.2,61.0),(0,61.0)];V,T,N=perfil(pr,-95,95);N=np.where((N[:,1:2]>0)&(np.abs(V[:,1:2]-61)>.5),-N,N);q.tri(V,T,N,os_,'oscuro')
    # franja oscura de abajo
    q.tri(*cubo(-95,95,22.2,28,-2,3.2,'yYZ'),(.031,.0235,.0200),'oscuro')
    # columnas y piedra
    for cx in (-26.,26.):
        a,b=cx-4.6,cx+4.6;q.tri(*cubo(a,b,8,22.4,-9,1.2,'xXZ'),be*.98,'estuco');yy=0
        while yy<8.2:
            h=g.uniform(.75,1.45);xx=a-1.1
            while xx<b+1.1: l=g.uniform(1.6,4.2);x2=min(xx+l,b+1.1);t=g.uniform(0,.55);co=np.array([.33,.25,.185])*g.uniform(.55,1.35)*np.array([1,g.uniform(.94,1.04),g.uniform(.86,1.1)]);q.tri(*bisel(xx+.05,x2-.05,yy+.05,min(yy+h,8.4)-.05,-3,2.0+t,.16),co,'piedra');xx=x2
            for lado,s in ((a-1.1,-1),(b+1.1,1)):
                zz=-9.
                while zz<1.9: l=g.uniform(1.6,4.);z2=min(zz+l,2.);t=g.uniform(0,.14);co=np.array([.33,.25,.185])*g.uniform(.55,1.35);x0,x1=(lado-t,lado+1) if s<0 else (lado-1,lado+t);q.tri(*bisel(x0,x1,yy+.05,min(yy+h,8.4)-.05,zz+.05,z2-.05,.12),co,'piedra');zz=z2
            yy+=h
        q.tri(*bisel(a-1.6,b+1.6,8.3,9.0,-9,3.0,.15),(.50,.45,.40),'piso')
        # farol
        fx=cx;q.tri(*cubo(fx-.28,fx+.28,14.2,17.6,1.2,1.7),(.02,.02,.02),'negro');q.tri(*cubo(fx-.85,fx+.85,17.3,17.6,1.5,3.7),(.02,.02,.02),'negro');q.tri(*cubo(fx-.62,fx+.62,14.6,17.2,2.1,3.3),(1,.80,.52),'foco')
        for u in (-1,1):
            for w in (1.95,3.35): q.tri(*cubo(fx+u*.70-.07,fx+u*.70+.07,14.4,17.4,w-.07,w+.07),(.02,.02,.02),'negro')
        q.tri(*cubo(fx-.85,fx+.85,14.2,14.5,1.8,3.6),(.02,.02,.02),'negro')
    # pared de los costados del vano, techo del ingreso
    q.tri(*cubo(-95,-21.4,0,22.4,-9,-3.,'XZ'),be*.72,'estuco');q.tri(*cubo(21.4,95,0,22.4,-9,-3.,'xZ'),be*.72,'estuco');q.tri(*cubo(-22,22,21.6,22.6,-9,1,'yZ'),(.40,.36,.32),'estuco')
    # la bodega de verdad (foto) y su marco
    V,T,N=cubo(-21.4,21.4,.2,21.8,-8.4,-8.0,'Z');q.tri(V,T,N,(1,1,1),'foto',np.array([(0,1),(1,1),(1,0),(0,0)],float))
    for a,b,c_,d in ((-21.6,-20.9,0,21.8),(20.9,21.6,0,21.8),(-21.6,21.6,21.0,21.8),(-21.6,21.6,0,.35)): q.tri(*cubo(a,b,c_,d,-8.2,-7.3),(.05,.045,.045),'negro')
    # vereda y pista
    q.tri(*cubo(-95,95,-1,0,-9,14,'YZ'),(.36,.345,.33),'piso');q.tri(*cubo(-160,160,-2.6,-1.6,14,170,'Y'),(.055,.055,.058),'asfalto');q.tri(*cubo(-95,95,-1.6,-.0,14,15.0,'YZ'),(.42,.40,.38),'piso')
    return q
def foto_int():
    f=cv2.imread('/home/claude/work/logo/r/bod0.png');h=int(2000*21.6/42.8);f=f[1500-h-8:1492];f=cv2.resize(f,(1400,int(1400*h/2000)),interpolation=cv2.INTER_AREA)[...,::-1].astype(np.float32)/255;return np.where(f<=.04045,f/12.92,((f+.055)/1.055)**2.4)
CIELO={0:0,1:(.092,.150,.37),4:(.205,.285,.545),7:(.15,.13,.115),10:(-.55,.20,.81),13:(1.02,.84,.68),16:1.8}
CAM=dict(ojo=(-23,14.5,92),mira=(1.0,31.2,0),alto=64.5)
if __name__=='__main__':
    n=int(sys.argv[1]);w=int(sys.argv[2]);h=int(w*1580/1440);t=time.time();escena([base()],CAM,[],CIELO,[foto_int()],'d/f.bin');A=traza('d/f.bin',w,h,n,4,1,'d/f.raw');D=limpia(A);im=np.clip(revela(D,1.15),0,1);cv2.imwrite('f1.png',(im[...,::-1]*255).astype(np.uint8));print('%.0f'%(time.time()-t))
