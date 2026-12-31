# títulos inflados «¡GANADORES!» y «¡FELICIDADES!» para las fotos del estado (la misma letra 3D del letrero)
# Uso: python3 titulo.py escala muestras salida.png
from real import *
def palabra1(txt,x0,x1,T,B,sep):
    from PIL import Image,ImageDraw,ImageFont
    ft=ImageFont.truetype(L4.F['lilita'],1400);G=[]
    for c in txt:
        b=ft.getbbox(c);m=Image.new('L',(b[2]-b[0]+40,2400),0);ImageDraw.Draw(m).text((20-b[0],300),c,font=ft,fill=255);G.append(np.array(m)[:,20:-20])
    f=np.max([g.max(1) for g,c in zip(G,txt) if c not in '¡!'],0);y=np.where(f>128)[0];h=y[-1]+1-y[0];L=[]
    for g,c in zip(G,txt):
        if c in '¡!': r=np.where(g.max(1)>128)[0];g=cv2.resize(g[r[0]:r[-1]+1],(g.shape[1],h),interpolation=cv2.INTER_AREA)
        else: g=g[y[0]:y[-1]+1]
        L.append(g)
    k=(x1-x0-sep*(len(L)-1))/sum(g.shape[1] for g in L);M=np.zeros((h,2480*3),np.uint8);x=x0
    for g in L:
        w=g.shape[1]*k;a,b=round(x*3),round((x+w)*3);M[:,a:b]=np.maximum(M[:,a:b],cv2.resize(g,(b-a,h),interpolation=cv2.INTER_AREA));x+=w+sep
    W,H=int(2480*E_),int(1717*E_);X,Y=np.meshgrid((np.arange(W)+.5)/E_,(np.arange(H)+.5)/E_);t,b=T(X),B(X);v=(Y-t)/(b-t);print(txt,'alto natural',round(h*k),'-> usado',round(float((b-t).mean())));return cv2.remap(M,(X*3-.5).astype(np.float32),(v*h-.5).astype(np.float32),cv2.INTER_LINEAR,borderValue=0).astype(np.float32)/255
arco=lambda c,o:(lambda X:c+(o-c)*((X-1240)/1136)**2);PAL=[('¡GANADORES!',arco(300,338),arco(690,690)),('¡FELICIDADES!',arco(1010,1048),arco(1400,1400))]
def capasT(R1=27,R2=9,C=20):
    S=[]
    for t,T,B in PAL:
        m=palabra1(t,112,2368,T,B,13);out,_=L4.dist(m);q=(out<R1+C).astype(np.uint8);q[0]=0;q[-1]=0;din=cv2.distanceTransform(q,cv2.DIST_L2,5)/E_;p1=L4.tapa(np.clip((din-C)*E_+.5,0,1).astype(np.float32));o1=cv2.distanceTransform((p1<.5).astype(np.uint8),cv2.DIST_L2,5)/E_;S.append((m,p1,L4.tapa(np.where(o1<=0,1.,np.clip((R2-o1)*E_+.5,0,1)).astype(np.float32))))
    return S
RR=(40,28)
if __name__=='__main__':
    t=time.time();esc,n,sal=float(sys.argv[1]),int(sys.argv[2]),sys.argv[3];w_,h_=2480,1717;f=ES.fondo();f.m=f.m[1:];y=lambda a:a-DY_;q=[rayos('rjS',1240,y(1900),(224,24,38),(166,10,26),30,luz=((255,92,30),1250,.62),giro=.05),f]
    for (m,p1,pl),(tx,T,B) in zip(capasT(),PAL):
        y0,y1=float(T(1240)),float(B(1240));am=lambda X,Y,y0=y0,y1=y1:np.stack([np.ones_like(X),.53-.27*np.clip((Y-y0-.3*(y1-y0))/(.7*(y1-y0)),0,1)**1.3,.004+0*X],-1)
        q.append(inflada(pl,1.9,('filo',(.92,.92,.92)),('azulc',(.006,.035,.30)),6,4,paso=3.));q.append(inflada(p1,2.12,('azul',(.006,.050,.42)),('azulc',(.006,.04,.32)),8,6,paso=3.));q.append(inflada(m,3.6,('bril',am),('brib',(.80,.20,.002)),*RR,paso=2.))
    cam=ES.recorte(0,-DY_,w_,h_);w,h=int(w_*esc),int(h_*esc);b=N7+'/d/'+sal[:-4];escena(q,cam,ES.luces(),ES.AM2,TEX,b+'.bin');print('armado %.0f s'%(time.time()-t),flush=True);A_=traza(b+'.bin',w,h,n,7,1,b+'.raw');D=limpia(A_);im=np.clip(revela(D,1.34),0,1);cv2.imwrite(f'{N7}/{sal}',(im[...,::-1]*255+.5).astype(np.uint8));print('%.0f s'%(time.time()-t),w,h);os.remove(b+'.bin')
