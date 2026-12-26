import sys; sys.path[:0]=['/home/claude/work/logo/v3','/home/claude/work/logo/n','/home/claude/work/logo/m']
from let import *
import cv2
pl,m,c,c0=firma(S=13)
q,g=linea(pl,'MINIMARKET',c0[0]+2,c0[2]+2,c[3]+31,23,dict(wght=900,wdth=118),sk=.18)
print(c,c0)
im=np.full(m.shape+(3,),255,np.float32);a=(m/255.)[...,None];im=im*(1-a)+np.array([43,20,211])*a;b=(q/255.)[...,None];im=im*(1-b)+np.array([58,138,18])*b
cv2.imwrite('ver_firma.jpg',cv2.resize(im.astype(np.uint8),(1500,int(1500*m.shape[0]/m.shape[1])),interpolation=cv2.INTER_AREA),[1,92])
