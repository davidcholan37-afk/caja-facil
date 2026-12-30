# hoja amarilla sin hora: «SE DA TICKET SOLO POR TIEMPO LIMITADO», con las mismas letras corpóreas. Uso: python3 tiempo.py 2|b escala muestras salida
from solo import *
import solo as SO
_q=SO.letra6
def letra7(ch,w,sv,sh,H=100,rx=.5,ry=.44,k=.64):
    if ch!='M': return _q(ch,w,sv,sh,H,rx,ry,k)
    h=RO.Hoja_(w,H);a=sv*.97;b=sv*1.12;t=sv*.40;h.mas([(0,0),(b,0),(w/2,H*.575),(w-b,0),(w,0),(w,H),(w-a,H),(w-a,H*.37),(w/2+t,H*.90),(w/2-t,H*.90),(a,H*.37),(a,H),(0,H)]);return h
SO.letra6=letra7
def renglon7(t,w,sv,sh,g,esp=26,pos=None,**kw):
    # igual que renglon6, con el ancho de la M
    X=0;L=[];an={'T':w*.92,'S':w*.98,'A':w*1.06,'N':w*1.02,'I':sv,'P':w*.99,'E':w*.92,'K':w*1.03,'L':w*.86,'M':w*1.38};ant='';S=RO.S;par={('T','A'):-.9,('D','A'):-.4,('L','O'):-.35,('P','O'):-.3,('K','E'):-.2,('A','D'):-.3}
    for ch in t:
        if ch==' ': X+=esp;ant='';continue
        W=an.get(ch,w);X+=g*par.get((ant,ch),0);L.append((ch,X,W));X+=W+g;ant=ch
    tot=X-g;m=8;im=np.zeros((int((100+2*m)*S),int((tot+2*m)*S)+4),np.uint8)
    for ch,x,W in L: a=letra7(ch,W,sv,sh).im;x0=int(round(x*S));im[:a.shape[0],x0:x0+a.shape[1]]=np.maximum(im[:a.shape[0],x0:x0+a.shape[1]],a[:,:im.shape[1]-x0])
    d=1.0;dt=lambda q:cv2.distanceTransform(q,cv2.DIST_L2,5);b=(im>127).astype(np.uint8)*255;e=((dt(b)>d*S)*255).astype(np.uint8);b=((dt(255-e)<=d*S)*255).astype(np.uint8)
    return cv2.GaussianBlur(b,(0,0),1.2),tot
ES.renglon=renglon7
mat('mate',.85,.006);mat('mateb',.85,.004)
NG=(('mate',(.0085,.0085,.0095)),('mateb',(.030,.030,.031)));RJ=(('mate',(.56,.0085,.0200)),('mateb',(.30,.005,.012)))
AMA=eval(os.environ.get('AMA','(1.0,.43,.0008)'))
def pared():
    q=Pieza();X,Y=np.meshgrid(np.linspace(-90,90,4),np.linspace(-6,120,4),indexing='ij');q.pon(np.stack([X,Y,0*X-20],-1),AMA,'pared');return q
def armar7(cual):
    q=[pared()];y=126 if cual=='2' else 62
    L=[('SE DA TICKET SOLO POR',(49,19.4,16.6,9.0),.75,RJ,52,27)]+([('TIEMPO',(69,25.5,18.4,11),1.05,NG,56,26),('LIMITADO',(53,21.2,17,10.6),1.05,NG,0,26)] if cual=='2' else [('TIEMPO LIMITADO',(41,16.0,13.4,9.2),.85,NG,0,29)])
    if cual!='2': L[0]=L[0][:4]+(42,24)
    for t,a,pr,c,gap,es in L:
        p,h=ES.letrero_(t,a,X0,AN,y,-20,pr,*c,esp=es);q.append(p);print(t,'de',round(y),'a',round(y+h));y+=h+gap
    return q
if __name__=='__main__':
    t=time.time();cual,esc,n,sal=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4];h_=1728 if cual=='2' else 880;w_=2480
    q=armar7(cual);cam=ES.recorte(0,0,w_,h_);w,h=int(w_*esc),int(h_*esc);b=N6+'/d/'+sal[:-4];escena(q,cam,ES.luces(),ES.AM2,TEX,b+'.bin');print('armado %.0f s'%(time.time()-t),flush=True)
    A_=traza(b+'.bin',w,h,n,7,1,b+'.raw');D=limpia(A_);im=np.clip(revela(D,float(os.environ.get('EX','1.75'))),0,1);cv2.imwrite(f'{N6}/{sal}',(im[...,::-1]*255+.5).astype(np.uint8));print('%.0f s'%(time.time()-t));os.remove(b+'.bin')
