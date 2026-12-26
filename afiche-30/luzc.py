from cosas import *
import cv2,time
def lz(c,u,w,e,ve=0,a=(0,0,0)):
    c,u,w=[np.asarray(x,float) for x in (c,u,w)];n=np.cross(u,w)
    if np.dot(n,np.asarray(a)-c)<0: u=-u
    return (c,u,w,e,ve)
def estudio(k=1.,ce=(0,12,0)):
    """tres luces de foto de producto: principal suave arriba a la izquierda, relleno a la derecha y contraluz"""
    return [lz((-30,44,36),(11,0,9.2),(0,9,-7.4),(9.6*k,9.2*k,8.6*k),a=ce),lz((40,20,26),(5.5,0,-8.5),(0,11,0),(2.7*k,2.9*k,3.3*k),a=ce),lz((12,36,-40),(15,0,0),(0,8,6),(8.2*k,8.2*k,8.4*k),a=ce),lz((-38,14,-14),(3,0,7),(0,12,0),(3.4*k,3.4*k,3.5*k),a=ce)]
AMB={0:0,1:(.50,.54,.62),4:(.52,.53,.55),7:(.30,.28,.26)}
def tira(P,cam,W,H,spp,sal,luces=None,env=None,reb=5,den=4,exp=1.,papel=None,guarda=None):
    t=time.time();b='d/'+os.path.basename(sal)[:-4];escena(P,cam,luces or estudio(),env or AMB,ruta=b+'.bin');A=traza(b+'.bin',W,H,spp,reb,sal=b+'.raw');D=limpia(A,den) if den else A[...,:3];a=np.clip(A[...,3:4],0,1);im=np.clip(revela(D/np.maximum(a,.02),exp),0,1)
    if guarda: np.savez_compressed(guarda,im=(im*255+.5).astype(np.uint8),a=(a*255+.5).astype(np.uint8))
    f=np.asarray(papel if papel is not None else (1,1,1),float);cv2.imwrite(sal,((im*a+f*(1-a))[...,::-1]*255+.5).astype(np.uint8));print(sal,'%.0f s'%(time.time()-t));return im,a
