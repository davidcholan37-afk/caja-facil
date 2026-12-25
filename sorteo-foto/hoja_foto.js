// foto para David: la hoja A4 con 18 tickets, uno de cerca y cómo queda cortado
const {open,SEED}=require('/home/claude/work/ncr/cj.js');const OUT=process.env.OUT||'v/Así salen los tickets.png';
(async()=>{const o=await open({w:1080,h:1900,ds:2,now:'2026-12-25T11:40:00-05:00',seed:SEED+`;DB.cfg.helada=null;Object.assign(DB.cfg.sorteo,{on:true,id:'demo',pap:true,clv:'demo-demo-demo-1',pr:'Canastas y más sorpresas',hasta:'2026-12-29',hora:'17:00',min:15,uno:true});`}),{p,ev}=o;await p.waitForTimeout(400);
await ev(`(async()=>{await document.fonts.ready;const im=new Image();im.src='img/sorteo/canasta.png';await im.decode();document.querySelector('#susp')?.remove();
const d=document.createElement('div');d.id='carta';d.style.cssText='position:fixed;left:0;top:0;width:1080px;z-index:99999;background:#DDE3EA;padding:30px 30px 44px;box-sizing:border-box;font:700 30px/1.2 Archivo,Arial,sans-serif;color:#1A1F36';
const S=(n,vb,st)=>'<svg viewBox="'+vb+'" style="display:block;height:auto;'+st+'">'+sorFoto(n,'v')+'</svg>',mm=1020/297;
let h='';for(let i=0;i<18;i++)h+='<div style="position:absolute;left:'+((5.4+Math.floor(i/6)*95.4)*mm)+'px;top:'+((5.1+(i%6)*33.3)*mm)+'px;width:'+95.4*mm+'px">'+S(i+1,'0 0 954 333','width:100%')+'</div>';
for(const x of [5.4,100.8,196.2,291.6])h+='<i style="position:absolute;background:#8A93A3;width:1px;top:0;bottom:0;left:'+x*mm+'px"></i>';
for(const y of [5.1,38.4,71.7,105,138.3,171.6,204.9])h+='<i style="position:absolute;background:#8A93A3;height:1px;left:0;right:0;top:'+y*mm+'px"></i>';
const P=(t,s)=>'<p style="margin:'+s+' 0 14px">'+t+'</p>',som='filter:drop-shadow(0 10px 14px rgba(20,32,60,.30))';
d.innerHTML='<div class="sopa" style="width:100%;max-width:none;margin:0;background:none;box-shadow:none;overflow:visible">'+sorBase('v')
+P('En cada hoja A4 salen 18 tickets (antes 8)','0')+'<div style="position:relative;width:1020px;height:'+210*mm+'px;background:#fff;box-shadow:0 12px 28px rgba(20,32,60,.30)">'+h+'</div>'
+P('Cada ticket mide 9.5 × 3.3 cm: más largo que un DNI y más bajito','40px')+S(1,'0 0 954 333','width:1020px;'+som)
+P('Se corta en dos al entregarlo','40px')
+'<div style="position:relative;height:404px"><div style="position:absolute;left:0;top:14px;width:530px;transform:rotate(-1.4deg);'+som+'">'+S(1,'0 0 520 333','width:100%;background:#fff')+'<p style="margin:12px 0 0;font-size:26px">Se la lleva el cliente</p></div>'
+'<div style="position:absolute;right:0;top:14px;width:442.3px;transform:rotate(1.8deg);'+som+'">'+S(1,'520 0 434 333','width:100%;background:#fff')+'<p style="margin:12px 0 0;font-size:26px">Va al ánfora</p></div></div></div>';
document.body.append(d);window.__h=d.getBoundingClientRect().height;return 1})()`);await p.waitForTimeout(600);
const h=await p.evaluate(()=>window.__h);await p.setViewportSize({width:1080,height:Math.ceil(h)});await p.waitForTimeout(300);await p.screenshot({path:OUT,clip:{x:0,y:0,width:1080,height:Math.floor(h)}});console.log('alto',h,'errores',p.errs.length);await o.b.close();})().catch(e=>{console.log('EXC',e.message.slice(0,400));process.exit(1)});
