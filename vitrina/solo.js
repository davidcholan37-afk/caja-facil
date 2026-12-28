// «El sorteo sale solo»: primero en la caja con la versión de hoy (lo que pasa en la NCR apenas llega el cambio) y después con la versión nueva sobre los MISMOS datos
const { open } = require('/home/claude/work/vit/lib2.js'), fs = require('fs'), P49 = require('/home/claude/work/logo/caja/paquete49.json'), P48 = require('/home/claude/work/logo/caja/paquete48.json');
const W = ms => new Promise(r => setTimeout(r, ms)); let mal = 0; const ok = (c, t, x = '') => { if (!c) mal++; console.log((c ? 'BIEN ' : 'MAL  ') + t, x); };
const V = '/home/claude/work/vsolo/vieja/', N = '/home/claude/work/lt/', DIR = '/home/claude/work/vsolo/perfil', H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'content-type': 'application/json' };
const nube = async (o, lista) => { const e = { parche: null, subio: [] }; let dado = 0; await o.ctx.route(/supabase.*\/cambios/, async r => { const m = r.request().method(); if (m === 'OPTIONS') return r.fulfill({ status: 200, headers: H, body: '' }); if (m === 'PATCH') { e.parche = r.request().url().split('?')[1]; return r.fulfill({ status: 204, headers: H, body: '' }); } return r.fulfill({ status: 200, headers: H, body: JSON.stringify(dado++ ? [] : lista) }); }); return e; };
const visto = ev => ev(`(()=>{const b=document.querySelector('#grid .vslides');if(!b)return JSON.stringify({no:1,h:(document.querySelector('#grid')||{}).className});const o=b.querySelector('.vsl.on');const i=o&&o.querySelector('.vimg');return JSON.stringify({n:b.querySelectorAll('.vsl').length,dots:b.querySelectorAll('.vdots i').length,img:i?i.getAttribute('src').split('/').pop():o&&o.querySelector('.vmos')?'FOTOS':'?',bar:b.querySelector('.vsbar').textContent})})()`).then(JSON.parse);
const mira = async (ev, seg) => { const v = new Set(); let u; for (let i = 0; i < seg * 2; i++) { u = await visto(ev); v.add(u.img); await W(500); } return { v: [...v].sort().join(), u }; };
(async () => {
  fs.rmSync(DIR, { recursive: true, force: true });
  // 1. la versión publicada hoy, con los afiches de la NCR
  let o = await open({ root: V, dir: DIR, w: 1024, h: 768, prods: 400, dias: 3, porDia: 20, seed: `DB.cfg.view='vit';delete DB.cfg.vitRot;DB.cfg.vits=${JSON.stringify(P48.c['cfg.vits'])};DB.cfg.logo='don-lucho'` }), { p, ev } = o;
  let e = await nube(o, [{ id: 49, datos: P49, resumen: 'Solo el afiche del sorteo en la vitrina', autor: 'David' }]);
  await ev(`ui.tab='venta';render();1`); await W(600);
  ok(await ev(`vitActive().map(x=>x.id).join()`) === 'vsorteo1230,vhuevo1206,vpalta1212', 'antes: sorteo, huevo y palta');
  await ev(`DB.cart.items.push({id:DB.products[20].id,pres:'',qty:2});paintSale();save();1`);
  const antes = await ev(`JSON.stringify([DB.sales.length,DB.products.length,DB.cart.items,DB.shifts.length])`);
  await ev(`remState.dueno={t:Date.now(),dev:cloudLoad().dev};remPull()`); await W(1500);
  ok(/id=in\.\(49\)/.test(e.parche || ''), 'versión de hoy: avisa que aplicó el 49');
  ok(await ev(`vitActive().map(x=>x.id).join()`) === 'vsorteo1230', 'versión de hoy: el huevo y la palta ya no salen');
  let m = await mira(ev, 19); ok(m.v === 'FOTOS,sorteo-canastas-paneton.webp', 'versión de hoy: sorteo y fotos', m.v);
  ok(await ev(`JSON.stringify([DB.sales.length,DB.products.length,DB.cart.items,DB.shifts.length])`) === antes, 'ventas, productos y ticket iguales');
  await ev(`flush();1`); await W(1500); ok(!p.errs.length, 'sin errores', p.errs.join()); await o.b.close();
  // 2. la caja se cierra y se abre con la versión nueva
  o = await open({ root: N, dir: DIR, w: 1024, h: 768, sinSemilla: true }); p.errs = 0; const q = o.p, ew = o.ev; e = await nube(o, []); await ew(`ui.tab='venta';render();1`); await W(900);
  ok(await ew(`JSON.stringify(DB.cfg.vits.map(x=>[x.id,x.on,x.solo||0,x.pausa||0]))`) === JSON.stringify([['vsorteo1230', true, true, 0], ['vmvkbfbbq567', false, 0, 0], ['vmvkcxyvt70', false, 0, 0], ['vhuevo1206', true, 0, 0], ['vpalta1212', true, 0, 0]]), 'versión nueva: huevo y palta vuelven a quedar prendidos (esperando)');
  m = await mira(ew, 26); ok(m.v === 'sorteo-canastas-paneton.webp' && m.u.n === 1 && m.u.dots === 0, 'versión nueva: 26 segundos y SOLO el afiche del sorteo', JSON.stringify(m.u));
  ok(await ew(`JSON.stringify([DB.sales.length,DB.products.length,DB.cart.items,DB.shifts.length])`) === antes, 'ventas, productos y ticket siguen iguales'); await q.screenshot({ path: 'ncr_solo.png' });
  // se vende y se busca: la vitrina vuelve con el sorteo
  await q.click('#q'); await q.keyboard.type('leche', { delay: 30 }); await W(400); ok(await ew(`!!document.querySelector('#grid .vres')`), 'al buscar sale la lista'); await q.keyboard.press('Enter'); await W(500); m = await visto(ew); ok(m.img === 'sorteo-canastas-paneton.webp', 'y al agregar vuelve el sorteo', JSON.stringify(m));
  // Luis
  const luis = await ew(`(()=>{const so=vitSolo()[0];return so&&so.bar})()`); ok(luis === 'Sorteo', 'Luis sabe cuál sale sola');
  // Ajustes
  await ew(`ui.tab='aj';ui.atab='venta';render();1`); await W(500); const th = await ew(`JSON.stringify([...document.querySelectorAll('.vsth')].map(x=>x.querySelector('.vsth-n').textContent+(x.classList.contains('off')?' [gris]':'')))`); console.log('  Ajustes:', th); ok(/sale sola/.test(th) && (th.match(/en espera/g) || []).length === 2 && (th.match(/oculta/g) || []).length === 2, 'Ajustes dice cuál sale sola y cuáles esperan'); console.log('  Nota:', await ew(`[...document.querySelectorAll('.vted p.muted')].map(x=>x.textContent).find(x=>/sale sola/.test(x))`));
  await ew(`document.querySelector('.vsths').scrollIntoView({block:'center'});1`); await W(300); await q.screenshot({ path: 'ajustes.png' });
  // ocultar el sorteo: vuelven los demás; mostrarlo: otra vez solo
  await ew(`A.vson(document.querySelector('.vsth [data-a=vson][data-id=vsorteo1230]'));1`); ok(await ew(`vitLoop().map(x=>x.id).join()`) === 'vhuevo1206,vpalta1212,_fotos', 'si ocultan el del sorteo, vuelven huevo, palta y fotos'); await ew(`A.vson(document.querySelector('.vsth [data-a=vson][data-id=vsorteo1230]'));1`); ok(await ew(`vitLoop().map(x=>x.id).join()`) === 'vsorteo1230', 'y al mostrarlo otra vez sale solo');
  await ew(`flush();1`); await W(1200); ok(!q.errs.length, 'sin errores', q.errs.join()); await o.b.close();
  // 3. los días: 30 de diciembre todavía; 31 vuelven solos
  for (const [d, id, t] of [['2026-12-30T22:50:00-05:00', 'vsorteo1230', 'el 30 en la noche: solo el sorteo'], ['2026-12-31T07:00:00-05:00', 'vhuevo1206,vpalta1212,_fotos', 'el 31 en la mañana vuelven solos huevo, palta y fotos']]) { o = await open({ root: N, dir: DIR, w: 1024, h: 768, sinSemilla: true, reloj: d }); await nube(o, []); await o.ev(`ui.tab='venta';render();1`); await W(700); ok(await o.ev(`vitLoop().map(x=>x.id).join()`) === id, t, JSON.stringify(await visto(o.ev))); if (/31/.test(d.slice(8, 10))) await o.p.screenshot({ path: 'dia31.png' }); ok(!o.p.errs.length, 'sin errores'); await o.b.close(); }
  // 4. la caja se queda abierta y pasa la medianoche del 30 sin que nadie la toque
  o = await open({ root: N, dir: DIR, w: 1024, h: 768, sinSemilla: true, reloj: '2026-12-30T23:59:42-05:00' }); await nube(o, []); await o.ev(`ui.tab='venta';render();DB.cart.items=[{id:DB.products[20].id,pres:'',qty:2}];paintSale();1`); await W(700); const n0 = await visto(o.ev), tk = await o.ev(`JSON.stringify(DB.cart.items)+document.querySelector('.cart').innerHTML.length`);
  ok(n0.n === 1 && n0.img === 'sorteo-canastas-paneton.webp', 'a las 23:59 solo el sorteo', await o.ev(`new Date().toString().slice(4,24)`)); await W(27000); const n1 = await mira(o.ev, 26);
  ok(n1.u.n === 3 && n1.v === 'FOTOS,huevos-oferta-logo.webp,palta-oferta-logo.webp', 'pasada la medianoche cambia sola a huevo, palta y fotos', n1.v + ' · ' + await o.ev(`new Date().toString().slice(4,24)`)); ok(await o.ev(`JSON.stringify(DB.cart.items)+document.querySelector('.cart').innerHTML.length`) === tk, 'el ticket no se movió'); ok(!o.p.errs.length, 'sin errores', o.p.errs.join()); await o.b.close();
  console.log(mal ? 'MAL ' + mal : 'TODO BIEN');
})().catch(e => { console.log('EXC', e.stack.slice(0, 900)); process.exit(1); });
