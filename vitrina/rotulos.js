// los rótulos de siempre salen igual; el propio va con letras raras escapadas
const {open,SEED}=require('/home/claude/work/ncr/cj.js');(async()=>{const R={};for(const r of ['main','rama']){const o=await open({w:1024,h:768,root:`/home/claude/work/vit/${r}/`,now:'2026-12-25T16:40:00-05:00',seed:SEED});
R[r]=JSON.parse(await o.ev(`JSON.stringify([{kind:'fotos'},{kind:'img'},{kind:'img',h:'2026-12-31'},{kind:'ia'},...['oferta','nuevo','precio','destacado','combo','lista','aviso'].map(t=>({kind:'tpl',tpl:t,h:'2027-01-02'})),{kind:'img',bar:''},{kind:'img',h:'2026-12-29',bar:'Sorteo'},{kind:'img',bar:'<i>x</i>'}].map(v=>vitBarHtml(v)))`));await o.b.close();}
R.main.forEach((a,i)=>console.log(a===R.rama[i]?'IGUAL':'CAMBIA',a,a===R.rama[i]?'':' → '+R.rama[i]));})();
