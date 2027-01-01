# saludo de Año Nuevo de Don Lucho, como los súper de EE. UU.: globos metálicos dorados «2027», letra blanca en relieve, globos con los colores de la tienda y papel picado sobre azul noche
# Uso (desde n7): python3 ../n8/anio.py escala muestras salida [y0 alto]   → 2480 de ancho; todo: y de -900 a 3509 (9:16); la hoja A4 es de -450 a 3058
import sys
sys.path[:0]=['/home/claude/work/afs/n7','/home/claude/work/afs/n6','/home/claude/work/afs/n5','/home/claude/work/afs/n4','/home/claude/work/afs/n3']
_arg=sys.argv[1:];sys.argv=['x','1','2','x.png']
import real as RR
from real import *
from PIL import Image,ImageDraw,ImageFont
from scipy.ndimage import distance_transform_edt
N8='/home/claude/work/afs/n8';G='/home/claude/work/logo/gf/ofl/';R0=np.random.default_rng(7)
mat('foil',.13,.9,bump=.035,bfre=.55,tipo=2);mat('foilb',.20,.9,tipo=2);mat('blan',.34,.04);mat('latex',.17,.05);mat('papelf',.5,.04);mat('orop',.22,.9,tipo=2);mat('raso2',.26,.06)
ORO=(1.0,.60,.17);VE_=[700, 100];F1,F2=498.0,469.8;W1,X1,W2_,X2_=2.2950,0.0000,4.7150,-0.0300
def texto(t,fu,px,x,base,alto,ytop,eje=None,esp=0):
    """máscara a 2 px por unidad; base = línea de apoyo; x = izquierda"""
    f=ImageFont.truetype(fu,int(px*E_))
    if eje: f.set_variation_by_axes(eje)
    m=Image.new('L',(int(2480*E_),int(alto*E_)),0);ImageDraw.Draw(m).text((x*E_,(base-ytop)*E_),t,font=f,fill=255,anchor='ls');return np.array(m).astype(np.float32)/255
def ruido1(s,f,seed):
    r=np.random.default_rng(seed).random(4096);q=s*f;i=np.floor(q).astype(int);t=q-i;t=t*t*(3-2*t);return r[i%4096]*(1-t)+r[(i+1)%4096]*t
