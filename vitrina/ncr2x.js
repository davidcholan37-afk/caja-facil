const {open,SEED}=require('/home/claude/work/ncr/cj.js');(async()=>{
const o=await open({w:1024,h:768,ds:2,root:'/home/claude/work/vit/rama/',now:'2026-12-26T10:42:00-05:00',seed:SEED+`;DB.cfg.view='vit';DB.cfg.helada=null;DB.cfg.vitRot=60;DB.cfg.vits=[{id:'vsorteo1229',on:true,kind:'img',img:'img/vitrina/sorteo-canastas-don-lucho.webp',fit:'contain',zoom:100,tx:0,ty:0,bg:'#6B0007',ts:3,txt:[],h:'2026-12-29',bar:'Sorteo'}];`});const p=o.p;
console.log(await o.ev(`DB.products.slice(0,60).map(x=>x.code+':'+x.name+':'+x.unit+':'+x.price).join(' | ')`));
for(const c of (process.env.C||'').split(',').filter(Boolean)){await p.keyboard.type(c,{delay:15});await p.keyboard.press('Enter');await p.waitForTimeout(350);}
await p.waitForTimeout(500);await p.screenshot({path:'/home/claude/work/vit/ncr2x.png'});console.log('errores',p.errs.length);await o.b.close();})();
