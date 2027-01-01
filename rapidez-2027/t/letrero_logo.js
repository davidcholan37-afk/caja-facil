// pruebas del logo propio (img/logos/): sin internet, primera vez, valores raros, a distancia, otras tiendas
const {open,SEED}=require('/home/claude/work/nuevo/suite/ncr_cj.js');const W=ms=>new Promise(r=>setTimeout(r,ms));let mal=0;const ok=(c,t,x='')=>{if(!c)mal++;console.log((c?'BIEN ':'MAL  ')+t+(x!==''?' · '+x:''))};
const ST=`(()=>{const c=document.querySelector('#topbar .tb-c'),g=document.querySelector('.celg'),v=e=>!!e&&e.getClientRects().length>0;return {tira:c.classList.contains('lg'),img:v(c.querySelector('.tb-lg')),nom:v(c.querySelector('.tb-name')),cel:!!g&&g.classList.contains('lg'),rojo:!!g&&!g.classList.contains('lg')}})()`;
(async()=>{
 const o=await open({root:'/home/claude/work/nuevo/n7/',now:'2026-12-26T14:05:00-05:00',seed:SEED+`;DB.cfg.view='vit';DB.cfg.helada=null;`}),{p,ev,ctx}=o;await W(900);
 let s=await ev(ST);ok(!s.tira&&!s.img&&s.nom&&s.rojo,'sin logo: letrero rojo con el nombre',JSON.stringify(s));
 // primera vez: no hay marca en el equipo
 let ped=[];p.on('request',r=>{if(/logos/.test(r.url()))ped.push(r.url().split('/').pop())});
 await ev(`DB.cfg.logo='don-lucho';topBar();paintCart();1`);s=await ev(ST);const s0=JSON.stringify(s);await W(900);s=await ev(ST);
 ok(s.tira&&s.img&&!s.nom&&s.cel&&!s.rojo,'con logo: sale en la franja y en el ticket vacío','al instante '+s0+' → '+JSON.stringify(s));ok(ped.length>=5,'baja sus 5 imágenes',ped.join());
 ok(await ev(`localStorage.getItem('cf-logo-tira')+'|'+localStorage.getItem('cf-logo-cel')`)==='don-lucho|don-lucho','el equipo recuerda que ya bajaron');
 const alt=await ev(`document.querySelector('.tb-lg').alt`);ok(alt==='Minimarket Don Lucho','el logo tiene el nombre para lectores de pantalla',alt);
 // al recargar no se ve el rojo ni un instante
 await ev('save();1');await W(500);await p.addInitScript(()=>{window.__v=[];const f=()=>{const g=document.querySelector('.celg'),c=document.querySelector('#topbar .tb-c');if(g||c)window.__v.push((c&&c.classList.contains('lg')?1:0)+'/'+(g?(g.classList.contains('lg')?1:0):'-'));requestAnimationFrame(f)};requestAnimationFrame(f)});
 await p.reload();await W(1800);const v=await p.evaluate(()=>[...new Set(window.__v)].join(' '));ok(!/0/.test(v),'al volver a abrir sale directo el logo nuevo',v);
 // el minuto cambia y el logo sigue pintado en el mismo cuadro
 ok(await ev(`(()=>{const b=document.querySelector('#topbar');b._h='';topBar();const i=b.querySelector('.tb-lg');return i.complete&&i.naturalWidth>0})()`),'al cambiar la hora el logo no parpadea');
 // con productos, sin productos, cobro
 await ev(`addToCart(DB.products[0].id,'',1);1`).catch(()=>{});await W(300);const hay=await ev(`[DB.cart.items.length,!!document.querySelector('.celg')].join()`);
 if(/^0/.test(hay)){await p.fill('#q','1');await p.keyboard.press('Enter');await W(400);}ok(await ev(`DB.cart.items.length>0&&!document.querySelector('.celg')`),'con un producto el letrero se va',hay);
 await ev(`DB.cart.items=[];save();render();1`);await W(400);ok((await ev(ST)).cel,'al vaciar el ticket vuelve');
 // giro: corre y termina
 await ev(`toque=0;celGo();1`);await W(300);const n1=await ev(`document.querySelectorAll('.celg')[0].getAnimations({subtree:true}).length`);await W(900);const n2=await ev(`document.querySelectorAll('.celg')[0].getAnimations({subtree:true}).length`);await W(2600);const n3=await ev(`document.querySelectorAll('.celg')[0].getAnimations({subtree:true}).length`);ok(n1>0&&n2>0&&n3===0,'se enciende, gira y queda quieto',[n1,n2,n3].join('→'));
 // valores raros
 for(const x of ['"constructor"','"../x"','5','null','{}','"toString"','""','["don-lucho"]']){await ev(`DB.cfg.logo=${x};topBar();paintCart();1`);s=await ev(ST);ok(!s.tira&&s.nom&&s.rojo,'logo = '+x+': letrero de siempre');}
 // otras pantallas
 await ev(`DB.cfg.logo='don-lucho';ui.tab='prod';render();1`);await W(400);s=await ev(ST);ok(s.img&&!s.nom,'en Productos también sale en la franja');await ev(`ui.tab='venta';render();1`);
 // llega a distancia
 await ev(`delete DB.cfg.logo;topBar();paintCart();remApply({c:{'cfg.logo':'don-lucho'},log:[{u:'David',a:'Logo',x:'Logo nuevo'}]},false,{autor:'David',resumen:'logo'});save();softSale();1`);await W(500);s=await ev(ST);ok(s.img&&s.cel,'llega a distancia y se ve sin cerrar la caja',JSON.stringify(s));
 ok(!p.errs.length,'sin errores',p.errs.join());await o.b.close();
 // sin internet la primera vez
 const q=await open({root:'/home/claude/work/nuevo/n7/',now:'2026-12-26T14:05:00-05:00',seed:SEED+`;DB.cfg.view='vit';DB.cfg.helada=null;`});await q.ctx.route(/logos/,r=>r.abort());await q.ev(`DB.cfg.logo='don-lucho';topBar();paintCart();1`);await W(900);s=await q.ev(ST);ok(!s.img&&s.nom&&s.rojo,'si las imágenes no bajan queda el letrero rojo',JSON.stringify(s));
 await q.ctx.unroute(/logos/);await q.p.clock.fastForward(61000);await W(400);await q.ev('topBar();paintCart();1');await W(900);s=await q.ev(ST);ok(s.img&&s.cel,'al minuto lo vuelve a intentar y ya sale',JSON.stringify(s));
 // el equipo creía tenerlas y ya no están
 await q.ev('save();1');await W(400);await q.ctx.route(/logos/,r=>r.abort());await q.p.reload();await W(2200);s=await q.ev(ST);ok(!s.img&&s.nom&&s.rojo,'si un día no bajan, vuelve al rojo',JSON.stringify(s));ok(!q.p.errs.length,'sin errores',q.p.errs.join());await q.b.close();
 console.log(mal?'MAL '+mal:'TODO BIEN');})().catch(e=>{console.log('EXC',e.stack.slice(0,700));process.exit(1)});
