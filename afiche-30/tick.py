# foto para el ticket: la misma canasta sobre fondo rojo sin esquinas (piso y pared en una sola curva), a la derecha del panel
from escena import *
from peru import *
AN,AL=484.,156.   # panel del ticket en décimas de milímetro
def ciclorama():
    q=Pieza();R=16.;zp=-24.;a=np.linspace(-pi/2,0,40);pf=[(70.,0.)]+[(zp+R-R*np.cos(t),R+R*np.sin(t)) for t in a]+[(zp,130.)];pf=np.array(pf);n=np.r_[[(0.,1.)],np.c_[np.cos(a),-np.sin(a)],[(1.,0.)]];V=[];T=[];N=[]
    for (z,y),(nz,ny) in zip(pf,n):
        for x in (-160,160): V.append((x,y,z));N.append((0,ny,nz))
    for i in range(len(pf)-1): k=2*i;T+=[(k,k+1,k+3),(k,k+3,k+2)]
    q.tri(np.array(V,float),np.array(T),np.array(N,float),(.50,.0095,.0215),'pared');return q
if __name__=='__main__':
    W=int(sys.argv[1]);n=int(sys.argv[2]);H=int(round(W*AL/AN));alto=float(os.environ.get('ALTO','27.6'));cx=float(os.environ.get('CX','-23.6'));cy=float(os.environ.get('CY','12.6'))
    q=[ciclorama()]+canasta_llena();ancho=alto*AN/AL;cam=dict(ojo=(0,24,ZC),mira=(0,24,0),alto=alto,dy=(cy-24)/alto,dx=cx/ancho);b='d/tick'
    escena(q,cam,luces(),AM2,TEX,b+'.bin');A_=traza(b+'.bin',W,H,n,9,1,b+'.raw');D=limpia(A_);np.save(b+'.npy',D.astype('f4'));im=np.clip(revela(D,1.28),0,1);cv2.imwrite(sys.argv[3],(im[...,::-1]*255+.5).astype(np.uint8))
