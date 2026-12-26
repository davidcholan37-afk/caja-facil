import numpy as np
def proy(P,cam,W=1440,H=1580):
    e=np.array(cam['ojo'],float);c=np.array(cam['mira'],float);f=c-e;D=np.linalg.norm(f);f/=D;x=np.cross(f,[0,1,0]);x/=np.linalg.norm(x);y=np.cross(x,f);v=np.asarray(P,float)-e;z=v@f
    u=(v@x)/z*D;w=(v@y)/z*D;return np.stack([(u/(cam['alto']*W/H)+.5)*W,(.5-w/cam['alto'])*H],-1)
if __name__=='__main__':
    for ojo in ((33,13.5,86),(36,12,80),(30,12,90)):
        for mx,my,al in ((1.5,33,66),(2.5,33,64)):
            cam=dict(ojo=ojo,mira=(mx,my,0),alto=al);print(ojo,mx,my,al);print('  letrero',np.round(proy([(-24.6,48,0),(25.9,48,0),(-24.6,34.5,0),(25.9,34.5,0)],cam)).tolist(),'cornisa',np.round(proy([(-40,61,4),(40,61,4)],cam)).tolist(),'faja',np.round(proy([(-30,28,3),(30,28,3),(-30,22.2,3),(30,22.2,3)],cam)).tolist(),'puerta',np.round(proy([(-21,0,-8),(21,0,-8)],cam)).tolist())
