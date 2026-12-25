# recorta los códigos de barras de la hoja de 18 y los ensucia como una impresora y un lector: python3 cod18.py hoja.pdf
import cv2,numpy as np,subprocess,sys,os,glob
D='v/cod/';os.makedirs(D,exist_ok=True);[os.remove(f) for f in glob.glob(D+'*')]
subprocess.run(['pdftoppm','-r','600','-png',sys.argv[1],'/tmp/cod'],check=True);a=cv2.imread(sorted(glob.glob('/tmp/cod*.png'))[0],0);K=600/254.
rng=np.random.default_rng(3)
for j in range(18):
    X,Y=54+j//6*954,51+j%6*333
    for t,x,y,w,h in(('c',28,241,375.2,36),('t',634,247,272.7,32)):
        q=24;z=a[round((Y+y)*K):round((Y+y+h)*K),round((X+x-q)*K):round((X+x+w+q)*K)]
        cv2.imwrite(f'{D}{t}{j+1:02d}_limpio.png',z)
        for s in(.06,.09,.12):                       # punto del lector o impresión corrida, en milímetros (sigma)
            for r,(gor,rui) in enumerate(((0,4),(1,6))):   # r1: la tinta engorda 0.04 mm por lado
                b=cv2.erode(z,np.ones((3,3),np.uint8)) if gor else z
                g=cv2.GaussianBlur(b.astype(np.float32),(0,0),s*10*K);g=(g*.72+40)+rng.normal(0,rui,g.shape)
                cv2.imwrite(f'{D}{t}{j+1:02d}_s{s}_r{r}.png',np.clip(g,0,255).astype(np.uint8))
print(len(glob.glob(D+'*')),'recortes')
