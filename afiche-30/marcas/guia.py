import cv2,numpy as np,sys
def guia(k,x0,y0,x1,y1,s,paso=50,g=.6,sal='g.png'):
    a=cv2.imread(f'fo/{k}.png') if '/' not in k else cv2.imread(k);a=a[y0:y1,x0:x1];a=cv2.resize(a,None,fx=s,fy=s,interpolation=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC);a=np.clip(255*(a/255.)**g,0,255).astype(np.uint8)
    for x in range((x0+paso-1)//paso*paso,x1,paso):
        q=int((x-x0)*s);a[:,q]=(a[:,q]*.55+np.array([0,255,255])*.45).astype(np.uint8)
        if x%100==0: cv2.putText(a,str(x),(q+2,13),0,.45,(0,0,0),3,cv2.LINE_AA);cv2.putText(a,str(x),(q+2,13),0,.45,(0,255,0),1,cv2.LINE_AA)
    for y in range((y0+paso-1)//paso*paso,y1,paso):
        q=int((y-y0)*s);a[q]=(a[q]*.55+np.array([0,255,255])*.45).astype(np.uint8)
        if y%100==0: cv2.putText(a,str(y),(2,q-3),0,.45,(0,0,0),3,cv2.LINE_AA);cv2.putText(a,str(y),(2,q-3),0,.45,(0,255,0),1,cv2.LINE_AA)
    cv2.imwrite(sal,a)
if __name__=='__main__': guia(sys.argv[1],*map(int,sys.argv[2:6]),float(sys.argv[6]),int(sys.argv[7]) if len(sys.argv)>7 else 50,float(sys.argv[8]) if len(sys.argv)>8 else .6)
