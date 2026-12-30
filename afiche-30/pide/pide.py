# letrero «¡PIDE TU TICKET!»: la misma escena del afiche (pared roja, mostrador, canasta con los productos de verdad) y un ticket enorme adelante
import sys,os,time
sys.path[:0]=['/home/claude/work/afs/n4','/home/claude/work/afs/n3']
from canasta4 import *
import rotulo as RO,cv2,numpy as np
N5='/home/claude/work/afs/n5'
# letras que faltaban, con las mismas reglas de las otras
_l=RO.letra
def letra(ch,w,sv,sh,H=100,rx=.5,ry=.44,k=.64):
    if ch not in 'PIDK': return _l(ch,w,sv,sh,H,rx,ry,k)
    h=RO.Hoja_(w,H)
    if ch=='I': h.mas([(0,0),(w,0),(w,H),(0,H)])
    if ch=='D':
        o=(w*.56,H*.40);wi,hi=w-2*sv,H-2*sh*1.0;i=(wi*.78,hi*.42);h.mas(RO.rr(0,0,w,H,(.5,.5),o,o,(.5,.5),k)).menos(RO.rr(sv,sh,w-sv,H-sh,(.5,.5),i,i,(.5,.5),k))
    if ch=='P':
        hb=H*.63;ob=(w*.48,hb*.47);wi=w-2*sv;hi=hb-sh*2;ib=(wi*.72,hi*.48);h.mas([(0,0),(sv,0),(sv,H),(0,H)]).mas(RO.rr(0,0,w,hb,(.5,.5),ob,ob,(.5,.5),k)).menos(RO.rr(sv,sh,w-sv,hb-sh,(.5,.5),ib,ib,(.5,.5),k))
    if ch=='K':
        d=sv*1.30;h.mas([(0,0),(sv,0),(sv,H),(0,H)]);h.mas([(sv-.4,H*.415),(w-d,0),(w,0),(w*.615,H*.43),(sv-.4,H*.74)]);h.mas([(w*.40,H*.40),(w*.615,H*.33),(w*1.03,H),(w*1.03-d,H)])
    return h
def renglon(t,w,sv,sh,g,esp=26,**kw):
    X=0;L=[];an={'!':sv*1.18,'¡':sv*1.18,'T':w*.92,'S':w*.98,'A':w*1.06,'N':w*1.02,'I':sv,'P':w*.99,'E':w*.92,'K':w*1.03};ant='';S=RO.S
    for ch in t:
        if ch==' ': X+=esp;ant='';continue
        W=an.get(ch,w);X+=(-g*.9 if (ant,ch) in (('T','A'),) else 0);L.append((ch,X,W));X+=W+g;ant=ch
    tot=X-g;m=8;im=np.zeros((int((100+2*m)*S),int((tot+2*m)*S)+4),np.uint8)
    for ch,x,W in L: a=letra(ch,W,sv,sh).im;x0=int(round(x*S));im[:a.shape[0],x0:x0+a.shape[1]]=np.maximum(im[:a.shape[0],x0:x0+a.shape[1]],a[:,:im.shape[1]-x0])
    d=1.0;dt=lambda q:cv2.distanceTransform(q,cv2.DIST_L2,5);b=(im>127).astype(np.uint8)*255;e=((dt(b)>d*S)*255).astype(np.uint8);b=((dt(255-e)<=d*S)*255).astype(np.uint8)
    return cv2.GaussianBlur(b,(0,0),1.2),tot
