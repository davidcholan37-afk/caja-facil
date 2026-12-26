# la caja del panetón: medidas sacadas de la foto (cámara + 7 esquinas) y cada cara enderezada
import cv2,numpy as np,math,os
from scipy.optimize import least_squares
E=np.array([(258,858),(812,742),(59,618),(268,193),(748,148),(111,103),(506,78)],float)   # frente-izq abajo, frente-der abajo, atrás-izq abajo, frente-izq arriba, frente-der arriba, atrás-izq arriba, atrás-der arriba
def P3(t,h): return np.array([(-1,0,1),(1,0,1),(-1,0,-1),(-t,h,t),(t,h,t),(-t,h,-t),(t,h,-t)],float)
def cam(p,X):
    f,D,yaw,pit,rol,cx,cy=p;c,s=math.cos(yaw),math.sin(yaw);Q=X@np.array([[c,0,s],[0,1,0],[-s,0,c]]).T;Q=Q-np.array([0,.75,0]);c,s=math.cos(pit),math.sin(pit);Q=Q@np.array([[1,0,0],[0,c,-s],[0,s,c]]).T;c,s=math.cos(rol),math.sin(rol);Q=Q@np.array([[c,-s,0],[s,c,0],[0,0,1]]).T;z=D-Q[:,2];return np.stack([cx+f*Q[:,0]/z,cy-f*Q[:,1]/z],-1)
r=lambda p:(cam(p[2:],P3(p[0],p[1]))-E).ravel();b=None
for yaw in (.3,.5,.7,-.4):
    for D in (4,7,12):
        s=least_squares(r,[.85,1.7,270*D,D,yaw,.3,0,430,470],x_scale=[.1,.2,1000,3,.2,.2,.1,50,50],max_nfev=2000)
        if b is None or s.cost<b.cost: b=s
print('t %.3f h %.3f giro %.1f inclinación %.1f lejos %.1f'%(b.x[0],b.x[1],math.degrees(b.x[4]),math.degrees(b.x[5]),b.x[3]),'error',np.abs(b.fun).max().round(2));t,h=b.x[:2]
if __name__=='__main__':
    f='nit/paneton_upscayl-standard-4x.png';k=4 if os.path.exists(f) else 1;a=cv2.imread(f if k==4 else 'fo/paneton.png')
    if k==4:
        # mismo cuidado con las letras chicas y el color
        from fiel import fiel;a,_=fiel('paneton');cv2.imwrite('nit/paneton_f.png',a)
    G=460;al=math.hypot(h,1-t)   # largo inclinado de la cara
    def cara(q,wa,wb,al,n,ex=(0,0,0,0)):
        """q = esquinas (arriba-izq, arriba-der, abajo-der, abajo-izq); sale un rectángulo que se afina en la malla"""
        W=int(2*G*wb);H=int(G*al);D=np.float32([(W/2-G*wa,0),(W/2+G*wa,0),(W,H),(0,H)]);M=cv2.getPerspectiveTransform(np.float32(q)*k+(k-1)/2,D);i=cv2.warpPerspective(a,M,(W,H),flags=cv2.INTER_AREA if k==4 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);cv2.imwrite(f'mk/pan_{n}.png',i);print(n,i.shape);return i
    A=cara([E[3],E[4],E[1],E[0]],t,1,al,'frente');B=cara([E[5],E[3],E[0],E[2]],t,1,al,'izq');C=cara([E[5],E[6],E[4],E[3]],t,t,2*t,'arriba')
    H=max(x.shape[0] for x in (A,B,C));p=lambda x:cv2.copyMakeBorder(x,0,H-x.shape[0],0,10,cv2.BORDER_CONSTANT);cv2.imwrite('g.png',np.hstack([p(A),p(B),p(C)]))
