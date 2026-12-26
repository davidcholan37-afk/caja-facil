# luz de estudio: el blanco del empaque queda blanco y parejo, el negro negro, y se quita el velo de la foto
from tienda import *
import math,reflejos
REF=dict(
torta=dict(q=[(212,332),(1377,228),(1300,1690),(252,1600)],t=(1100,1330),w=[(818,612,8),(1080,618,6),(1000,1335,20),(300,1330,14),(1060,1420,14),(268,1010,8),(700,775,5),(620,650,6),(960,470,5),(1200,470,5)],b=[(760,575,14),(850,470,10),(1040,560,12),(1180,570,12)],W=.74,sat=1.16,g=1.0,an=.26),
pomarola=dict(q=[(116,199),(1175,66),(1240,1722),(352,1760)],t=(1000,1560),tap=.05,w=[(455,400,7),(820,350,7),(815,280,7),(480,345,6),(300,470,10),(900,272,5),(290,560,7),(250,700,6),(560,560,7),(960,400,7),(1060,440,7),(430,780,5),(610,785,5),(890,770,5),(1130,520,8),(400,735,6)],b=[],W=.80,sat=1.12,g=1.),
opal=dict(q=[(20,362),(1200,362),(1145,1846),(95,1866)],t=(1060,1340),w=[(740,840,18),(560,930,12),(470,1190,12),(750,1290,14),(520,1060,14),(1010,900,8),(690,450,8),(930,450,8),(860,1290,10),(1080,1020,7),(960,1360,7),(330,1345,4)],b=[(300,420,20),(130,600,20),(700,770,14),(1100,1150,14),(1180,900,10)],W=.78,sat=1.30,g=1.),
suavitel=dict(q=[(6,0),(1409,0),(1069,1800),(410,1700)],t=(1000,1500),tap=.20,w=[(330,260,10),(720,360,8),(1030,300,8),(1110,400,10),(350,410,8),(870,820,18),(660,1090,5),(560,900,10),(650,1330,6),(460,1000,6),(960,1000,6),(860,680,6)],b=[(380,190,5),(1010,1100,6),(450,1200,5)],W=.80,sat=1.02,g=1.),
uchucuta=dict(q=[(15,78),(1332,82),(1259,1772),(122,1764)],t=(1130,1560),tap=.03,wb=.7,w=[(430,565,8),(530,660,7),(700,740,8),(650,650,6),(830,480,6),(1125,480,5),(400,810,6),(270,760,7),(960,620,6),(1100,680,6),(545,1500,8),(240,1520,6),(760,215,3),(1090,210,3)],b=[(800,250,14),(1150,220,12),(820,420,12),(1180,420,10),(715,330,6)],W=.80,sat=1.08,g=1.),
)
def campo(P,forma,ancho=.38):
    """cuánta luz le cae a cada parte, medida en los blancos: nunca sale de lo medido"""
    H,W=forma;y,x=np.mgrid[0:H:8,0:W:8].astype('f4');n=np.zeros(x.shape,'f4');d=np.full(x.shape,1e-9,'f4');L=np.array([math.log(p[2]@np.array([.2126,.7152,.0722])) for p in P]);me=np.median(L);L=np.clip(L,me-.75,me+.55)
    for (px,py,_),l in zip(P,L): w=np.exp(-((x-px)**2+(y-py)**2)/(2*(ancho*W)**2))+1e-4;n+=w*l;d+=w
    return cv2.resize(np.exp(n/d),(W,H),interpolation=cv2.INTER_LINEAR)
def med(a,p,alto=True):
    x,y,r=p;q=a[max(0,y-r):y+r+1,max(0,x-r):x+r+1].reshape(-1,3);l=q.sum(1);s=q[l>=np.percentile(l,55)] if alto else q[l<=np.percentile(l,50)];return np.median(s,0)
def estudio(k,im=None):
    R=REF[k];a=lin((cv2.imread(f'fo/{k}.png') if im is None else im)[...,::-1].astype('f4')/255);H,W=a.shape[:2]
    n=np.zeros((1,1,3),'f4')
    if R['b']: n=np.median([med(a,p,False) for p in R['b']],0)[None,None].astype('f4')*.80
    P=[(x,y,np.maximum(med(a,(x,y,r))-n[0,0],1e-3)) for x,y,r in R['w']];Q=np.array([p[2] for p in P]);co=np.median(Q/(Q@np.array([.2126,.7152,.0722]))[:,None],0);co=co**R.get('wb',1.)
    w=campo(P,(H,W),R.get('an',.38))**R.get('fu',.9);w=w*np.exp(np.mean([math.log(p[2]@np.array([.2126,.7152,.0722])) for p in P])*(1-R.get('fu',.9)));y=np.clip((a-n)/(w[...,None]*co.astype('f4')),0,None)*R['W']
    l=(y@np.array([.2126,.7152,.0722],'f4'))[...,None];y=np.clip(l+(y-l)*R['sat'],0,None);y=np.where(y>.78,.78+(1-np.exp(-(y-.78)/.18))*.18,y);return y.astype('f4')
def endereza(k,y):
    R=REF[k];w,h=R['t'];tp=R.get('tap',.0)*w/2;D=np.float32([(0,0),(w,0),(w-tp,h),(tp,h)]);M=cv2.getPerspectiveTransform(np.float32(R['q']),D);C=curva(CON[k]);c=cv2.perspectiveTransform(C[None].astype('f8'),M)[0];x0,y0=c.min(0)-40;x1,y1=c.max(0)+40;T=np.array([[1,0,-x0],[0,1,-y0],[0,0,1.]]);c=c-[x0,y0]
    return cv2.warpPerspective(srgb(y).astype('f4'),T@M,(int(x1-x0),int(y1-y0)),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE),c
if __name__=='__main__':
    t=[]
    for k in REF:
        fx=getattr(reflejos,k,None);im,c=endereza(k,estudio(k,fx(cv2.imread(f'fo/{k}.png')) if fx else None));m=np.zeros(im.shape[:2],np.uint8);cv2.fillPoly(m,[np.round(c*16).astype(np.int32)],255,cv2.LINE_AA,4);g=np.clip(im[...,::-1]*255,0,255).astype(np.uint8);cv2.imwrite(f'mk/{k}.png',g);np.save(f'mk/{k}.npy',c);v=(g*(m[...,None]/255.)+235*(1-m[...,None]/255.)).astype(np.uint8);t.append(cv2.resize(v,(int(v.shape[1]*900/v.shape[0]),900),interpolation=cv2.INTER_AREA))
    cv2.imwrite('m4.png',np.hstack(t))
