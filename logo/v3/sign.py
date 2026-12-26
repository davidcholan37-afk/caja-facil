# los dos letreros sobre la fachada: letras corpóreas prendidas y la figura 3D de verdad, con sus reflectores
from fachada import *
from let import linea,firma,siete
from forja import Plancha
import ll1,ll2,os
mat('cararoja',.45,.04,emi=1.);mat('caraverde',.45,.04,emi=1.);mat('cantorojo',.35,.05);mat('cantoverde',.35,.05)
RJ=np.array([1.22,.022,.020]);VJ=np.array([.022,.58,.085]);NR=(np.array([1.70,.050,.036]),5.);NV_=(np.array([.11,1.00,.21]),3.2)
def luzled(V):   # módulos LED detrás del acrílico: apenas se notan
    return .95+.05*np.cos(V[:,0]*4.1)*np.cos(V[:,1]*4.3)
def figura(ps,vista_ojo,vista_mira,ojo,donde,k,aplana=.42,incl=.80):
    """gira la figura para que desde la vereda se vea como en la foto de estudio, y la aplana un poco (alto relieve)"""
    ds=nrm(np.asarray(vista_mira,float)-np.asarray(vista_ojo,float));df=nrm(np.asarray(donde,float)-np.asarray(ojo,float))
    ps_=math.asin(ds[1]);pf=math.asin(df[1]);ya=math.atan2(df[0],-df[2]);gx=math.degrees((pf-ps_))*incl
    M=rot('y',-math.degrees(ya)*.55)@rot('x',gx)
    todos=[q for p in ps for q in p.m];c=np.asarray(vista_mira,float)
    lo=1e9
    for q in todos:
        V=(q[0]-c);V=V*np.array([1,1,aplana]);N=nrm(q[2]*np.array([1,1,1/aplana]));q[0]=(V@M.T)*k;q[2]=N@M.T;lo=min(lo,q[0][:,2].min())
    for q in todos: q[0]=q[0]+np.array([donde[0],donde[1],-lo+.25])
    o=Pieza();o.m=todos;return o
def letrero(n,ojo):
    """n=7 u 2. Devuelve piezas; medidas en unidades de letra (mayúscula = 100)"""
    S=10;P_=[];k=.0
    if n==7:
        d,xf=siete();import re
        # el dibujo del 7 está en curvas: se pasa a la plancha con el navegador
        im=cv2.imread('s7.png',cv2.IMREAD_UNCHANGED)[...,3];pl=Plancha(0,0,xf,100,S);m=cv2.resize(im,(pl.w,pl.h),interpolation=cv2.INTER_AREA);x0,x1=0,xf
        fig_w=152.;aire=11.;tot=fig_w+aire+xf;k=50.5/tot;ox=-24.6;nx=ox+(fig_w+aire)*k;ny=45.9
        P_.append(corporea(m,S,nx,ny,k,.35,1.15,('cararoja',RJ),('cantorojo',(.30,.006,.012)),borde=1.4,dibuja=luzled,nuc=NR))
        pq=Plancha(-10,-10,tot+10,60,S);q,_=linea(pq,'MINIMARKET',24,tot,32,31,dict(wght=900,wdth=125));P_.append(corporea(q,S,ox-10*k,ny-100*k-(15-10)*k,k,.35,.95,('caraverde',VJ),('cantoverde',(.006,.15,.03)),borde=1.0,dibuja=luzled,nuc=NV_))
        fg=ll1.llena();c=(ox+(fig_w*.5-1)*k,ny-27*k,3.);f=figura(fg,ll1.C['ojo'],ll1.C['mira'],ojo,c,fig_w*k/27.5);P_.append(f)
    if n==2:
        pl,m,c,c0=firma(S=S);fig_w=122.;aire=6.;x0=c[0];tot=fig_w+aire+c[2]-x0;k=50.5/tot;ox=-24.6;nx=ox+(fig_w+aire-x0)*k;ny=46.0
        P_.append(corporea(m,S,nx+pl.x0*k,ny-pl.y0*k,k,.35,1.15,('cararoja',RJ),('cantorojo',(.30,.006,.012)),borde=1.4,dibuja=luzled,nuc=NR))
        pq=Plancha(-20,-10,tot+20,60,S);q,_=linea(pq,'MINIMARKET',14,tot-8,31,30,dict(wght=900,wdth=125),sk=.20);P_.append(corporea(q,S,ox-20*k,ny-(c[3]+14-10)*k,k,.35,.95,('caraverde',VJ),('cantoverde',(.006,.15,.03)),borde=1.0,dibuja=luzled,nuc=NV_))
        fg=ll2.llenab(ll2.MARCA);c_=(ox+(fig_w*.5+4)*k,ny-32*k,3.);f=figura(fg,ll2.C['ojo'],(-1.2,18.6,0),ojo,c_,fig_w*k/25.5);P_.append(f)
    return P_,dict(k=k,ox=ox,ny=ny,tot=tot)
