// capturas reales de la caja (NCR 1024x768) para el video de la entrega del ticket
const {open,SEED}=require('/home/claude/work/ncr/cj.js');const fs=require('fs');
(async()=>{const o=await open({w:1024,h:768,ds:2,now:'2026-12-26T19:10:00-05:00',seed:SEED+`;DB.cfg.helada=null;DB.cfg.igvOn=false;DB.users[0].name='Rosa';DB.cfg.vits=[{id:'v1',on:true,kind:'img',img:'img/vitrina/palta-oferta-don-lucho.webp',fit:'contain'}];Object.assign(DB.cfg.sorteo,{on:true,id:'demo',pap:true,imp:480,clv:'demo-demo-demo-1',pr:'5 canastas y más sorpresas',hasta:'2026-12-29',hora:'18:00',min:20,uno:true});DB.cfg.sorN={k:'demo',n:50};DB.shifts.filter(s=>!s.t1).forEach(s=>s.un='Rosa');`}),{p,ev}=o;await p.waitForTimeout(900);
const S=async n=>{await p.waitForTimeout(380);await p.screenshot({path:`s/${n}.jpg`,type:'jpeg',quality:93});};
const id=async n=>ev(`DB.products.find(p=>norm(p.name).startsWith(norm('${n}'))).id`);
const agrega=async(L)=>{const x=[];for(const [n,q] of L)x.push({id:await id(n),pres:'',qty:q});return x;};
await ev(`ui.tab='venta';ui.done=null;DB.cart.items=[];render();1`);await S('v0');
const A=await agrega([['Arroz 1',2],['Aceite',1],['Huevos',15],['Fideos',3]]);
for(let i=0;i<4;i++){await ev(`DB.cart.items.push(${JSON.stringify(A[i])});ui.sel=lineKey(${JSON.stringify(A[i].id)},'');paintSale();1`);await S('a'+(i+1));}
await p.keyboard.press('F9');await S('b1');console.log('50',JSON.stringify(await p.locator('.paym .bill[data-v="50"]').boundingBox()));await p.click('.paym .bill[data-v="50"]');await p.waitForTimeout(500);await S('c1');console.log('dale',await ev(`JSON.stringify(document.querySelector('.dxsor').getBoundingClientRect())`),await ev(`JSON.stringify(DB.sales[DB.sales.length-1].sor)`));
const B=await agrega([['Leche',2],['Papel hig',1],['Detergente',1],['Atún',2]]);
for(let i=0;i<4;i++){await ev(`ui.done=null;DB.cart.items.push(${JSON.stringify(B[i])});ui.sel=lineKey(${JSON.stringify(B[i].id)},'');paintSale();1`);await S('d'+(i+1));}
console.log('chip',await ev(`JSON.stringify(document.querySelector('#stsor').getBoundingClientRect())`),await p.textContent('#stsor'));
await p.keyboard.press('F9');await S('e1');await p.click('.paym .bill[data-v="50"]');await p.waitForTimeout(500);await S('e2');console.log(await ev(`JSON.stringify(DB.sales[DB.sales.length-1].sor)`),await p.textContent('#stmsg'));
const G=await agrega([['Arroz 1',1],['Leche',3],['Fideos',2]]);for(let i=0;i<3;i++){await ev(`ui.done=null;DB.cart.items.push(${JSON.stringify(G[i])});ui.sel=lineKey(${JSON.stringify(G[i].id)},'');paintSale();1`);await S('g'+(i+1));}console.log(await p.textContent('#stsor'));
// tickets firmados, de verdad: 0051 grande y los que siguen
const F='<g fill="none" stroke="#15217A" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"><path d="M838 330C858 262 884 232 890 262C896 296 850 372 862 366C884 352 902 292 914 296C926 302 900 346 914 344C932 340 938 306 950 308C960 312 942 340 956 340C972 338 976 292 992 270M846 384C890 366 950 362 1004 372"/></g>';
await p.setViewportSize({width:1430,height:520});await ev(`(()=>{const d=document.createElement('div');d.id='tk';d.className='sopa';d.style.cssText='position:fixed;left:0;top:0;width:1430px;max-width:none;height:500px;margin:0;z-index:99999;background:#fff;box-shadow:none';document.body.append(d);return 1})()`);
for(const n of [51,52,53,54,55,56]){await ev(`document.querySelector('#tk').innerHTML=sorBase('v')+'<svg viewBox="0 0 1430 500" style="display:block;width:1430px;height:500px">'+sorFoto(${n},'v')+${JSON.stringify(F)}+'</svg>';1`);await p.waitForTimeout(250);await p.locator('#tk').screenshot({path:`s/t${n}.png`,scale:n===51?'device':'css'});}
console.log('errores',p.errs.length);await o.b.close();})().catch(e=>{console.log('EXC',e.message.slice(0,600));process.exit(1)});
