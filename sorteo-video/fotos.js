// node fotos.js 1,2,3 [escala] [muestras] → f/00.jpg… y una hoja
const {abre}=require('./nav.js');const fs=require('fs');const {execSync}=require('child_process');const [,,A,es,n,solo]=process.argv;(async()=>{const {b,p}=await abre('film.html');await p.evaluate(e=>prepara(e),+(es||.5));const ts=A.split(',').map(Number);execSync('rm -f f/m_*.jpg');let i=0;for(const t of ts){const u=await p.evaluate(([t,n,s])=>{mundo(t);E.suma(0,n,n);E.sale();return cv.toDataURL('image/jpeg',.9)},[t,+(n||4),solo]);fs.writeFileSync(`f/m_${String(i++).padStart(2,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'))}await b.close();execSync(`python3 -c "
from PIL import Image,ImageDraw
import glob
F=sorted(glob.glob('f/m_*.jpg'));T=[${ts.join(',')}];im=[Image.open(f) for f in F];w,h=im[0].size;c=min(4,len(im));r=(len(im)+c-1)//c
o=Image.new('RGB',(w*c,h*r))
for i,x in enumerate(im):
    ImageDraw.Draw(x).text((8,6),str(T[i]),fill=(200,0,0));o.paste(x,((i%c)*w,(i//c)*h))
o.save('f/hoja.jpg',quality=86);print(o.size)"`,{stdio:'inherit'})})().catch(e=>{console.log('EXC',e.message.slice(0,900));process.exit(1)});
