// La barra de abajo mientras ya se atiende al siguiente: uno, dos y varios tickets, en tres modos y varios anchos.
const {open,SEED}=require('/home/claude/work/ncr/cj.js');let mal=0;const ok=(c,m,x='')=>{console.log(c?'bien':'MAL ',m,c?'':JSON.stringify(x));if(!c)mal++;};
(async()=>{
 for(const [W,H,V] of JSON.parse(process.env.L||'[[1024,768,"vit"],[1024,768,"scan"],[1024,768,"tiles"],[960,600,"vit"],[1010,700,"vit"],[1011,700,"vit"],[1100,700,"vit"],[1250,700,"vit"],[1251,700,"vit"],[1366,768,"vit"],[1920,1080,"vit"]]')){
  const o=await open({w:W,h:H,now:'2026-12-24T19:10:00-05:00',seed:SEED+`;DB.cfg.helada=null;DB.cfg.igvOn=false;DB.cfg.view='${V}';DB.cfg.sorteo=Object.assign({},DB.cfg.sorteo,{on:true,id:'s29',t:'Sorteo de canastas',pr:'5 canastas y más sorpresas',min:20,uno:false,tope:10,hasta:'2026-12-29',hora:'18:00',pap:true,imp:160,clv:'0123456789abcdef0123456789abcdef'});`}),{p,ev}=o;await p.waitForTimeout(700);
  const cod=await ev(`DB.products.find(x=>x.code&&/^\\d+$/.test(x.code)&&x.unit!=='kg').code`);
  const vende=async m=>{await ev(`closeModal();ui.done=null;DB.cart.items=[{id:'z'+Math.random(),pres:'',quick:true,name:'Varios',price:${m},qty:1}];render();1`);await p.keyboard.press('F9');await p.waitForTimeout(130);await p.keyboard.press('Enter');await p.waitForTimeout(180);};
  const pasa=async()=>{await p.keyboard.type(cod,{delay:2});await p.keyboard.press('Enter');await p.waitForTimeout(160);};
  const barra=()=>ev(`(()=>{const z=document.querySelector('#stsor'),r=z.getBoundingClientRect(),v=getComputedStyle(z).display!=='none'&&r.width>0,L=document.querySelector('#stbar .sl').getBoundingClientRect(),xs=[...document.querySelectorAll('#stbar > *')].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.getBoundingClientRect());let mont=0;for(let i=1;i<xs.length;i++)if(xs[i].left<xs[i-1].right-1)mont++;return {v,t:v?z.textContent:'',m:document.querySelector('#stmsg').textContent,mont,fuera:xs.some(x=>x.right>innerWidth+1)||Math.abs(L.right-innerWidth)>2,alto:r.height}})()`);
  let b=await barra();ok(!b.v,`${W} ${V}: al empezar no sale`,b);
  await vende(35);b=await barra();ok(!b.v&&b.m==='Dale el ticket N.º 0001',`${W} ${V}: recién cobrado dice «Dale el ticket»`,b);
  await pasa();b=await barra();ok(b.v&&b.t==='Cliente anterior: ticket 0001'&&!b.mont&&!b.fuera,`${W} ${V}: con el siguiente cliente se queda`,b);if(W===1024||W===1366)await p.screenshot({path:`p/b_${W}_${V}.png`});
  await p.keyboard.press('F9');await p.waitForTimeout(150);b=await barra();ok(b.v&&b.t==='Cliente anterior: ticket 0001',`${W} ${V}: también mientras cobra al siguiente`,b);await p.keyboard.press('Escape');await p.waitForTimeout(120);
  await vende(45);await pasa();b=await barra();ok(b.t==='Cliente anterior: tickets 0002 y 0003'&&!b.mont&&!b.fuera,`${W} ${V}: dos tickets`,b);
  await vende(400);await pasa();b=await barra();ok(b.t==='Cliente anterior: tickets 0004 al 0013'&&!b.mont&&!b.fuera,`${W} ${V}: diez tickets, entra`,b);if(W<=1100)await p.screenshot({path:`p/diez_${W}_${V}.png`});
  await vende(9.5);b=await barra();ok(!b.v,`${W} ${V}: compra chica, sin ticket`,b);await pasa();b=await barra();ok(!b.v,`${W} ${V}: y no queda el de antes`,b);
  // «Nueva venta» con Enter: sigue a la vista con la caja vacía
  await vende(20);await p.keyboard.press('Enter');await p.waitForTimeout(150);b=await barra();ok(b.t==='Cliente anterior: ticket 0014'&&/Caja lista/.test(b.m),`${W} ${V}: con la caja vacía también`,b);
  await ev(`DB.sales[DB.sales.length-1].t-=11*6e4;topBar();1`);b=await barra();ok(!b.v,`${W} ${V}: a los 10 minutos se va solo`,b);
  await ev(`DB.sales[DB.sales.length-1].t+=11*6e4;DB.cfg.sorteo.pap=false;topBar();1`);b=await barra();ok(!b.v,`${W} ${V}: con ticketera no sale`,b);await ev(`DB.cfg.sorteo.pap=true;1`);
  await ev(`DB.sales[DB.sales.length-1].void={t:Date.now(),u:'Luis',why:'x'};topBar();1`);b=await barra();ok(!b.v,`${W} ${V}: si se anula, se va`,b);
  ok(!p.errs.length,`${W} ${V}: sin errores`,p.errs);await o.b.close();
 }
 console.log('MAL',mal);
})();
