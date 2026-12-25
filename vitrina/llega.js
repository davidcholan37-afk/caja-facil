// el afiche llega a la caja igual que un cambio del dueño: se suma a los que ya están, se turna, lleva su rótulo, queda guardado y se va solo el 30
const { open } = require('/home/claude/work/vel/lib.js'); const W = ms => new Promise(r => setTimeout(r, ms)); let mal = 0; const ok = (c, t, x = '') => { if (!c) mal++; console.log((c ? 'BIEN ' : 'MAL  ') + t, x); };
const VIEJOS = [{ id: 'vhuevo1206', on: true, kind: 'img', img: 'img/vitrina/huevos-oferta-vitrina.webp', fit: 'contain', zoom: 100, tx: 0, ty: 0, bg: '#FFE500', ts: 1, txt: [] }, { id: 'vpalta1212', on: true, kind: 'img', img: 'img/vitrina/palta-oferta-don-lucho.webp', fit: 'contain', zoom: 100, tx: 0, ty: 0, bg: '#2A2A2E', ts: 2, txt: [] }];
const NUEVO = { id: 'vsorteo1229', on: true, kind: 'img', img: 'img/vitrina/sorteo-canastas-don-lucho.webp', fit: 'contain', zoom: 100, tx: 0, ty: 0, bg: '#6B0007', ts: 3, txt: [], h: '2026-12-29', bar: 'Sorteo' };
(async () => { const [root, tag] = [process.argv[2], process.argv[3]], o = await open({ root, w: 1024, h: 768 }), { p, ev, ctx } = o; let dado = 0, patch = 0;
  const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'content-type': 'application/json' };
  await ctx.route(/supabase.*\/cambios/, async r => { const m = r.request().method(); if (m === 'OPTIONS') return r.fulfill({ status: 200, headers: H, body: '' }); if (m === 'PATCH') { patch++; return r.fulfill({ status: 204, headers: H, body: '' }); } const l = dado++ ? [] : [{ id: 91, datos: { c: { 'cfg.vits': [NUEVO, ...VIEJOS] } }, resumen: 'Afiche del sorteo en la vitrina', autor: 'David' }]; return r.fulfill({ status: 200, headers: H, body: JSON.stringify(l) }); });
  await ev(`DB.cfg.view='vit';DB.cfg.vitRot=3;DB.cfg.vits=${JSON.stringify(VIEJOS)};DB.biz.name='Minimarket Don Lucho';save();ui.tab='venta';render();1`); await W(600);
  const ve = () => ev(`(()=>{const i=document.querySelector('#grid .vsl.on .vimg'),b=document.querySelector('#grid .vsbar');return (b?b.textContent:'-')+' | '+(i?i.src.split('/').pop():'fotos')+' | '+document.querySelectorAll('#grid .vsl').length})()`);
  console.log('hoy     ', await ve());
  await ev(`remState.dueno={t:Date.now(),dev:cloudLoad().dev};remPull()`); await W(1800);
  ok(await ev(`DB.cfg.vits.length`) === 3, 'quedan los 3 afiches'); ok(patch === 1, 'se avisó a la nube');
  const v = new Set(); for (let i = 0; i < 9; i++) { v.add(await ve()); await W(1600); } console.log([...v].map(x => '   ' + x).join('\n'));
  ok([...v].some(x => /sorteo-canastas/.test(x)), 'sale el del sorteo'); ok([...v].some(x => /huevos/.test(x)) && [...v].some(x => /palta/.test(x)) && [...v].some(x => /fotos/.test(x)), 'siguen el huevo, la palta y las fotos');
  console.log('rótulo:', [...v].find(x => /sorteo-canastas/.test(x)).split(' | ')[0]);
  const g = await ev(`(async()=>{const q=(k)=>new Promise((r)=>{const z=idb.transaction('kv').objectStore('kv').get(k);z.onsuccess=()=>r(z.result)});const c=JSON.parse(await q('core'));return JSON.stringify(c.cfg.vits.map(x=>[x.id,x.h||'',x.bar||'']))})()`); console.log('en el disco:', g);
  for (let i = 0; i < 12 && !/sorteo-canastas/.test(await ve()); i++) await W(900); await W(500); await p.screenshot({ path: `/home/claude/work/vit/llega_${tag}.png` });
  // al buscar se quita y al terminar vuelve
  await p.click('#q'); await p.keyboard.type('a', { delay: 30 }); await W(500); ok(!(await ev(`!!document.querySelector('#grid .vslides')`)), 'al buscar no estorba'); await p.keyboard.press('Backspace'); await W(500); ok(await ev(`!!document.querySelector('#grid .vslides')`), 'al borrar vuelve');
  // el 29 todavía sale; el 30 ya no
  for (const [d, n] of [['2026-12-29T16:00:00-05:00', 3], ['2026-12-30T07:00:00-05:00', 2]]) { await p.clock.setSystemTime(new Date(d)); ok(await ev(`vitActive().length`) === n, d.slice(0, 10) + ': afiches activos', String(await ev(`vitActive().map(x=>x.id).join(', ')`))); }
  ok(!p.errs.length, 'sin errores', p.errs.join()); await o.b.close(); console.log(mal ? 'MAL ' + mal : 'TODO BIEN'); })().catch(e => { console.log('EXC', e.stack.slice(0, 900)); process.exit(1); });
