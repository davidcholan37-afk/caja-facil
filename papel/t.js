const {open,SEED}=require('/home/claude/work/ncr/cj.js');let mal=0;const ok=(c,m,x='')=>{console.log(c?'bien':'MAL ',m,c?'':JSON.stringify(x));if(!c)mal++;};
(async()=>{const o=await open({w:1024,h:768,now:'2026-12-24T16:40:00-05:00',seed:SEED+`;DB.cfg.helada=null;DB.users[0].name='Luis';DB.cfg.igvOn=false;DB.cfg.view='vit';`}),{p,ev}=o;await p.waitForTimeout(700);
const pr=()=>ev(`window.__pr=[];window.print=()=>window.__pr.push([document.querySelector('#print').className,document.querySelector('#print').innerHTML]);1`);await pr();
const vende=async(m,k='F9')=>{await ev(`closeModal();ui.tab='venta';ui.done=null;DB.cart.items=[{id:'z'+Math.random(),pres:'',quick:true,name:'Varios',price:${m},qty:1}];render();window.__pr=[];1`);await p.keyboard.press(k);await p.waitForTimeout(150);await p.keyboard.press('Enter');await p.waitForTimeout(250);return ev(`(()=>{const s=DB.sales[DB.sales.length-1];return {t:s.total,sor:s.sor||null,id:s.id,pr:window.__pr.length}})()`);};
// lo prende desde Ajustes
await ev(`ui.tab='aj';ui.atab='cobros';ui.done=null;render();1`);await p.click('#sorcard .switch[data-k="cfg.sorteo.on"]');await p.waitForTimeout(100);await p.click('#sorcard .switch[data-k="cfg.sorteo.pap"]');await p.waitForTimeout(100);
const pon=async(k,v)=>{await p.fill(`#sorcard [data-set="cfg.sorteo.${k}"]`,v);await p.press(`#sorcard [data-set="cfg.sorteo.${k}"]`,'Tab');await p.waitForTimeout(80);};await pon('pr','3 canastas navideñas');await pon('min','20');await pon('hasta','2026-12-31');
let e=await p.textContent('#sorcard');ok(/Falta imprimir las hojas/.test(e)&&/El siguiente del bloque debe serN\.º 0001/.test(e)&&!/Imprimirlos solos/.test(e),'Ajustes: pide imprimir y dice el siguiente',e.slice(-600));
ok(await ev(`DB.cfg.sorteo.clv.length`)===32,'el sorteo tiene su secreto');ok(!(await ev(`document.querySelector('#view').innerHTML.includes(DB.cfg.sorteo.clv)`)),'y no sale en pantalla');
await p.click('[data-a=sorhojas]');await p.waitForTimeout(150);ok(/50 hojas A4 · tickets del 0001 al 0500/.test(await p.textContent('#sohtx')),'500 tickets = 50 hojas',await p.textContent('#sohtx'));
await p.fill('#sohn','95');ok(/10 hojas A4 · tickets del 0001 al 0100/.test(await p.textContent('#sohtx')),'95 se completa a 100');await p.fill('#sohn','200');await p.keyboard.press('Enter');await p.waitForTimeout(250);
let h=await ev(`[window.__pr.length,window.__pr[0][0],document.querySelectorAll('#print .sp').length,[...document.querySelectorAll('#print .sp-pg')].map(g=>[...g.querySelectorAll('.sp-n')].map(x=>+x.textContent.replace(/\\D/g,'').slice(-4))),[...document.querySelectorAll('#print .sp-a')].some(x=>/[A-Z0-9]{3}-[A-Z0-9]{3}/.test(x.textContent)),new Set([...document.querySelectorAll('#print .sp-k b')].map(x=>x.textContent)).size,new Set([...document.querySelectorAll('#print .sp-r')].map(x=>x.innerHTML)).size]`);
ok(h[0]===1&&h[1]==='hojas'&&h[2]===200,'imprime 200 tickets',h.slice(0,3));ok(h[3].flat().sort((a,b)=>a-b).every((x,i)=>x===i+1),'del 1 al 200 sin repetir ni saltar');
ok([0,1,2,3,4,5,6,7,8,9].every(j=>h[3].every((g,i)=>g[j]===h[3][0][j]+i)),'al cortar la pila, cada montoncito queda en orden');ok(!h[4],'el talón del ánfora no lleva la clave');ok(h[5]===200&&h[6]===200,'200 claves y 200 rayas distintas',h.slice(5));
let r=await vende(41.9);ok(r.sor.a===1&&r.sor.n===2&&r.pr===0,'41.90 = 0001 y 0002, no imprime nada',r);
ok(/Dale 2 tickets del bloqueN\.º 0001 y 0002/.test(await p.textContent('.dxsor')),'dice cuáles dar',await p.textContent('.dxsor'));ok(/Dale los tickets N\.º 0001 y 0002/.test(await p.textContent('#stmsg')),'y la franja de abajo también',await p.textContent('#stmsg'));await p.screenshot({path:'a-vendido.png'});const v1=r.id;
r=await vende(60);const v2=r.id;r=await vende(20);const v3=r.id;ok(r.sor.a===6,'sigue la cuenta',r.sor);
await ev(`ui.done=null;ui.tab='aj';ui.atab='cobros';render();1`);ok(/debe serN\.º 0007/.test(await p.textContent('#sorcard')),'el siguiente es 0007');await ev(`document.querySelector('.sorsg').scrollIntoView({block:'center'});1`);await p.screenshot({path:'a-ajustes.png'});
// revisar
const clv=n=>ev(`sorClave(${n})`);const rev=async(n,k)=>{await ev(`closeModal();1`);await p.click('[data-a=sorrev]');await p.waitForTimeout(120);await p.fill('#sorvn',String(n));await p.fill('#sorvk',k);await p.press('#sorvk','Enter');await p.waitForTimeout(100);return p.textContent('#sorvr');};
let t=await rev(2,(await clv(2)).toLowerCase().replace('-',''));ok(/Sí valeTicket N\.º 0002/.test(t)&&/41\.90/.test(t)&&/Luis/.test(t),'el bueno vale y dice su venta (minúsculas y sin guion)',t);await p.screenshot({path:'a-vale.png'});
t=await rev(2,await clv(3));ok(/No valeLa clave no es la del N\.º 0002/.test(t)&&!/41\.90/.test(t),'clave de otro ticket: no vale y no cuenta la venta',t);await p.screenshot({path:'a-falso.png'});
t=await rev(150,await clv(150));ok(/No valeEl N\.º 0150 no se entregó/.test(t),'ticket robado del bloque (nunca vendido): no vale',t);
t=await rev(2,'');ok(/Falta la clave/.test(t),'sin clave la pide',t);t=await rev('','AAA');ok(/Escribe el número/.test(t),'sin número lo pide',t);
await ev(`saleById(${v1}).void={t:Date.now(),u:'Luis',why:'x'};1`);t=await rev(1,await clv(1));ok(/No valeEsa venta se anuló/.test(t),'venta anulada: no vale',t);
await ev(`saleById(${v2}).returns=[{amount:25}];1`);t=await rev(5,await clv(5));ok(/No valeEsa compra se devolvió/.test(t),'devuelta en parte: los últimos no valen',t);t=await rev(3,await clv(3));ok(/Sí vale/.test(t),'y el primero sí',t);
// entregar
await p.click('[data-a=sorgan]');await p.waitForTimeout(80);ok(await ev(`!DB.cfg.sorG`),'sin nombre no entrega');await p.fill('#sorva','Rosa Huamán');await p.click('[data-a=sorgan]');await p.waitForTimeout(150);ok(await ev(`DB.cfg.sorG.l.length===1&&DB.cfg.sorG.l[0].n===3`),'anota el premio');
t=await rev(3,await clv(3));ok(/No valeEl premio de este ticket ya se entregó .* a Rosa Huamán/.test(t),'no se puede cobrar dos veces',t);
// bloque malogrado
await ev(`closeModal();1`);await p.click('[data-a=sorsig]');await p.waitForTimeout(120);await p.fill('#sorsn','5');await p.keyboard.press('Enter');await p.waitForTimeout(120);ok(await ev(`sorLast()`)===6,'no deja volver atrás');await p.fill('#sorsn','9');await p.keyboard.press('Enter');await p.waitForTimeout(150);ok(await ev(`sorLast()`)===8,'salta los malogrados');
r=await vende(20);ok(r.sor.a===9,'la venta siguiente da el 0009',r.sor);await ev(`ui.done=null;ui.tab='aj';ui.atab='cobros';render();1`);t=await rev(7,await clv(7));ok(/no se entregó/.test(t),'el malogrado no vale',t);
// guardar, reabrir, a distancia
await ev(`closeModal();save();1`);const k9=await clv(9);await p.waitForTimeout(700);await p.reload();await p.waitForTimeout(1600);await pr();ok(await clv(9)===k9&&await ev(`sorLast()`)===9&&await ev(`DB.cfg.sorG.l.length`)===1,'al cerrar y abrir todo sigue igual');
ok(await ev(`(()=>{const d=remCfgDoc();return !('cfg.sorN' in d)&&!('cfg.sorG' in d)&&d['cfg.sorteo'].clv.length===32})()`),'a distancia no se pisan la numeración ni los premios');
// ticketera: también lleva clave
await ev(`DB.cfg.sorteo.pap=false;1`);r=await vende(20);ok(r.pr===1&&await ev(`window.__pr[0][1].includes(sorClave(${r.sor.a}))`),'con ticketera el ticket sale con su clave',r);
// otro sorteo
await ev(`ui.done=null;ui.tab='aj';ui.atab='cobros';render();1`);await p.click('[data-a=sornew]');await p.waitForTimeout(150);await p.keyboard.press('Enter');await p.waitForTimeout(250);ok(await clv(9)!==k9&&await ev(`sorGanados().length`)===0&&await ev(`DB.cfg.sorteo.imp`)===0,'otro sorteo: claves nuevas, los tickets viejos no sirven');
console.log('errores',p.errs.length,p.errs.slice(0,2),'MAL',mal);await o.b.close();})().catch(e=>{console.log('EXC',e.message.slice(0,500));process.exit(1)});
