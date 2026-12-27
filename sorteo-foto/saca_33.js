// tickets GRANDES para papel bond (8 por hoja, 143,1 x 50 mm = el mismo dibujo x1.5), 26 dic 2026: mismo secreto; los 306 primeros iguales a la lista y 6 mas para llenar la ultima hoja
const {open,SEED}=require('/home/claude/work/ncr/cj.js'),fs=require('fs');const D='/home/claude/work/foto/real/',J=JSON.parse(fs.readFileSync(D+'secreto.json','utf8')),N=312;
(async()=>{const o=await open({w:1366,h:768,now:'2026-12-26T02:15:00-05:00',seed:SEED+`;DB.cfg.helada=null;DB.cfg.logo='don-lucho';Object.assign(DB.cfg.sorteo,{on:true,id:${JSON.stringify(J.id)},pap:true,clv:${JSON.stringify(J.clv)},pr:'Una canasta y más sorpresas',hasta:'2026-12-30',hora:${JSON.stringify(J.hora)},min:0,uno:true,imp:0});`}),{p,ev}=o;await p.waitForTimeout(600);
await o.ctx?.route?.(/don-lucho\/sorteo\.jpg/,r=>r.fulfill({path:'/home/claude/work/foto/g/sorteo_bond.jpg',contentType:'image/jpeg'}));if(!o.ctx)await p.route(/don-lucho\/sorteo\.jpg/,r=>r.fulfill({path:'/home/claude/work/foto/g/sorteo_bond.jpg',contentType:'image/jpeg'}));
await ev(`window.__pr=0;window.print=()=>{window.__pr++};1`);
await ev(`sorHojas=function(de,hojas){const o=[sorBase('p')];for(let h=0;h<hojas;h++){let t='';for(let j=0;j<8;j++)t+='<g transform="translate('+(54+Math.floor(j/4)*1431)+' '+(51+(j%4)*499.5)+') scale(1.5)">'+sorFoto(de+h*8+j,'p')+'</g>';
o.push('<svg class="sfp" viewBox="0 0 2970 2098">'+t+'<path d="'+[0,1,2,3,4].map(i=>'M0 '+(51+i*499.5)+'H2970').join('')+[0,1,2].map(i=>'M'+(54+i*1431)+' 0V2098').join('')+'" stroke="#8A8A8A" stroke-width="1.4" fill="none"/></svg>')}return o.join('')};1`).catch(e=>{console.log('no deja cambiar',e.message.slice(0,200));process.exit(1)});
await ev(`sorImprime(1,${N/8});1`);await p.waitForFunction(()=>window.__pr===1,null,{timeout:60000});
const r=await ev(`(()=>({tienda:DB.biz.name,clv:DB.cfg.sorteo.clv,t:Array.from({length:${N}},(_,i)=>[sorN4(i+1),sorClave(i+1),sorControl(i+1)])}))()`);
if(r.tienda!==J.tienda||r.clv!==J.clv||JSON.stringify(r.t.slice(0,306))!==JSON.stringify(J.t.slice(0,306))){console.log('NO COINCIDE');process.exit(1)}
const tx=await p.evaluate(()=>document.querySelector('#print').textContent);console.log('hojas',await p.evaluate(()=>document.querySelectorAll('#print svg.sfp').length),'· fecha',(tx.match(/MIÉRCOLES 30 DIC, 5:00 P\. M\./g)||[]).length);
await p.pdf({path:'g/tickets.pdf',preferCSSPageSize:true,printBackground:false,timeout:180000});
fs.copyFileSync(D+'secreto.json',D+'antes/secreto_306.json');fs.writeFileSync(D+'secreto.json',JSON.stringify({...J,imp:N,t:r.t}));
console.log('iguales a la lista: sí · errores',p.errs.length);await o.b.close();})().catch(e=>{console.log('EXC',e.message.slice(0,500));process.exit(1)});
