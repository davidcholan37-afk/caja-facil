// lámina para la tienda: qué hacer cuando hay cola (capturas de la caja de verdad y el ticket de verdad, siempre el N.º 0051)
const {open,SEED}=require('/home/claude/work/ncr/cj.js');const fs=require('fs');
(async()=>{const o=await open({w:1024,h:768,ds:2,now:'2026-12-26T19:10:00-05:00',seed:SEED+`;DB.cfg.helada=null;DB.cfg.igvOn=false;DB.users[0].name='Luis';Object.assign(DB.cfg.sorteo,{on:true,id:'demo',pap:true,imp:480,clv:'demo-demo-demo-1',pr:'5 canastas y más sorpresas',hasta:'2026-12-29',hora:'18:00',min:20,uno:true});DB.cfg.sorN={k:'demo',n:50};`}),{p,ev}=o;await p.waitForTimeout(700);
const pon=async l=>{await ev(`closeModal();ui.tab='venta';ui.done=null;DB.cart.items=${JSON.stringify(l)}.map(([n,q])=>{const x=DB.products.find(p=>norm(p.name).startsWith(norm(n)));if(!x)throw Error('falta '+n);return {id:x.id,pres:'',qty:q}});ui.sel=DB.cart.items.length-1;render();1`);await p.waitForTimeout(350);};
console.log(await ev(`DB.products.map(x=>x.name+' '+x.price+' '+x.unit).join(' | ')`));
await pon(JSON.parse(process.env.A));await p.keyboard.press('F9');await p.waitForTimeout(350);await p.click('.paym .bill[data-v="50"]');await p.waitForTimeout(600);await p.screenshot({path:'v/f_dale.png'});console.log(await ev(`JSON.stringify([DB.sales[DB.sales.length-1].total,DB.sales[DB.sales.length-1].sor])`));
await pon(JSON.parse(process.env.B));await p.screenshot({path:'v/f_sigue.png'});console.log(await p.textContent('#stbar'));
const T=await ev(`sorBase('v')+[53,52,51].map(n=>'<svg data-n="'+n+'" viewBox="0 0 1430 500">'+sorFoto(n,'v')+'</svg>').join('')`);
fs.writeFileSync('v/f_t.json',JSON.stringify(T));console.log('errores',p.errs.length);await o.b.close();})().catch(e=>{console.log('EXC',e.message.slice(0,500));process.exit(1)});
