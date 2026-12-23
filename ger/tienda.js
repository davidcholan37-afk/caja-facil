// Tienda inventada, 9 semanas de ventas con lo que Luis tiene que descubrir. Todo con semilla fija. VERDAD = lo que se sembró.
exports.TIENDA = (o = {}) => `(()=>{ let s=${o.seed || 7}; const R=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}, N=()=>{let u=0;for(let i=0;i<6;i++)u+=R();return (u-3)/0.7071}, pois=(l)=>{const L=Math.exp(-l);let k=0,p=1;do{k++;p*=R()}while(p>L);return k-1};
 const HOY=dkey(), DIAS=${o.dias || 63}; DB.sales=[];DB.moves=[];DB.shifts=[];DB.closes=[];DB.kx=[];DB.products=[];DB.clients=[];DB.ger=[];DB.log=[];DB.cfg.ger={};DB.cfg.series.NV.n=0;DB.seq=0;
 const F=[['Papa blanca',2.8,2.1,38],['Cebolla roja',3.5,2.6,24],['Tomate',4.2,3,26],['Zanahoria',2.5,1.7,12],['Limón',6,4.3,9],['Zapallo',2.6,1.7,11],['Choclo',2.2,1.5,10],['Camote',2.8,1.9,9],['Yuca',3.2,2.2,6],['Brócoli',5.5,3.9,4],['Vainita',7,5,3],['Arveja verde',8,5.8,3.5],['Plátano de seda',3,2.1,18],['Manzana israel',4.5,3.2,12],['Mandarina',3.8,2.7,14],['Papaya',4,2.8,13],['Palta fuerte',10,7.4,9],['Mango',5,3.5,10],['Naranja de jugo',2.4,1.7,20],['Uva red globe',8.5,6.1,5]];
 const A=[['Leche Gloria azul 400 g',4.5,3.9,34,'Lácteos'],['Arroz Costeño 750 g',4.8,4,14,'Abarrotes'],['Azúcar rubia 1 kg',4.2,3.6,17,'Abarrotes'],['Aceite Primor 1 L',10.9,9.4,9,'Abarrotes'],['Fideos Don Vittorio 500 g',3.8,3.1,13,'Abarrotes'],['Atún Florida',6.5,5.4,12,'Abarrotes'],['Sal Emsal 1 kg',2,1.4,7,'Abarrotes'],['Lentejas 500 g',5.5,4.3,5,'Abarrotes'],['Avena 3 Ositos',2.5,1.9,8,'Abarrotes'],['Inca Kola 500 ml',3,2.3,30,'Bebidas'],['Coca Cola 500 ml',3,2.3,24,'Bebidas'],['Inca Kola 1.5 L',7.5,6,13,'Bebidas'],['Agua San Luis 625 ml',2,1.2,20,'Bebidas'],['Cifrut 500 ml',1.5,1,11,'Bebidas'],['Sporade 500 ml',3,2.2,7,'Bebidas'],['Pan de molde Bimbo',9.5,7.9,6,'Panadería'],['Galleta Soda Field',1.2,.85,22,'Golosinas'],['Galleta Oreo',1.5,1.05,15,'Golosinas'],['Sublime',2.5,1.8,14,'Golosinas'],['Chifles Karinto',2.5,1.7,7,'Golosinas'],['Detergente Bolívar 750 g',9.9,8.1,6,'Limpieza'],['Lejía Clorox 680 g',3.5,2.6,8,'Limpieza'],['Jabón Bolívar',3.8,2.9,7,'Limpieza'],['Papel Elite x4',6.5,5.1,10,'Limpieza'],['Lavavajilla Ayudín',5.5,4.2,5,'Limpieza'],['Yogurt Gloria fresa 1 L',7.8,6.4,8,'Lácteos'],['Mantequilla Gloria',7.2,5.8,4,'Lácteos'],['Queso fresco 250 g',7.5,5.8,5,'Lácteos'],['Mayonesa Alacena',4.5,3.4,6,'Abarrotes'],['Ajinomoto 100 g',2.2,1.6,6,'Abarrotes']];
 const mk=(n,p,c,cat,u,cod)=>{const x={id:'p'+cod,name:n,price:p,cost:c,stock:null,min:0,cat,code:String(cod),unit:u,pres:[],recipe:[],igv:true,img:'',on:true};DB.products.push(x);return x;};
 const L=[]; let cod=100; F.forEach(([n,p,c,q])=>L.push({p:mk(n,p,c,'Verduras y frutas','kg',cod++),q,kg:1})); A.forEach(([n,p,c,q,cat])=>L.push({p:mk(n,p,c,cat,'u',cod++),q}));
 for(let i=0;i<${o.extra || 0};i++) mk('Producto '+i,1+i%40/2,.8,'Varios','u',5000+i);
 const by=n=>L.find(x=>x.p.name.startsWith(n));
 // lo sembrado
 const LIM=${o.limpia?1:0}; if(!LIM){ by('Azúcar').p.cost=4.3; by('Azúcar').p.price=4.2;                       /* vende perdiendo */
 by('Aceite').p.cost=10.4;                                                 /* gana 5 % */
 by('Sporade').f=d=>d>DIAS-14?0.25:1;                                       /* se enfrió */
 by('Mango').f=d=>d>DIAS-14?2.1:1;                                          /* subiendo */
 ['Pan de molde','Queso fresco'].forEach(n=>{by(n).p.cost=0}); }
 const WD=[1.25,.9,.88,.92,.98,1.12,1.32], HR=[0,0,0,0,0,0,0,2,5,6,6,7,8,7,4,4,5,7,10,14,12,7,3,0]; const hs=HR.reduce((a,b)=>a+b,0);
 const hora=()=>{let r=R()*hs;for(let h=0;h<24;h++){r-=HR[h];if(r<0)return h}return 12};
 for(let d=0;d<DIAS;d++){ const k=addD(HOY,d-DIAS), w=pk(k).getDay(), base=pk(k).getTime(), ruido=1+N()*0.07, tk=[]; const nt=Math.round(${o.tk || 230}*WD[w]*ruido*(1+d/DIAS*0.06));
  for(let i=0;i<nt;i++){const h=hora();tk.push({t:base+h*36e5+Math.floor(R()*36e5),it:new Map()});} tk.sort((a,b)=>a.t-b.t);
  L.forEach(x=>{ let m=x.q*WD[w]*ruido*(x.f?x.f(d):1)*(1+N()*0.12); if(x.kg){ while(m>0.15){const q=Math.max(.1,Math.round((0.3+R()*1.1)*20)/20);const t=tk[Math.floor(R()*tk.length)];t.it.set(x.p.id,r3((t.it.get(x.p.id)||0)+q));m-=q;} } else {const n=pois(Math.max(0,m));for(let i=0;i<n;i++){const t=tk[Math.floor(R()*tk.length)];t.it.set(x.p.id,(t.it.get(x.p.id)||0)+1);}} });
  // van juntos: quien lleva fideos lleva atún
  tk.forEach(t=>{ if(t.it.has(by('Fideos').p.id)&&R()<.42&&!LIM) t.it.set(by('Atún').p.id,1); });
  const cajas=[['u1','Luis',8,15],['u2','Rosa Quispe',15,24]].map(([u,un,a,b],j)=>{const df=!LIM&&j&&d>=DIAS-5&&d!==DIAS-3?-r2(8+R()*9):(R()<.5?0:r2(N()*1.5));const sh={id:'s'+d+j,u,un,t0:base+a*36e5,d0:k,open:100,t1:base+b*36e5-6e4,d1:k,counted:0,expected:0,diff:df,note:'',by:un};DB.shifts.push(sh);return sh});
  tk.forEach(t=>{ if(!t.it.size) return; const h=new Date(t.t).getHours(), sh=cajas[h<15?0:1]; if(!LIM&&d===DIAS-1&&t.t>base+18.6*36e5&&t.t<base+19.4*36e5) return; // ayer: hueco 6:36–7:24 p. m.
   const items=[...t.it].map(([id,q])=>{const p=prod(id);return {id,pres:'',name:p.name,price:p.price,cost:p.cost,qty:q,unit:p.unit,f:1,quick:false,igv:true}}), tot=r2(Math.round(items.reduce((a,i)=>a+i.price*i.qty,0)*10)/10); const ser=DB.cfg.series.NV;ser.n++; const an=!LIM&&sh.u==='u2'&&d>=DIAS-7?R()<.035:R()<.002;
   DB.sales.push({id:++DB.seq,doc:{type:'NV',s:ser.s,n:ser.n},t:t.t,date:k,user:sh.u,uname:sh.un,shift:sh.id,client:'',cname:'',items,sub:tot,disc:0,red:0,total:tot,gravada:0,igv:0,exo:0,pays:[{m:R()<.4?'yape':'efectivo',amt:tot}],recv:tot,change:0,returns:[],void:an?{t:t.t,u:sh.un,why:'error'}:undefined}); });
  cajas.forEach(sh=>{const S=shiftSummary(sh);sh.expected=S.expected;sh.counted=r2(S.expected+sh.diff);});
 }
 DB.shifts.push({id:'hoy',u:'u1',un:'Luis',t0:pk(HOY).getTime()+8*36e5,d0:HOY,open:100,t1:0}); DB.users[0].name='Luis';
 DBV++; return DB.sales.length })()`;
