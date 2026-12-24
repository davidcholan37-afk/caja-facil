/* Personas en 3D para los videos de Caja Fácil (24 dic 2026). Muñecos simples hechos con cuentas: nadie de verdad.
   Medidas en decímetros; y = 0 es la tapa del mostrador (el piso está en -9). Miran hacia +z. */
(function(){"use strict";
const T3=window.T3,F=T3.F,PI=Math.PI,sin=Math.sin,cos=Math.cos,mul=T3.mul,trs=T3.trs,nor=T3.nor,cru=T3.cru,pun=T3.pun;
const r_=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],s_=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],m_=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],mz=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];
const sua=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const ap=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]],av=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]];
// junta figuras en una sola: [figura, posición, giro, tamaño, uv fija]
const une=L=>{const o={p:[],n:[],u:[],i:[]};for(const [g,p,r,s,uv] of L){const m=trs(p||[0,0,0],r||[0,0,0],s||[1,1,1]),b=o.p.length/3,iv=s?[1/s[0],1/s[1],1/s[2]]:[1,1,1],mn=trs([0,0,0],r||[0,0,0],iv);for(let i=0;i<g.p.length;i+=3){o.p.push(...ap(m,[g.p[i],g.p[i+1],g.p[i+2]]));o.n.push(...nor(av(mn,[g.n[i],g.n[i+1],g.n[i+2]])))}for(let i=0;i<g.u.length;i+=2)uv?o.u.push(uv[0],uv[1]):o.u.push(g.u[i],g.u[i+1]);for(const k of g.i)o.i.push(k+b)}return o};
// curva suave por puntos [[y, v1, v2…]] (Catmull-Rom)
const curva=(L,t)=>{const n=L.length-1,x=Math.min(n-1e-6,Math.max(0,t*n)),i=Math.floor(x),u=x-i,a=L[Math.max(0,i-1)],b=L[i],c=L[i+1],d=L[Math.min(n,i+2)];return b.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u))};
const elip=(rx,ry,rz,a,b)=>F.malla(a||14,b||9,(u,v)=>{const g=u*2*PI,t=(v-.5)*PI;return [cos(t)*sin(g)*rx,sin(t)*ry,cos(t)*cos(g)*rz]});
const P_={ // cintura para arriba: [alto, medio ancho, medio fondo]
 m:[[-1.9,1.6,1.16],[-1.0,1.6,1.18],[.2,1.5,1.1],[1.4,1.42,1.04],[2.7,1.66,1.2],[3.6,1.84,1.1],[4.25,1.76,.98],[4.7,1.25,.8],[4.95,.7,.62],[5.05,.52,.5]],
 h:[[-1.9,1.68,1.2],[-1.0,1.68,1.2],[.2,1.66,1.18],[1.4,1.72,1.18],[2.7,1.98,1.24],[3.6,2.16,1.18],[4.25,2.05,1.04],[4.7,1.4,.84],[4.95,.78,.66],[5.05,.56,.54]]};
