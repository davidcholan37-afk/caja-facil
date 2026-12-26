# vuelve a revelar las dos fachadas dándole un poco más de luz a la figura (sin volver a calcular)
from sign import *
FIG=('piel','cera','naranja','mate','hoja','tallo','uva','pepa','pulpa','pan','mimbre','papel','loza','platano','cascara')
for n,g_ in ((7,1.14),(2,1.36)):
    ps,g=letrero(n,CAM['ojo']);nom=sorted({q[4] for p in [base()]+ps for q in p.m});w,h=1440,1580;A=np.fromfile(f'd/s{n}.raw','f4').reshape(h,w,12);D=np.load(f'd/s{n}.npy')
    m=np.isin(A[...,11].astype(int),[nom.index(x) for x in FIG if x in nom]).astype(np.float32);m=cv2.GaussianBlur(m,(0,0),.7)[...,None];D=D*(1+(g_-1)*m)
    D=D*np.array([1.035,1.0,.945]);im=foto(np.clip(revela(D,EXP),0,1));cv2.imwrite(f'calle{n}b.png',(im[...,::-1]*255+.5).astype(np.uint8));print(n,float(m.mean()))
