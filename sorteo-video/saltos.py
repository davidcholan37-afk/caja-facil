# busca brincos: cuadros que cambian mucho más que sus vecinos (por zonas), en la parte de la tienda
import subprocess,sys,numpy as np
W,H=270,480
def leer(f):
    p=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'scale={W}:{H}:flags=area','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
    return np.frombuffer(p,np.uint8).reshape(-1,H,W)
base={'e1.mp4':0,'e2n.mp4':12.6,'e2.mp4':12.6,'e3.mp4':23.6,'e4.mp4':35.2,'e1n.mp4':6.0}
for f in sys.argv[1:]:
    a=leer(f).astype(np.int16);n=len(a)
    d=np.abs(np.diff(a,axis=0))[:,246:,:]            # solo la tienda
    d=d[:,:d.shape[1]//18*18,:]
    b=d.reshape(n-1,13,18,15,18).mean(axis=(2,4))     # bloques de 18 px
    out=[]
    for i in range(2,n-3):
        ant=np.maximum(b[i-1],b[i-2]);des=np.maximum(b[i+1],b[i+2])
        s=b[i]-1.6*np.maximum(ant,des)-5
        m=s.max()
        if m>0: r,c=np.unravel_index(s.argmax(),s.shape);out.append((round(float(m),1),round(base.get(f,0)+(i+1)/30,2),int(c*18*4),int((246+r*18)*4)))
    print(f,n,'cuadros');print('  ',sorted(out,key=lambda x:x[1]))
