# lector como el láser de la tienda: una línea que cruza las barras, bordes a media altura y anchos relativos (independiente del código de la caja)
import cv2, numpy as np, re, glob, sys
src=open('/home/claude/caja-facil/src/63-sorteo.js',encoding='utf-8').read(); T=re.findall(r'.{6}',re.search(r'const C128 = "(\d+)"',src).group(1)); assert len(T)==106,len(T)
def linea(f,y):
    g=cv2.cvtColor(cv2.imread(f),cv2.COLOR_BGR2GRAY).astype(float); h=g.shape[0]; r=g[int(h*y)]; return np.interp(np.arange(0,len(r)-1,.1),np.arange(len(r)),r)
def lee(r):
    hi,lo=np.percentile(r,92),np.percentile(r,6); b=r<(hi+lo)/2; e=np.flatnonzero(np.diff(b.astype(int)))/10.
    for i0 in range(0,min(12,len(e))):
        w=np.diff(e[i0:]); 
        for n in (11,8):                                    # símbolos antes del final: 11 (cliente) u 8 (talón)
            if len(w)<n*6+7: continue
            out=[]
            for k in range(n):
                s=w[k*6:k*6+6]; m=s/s.sum()*11
                # se compara de borde a borde parecido (no le importa si la tinta se corrió)
                p=[m[j]+m[j+1] for j in range(5)]; best=min(range(106),key=lambda q:sum((p[j]-int(T[q][j])-int(T[q][j+1]))**2 for j in range(5))+.15*sum((m[j]-int(T[q][j]))**2 for j in range(6))); out.append(best)
            z=w[n*6:n*6+7]; z=z/z.sum()*13
            if out[0]!=105 or max(abs(z-np.array([2,3,3,1,1,1,2])))>.9: continue
            if (out[0]+sum(i*v for i,v in enumerate(out[:-1]) ))%103!=out[-1]: continue
            t='';c=True
            for v in out[1:-1]:
                if c and v==100: c=False
                else: t+=f'{v:02d}' if c else chr(v+32)
            return t
    return ''
if __name__=='__main__':
    tot={}
    for f in sorted(glob.glob(sys.argv[1])):
        k=re.search(r'(s[\d.]+_r\d|limpio|mala)',f).group(1); ok=sum(lee(linea(f,y))!='' for y in np.linspace(.3,.75,10)); L={lee(linea(f,y)) for y in np.linspace(.3,.75,10)}-{''}
        tot.setdefault(k,[]).append((f.split('/')[-1].split('_')[0],ok,'/'.join(L)))
    for k,v in tot.items(): print(k,v)