ES.renglon=renglon
def ticket(w=33.6,f='ticket.png'):
    """el ticket, como papel de verdad: apenas curvado, con una esquina levantada; origen abajo al centro"""
    I=cv2.imread(f'{N5}/{f}');m=tex_foto('ticket',I,.60,.014);h=w*I.shape[0]/I.shape[1];n1,n2=170,64
    U,V=np.meshgrid(np.linspace(0,1,n1),np.linspace(0,1,n2),indexing='ij');x=(U-.5)*w;y=(1-V)*h
    z=-1.15*(2*U-1)**2*(.55+.45*(1-V))+.30*np.sin(U*pi*2.1+.4)*(1-V)          # comba suave
    z+=1.5*np.clip((U-.86)/.14,0,1)**2*np.clip((.42-V)/.42,0,1)**1.6             # esquina de arriba a la derecha
    P=np.stack([x,y,z],-1);q=Pieza();q.pon(P,(1,1,1),m,uv=np.stack([U,V],-1))
    V_,T,N,c,mt_,uv=q.m[0]
    if np.median(np.cross(V_[T[:,1]]-V_[T[:,0]],V_[T[:,2]]-V_[T[:,0]])[:,2])<0: q.m[0][1]=T[:,::-1]
    if np.median(N[:,2])<0: q.m[0][2]=-N
    mat('papelt',.7,.02);V_,T,N,*_=q.m[0];q.tri(V_-N*.07,T[:,::-1],-N,(.90,.89,.87),'papelt')
    # el canto, para que se note el grosor
    bo=np.r_[np.arange(n2-1),np.arange(n1-1)*n2+n2-1,(n1*n2-1)-np.arange(n2-1),((n1-1)-np.arange(n1-1))*n2];b2=np.roll(bo,-1);A=V_[bo];B=V_[b2];Na,Nb=N[bo],N[b2];Q=np.stack([A,B,B-Nb*.07,A-Na*.07],1).reshape(-1,3);nn=nrm(np.cross(B-A,Na));i=4*np.arange(len(bo))[:,None];q.tri(Q,np.concatenate([i+[0,1,2],i+[0,2,3]]),np.repeat(nn,4,0),(.93,.92,.90),'papelt')
    return q,h
def armar():
    F=lambda a,b:(a,b);q=[ES.fondo()]
    g,h1=ES.letrero_('¡PIDE',(float(os.environ.get('LW','104')),29.5,22,6.6),150,2180,110,-20,2.3,('caraletra',(.90,.90,.89)),('cantoletra',(.78,.78,.78)));q.append(g)
    g,h2=ES.letrero_('TU TICKET!',(62,21.5,18.2,4.8),150,2180,110+h1+46,-20,1.7,('caraoro',(1.0,.435,.003)),('cantooro',(.80,.27,.002)),red=5);q.append(g);print('letras',round(h1),round(h2),'terminan en',round(110+h1+46+h2))
    dz=float(os.environ.get('DZ','-8.5'));k=float(os.environ.get('KB','1.0'));dx=float(os.environ.get('DX','5.2'))
    for p in canasta(False)+productos(quita=PISO): p.mueve(None,(0,0,0),k);p.mueve(None,(dx*k,float(os.environ.get('DY','6')),dz));q.append(p)
    t,h=ticket(float(os.environ.get('WT','33.6')));t.mueve(rot('z',float(os.environ.get('GZ','-2.2')))@rot('y',float(os.environ.get('GY','3')))@rot('x',-13),(float(os.environ.get('TX','0')),.62,15.6));q.append(t)
    return q
if __name__=='__main__':
    t=time.time();esc=float(sys.argv[1]);n=int(sys.argv[2]);sal=sys.argv[3];X_,Y_,w_,h_=map(int,(sys.argv[4] if len(sys.argv)>4 else '0,0,2480,2740').split(','))
    q=armar();cam=ES.recorte(X_,Y_,w_,h_);w,h=int(w_*esc),int(h_*esc);b=N5+'/d/'+os.path.basename(sal)[:-4];os.makedirs(N5+'/d',exist_ok=True);escena(q,cam,ES.luces(),ES.AM2,TEX,b+'.bin');print('armado %.0f s'%(time.time()-t),sum(len(x[1]) for p in q for x in p.m),'triángulos',flush=True)
    A_=traza(b+'.bin',w,h,n,7,1,b+'.raw');D=limpia(A_);np.save(b+'.npy',D.astype('f4'));im=np.clip(revela(D,1.28),0,1);cv2.imwrite(f'{N5}/{sal}',(im[...,::-1]*255+.5).astype(np.uint8));print('%.0f s'%(time.time()-t));os.remove(b+'.bin')
