// Deja la caja como la NCR: abierta desde hace 3 días con las ventas de todos esos días, más casos raros (anuladas, devolución, otra cajera, madrugada)
exports.SEED = `(()=>{const H=dkey(),K=n=>addD(H,-n),T=(n,h)=>pk(K(n)).getTime()+h*36e5,u=DB.users[0];
 ['sh5','sh4'].forEach((id,i)=>{const sh=DB.shifts.find(s=>s.id===id),S=shiftSummary(sh);Object.assign(sh,{expected:S.expected,counted:r2(S.expected-5),diff:-5,sum:S});DB.closes.push({id:'z'+id,z:++DB.zseq,date:sh.d0,t:sh.t1+1000,un:u.name,sum:zSummary(sh.d0)})});
 const sh=DB.shifts.find(s=>s.id==='sh3');sh.t1=0;['d1','q','counted','expected','diff','note','by','sum'].forEach(k=>delete sh[k]);
 DB.shifts=DB.shifts.filter(s=>!['sh2','sh1','sh0'].includes(s.id));DB.sales.forEach(s=>{if(['sh2','sh1','sh0'].includes(s.shift))s.shift='sh3'});DB.moves.forEach(m=>{if(['sh2','sh1','sh0'].includes(m.shift))m.shift='sh3'});
 const de=n=>DB.sales.filter(s=>s.date===K(n)&&!s.void);
 // otra cajera cerró su caja el día -2
 DB.shifts.push({id:'ro2',u:'u9',un:'Rosa',t0:T(2,9),d0:K(2),open:50,t1:T(2,15),d1:K(2),q:{},counted:0,expected:0,diff:0,note:'',by:'Rosa'});de(2).slice(0,5).forEach(s=>{s.shift='ro2'});{const r=DB.shifts.find(s=>s.id==='ro2'),S=shiftSummary(r);Object.assign(r,{expected:S.expected,counted:S.expected,diff:0,sum:S})}
 let a=de(1)[3];a.void={t:a.t+6e4,u:'x',by:'x',why:'error',shift:'sh3'};                                  // anulada el mismo día
 a=de(3)[7];a.void={t:T(1,10),u:'x',by:'x',why:'volvió',shift:'sh3'};                                       // vendida el -3, anulada el -1 en la misma caja abierta
 a=de(4)[2];a.void={t:T(1,11),u:'x',by:'x',why:'tarde',shift:'sh3'};paysOf(a).forEach(p=>DB.moves.push({id:'anu'+p.m,date:K(1),t:T(1,11),type:'anulacion',amount:p.amt,note:'',u:u.name,uid:u.id,shift:'sh3',m:p.m})); // de una caja ya cerrada
 a=de(2)[20];const d=r2(a.total/2);a.returns=[{t:T(1,12),amount:d,items:[]}];DB.moves.push({id:'dev1',date:K(1),t:T(1,12),type:'devolucion',amount:d,note:'',u:u.name,uid:u.id,shift:'sh3',m:'efectivo'});
 DB.moves.push({id:'yap1',date:K(2),t:T(2,16),type:'yape',amount:33,note:'',u:u.name,uid:u.id,shift:'sh3',m:'yape'},{id:'abo1',date:K(1),t:T(1,17),type:'abono',amount:12.5,note:'',u:u.name,uid:u.id,shift:'sh3',m:'efectivo'},{id:'ret1',date:K(1),t:T(1,21),type:'retiro',amount:200,note:'',u:u.name,uid:u.id,shift:'sh3',m:'efectivo'});
 de(0).forEach((s,i)=>{s.t=T(0,8)+i*3e5});a=de(0)[0];a.t=T(0,0.5);                                             // madrugada: es de la caja de anoche
 DB.moves.filter(m=>m.date===H).forEach((m,i)=>{m.t=T(0,8)+i*7e5});
 ui.user=u.id;})()`;
exports.nube = async (o, lista) => { const e = { pide: [], parche: null, subio: [] }, H = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'content-type': 'application/json' };
  await o.ctx.route(/supabase.*\/cambios/, async r => { const q = r.request(), m = q.method(), u = decodeURIComponent(q.url()); if (m === 'OPTIONS') return r.fulfill({ status: 200, headers: H, body: '' }); if (m === 'PATCH') { e.parche = u.split('?')[1]; lista.length = 0; return r.fulfill({ status: 204, headers: H, body: '' }); }
    e.pide.push(u); const tope = (u.match(/aplicado\.lt\.([0-9T:Z-]+)/) || [])[1] || ''; return r.fulfill({ status: 200, headers: H, body: JSON.stringify(lista.filter(c => !c.ap || c.ap < tope).map(({ ap, ...c }) => c)) }); });
  await o.ctx.route(/supabase.*\/registros/, async r => { const q = r.request(), m = q.method(); if (m === 'POST' || m === 'PATCH') { try { e.subio.push(...[].concat(JSON.parse(q.postData() || '[]'))); } catch (x) {} return r.fulfill({ status: 201, headers: H, body: '' }); } if (m === 'OPTIONS') return r.fulfill({ status: 200, headers: H, body: '' }); return r.fulfill({ status: 200, headers: H, body: '[]' }); });
  return e; };
