# ¿qué cambió entre los tickets de antes y los de ahora? debe ser solo el renglón de la clave de la parte del cliente (x 12–480, y 281–331 de cada ticket)
import subprocess,glob,os,cv2,numpy as np
R=200;K=R/254.
for a,f in(('A','real/antes/tickets_con_un_premio.pdf'),('B','real/tickets.pdf')):
    for g in glob.glob(f'/tmp/df{a}-*'): os.remove(g)
    subprocess.run(['pdftoppm','-r',str(R),f,f'/tmp/df{a}'],check=True,stderr=subprocess.DEVNULL)
A=sorted(glob.glob('/tmp/dfA-*'));B=sorted(glob.glob('/tmp/dfB-*'));fuera=0;con=0
for i,(x,y) in enumerate(zip(A,B)):
    p,q=cv2.imread(x),cv2.imread(y);assert p.shape==q.shape;d=(cv2.absdiff(p,q).max(2)>24).astype(np.uint8)
    for j in range(18):
        X,Y=54+j//6*954,51+j%6*333;x0,x1,y0,y1=[round(v*K) for v in(X+12,X+480,Y+281,Y+331)]
        con+=d[y0:y1,x0:x1].any();d[y0:y1,x0:x1]=0
    fuera+=int(d.sum())
print('hojas',len(A),len(B),'· tickets con ese renglón cambiado',con,'· puntos distintos fuera de ese sitio',fuera)
for g in glob.glob('/tmp/df[AB]-*'): os.remove(g)
