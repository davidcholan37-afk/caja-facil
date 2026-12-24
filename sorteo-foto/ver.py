import sys
from PIL import Image
P=[255,255,255,107,62,18,179,18,31,15,107,60,27,35,64,185,138,30]
im=Image.open(sys.argv[1]); p=Image.frombytes('P',im.size,im.tobytes()); p.putpalette(P+[0]*(768-18)); r=p.convert('RGB'); n=int(sys.argv[3]); r.resize((n,n),Image.LANCZOS).save(sys.argv[2])
