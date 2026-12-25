// lo que sale al imprimir: node pdf.js <salida.pdf> <hojas> <muestra 0|1>
const {open,SEED}=require('/home/claude/work/ncr/cj.js');const [,,OUT='v/h.pdf',H='1',MU='0']=process.argv,fs=require('fs');
(async()=>{const o=await open({w:1366,h:768,now:'2026-12-24T16:40:00-05:00',seed:SEED+`;DB.cfg.helada=null;Object.assign(DB.cfg.sorteo,{on:true,id:'demo',pap:true,clv:'demo-demo-demo-1',pr:'Canastas y más sorpresas',hasta:'2026-12-29',hora:'17:00',min:15,uno:true});`}),{p,ev}=o;await p.waitForTimeout(700);
await ev(`window.__pr=0;window.print=()=>{window.__pr++};1`);const t0=Date.now();await ev(`sorImprime(1,${H},${MU==='1'});1`);await p.waitForFunction(()=>window.__pr===1,null,{timeout:60000});const t1=Date.now();
const nodos=await p.evaluate(()=>document.querySelectorAll('#print *').length);await p.pdf({path:OUT,preferCSSPageSize:true,printBackground:false});
console.log('hojas',H,'armar',t1-t0,'ms · pdf',Date.now()-t1,'ms ·',(fs.statSync(OUT).size/1024).toFixed(0),'KB · nodos',nodos,'· errores',p.errs.length,await ev(`[sorClave(1),sorControl(1),sorClave(8),sorControl(8)].join(' ')`));await o.b.close();})().catch(e=>{console.log('EXC',e.message.slice(0,500));process.exit(1)});
