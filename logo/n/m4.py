# 4 · El casero
from aprieta import *
from firma import micro
from m3 import cj
import os
C='/home/claude/work/logo/n/cara/'
def busto(alto=210,simple=False):
    """trazos del retrato: tinta y colores planos. Base abajo en y=0, x=0 al centro"""
    z=np.load(C+('simple.npz' if simple else 'final.npz'));t=z['t'];i=np.load(C+'final.npz')['i'];H,W=t.shape;S=H/alto
    pl=Plancha(-W/S/2,-alto,W/S/2,0,S);sg=2.2 if not simple else 5.
    im=(cv2.GaussianBlur((t*255).astype(np.uint8),(0,0),sg)>127).astype(np.uint8)*255
    # corte de abajo: curva suave del pecho
    R=dict(tinta=pl.trazo(im,.045,sg=.10,mini=.5))
    f=lambda *k:pl.trazo((cv2.GaussianBlur((np.isin(i,k)*255).astype(np.uint8),(0,0),3)>110).astype(np.uint8)*255,.08,sg=.12,mini=2)
    R.update(piel=f(1),paja=f(6),camisa=f(8,9,13,5),mandil=f(10),todo=pl.trazo((i>0).astype(np.uint8)*255,.08,sg=.12),alto=alto,ancho=W/S)
    return R
if __name__=='__main__':
    for nom,ej,g,tx,ex in (('alfaslabone',{},.6,'Don Lucho',1),('bevan',{},.4,'Don Lucho',1),('ofl/archivo/Archivo[wdth,wght].ttf',{'wght':900,'wdth':80},1.6,'DON LUCHO',1),('passionone',{},.8,'DON LUCHO',1),('sofiasansextracondensed',{'wght':900},2.6,'DON LUCHO',1.25),('familjengrotesk',{'wght':700},4.2,'DON LUCHO',1),('rubikone',{},.4,'DON LUCHO',.95),('ofl/barlowcondensed/BarlowCondensed-Black.ttf',{},1.8,'DON LUCHO',1.1)): pass
    B=busto();NV='#0B2D6B';h=''
    def color(B,dx=0,dy=0,s=1,tinta=NV,mandil=NV):
        g=P(B['todo'],'#fff')+P(B['piel'],'#F6D3AE')+P(B['paja'],'#F7C548')+P(B['camisa'],'#fff')+P(B['mandil'],mandil)+P(B['tinta'],tinta)
        return f'<g transform="translate({dx} {dy}) scale({s})">{g}</g>'
    w=B['ancho']/2
    h+=svg(color(B),-w,-214,w,4,ex='width=520')
    h+=svg(f'<clipPath id="c"><path d="M-300 -400H300V-84A84 84 0 0 1 -84 -84H-300Z M-84 -84A84 84 0 0 0 84 -84Z"/></clipPath><circle cx="0" cy="-84" r="84" fill="#C8102E"/><g clip-path="url(#c)">{color(B,8,22,.93)}</g>',-100,-190,120,10,ex='width=420')
    h+=svg(P(B['tinta'],'#fff')+'',-w,-214,w,4,NV,ex='width=420')
    open('t14.html','w').write('<meta charset=utf8><body style="margin:20px;background:#fff;display:flex;flex-wrap:wrap;gap:20px;align-items:center">'+h);print(os.path.getsize('t14.html'))
