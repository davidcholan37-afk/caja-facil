# letrero para el papelote como los afiches de sorteo de los súper de EE. UU.: pared lisa, titular corto, el premio enorme y un cartel de precio («HOY»)
# Uso: python3 super.py arriba|abajo|todo escala muestras salida.png
from hoy import *
DY_=487                                     # y del letrero = y de la escena + 487
mat('plast',.35,.04)
def cartel_hoy(w=13.0,h=17.6):
    q=caja3(w,h,.46,{'*':(.92,.92,.91)},r=.34,rug=.5);I=cv2.imread(N7+'/hoy_cartel.png');m=tex_foto('hoycart',I,.55,.014);a,b=w-.72,h-.72
    U,V=np.meshgrid(np.linspace(0,1,3),np.linspace(0,1,3),indexing='ij');p=Pieza();p.pon(np.stack([(U-.5)*a,(1-V)*b+.36,0*U+.245],-1),(1,1,1),m,uv=np.stack([U,V],-1));V_,T,N=p.m[0][:3]
    if np.median(np.cross(V_[T[:,1]]-V_[T[:,0]],V_[T[:,2]]-V_[T[:,0]])[:,2])<0: p.m[0][1]=T[:,::-1]
    if np.median(N[:,2])<0: p.m[0][2]=-N
    q.suma(p);q.mueve(None,(0,.55,0));q.suma(caja3(w*.66,.80,3.8,{'*':(.92,.92,.91)},r=.24).mueve(None,(0,0,-.1)));return q
def armarS():
    q=[ES.fondo()];y=lambda a:a-DY_
    a,_=pon_linea('GRAN',y(80),[(9,69.0)],24.8,19.6,8.4,alto=728,corte=2,prof=2.8);q+=a
    a,_=pon_linea('SORTEO',y(FI+66),[(3,48.2),(9,50.2)],19.6,16.4,8,alto=690,corte=3,prof=2.6,col=OR);q+=a
    for p in canasta(True)+productos(): q.append(p)
    x_,y_,u=ES.al_mundo(2082,y(1876),-18.4);q.append(ES.disco(147*u).mueve(rot('z',7),(x_,y_,-20)))
    q.append(cartel_hoy().mueve(rot('x',-3)@rot('y',-8),(15.75,0,9.4)));return q
if __name__=='__main__':
    t=time.time();cual,esc,n,sal=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4];y0,h_={'arriba':(0,1717),'abajo':(1717,1718),'todo':(0,3435)}[cual];w_=2480
    q=armarS();cam=ES.recorte(0,y0-DY_,w_,h_);w,h=int(w_*esc),int(h_*esc);b=N7+'/d/'+sal[:-4];escena(q,cam,ES.luces(),ES.AM2,TEX,b+'.bin');print('armado %.0f s'%(time.time()-t),flush=True)
    A_=traza(b+'.bin',w,h,n,7,1,b+'.raw');D=limpia(A_);im=np.clip(revela(D,1.30),0,1);cv2.imwrite(f'{N7}/{sal}',(im[...,::-1]*255+.5).astype(np.uint8));print('%.0f s'%(time.time()-t),w,h);os.remove(b+'.bin')
