import glob,os
from PIL import Image,ImageChops
for w in (1024,1366,1920):
    a,b=f'/home/claude/work/vel/cs27/f-{w}-pub',f'/home/claude/work/vel/cs27/f-{w}-n7'
    for f in sorted(glob.glob(a+'/*.png')):
        g=b+'/'+os.path.basename(f)
        if not os.path.exists(g): continue
        x,y=Image.open(f).convert('RGB'),Image.open(g).convert('RGB')
        d=ImageChops.difference(x,y).convert('L').point(lambda v:255 if v>8 else 0); bb=d.getbbox()
        if bb:
            n=sum(1 for v in d.getdata() if v); print(w,os.path.basename(f)[:26],'caja',bb,'puntos',n)
