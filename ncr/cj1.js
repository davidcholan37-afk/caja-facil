const { open, SEED } = require('./cj.js');
(async () => { const T = process.env.TAG || 'a', o = { seed: SEED, w: +(process.env.W || 1024), h: +(process.env.H || 768), dark: process.env.DARK === '1', ds: +(process.env.DS || 1) }, { b, p, ev, shot } = await open(o);
  await ev(`ui.tab='caja'; render(); 1`); await shot(T + '_caja', true); await shot(T + '_caja_v');
  await ev(`A.hoja({}); 1`); await p.waitForTimeout(300); const k = s => p.keyboard.type(s, { delay: 5 }), E = () => p.keyboard.press('Enter');
  if (o.w > 900) { // todo con teclado, como lo haría David
    await k('330'); await E(); await k('54'); await E(); await E(); await k('8'); await E(); await k('38.5y'); await E(); await E(); await shot(T + '_h1');
    await p.click('[data-a=hjmodo][data-w=T][data-v=todo]'); await p.click('[data-a=hjmodo][data-w=N][data-v=todo]'); await p.focus('#hj-v-2-h'); await E(); // fila vacía → retiros
    await k('6'); await E(); await k('Para el banco'); await E(); await k('Luis'); await E(); await k('150'); await E(); await shot(T + '_h2'); await E();
    await k('5'); await E(); await k('avi'); await p.waitForTimeout(150); await shot(T + '_h3s'); await E(); await k('10 pollos'); await E(); await k('120'); await E(); await E();
    await k('530'); await E(); await k('Verduras Rosita'); await E(); await k('F001-233'); await E(); await k('45'); await E(); await E(); await shot(T + '_h3'); await E();
    await k('7'); await E(); await k('carm'); await E(); await k('Arroz y aceite'); await E(); await k('23.5'); await E(); await shot(T + '_h4'); await E();
    const exp = await ev('hjCalc().exp'); await k(String((exp - 54).toFixed(2))); await E(); await k('222.4'); await shot(T + '_h5'); console.log('debe haber', exp, await ev('JSON.stringify(hjEstado())'));
    await p.click('#hjok'); await p.waitForTimeout(300); const mo = await p.evaluate(() => !document.querySelector('#modal').hidden && document.querySelector('#modal .sheet').innerText); if (mo) { console.log('MODAL', mo); await shot(T + '_mod'); await p.click('#cfYes'); }
    await shot(T + '_ok'); await p.click('[data-a=hjcerrar]').catch(e => console.log(e.message.slice(0, 80))); await shot(T + '_arq'); await p.click('#arqpib').catch(() => {}); await shot(T + '_arqp'); await p.keyboard.press('Escape'); await ev(`ui.tab='caja';render();1`); await shot(T + '_caja2', true);
  } else { await shot(T + '_h', true); await ev(`A.hjsec({dataset:{s:'p'}});1`); await shot(T + '_hp', true); }
  console.log('errores', p.errs.length, 'scroll lateral', await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)); await b.close(); })();
