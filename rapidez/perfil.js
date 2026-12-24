// Qué funciones de la caja gastan más en la hora punta (perfil de JavaScript, CPU 6x)
const { open } = require('./lib.js'); const W = ms => new Promise(r => setTimeout(r, ms));
(async () => { const root = process.argv[2], o = await open({ root }), { p, ev, key, b, s } = o;
  const bars = await ev(`DB.products.filter((x,i)=>x.bar&&x.unit==='u'&&i%131===7).slice(0,48).map(x=>x.bar[0])`);
  await ev(`document.querySelector('#q').focus();1`); await o.cpu(6); await W(1500); await s.send('Profiler.enable'); await s.send('Profiler.setSamplingInterval', { interval: 250 }); await s.send('Profiler.start');
  let bi = 0; for (let v = 0; v < 6; v++) { for (let k = 0; k < 6; k++) { const ps = []; for (const c of bars[bi++]) { ps.push(key(c)); await W(8); } ps.push(key('Enter')); await Promise.all(ps); await W(260); } await key('F9'); await W(420); await key('Enter'); await W(260); }
  const { profile: P } = await s.send('Profiler.stop'); await b.close();
  const N = new Map(P.nodes.map(n => [n.id, n])), par = new Map(); P.nodes.forEach(n => (n.children || []).forEach(c => par.set(c, n.id))); const self = new Map(); P.samples.forEach((id, i) => self.set(id, (self.get(id) || 0) + P.timeDeltas[i] / 1000));
  const nm = n => (n.callFrame.functionName || '(sin nombre)') + ':' + (n.callFrame.lineNumber + 1); const S = {}, I = {};
  for (const [id, ms] of self) { const n = N.get(id); S[nm(n)] = (S[nm(n)] || 0) + ms; const seen = new Set(); let x = id; while (x !== undefined) { const k = nm(N.get(x)); if (!seen.has(k)) { seen.add(k); I[k] = (I[k] || 0) + ms; } x = par.get(x); } }
  const top = (O, n) => Object.entries(O).filter(([k]) => !/^\((program|idle|root)\)/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, n); console.log('--- tiempo propio'); console.log(top(S, 32).map(([k, v]) => v.toFixed(0).padStart(6) + ' ms  ' + k).join('\n')); console.log('--- con lo que llama'); console.log(top(I, 70).map(([k, v]) => v.toFixed(0).padStart(6) + ' ms  ' + k).join('\n'));
  // quién llama a las funciones del navegador que obligan a calcular la pantalla
  const nat = {}; for (const [id, ms] of self) { const n = N.get(id); if (n.callFrame.url) continue; const q = N.get(par.get(id)); if (!q) continue; const k = nm(n).replace(/:0$/, '') + '  <-  ' + nm(q); nat[k] = (nat[k] || 0) + ms; } console.log('--- funciones del navegador y quién las llama'); console.log(top(nat, 40).map(([k, v]) => v.toFixed(0).padStart(6) + ' ms  ' + k).join('\n'));
})().catch(e => { console.log('EXC', e.stack.slice(0, 600)); process.exit(1); });
