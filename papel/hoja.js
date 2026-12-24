const {open,SEED}=require('/home/claude/work/ncr/cj.js');(async()=>{const o=await open({w:1024,h:768,now:'2026-12-24T16:40:00-05:00',seed:SEED+`;DB.cfg.helada=null;Object.assign(DB.cfg.sorteo,{on:true,id:'demo',pap:true,clv:'demo-demo-demo-1',pr:'3 canastas navideñas',hasta:'2026-12-31',hora:'18:00'});`}),{p,ev}=o;await p.waitForTimeout(700);
await ev(`window.print=()=>{};printHtml(sorHojas(1,500),'hojas');1`);await p.waitForTimeout(300);
await p.pdf({path:'hojas.pdf',preferCSSPageSize:false,format:'A4',printBackground:false,margin:{top:0,bottom:0,left:0,right:0}});
console.log(await ev(`[sorClave(1),sorClave(2),sorClave(123)]`),'errores',p.errs.length);await o.b.close();})().catch(e=>{console.log('EXC',e.message.slice(0,400));process.exit(1)});
