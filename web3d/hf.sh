rm -f f/*; node filma.js fotos $1 ${2:-432x540} ${3:-8} 2>&1 | head -8; python3 - ${4:-8} <<'P'
import glob,sys
from PIL import Image
C=int(sys.argv[1]);f=sorted(glob.glob('/home/claude/work/web3d/f/*.jpg'));R=-(-len(f)//C);o=Image.new('RGB',(C*322,R*402),'#777')
for i,p in enumerate(f): o.paste(Image.open(p).resize((318,398)),((i%C)*322,(i//C)*402))
o.save('/home/claude/work/web3d/hf.png')
P
