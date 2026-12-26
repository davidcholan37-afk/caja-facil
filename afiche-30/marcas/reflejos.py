# reflejos del plástico que tapaban letras en las fotos de la tienda: se quitan antes de dar la luz de estudio
import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
def md(a,x,y,r=5): return np.median(a[y-r:y+r+1,x-r:x+r+1].reshape(-1,3),0)
def capa(a,f,c,bl=.7):
    """f dibuja en una capa 4x; c = color"""
    H,W=a.shape[:2];x0,y0,x1,y1=f[0];k=4;m=np.zeros(((y1-y0)*k,(x1-x0)*k),np.uint8);f[1](m,lambda P:np.round((np.array(P,float)-[x0,y0])*k).astype(np.int32),k);m=cv2.resize(m,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA).astype('f4')/255;m=cv2.GaussianBlur(m,(0,0),bl)[...,None];q=a[y0:y1,x0:x1];a[y0:y1,x0:x1]=q*(1-m)+np.asarray(c,'f4')*m
def suavitel(a):
    a=a.astype('f4');mg=md(a,620,250,4);bl=md(a,420,290,8)
    capa(a,((425,232,500,362),lambda m,P,k:cv2.fillPoly(m,[P([(431,253.5),(452,245),(476.5,242),(476.5,351),(456,353.5),(455,272),(439,275)])],255,cv2.LINE_AA)),mg,1.)
    capa(a,((478,364,522,418),lambda m,P,k:cv2.rectangle(m,(0,0),(200,240),255,-1)),bl,3.)
    capa(a,((474,360,526,420),lambda m,P,k:cv2.polylines(m,[P([(511,379),(506,375),(499.5,374),(492,377.5),(488,384),(487,391.5),(488.5,399),(493,405),(500,407.5),(507,406),(511.5,402),(512,393),(502,393.5)])],False,255,int(8*k),cv2.LINE_AA)),mg,.9);return np.clip(a,0,255).astype(np.uint8)
def torta(a):
    a=a.astype('f4');s=a.copy();H,W=a.shape[:2];w=np.percentile(a[745:785,664:676].reshape(-1,3),75,axis=0);n1=md(a,560,665,6);n2=md(a,760,700,8);n3=md(a,745,865,8);nz=(n1+n2+n3)/3;na=n1*.35+n2*.65
    # fondo azul parejo bajo el reflejo
    capa(a,((392,690,712,900),lambda m,P,k:cv2.fillPoly(m,[P([(499,738),(607,738),(606,795),(686,797),(686,880),(560,877),(452,873),(430,875),(416,866),(410,848),(410,795),(499,793)])],255,cv2.LINE_AA)),nz,5.)
    bla=w
    # «a» igual a la última de la palabra, y «n» y «c» completadas por sus bordes
    q=s[744:795,606:646].copy();y0,x0=741,496;L=q.mean(2);m=np.clip((L-(nz.mean()+20))/(bla.mean()-nz.mean()-35),0,1)[...,None];r=a[y0:y0+q.shape[0],x0:x0+q.shape[1]];a[y0:y0+q.shape[0],x0:x0+q.shape[1]]=r*(1-m)+bla*m
    def ene(m,P,k):
        for p in ([(536,757.5),(552,752),(552,760),(543,760)],[(543,756),(552,754),(552,788),(543,788)],[(536,785.5),(557,785.5),(557,788.5),(536,788.5)],[(561.5,761),(570.5,763),(570.5,788),(561.5,788)],[(556.5,785.5),(575,785.5),(575,788.5),(556.5,788.5)],[(551,763),(554,757),(559,753.4),(564,753.2),(568.5,756),(570.5,763),(570.5,768),(561.5,768),(561,761.5),(559,759.6),(556,760.5),(551,767)]): cv2.fillPoly(m,[P(p)],255,cv2.LINE_AA)
    capa(a,((530,746,580,794),ene),bla,.7)
    def ce(m,P,k): cv2.fillPoly(m,[P([(603.5,781),(599,787),(592,789.6),(584,788),(578,782),(576,772),(577,763),(581.5,756.5),(588,753.4),(595,753.6),(600.5,756.5),(602.4,761),(600,765),(596,765.4),(593.2,762.4),(593.6,758),(590.8,756.8),(587.8,759.8),(586.2,766),(586.2,774),(588,781),(592.4,784.4),(597.4,783.4),(601.6,779.4)])],255,cv2.LINE_AA)
    capa(a,((570,746,610,796),ce),bla,.7)
    # rayitas, PREMEZCLA y el filo blanco y naranja de la esquina
    capa(a,((430,820,520,842),lambda m,P,k:cv2.fillPoly(m,[P([(437,829.5),(516,831),(516,834),(437,832.5)])],255,cv2.LINE_AA)),bla,.7)
    k=6;im=Image.new('L',(190*k,30*k),0);f=ImageFont.truetype('/home/claude/work/logo/gf/ofl/figtree/Figtree[wght].ttf',int(25*k));f.set_variation_by_axes([600]);d=ImageDraw.Draw(im);t='PREMEZCLA';wd=d.textlength(t,font=f);d.text((0,15*k),t,font=f,fill=255,anchor='lm');im=im.crop((0,0,int(wd)+2*k,30*k)).resize((128,30),Image.LANCZOS);m=np.array(im).astype('f4')[...,None]/255;y0,x0=820,549;a[y0:y0+30,x0:x0+128]=a[y0:y0+30,x0:x0+128]*(1-m)+bla*m
    nar=np.median(np.vstack([s[700:760,399:403].reshape(-1,3),s[672:676,430:500].reshape(-1,3)]),0);B=[(406,700),(405.5,790),(406,846),(411,863),(422,873),(440,877),(560,881),(700,886)]
    from tienda import curva
    capa(a,((394,780,720,906),lambda m,P,k:cv2.polylines(m,[P([(398.5,780),(398.5,846),(404,867),(418,881),(440,885.5),(560,889),(720,894.5)])],False,255,int(8.5*k),cv2.LINE_AA)),nar,.8)
    capa(a,((394,780,720,900),lambda m,P,k:cv2.polylines(m,[P([(405.5,780),(405.8,846),(411,862),(422,873),(440,877.5),(560,881),(720,886.5)])],False,255,int(6*k),cv2.LINE_AA)),bla,.8);return np.clip(a,0,255).astype(np.uint8)
if __name__=='__main__':
    a=torta(cv2.imread('fo/torta.png'));b=suavitel(cv2.imread('fo/suavitel.png'));g=lambda q:np.clip(255*(q/255.)**.8,0,255).astype(np.uint8);x=cv2.resize(g(a[580:920,380:880]),None,fx=2.4,fy=2.4,interpolation=cv2.INTER_CUBIC);y=cv2.resize(g(b[200:430,330:730]),None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC);h=max(x.shape[0],y.shape[0]);p=lambda q:cv2.copyMakeBorder(q,0,h-q.shape[0],0,8,cv2.BORDER_CONSTANT);cv2.imwrite('g.png',np.hstack([p(x),p(y)]))
