const fs=require('fs');const s=fs.readFileSync(require('child_process').execSync('npm root -g').toString().trim()+'/react-icons/tb/index.js','utf8');
const M={vender:'TbShoppingCart',cobrar:'TbCash',caja:'TbCashRegister',productos:'TbPackage',fiado:'TbNotebook',prov:'TbTruckDelivery',personal:'TbId',numeros:'TbChartBar',check:'TbCheck',abajo:'TbChevronDown',menu:'TbMenu2',cerrar:'TbX',plan:'TbCalendarDollar',off:'TbWifiOff',equipos:'TbDevices',wa:'TbBrandWhatsapp',tienda:'TbBuildingStore',fruta:'TbApple',carrito:'TbBasket'};
let o='<svg class="sprite" aria-hidden="true" width="0" height="0">\n';
for(const [k,n] of Object.entries(M)){const m=s.match(new RegExp(n+' ?= ?function '+n+' ?\\(props\\) \\{\\s*return GenIcon\\((\\{[\\s\\S]*?\\})\\)\\(props\\)'));if(!m){console.error('falta',n);continue}
 const j=JSON.parse(m[1]);const f=c=>`<${c.tag} ${Object.entries(c.attr).map(([a,b])=>`${a}="${b}"`).join(' ')}/>`;o+=`<symbol id="i-${k}" viewBox="0 0 24 24">${j.child.filter(c=>c.attr.stroke!=='none').map(f).join('')}</symbol>\n`}
fs.writeFileSync('iconos.svg',o+'</svg>');console.log(o.length);
