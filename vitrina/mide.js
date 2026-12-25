// cuánto mide la vitrina en la versión publicada, en cada tamaño de pantalla
const {open,SEED}=require('/home/claude/work/ncr/cj.js');(async()=>{
for(const [w,h] of [[1024,768],[1024,738],[1024,698],[1024,660],[1280,800],[1366,768],[1920,1080]]){
const o=await open({w,h,root:'/home/claude/work/vit/main/',now:'2026-12-25T16:20:00-05:00',seed:SEED+`;DB.cfg.view='vit';DB.cfg.vitRot=60;DB.cfg.vits=[{id:'v1',on:true,kind:'img',img:'img/vitrina/palta-oferta-don-lucho.webp',fit:'contain'}];`});
console.log(w+'x'+h, await o.ev(`(()=>{const i=document.querySelector('#grid .vsl.on .vimg');if(!i)return 'sin afiche';const w=i.closest('.vimgw')||i.parentNode,r=w.getBoundingClientRect();return JSON.stringify({x:Math.round(r.x),y:Math.round(r.y),w:r.width,h:r.height,rel:+(r.width/r.height).toFixed(3),fit:getComputedStyle(i).objectFit,barra:(document.querySelector('#vitbar,.vitbar,.vbar')||{}).textContent})})()`),'errores',o.p.errs.length);
await o.b.close();}})();
