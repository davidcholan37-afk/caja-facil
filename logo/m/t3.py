# torito final: se dibuja por piezas y se funde en una sola silueta limpia (plancha fina → curvas)
import sys; sys.path[:0]=['/home/claude/work/logo/n']
import numpy as np, cv2, math, json, re
from forja import Plancha,P,svg
def ptos(d,n=40):
    """M/C/L/Z absolutos → polígonos"""
    C=[];c=[];p=None
    for op,a in re.findall(r'([MCLZ])([^MCLZ]*)',d):
        v=[float(x) for x in re.findall(r'-?\d+\.?\d*',a)]
        if op=='M': c=[(v[0],v[1])];p=c[0]
        elif op=='L':
            for i in range(0,len(v),2): c.append((v[i],v[i+1]));p=c[-1]
        elif op=='C':
            for i in range(0,len(v),6):
                a1,a2,b=(v[i],v[i+1]),(v[i+2],v[i+3]),(v[i+4],v[i+5])
                for k in range(1,n+1):
                    u=k/n;c.append(tuple((1-u)**3*p[j]+3*u*(1-u)**2*a1[j]+3*u*u*(1-u)*a2[j]+u**3*b[j] for j in(0,1)))
                p=b
        elif op=='Z': C.append(np.array(c));c=[]
    if c: C.append(np.array(c))
    return C
CU=('M147 47C152 38 162 34 173 36C187 38.6 199 43 210 47.2C221.5 51.2 232 53.5 234.5 63C236.5 71 235.5 80.5 230 86.5C224 92.5 211 93.4 199 92.4'
    'C191.5 94.6 190.4 99.8 194.6 103.6C201.4 108.2 200.8 117 194.4 120.8C201 125.8 199.4 135 192 138C189.4 141.6 187.8 146 187.2 151.5C186.4 163.6 187 176 188 187'
    'L160 187C160 175 158.5 164.5 155.2 157.4C152.6 158.4 150.6 158.8 148.8 159.2C148.8 168 149.6 178 150.4 187L130 187C130.6 177 130.4 170 129.6 162.6C124 163.4 118.6 163.5 113.4 163.2C113.6 171 114.4 179 115.2 187L95 187C95.4 177 95 168.6 93.8 160.8C91.6 160.3 90 159.8 88.6 159.2'
    'C86.4 167 86 177 86 187L58 187C57.6 169.5 52.4 153.5 43.6 140C32.6 123 31 105 36 90C41.5 73.5 57 65 75 65C94 65 106 71.5 120 70C134.5 68 140 58.5 147 47Z')
CUER='M139.5 3.5C132 21 138.5 40 159 43.5C181 47 195.5 31 193.5 9.5C186.5 21 176.5 27.6 164.5 26C152 24.4 143.5 16.8 139.5 3.5Z'
OREJA='M153 48C145 38.5 133.5 35.2 123.5 38.6C128.5 50.6 141 56.6 153 54.4Z'
COLA='M47 91C19 83 9 51 30 38.5C46 29.5 64 41 57 55.5'
COLLAR='M130 60C128.5 97 149 118.5 206 119'
LENG='M221 85C236 90 251 81.5 249.6 65.5C248.4 55 238 51.4 231 56C229.2 57.4 229.8 60.4 232.2 60.7C238.4 60.8 240.6 65.2 239.6 70.2C238 77 230 78.4 221.5 76.4Z'
def off(p,d):
    t=np.gradient(p,axis=0);n=np.c_[-t[:,1],t[:,0]]/np.linalg.norm(t,axis=1)[:,None];return p+n*d
def hace(S=16,sur=5.6,sep=8.6,vueltas=2.45):
    pl=Plancha(0,-6,262,196,S)
    def raya(m,p,g): 
        q=np.c_[p,np.full(len(p),g)];return pl.pincel([tuple(v) for v in q],m,plano=1,ang=0)
    def disco(m,x,y,r): cv2.circle(m,tuple(int(v) for v in pl.px([(x,y)])[0]),int(r*S*256),255,-1,cv2.LINE_8,8);return m
    c=pl.poli(ptos(CU)+[]);c=cv2.max(c,pl.poli(ptos(CUER)));c=cv2.max(c,pl.poli(ptos(OREJA)))
    q=pl.nueva();raya(q,ptos(COLA)[0],9.8);disco(q,53.2,57,8.8);q=pl.redondea(q,0,2.2);c=cv2.max(c,q)
    a=pl.nueva();disco(a,95.5,58.6,16.6);h=pl.nueva();disco(h,95.5,58.6,8.0)
    c=cv2.max(c,a);c[h>0]=0;c=cv2.max(c,cv2.bitwise_and(pl.poli(ptos(CU)),255-0*c)) if False else c
    c=pl.redondea(c,.9,1.1)
    s=pl.nueva();t=np.linspace(0,1,260);an=.15+t*vueltas*2*math.pi;r=1.4+27.4*t;raya(s,np.c_[84+r*np.cos(an),113.5+r*np.sin(an)],sur)
    col=ptos(COLLAR,90)[0];raya(s,off(col,-sep),sur*.94);raya(s,off(col,sep),sur*.94)
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(col,axis=0),axis=1))]
    for u in (.30,.445,.59,.735): i=int(np.searchsorted(L,u*L[-1]));disco(s,*col[i],3.1)
    disco(s,221.5,62.5,3.1);raya(s,ptos('M204 78.6C210.5 81 218 80.6 224.5 77.2')[0],5)
    s=cv2.bitwise_and(s,c)
    oj=pl.nueva();disco(oj,184,58,11.6);bl=pl.nueva();disco(bl,184,58,8.8);pu=pl.nueva();disco(pu,186,57.4,4.7)
    s1=cv2.max(s,cv2.subtract(oj,pu));uno=cv2.subtract(c,s1)
    T=lambda m,sg=.2:pl.trazo(m,.05,sg,mini=1.)
    le=pl.poli(ptos(LENG));fi=pl.engorda(le,2.6)
    ys,xs=np.where(c>0);bx=(xs.min()/S,ys.min()/S-6,xs.max()/S,ys.max()/S-6)
    return dict(cuerpo=T(c),surcos=T(cv2.max(s,oj)),blanco=T(bl),pupila=T(pu),uno=T(uno),lengua=T(le),filo=T(fi),caja=[float(v) for v in bx])
if __name__=='__main__':
    t=hace();json.dump(t,open('toro.json','w'));print(t['caja'],{k:len(v) for k,v in t.items()})
    col=lambda f,le=False:P(t['cuerpo'],'#FFC629')+P(t['surcos'],f)+P(t['blanco'],'#fff')+P(t['pupila'],f)
    B=[('#0B4DA2',col('#0B4DA2',True)),('#0B4DA2',col('#0B4DA2')),('#fff',P(t['uno'],'#C8202B')),('#0B4DA2',P(t['uno'],'#fff'))]
    open('t3.html','w').write('<meta charset=utf8><body style="margin:0;background:#ddd;display:grid;grid-template-columns:1fr 1fr">'+''.join(f'<div style="background:{b};padding:24px"><svg viewBox="0 -4 262 200" width="560" style="display:block">{g}</svg></div>' for b,g in B))
