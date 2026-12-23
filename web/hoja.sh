TAG=$1 node cap.js 2>&1 | grep -v "proxy\|accounts\|llowed\|README\|google\|officially"; python3 - $1 <<'P'
import sys
from PIL import Image
t=sys.argv[1]
for w,h,s,o_ in ((390,3000,.667,'m'),(1366,2700,.667,'d')):
    m=Image.open(f'{t}_{w}.png').convert('RGB'); W,H=m.size; n=-(-H//h); o=Image.new('RGB',((W+20)*n,h),'#888')
    for i in range(n): o.paste(m.crop((0,i*h,W,min(H,(i+1)*h))),(i*(W+20),0))
    o.resize((int(o.width*s),int(h*s))).save(f'{t}_{o_}.png')
P