const torsoFn=(k,e)=>(u,v)=>{const a=u*2*PI,c=cos(a),s=sin(a),[y,A,B]=curva(P_[k],v),n=2.35,q=Math.pow(Math.pow(Math.abs(c),n)+Math.pow(Math.abs(s),n),-1/n);return [s*q*(A+(e||0)),y,c*q*(B+(e||0))]};
// cabello: `bajo(g)` = hasta qué alto llega en cada dirección (g = 0 es la frente)
const R0=1.2,AY=1.1;
const pelo=(bajo,R,fl)=>F.malla(40,20,(u,v)=>{const g=u*2*PI,yb=bajo(((g+PI)%(2*PI)+2*PI)%(2*PI)-PI),l0=yb>0?Math.asin(Math.min(.99,yb/(R*AY))):0,dn=yb<0?-yb:0,tt=dn+R*(PI/2-l0),s=v*tt;let y,r;if(s<dn){y=yb+s;r=R*(1+(fl||0)*(-y))}else{const t=l0+(s-dn)/R;y=sin(t)*R*AY;r=cos(t)*R}const gr=sua(0,.09,v);r*=.95+.05*gr;return [sin(g)*r,y,cos(g)*r]});
const su2=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
window.GENTE=function(E,C){const X={},G={},fig=(k,f)=>G[k]||(G[k]=E.fig(f())),N=(pa,g,c,p,o)=>C.N(pa,g,c,p,Object.assign({},o)),grupo=C.grupo;X.N=N;
 /* ---------- mano derecha: dedos hacia +z, palma hacia -y, pulgar en +x ---------- */
 const POSE={pinza:{a:[-.07,-.06,-.04,0],k:[.1,.12,.15,.22],p:[[.32,-.02,.16],[.64,-.17,.42],[.56,-.4,.74],[.31,-.325,1.03]]},
  suelta:{a:[.15,.18,.22,.28],k:[.7,.75,.85,.95],p:[[.36,-.03,.2],[.62,-.12,.42],[.62,-.22,.72],[.52,-.3,.95]]},
  agarra:{a:[.2,.2,.2,.25],k:[1.25,1.25,1.3,1.4],p:[[.34,-.05,.2],[.6,-.35,.36],[.52,-.72,.6],[.36,-.9,.86]]},
  escribe:{a:[.5,.75,1.0,1.15],k:[1.0,1.35,1.6,1.7],p:[[.36,-.03,.2],[.62,-.24,.46],[.44,-.5,.86],[.16,-.62,1.04]]}};
 const dedo=(b,L,a0,k,r)=>F.tubo(t0=>{const t=t0<=0?t0:t0>=1?t0:1-Math.pow(1-t0,1.7);let y=0,z=0;const n=10,m=Math.max(-.02,t);for(let i=0;i<n;i++){const s=(i+.5)/n*m,a=a0+k*s;y-=sin(a)*m*L/n;z+=cos(a)*m*L/n}return [b[0],b[1]+y,b[2]+z]},t0=>{const t=1-Math.pow(1-t0,1.7);return r*(1-.16*t)*(t>.84?Math.sqrt(Math.max(.004,1-Math.pow((t-.84)/.16,2))):1)},11,9);
 // "pinza" o una mezcla: "pinza:0.75,suelta:0.25"
 const poseDe=k=>{if(POSE[k])return POSE[k];const P=k.split(",").map(s=>{const x=s.split(":");return [POSE[x[0]],+x[1]]}),mx=f=>P.reduce((a,x)=>a+f(x[0])*x[1],0);return {a:[0,1,2,3].map(i=>mx(q=>q.a[i])),k:[0,1,2,3].map(i=>mx(q=>q.k[i])),p:[0,1,2,3].map(i=>[0,1,2].map(j=>mx(q=>q.p[i][j])))}};
 const mano=k=>fig("mano"+k,()=>{const q=poseDe(k),L=[];L.push([elip(.45,.2,.56,18,11),[0,0,.42]]);L.push([elip(.3,.2,.34,12,8),[.14,-.05,.26]]);L.push([elip(.29,.25,.36,14,9),[0,0,-.02]]);[[.305,.62],[.103,.7],[-.1,.66],[-.295,.52]].forEach(([x,l],i)=>L.push([dedo([x,0,.78],l,q.a[i],q.k[i],.118)]));const p=q.p;L.push([F.tubo(t=>{const u=1-t;return [0,1,2].map(j=>u*u*u*p[0][j]+3*u*u*t*p[1][j]+3*u*t*t*p[2][j]+t*t*t*p[3][j])},t=>.15*(1-.12*t)*(t>.88?Math.sqrt(Math.max(.02,1-Math.pow((t-.88)/.12,2))):1),14,10)]);return une(L)});
 X.mano=mano;
 /* ---------- persona ---------- */
 X.persona=function(o){const k=o.tipo||"m",g=grupo(o.p||[0,0,0],[0,o.giro||0,0]),b=grupo([0,-1.4,0],[0,0,0],g),bu=grupo([0,1.4,0],[0,0,0],b),Q={g,b,k,o};
  const tela={ru:.86},piel={ru:.52};
  N(bu,fig("torso"+k,()=>F.malla(34,24,torsoFn(k))),o.ropa,[0,0,0],tela);
  if(o.cuello)N(bu,fig("cue",()=>F.malla(30,10,(u,v)=>{const a=u*2*PI,h=v*2*PI;return [sin(a)*(.62+.12*cos(h)),.13*sin(h)+.05*cos(a),cos(a)*(.6+.12*cos(h))]})),o.cuello,[0,4.93,0],tela);
  if(o.espalda)N(bu,fig("esp"+k,()=>{const f=torsoFn(k,.025);return F.malla(20,10,(u,v)=>f(.5-(u-.5)*-.32,.5+v*.2))}),"#ffffff",[0,0,0],{t:o.espalda,emi:-1,z:1,sin:true,ru:.86});
  if(o.mandil){N(bu,fig("man"+k,()=>{const f=torsoFn(k,.05);return F.malla(30,20,(u,v)=>{const w=.23-.1*sua(.55,.8,v);return f((u-.5)*2*w+1,v*.74)})}),o.mandil,[0,0,0],tela)}
  N(bu,fig("cuello",()=>F.torno([[.52,-.6],[.5,0],[.5,.9]],24)),o.piel,[0,5.0,0],piel);
  // cabeza
  const h=grupo([0,5.55,0],[0,0,0],bu),c=grupo([0,1.12,.06],[0,0,0],h);Q.h=h;Q.c=c;
  N(c,fig("cara",()=>F.bola(R0,AY,(q,a,t)=>{const m=Math.max(0,-sin(t)),k=1-.15*m*m;return [q[0]*k,q[1],q[2]*k+.05*m]})),o.piel,[0,0,0],piel);
  const os="#1B1512";Q.ojos=[-1,1].map(s=>{const e=grupo([s*.43,.03,1.09],[-.03,s*.36,0],c);e.din=1;N(e,fig("ojo",()=>elip(.125,.165,.06)),os,[0,0,0],{ru:.18});N(e,fig("bri",()=>elip(.038,.045,.02,8,6)),"#ffffff",[.035,.065,.052],{emi:.8,sin:true});return e});
  [-1,1].forEach(s=>N(c,fig("ceja"+s,()=>F.tubo(t=>[s*(.24+.38*t),.4+.07*sin(t*PI)-.03*t,1.135-.18*t*t],t=>.038*(1-.4*Math.abs(t-.4)),12,8)),o.ceja||o.pelo||os,[0,0,0],{ru:.8,sin:true}));
  N(c,fig("nariz",()=>elip(.13,.12,.13)),o.piel2||o.piel,[0,-.2,1.17],piel);
  N(c,fig("boca",()=>F.tubo(t=>[(t-.5)*.62,-.55-.13*sin(t*PI),1.045+.055*sin(t*PI)],t=>.036*Math.sqrt(Math.max(.05,sin(Math.min(1,Math.max(0,t))*PI))),16,8)),"#8C3A34",[0,0,0],{ru:.5,sin:true});
  [-1,1].forEach(s=>N(c,fig("oreja",()=>elip(.12,.25,.2)),o.piel2||o.piel,[s*1.17,-.05,-.02],piel));
  // peinados
  const e=o.estilo,pl={ru:.6};
  const corto=g=>{const a=Math.abs(g);return a<.95?.66-.1*cos(a*3.2):a<1.35?.66-.95*sua(.95,1.35,a):-.29-.42*sua(1.5,2.3,a)};
  if(e==="corto")N(c,fig("pcorto",()=>pelo(corto,1.3,-.06)),o.pelo,[0,.02,-.03],pl);
  if(e==="mono"){N(c,fig("pmono",()=>pelo(g=>{const a=Math.abs(g);return a<.5?.78-.16*a:a<1.25?.7-.8*sua(.5,1.25,a):-.1-.4*sua(1.3,2.2,a)},1.29,-.1)),o.pelo,[0,.02,-.03],pl);N(c,fig("moño",()=>elip(.6,.55,.52,20,13)),o.pelo,[0,.82,-1.12],pl);N(c,fig("liga",()=>F.malla(24,8,(u,v)=>{const a=u*2*PI,b=v*2*PI;return [cos(a)*(.4+.09*cos(b)),sin(a)*(.4+.09*cos(b)),.09*sin(b)]})),o.liga||"#F2C230",[0,.72,-.86],{r:[.62,0,0],ru:.7})}
  if(e==="largo")N(c,fig("plargo",()=>pelo(g=>{const a=Math.abs(g);return a<.35?.8-.1*a:a<1.12?.77-3.1*sua(.55,1.12,a):-2.33-.25*sua(1.4,2.6,a)},1.31,.05)),o.pelo,[0,.03,-.05],pl);
  if(e==="abuela"){N(c,fig("pabu",()=>pelo(g=>{const a=Math.abs(g);return a<1.3?.74-.86*sua(.45,1.3,a):-.12-.5*sua(1.3,2.2,a)},1.31,-.05)),o.pelo,[0,.02,-.03],pl);N(c,fig("moño",()=>elip(.6,.55,.52,20,13)),o.pelo,[0,1.18,-.62],pl)}
  if(e==="gorra"){N(c,fig("pgor",()=>pelo(g=>{const a=Math.abs(g);return a<1.0?.6:a<1.35?.6-.85*sua(1,1.35,a):-.25-.4*sua(1.5,2.3,a)},1.27,-.06)),o.pelo,[0,0,-.03],pl);N(c,fig("gor",()=>pelo(()=>.42,1.37,0)),o.gorra,[0,.06,-.02],tela);N(c,fig("vis",()=>F.malla(26,8,(u,v)=>{const a=(u-.5)*2.1,r=1.3+v*.95*Math.pow(cos(a*.72),.7);return [sin(a)*(1.3+v*.35),.5-.16*v*v-.14*sin(a)*sin(a),cos(a)*r]})),o.gorra2||o.gorra,[0,.04,0],tela)}
  if(o.lentes)N(c,fig("len",()=>{const a=F.malla(26,8,(u,v)=>{const a=u*2*PI,b=v*2*PI;return [cos(a)*(.35+.032*cos(b)),sin(a)*(.33+.032*cos(b)),.032*sin(b)]});return une([[a,[-.44,0,0],[0,-.3,0]],[a,[.44,0,0],[0,.3,0]],[F.tubo(t=>[(t-.5)*.24,.06+.03*sin(t*PI),.09],.028,6,8)],[F.tubo(t=>[-.78-.36*t,.05,-.1-1.05*t],.026,6,8)],[F.tubo(t=>[.78+.36*t,.05,-.1-1.05*t],.026,6,8)]])}),"#3A2F2A",[0,.02,1.22],{ru:.3});
  if(o.bigote)N(c,fig("big",()=>F.tubo(t=>[(t-.5)*.78,-.38-.09*Math.pow(Math.abs(t-.5)*2,2),1.14-.13*Math.pow((t-.5)*2,2)],t=>.075*Math.sqrt(Math.max(.05,sin(Math.min(1,Math.max(0,t))*PI))),16,8)),o.pelo,[0,0,0],pl);
  // piernas
  Q.pier=[-1,1].map(s=>{const l=grupo([s*.74,-1.6,0],[0,0,0],g);N(l,fig("pier",()=>F.torno([[.58,-7.1],[.6,-6.9],[.68,-4],[.78,-.4],[.76,.5]],24)),o.panta||"#39475E",[0,0,0],tela);N(l,fig("zap",()=>elip(.52,.36,.95,20,12)),o.zapa||"#2A2D35",[0,-7.12,.3],{ru:.6});return l});
  // brazos (en el espacio de la tienda) y manos
  // cada brazo es una sola figura: piel, manga, puño y hombro, con su color por punto
  const hx=c=>T3.hex(c).map(x=>x*(x*(x*.305306+.682171)+.012523)),rej=(n,m,b,ix)=>{for(let j=0;j<n;j++)for(let i=0;i<m;i++){const a=b+j*(m+1)+i;ix.push(a,a+1,a+m+2,a,a+m+2,a+m+1)}};
  const NH=7,PZ=[[20,12,o.piel,.52],[8+NH,22,o.manga||o.ropa,.86]];if(o.puno)PZ.push([4,20,o.puno,.86]);
  Q.br=[1,-1].map(s=>{const p=[],n=[],u=[],ix=[],kk=[],kr=[];for(const [a,b,c,ru] of PZ){rej(a,b,p.length/3,ix);const h=hx(c);for(let i=0;i<(a+1)*(b+1);i++){p.push(0,0,0);n.push(0,1,0);u.push(0,0);kk.push(...h);kr.push(ru,0)}}
   return {s,B:N(null,E.fig({p,n,u,i:ix,k:kk,kr},true),"#ffffff",[0,0,0],{din:1}),H:N(null,mano("suelta"),o.piel,[0,0,0],{ru:.52,din:1})}});
  Q.largo=k==="h"?1.05:1;
  // lo que se mueve junto va en un solo dibujo
  Q.ojos.forEach(e=>{e.din=1;E.hornea(e)});h.din=1;c.din=1;E.hornea(c);Q.pier.forEach(l=>{l.din=1;E.hornea(l)});E.hornea(bu);
  // coloca todo: x, z, giro, inclina (hacia adelante), gira (cintura), mira [giro, alto], manos {p, f dedos, b dorso, pose}
  Q.pon=function(q){const t=q.t||0;g.p=[q.x,(q.sube||0),q.z];g.r=[0,q.giro||0,0];b.r=[q.incl||0,q.cint||0,q.lado||0];const re=.018*sin(t*2.1+(o.fase||0));bu.p=[0,1.4+re,0];h.r=[(q.mira?-q.mira[1]:0),(q.mira?q.mira[0]:0),q.cab||0];
   const pe=((t+(o.fase||0)*1.7)%3.9),pa=pe<.13?Math.max(.08,Math.abs(pe-.065)/.065):1;Q.ojos.forEach(e=>e.s=[1,pa,1]);
   const w=q.anda||0;Q.pier.forEach((l,i)=>l.r=[w*sin((q.paso||0)+(i?PI:0))*.5,0,0]);if(w)g.p[1]+=w*.16*Math.abs(cos(q.paso||0));
   const m=mul(mul(trs(g.p,g.r,g.s),trs(b.p,b.r,b.s)),trs(bu.p,bu.r,bu.s));Q.m=m;
   Q.br.forEach((a,i)=>{const s=a.s,S=ap(m,[-s*(k==="h"?1.78:1.46),3.98,0]),H=i?q.izq:q.der; // mano derecha: lado -x de la persona que mira a +z
    let W,f,d,ps="suelta";const sw=w*sin((q.paso||0)+(i?0:PI))*1.1;if(H){W=H.p;f=nor(H.f);d=H.b;ps=H.pose||"pinza"}else{W=ap(m,[-s*(k==="h"?2.55:2.2),-1.15+Math.abs(sw)*.2,.35+sw]);f=nor(av(m,[-s*.03,-1,.12+sw*.25]));d=av(m,[-s,.1,0])}
    if(H&&H.mez!==undefined&&H.mez<1){const W0=ap(m,[-s*(k==="h"?2.55:2.2),-1.15+Math.abs(sw)*.2,.35+sw]),f0=nor(av(m,[-s*.03,-1,.12+sw*.25])),d0=av(m,[-s,.1,0]);W=mz(W0,W,H.mez);f=nor(mz(f0,f,H.mez));d=mz(d0,d,H.mez)}
    // codo
    const L1=2.75*Q.largo,L2=2.55*Q.largo,v=r_(W,S),D=Math.hypot(...v),x=nor(v),pol=nor(av(m,H&&H.codo||[-s*.75,-1,-.35])),e0=r_(pol,m_(x,pun(pol,x))),ey=nor(Math.hypot(...e0)<.05?[0,-1,.01]:e0),es=Math.max(1,D/(L1+L2-.04)),l1=L1*es,l2=L2*es,ca=Math.min(1,(l1*l1+D*D-l2*l2)/(2*l1*D)),sa=Math.sqrt(Math.max(0,1-ca*ca)),Ec=s_(S,s_(m_(x,ca*l1),m_(ey,sa*l1)));
    // línea del brazo con el codo suave; plano fijo para que no se tuerza
    let nN=cru(r_(Ec,S),r_(W,Ec));if(Math.hypot(...nN)<.02)nN=cru(x,Math.abs(x[1])>.9?[1,0,0]:[0,1,0]);nN=nor(nN);
    const P=u=>{const j=.3,te=l1/(l1+l2);if(u<=te-j*te)return mz(S,Ec,u/te);if(u>=te+j*(1-te))return mz(Ec,W,(u-te)/(1-te));const a0=mz(S,Ec,1-j),b0=mz(Ec,W,j),z=(u-(te-j*te))/(j*te+j*(1-te));return mz(mz(a0,Ec,z),mz(Ec,b0,z),z)};
    const pp=[],nq=[],malla=(nn,ss,u0,u1,R)=>{for(let j=0;j<=nn;j++){let u=u0+(u1-u0)*j/nn,rr=R(u,j/nn);const c=P(u),d1=nor(r_(P(Math.min(1.0001,u+.012)),P(Math.max(-.0001,u-.012)))),y=nor(cru(d1,nN));for(let h=0;h<=ss;h++){const a=h/ss*2*PI,nx=s_(m_(nN,cos(a)),m_(y,sin(a)));pp.push(c[0]+nx[0]*rr,c[1]+nx[1]*rr,c[2]+nx[2]*rr);nq.push(...nx)}}};
    const gr=k==="h"?1.08:1;malla(20,12,.05,1.02,(u)=>(.52-.19*u+.03*sin(u*PI))*gr*(u>.97?Math.sqrt(Math.max(.01,1-Math.pow((u-.97)/.05,2))):1));
    const ma=o.mangaL||.42;{const R0_=.76*gr,d1=nor(r_(P(.012),P(0))),y=nor(cru(d1,nN));for(let j=0;j<NH;j++){const a=(j+.02)/NH*PI/2,ca_=cos(a),sa_=sin(a);for(let h=0;h<=22;h++){const b=h/22*2*PI,nx=s_(m_(nN,cos(b)),m_(y,sin(b)));for(let k=0;k<3;k++){pp.push(S[k]+(nx[k]*sa_-d1[k]*ca_)*R0_);nq.push(nx[k]*sa_-d1[k]*ca_)}}}malla(8,22,0,ma,(u,j)=>(.76-.11*su2(u/ma))*gr*(j>.98?.9:1))}if(o.puno)malla(4,20,ma-.05,ma+.005,(u,j)=>(.7+(j>0&&j<1?.03:0))*gr*.95);E.mueve(a.B.g,{p:pp,n:nq});
    a.B.cen=Ec;
    // mano: base con dedos f y dorso d
    let up=r_(d,m_(f,pun(d,f)));up=nor(Math.hypot(...up)<.01?cru(f,[1,0,0]):up);const xx=cru(up,f),e=1.2*gr;a.H.g=mano(ps);a.H.mat=[xx[0]*e*s,xx[1]*e*s,xx[2]*e*s,0,up[0]*e,up[1]*e,up[2]*e,0,f[0]*e,f[1]*e,f[2]*e,0,W[0]-f[0]*.06,W[1]-f[1]*.06,W[2]-f[2]*.06,1];a.W=W;a.e=e;a.f=f;a.up=up;a.x=m_(xx,s)});
  };
  Q.ver=v=>{g.ver=v;Q.br.forEach(a=>{a.B.ver=a.H.ver=v})};
  return Q};
 X.une=une;X.elip=elip;X.ap=ap;X.av=av;X.fig=fig;return X};
window.VEC={r_,s_,m_,mz,nor,cru,pun,sua,curva};
})();
