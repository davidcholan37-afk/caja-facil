// el paquete n.º 44 tal cual está en la nube, en una caja con los mismos 4 afiches de antes
const { open } = require('/home/claude/work/vit/lib2.js'), P = require('/home/claude/work/vit/paquete44.json'); const W = ms => new Promise(r => setTimeout(r, ms)); let mal = 0; const ok = (c, t, x = '') => { if (!c) mal++; console.log((c ? 'BIEN ' : 'MAL  ') + t, x); };
(async () => { const o = await open({ root: process.argv[2], w: 1024, h: 768, prods: 400, dias: 3, porDia: 20 }), { p, ev, ctx } = o; let dado = 0, parche = null;
  const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'content-type': 'application/json' };
  await ctx.route(/supabase.*\/cambios/, async r => { const m = r.request().method(); if (m === 'OPTIONS') return r.fulfill({ status: 200, headers: H, body: '' }); if (m === 'PATCH') { parche = r.request().url().split('?')[1]; return r.fulfill({ status: 204, headers: H, body: '' }); } return r.fulfill({ status: 200, headers: H, body: JSON.stringify(dado++ ? [] : [{ id: 44, datos: P, resumen: 'Afiche del sorteo en la vitrina', autor: 'David' }]) }); });
  await ev(`DB.cfg.view='vit';delete DB.cfg.vitRot;DB.cfg.vits=${JSON.stringify(P.c['cfg.vits'].slice(1))};DB.biz.name='Minimarket Don Lucho';save();ui.tab='venta';render();1`); await W(700);
  const nv = await ev('DB.sales.length'), np = await ev('DB.products.length'), tk = await ev(`JSON.stringify(DB.cart.items)`);
  await ev(`remState.dueno={t:Date.now(),dev:cloudLoad().dev};remPull()`); await W(1800);
  ok(/id=in\.\(44\)/.test(parche || ''), 'la caja avisa que aplicó el 44', parche);
  ok(await ev(`JSON.stringify(DB.cfg.vits.map(x=>x.id+(x.on?'':'·off')))`) === JSON.stringify(['vsorteo1229', 'vmvkbfbbq567·off', 'vmvkcxyvt70·off', 'vhuevo1206', 'vpalta1212']), 'los 5 afiches, los apagados siguen apagados');
  ok(await ev(`vitActive().map(x=>x.id).join()`) === 'vsorteo1229,vhuevo1206,vpalta1212', 'activos: sorteo, huevo y palta');
  ok(await ev(`DB.log.slice(-3).some(x=>x.a==='Vitrina'&&/David/.test(x.u))`), 'queda en la Bitácora', await ev(`JSON.stringify(DB.log.slice(-2).map(x=>[x.u,x.a,x.x]))`));
  ok(await ev('DB.sales.length') === nv && await ev('DB.products.length') === np && await ev(`JSON.stringify(DB.cart.items)`) === tk, 'ventas, productos y ticket iguales');
  let s = ''; for (let i = 0; i < 40 && !/sorteo/.test(s); i++) { s = await ev(`(()=>{const i=document.querySelector('#grid .vsl.on .vimg');return i?i.src:''})()`); if (!/sorteo/.test(s)) await W(700); }
  ok(/sorteo-canastas/.test(s), 'se ve en la vitrina', await ev(`(document.querySelector('#grid .vsbar')||{}).textContent`)); await p.screenshot({ path: '/home/claude/work/vit/llega44.png' });
  ok(!p.errs.length, 'sin errores', p.errs.join()); await o.b.close(); console.log(mal ? 'MAL ' + mal : 'TODO BIEN'); })().catch(e => { console.log('EXC', e.stack.slice(0, 900)); process.exit(1); });
