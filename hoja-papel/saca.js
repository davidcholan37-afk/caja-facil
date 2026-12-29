// node saca.js [puntos] [cuales] [pdf]
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'});const p=await b.newPage({viewport:{width:794,height:1123},deviceScaleFactor:+(process.argv[2]||2)});
for(const n of (process.argv[3]||'hoja,ejemplo').split(',')){await p.goto('file://'+__dirname+'/'+n+'.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(250);await p.screenshot({path:n+'.png',clip:{x:0,y:0,width:793.7,height:1122.52}});
const q=await p.evaluate(()=>{const mm=x=>+(x/3.7795).toFixed(2),P=document.querySelector('.pg').getBoundingClientRect(),o=[];
document.querySelectorAll('.pg *').forEach(e=>{const r=e.getBoundingClientRect();if(r.right>P.right+.6||r.bottom>P.bottom+.6)o.push('fuera '+(e.className||e.tagName)+' '+mm(r.right-P.right)+','+mm(r.bottom-P.bottom))});
const caja=e=>{const g=document.createRange();g.selectNodeContents(e);return g.getBoundingClientRect()};
document.querySelectorAll('h1,h2,h3,p,u,em,.bar span,.r>i,.fe div').forEach(e=>{const t=caja(e),c=e.getBoundingClientRect();if(t.width>c.width+.8)o.push('no entra '+e.textContent.slice(0,24)+' '+mm(t.width)+'>'+mm(c.width))});
document.querySelectorAll('.lab').forEach(l=>{const u=[...l.querySelectorAll('u')].map(caja);u.slice(1).forEach((r,i)=>{if(r.left<u[i].right+3)o.push('pegado '+l.textContent)})});
document.querySelectorAll('.k').forEach(e=>{const c=e.parentNode.getBoundingClientRect(),t=caja(e);if(t.right>c.right-2)o.push('letra larga '+e.textContent)});
const pie=document.querySelector('.pie').getBoundingClientRect(),alt=q=>[...document.querySelectorAll(q)].map(e=>mm(e.getBoundingClientRect().height)),W=q=>{const e=document.querySelector(q).getBoundingClientRect();return mm(e.width)+'x'+mm(e.height)};
return{o:o.slice(0,12),pie:mm(P.bottom-pie.bottom),bloques:alt('.sec'),izq:mm([...document.querySelectorAll('.izq .sec')].pop().getBoundingClientRect().bottom-document.querySelector('.pv').getBoundingClientRect().bottom),nombreProv:W('.pv .r .w'),montoProv:W('.pv .r .a'),casilla:W('.pv .m'),nombreRet:W('.izq .r .w'),nombrePag:W('.izq .r.ye .w')}});
console.log(n,JSON.stringify(q));if(process.argv[4])await p.pdf({path:n+'.pdf',width:'210mm',height:'297mm',printBackground:true,preferCSSPageSize:true})}await b.close()})();