EXP=1.10
def foto(im):
    """acabado de foto de celular: apenas suave, con grano y esquinas un poquito mas oscuras"""
    h,w=im.shape[:2];r=np.random.default_rng(1);im=cv2.addWeighted(im.astype(np.float32),.75,cv2.GaussianBlur(im.astype(np.float32),(0,0),.8*w/1440+.2),.25,0);y,x=np.mgrid[0:h,0:w];d=((x/w-.5)**2+(y/h-.5)**2)/.5;g=cv2.GaussianBlur(r.normal(0,1,(h,w)).astype(np.float32),(0,0),.7);g/=g.std()
    return np.clip(im*(1-.13*d[...,None]**1.4)+g[...,None]*.0085,0,1)
def reflectores(x,y,fuerza=1.):
    fa=[lz((cx+s*.95,15.9,2.7),(0,0,.55),(0,1.25,0),(5.5,4.1,2.5),a=(cx+s*6,15.9,2.7)) for cx in (-26.,26.) for s in (-1,1)]
    return fa+[lz((x-9,y+17,26),(5,0,3.2),(0,3.2,-2.6),(12.5*fuerza,11.6*fuerza,10.2*fuerza),a=(x,y,2)),lz((x+16,y-13,30),(3.6,0,-2.),(0,2.6,2.2),(5.2*fuerza,4.9*fuerza,4.5*fuerza),a=(x,y,2))]
def brillo(D,A,nom,w):
    """halo suave de la cámara alrededor de lo prendido"""
    ids=[nom.index(x) for x in ('cararoja','caraverde','foco') if x in nom];m=np.isin(A[...,11].astype(int),ids).astype(np.float32);m=cv2.GaussianBlur(m,(0,0),.6);E=np.clip(D,0,6)*m[...,None];E=E.astype(np.float32);k=w/1440
    return D+.050*cv2.GaussianBlur(E,(0,0),7*k)+.060*cv2.GaussianBlur(E,(0,0),26*k)+.050*cv2.GaussianBlur(E,(0,0),80*k)
CAM.update(ojo=(35,12.5,82),mira=(1.0,32.4,0),alto=63.5)
for k_ in ('piel','cera','naranja','mate','hoja','tallo','uva','pepa','pulpa','pan','mimbre','papel','loza','platano','cascara'): v_=list(MAT[k_]);v_[3]=.17;MAT[k_]=tuple(v_)   # la figura va prendida por dentro, suave
if __name__=='__main__':
    n=int(sys.argv[1]);spp=int(sys.argv[2]);w=int(sys.argv[3]);h=int(w*1580/1440);t=time.time();ps,g=letrero(n,CAM['ojo']);b=f'd/s{n}.bin';nom=escena([base()]+ps,CAM,reflectores(g['ox']+6,g['ny']-3),CIELO,[foto_int()],b);print('armado %.0f'%(time.time()-t));A=traza(b,w,h,spp,4,1,f'd/s{n}.raw');D=brillo(limpia(A),A,nom,w);np.save(f'd/s{n}.npy',D.astype('f4'));D=D*np.array([1.035,1.0,.945]);im=np.clip(revela(D,EXP),0,1);im=foto(im);cv2.imwrite(sys.argv[4],(im[...,::-1]*255+.5).astype(np.uint8));print('%.0f'%(time.time()-t))
