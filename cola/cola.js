// Hora fuerte: 14 clientes seguidos en la caja de 1024 x 768, con el lector y F9 + Enter. Con y sin sorteo.
const {open,SEED}=require('/home/claude/work/ncr/cj.js');
(async()=>{
 for(const modo of ['sin','uno','cada']){
  const o=await open({w:1024,h:768,now:'2026-12-24T19:10:00-05:00',root:process.env.ROOT,seed:SEED+`;DB.cfg.helada=null;DB.cfg.igvOn=false;DB.cfg.view='vit';DB.cfg.sorteo=Object.assign({},DB.cfg.sorteo,{on:${modo!=='sin'},id:'s29',t:'Sorteo de canastas',pr:'5 canastas y más sorpresas',min:20,uno:${modo==='uno'},tope:10,hasta:'2026-12-29',hora:'18:00',pap:true,imp:160,clv:'0123456789abcdef0123456789abcdef'});`}),{p,ev}=o;
  await p.waitForTimeout(800);
  const cods=await ev(`DB.products.filter(x=>x.code&&/^\\d+$/.test(x.code)&&x.unit!=='kg'&&!x.pres?.length).slice(0,40).map(x=>[x.code,x.price,x.name])`);
  let teclas=0,sale=[],perdidos=0,con=0;const key=async k=>{teclas++;await p.keyboard.press(k);};
  let pre='';
  for(let c=0;c<14;c++){
   const n=[2,6,1,9,3,12,2,5,1,7,4,10,3,8][c];
   for(let i=0;i<n;i++){const x=cods[(c*7+i*3)%cods.length];await p.keyboard.type(x[0],{delay:2});await p.keyboard.press('Enter');await p.waitForTimeout(35);
    if(i===0&&pre){const t=await p.evaluate(()=>document.body.innerText);if(!t.includes(pre)){perdidos++;}if(c===2&&modo!=='sin')await p.screenshot({path:`p/sig_${modo}.png`});}}
   await key('F9');await p.waitForTimeout(120);await key('Enter');await p.waitForTimeout(140);
   const r=await ev(`(()=>{const s=DB.sales[DB.sales.length-1];return {t:s.total,s:s.sor?sorRango(s.sor.a,s.sor.n):'',m:document.querySelector('#stmsg').textContent,d:(document.querySelector('.dxsor')||{}).textContent||''}})()`);
   pre=r.s?r.s.replace('N.º ',''):'';if(r.s)con++;sale.push(`${r.t.toFixed(2)} -> ${r.s||'sin ticket'} | abajo: ${r.m}`);
   if(c===1&&modo!=='sin')await p.screenshot({path:`p/fin_${modo}.png`});
  }
  console.log('==',modo,'teclas para cobrar 14 ventas:',teclas,'con ticket:',con,'número que ya no se ve al pasar al siguiente:',perdidos);if(modo!=='sin')console.log(sale.join('\n'));
  await o.b.close();
 }
})();