def globo(m,ytop,zb,R,Rz,col,mt,paso=2.2,amp=0.,lam=27.,sem=0):
    """superficie inflada (media elipse) sin costados; amp = arrugas de la costura, como los globos metálicos"""
    sd=cv2.GaussianBlur(sdf(m),(0,0),2.0);q=cv2.GaussianBlur(sd,(0,0),2.2);gx=cv2.Sobel(q,cv2.CV_32F,1,0,ksize=3);gy=cv2.Sobel(q,cv2.CV_32F,0,1,ksize=3);g=np.sqrt(gx*gx+gy*gy)+1e-6;gx/=g;gy/=g;h,w=sd.shape
    W=np.zeros_like(sd)
    if amp:
        mk=(cv2.resize(m,(w//2,h//2),interpolation=cv2.INTER_AREA)>.5).astype(np.uint8);S=np.zeros(mk.shape,np.float32);of=0
        for c in cv2.findContours(mk,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)[0]: c=c[:,0];S[c[:,1],c[:,0]]=of+np.cumsum(np.r_[0,np.linalg.norm(np.diff(c,axis=0),axis=1)])+1;of+=len(c)*1.3+500
        iy,ix=distance_transform_edt(S==0,return_distances=False,return_indices=True);s=S[iy,ix];d1=cv2.resize(sd,(w//2,h//2),interpolation=cv2.INTER_AREA);d1=np.clip(d1,0,None)
        A=.25+1.1*ruido1(s,1/150.,sem)**1.6;a=np.sin(2*np.pi*s/lam+5.5*ruido1(s,1/70.,sem+1))+.45*np.sin(2*np.pi*s/(lam*.57)+6*ruido1(s,1/50.,sem+2));W=amp*A*a*np.exp(-d1/24.)*(1-np.exp(-d1/5.));W=cv2.resize(cv2.GaussianBlur(W.astype(np.float32),(0,0),1.3),(w,h),interpolation=cv2.INTER_CUBIC)
    wx=cv2.Sobel(W,cv2.CV_32F,1,0,ksize=3)/8*E_;wy=cv2.Sobel(W,cv2.CV_32F,0,1,ksize=3)/8*E_
    X,Y=np.meshgrid(np.arange(0,w-1,paso*E_),np.arange(0,h-1,paso*E_));sa=lambda I:cv2.remap(I,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_LINEAR);d=sa(sd);a,c=sa(gx),sa(gy);n=np.sqrt(a*a+c*c)+1e-6;a/=n;c/=n
    ny_,nx_=d.shape;id_=np.arange(ny_*nx_).reshape(ny_,nx_);dn=d>0;ce=dn[:-1,:-1]|dn[1:,:-1]|dn[:-1,1:]|dn[1:,1:];f=(d<=0);PX=X/E_+np.where(f,-d*a,0);PY=Y/E_+np.where(f,-d*c,0);dd=np.clip(d,0,None);s=np.clip(1-dd/R,0,.992);rz=np.sqrt(1-s*s)
    x0,y0,u=ES.al_mundo(0,ytop,zb);Z=zb+u*(Rz*rz+sa(W));k=(Rz/R)*s/rz;V=np.stack([x0+PX*u,y0-PY*u,Z],-1);N=np.stack([-a*k-sa(wx),c*k+sa(wy),np.ones_like(k)],-1);N/=np.linalg.norm(N,axis=-1,keepdims=True)
    I=np.nonzero(ce);v0,v1,v2,v3=id_[:-1,:-1][I],id_[1:,:-1][I],id_[1:,1:][I],id_[:-1,1:][I];T=np.concatenate([np.stack([v0,v1,v2],1),np.stack([v0,v2,v3],1)]);re=np.full(ny_*nx_,-1);o=np.unique(T);re[o]=np.arange(len(o));q=Pieza();q.tri(V.reshape(-1,3)[o],re[T],N.reshape(-1,3)[o],col,mt);return q
def relieve(m,ytop,prof,cara,canto,R,Rz,paso=2.2): RR.DY_=-ytop;return RR.inflada(m,prof,cara,canto,R,Rz,paso=paso)
def crece(m,r): d=sdf(m);return np.clip((d+r)*E_+.5,0,1).astype(np.float32)
OCU=[]
def latex(px,py,z,R,col,g=0,gx=12,mt='latex'):
    """globo de fiesta con su nudito"""
    t=np.linspace(0,np.pi,64);y=np.cos(t);r=np.sin(t)*(1-.10*np.clip(-y,0,1)**1.4);y=np.where(y>0,y*1.06,y*1.27);y=np.r_[y,[-1.30,-1.345,-1.38,-1.385]];r=np.r_[r,[.045,.075,.115,.0]];a=np.linspace(0,2*np.pi,110,endpoint=False);A,K=np.meshgrid(a,np.arange(len(t)+4),indexing='ij')
    P=np.stack([R*r[K]*np.sin(A),R*y[K],R*r[K]*np.cos(A)],-1);q=Pieza();q.pon(P,col,mt,cu=True);V,T,N=q.m[0][:3]
    if (N*V).sum(1).mean()<0: q.m[0][2]=-N
    x,y_,_=ES.al_mundo(px,py,z);q.mueve(rot('z',g)@rot('x',gx),(x,y_,z));return q
def papelitos(n,caja,mapa,cols,sem=3,zz=(-19.6,-9.)):
    r=np.random.default_rng(sem);P=Pieza();k=0
    while k<n:
        x=r.uniform(caja[0],caja[2]);y=r.uniform(caja[1],caja[3]);yy,xx=int((y+900)/8),int(x/8)
        if 0<=yy<mapa.shape[0] and 0<=xx<mapa.shape[1] and mapa[yy,xx]: 
            if r.random()<.985 or 1840<y<2215: continue
        k+=1;z=-19.75 if r.random()<.55 else r.uniform(*zz);x0,y0,u=ES.al_mundo(x,y,z);w=r.uniform(20,38)*u;h=w*r.uniform(.45,1.);c,m=cols[r.integers(len(cols))];U,V_=np.meshgrid(np.linspace(-1,1,5),np.linspace(-1,1,3),indexing='ij');cu=r.uniform(-.5,.5);Q=np.stack([U*w/2,V_*h/2,cu*w*.35*(U**2)],-1)
        M=rot('z',r.uniform(0,360))@(rot('x',r.uniform(-14,14)) if z<-19.7 else rot('x',r.uniform(-75,75))@rot('y',r.uniform(-60,60)));q=Pieza();q.pon(Q,c,m);q.mueve(M,(x0,y0,z+.12));P.suma(q)
    return P
def serpentina(px,py,largo,rad,paso,an,col,mt,g=0,z=-17.,sem=0,fase=0.):
    r=np.random.default_rng(sem);n=int(largo/paso*46);t=np.linspace(0,largo/paso*2*np.pi,n);x0,y0,u=ES.al_mundo(px,py,z);rr=rad*u*(1+.16*np.sin(t*.13+sem));y=-np.linspace(0,largo*u,n);C=np.stack([rr*np.cos(t+fase)+1.1*np.sin(y*.21+sem),y,rr*.8*np.sin(t+fase)],-1);W=np.tile([0.,1.,0.],(n,1));q=cinta(C,W,np.full(n,an*u),.04,col,mt);q.mueve(rot('z',g),(x0,y0,z));return q
def armar():
    q=[rayos('noche',1240,1270,(17,42,104),(13,33,86),28,caja=(-1800,-2600,4300,5600),luz=((52,104,214),1180,.72),giro=.06)]
    M=np.zeros((int(4409/8)+2,310),np.uint8)
    def ocupa(m,ytop,r=34):
        k=cv2.resize(m,(310,int(m.shape[0]/16)),interpolation=cv2.INTER_AREA);k=(cv2.dilate((k>.15).astype(np.uint8),np.ones((3,3),np.uint8),iterations=max(1,int(r/8))));a=int((ytop+900)/8);b=min(M.shape[0],a+k.shape[0]);M[max(0,a):b]=np.maximum(M[max(0,a):b],k[max(0,-a):b-a])
    # letra blanca
    fu=G+'oleoscript/OleoScript-Bold.ttf';yt=-420;m=np.maximum(texto('¡Feliz',fu,F1,(2480-W1*F1)/2-X1*F1,22,1160,yt),texto('Año Nuevo!',fu,F2,(2480-W2_*F2)/2-X2_*F2,548,1160,yt));q.append(relieve(m,yt,2.3,('blan',(.94,.94,.94)),('brib',(.66,.72,.86)),17,10));ocupa(m,yt)
    # 2027 en globos dorados
    f=ImageFont.truetype(G+'fredoka/Fredoka[wdth,wght].ttf',1500);f.set_variation_by_axes(VE_);yt=740;H_=1180;xs=(372,960,1546,2122);giro=(-5,3,-3,5);dy=(10,-12,16,-6)
    for i,(c,cx) in enumerate(zip('2027',xs)):
        b=f.getbbox(c);g=Image.new('L',(b[2]-b[0]+8,b[3]-b[1]+8),0);ImageDraw.Draw(g).text((4-b[0],4-b[1]),c,font=f,fill=255);g=np.array(g).astype(np.float32)/255;w,h=(560 if c!='7' else 530),905
        A=cv2.getRotationMatrix2D((g.shape[1]/2,g.shape[0]/2),giro[i],1);S=np.array([[w/g.shape[1],0],[0,h/g.shape[0]]])*E_;B=S@A[:,:2];t=S@A[:,2]+np.array([(cx-w/2)*E_,(1345-yt-h/2-60+dy[i])*E_]);g=cv2.warpAffine(g,np.c_[B,t],(int(2480*E_),int(H_*E_)),flags=cv2.INTER_AREA)
        g=crece(cv2.GaussianBlur(g,(0,0),5),9);ocupa(g,yt);z=-15.6+(.5 if i%2 else 0);q.append(globo(crece(g,9),yt,z-.05,5,2.5,tuple(.86*v for v in ORO),'foilb',paso=2.6));q.append(globo(g,yt,z,98,84,ORO,'foil',amp=3.4,sem=10*i))
    # placa blanca para el logo
    yt=2200;L=Image.new('L',(int(2480*E_),int(700*E_)),0);ImageDraw.Draw(L).rounded_rectangle([545*E_,60*E_,1935*E_,560*E_],radius=70*E_,fill=255);m=np.array(L).astype(np.float32)/255;q.append(relieve(m,yt,2.0,('blan',(.94,.94,.94)),('brib',(.72,.74,.80)),16,9,paso=3.));ocupa(m,yt)
    M[int((1850+900)/8):int((2205+900)/8),18:292]=1                       # sin papel picado detrás del mensaje
    ro,ve,bl,or_=(.60,.008,.022),(.008,.20,.045),(.90,.90,.90),(1.0,.60,.17)
    # globos con los colores de la tienda
    B=[(-10,2700,4.9,ro,8,-13),(250,2950,4.6,bl,-6,-10),(60,3230,5.0,or_,10,-9),(395,3205,4.8,ro,-4,-7),(690,3085,4.7,bl,7,-11),(980,3225,4.9,ve,-8,-7.5),(1270,3095,4.7,or_,4,-11),(1560,3225,4.9,ro,-6,-7.5),(1840,3080,4.6,or_,9,-11),(2110,3210,4.9,bl,-7,-7),(2240,2960,4.7,ro,6,-10),(2490,2700,4.9,bl,-9,-13),(2440,3250,5.0,or_,4,-9),(200,3520,5.1,ve,0,-4),(560,3530,5.1,bl,5,-3.5),(900,3570,5.1,ro,-5,-3),(1240,3520,5.1,bl,3,-3.5),(1600,3570,5.1,ve,-3,-3),(1960,3530,5.1,bl,6,-3.5),(2320,3530,5.1,ro,-6,-4),
       (-40,-760,4.8,ro,6,-12),(230,-930,4.9,bl,-8,-10),(2270,-920,4.9,or_,7,-10),(2520,-730,4.8,bl,-5,-12)]
    for x,y,R,c,g,z in B:
        q.append(latex(x,y,z,R,c,g,mt='orop' if c is or_ else 'latex'));cv2.circle(M,(int(x/8),int((y+900)/8)),int(R*48/8*1.15),1,-1)
    # serpentinas y papel picado
    for a in ((140,-900,900,46,92,30,or_,'orop',4,-16.5,1,0),(2345,-900,800,48,96,32,or_,'orop',-5,-16.5,2,1.4),(2060,-900,520,40,84,28,bl,'raso2',-3,-16,3,.6),(420,-900,420,42,86,28,bl,'raso2',3,-16,4,2.2)): q.append(serpentina(*a[:5],a[5],a[6],a[7],g=a[8],z=a[9],sem=a[10],fase=a[11]))
    cs=[(or_,'orop')]*5+[(bl,'papelf')]*2+[(ro,'papelf'),(ve,'papelf')];q.append(papelitos(330,(-60,-960,2540,3200),M,cs));return q
def luces():
    c=(0,20,0);return [lz((-46,70,66),(18,0,13),(0,15,-13),(7.6,7.3,6.9),a=c),lz((56,34,52),(6,0,-10),(0,17,0),(3.0,3.2,3.6),a=c),lz((6,86,16),(30,0,0),(0,0,9),(3.4,3.4,3.4),a=c),lz((0,-30,95),(40,0,0),(0,10,0),(2.2,2.2,2.3),a=(0,-10,17)),
        lz((-70,18,20),(0,46,0),(3.2,0,5),(8.5,8.2,7.6),a=c),lz((72,24,14),(0,40,0),(2.4,0,-4),(7.,7.3,8.),a=c),lz((-14,20,118),(2.2,0,0),(0,30,0),(5.,4.9,4.7),a=c)]
ENV={0:0,1:(.16,.18,.25),4:(.20,.22,.29),7:(.13,.12,.12)}
if __name__=='__main__':
    t=time.time();esc,n,sal=float(_arg[0]),int(_arg[1]),_arg[2];y0,al=(float(_arg[3]),float(_arg[4])) if len(_arg)>4 else (-900,4409);q=armar();cam=ES.recorte(0,y0,2480,al);w,h=int(2480*esc),int(al*esc);b=f'{N8}/d/{sal}';escena(q,cam,luces(),ENV,TEX,b+'.bin');print('armado %.0f s'%(time.time()-t),w,h,flush=True)
    A_=traza(b+'.bin',w,h,n,7,1,b+'.raw');D=limpia(A_);np.save(b+'_lin.npy',D.astype('f2'));im=np.clip(revela(D,1.34),0,1);cv2.imwrite(f'{N8}/{sal}.png',(im[...,::-1]*255+.5).astype(np.uint8));print('%.0f s'%(time.time()-t));os.remove(b+'.bin')
