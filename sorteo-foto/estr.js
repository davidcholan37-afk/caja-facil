// (Codex, 24 dic) tickets de sorteo que salieron en la práctica: al estrenar la caja no pueden pasar por los de una venta de verdad
const {open,SEED}=require('/home/claude/work/ncr/cj.js');let mal=0;const ok=(c,m,x='')=>{console.log(c?'bien':'MAL ',m,c?'':JSON.stringify(x));if(!c)mal++;};
(async()=>{for(const pap of [false,true]){const o=await open({w:1024,h:768,now:'2026-12-24T16:40:00-05:00',seed:SEED+`;DB.cfg.helada=null;DB.users[0].name='Luis';DB.cfg.igvOn=false;DB.sales=[];DB.cfg.guia={v:1,t:Date.now(),ok:{tienda:1}};Object.assign(DB.cfg.sorteo,{on:true,id:'prac',pap:${pap},pr:'5 canastas',hasta:'2026-12-29',hora:'18:00',min:20,uno:true});`}),{p,ev}=o;await p.waitForTimeout(400);
await ev(`try{guClose()}catch(e){};1`);await p.waitForTimeout(150);await ev(`window.__pr=[];window.print=()=>window.__pr.push(document.querySelector('#print').innerHTML);1`);
const vende=async m=>{await ev(`closeModal();ui.tab='venta';ui.done=null;DB.cart.items=[{id:'z'+Math.random(),pres:'',quick:true,name:'Varios',price:${m},qty:1}];render();1`);await p.keyboard.press('F9');await p.waitForTimeout(150);await p.keyboard.press('Enter');await p.waitForTimeout(250);return ev(`JSON.parse(JSON.stringify(DB.sales[DB.sales.length-1].sor||null))`);};
if(pap){await ev(`closeModal();ui.tab='aj';ui.atab='cobros';ui.done=null;render();1`);await p.click('[data-a=sorhojas]');await p.waitForTimeout(250);await p.fill('#sohn','1');await p.press('#sohn','Enter');await p.waitForFunction(()=>window.__pr.length===1,null,{timeout:8000});await p.waitForTimeout(150);await p.keyboard.press('Enter');}
const s1=await vende(30);const c1=await ev(`[sorClave(1),sorClave(2)]`);ok(s1&&s1.a===1,(pap?'papel':'ticketera')+': en la práctica sale el 0001',s1);
await ev(`guEstreno();1`);await p.waitForTimeout(300);ok(await ev(`DB.sales.length`)===0,'estrenada, sin ventas');
const r0=await ev(`JSON.parse(JSON.stringify(sorRevisa('0001','${c1[0]}')))`);ok(!r0.ok&&!!r0.why,'el de práctica no vale antes de vender',r0);
const s2=await vende(30);const c2=await ev(`[sorClave(1),sorClave(2)]`);
if(pap){ok(s2.a===2&&c2[1]===c1[1],'la primera venta de verdad da el 0002 de las mismas hojas',[s2,c2,c1]);}else ok(s2.a===1&&c2[0]!==c1[0],'la primera venta de verdad da el 0001 con otra clave',[s2,c2,c1]);
const r1=await ev(`JSON.parse(JSON.stringify(sorRevisa('0001','${c1[0]}')))`);ok(!r1.ok&&!!r1.why,'el ticket de práctica no pasa por bueno',r1);const n=pap?2:1,r2=await ev(`JSON.parse(JSON.stringify(sorRevisa('000${n}','${c2[n-1]}')))`);ok(!r2.why,'el de verdad sí vale',r2.why);
console.log('errores',p.errs.length);await o.b.close();}
console.log('MAL',mal);})().catch(e=>{console.log('EXC',e.message.slice(0,500));process.exit(1)});
