// el paquete n.º 44 tal cual está en la nube, en una caja con los mismos 4 afiches de antes
const { open } = require('/home/claude/work/vit/lib2.js'), P = require('/home/claude/work/logo/caja/paquete46.json'); const W = ms => new Promise(r => setTimeout(r, ms)); let mal = 0; const ok = (c, t, x = '') => { if (!c) mal++; console.log((c ? 'BIEN ' : 'MAL  ') + t, x); };
(async () => { const o = await open({ root: process.argv[2], w: 1024, h: 768, prods: 400, dias: 3, porDia: 20 }), { p, ev, ctx } = o; let dado = 0, parche = null;
  const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'content-type': 'application/json' };
  await ctx.route(/supabase.*\/cambios/, async r => { const m = r.request().method(); if (m === 'OPTIONS') return r.fulfill({ status: 200, headers: H, body: '' }); if (m === 'PATCH') { parche = r.request().url().split('?')[1]; return r.fulfill({ status: 204, headers: H, body: '' }); } return r.fulfill({ status: 200, headers: H, body: JSON.stringify(dado++ ? [] : [{ id: 46, datos: P, resumen: 'Afiche del sorteo en la vitrina', autor: 'David' }]) }); });
  await ev(`DB.cfg.view='vit';delete DB.cfg.vitRot;DB.cfg.vits=${JSON.stringify(require('/home/claude/work/logo/caja/paquete45.json').c['cfg.vits'])};DB.biz.name='Minimarket Don Lucho';DB.cfg.logo='don-lucho';save();ui.tab='venta';render();1`); await W(700);
  const nv = await ev('DB.sales.length'), np = await ev('DB.products.length'), tk = await ev(`JSON.stringify(DB.cart.items)`);
  await ev(`remState.dueno={t:Date.now(),dev:cloudLoad().dev};remPull()`); await W(1800);
  ok(/id=in\.\(46\)/.test(parche || ''), 'la caja avisa que aplicó el 46', parche);
  ok(await ev(`JSON.stringify(DB.cfg.vits.map(x=>x.id+(x.on?'':'·off')))`) === JSON.stringify(['vsorteo1230', 'vmvkbfbbq567·off', 'vmvkcxyvt70·off', 'vhuevo1206', 'vpalta1212']), 'los 5 afiches, los apagados siguen apagados');
  ok(await ev(`vitActive().map(x=>x.id).join()`) === 'vsorteo1230,vhuevo1206,vpalta1212', 'activos: sorteo, huevo y palta');
  ok(await ev(`DB.log.slice(-3).some(x=>x.a==='Vitrina'&&/David/.test(x.u))`), 'queda en la Bitácora', await ev(`JSON.stringify(DB.log.slice(-2).map(x=>[x.u,x.a,x.x]))`));
  ok(await ev('DB.sales.length') === nv && await ev('DB.products.length') === np && await ev(`JSON.stringify(DB.cart.items)`) === tk, 'ventas, productos y ticket iguales');
  let s = ''; for (let i = 0; i < 40 && !/sorteo-canastas-peru/.test(s); i++) { s = await ev(`(()=>{const i=document.querySelector('#grid .vsl.on .vimg');return i?i.src:''})()`); if (!/sorteo-canastas-peru/.test(s)) await W(700); }
  ok(/sorteo-canastas-peru/.test(s), 'se ve en la vitrina', await ev(`(document.querySelector('#grid .vsbar')||{}).textContent`)); await W(500); await p.screenshot({ path: process.argv[3] });
  console.log('logo en la caja:', await ev(`[DB.cfg.logo,!!document.querySelector('#topbar .tb-lg'),!!document.querySelector('.celg.lg')].join()`), '· afiches:', await ev(`vitActive().map(x=>x.img.split('/').pop()+(x.h?' hasta '+x.h:'')).join(' | ')`));
  ok(await ev(`(async()=>{for(const v of vitActive()){const r=await fetch(v.img);if(!r.ok)return false}return true})()`), 'las 3 imágenes existen');
  ok(!p.errs.length, 'sin errores', p.errs.join()); await o.b.close(); console.log(mal ? 'MAL ' + mal : 'TODO BIEN'); })().catch(e => { console.log('EXC', e.stack.slice(0, 900)); process.exit(1); });
