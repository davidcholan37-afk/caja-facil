# la canasta con los productos de verdad (fotos de David): qué va en cada sitio, en pixeles de la hoja A4
from relieve import *
import escena as ES
from recortes import CM
K,ZC,YC,YH=ES.K,ES.ZC,ES.YC,ES.YH
S=24.;HB=7.2;RB=15.2;CX=-5.2
kz=lambda z:K*ZC/(ZC-z)
FO=dict(paneton='x',gloria='x',tallarin=('bolsa',2.2),aceite=('cil',0),avena=('bolsa',3.2),arroz=('bolsa',2.6),harina=('caja',3.6),torta=('bolsa',3.0),opal=('bolsa',3.0),suavitel=('parada',2.8),pomarola=('parada',2.4),uchucuta=('parada',2.4),atun=('cil',0),fannyf=('cil',0),fannyt=('caja',4.0),sol=('bolsa',1.0),soda=('bolsa',2.6))
# nombre: centro x, borde de arriba, z, giro, inclinación, hacia atrás
LUG=[('avena',392,1300,-6.2,6,5,-3),('tallarin',676,1276,-5.2,4,2,-3),('torta',1498,1290,-5.6,-6,-4,-3),('paneton',1036,1405,-1.8,-9,0,-2),
 ('arroz',352,1520,.6,8,5,-5),('harina',596,1592,2.0,6,2,-4),('opal',1480,1536,.8,-7,-3,-5),
 ('fannyf',362,1852,4.6,6,3,-6),('pomarola',574,1880,8.0,4,2,-8),('soda',938,1922,9.4,0,1,-13),('suavitel',1296,1772,6.8,-4,-2,-7),('uchucuta',1570,1836,6.0,-8,-4,-8),
 ('aceite',172,1900,9.0,8,0,0),('gloria',378,2352,14.6,-6,0,0),('atun',594,2492,15.0,6,0,4),('fannyt',1360,2440,14.6,-6,0,3),('sol',1612,2228,15.0,-10,-4,-10)]
PISO=('aceite','gloria','atun','fannyt','sol')
AG=dict(paneton=1.12)   # el panetón, un poco más grande
def pieza(n,alto,S=24.):
    if n=='paneton': return frustum(alto*.93)
    if n=='gloria': return gloria(alto)
    f,d=FO[n];return relieve(n,alto,d*S/24.,f)
def productos(lug=None,quita=(),S=S,AG=AG):
    q=[]
    for n,cx,top,z,ry,rz,rx in lug or LUG:
        if n in quita: continue
        k=kz(z);alto=CM[n]*AG.get(n,1)*S/k;o=pieza(n,alto,S);R=rot('z',rz)@rot('x',rx)@rot('y',ry);h=alto*(.93 if n=='paneton' else 1);p=R@np.array([0,h,0]);o.mueve(R,np.array([(cx-1240)/k,YC+(YH-top)/k,z])-p)
        if n in PISO: o.mueve(None,(0,.01-min(m_[0][:,1].min() for m_ in o.m),0))
        q.append(o)
    return q
def canasta(mono_=True):
    q=[];q.append(canasta_fina(10.6,RB,HB,s=3,asa=False).mueve(rot('y',-5)));q.append(asa(RB,HB,alto=19.0,incl=-24).mueve(rot('y',-3)));q.append(manta(RB,HB,cae=2.3))
    v=viruta(300,RB-3.8,HB-2.0,2,alto=.9);v.suma(viruta(220,5.5,HB+.6,5,alto=2.6).mueve(None,(.6,0,1.0)));q.append(v)
    if mono_: q.append(mono_pe(3.7,2.35).mueve(rot('z',-2)@rot('x',-8),(.2,HB-1.7,RB+2.5)))
    return [p.mueve(None,(CX,0,0)) for p in q]
def armar(letras=True):
    q=ES.armar() if letras else None
    return q
def base(letras=False):
    q=[ES.fondo()]
    if letras:
        g,hg=ES.letrero_('¡GANA',(82,26,20.5,5.2),140,2200,334,-20,2.3,('caraletra',(.90,.90,.89)),('cantoletra',(.78,.78,.78)));q.append(g);g,h2=ES.letrero_('UNA CANASTA!',(61,21.5,18.2,4.6),140,2200,334+hg+52,-20,1.7,('caraoro',(1.0,.435,.003)),('cantooro',(.80,.27,.002)),red=5);q.append(g)
    x,y,u=ES.al_mundo(2094,1492,-18.4);q.append(ES.disco(186*u).mueve(rot('z',7),(x,y,-20)));q.append(ES.cartel().mueve(rot('x',-4)@rot('y',-9),(15.35,0,9.6),.965));return q
if __name__=='__main__':
    t=time.time();esc=float(sys.argv[1]);n=int(sys.argv[2]);sal=sys.argv[3];X_,Y_,w_,h_=map(int,(sys.argv[4] if len(sys.argv)>4 else '0,1200,2480,1460').split(','))
    q=base(os.environ.get('LETRAS')=='1')+canasta()+productos();cam=ES.recorte(X_,Y_,w_,h_);w,h=int(w_*esc),int(h_*esc);b='d/'+os.path.basename(sal)[:-4];nom=escena(q,cam,ES.luces(),ES.AM2,TEX,b+'.bin');print('armado %.0f s'%(time.time()-t),sum(len(x[1]) for p in q for x in p.m),'triángulos',len(TEX),'texturas',flush=True)
    A_=traza(b+'.bin',w,h,n,7,1,b+'.raw');D=limpia(A_);np.save(b+'.npy',D.astype('f4'));im=np.clip(revela(D,1.28),0,1);cv2.imwrite(f'{N4}/{sal}',(im[...,::-1]*255+.5).astype(np.uint8));print('%.0f s'%(time.time()-t))
