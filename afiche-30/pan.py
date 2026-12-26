from packs import *
from luzc import *
import sys
im,a=tira([panetonito(s=2)],dict(ojo=(0,26,60),mira=(0,4.9,0),alto=13.2),720,620,int(sys.argv[1]),'pan.png',exp=.95,guarda='pan')
cv2.imwrite('paneton.png',np.dstack([(im[...,::-1]*255+.5).astype(np.uint8),(a*255+.5).astype(np.uint8)]))
