// node saca2.js escala A.png B.png
const fs=require('fs'),{chromium}=require('playwright');(async()=>{const e=+process.argv[2]||1,H=+fs.readFileSync(__dirname+'/alto.txt','utf8');const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:2480,height:H},deviceScaleFactor:e});
for(const [i,q] of ['A','B'].entries()){await p.goto('file://'+__dirname+'/'+q+'.html');await p.evaluate(()=>document.fonts.ready);
console.log(q,JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('.aj')].map(d=>{const M=+(d.dataset.m||668),w=()=>{const r=document.createRange();r.selectNodeContents(d);return r.getBoundingClientRect().width};let z=parseFloat(getComputedStyle(d).fontSize);while(w()>M){z-=2;d.style.fontSize=z+'px'}return [d.textContent,z,Math.round(w())]}))));
await p.waitForTimeout(300);await p.screenshot({path:process.argv[3+i],clip:{x:0,y:0,width:2480,height:H}})}await b.close()})()
