// 400 operaciones al azar (ventas de todo tipo, devoluciones, anulaciones, precios, caja, bitácora llena…) con pausas cortas al azar.
// En CADA escritura se compara lo que se manda al disco con lo que habría escrito la versión de siempre: tiene que ser idéntico.
const { open } = require('./lib.js'); const W = ms => new Promise(r => setTimeout(r, ms));
(async () => { const root = process.argv[2] || '/home/claude/work/vel/dev/', SEM = +process.env.SEM || 7, N = +process.env.N || 400; const o = await open({ root, prods: 900, dias: 40, porDia: 60, seed: `DB.products.slice(100,400).forEach((p,i)=>{p.stock=500+i});DB.products[120].recipe=[{id:DB.products[130].id,qty:.5}];DB.cfg.pts.on=true;DB.cfg.sellNeg=true;${process.env.EXTRA || ''}` }), { p, ev } = o; let z = SEM; const rnd = () => (z = (z * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff, ri = n => Math.floor(rnd() * n);
  await ev(`window.__R={n:0,rapidas:0,mal:[],tandas:0};(()=>{const e=escribe;escribe=function(p,g){const R=__R;R.n++;for(const [k,v] of p){let q;if(k==='core')q=coreJSON();else if(k==='tk')q=cartJSON();else if(k.startsWith('m:'))q=monthJSON(k.slice(2));else continue;if(q!==v&&JSON.stringify(JSON.parse(v))!==q)R.mal.push(k+' '+v.length+' vs '+q.length)}return e.call(this,p,g)};const me=memoEscribe;memoEscribe=function(x){__R.rapidas++;return me.call(this,x)};const ma=memoArma;memoArma=function(x){__R.tandas++;return ma.call(this,x)}})();1`);
  await ev(`window.__op=(k,a,b,c)=>{const P=DB.products,S=DB.sales,H=dkey();try{switch(k){
    case 0:{const n=1+a%6;DB.cart.items=[];for(let i=0;i<n;i++){const x=P[(b+i*37)%P.length];DB.cart.items.push({id:x.id,pres:'',qty:x.unit==='kg'?r3(.2+(c%80)/100):1+c%3})}if(a%9===0)DB.cart.items.push({id:'q'+c,pres:'',quick:true,name:'Suelto "ñ" '+c,price:1.37,qty:1});DB.cart.client=a%4===0?DB.clients[b%50].id:'';paintSale();const T=cartTotals();const m=DB.cart.client?'credito':a%2?'yape':'efectivo';finalizeSale(T.total>0?[{m,amt:T.total}]:[],T.total,{});return 'venta'}
    case 1:{const s=S[S.length-1-a%25];if(!s||s.void)return'';s.returns=s.returns||[];s.returns.push({t:Date.now(),date:H,items:[],amount:.1,m:'efectivo'});save(s.date);return 'devolución'}
    case 2:{const s=S[S.length-1-a%30];s.void={t:Date.now(),why:'x'};save(s.date);log('Venta anulada','n '+s.id);return 'anula'}
    case 3:{const x=P[b%P.length];x.price=r2(x.price+.1);log('Precio cambiado',x.name+' → '+x.price+' 😀 ½ ñ '+String.fromCharCode(0xD83D));if(c%7===0)x.name+=' “nuevo” — ✓';save();return 'precio'}
    case 4:{addMove('gasto',1+a%20,'Gasto '+c);return 'gasto'}
    case 5:{const m=DB.moves[DB.moves.length-1-a%5];DB.moves=DB.moves.filter(x=>x!==m);save(m.date);return 'borra mov'}
    case 6:{log('Algo','sin guardar '+c);return 'log solo'}
    case 7:{DB.cart.items.push({id:P[b%P.length].id,pres:'',qty:1});saveCart();return 'ticket'}
    case 8:{for(let i=0;i<900;i++)log('Lleno','x'+i+c);return 'bitácora llena'}
    case 9:{const x=P[100+b%300];stockAdd(x,5,'ingreso','r');save();return 'ingreso'}
    case 10:{const s=S.find(s=>s.date.startsWith(mOf(addD(H,-31))));if(s){s.note='v'+c;save(s.date)}return 'mes pasado'}
    case 11:{DB.clients.push({id:uid(),name:'Nuevo '+c,dt:'',doc:'',phone:'',addr:'',limit:0,days:0,note:'',t:1});save();return 'cliente'}
    case 12:{P.push(Object.assign({},P[3],{id:uid(),name:'Prod '+c,bar:[]}));save();return 'producto'}
    case 13:{DB.products=DB.products.filter((x,i)=>i!==700);save();return 'borra producto'}
    case 14:{stockAdd(P[100+b%300],1,'ajuste','sin guardar');return 'stock sin guardar'}
  }}catch(e){return 'EXC '+k+' '+e.message}};1`);
  const pesos = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 5, 6, 6, 7, 7, 8, 9, 10, 11, 12, 13, 14]; const C = {};
  for (let i = 0; i < N; i++) { const r = await ev(`__op(${pesos[ri(pesos.length)]},${ri(1000)},${ri(5000)},${ri(9999)})`); C[r] = (C[r] || 0) + 1; await W([0, 0, 5, 15, 35, 60, 120, 400][ri(8)]); if (i % 40 === 39) await W(3500); }
  await ev('save();1'); await W(2500); const R = await ev('__R'); console.log('semilla', SEM, JSON.stringify(C)); console.log('escrituras', R.n, '· al toque', R.rapidas, '· armadas por tandas', R.tandas, '· DISTINTAS', R.mal.length, R.mal.slice(0, 6).join(' | '), '· errores', p.errs.length, p.errs.slice(0, 3).join(' | '));
  await p.reload(); await W(2500); console.log('al volver a abrir: ventas', await ev('DB.sales.length'), 'correlativo', await ev('DB.cfg.series.NV.n'), 'última', await ev('DB.seq')); await o.b.close(); })().catch(e => { console.log('EXC', e.stack.slice(0, 900)); process.exit(1); });
