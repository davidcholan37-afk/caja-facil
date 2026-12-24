// Trabajo de fondo: qué pasa en los 12 s después de una venta (guardar, subir a la nube) y con la caja quieta 40 s
const { open } = require('./lib.js'); const W = ms => new Promise(r => setTimeout(r, ms));
(async () => { for (const root of process.argv.slice(2)) { const o = await open({ root }), { p, ev, key, met, s } = o; const n = root.split('/').slice(-2)[0].padEnd(6);
  await o.cpu(6); await W(9000); // primera subida completa
  const mide = async (t, f, ms) => { await ev(`window.__L=[];if(!window.__po){window.__po=new PerformanceObserver(l=>l.getEntries().forEach(e=>__L.push([Math.round(e.startTime),Math.round(e.duration)])));__po.observe({entryTypes:['longtask']})};1`); const t0 = await ev('performance.now()'), a = await met(); await f(); await W(ms); const b = await met(), L = await ev('__L'); console.log(n, t.padEnd(30), 'trabajo', Math.round((b.TaskDuration - a.TaskDuration) * 1000), 'ms en', ms / 1000, 's · js', Math.round((b.ScriptDuration - a.ScriptDuration) * 1000), '· trabones', L.map(x => (x[0] - Math.round(t0)) + 'ms:' + x[1]).join(' ')); };
  await ev(`DB.cart.items=[{id:DB.products[60].id,pres:'',qty:1},{id:DB.products[90].id,pres:'',qty:2}];render();1`); await W(1500);
  await mide('venta y 12 s después', async () => { await key('F9'); await W(600); await key('Enter'); }, 12000);
  await mide('otra venta y 12 s después', async () => { await key('Enter'); await ev(`DB.cart.items=[{id:DB.products[61].id,pres:'',qty:1}];paintCart();1`); await key('F9'); await W(600); await key('Enter'); }, 12000);
  await ev(`A.newsale();1`); await W(800); await mide('quieta, ticket vacío (letrero)', async () => { }, 40000);
  console.log(n, 'subidas', o.subidas(), 'cf-cloud KB', await ev(`Math.round((localStorage.getItem('cf-cloud')||'').length/1024)`), 'err', p.errs.length); await o.b.close(); } })().catch(e => { console.log('EXC', e.stack.slice(0, 600)); process.exit(1); });
