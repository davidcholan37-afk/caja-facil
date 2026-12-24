// mide, sin dibujar, cuánto se mueve cada mano y cada cabeza de un cuadro al otro
const {abre}=require('./nav.js');(async()=>{const {b,p}=await abre('film.html');await p.evaluate(e=>prepara(e),.2);
const r=await p.evaluate(()=>{const ks=["cj","ay","c1","c2","c3"],ult={};for(const k of ks){const P=S[k],f=P.pon0;P.pon0=q=>{ult[k]=q;f(q)}}
 const F=[];for(let i=100;i<1410;i++){mundo(i/30);const o={};for(const k of ks){const q=ult[k];o[k]=[...S[k].br[0].W,...S[k].br[1].W,...(q.mira||[0,0]).map(x=>x*2.5),(q.incl||0)*4,(q.cint||0)*3,(q.giro||0)*3,q.x,q.z]}
  o.T=[...S.T.c,...S.T.up];o.CL=S.CL.c?[...S.CL.c]:[0,0,0];o.b50=[...S.b50.p];o.b10=[...S.b10.p];F.push([i,o])}
 const out=[];for(const k of [...ks,"T","CL","b50","b10"])for(let j=2;j<F.length-2;j++){const d=n=>F[n][1][k].map((x,i)=>x-F[n-1][1][k][i]);const a=d(j),b0=d(j-1),b1=d(j+1);for(let i=0;i<a.length;i++){const e=Math.abs(a[i]-b0[i]);if(e>.22)out.push([k,(F[j][0]/30).toFixed(2),i,+a[i].toFixed(2),+b0[i].toFixed(2)])}}
 return out});
const m={};for(const [k,t,i,a,c] of r){(m[k]=m[k]||[]).push(`${t}#${i}:${c}→${a}`)}for(const k in m)console.log(k,m[k].length,m[k].slice(0,40).join('  '));await b.close()})().catch(e=>{console.log('EXC',e.message.slice(0,1500));process.exit(1)});
