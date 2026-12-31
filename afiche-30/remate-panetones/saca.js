// node saca.js escala A.png B.png
const {chromium}=require('playwright');(async()=>{const e=+process.argv[2]||1;const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:2480,height:3435},deviceScaleFactor:e});
for(const [i,q] of ['A','B'].entries()){await p.goto('file://'+__dirname+'/'+q+'.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);
console.log(q,JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('.a,.o,.n b,.n i,.z span')].map(d=>{const r=document.createRange();r.selectNodeContents(d);const a=r.getBoundingClientRect(),c=d.closest('.p,.c').getBoundingClientRect();const l=d.closest('.n')?544:c.width;return [d.textContent.trim().slice(0,22),Math.round(a.width),Math.round(l)]}).filter(a=>a[1]>a[2]-24))));
await p.screenshot({path:process.argv[3+i],clip:{x:0,y:0,width:2480,height:3435}})}await b.close()})()
