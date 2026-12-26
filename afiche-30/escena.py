from canastaza import *
from letras3 import letra3
from rotulo import renglon,S as SR
import sys,os
W0,H0,K,ZC,YC,YH=2480,3508,48.,112.,22.,1391.
def al_mundo(px,py,z): k=K*ZC/(ZC-z);return (px-W0/2)/k,YC+(YH-py)/k,1/k
mat('caraletra',.30,.05);mat('cantoletra',.40,.045);mat('caraoro',.30,.05);mat('cantooro',.40,.045)
def letrero_(t,args,px0,ancho,py0,z,prof,cara,canto,red=6,**kw):
    m,tot=renglon(t,*args,**kw);x,y,u=al_mundo(px0,py0,z+prof);k=ancho*u/tot
    return letra3(m,SR,x-8*k,y+8*k,k,z,prof,cara,canto),ancho/tot*100
def fondo():
    q=Pieza();X,Y=np.meshgrid(np.linspace(-90,90,4),np.linspace(-6,120,4),indexing='ij');q.pon(np.stack([X,Y,0*X-20],-1),(.47,.0100,.0205),'pared')
    # mostrador blanco con canto redondeado
    z1=17.5;r=.7;a=np.linspace(pi/2,0,14);pf=np.r_[[(-20.,0.)],np.c_[z1-r+r*np.cos(a),-r+r*np.sin(a)],[(z1,-60.)]];n=np.r_[[(0,1.)],np.c_[np.cos(a),np.sin(a)],[(1.,0)]];V=[];T=[];N=[]
    for (z,y),(nz,ny) in zip(pf,n):
        for x in (-90,90): V.append((x,y,z));N.append((0,ny,nz))
    for i in range(len(pf)-1): k=2*i;T+=[(k,k+2,k+3),(k,k+3,k+1)]
    q.tri(np.array(V,float),np.array(T),np.array(N,float),(.84,.835,.82),'mesa');return q
def luces():
    ce=(0,16,0);return [lz((-46,66,66),(18,0,13),(0,15,-13),(9.4,9.0,8.4),a=ce),lz((56,34,52),(6,0,-10),(0,17,0),(2.9,3.0,3.2),a=ce),lz((6,70,10),(30,0,0),(0,0,9),(3.0,3.0,3.0),a=ce),lz((0,-6,95),(40,0,0),(0,12,0),(2.7,2.7,2.7),a=(0,-10,17))]
AM2={0:0,1:(.42,.43,.46),4:(.50,.50,.50),7:(.35,.34,.33)}
def regalo(w,h,d,c1,c2,s=0):
    q=caja3(w,h,d,{'*':c1},r=.10);e=.03;b=w*.15
    for A in (caja3(b,h+2*e,d+2*e,{'*':c2},r=.05),caja3(w+2*e,h+2*e,b,{'*':c2},r=.05)): q.suma(A.mueve(None,(0,-e,0)))
    q.suma(mono(w*.42,b*1.05,c2,s,colas=False).mueve(rot('x',-52),(0,h+.35,.1)));return q
def armar():
    q=[fondo()];g,hg=letrero_('¡GANA',(82,26,20.5,5.2),140,2200,334,-20,2.3,('caraletra',(.90,.90,.89)),('cantoletra',(.78,.78,.78)));q.append(g)
    g,h2=letrero_('UNA CANASTA!',(61,21.5,18.2,4.6),140,2200,334+hg+52,-20,1.7,('caraoro',(1.0,.435,.003)),('cantooro',(.80,.27,.002)),red=5);q.append(g)
    g,h0=letrero_('GRAN SORTEO',(66,20.5,17.5,8.5),500,1480,84,-20,1.0,('caraletra',(.90,.90,.89)),('cantoletra',(.78,.78,.78)),red=5,esp=32);q.append(g);print('alturas',hg,h2,h0)
    B=canasta_llena();
    for p in B: p.mueve(None,(-3.8,0,0))
    q+=B;q.append(regalo(9.5,8.2,8.5,(.012,.17,.055),(.93,.55,.05),1).mueve(rot('y',22),(-19.6,0,-9)));q.append(regalo(6.4,5.2,6.4,(.86,.85,.82),(.60,.012,.022),2).mueve(rot('y',-18),(-19.3,0,4.0)))
    x,y,u=al_mundo(2094,1492,-18.4);r=186*u;q.append(disco(r).mueve(rot('z',7),(x,y,-20)))
    q.append(cartel().mueve(rot('x',-4)@rot('y',-9),(14.85,0,9.6)))
    return q
def disco(r,g=1.5):
    """sticker redondo pegado a la pared"""
    m=mat('e_mas',.45,.03,tex=tx('mas'));a=np.linspace(0,2*pi,160,endpoint=False);k=np.array([0,.5,.96,.985,1.,1.,1.]);z=np.array([g,g,g,g-.02,g-.10,g*.5,0]);A,Kk=np.meshgrid(a,k,indexing='ij');Z=np.broadcast_to(z,A.shape);P=np.stack([r*Kk*np.sin(A),r*Kk*np.cos(A),Z],-1);uv=np.stack([.5+.5*Kk*np.sin(A)*.995,.5-.5*Kk*np.cos(A)*.995],-1);q=Pieza();q.pon(P[:,::-1],(1,1,1),m,cu=True,uv=uv[:,::-1]);return q
def cartel(w=12.4,h=15.64):
    """cartelito de precio de supermercado, parado sobre el mostrador, con la fecha"""
    mat('e_fecha',.62,.012,tex=tx('fecha'));q=caja3(w,h,.42,{'z':('fecha',(0,1,0,1)),'*':(.90,.90,.89)},r=.20,rug=.62);mat('e_fecha',.62,.012,tex=tx('fecha'));q.mueve(None,(0,.55,0));q.suma(caja3(w*.62,.75,3.4,{'*':(.90,.90,.89)},r=.22).mueve(None,(0,0,-.1)));return q
def camara(h=H0): return dict(ojo=(0,YC,ZC),mira=(0,YC,0),alto=h/K,dy=YH/h-.5)
def recorte(x,y,w,h): return dict(ojo=(0,YC,ZC),mira=(0,YC,0),alto=h/K,dy=(YH-y)/h-.5,dx=(x+w/2-W0/2)/w)
if __name__=='__main__':
    t=time.time();R=os.environ.get('REC');esc=float(os.environ.get('ESC','1'))
    if R: X_,Y_,w_,h_=map(int,R.split(','));cam=recorte(X_,Y_,w_,h_);w,h=int(w_*esc),int(h_*esc)
    else: H1=int(sys.argv[4]) if len(sys.argv)>4 else H0;w=int(sys.argv[1]);h=int(round(w*H1/W0));cam=camara(H1)
    n=int(sys.argv[2]);b='d/'+os.path.basename(sys.argv[3])[:-4];q=armar();nom=escena(q,cam,luces(),AM2,TEX,b+'.bin');print('armado %.0f'%(time.time()-t),len(nom),sum(len(x[1]) for p in q for x in p.m),flush=True);A_=traza(b+'.bin',w,h,n,9,1,b+'.raw');D=limpia(A_);np.save(b+'.npy',D.astype('f4'));im=np.clip(revela(D,1.28),0,1);cv2.imwrite(sys.argv[3],(im[...,::-1]*255+.5).astype(np.uint8));print('%.0f'%(time.time()-t))
