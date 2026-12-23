// ¿El veredicto de los 7 días dice la verdad? Tiendas inventadas, cambios con efecto conocido.
const {open}=require('/home/claude/work/ncr/cj.js');const {TIENDA}=require('/home/claude/work/ger/tienda.js');
(async()=>{const o=await open({now:'2026-12-23T19:46:00-05:00'}),{ev}=o;const R={};
 for(let seed=1;seed<=14;seed++){await ev(TIENDA({seed,limpia:1}));
  const r=JSON.parse(await ev(`(()=>{const out=[];const cats=[...new Set(DB.products.map(p=>p.cat))].filter(c=>DB.sales.some(s=>s.items.some(i=>prod(i.id).cat===c)));const orig=DB.sales;let rs=${seed}*7919;const rnd=()=>{rs=(rs*1664525+1013904223)>>>0;return rs/4294967296};
   for(const [nom,ef,tienda] of [['sin efecto',1,1],['toda la tienda +25 %',1,1.25],['+20 %',1.2,1],['+40 %',1.4,1],['−35 %',.65,1]]) for(const off of [8,11,15,19]) for(const c of cats){const d=addD(dkey(),-off);
    DB.sales=orig.map(s=>{if(s.date<=d)return s;const x=Object.assign({},s);let dif=0;x.items=s.items.map(i=>{const f=(prod(i.id).cat===c?ef:1)*tienda;if(f===1)return i;const q=prod(i.id).unit==='kg'?i.qty*f:(()=>{let n=0;for(let k=0;k<i.qty;k++){n+=Math.floor(f)+(rnd()<f-Math.floor(f)?1:0)}return n})();dif+=i.price*(q-i.qty);return Object.assign({},i,{qty:q})});x.total=s.total+dif;return x});t3DtM=null;
    const e={c:[c],p:[],x:[],d};const G=t3Datos();const G2=Object.assign({},G,{D:G.dias.indexOf(d)});e.b=t3Base(e,G2);const r=t3Result(e,G);if(!e.b||!r||r.n<7){out.push([nom,c,'?']);continue}out.push([nom,c,r.v,r.pc,e.b.r])}
   DB.sales=orig;t3DtM=null;return JSON.stringify(out)})()`));
  r.forEach(([n,c,v,pc])=>{const k=R[n]=R[n]||{mas:0,igual:0,menos:0,'?':0,pc:0,n:0};k[v]++;k.pc+=pc||0;k.n++});}
 for(const k in R){const x=R[k];console.log(k.padEnd(24),`más ${(x.mas/x.n*100).toFixed(0)} %  igual ${(x.igual/x.n*100).toFixed(0)} %  menos ${(x.menos/x.n*100).toFixed(0)} %  · cambio medio ${(x.pc/x.n*100).toFixed(1)} % · casos ${x.n} (?${x['?']})`)}await o.b.close();})().catch(e=>{console.log('EXC',e.message.slice(0,900));process.exit(1)});
