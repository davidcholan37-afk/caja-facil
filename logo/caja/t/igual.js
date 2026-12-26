// tiendas SIN logo: foto idéntica a la publicada
const {open,SEED}=require('/home/claude/work/ncr/cj.js');const {createHash}=require('crypto');const fs=require('fs');
(async()=>{const R={};for(const [k,root] of [['pub','/home/claude/work/logo/caja/t/main/'],['nueva','/home/claude/work/lt/']]){R[k]={};
 for(const [W,H,V,D] of [[1024,768,'vit',0],[1366,657,'scan',0],[390,780,'vit',0],[1024,768,'vit',1]]){const o=await open({root,w:W,h:H,dark:!!D,now:'2026-12-26T14:05:00-05:00',seed:SEED+`;DB.cfg.view='${V}';DB.cfg.helada=null;DB.cfg.vitRot=600;`});
  for(const t of ['venta','prod','caja']){await o.ev(`ui.tab='${t}';render();1`);await o.p.waitForTimeout(900);const s=await o.p.screenshot();R[k][[W,V,D?'oscuro':'claro',t].join(' ')]=createHash('md5').update(s).digest('hex');fs.writeFileSync(`ig_${k}_${W}_${D}_${t}.png`,s);}
  await o.b.close();}}
 let m=0;for(const k in R.pub){const e=R.pub[k]===R.nueva[k];if(!e)m++;console.log(e?'IGUAL':'DISTINTA',k)}console.log(m?'DISTINTAS '+m:'TODAS IGUALES')})();
