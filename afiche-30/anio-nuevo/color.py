# aviva el dorado y blanquea el blanco. Uso: python3 color.py entra.png sale.png
import sys,cv2,numpy as np
a=cv2.imread(sys.argv[1]).astype(np.float32)/255;h=cv2.cvtColor(a,cv2.COLOR_BGR2HSV);H,S,V=h[...,0],h[...,1],h[...,2]
ss=lambda x,p,q:(lambda t:t*t*(3-2*t))(np.clip((x-p)/(q-p),0,1))
g=ss(H,18,32)*(1-ss(H,60,72))*ss(S,.22,.42);g=cv2.GaussianBlur(g,(0,0),.8)
H2=H*(1-.35*g)+44*.35*g;V2=V**(1-.30*g);S2=np.clip(S*(1+.14*g),0,1)
b=(1-ss(S,.06,.16))*ss(V,.62,.84);V2=np.clip(V2*(1+.055*b),0,1)
r=cv2.cvtColor(np.dstack([H2,S2,V2]).astype(np.float32),cv2.COLOR_HSV2BGR);cv2.imwrite(sys.argv[2],np.clip(r*255+.5,0,255).astype(np.uint8))
