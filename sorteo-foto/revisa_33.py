# revisa los tickets de verdad uno por uno: lee los dos códigos de barras de cada uno en la hoja ya dibujada y los compara con la lista
import json,subprocess,glob,os,sys,cv2,numpy as np
sys.argv=['x'];import laser
D='real/';J=json.load(open(D+'secreto.json'));T=J['t'];K=600/254.;ok=mal=0
for f in glob.glob('/tmp/rw-*.png'): os.remove(f)
subprocess.run(['pdftoppm','-r','600','-gray','g/tickets.pdf','/tmp/rw'],check=True,stderr=subprocess.DEVNULL)
P=sorted(glob.glob('/tmp/rw-*.pgm'));print('hojas',len(P),cv2.imread(P[0],0).shape)
def fila(z,y):
    r=z[int(z.shape[0]*y)].astype(float);return np.interp(np.arange(0,len(r)-1,.1),np.arange(len(r)),r)
for h,f in enumerate(P):
    a=cv2.imread(f,0)
    for j in range(8):
        n=h*8+j
        if n>=len(T): break
        X,Y=54+j//4*1431,51+j%4*499.5;num,cl,ct=T[n]
        for t,x,y,w,hh,es in(('c',42,408,562.8,51,num+cl.replace('-','')),('t',951,370.5,409.05,48,num+ct)):
            q=24;z=a[round((Y+y)*K):round((Y+y+hh)*K),round((X+x-q)*K):round((X+x+w+q)*K)]
            L={laser.lee(fila(z,v)) for v in(.3,.5,.7)}
            if L=={es}: ok+=1
            else: mal+=1;print('MAL',num,t,L,es)
    os.remove(f)
print('códigos iguales a la lista',ok,'· mal',mal);print('números del',T[0][0],'al',T[-1][0],'· claves distintas',len({x[1] for x in T}),'· controles',len({x[0]+x[2] for x in T}))
