// la caja con el logo propio: en reposo, apagándose, cayendo productos, encendiéndose y girando
const {open,SEED}=require('/home/claude/work/ncr/cj.js');
(async()=>{const W=+process.env.W||1024,H=+process.env.H||768,VIEW=process.env.VIEW||'vit',DARK=!!process.env.DARK,OUT=process.env.OUT||'ncr',LG=process.env.LG!=='0';
const o=await open({w:W,h:H,ds:+process.env.DS||1,dark:DARK,root:process.env.ROOT||'/home/claude/work/lt/',now:'2026-12-26T14:05:00-05:00',seed:SEED+`;DB.cfg.view='${VIEW}';DB.cfg.helada=null;DB.cfg.vitRot=600;${LG?"DB.cfg.logo='don-lucho';":''}`});
const {p,ev}=o;await p.waitForTimeout(1200);
console.log(OUT,JSON.stringify(await ev(`(()=>{const c=document.querySelector('#topbar .tb-c'),q=document.querySelector('.celg .clf'),r=e=>{if(!e)return null;const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height].map(v=>+v.toFixed(1))};return {placa:r(c),logo:r(c&&c.querySelector('.tb-lg')),letrero:r(q),bolsa:r(document.querySelector('.celg .clb')),lista:r(document.querySelector('.cart .lines')),clase:c&&c.className,sel:!!document.querySelector('.celg.lg')}})()`)));
await p.screenshot({path:OUT+'_0.png'});
if(process.env.MID){const clip={x:0,y:80,width:Math.min(W,660),height:Math.min(H-80,400)};
 await ev(`(()=>{celGo();window.A1=document.getAnimations();A1.forEach(a=>a.pause());return A1.length})()`);await p.waitForTimeout(1000);
 console.log('animaciones',await ev(`(()=>{window.A2=document.getAnimations().filter(a=>!A1.includes(a));A2.forEach(a=>a.pause());return [A1.length,A2.length]})()`));
 for(const t of process.env.MID.split(',').map(Number)){await ev(`(()=>{A1.forEach(a=>a.currentTime=${t});A2.forEach(a=>a.currentTime=${t}-850)})()`);await p.waitForTimeout(80);await p.screenshot({path:`${OUT}_m${t}.png`,clip});}}
console.log('errores',p.errs.length);await o.b.close();})();
