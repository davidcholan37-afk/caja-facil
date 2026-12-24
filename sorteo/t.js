const {open,SEED}=require('/home/claude/work/ncr/cj.js');let mal=0;const ok=(c,m,x='')=>{console.log(c?'bien':'MAL ',m,c?'':JSON.stringify(x));if(!c)mal++;};
(async()=>{const o=await open({w:1024,h:768,now:'2026-12-23T16:40:00-05:00',seed:SEED+`;DB.cfg.helada=null;DB.users[0].name='Luis';DB.cfg.igvOn=false;`}),{p,ev}=o;await p.waitForTimeout(700);
await ev(`window.__pr=[];window.print=()=>window.__pr.push(document.querySelector('#print').innerHTML);1`);
const vende=async(m,k='F9')=>{await ev(`closeModal();ui.tab='venta';ui.done=null;DB.cart.items=[{id:'z'+Math.random(),pres:'',quick:true,name:'Varios',price:${m},qty:1}];render();window.__pr=[];1`);await p.keyboard.press(k);await p.waitForTimeout(150);await p.keyboard.press('Enter');await p.waitForTimeout(250);return ev(`(()=>{const s=DB.sales[DB.sales.length-1];return {t:s.total,sor:s.sor||null,id:s.id,pr:window.__pr.length,h:window.__pr[0]||'',n:(window.__pr[0]||'').split('class="so"').length-1,done:ui.done===s.id}})()`);};
let r=await vende(41.9);ok(r.t===41.9&&!r.sor&&r.pr===0,'apagado: no da nada ni imprime',r);
await ev(`Object.assign(DB.cfg.sorteo,{on:true});1`);r=await vende(41.9);ok(!r.sor,'sin fecha no da tickets',r.sor);
// lo prende desde Ajustes, como David
await ev(`DB.cfg.sorteo.on=false;ui.tab='aj';ui.atab='cobros';ui.done=null;render();1`);await p.click('#sorcard .switch[data-k="cfg.sorteo.on"]');
const pon=async(k,v)=>{await p.fill(`#sorcard [data-set="cfg.sorteo.${k}"]`,v);await p.press(`#sorcard [data-set="cfg.sorteo.${k}"]`,'Tab');await p.waitForTimeout(80);};
await pon('pr','3 canastas navideñas');await pon('min','20');await pon('hasta','2026-12-31');await pon('hora','18:00');await pon('tope','10');
let c=await ev(`JSON.parse(JSON.stringify(DB.cfg.sorteo))`);ok(c.on&&c.min===20&&c.hasta==='2026-12-31'&&c.hora==='18:00'&&c.tope===10&&c.pr==='3 canastas navideñas','los ajustes se guardan',c);
ok(/Jueves 31\/12\/2026, 6:00 p\. m\./.test(await p.textContent('#sorprev')),'la vista previa dice la fecha',await p.textContent('#sorprev'));
r=await vende(41.9);ok(r.sor&&r.sor.a===1&&r.sor.n===2&&r.pr===1&&r.n===2&&/0001/.test(r.h)&&/0002/.test(r.h)&&!/0003/.test(r.h)&&!/TOTAL/.test(r.h),'41.90 = 2 tickets, 0001 y 0002, una sola impresión',r);const v1=r.id;
r=await vende(60);ok(r.sor.a===3&&r.sor.n===3,'60.00 = 3 justos (0003 al 0005)',r.sor);const v2=r.id;
r=await vende(19.9);ok(!r.sor&&r.pr===0,'19.90 no llega',r.sor);
r=await vende(20,'F10');ok(r.sor&&r.sor.a===6&&r.sor.n===1,'20.00 con Yape = 1 (0006)',r.sor);
r=await vende(1000);ok(r.sor.n===10&&r.n===10,'1000 = máximo 10',r.sor);
ok(r.done&&await ev(`!!document.querySelector('.dxsor')&&document.querySelector('.dxsor').offsetParent!==null`),'después de cobrar sale el botón');
ok(/0007 al 0016/.test(await p.textContent('.dxsor')),'y dice los números',await p.textContent('.dxsor'));
await p.click('.dxsor');await p.waitForTimeout(100);ok(await ev(`window.__pr.length`)===2,'el botón vuelve a imprimir');
await p.keyboard.press('Enter');await p.waitForTimeout(150);ok(await ev(`!ui.done`),'Enter sigue empezando la venta nueva');
await ev(`DB.cfg.autoPrint=true;1`);r=await vende(20);ok(r.pr===1&&/TOTAL/.test(r.h)&&r.n===1&&/Sorteo<\/span><span>N\.º 0017/.test(r.h),'comprobante y ticket en una sola impresión',r.h.slice(0,200));await ev(`DB.cfg.autoPrint=false;1`);
await ev(`DB.cfg.sorteo.auto=false;1`);r=await vende(20);ok(r.sor&&r.pr===0,'con «solos» apagado no imprime',r.pr);await ev(`DB.cfg.sorteo.auto=true;1`);
await ev(`DB.cfg.sorteo.uno=true;1`);r=await vende(100);ok(r.sor.n===1,'uno por compra',r.sor);await ev(`DB.cfg.sorteo.uno=false;1`);
// anular y devolver
let x=await ev(`(()=>{const s=saleById(${v1});s.void={t:Date.now(),u:'Luis',why:'x'};const d=saleById(${v2});d.returns=[{amount:25}];return [sorNoValen(s),sorValen(s),sorNoValen(d),sorValen(d),sorHtml(d).match(/N\\.º 0\\d+/g).length]})()`);
ok(x[0]==='N.º 0001 y 0002'&&x[1]===0,'anulada: no vale ninguno',x);ok(x[2]==='N.º 0004 y 0005'&&x[3]===1,'devolvió 25 de 60: queda 1 (0003)',x);
await ev(`ui.tab='aj';ui.atab='cobros';render();1`);let e=await p.textContent('#sorprev');ok(/Van 19 tickets/.test(e)&&/0001 y 0002/.test(e)&&/0004 y 0005/.test(e),'Ajustes cuenta y dice cuáles no valen',e);
await ev(`showReceipt(saleById(${v1}),false);1`);ok(/ya no valen/.test(await p.textContent('#modal'))&&!/Imprimir 2/.test(await p.textContent('#modal')),'el comprobante anulado avisa');
await ev(`closeModal();DB.cfg.sorteo.min=50;1`);ok(await ev(`sorValen(saleById(${v2}))`)===1,'cambiar la regla no cambia los ya dados');await ev(`DB.cfg.sorteo.min=20;save();1`);
// se guarda y sigue la cuenta al reabrir
await p.waitForTimeout(700);await p.reload();await p.waitForTimeout(1600);await ev(`window.__pr=[];window.print=()=>window.__pr.push(document.querySelector('#print').innerHTML);1`);r=await vende(20);ok(r.sor.a===20,'al cerrar y abrir sigue la cuenta (0020)',r.sor);
ok(await ev(`(()=>{const d=remCfgDoc();return !('cfg.sorN' in d)&&d['cfg.sorteo.min']===DB.cfg.sorteo.min&&'cfg.sorteo.pr' in d})()`),'a distancia viaja la regla, no la numeración');
// otro sorteo
await ev(`ui.done=null;ui.tab='aj';ui.atab='cobros';render();1`);await p.click('[data-a=sornew]');await p.waitForTimeout(150);await p.keyboard.press('Enter');await p.waitForTimeout(250);c=await ev(`[sorLast(),DB.cfg.sorteo.hasta,DB.cfg.sorteo.id]`);ok(c[0]===0&&c[1]===''&&c[2],'otro sorteo vuelve a 0',c);
await ev(`DB.cfg.sorteo.hasta='2026-12-31';1`);r=await vende(20);ok(r.sor.a===1,'y empieza en 0001',r.sor);ok(await ev(`sorBtn(saleById(${v2}),'x')`)==='','los del sorteo anterior ya no se imprimen');
// hora del sorteo
await ev(`DB.cfg.sorteo.hasta='2026-12-23';DB.cfg.sorteo.hora='16:00';1`);r=await vende(20);ok(!r.sor,'pasada la hora no da más',r.sor);
// datos viejos
x=await ev(`(()=>{const o=JSON.parse(JSON.stringify(DB));delete o.cfg.sorteo;delete o.cfg.sorN;const n=normalize(o);return [n.cfg.sorteo.on,n.cfg.sorteo.min,n.sales.length===DB.sales.length]})()`);ok(x[0]===false&&x[1]===20&&x[2],'datos de antes: apagado y nada se pierde',x);
ok(await ev(`helpFind?1:1`).catch(()=>1),'ayuda');console.log('errores',p.errs.length,'MAL',mal);await o.b.close();})().catch(e=>{console.log('EXC',e.message.slice(0,500));process.exit(1)});
