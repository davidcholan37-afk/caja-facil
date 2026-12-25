const {open,SEED}=require('/home/claude/work/ncr/cj.js');(async()=>{
for(const [t,w,h,dark] of [['ncr',1024,768],['ventana',1024,698],['laptop',1366,768],['oscuro',1024,768,1],['celular',390,844]]){
const o=await open({w,h,dark,root:'/home/claude/work/vit/rama/',now:'2026-12-25T16:40:00-05:00',seed:SEED+`;DB.cfg.view='vit';DB.cfg.helada=null;DB.cfg.vitRot=60;DB.cfg.vits=[{id:'vsorteo1229',on:true,kind:'img',img:'img/vitrina/sorteo-canastas-don-lucho.webp',fit:'contain',zoom:100,tx:0,ty:0,bg:'#6B0007',ts:3,txt:[],h:'2026-12-29',bar:'Sorteo'}];`});
if(t==='ncr'){await o.ev(`(()=>{const P=DB.products;const add=(n,q)=>{const p=P.find(x=>x.name.toLowerCase().includes(n));if(p)DB.cart.items.push({id:p.id,pres:'',qty:q})};1;window.__add=add;})()`);}
await o.p.waitForTimeout(600);await o.p.screenshot({path:`/home/claude/work/vit/vista_${t}.png`});console.log(t,'errores',o.p.errs.length);await o.b.close();}})();
