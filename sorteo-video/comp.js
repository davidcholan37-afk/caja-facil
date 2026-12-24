// cuadros completos (1080x1920) para revisar: node comp.js 1,2,3 [muestras]
const {abre}=require('./nav.js');const fs=require('fs');const {execSync}=require('child_process');const [,,A,n,es]=process.argv;(async()=>{const {b,p}=await abre('film.html');await p.evaluate(e=>prepara(e),+(es||.6));const ts=A.split(',').map(Number);execSync('rm -f f/k_*.jpg');let i=0;for(const t of ts){const u=await p.evaluate(([t,n])=>cuadro(t,n),[t,+(n||4)]);fs.writeFileSync(`f/k_${String(i++).padStart(2,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'))}await b.close();execSync(`python3 -c "
from PIL import Image
import glob
F=sorted(glob.glob('f/k_*.jpg'));im=[Image.open(f).resize((486,864)) for f in F];c=min(4,len(im));r=(len(im)+c-1)//c
o=Image.new('RGB',(486*c,864*r));[o.paste(x,((i%c)*486,(i//c)*864)) for i,x in enumerate(im)]
o.save('f/comp.jpg',quality=88);print(o.size)"`,{stdio:'inherit'})})().catch(e=>{console.log('EXC',e.message.slice(0,900));process.exit(1)});
