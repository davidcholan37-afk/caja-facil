// Abre la caja como la NCR en el día más movido: 6 600 productos, ~17 000 ventas (oct–24 dic), modo rápido, vitrina con 2 afiches, reloj real (sin el reloj de mentira de Playwright)
const { chromium } = require('playwright'); const fs = require('fs');
exports.med = a => { const b = a.slice().sort((x, y) => x - y); return b.length ? b[b.length >> 1] : 0; };
exports.open = async (o = {}) => { const R = o.root, CO = { viewport: { width: o.w || 1024, height: o.h || 768 }, deviceScaleFactor: 1, serviceWorkers: 'block', timezoneId: 'America/Lima', locale: 'es-PE' }, LO = { executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', ...(o.args || [])] };
  // o.dir = carpeta del navegador en el disco (para apagarlo de golpe y volver a abrir)
  let b, ctx; if (o.dir) { ctx = await chromium.launchPersistentContext(o.dir, { ...LO, ...CO }); b = { close: () => ctx.close() }; } else { b = await chromium.launch(LO); ctx = await b.newContext(CO); }
  await ctx.addInitScript(l => { try { localStorage.setItem('cf-lite', l); if (!localStorage.getItem('cf-cloud')) localStorage.setItem('cf-cloud', JSON.stringify({ ses: { at: 'x', rt: 'r', exp: Date.now() + 9e9, user: { id: 'prueba', email: 'prueba@local' } }, neg: '11111111-1111-1111-1111-111111111111', negName: 'Don Lucho', dev: 'DPRUEBA', h: {}, estado: 'activo', chk: Date.now(), last: 0, voz: true })); } catch (e) {} }, o.lite === 0 ? '0' : '1');
  const cache = {}; let subidas = 0;
  await ctx.route('**/*', r => { const u = new URL(r.request().url()); if (u.hostname !== 'localhost') { if (!/supabase/.test(u.hostname)) return r.abort(); const H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'content-type': 'application/json' }, m = r.request().method(); if (m === 'OPTIONS') return r.fulfill({ status: 200, headers: H, body: '' }); if (/\/registros/.test(u.pathname) && m === 'POST') { subidas++; return r.fulfill({ status: 201, body: '', headers: H }); } if (/\/negocios/.test(u.pathname)) return r.fulfill({ status: 200, headers: H, body: JSON.stringify([{ id: '11111111-1111-1111-1111-111111111111', nombre: 'Don Lucho', estado: 'activo', soporte_hasta: null, vence: null, voz: true, voz_limite: 150 }]) }); return r.fulfill({ status: 200, headers: H, body: /admin/.test(u.pathname) ? 'false' : '[]' }); }
    let f = R + (u.pathname === '/' ? 'index.html' : decodeURIComponent(u.pathname.slice(1))); if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    if (!cache[f]) { let body = fs.readFileSync(f); if (/\/script\.js$/.test(u.pathname)) { const js = body.toString(), i = js.lastIndexOf('})();'); body = js.slice(0, i) + ';window.__ev=(s)=>eval(s);\n' + js.slice(i); } const ct = { js: 'text/javascript', css: 'text/css', html: 'text/html', woff2: 'font/woff2', png: 'image/png', webp: 'image/webp' }[f.split('.').pop()] || 'application/octet-stream'; cache[f] = { body, contentType: ct + (/text|java/.test(ct) ? '; charset=utf-8' : '') }; }
    r.fulfill(cache[f]); });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => { p.errs.push(e.message); console.log('ERR', e.message); }); const ev = s => p.evaluate(x => window.__ev(x), s);
  if (o.reloj) { await p.clock.install({ time: new Date(o.reloj) }); await p.clock.resume(); }
  await p.goto('http://localhost:9/'); await p.waitForTimeout(o.sinSemilla ? 2500 : 900);
  if (!o.sinSemilla) {
  await ev(`(${semilla.toString()})(${JSON.stringify({ prods: o.prods || 6600, dias: o.dias || 70, porDia: o.porDia || 250 })});1`);
  if (o.seed) await ev(o.seed + ';1');
  await ev(`saveAll();1`); await p.waitForTimeout(2500); await p.reload(); await p.waitForTimeout(2500); }
  const s = await ctx.newCDPSession(p);
  const K = { Enter: ['Enter', 13, '\r'], F9: ['F9', 120], F10: ['F10', 121], F2: ['F2', 113], Escape: ['Escape', 27], ArrowDown: ['ArrowDown', 40], ArrowUp: ['ArrowUp', 38] };
  const key = c => { const k = K[c]; const a = k ? { key: k[0], code: k[0], windowsVirtualKeyCode: k[1], text: k[2] } : { key: c, code: /\d/.test(c) ? 'Digit' + c : 'Key' + c.toUpperCase(), windowsVirtualKeyCode: c.toUpperCase().charCodeAt(0), text: c };
    return Promise.all([s.send('Input.dispatchKeyEvent', { type: 'keyDown', ...a }), s.send('Input.dispatchKeyEvent', { type: 'keyUp', key: a.key, code: a.code, windowsVirtualKeyCode: a.windowsVirtualKeyCode })]); };
  const cpu = r => s.send('Emulation.setCPUThrottlingRate', { rate: r });
  const met = async () => Object.fromEntries((await s.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
  await s.send('Performance.enable');
  return { b, ctx, p, ev, s, key, cpu, met, subidas: () => subidas }; };
function semilla(c) {
  let z = 12345; const rnd = () => (z = (z * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, ri = n => Math.floor(rnd() * n);
  DB.biz.name = 'Minimarket Don Lucho'; loadSample(); const base = DB.products.slice();
  const marcas = ['GLORIA', 'COSTEÑO', 'PRIMOR', 'BOLIVAR', 'SAPOLIO', 'LAIVE', 'DONOFRIO', 'NESTLE', 'KOLYNOS', 'SUAVE', 'ELITE', 'INCA KOLA', 'CIELO', 'SAN LUIS', 'FIELD', 'WINTERS', 'MOLITALIA', 'DON VITTORIO', 'NICOLINI', 'AJINOMOTO'], cosas = ['LECHE EVAPORADA', 'ARROZ EXTRA', 'ACEITE VEGETAL', 'DETERGENTE', 'LAVAVAJILLA', 'YOGURT FRESA', 'GALLETAS', 'CHOCOLATE', 'CREMA DENTAL', 'PAPEL HIGIENICO', 'SERVILLETAS', 'GASEOSA', 'AGUA SIN GAS', 'FIDEOS TALLARIN', 'SALSA DE TOMATE', 'MAYONESA', 'ATUN EN TROZOS', 'JABON', 'SHAMPOO', 'CAFE INSTANTANEO'], tam = ['400 GR', '1 KG', '900 ML', '500 GR', '250 ML', '1 LT', 'X 6 UND', '90 GR', '75 ML', '3 LT'];
  const cats = [...new Set(base.map(p => p.cat))];
  DB.products = base.map((p, i) => Object.assign({}, p, { code: String(i + 1), stock: null }));
  for (let i = DB.products.length; i < c.prods; i++) { const kg = i % 37 === 0, cost = r2(1 + rnd() * 18); DB.products.push({ id: 'mvka' + i.toString(36) + 'q', name: cosas[ri(20)] + ' ' + marcas[ri(20)] + ' ' + tam[ri(10)] + (i % 5 ? '' : ' ' + i), cat: cats[ri(cats.length)], unit: kg ? 'kg' : 'u', price: r2(cost * 1.2), cost, stock: null, min: 0, code: String(i + 1), bar: ['775' + String(1000000000 + i * 7919).slice(0, 10)], img: '', pres: [], recipe: [], igv: true, fav: i % 400 === 0 }); }
  for (let i = 0; i < 150; i++) DB.clients.push({ id: 'k' + i, name: 'Cliente ' + i, dt: 'DNI', doc: '4' + i, phone: '9' + i, addr: '', limit: 0, days: 0, note: '', t: 1 });
  for (let i = 0; i < 60; i++) DB.supp.push({ id: 'v' + i, name: 'Proveedor ' + i, phone: '', note: '', t: 1 });
  DB.cfg.view = 'vit'; DB.cfg.helada = null; DB.cfg.guia = { v: 1, t: 1, ok: { tienda: 1, prod: 1, equipos: 1, cajeros: 1, practica: 1, cierre: 1, estreno: 1 } }; DB.cfg.igvOn = false;
  DB.cfg.logo = 'don-lucho'; DB.cfg.vits = [{ id: 'v1', on: true, kind: 'img', img: 'img/vitrina/huevos-oferta-logo.webp', fit: 'contain' }, { id: 'v2', on: true, kind: 'img', img: 'img/vitrina/palta-oferta-logo.webp', fit: 'contain' }];
  const H = dkey(), ser = DB.cfg.series.NV, u = DB.users[0]; DB.sales = []; DB.moves = []; DB.kx = []; DB.log = []; DB.shifts = []; DB.closes = [];
  const pop = []; for (let i = 0; i < 700; i++) pop.push(DB.products[Math.floor(Math.pow(rnd(), 2.2) * DB.products.length)]);
  for (let d = c.dias; d >= 0; d--) { const k = addD(H, -d), t0 = pk(k).getTime(), sh = 'sh' + d, n = d ? c.porDia : 40; let tot = 0;
    DB.shifts.push({ id: sh, u: u.id, un: u.name, t0: t0 + 8 * 36e5, d0: k, open: 100, t1: d ? t0 + 22.8 * 36e5 : 0, d1: d ? k : undefined, q: {}, counted: 0, expected: 0, diff: 0, note: '', by: u.name });
    for (let i = 0; i < n; i++) { const m = 1 + ri(7), items = []; let sum = 0; for (let j = 0; j < m; j++) { const p = pop[ri(pop.length)], q = p.unit === 'kg' ? r3(.2 + rnd()) : 1 + (rnd() < .2 ? ri(4) : 0); items.push({ id: p.id, pres: '', name: p.name, price: p.price, cost: p.cost, qty: q, unit: p.unit, f: 1, quick: false, igv: true }); sum += p.price * q; } const a = redTo(r2(sum)); tot += a; ser.n++; const yp = rnd() < .45, fi = rnd() < .02, cl = fi ? DB.clients[ri(150)] : null;
      DB.sales.push({ id: ++DB.seq, doc: { type: 'NV', s: ser.s, n: ser.n }, t: t0 + (d ? 8 * 36e5 + i * (14.5 * 36e5 / n) : i * 2e4), date: k, user: u.id, uname: u.name, shift: sh, client: cl ? cl.id : '', cname: cl ? cl.name : '', cdt: '', cdoc: '', caddr: '', items, sub: r2(sum), disc: 0, red: r2(sum - a), total: a, gravada: 0, igv: 0, exo: 0, pays: [{ m: fi ? 'credito' : yp ? 'yape' : 'efectivo', amt: a }], recv: yp || fi ? 0 : a, change: 0, ref: '', mesa: 0, prev: 0, returns: [] }); }
    for (let i = 0; i < 9; i++) DB.moves.push({ id: 'm' + d + '-' + i, date: k, t: t0 + (9 + i) * 36e5, type: i % 3 ? 'gasto' : 'proveedor', amount: 20 + ri(80), note: 'Pago ' + i, u: u.name, uid: u.id, shift: sh, m: 'efectivo' });
    for (let i = 0; i < 25; i++) DB.log.push({ t: t0 + (8 + i / 2) * 36e5, d: k, u: u.name, a: 'Precio cambiado', x: 'Producto ' + i + ': S/ 2.50 → S/ 2.80' }); }
  DB.shifts[DB.shifts.length - 1].t0 = pk(H).getTime(); DB.shifts[DB.shifts.length - 1].t1 = 0;
}
