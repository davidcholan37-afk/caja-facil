const { open } = require('/home/claude/work/vit/lib2.js'); const W = ms => new Promise(r => setTimeout(r, ms));
(async () => { const o = await open({ root: '/home/claude/work/vit/rama/', ds: 2, w: 1024, h: 768, prods: 300, dias: 3, porDia: 20 }), { p, ev } = o;
  await ev(`Object.assign(cloud.st||cloudLoad(),{admin:false,sop:null});cloudStore();1`);
  // el mismo camino que hará la persona: MENÚ › Ajustes › Nube
  await p.click('.tb-menu'); await W(400); await p.screenshot({ path: '/home/claude/work/vit/perm0.png' });
  await p.locator('.mnu [data-a=tab]', { hasText: 'Ajustes' }).first().click(); await W(500);
  console.log(await ev(`JSON.stringify([...document.querySelectorAll('#view button')].slice(0,16).map(b=>b.textContent.trim().slice(0,30)))`));
  await p.locator('#view button', { hasText: 'Más opciones' }).first().click(); await W(400); await p.screenshot({ path: '/home/claude/work/vit/perm0b.png' }); console.log(await ev(`JSON.stringify([...document.querySelectorAll('#view button')].slice(0,16).map(b=>b.textContent.trim().slice(0,30)))`)); await p.locator('#view button', { hasText: /^Nube$/ }).first().click(); await W(500);
  const b = p.locator('[data-a=sopon][data-h="24"]'); console.log('botones', await b.count()); await b.scrollIntoViewIfNeeded(); await W(300);
  await p.screenshot({ path: '/home/claude/work/vit/perm1.png' }); console.log(JSON.stringify(await b.boundingBox()), 'errores', p.errs.length); await o.b.close(); })().catch(e => { console.log('EXC', e.stack.slice(0, 700)); process.exit(1); });
