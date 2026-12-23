const {open}=require('/home/claude/work/ncr/cj.js');const {TIENDA}=require('./tienda.js');
(async()=>{const o=await open({now:'2026-11-18T12:00:00-05:00'}),{p,ev}=o; let A=[],N=[],W=[],Wn=[]; for(const seed of [3,11,29,47,61,90]){ await ev(TIENDA({seed,limpia:1}));
 const r=JSON.parse(await ev(`(()=>{const G=geDatos(),F=gePronostico(G),D=geDecide(G);
  // contra lo más simple: «lo mismo que la semana pasada»
  const L=F.T.L,R=L.reduce((a,x)=>a+x.real,0),nv=1-L.reduce((a,x)=>a+Math.abs(x.real-G.tot[x.i-7]),0)/R;
  let r=0,e=0,en=0;const wfT=geSemana(G.tot,G);G.P.forEach(x=>{const p=prod(x.id);if(p.unit!=='kg')return;L.forEach(({i})=>{const es=geEspera(x.q,G,G.wd[i],i,geSemana(G.tot,G,i));r+=x.q[i];e+=Math.abs(es-x.q[i]);en+=Math.abs(x.q[i-7]-x.q[i]);})});
  return JSON.stringify({a:F.T.acierto,nv,v:1-e/r,vn:1-en/r,D:D.map(d=>d.k+': '+d.t)})})()`)); A.push(r.a);N.push(r.nv);W.push(r.v);Wn.push(r.vn);console.log(seed,'acierto',(r.a*100).toFixed(1),'semana pasada',(r.nv*100).toFixed(1),'| verduras',(r.v*100).toFixed(1),(r.vn*100).toFixed(1),'|',r.D.join(' ; ')||'(nada)');}
 const m=l=>(l.reduce((a,b)=>a+b)/l.length*100).toFixed(1);console.log('promedio',m(A),'vs',m(N),'| verduras',m(W),'vs',m(Wn));
 // tienda grande y equipo lento
 await ev(TIENDA({seed:7,tk:480,extra:6400}));const c=await o.ctx.newCDPSession(p);await c.send('Emulation.setCPUThrottlingRate',{rate:6});const t=[];for(let i=0;i<5;i++)t.push(JSON.parse(await ev(`(()=>{geMemo=null;ui.gr=null;const a=performance.now();go('ger');const b=performance.now();go('prod');const x=performance.now();go('ger');const d=performance.now();return JSON.stringify([Math.round(b-a),Math.round(d-x)])})()`)));console.log('CPU 6x, ventas',await ev('DB.sales.length'),'productos',await ev('DB.products.length'),'abrir (1.ª vez, otra vez) ms',JSON.stringify(t));
 console.log('sin ventas:',await ev("DB.sales=[];DB.ger=[];DBV++;geMemo=null;ui.gr=null;go('ger');ui.tab+' '+document.querySelector('#view').textContent.slice(0,90)"));console.log('errores',p.errs.join('|'));await o.b.close();})().catch(e=>{console.log('EXC',e.message.slice(0,500));process.exit(1)});
