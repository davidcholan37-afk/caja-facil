# aumenta 4x una foto chica sin que se vea borrosa: lee los pesos (formato ncnn) y los corre con onnxruntime
import numpy as np,struct,re,os,sys,time,cv2,onnxruntime as ort
M='/home/claude/upscayl/upscayl/resources/models/'
def vi(n):
    n&=(1<<64)-1;o=b''
    while True:
        b=n&127;n>>=7;o+=bytes([b|(128 if n else 0)])
        if not n: return o
def F(k,t,d): return vi(k<<3|t)+d
def L(k,d): d=d.encode() if isinstance(d,str) else d;return F(k,2,vi(len(d))+d)
def I(k,n): return F(k,0,vi(n))
def tensor(n,a):
    a=np.asarray(a);t={'float32':1,'int64':7}[str(a.dtype)];return b''.join(I(1,d) for d in a.shape)+I(2,t)+L(8,n)+L(9,a.tobytes())
def at(n,v):
    if isinstance(v,float): return L(1,n)+F(2,5,struct.pack('<f',v))+I(20,1)
    if isinstance(v,int): return L(1,n)+I(3,v)+I(20,2)
    if isinstance(v,str): return L(1,n)+L(4,v)+I(20,3)
    return L(1,n)+b''.join(I(8,x) for x in v)+I(20,7)
def nodo(op,i,o,**k): return b''.join(L(1,x) for x in i)+b''.join(L(2,x) for x in o)+L(4,op)+b''.join(L(5,at(a,v)) for a,v in k.items())
def vinfo(n,sh): return L(1,n)+L(2,L(1,I(1,1)+L(2,b''.join(L(1,I(1,d) if isinstance(d,int) else L(2,d)) for d in sh))))
def convierte(b):
    ls=open(b+'.param').read().split('\n')[2:];B=open(b+'.bin','rb').read();p=0;N=[];W=[];sal=None;ent=None
    def crudo(n):
        nonlocal p;a=np.frombuffer(B,'<f4',n,p);p+=4*n;return a
    def pesos(n):
        nonlocal p;f=struct.unpack_from('<I',B,p)[0];p+=4
        if f==0x01306B47: a=np.frombuffer(B,'<f2',n,p).astype('f4');p+=(2*n+3)//4*4;return a
        assert f==0,hex(f);return crudo(n)
    def ini(n,a): W.append(L(5,tensor(n,a)));return n
    for l in ls:
        t=l.split()
        if not t: continue
        op,nm,ni,no=t[0],t[1],int(t[2]),int(t[3]);i=t[4:4+ni];o=t[4+ni:4+ni+no];q={}
        for x in t[4+ni+no:]: k,v=x.split('=');q[int(k)]=[float(y) for y in v.split(',')]
        g=lambda k,d=0:q.get(k,[d])[0]
        if op=='Input': ent=o[0]
        elif op=='Split':
            for x in o: N.append(nodo('Identity',i,[x]))
        elif op=='Convolution':
            c=int(g(0));kk=int(g(1));n=int(g(6));w=pesos(n).reshape(c,-1,kk,kk);b_=crudo(c);act=int(g(9));s=o[0]+('_c' if act else '');P=int(g(4));N.append(nodo('Conv',[i[0],ini(nm+'w',w.astype('f4')),ini(nm+'b',b_.astype('f4'))],[s],kernel_shape=[kk,kk],pads=[P]*4,strides=[1,1]))
            if act==2: N.append(nodo('LeakyRelu',[s],[o[0]],alpha=float(q[-23310][1])))
            elif act==1: N.append(nodo('Relu',[s],[o[0]]))
            else: assert act==0
        elif op=='PReLU': n=int(g(0));N.append(nodo('PRelu',[i[0],ini(nm+'s',crudo(n).astype('f4').reshape(n,1,1))],o))
        elif op=='ReLU': N.append(nodo('LeakyRelu',i,o,alpha=float(g(0))))
        elif op=='Concat': N.append(nodo('Concat',i,o,axis=1))
        elif op=='Eltwise':
            c=q.get(-23301);j=[]
            for x,k in zip(i,c[1:] if c else [1.]*len(i)):
                if k!=1.: N.append(nodo('Mul',[x,ini(nm+x+'k',np.array([k],'f4'))],[nm+x+'m']));j.append(nm+x+'m')
                else: j.append(x)
            N.append(nodo('Add',j,o))
        elif op=='BinaryOp': 
            oo={0:'Add',1:'Sub',2:'Mul'}[int(g(0))];N.append(nodo(oo,[i[0],ini(nm+'k',np.array([g(2)],'f4'))] if g(1) else i,o))
        elif op=='Interp': N.append(nodo('Resize',[i[0],'',ini(nm+'e',np.array([1,1,g(1),g(2)],'f4'))],o,mode='nearest',coordinate_transformation_mode='asymmetric',nearest_mode='floor'))
        elif op=='PixelShuffle': N.append(nodo('DepthToSpace',i,o,blocksize=int(g(0)),mode='CRD'))
        else: raise SystemExit(op)
        sal=o[0]
    assert p==len(B),(p,len(B))
    G=b''.join(L(1,x) for x in N)+L(2,'g')+b''.join(W)+L(11,vinfo(ent,[1,3,'h','w']))+L(12,vinfo(sal,[1,3,'H','W']));return I(1,8)+L(8,L(1,'')+I(2,13))+L(7,G)
_s={}
def sesion(m):
    if m not in _s:
        f='nit/'+m+'.onnx'
        if not os.path.exists(f): open(f,'wb').write(convierte(M+m))
        o=ort.SessionOptions();o.intra_op_num_threads=2;_s[m]=ort.InferenceSession(f,o,providers=['CPUExecutionProvider'])
    return _s[m]
def nitida(im,m='upscayl-standard-4x',bo=12):
    """im BGR uint8 -> 4x BGR uint8"""
    x=cv2.copyMakeBorder(im,bo,bo,bo,bo,cv2.BORDER_REPLICATE)[...,::-1].astype('f4').transpose(2,0,1)[None]/255;s=sesion(m);y=s.run(None,{s.get_inputs()[0].name:np.ascontiguousarray(x)})[0][0].transpose(1,2,0)[...,::-1];return (np.clip(y[4*bo:-4*bo,4*bo:-4*bo],0,1)*255+.5).astype(np.uint8)
def nitida_t(im,m='upscayl-standard-4x',T=300,o=14):
    """por pedazos, para fotos grandes"""
    H,W=im.shape[:2];r=np.zeros((4*H,4*W,3),np.uint8)
    for y in range(0,H,T):
        for x in range(0,W,T):
            y0,x0=max(0,y-o),max(0,x-o);y1,x1=min(H,y+T+o),min(W,x+T+o);q=nitida(im[y0:y1,x0:x1],m,4);yy,xx=min(T,H-y),min(T,W-x);r[4*y:4*(y+yy),4*x:4*(x+xx)]=q[4*(y-y0):4*(y-y0+yy),4*(x-x0):4*(x-x0+xx)]
    return r
if __name__=='__main__':
    for m in sys.argv[2:]:
        t=time.time();im=cv2.imread(sys.argv[1]);r=(nitida_t if max(im.shape)>500 else nitida)(im,m);cv2.imwrite('nit/'+os.path.basename(sys.argv[1])[:-4]+'_'+m+'.png',r);print(m,r.shape,'%.1f s'%(time.time()-t),flush=True)
