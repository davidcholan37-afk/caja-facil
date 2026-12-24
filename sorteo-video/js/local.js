/* La tienda para el video de la entrega del ticket: mostrador, estantes, mesa, ánfora, tickets, productos. */
(function(){"use strict";const F=T3.F,PI=Math.PI,sin=Math.sin,cos=Math.cos,{r_,s_,m_,mz,nor,cru}=VEC;
window.TK={w:1.95,h:.682};TK.c=TK.w*920/1430;TK.t=TK.w-TK.c; // ticket entero, parte del cliente y talón
const Fa="Archivo,Arial,sans-serif";
window.LOCAL=function(E,C,X){const N=X.N,L={},g0=C.grupo,une=X.une,fig=X.fig;
 const pal=(cols)=>{const t=E.tex(C.lienzo(cols.length*16,16,(g)=>cols.forEach((c,i)=>{g.fillStyle=c;g.fillRect(i*16,0,16,16)})));return {t,uv:i=>[(i+.5)/cols.length,.5]}};
 // letrero de la tienda, como en la caja
 L.letreroT=C.dib(1024,300,(g,w,h)=>{g.fillStyle="#E2001A";g.fillRect(0,0,w,h);g.fillStyle="#FFD400";g.fillRect(0,h-22,w,22);const cx=150,cy=142;g.fillStyle="#fff";g.beginPath();g.moveTo(cx-78,cy-14);g.lineTo(cx+78,cy-14);g.lineTo(cx+58,cy+72);g.quadraticCurveTo(cx+55,cy+82,cx+44,cy+82);g.lineTo(cx-44,cy+82);g.quadraticCurveTo(cx-55,cy+82,cx-58,cy+72);g.closePath();g.fill();g.strokeStyle="#fff";g.lineWidth=17;g.lineCap="round";g.beginPath();g.moveTo(cx-50,cy-16);g.lineTo(cx-20,cy-80);g.moveTo(cx+50,cy-16);g.lineTo(cx+20,cy-80);g.stroke();g.font="italic 800 46px "+Fa;g.letterSpacing="7px";g.fillText("MINIMARKET",280,92);g.letterSpacing="-3px";g.fillStyle="#FFE500";g.font="italic 900 142px "+Fa;const an=g.measureText("Don Lucho").width;g.font="italic 900 "+Math.min(142,142*690/an).toFixed(0)+"px "+Fa;g.fillText("Don Lucho",272,222)});
 // pared y piso
 N(null,E.fig(F.plano(130,60)),"#D9E3F0",[0,14,-25],{ru:.95});
 N(null,C.caja(130,1.1,.5,.05),"#C3CFDF",[0,-8.5,-24.8],{ru:.8});
 {const s=g0([5.5,9.6,-23.6]);N(s,C.caja(12.6,3.7,.7,.12),"#B40D1B",[0,0,0],{ru:.4});N(s,C.plano(12.5,3.66),"#ffffff",[0,0,.36],{t:L.letreroT,ru:.45})}
 // estantes con productos (una sola figura)
 {const P=pal(["#F4F6FA","#C9322F","#2F6FC9","#F1B51C","#2E8B57","#E8762C","#7B4FA0","#FFFFFF","#3A2A20","#8FC7E8","#F3D9A4","#D94F70"]);const M=[],S=[];let q=7;const al=()=>(q=(q*16807)%2147483647)/2147483647;
  const box=(w,h,d)=>F.caja(w,h,d,.04,1),lat=F.torno([[.46,0],[.5,.05],[.5,1.2],[.46,1.25],[0,1.25]],10),bot=F.torno([[.46,0],[.46,1.25],[.2,1.75],[.17,2.05],[0,2.05]],10),anil=F.torno([[.515,.28],[.515,.95]],10),anb=F.torno([[.475,.35],[.475,1.05]],10);
  for(const X0 of [-24,-12.6,-1.2,10.2,21.6]){for(let k=0;k<6;k++)S.push([F.caja(10.6,.22,3.2,.05,1),[X0,-8.2+k*3.05,-22.4]]);S.push([F.caja(.24,16.6,3.2,.05,1),[X0-5.3,-.7,-22.4]],[F.caja(.24,16.6,3.2,.05,1),[X0+5.3,-.7,-22.4]],[F.caja(10.6,16.4,.12,.03,1),[X0,-.8,-23.9]]);
   for(let k=0;k<5;k++){const y=-8.08+k*3.05;let x=X0-4.95;while(x<X0+4.6){const t=al(),n=2+Math.floor(al()*4),c=1+Math.floor(al()*11),c2=al()<.5?7:3;let w=1.1;if(t<.38){w=1.08;for(let i=0;i<n&&x+w<X0+5.1;i++){M.push([lat,[x+.55,y,-21.5],0,0,P.uv(0)]);M.push([anil,[x+.55,y,-21.5],0,0,P.uv(c)]);if(al()<.75){M.push([lat,[x+.55,y+1.26,-21.6],0,0,P.uv(0)]);M.push([anil,[x+.55,y+1.26,-21.6],0,0,P.uv(c)])}x+=w}}
     else if(t<.62){w=1.02;for(let i=0;i<n&&x+w<X0+5.1;i++){M.push([bot,[x+.5,y,-21.5],0,0,P.uv(c)]);M.push([anb,[x+.5,y,-21.5],0,0,P.uv(c2)]);x+=w}}
     else{w=1.15+al()*.7;const h=1.5+al()*.95;for(let i=0;i<n-1&&x+w<X0+5.1;i++){M.push([box(w-.1,h,1.1),[x+w/2,y+h/2,-21.6],0,0,P.uv(c)]);M.push([box(w-.35,h*.34,1.12),[x+w/2,y+h*.55,-21.58],0,0,P.uv(c2)]);x+=w}}
     x+=.12}}}
  N(null,E.fig(une(S)),"#EEF2F8",[0,0,0],{ru:.6,cen:[0,0,-22],sin:true});N(null,E.fig(une(M)),"#ffffff",[0,0,0],{t:P.t,ru:.5,cen:[0,0,-21],sin:true})}
 // mostrador
 N(null,C.caja(21,.36,5.5,.1),"#F2E3CB",[1.6,-.18,.1],{ru:.38,cen:[0,0,2]});N(null,C.caja(20.5,8.7,4.9,.08),"#C8102E",[1.6,-4.65,.1],{ru:.6});N(null,C.caja(20.6,.5,5.0,.05),"#FFD400",[1.6,-.85,.1],{ru:.55});
 // caja: cajón, monitor y lector
 L.caj=C.cajon([-3.1,0,-.05]);L.mon=C.monitor([-3.1,1,-.35]);L.lec=C.lector([.7,0,-.9]);L.lec.r=[0,.42,0];
 L.caj.r=L.mon.r=[0,.16,0];
 // montón de tickets con su bandeja
 L.pila=g0([3.1,0,1.55],[0,.1,0]);N(L.pila,C.caja(2.3,.14,1.05,.05),"#2A313C",[0,.07,0],{ru:.5});N(L.pila,C.caja(.09,.5,1.05,.03),"#2A313C",[-1.13,.25,0],{ru:.5});N(L.pila,C.caja(.09,.5,1.05,.03),"#2A313C",[1.13,.25,0],{ru:.5});
 const canto=C.dib(64,256,(g,w,h)=>{g.fillStyle="#FBFBF8";g.fillRect(0,0,w,h);for(let i=0;i<32;i++){g.fillStyle=i%2?"#D3D8E0":"#EEF0F3";g.fillRect(0,i*8,w,i%2?2:4)}});
 N(L.pila,fig("canto",()=>F.caja(TK.w,.34,TK.h,.012,1)),"#ffffff",[0,.31,0],{t:canto,ru:.75});L.pilaY=.482;
 // dos caras del ticket: cliente (izquierda) y talón (derecha); la figura mira a +z con el texto derecho
 const media=(a,b)=>fig("med"+a,()=>{const w=TK.w*(b-a),p=F.plano(w,TK.h);for(let i=0;i<8;i+=2)p.u[i]=a+(b-a)*p.u[i];return p}),K=920/1430;
 L.ticket=function(t){const Q=E.nodo({mat:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]});const cl=g0([-(TK.w-TK.c)/2,0,0],[0,0,0],Q),ta=g0([(TK.w-TK.t)/2,0,0],[0,0,0],Q);Q.cl=cl;Q.ta=ta;
  N(cl,fig("bc",()=>F.caja(TK.c,TK.h,.012,.004,1)),"#FBFBF9",[0,0,0],{ru:.6});N(ta,fig("bt",()=>F.caja(TK.t,TK.h,.012,.004,1)),"#FBFBF9",[0,0,0],{ru:.6});
  Q.f=[N(cl,media(0,K),"#ffffff",[0,0,.0085],{t,ru:.3}),N(ta,media(K,1),"#ffffff",[0,0,.0085],{t,ru:.3})];
  Q.tex=x=>Q.f.forEach(n=>n.t=x);
  // centro, hacia dónde va la derecha del texto y hacia dónde su alto
  Q.pon=(c,rg,up,s)=>{const n=nor(cru(rg,up)),u=cru(n,rg),k=s||1;Q.mat=[rg[0]*k,rg[1]*k,rg[2]*k,0,u[0]*k,u[1]*k,u[2]*k,0,n[0]*k,n[1]*k,n[2]*k,0,c[0],c[1],c[2],1];Q.c=c;Q.rg=rg;Q.up=u;Q.no=n};
  return Q};
 // mesa para llenar el talón
 const TB=L.TB=[-4.4,-.5,-12.2];L.mesa=g0([TB[0],0,TB[2]]);N(L.mesa,C.caja(8.2,.28,4.4,.1),"#F7F8FB",[0,TB[1]-.14,0],{ru:.4});N(L.mesa,C.caja(7.9,8.2,4.1,.1),"#C8102E",[0,TB[1]-4.35,0],{ru:.85});N(L.mesa,C.caja(7.95,.6,4.15,.1),"#FFD400",[0,TB[1]-.62,0],{ru:.8});
 {const t=C.dib(900,420,(g,w,h)=>{g.fillStyle="#fff";C.red(g,0,0,w,h,30);g.fill();g.fillStyle="#C8102E";g.font="900 128px "+Fa;g.textAlign="center";g.letterSpacing="-3px";g.fillText("Llena tu talón",w/2,170);g.fillStyle="#1A1F36";g.font="700 74px "+Fa;g.letterSpacing="-1px";g.fillText("y échalo al ánfora",w/2,286);g.fillStyle="#1A1F36";g.font="600 44px "+Fa;g.fillText("Guarda tu parte",w/2,364)});
  N(L.mesa,C.plano(4.6,2.15),"#ffffff",[0,TB[1]-2.75,2.09],{t,emi:-1,z:1,sin:true,ru:.8})}
 // ánfora de acrílico con precinto y talones
 L.anf=g0([TB[0]+2.35,TB[1],TB[2]+.1]);{const a=L.anf,w=2.5,h=2.5,d=2.1,ac={ru:.08,op:.2,z:2,sin:true};
  N(a,C.caja(w+.12,.14,d+.12,.04),"#F3F6FA",[0,.07,0],{ru:.4});N(a,C.caja(w+.16,.18,d+.16,.05),"#F3F6FA",[0,h+.05,0],{ru:.4});N(a,C.caja(1.05,.03,.17,.01),"#141922",[0,h+.145,0],{ru:.9});
  [[0,h/2,d/2,w,h,.03],[0,h/2,-d/2,w,h,.03]].forEach(q=>N(a,C.caja(q[3],q[4],q[5],.01),"#A9C6E6",[q[0],q[1],q[2]],ac));[-1,1].forEach(s=>N(a,C.caja(.03,h,d,.01),"#A9C6E6",[s*w/2,h/2,0],ac));
  [-1,1].forEach(s=>[-1,1].forEach(z=>N(a,C.caja(.07,h,.07,.02),"#DCE6F1",[s*w/2,h/2,z*d/2],{ru:.3})));
  [-1,1].forEach(s=>{N(a,C.caja(.3,.02,d+.22,.008),"#E2001A",[s*.88,h+.15,0],{ru:.5});N(a,C.caja(.3,.75,.02,.008),"#E2001A",[s*.88,h-.22,d/2+.1],{ru:.5})});
  const t=C.dib(640,300,(g,w,h)=>{g.fillStyle="#E2001A";C.red(g,0,0,w,h,24);g.fill();g.fillStyle="#FFE500";g.font="900 128px "+Fa;g.textAlign="center";g.letterSpacing="-2px";g.fillText("SORTEO",w/2,150);g.fillStyle="#fff";g.font="700 60px "+Fa;g.letterSpacing="-1px";g.fillText("de canastas",w/2,236)});
  N(a,C.plano(1.5,.7),"#ffffff",[0,1.72,d/2+.03],{t,emi:-1,z:3,sin:true,ru:.6});
  L.anfH=h}
 L.talones=function(ts){let q=11;const al=()=>(q=(q*16807)%2147483647)/2147483647;L.tal=[];for(let i=0;i<34;i++){const k=Math.floor(i/9),n=N(L.anf,media(K,1),"#ffffff",[(al()-.5)*1.75,.2+k*.13+al()*.07,(al()-.5)*1.35],{t:ts[i%ts.length],ru:.5,r:[-PI/2+(al()-.5)*.7,(al()-.5)*.6,al()*6.28]});L.tal.push(n)}};
 // vaso con lapiceros y tijera
 L.vaso=g0([TB[0]-3.2,TB[1],TB[2]-1.1]);N(L.vaso,fig("vaso",()=>F.torno([[0,0],[.4,0],[.42,.04],[.45,1.0],[.4,1.0],[.38,.08],[0,.08]],30)),"#2F6FC9",[0,0,0],{ru:.4});
 const lap=(c)=>{const g=g0();N(g,fig("lap",()=>F.torno([[0,0],[.03,.05],[.075,.24],[.075,1.55],[.05,1.6],[0,1.6]],16)),c,[0,0,0],{ru:.35});N(g,fig("lapt",()=>F.torno([[0,-.03],[.018,-.01],[.03,.05]],10)),"#1A1F2A",[0,0,0],{ru:.4});return g};
 [["#15217A",.12,.05],["#C8102E",-.12,.09],["#15217A",.02,-.12]].forEach(([c,x,z],i)=>{const l=lap(c);l.pa=L.vaso;l.p=[x,.12,z];l.r=[z*1.6,i,-x*1.7]});
 L.pluma=lap("#15217A");
 {const t=g0();L.tijera=t;const hoja=s=>{const h=g0([0,0,0],[0,0,0],t);N(h,fig("hoja"+s,()=>{const p=F.malla(2,12,(u,v)=>[s*(.0+(1-v)*.105*(u)),0+.0,v*1.25-.0]);return p}),"#C9CFD8",[0,.01*s,0],{me:.85,ru:.28});N(h,C.caja(.09,.05,.55,.02),"#C8102E",[-s*.06,.01*s,-.26],{r:[0,s*.22,0],ru:.4});N(h,fig("ani2",()=>F.malla(26,10,(u,v)=>{const a=u*2*PI,b=v*2*PI;return [cos(a)*(.24+.06*cos(b)),.055*sin(b),sin(a)*(.31+.06*cos(b))]})),"#C8102E",[-s*.25,.01*s,-.76],{ru:.4});return h};t.a=hoja(1);t.b=hoja(-1);N(t,fig("torn",()=>F.lata(.06,.07,.01,14)),"#8D96A3",[0,-.03,0],{me:.8,ru:.3});t.abre=x=>{t.a.r=[0,x,0];t.b.r=[0,-x,0]}}
 // productos nuevos
 const Fu="Geist,Arial";
 L.huevos=function(){const g=g0();N(g,C.caja(2.0,.3,1.25,.08),"#B9B4AA",[0,.15,0],{ru:.95});for(let i=0;i<5;i++)for(let j=0;j<3;j++)N(g,fig("huevo",()=>F.bola(.17,1.25,(q,a,t)=>{const k=1-.14*Math.max(0,sin(t));return [q[0]*k,q[1],q[2]*k]},14,9)),(i*3+j)%4?"#D9A06F":"#E3B285",[-.76+i*.38,.4,-.38+j*.38],{ru:.5});return g};
 L.paq=function(w,h,d,c,f){const g=g0();N(g,C.caja(w,h,d,.07),"#ffffff",[0,h/2,0],{ru:.4,t:C.dib(420,Math.round(420*h/w),f)});return g};
 L.fideos=function(){return L.paq(1.25,1.55,.6,0,(q,w,h)=>{q.fillStyle="#D8232A";q.fillRect(0,0,w,h);q.fillStyle="#FFD84A";q.fillRect(0,h*.62,w,h*.38);q.fillStyle="#fff";q.font="800 78px "+Fu;q.textAlign="center";q.fillText("FIDEOS",w/2,h*.36);q.strokeStyle="#E9B53A";q.lineWidth=7;for(let i=0;i<13;i++){q.beginPath();q.moveTo(20+i*32,h*.66);q.lineTo(12+i*33,h*.97);q.stroke()}})};
 L.deterg=function(){return L.paq(1.2,1.65,.6,0,(q,w,h)=>{q.fillStyle="#1C6FD0";q.fillRect(0,0,w,h);q.fillStyle="#7FD0F5";q.beginPath();q.arc(w*.5,h*.7,130,0,7);q.fill();q.fillStyle="#fff";[[.34,.64,40],[.62,.74,58],[.45,.82,30],[.68,.58,24]].forEach(c=>{q.beginPath();q.arc(w*c[0],h*c[1],c[2],0,7);q.fill()});q.font="800 58px "+Fu;q.textAlign="center";q.fillText("DETERGENTE",w/2,h*.24);})};
 L.papel=function(){const g=g0();[-.42,.42].forEach(x=>[0,1].forEach(k=>{N(g,fig("rollo",()=>F.torno([[.14,.02],[.4,0],[.42,.03],[.42,.87],[.4,.9],[.14,.88],[.14,.02]],26)),"#FBFCFE",[x,k*.92,0],{ru:.9})}));return g};
 L.atun=function(){const g=g0();[0,.5].forEach(y=>{N(g,fig("latun",()=>F.lata(.46,.46,.03,34)),"#D5DAE1",[0,y,0],{me:.9,ru:.3});N(g,fig("latae",()=>F.torno([[.466,.05],[.466,.41]],34)),"#ffffff",[0,y,0],{ru:.4,t:C.dib(900,150,(q,w,h)=>{q.fillStyle="#0F7C8C";q.fillRect(0,0,w,h);q.fillStyle="#FFE08A";q.font="800 92px "+Fu;q.textAlign="center";q.fillText("ATÚN",w*.25,108);q.fillText("ATÚN",w*.75,108)}),r:[0,-PI/2,0]})});return g};
 // bolsa de papel
 L.bolsa=function(c){const g=g0();N(g,E.fig(F.malla(48,16,(u,v)=>{const a=u*2*PI,n=5,co=cos(a),s=sin(a),k=Math.pow(Math.pow(Math.abs(co),n)+Math.pow(Math.abs(s),n),-1/n);return [s*k*(1.25+.06*v),v*2.7+(v>.95?.02*sin(a*9):0),co*k*(.72+.05*v+.03*sin(v*9))]})),c||"#C99A62",[0,0,0],{ru:.9});N(g,C.plano(1.5,.44),"#ffffff",[0,1.35,.8],{t:L.letreroT,ru:.7});return g};
 // junta lo quieto
 L.hornea=function(){L.caj.bandeja.din=1;E.hornea(L.caj.bandeja);E.hornea(L.caj);E.hornea(L.mon);E.hornea(L.lec);E.hornea(L.pila);E.hornea(L.anf);E.hornea(L.vaso);E.hornea(L.mesa);[L.tijera.a,L.tijera.b].forEach(h=>{h.din=1;E.hornea(h)});E.hornea(L.pluma)};
 return L};
})();
