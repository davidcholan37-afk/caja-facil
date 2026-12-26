# foto para el ticket de Don Lucho: la canasta con sus productos sobre fondo rojo, a la derecha del panel (menos productos y más grandes: el ticket es chico)
from canasta4_n import *
sys.path.insert(0,N3)
from tick import ciclorama,AN,AL
LT=[('avena',428,1352,-6.0,6,6,-3),('tallarin',716,1270,-5.0,4,2,-3),('torta',1532,1284,-5.4,-6,-5,-3),('paneton',1094,1404,-1.6,-9,0,-2),
 ('arroz',362,1580,1.2,8,6,-5),('opal',1496,1534,1.0,-7,-4,-5),
 ('gloria',642,1822,6.6,4,2,-6),('soda',1068,1892,9.2,0,1,-13),('uchucuta',1580,1884,6.2,-8,-5,-8)]
if __name__=='__main__':
    t=time.time();W=int(sys.argv[1]);n=int(sys.argv[2]);H=int(round(W*AL/AN));alto=float(os.environ.get('ALTO','23.7'));cx=float(os.environ.get('CX','-24.2'));cy=float(os.environ.get('CY','14.6'));import canasta4_n as C4;C4.PISO=()
    q=[ciclorama()]+canasta()+productos(LT,S=30.,AG={});ancho=alto*AN/AL;cam=dict(ojo=(0,24,ZC),mira=(0,24,0),alto=alto,dy=(cy-24)/alto,dx=cx/ancho);b='d/tick4'
    escena(q,cam,ES.luces(),ES.AM2,TEX,b+'.bin');A_=traza(b+'.bin',W,H,n,9,1,b+'.raw');D=limpia(A_);np.save(b+'.npy',D.astype('f4'));im=np.clip(revela(D,1.28),0,1);cv2.imwrite(f'{N4}/{sys.argv[3]}',(im[...,::-1]*255+.5).astype(np.uint8));print('%.0f s'%(time.time()-t))
