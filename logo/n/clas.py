from aprieta import *
def tramos(F,n,y):
    """tramos negros del glifo a la altura y"""
    xs=[]
    for c in contornos(F,n,16):
        a=c;b=np.roll(c,-1,0);m=((a[:,1]<=y)&(b[:,1]>y))|((b[:,1]<=y)&(a[:,1]>y))
        if m.any(): xs+=list(a[m,0]+(y-a[m,1])/(b[m,1]-a[m,1])*(b[m,0]-a[m,0]))
    xs=sorted(xs);return [(xs[i],xs[i+1]) for i in range(0,len(xs)-1,2)]
def clasico(nom,ej,g,lead=88,gap=2.2,ry=None,S=12,ver=0,ex1=None):
    F=fuente(nom,**ej)
    b=junta(F,'Lucho',gap+2*g)
    hx=dict((c,x) for c,x in b)['h'];hs=tramos(F,'h',45)[0];hL,hR=hx+hs[0],hx+hs[1]
    a=junta(F,'Don',gap+2*g)
    ns=tramos(F,'n',84)[-1]
    nx=a[-1][1];d=(hL+hR)/2-(nx+(ns[0]+ns[1])/2)
    # reparte la diferencia entre D-o y o-n
    if ver: print(nom,'diferencia n-h',round(d,2),'palo h',hs,'palo n',ns)
    a=[a[0],(a[1][0],a[1][1]+d/2),(a[2][0],a[2][1]+d)]
    ds=tramos(F,'D',50)[0];ls=tramos(F,'L',50)[0]
    pl=Plancha(-25,-35,460,230,S);m=pon(pl,F,a);m=pon(pl,F,b,y=lead,m=m)
    m=pl.engorda(m,g)
    return pl,m,dict(a=a,b=b,hL=hL-g,hR=hR+g,dL=a[0][1]+ds[0]-g,dR=a[0][1]+ds[1]+g,lL=b[0][1]+ls[0]-g,lR=b[0][1]+ls[1]+g,lead=lead,g=g,F=F,nR=a[2][1]+ns[1]+g,nL=a[2][1]+ns[0]-g)
def rect(pl,m,x0,y0,x1,y1,v=255):
    p=pl.px([(x0,y0),(x1,y0),(x1,y1),(x0,y1)]);cv2.fillPoly(m,[p],v,cv2.LINE_8,8);return m
if __name__=='__main__':
    h=''
    for nom,ej,g,lead in (('corben',{},4,88),('caprasimo',{},.5,88),('ibarrarealnova',{'wght':700},4.2,88),('youngserif',{},3.2,88),('yesevaone',{},2.4,88),('domine',{'wght':700},4,88)):
        pl,m,k=clasico(nom,ej,g,lead,ver=1)
        m2=m.copy()
        # palo compartido D-L
        rect(pl,m2,min(k['dL'],k['lL']),60,max(k['dR'],k['lR']),lead+40)
        # palo compartido n-h
        rect(pl,m2,(k['nL']+k['hL'])/2,80,(k['nR']+k['hR'])/2,lead+40)
        for mm in (m,m2):
            q=pl.redondea(mm,.9,1.6);x0,y0,x1,y1=hueco(q)
            h+=f'<div style="padding:4px 10px"><small style="display:block">{nom} +{g}</small>'+svg(P(pl.trazo(q,.06),'#C8102E'),-15,-25,x1/12-15,lead+122,ex='style="height:300px;display:block"')+'</div>'
    open('t6.html','w').write('<meta charset=utf8><body style="margin:0;background:#fff;display:grid;grid-template-columns:repeat(4,1fr);font:11px Arial">'+h)
