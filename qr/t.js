const {open,SEED}=require('/home/claude/work/ncr/cj.js'); const EMV='00020101021139440014ab12cd34ef5678900118SAMPLE-DON-LUCHO-15204561153036045802PE5906YAPERO6004Lima6304ABCD';
let mal=0; const ok=(n,c,x='')=>{if(!c)mal++;console.log((c?'ok  ':'MAL ')+n,x)};
(async()=>{ // 1) subir la foto en Ajustes
 let o=await open({now:'2026-12-22T18:53:00-05:00',seed:SEED+";DB.cfg.yapeNum='900000000';DB.cfg.helada=null;"}),{p,ev}=o;
 await ev(`ui.tab='aj';ui.aj='cobros';ui.set='cobros';render();1`); await p.waitForTimeout(300);
 if(!await p.$('[data-in=yqfile]')){ const b=await p.$$('[data-a]'); for(const x of b){const t=(await x.textContent()||'').trim(); if(/^Cobros/.test(t)){await x.click();break;}} await p.waitForTimeout(300);} 
 ok('Ajustes muestra «Subir mi QR»',await p.$('[data-in=yqfile]')); await p.screenshot({path:'aj0.png'});
 const sube=async f=>{await ev(`DB.cfg.yapeQr='';render();1`); await p.setInputFiles('[data-in=yqfile]','f/'+f); for(let i=0;i<60;i++){await p.waitForTimeout(250); const r=await ev(`DB.cfg.yapeQr||''`); if(r)return r; const t=await p.evaluate(()=>(document.querySelector('#toast,.toast')||{}).textContent||''); if(/No pude/.test(t)) return 'NO';} return '';};
 for(const f of ['solo_qr.png','captura.png','foto_derecha.jpg','foto_torcida.jpg','foto_borrosa.jpg','foto_oscura.jpg']) ok('lee '+f,(await sube(f))===EMV);
 await p.waitForTimeout(500); await p.screenshot({path:'aj1.png'});
 // una imagen sin QR no borra el que ya está
 await ev(`DB.cfg.yapeQr='${EMV}';render();1`); await p.setInputFiles('[data-in=yqfile]','f/sin_qr.jpg'); await p.waitForTimeout(3500);
 ok('imagen sin QR: avisa y no toca el QR guardado',await ev(`DB.cfg.yapeQr==='${EMV}'`),await p.evaluate(()=>[...document.querySelectorAll('[class*=toast]')].map(x=>x.textContent).join('|').slice(0,140)));
 ok('queda en la Bitácora',await ev(`JSON.stringify(DB.log||DB.audit||[]).includes('QR de Yape')`));
 await p.waitForTimeout(800); await p.reload(); await p.waitForTimeout(1500); ok('sigue guardado al volver a abrir',await ev(`DB.cfg.yapeQr==='${EMV}'`));
 // 2) cobrar
 const T=async()=>{await ev(`ui.tab='venta';ui.done=null;DB.cart.items=[{id:'a1',pres:'',quick:true,name:'Inca Kola',price:3,qty:1}];save();render();1`);await p.waitForTimeout(250);}; const L=()=>ev(`(()=>{const s=DB.sales[DB.sales.length-1];return JSON.stringify([DB.sales.length,s.pays,s.recv||0,s.change||0])})()`);
 const n0=await ev('DB.sales.length'); await T(); await p.keyboard.press('F10'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(400); ok('F10 + Enter cobra con Yape',await ev(`DB.sales.length===${n0}+1&&DB.sales[DB.sales.length-1].pays[0].m==='yape'&&!!ui.done`),await L());
 await T(); await p.keyboard.press('F10'); await p.waitForTimeout(300); await p.click('.yqc'); await p.waitForTimeout(150); const g=await p.$eval('.yq',e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height].join()}); ok('QR a toda la pantalla',g==='0,0,1024,768',g); const arr=await p.evaluate(()=>{const e=document.elementFromPoint(1000,10);return !!e.closest('.yq')}); ok('nada lo tapa',arr);
 await p.keyboard.press('Enter'); await p.waitForTimeout(400); ok('con el QR grande, Enter también cobra',await ev(`DB.sales.length===${n0}+2`),await L());
 await T(); await p.keyboard.press('F10'); await p.waitForTimeout(300); await p.click('.yqc'); await p.click('.yqc'); ok('tocar otra vez lo regresa',!(await p.$('.yq.big'))); await p.click('#payok'); await p.waitForTimeout(400); ok('con el dedo cobra',await ev(`DB.sales.length===${n0}+3`));
 await T(); await p.keyboard.press('F10'); await p.waitForTimeout(250); const seq=[]; for(let i=0;i<4;i++){await p.keyboard.press('ArrowRight');await p.waitForTimeout(150);seq.push(await ev('ui.pay.method'));} ok('← → pasan por los 4 medios',seq.join()==='tarjeta,credito,efectivo,yape',seq.join());
 await p.keyboard.press('Escape'); await p.waitForTimeout(250); ok('Esc vuelve a la venta con el ticket',await ev(`!modalOpen()&&DB.cart.items.length===1`)); ok('mensaje de abajo vuelve',/Escanea otro/.test(await p.textContent('#stmsg')),await p.textContent('#stmsg'));
 await p.keyboard.press('F9'); await p.waitForTimeout(250); await p.click('.bill[data-v="10"]'); await p.waitForTimeout(400); ok('efectivo con billete de 10 da 7 de vuelto',await ev(`DB.sales.length===${n0}+4&&DB.sales[DB.sales.length-1].change===7`),await L());
 await T(); await p.keyboard.press('F10'); await p.waitForTimeout(250); await p.keyboard.press('F7'); await p.waitForTimeout(300); ok('F7 abre Dividir pago',await p.$('.sheet.paym.spl')); await p.keyboard.press('Escape');
 // 3) sin QR y sin número
 await ev(`DB.cfg.yapeQr='';1`); await T(); await p.keyboard.press('F10'); await p.waitForTimeout(300); await p.screenshot({path:'sinqr.png'}); ok('sin QR sale solo el número',await p.$('.payto')&&!(await p.$('.yq'))); await p.keyboard.press('Enter'); await p.waitForTimeout(300); ok('sin QR cobra igual',await ev(`DB.sales.length===${n0}+5`));
 await ev(`DB.cfg.yapeNum='';1`); await T(); await p.keyboard.press('F10'); await p.waitForTimeout(300); await p.screenshot({path:'sinnum.png'}); await p.keyboard.press('Enter'); await p.waitForTimeout(300); ok('sin número cobra igual',await ev(`DB.sales.length===${n0}+6`));
 // 4) puntos y cliente largo
 await ev(`DB.cfg.yapeNum='900000000';DB.cfg.yapeQr='${EMV}';DB.cfg.pts={on:true,per:1,val:0.05,min:0};const c=DB.clients[0];c.name='María Fernanda Quispe Huamán';DB.sales[0].client=c.id;DB.sales[0].total=300;save();1`); await T(); await ev(`DB.cart.client=DB.clients[0].id;save();render();1`); await p.keyboard.press('F10'); await p.waitForTimeout(350); await p.screenshot({path:'ptsy.png'}); await p.click('.mth.efectivo'); await p.waitForTimeout(250); await p.screenshot({path:'ptse.png'}); await p.click('.mth.credito'); await p.waitForTimeout(250); await p.screenshot({path:'ptsc.png'});
 ok('sin errores',!p.errs.length,p.errs.join('|')); console.log('MAL:',mal); await o.b.close(); })().catch(e=>{console.log('EXC',e.message.slice(0,500));process.exit(1)});
