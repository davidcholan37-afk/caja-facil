const {open}=require('/home/claude/work/ncr/cj.js');const {TIENDA}=require('/home/claude/work/ger/tienda.js');
(async()=>{const o=await open({now:'2026-12-23T19:46:00-05:00'}),{p,ev,ctx}=o;await ev(TIENDA({seed:7,extra:6400,tk:380}));
 console.log('ventas',await ev('DB.sales.length'),'productos',await ev('DB.products.length'));await ev("go('venta');DB.cfg.t3=t3Arma(9,8);DB.cfg.t3.ok=true;t3Ver++;1");const c=await ctx.newCDPSession(p);await p.clock.resume();
 const real=()=>p.evaluate(()=>0);await c.send('Emulation.setCPUThrottlingRate',{rate:6});
 const m=async(n,s,rep=3)=>{const t=[];for(let i=0;i<rep;i++){const r=await ev(`(()=>{${s.pre||''};const a=new Date().getTime();const t0=window.__pn?__pn():performance.now();${s.do};document.body.offsetHeight;return (window.__pn?__pn():performance.now())-t0})()`);t.push(Math.round(r));await p.waitForTimeout(250);}console.log(n.padEnd(46),t.join(' / '),'ms')};
 await m('abrir por primera vez (nada recordado)',{pre:"go('venta');t3DtM=null;t3SmM=new Map();t3PrM=null;ui.t3=null",do:"go('tie');t3Dibuja()"});
 await m('volver a abrir',{pre:"go('venta')",do:"go('tie');t3Dibuja()"});
 for(const t of ['donde','rep','marca','idea','arm','plata'])await m('pestaña '+t,{pre:"ui.t3.tab='x'",do:`ui.t3.tab='${t}';t3IdM=null;render();t3Dibuja()`},2);
 await m('girar: un cuadro',{do:'for(let i=0;i<20;i++){t3.yaw+=.05;t3Dibuja()}'});console.log('   (÷20 = ms por cuadro)');
 await m('buscar una letra más',{pre:"ui.t3.tab='donde';render()",do:"t3Busca('gal')"});
 await m('después de una venta, volver a Cuánto deja',{pre:"go('venta');DB.sales.push(Object.assign({},DB.sales[DB.sales.length-1],{id:++DB.seq,date:dkey(),t:Date.now()}));DBV++;ui.t3.tab='plata'",do:"go('tie');t3Dibuja()"});
 await m('(comparar) abrir Reportes 30 días',{pre:"go('venta');ui.range='mes'",do:"go('rep')"});
 await m('(comparar) abrir Vender',{pre:"go('tie')",do:"go('venta')"});
 console.log('memoria de caras',await ev("(()=>{let b=0;t3.tex.forEach(t=>b+=t.c.width*t.c.height*4);return (b/1048576).toFixed(1)+' MB en '+t3.tex.size})()"));
 // quieto no pinta
 await ev("go('tie');window.__n=0;const f=t3Dibuja;1");const n=await p.evaluate(()=>new Promise(r=>{let n=0;const o=CanvasRenderingContext2D.prototype.clearRect;CanvasRenderingContext2D.prototype.clearRect=function(){n++;return o.apply(this,arguments)};setTimeout(()=>r(n),3000)}));console.log('pintadas en 3 s sin tocar nada:',n);
 console.log('errores',p.errs.length);await o.b.close();})().catch(e=>{console.log('EXC',e.message.slice(0,900));process.exit(1)});
