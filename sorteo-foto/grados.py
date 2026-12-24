import cv2, numpy as np, os, sys
rng=np.random.default_rng(3); D='/home/claude/work/foto/v/cod/'; os.system(f'mkdir -p {D[:-1]}2')
for k in ('c1','c7','t3','t8'):
    c=cv2.imread(D+k+'_limpio.png')
    for sg in (0.6,0.9,1.2,1.4):
        for ru in (0,6):
            d=cv2.GaussianBlur(c,(0,0),sg); h0,w0=d.shape[:2]; M=cv2.getRotationMatrix2D((w0/2,h0/2),2.2,1); d=cv2.warpAffine(d,M,(w0,h0),borderValue=(255,255,255))
            d=np.clip(d.astype(np.int16)*0.62+70+rng.normal(0,ru or .01,d.shape),0,255).astype(np.uint8); cv2.imwrite(f'{D[:-1]}2/{k}_s{sg}_r{ru}.png',d)
