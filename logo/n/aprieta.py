from forja import *
# junta letras hasta que casi se toquen (como la fotocomposición de los 70): distancia mínima "gap" entre siluetas
def perfiles(F,n,ys,ex=1,sk=0):
    C=contornos(F,n,10);L=np.full(len(ys),np.nan);R=L.copy()
    segs=[]
    for c in C:
        q=c.copy();q[:,0]=(q[:,0]+sk*(100-q[:,1]))*ex;segs.append((q,np.roll(q,-1,0)))
    for i,y in enumerate(ys):
        xs=[]
        for a,b in segs:
            m=((a[:,1]<=y)&(b[:,1]>y))|((b[:,1]<=y)&(a[:,1]>y))
            if m.any(): xs+=list(a[m,0]+(y-a[m,1])/(b[m,1]-a[m,1])*(b[m,0]-a[m,0]))
        if xs: L[i]=min(xs);R[i]=max(xs)
    return L,R
def junta(F,txt,gap=3,ex=1,sk=0,vent=6,esp=26,x=0,pares={}):
    """devuelve [(letra,x)]; vent = cuánto mira arriba y abajo para medir la distancia"""
    ys=np.arange(-45,150,1.5);o=[];ant=None
    for i,ch in enumerate(txt):
        if ch==' ': x+=esp;esp_=True;continue
        L,R=perfiles(F,ch,ys,ex,sk)
        if ant is None: x0=x-np.nanmin(L)
        else:
            La,Ra=ant;k=int(vent/1.5);RR=np.array([np.nanmax(np.r_[Ra[max(0,j-k):j+k+1],-1e9]) for j in range(len(ys))])
            d=L-RR;d=d[~np.isnan(d)&(d<1e8)];x0=xa+gap-d.min()+(esp if txt[i-1]==' ' else 0)+pares.get(txt[max(0,i-1):i+1],0)
        o.append((ch,x0));xa=x0;ant=(L,R)
    return o
def pon(pl,F,o,y=0,ex=1,ey=None,sk=0,m=None):
    for ch,x in o: m=pl.letra(F,ch,x,y,ex,ey,sk,m)
    return m
def prueba(fs,out,txt='Don Lucho',g=1.2,gap=3,rf=.9,rd=.9,sk=0,esp=24,cols=3,w=1650):
    h=''
    for f in fs:
        nom,ej=(f if isinstance(f,tuple) else (f,{}));ej=dict(ej);gg=ej.pop('g',g);ga=ej.pop('gap',gap);s2=ej.pop('sk',sk)
        try: F=fuente(nom,**ej)
        except Exception as e: print('falla',nom,e);continue
        o=junta(F,txt,ga+2*gg,sk=s2,esp=esp);xm=o[-1][1]+130
        pl=Plancha(-25,-30,xm,150,7);m=pon(pl,F,o,sk=s2);m=pl.engorda(m,gg);m=pl.redondea(m,rf,rd);x0,y0,x1,y1=hueco(m);x1=x1/7-25
        h+=f'<div style="padding:4px 10px;"><small style="display:block">{nom.split("/")[-1]} {ej} +{gg}</small>'+svg(P(pl.trazo(m,.09),'#C8102E'),-10,-30,max(x1+10,300),145,ex=f'style="height:118px;display:block"')+'</div>'
    open(out+'.html','w').write(f'<meta charset=utf8><body style="margin:0;background:#fff;display:grid;grid-template-columns:repeat({cols},1fr);font:11px Arial">'+h)
