# los logos 7 y 2 mejorados: letras rojas sueltas + MINIMARKET verde a todo el ancho + figura en 3D (canasta o bolsa)
import sys,os,json,base64; sys.path[:0]=['/home/claude/work/logo/v3','/home/claude/work/logo/n','/home/claude/work/logo/m']
from let import *
A='/home/claude/work/logo/v3/trazos_v3.json'
RO='#D3142B';VD='#128A3A'
# medidas en unidades de letra (mayúscula = 100). fig: alto de la figura, base, aire con la letra
LO={7:dict(alto=158,base=111,aire=9,y=149,mh=32,ej=dict(wght=900,wdth=125),sk=0,ini=.10),2:dict(alto=184,base=128,aire=-9,y=176,mh=30,ej=dict(wght=900,wdth=125),sk=.20,ini=.10)}
def saca():
    T={};d,xf=siete();T['7']=dict(let=d,caja=(0,0,xf,100));pl,m,c,c0=firma(S=13);T['2']=dict(let=pl.trazo(m,.05),caja=tuple(float(v) for v in c));json.dump(T,open(A,'w'))
def figu(n,vivo=1.10):
    """figura recortada, con fondo transparente: (dirección de datos, ancho/alto)"""
    q=f'fig_{n}.png'
    if not os.path.exists(q) or os.path.getmtime(q)<os.path.getmtime(n+'.npz'):
        z=np.load(n+'.npz');im=z['im'].astype(np.float32)/255;a=z['a'];a=a[...,0] if a.ndim==3 else a;l=(im@np.array([.299,.587,.114],np.float32))[...,None];im=np.clip(l+(im-l)*vivo,0,1);im=np.clip(im+.045*np.sin((im-.5)*2*np.pi)*.9,0,1)
        ys,xs=np.where(a>10);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1;im=im[y0:y1,x0:x1];a=a[y0:y1,x0:x1];cv2.imwrite(q,np.dstack([(im[...,::-1]*255+.5).astype(np.uint8),a]))
    f=cv2.imread(q,cv2.IMREAD_UNCHANGED);return 'data:image/png;base64,'+base64.b64encode(open(q,'rb').read()).decode(),f.shape[1]/f.shape[0]
def rec3(d,col,lado,n=16,dx=.62,dy=.50):
    """letra con grosor: capas hacia abajo a la derecha, de oscuro a menos oscuro, y la cara encima"""
    h=lambda c:np.array([int(c[i:i+2],16) for i in (1,3,5)],float);a,b=h(lado[0]),h(lado[1]);o=''
    for i in range(n,0,-1): c=a+(b-a)*(1-i/n);o+=f'<path transform="translate({i*dx:.2f} {i*dy:.2f})" fill="rgb({c[0]:.0f},{c[1]:.0f},{c[2]:.0f})" fill-rule="evenodd" d="{d}"/>'
    return o+P(d,col)
def marca(n,fig=None,v='color',mini=True):
    """grupo svg y su caja"""
    if not os.path.exists(A): saca()
    T=json.load(open(A))[str(n)];L=LO[n];fig=fig or {7:'canasta',2:'bolsa'}[n];u,r=figu(fig);al=L['alto']*(1.0 if (n,fig) in ((7,'canasta'),(2,'bolsa')) else {(7,'bolsa7'):1.17,(2,'canasta'):.93}[(n,fig)]);w=al*r;c=T['caja'];x1=c[0]-(4 if (n,fig)==(2,'canasta') else L['aire']);x0=x1-w;y1=L['base'] if mini else 100+ (al-100)*.10;y0=y1-al
    pl=Plancha(x0-20,-60,c[2]+20,210,13)
    im=f'<image x="{x0:.2f}" y="{y0:.2f}" width="{w:.2f}" height="{al:.2f}" href="{u}" preserveAspectRatio="none"/>'
    q=''
    if mini:
        m,g=linea(pl,'MINIMARKET',x0+w*L['ini'],c[2]-(0 if n==7 else 6),L['y'],L['mh'],L['ej'],sk=L['sk']);q=pl.trazo(m,.04)
    if v=='color': g=(P(q,VD) if q else '')+P(T['let'],RO)
    if v=='3d': g=(rec3(q,'#17A046',('#07401B','#0B5C28'),8,.55,.44) if q else '')+rec3(T['let'],'#E11A2F',('#5E0711','#970E1E'),12,.58,.46)
    if v=='uno': g=(P(q,RO) if q else '')+P(T['let'],RO)
    yb=max(L['y'] if mini else 0,y1,c[3]);return im+g,(x0,min(y0,c[1]),c[2]+(12 if v=='3d' else 0),yb+(9 if v=='3d' else 0))
def dib(t,m=6,fondo=None,ex=''): g,a=t;return svg(g,a[0]-m,a[1]-m,a[2]+m,a[3]+m,fondo,ex)
if __name__=='__main__':
    saca()
    h=''.join(f'<div style="width:1240px;padding:30px 60px;background:{b}">{dib(marca(n,f_,v),ex="width=100%")}</div>' for n in (7,2) for f_,v,b in ((None,'color','#fff'),({7:'bolsa7',2:'canasta'}[n],'3d','#F4F7FC')))
    open('mm.html','w').write('<meta charset=utf8><body style="margin:0;background:#fff">'+h)
