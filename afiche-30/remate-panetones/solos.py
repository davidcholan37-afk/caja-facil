# hojas sueltas: un panetón por hoja A4 echada, solo con su precio (sin título). Uso: python3 solos.py [prefijo de los precios] → S_<k>.html
import sys,cv2,numpy as np
R='/home/claude/work/remate/';D=R+'../afs/n7/';G='/home/claude/work/logo/gf/ofl/';PP,ES=(sys.argv[1],float(sys.argv[2])) if len(sys.argv)>2 else ('u_',1.2)
RAW={'u_':'z_','k_':'y_'}[PP]
def viva(I): f=I.astype(np.float32)/255*np.array([1.,1.055,1.078]);return ((np.where(f>.94,.94+.06*np.tanh((f-.94)/.06),f))*255+.5).clip(0,255).astype(np.uint8)
def suelto(p):
    im=viva(cv2.imread(D+PP+p+'.png'));h,w=im.shape[:2];A=np.fromfile(D+'d/'+RAW+p+'.raw','f4').reshape(h,w,12);I=np.round(A[...,11]).astype(int);c=w//2;pa=I[2:12,c-20:c+20].ravel();m=(I!=np.bincount(pa).argmax()).astype(np.uint8);n,L,S_,_=cv2.connectedComponentsWithStats(m);m=np.isin(L,[i for i in range(1,n) if S_[i][4]>.004*h*w]).astype(np.float32);z=1.7*1.2/ES if ES<1.9 else 1.5;m=cv2.resize(m,None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC);m=np.clip((cv2.GaussianBlur(m,(0,0),1.3)-.42)/.5,0,1);x=cv2.resize(im,(m.shape[1],m.shape[0]),interpolation=cv2.INTER_CUBIC);cv2.imwrite(R+f'sc{p}.png',np.dstack([x,m*255]).clip(0,255).astype(np.uint8));cv2.imwrite(R+f'sp{p}.png',im);return im
X=dict(gumi=('14b',14,18,712,0,1.),todinnob=('18b',18,26,684,0,1.),blancaflorc=('22b',22,None,700,0,1.1))     # precio, antes, ancho del panetón, y, tamaño del precio (el que no tiene «Antes» llena la hoja)
CSS=lambda AMA:f'''@font-face{{font-family:Arc;src:url('file://{G}archivo/Archivo[wdth,wght].ttf');font-weight:100 900;font-stretch:62% 125%}}
*{{margin:0;box-sizing:border-box}}#t{{position:relative;width:1240px;height:877px;overflow:hidden;background:#C81426;font-family:Arc;white-space:nowrap}}
.c{{position:absolute;left:26px;width:1188px;top:26px;height:821px;background:#fff;overflow:hidden;border-radius:12px;box-shadow:0 4px 10px rgba(60,0,8,.55)}}.c img{{position:absolute;display:block}}
.am{{position:absolute;left:632px;right:0;top:0;bottom:0;background:{AMA};overflow:hidden;box-shadow:0 0 16px rgba(0,0,0,.3)}}.am div{{position:absolute;left:-204px;width:760px;height:896px;bottom:0;background:center/100% 100% no-repeat}}
.an{{position:absolute;left:722px;right:12px;top:30px;text-align:center;font:900 98px/1 Arc;font-stretch:76%;color:#111;letter-spacing:-1.5px}}.an b{{font-weight:900;display:inline-block}}
s{{position:relative;text-decoration:none;color:#111;font-weight:900}}s::after{{content:'';position:absolute;left:-7px;right:-7px;top:1px;bottom:3px;background:linear-gradient(to top right,transparent calc(50% - 5.5px),#D9001B calc(50% - 4.5px),#D9001B calc(50% + 4.5px),transparent calc(50% + 5.5px))}}'''
for k,(p,v,a,W,dy,P) in X.items():
    im=suelto(p);q=im[im.shape[0]//6:im.shape[0]*5//6,-8:].reshape(-1,3).mean(0)[::-1].round().astype(int);AMA='rgb(%d,%d,%d)'%tuple(q);i=cv2.imread(R+f'a_{k}.png',-1);w_,h_=i.shape[1]/2,i.shape[0]/2;e=W/(w_-70);w_*=e;h_*=e
    an=f'<div class=an><b>Antes <s>S/ {a}</s></b></div>' if a else ''
    open(R+f'S_{k}.html','w').write(f'<!doctype html><html lang=es><meta charset=utf8><title>{k}</title><style>{CSS(AMA)}</style><div id=t><div class=c><div class=am><div style="background-image:url(sp{p}.png);left:auto;right:0;width:{760*P:.0f}px;height:{896*P:.0f}px"></div></div>{an}<img src="a_{k}.png" style="width:{w_:.1f}px;left:{8+W/2-w_/2:.1f}px;top:{(821-h_)/2+4+dy:.1f}px"><img src="sc{p}.png" style="width:{760*P:.0f}px;right:0;bottom:0"></div></div>')
