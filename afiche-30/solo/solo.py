# letrero grande «SORTEO EXCLUSIVO · SOLO PARA CLIENTES» y «NO HABRÁ EXCEPCIONES»: letras corpóreas sobre la pared roja del afiche
import sys,os,time
sys.path[:0]=['/home/claude/work/afs/n5','/home/claude/work/afs/n4','/home/claude/work/afs/n3']
from pide import *
from letras3 import letra3
N6='/home/claude/work/afs/n6'
_p=letra
def letra6(ch,w,sv,sh,H=100,rx=.5,ry=.44,k=.64):
    if ch not in 'LXVHB': return _p(ch,w,sv,sh,H,rx,ry,k)
    h=RO.Hoja_(w,H);g=sh*.98
    if ch=='L': h.mas([(0,0),(sv,0),(sv,H-g),(w,H-g),(w,H),(0,H)])
    if ch=='H': h.mas([(0,0),(sv,0),(sv,H*.5-g*.48),(w-sv,H*.5-g*.48),(w-sv,0),(w,0),(w,H),(w-sv,H),(w-sv,H*.5+g*.48),(sv,H*.5+g*.48),(sv,H),(0,H)])
    if ch=='X': d=sv*1.26;h.mas([(0,0),(d,0),(w,H),(w-d,H)]).mas([(w-d,0),(w,0),(d,H),(0,H)])
    if ch=='V': d=sv*1.12;t=sv*.60;h.mas([(0,0),(d,0),(w/2,H*.735),(w-d,0),(w,0),(w/2+t,H),(w/2-t,H)])
    if ch=='B':
        W1=w*.965;h1=H*.515;y2=H*.485;hb=H-y2;o1=(w*.42,h1*.44);o2=(w*.46,hb*.46)
        h.mas(RO.rr(0,0,W1,h1,(.5,.5),o1,o1,(.5,.5),k)).mas(RO.rr(0,y2,w,H,(.5,.5),o2,o2,(.5,.5),k)).mas([(0,0),(sv,0),(sv,H),(0,H)])
        c=sh*.90;m=H*.5;a1=m-c/2;b0=m+c/2
        for x1,y0,y1 in ((W1-sv,sh*.96,a1),(w-sv,b0,H-sh*.96)): wi=x1-sv;hi=y1-y0;i=(wi*.62,hi*.48);h.menos(RO.rr(sv,y0,x1,y1,(.5,.5),i,i,(.5,.5),k))
    return h
def renglon6(t,w,sv,sh,g,esp=26,pos=None,**kw):
    X=0;L=[];an={'!':sv*1.18,'¡':sv*1.18,'T':w*.92,'S':w*.98,'A':w*1.06,'N':w*1.02,'I':sv,'P':w*.99,'E':w*.92,'K':w*1.03,'L':w*.86,'X':w*1.06,'V':w*1.06};ant='';S=RO.S
    par={('T','A'):-.9,('P','A'):-1.5,('L','O'):-.35,('X','C'):-.55,('R','A'):-.55,('I','V'):.05,('V','O'):-.8,('L','U'):0,('E','X'):-.15,('O','R'):0}
    for ch in t:
        if ch==' ': X+=esp;ant='';continue
        W=an.get(ch,w);X+=g*par.get((ant,ch),0);L.append((ch,X,W));X+=W+g;ant=ch
    tot=X-g;m=8;im=np.zeros((int((100+2*m)*S),int((tot+2*m)*S)+4),np.uint8)
    for ch,x,W in L: a=letra6(ch,W,sv,sh).im;x0=int(round(x*S));im[:a.shape[0],x0:x0+a.shape[1]]=np.maximum(im[:a.shape[0],x0:x0+a.shape[1]],a[:,:im.shape[1]-x0])
    if pos is not None: pos.extend(L)
    d=1.0;dt=lambda q:cv2.distanceTransform(q,cv2.DIST_L2,5);b=(im>127).astype(np.uint8)*255;e=((dt(b)>d*S)*255).astype(np.uint8);b=((dt(255-e)<=d*S)*255).astype(np.uint8)
    return cv2.GaussianBlur(b,(0,0),1.2),tot
ES.renglon=renglon6
BL=(('caraletra',(.90,.90,.89)),('cantoletra',(.78,.78,.78)));OR=(('caraoro',(1.0,.435,.003)),('cantooro',(.80,.27,.002)))
X0,AN=112,2256
def hoja1():
    q=[ES.fondo()];y=128
    for t,a,pr,c,gap in (('SORTEO EXCLUSIVO',(54,20,17.2,7.0),1.35,BL,54),('SOLO PARA',(53,20.5,17,7.0),1.9,BL,54),('CLIENTES',(44.5,18.2,14.6,7.0),2.3,OR,0)):
        p,h=ES.letrero_(t,a,X0,AN,y,-20,pr,*c);q.append(p);print(t,'de',round(y),'a',round(y+h));y+=h+gap
    return q
def hoja3():
    q=[ES.fondo()];y=196;a=(59,21.5,18,7.2);L=[];_,tot=renglon6('NO HABRA',*a,pos=L);p,h=ES.letrero_('NO HABRA',a,X0,AN,y,-20,1.9,*BL);q.append(p);print('NO HABRÁ de',y,'a',round(y+h))
    # la tilde de la última A
    x,yy,u=ES.al_mundo(X0,y,-20+1.9);k=AN*u/tot;_,XA,WA=L[-1];hT=17.5;H=RO.Hoja_(30,hT);H.mas([(9,0),(28,0),(15,hT),(1.5,hT)]);m=cv2.GaussianBlur(H.im,(0,0),1.2);q.append(letra3(m,RO.S,x+(XA+WA*.5-13-8)*k,yy+(hT+5.2+8)*k,k,-20,1.9,*BL))
    y+=h+52;p,h=ES.letrero_('EXCEPCIONES',(48.5,18.6,15.4,6.8),X0,AN,y,-20,2.2,*OR);q.append(p);print('EXCEPCIONES de',round(y),'a',round(y+h));return q
if __name__=='__main__':
    t=time.time();cual,esc,n,sal=sys.argv[1],float(sys.argv[2]),int(sys.argv[3]),sys.argv[4];h_=1728 if cual=='1' else int(os.environ.get('H3','1210'));w_=2480
    q=hoja1() if cual=='1' else hoja3();cam=ES.recorte(0,0,w_,h_);w,h=int(w_*esc),int(h_*esc);b=N6+'/d/'+sal[:-4];escena(q,cam,ES.luces(),ES.AM2,TEX,b+'.bin');print('armado %.0f s'%(time.time()-t),flush=True)
    A_=traza(b+'.bin',w,h,n,7,1,b+'.raw');D=limpia(A_);im=np.clip(revela(D,1.28),0,1);cv2.imwrite(f'{N6}/{sal}',(im[...,::-1]*255+.5).astype(np.uint8));print('%.0f s'%(time.time()-t));os.remove(b+'.bin')
