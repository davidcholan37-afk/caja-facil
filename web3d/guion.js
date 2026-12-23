// Video tutorial en 3D de Caja Fácil: qué pasa en cada segundo. Todo depende solo de t, así cada cuadro sale siempre igual.
"use strict";
const sin=Math.sin,cos=Math.cos,PI=Math.PI,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2, ou=x=>1-Math.pow(1-x,3), li=x=>x, back=x=>{const c=1.4;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
const mz=(a,b,u)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*u):a+(b-a)*u;
// valor por claves [[t, v, curva]]; la curva es la del tramo que llega a esa clave
const K=(t,L)=>{if(t<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(t<=L[i][0]){const a=L[i-1],b=L[i];return mz(a[1],b[1],(b[2]||io)(clamp((t-a[0])/(b[0]-a[0]||1))))}return L[L.length-1][1]};
const paso=(t,L)=>{let v=L[0][1];for(const [a,b] of L)if(t>=a)v=b;return v};
// los pasos: inicio, número, título, frase
const PASOS=[[0,0,"Así se usa\nCaja Fácil","Un día completo en un minuto."],[4,1,"Abre tu caja","Pon tu sencillo en el cajón y escribe cuánto es."],[11.5,2,"Pasa los productos","Suena el bip y sale el precio. Si no tienes lector, escribe el código."],[20.5,3,"Lo que va por kilo","Escribe el peso, un asterisco y el código: 1.35*102"],[28.5,4,"Cobra en efectivo","Aprieta F9 y toca el billete que te dieron. La caja te dice el vuelto."],[40,5,"Cobra con Yape","Aprieta F10. Cuando te llegue el aviso, cobras."],[49.5,6,"¿Te piden fiado?","Escribe *Carmen y queda anotado en su cuenta."],[57.5,7,"Cierra tu caja","Cuenta los billetes y las monedas. La caja te dice si cuadra."],[68.4,0,"Tu caja,\nlista desde hoy","S/ 150 al mes. WhatsApp 904 623 137"]];
const DUR=72.5;
// sonidos: [segundo, cuál]
const SON=[[5.1,"cajon"],[5.95,"billete"],[6.3,"billete"],[6.65,"billete"],[7.0,"billete"],[7.7,"cierra"],[9.0,"tecla"],[9.15,"tecla"],[9.3,"tecla"],[10.1,"ok"],[13.05,"bip"],[15.35,"bip"],[17.65,"bip"],[21.7,"toc"],[21.95,"toc"],[22.2,"toc"],[22.45,"toc"],[24.6,"tecla"],[24.75,"tecla"],[24.9,"tecla"],[25.05,"tecla"],[25.2,"tecla"],[25.35,"tecla"],[25.5,"tecla"],[26.2,"bip"],[29.9,"clac"],[31.2,"billete"],[32.3,"tecla"],[32.6,"cajon"],[36.0,"moneda"],[36.2,"moneda"],[35.7,"imprime"],[38.0,"cierra"],[41.5,"clac"],[45.0,"aviso"],[46.4,"tecla"],[46.6,"ok"],[51.4,"tecla"],[51.52,"tecla"],[51.64,"tecla"],[51.76,"tecla"],[51.88,"tecla"],[52.0,"tecla"],[52.12,"tecla"],[52.7,"ok"],[58.9,"cajon"],[59.8,"billete"],[60.35,"billete"],[61.0,"moneda"],[61.6,"moneda"],[62.3,"moneda"],[63.4,"ok"],[65.1,"tecla"],[65.3,"cierra"]];
let E,C,S={},X={},W,H,cv,o2;
const N8=n=>n*1;
async function prepara(w,h){W=w;H=h;await Promise.all(["700 20px Geist","600 20px Geist","500 20px Geist","800 20px Geist","400 20px Geist","700 20px 'Caja Mono'"].map(f=>document.fonts.load(f)));
 cv=document.getElementById("c");o2=document.getElementById("o");o2.width=W;o2.height=H;E=T3.crea(cv,{guarda:true,sombra:1024,luzR:8});C=C3(E);E.mide(W,H);
 // pantallas de verdad, con una marca donde se toca
 X.img={};for(const n of ["a1","a2","a3","a4","v0","v1","v2","v3","v4","v5","c1","c3","y0","y1","y2","y3","f0","f1","f2","f3","f4","z0","z1","z2","z3","z4","z5","z6"]){const i=new Image();i.src="/s/"+n+".jpg";await i.decode();X.img[n]=i}
 X.pc=document.createElement("canvas");X.pc.width=1536;X.pc.height=1152;X.pt=E.tex();X.pk="";
 S.caj=C.cajon([0,0,0]);S.mon=C.monitor([0,1,-.3]);S.mon.pantalla.t=X.pt;S.imp=C.impresora([3.35,0,-.2]);S.lec=C.lector([-3.35,0,.7]);S.lec.r=[0,.5,0];S.bal=C.balanza([-7.2,0,.2]);
 X.tk=C.ticketT("Bodega Doña Rosa",[["1 LECHE","4.50"],["1 ARROZ","4.80"],["1 ACEITE","10.90"],["1.35 TOMATE","5.67"]],"S/ 25.90",[["Efectivo","50.00"],["Vuelto","24.10"]]);
 S.leche=C.leche([0,0,0]);S.arroz=C.arroz([0,0,0]);S.aceite=C.aceite([0,0,0]);S.leche2=C.leche([0,0,0]);S.avena=C.galletas([0,0,0]);S.tom=[0,1,2,3].map(i=>C.tomate([0,0,0],0,[1,.94,1.04,.9][i]));S.pal=[0,1].map(i=>C.palta([0,0,0],0,[1,.93][i]));
 S.bi=[50,20,20,10].map(n=>C.billete(0,n,[0,0,0],0,.05));S.b50=C.billete(0,50,[0,0,0],0,.09);S.v20=C.billete(0,20,[0,0,0],0,.05);S.vm=[0,1,2].map(i=>C.moneda(0,[0,0,0],i===0,.15));
 S.f9=C.tecla([0,0,0],[0,.12,0],"#1B7A41","F9","Efectivo");S.f10=C.tecla([0,0,0],[0,.12,0],"#742284","F10","Yape");
 S.cel=C.celular([0,0,0],[0,0,0]);const ph=(f)=>C.dib(544,1178,f),Fu="Geist,Arial";const base=(g,w,h,col)=>{g.fillStyle=col;g.fillRect(0,0,w,h);g.fillStyle="rgba(255,255,255,.9)";g.font="600 30px "+Fu;g.textAlign="left";g.fillText("7:41",44,62)};
 X.ce=[ph((g,w,h)=>{base(g,w,h,"#742284");g.fillStyle="#fff";g.textAlign="center";g.font="600 44px "+Fu;g.fillText("Vas a yapear",w/2,300);g.font="700 118px "+Fu;g.fillText("S/ 10.50",w/2,450);g.font="500 38px "+Fu;g.fillText("a Bodega Doña Rosa",w/2,530);g.fillStyle="#fff";C.red(g,52,930,w-104,120,60);g.fill();g.fillStyle="#742284";g.font="700 46px "+Fu;g.fillText("Yapear",w/2,1006)}),
  ph((g,w,h)=>{base(g,w,h,"#FFFFFF");g.fillStyle="#12151C";g.font="600 30px "+Fu;g.textAlign="left";g.fillText("7:41",44,62);g.fillStyle="#1FA463";g.beginPath();g.arc(w/2,340,108,0,7);g.fill();g.strokeStyle="#fff";g.lineWidth=24;g.lineCap=g.lineJoin="round";g.beginPath();g.moveTo(w/2-48,342);g.lineTo(w/2-12,380);g.lineTo(w/2+54,302);g.stroke();g.fillStyle="#12151C";g.textAlign="center";g.font="700 60px "+Fu;g.fillText("¡Listo!",w/2,560);g.font="700 100px "+Fu;g.fillText("S/ 10.50",w/2,690);g.fillStyle="#5A6473";g.font="500 38px "+Fu;g.fillText("Bodega Doña Rosa",w/2,760)})];
 S.cua=C.cuaderno([0,0,0]);
 // montones para contar: billetes de 100 (3), de 50 (8), 10 y monedas
 S.mt=[];const m=(n,k,x,z)=>{for(let i=0;i<k;i++)S.mt.push({n:C.billete(0,n,[0,0,0],0,.015),x,z:z+((i*7)%3-1)*.03,y:.02+i*.035,g:n,i})};m(100,3,-1.75,0);m(50,8,0,0);m(10,1,1.75,0);
 S.mm=[];[[.17,1,1,-1.3],[.15,1,1,-.45],[.14,0,1,.4],[.125,0,2,1.25]].forEach(([r,d,k,x],a)=>{for(let i=0;i<k;i++)S.mm.push({n:C.moneda(0,[0,0,0],!!d,r*1.25),x,y:.01+i*.05,a,i})});
}
// pantalla: imagen, y si se está tocando, un aro que crece
function pantalla(n,tq){const k=n+(tq?tq.map(v=>v.toFixed(2)).join():"");if(k===X.pk)return;X.pk=k;const g=X.pc.getContext("2d");g.drawImage(X.img[n],0,0,1536,1152);if(tq){const [x,y,u]=tq;g.save();g.scale(1.5,1.5);g.globalAlpha=.9*(1-u*u);g.lineWidth=9;g.strokeStyle="#FFC21A";g.beginPath();g.arc(x,y,16+u*44,0,7);g.stroke();g.globalAlpha=.55*(1-u);g.fillStyle="#FFC21A";g.beginPath();g.arc(x,y,16+u*16,0,7);g.fill();g.restore()}X.pt.pon(X.pc)}
const toque=(t,t0,x,y)=>t>=t0&&t<t0+.5?[x,y,Math.round((t-t0)/.5*15)/15]:null;
const pos=(n,p,r,s)=>{n.p=p;if(r)n.r=r;if(s!==undefined)n.s=[s,s,s]};
// pasar un producto por el lector: sale de A, se muestra al lector en t1 y baja en B
function pasa(n,t,t1,A,B,alto,gira){const L=[-2.35,alto,2.45];if(t<t1-1){pos(n,A,[0,0,0]);return}
 if(t<t1){const u=io(clamp((t-(t1-1))/.85));const p=mz(A,L,u);p[1]+=sin(u*PI)*.5;pos(n,p,[0,-.5*u+(gira||0)*u,0]);return}
 if(t<t1+.2){pos(n,[L[0],L[1]+sin((t-t1)/.2*PI)*.03,L[2]],[0,-.5+(gira||0),0]);return}
 const u=io(clamp((t-t1-.2)/1)),p=mz(L,B,u);p[1]=L[1]+(B[1]-L[1])*u*u+sin(u*PI)*.55;pos(n,p,[0,(-.5+(gira||0))*(1-u)+.12*u,0])}
const ve=(n,b)=>{n.ver=b};
function mundo(t){
 const c=E.cam;let tq=null,pan="v0";
 // cámara: [segundo, [x,y,z del centro, giro, altura, distancia]]
 const V=K(t,[[0,[0,1.9,.4,1.0,.34,27]],[3.9,[0,1.9,.4,.38,.26,20.5],ou],[4.2,[0,1.9,.4,.36,.26,20.5]],[5.4,[.1,1.55,1.7,.24,.5,20.5]],[7.7,[.1,1.55,1.7,.16,.5,20.1],li],[8.7,[.05,3.0,-.2,.12,.12,10.8]],[11.3,[.05,3.0,-.2,.12,.12,10.8]],
  [12.4,[-1.1,1.75,1.2,.14,.24,20]],[18.9,[-.75,1.8,1.2,.02,.24,19.4],li],[20.4,[-.7,1.8,1.2,.0,.24,19.4],li],[21.5,[-7.1,1.15,.2,.2,.36,14.5]],[23.6,[-7.1,1.15,.2,.12,.36,14.2],li],[24.6,[.02,3.0,-.2,-.06,.12,10.8]],[28.2,[.02,3.0,-.2,-.06,.12,10.8]],
  [29.5,[-.35,1.7,1.7,-.1,.38,20.5]],[31.4,[-.3,1.75,1.6,-.06,.36,20],li],[32.2,[0,2.2,1.1,-.02,.3,16.5]],[33.0,[0,2.2,1.1,0,.3,16.4],li],[33.8,[.02,3.0,-.2,.04,.12,10.8]],[35.2,[.02,3.0,-.2,.04,.12,10.8]],[36.2,[.75,1.6,1.7,.14,.4,20]],[39.6,[.75,1.6,1.6,.2,.38,19.6],li],
  [41.0,[-.2,1.75,1.5,.04,.32,20.2]],[42.0,[-.1,1.8,1.5,.02,.32,20],li],[43.0,[.75,2.2,1.2,-.1,.2,17.6]],[45.8,[.75,2.2,1.2,-.16,.2,17.3],li],[46.5,[.02,3.0,-.2,-.08,.12,11]],[49.2,[.02,3.0,-.2,-.08,.12,11]],
  [50.6,[.1,1.8,1.5,.12,.36,20.5]],[51.2,[.1,1.85,1.4,.12,.35,20.2],li],[52.0,[.02,3.0,-.2,.08,.12,10.9]],[57.2,[.02,3.0,-.2,.08,.12,10.9]],[58.8,[0,1.7,2.35,.2,.55,24]],[62.6,[0,1.7,2.4,.1,.54,23.5],li],[63.5,[-.42,3.0,-.2,.05,.12,8.6]],[65.0,[-.42,3.0,-.2,.05,.12,8.6]],[65.9,[0,3.0,-.2,.02,.12,8.4]],[67.3,[0,3.0,-.2,.02,.12,8.4]],[69.2,[0,1.9,.4,.42,.26,21.5],io],[72.5,[0,1.9,.4,.52,.26,21.8],li]]);
 c.f=26;E.orbita([V[0],V[1],V[2]],V[3],V[4],V[5]);c.dy=.2;E.luzC=[V[0]*.7,1.5,V[2]*.6];
 // cajón
 S.caj.abre(K(t,[[5.0,0],[5.6,1,back],[7.4,1],[7.75,0],[32.55,0],[33.1,1,back],[37.6,1],[38.0,0],[58.8,0],[59.4,1,back],[65.0,1],[65.35,0]]));const ab=S.caj.bandeja.p[2];
 // 1 · billetes del sencillo caen al cajón
 S.bi.forEach((b,i)=>{const a=5.55+i*.35,u=clamp((t-a)/.6),x=[ .98,0,0,-.98][i]===undefined?0:[.4875,-.4875,-.4875,-1.4625][i];ve(b,t>4.6&&t<7.45&&t>a-.01);const w=io(u);pos(b,[mz(2.6-i*.4,x*1.0+(-.0),w),mz(4.6,.52+.02*(i===2),w)+sin(u*PI)*.4,mz(6.5,ab-.42+.0,w)],[.5*(1-w),mz(.6,PI/2,w),.3*(1-w)])});
 // productos
 const d1=[-.45,0,3.25],d2=[.85,0,3.0],d3=[2.0,0,3.45],fu=K(t,[[28.5,0],[29.7,.42],[38.6,.42],[39.8,1]]),vd=p=>[p[0]+fu*9,p[1],p[2]];
 const l6=K(t,[[48.6,1],[49.9,0]]);
 if(t<48){pasa(S.leche,t,13.05,[-4.9,0,3.5],d1,1.35);pasa(S.arroz,t,15.35,[-5.9,0,2.9],d2,.95);pasa(S.aceite,t,17.65,[-4.2,0,4.3],d3,.72);if(t>28)[[S.leche,d1],[S.arroz,d2],[S.aceite,d3]].forEach(([n,d])=>pos(n,vd(d)))}
 ve(S.arroz,t<40||t>66.8);ve(S.aceite,t<40||t>66.8);ve(S.leche,t<40||t>48.4);ve(S.leche2,t>48.4&&t<66.8);
 if(t>48){const q=8*l6+8*K(t,[[56.6,0],[57.8,1]]);pos(S.leche,[1.75+q,0,3.1],[0,.1,0]);pos(S.leche2,[2.6+q,0,2.75],[0,-.2,0])}if(t>66.8){pos(S.leche,[-2.6,0,3.1],[0,.1,0]);pos(S.arroz,[3.7,0,2.3],[0,.1,0]);pos(S.aceite,[2.85,0,2.7],[0,.1,0])}
 S.lec.luz.op=Math.max(0,...[13.05,15.35,17.65].map(a=>1-Math.abs(t-a)/.32),0)*.95;
 // 3 · tomates en la balanza
 const kg=[[21.7,.34],[21.95,.66],[22.2,1.02],[22.45,1.35]];S.tom.forEach((n,i)=>{const a=21.4+i*.25,u=clamp((t-a)/.3),q=[[-7.75,.1],[-6.8,.35],[-7.2,-.45],[-6.65,-.35]][i];ve(n,t<40&&(t>a||t<4)||false);if(t<4){pos(n,[-2.6+[0,.7,.35,-.5][i],0,[3.3,3.0,3.75,4][i]],[0,i,0]);ve(n,true);return}const y=.82+(1-u*u)*1.7+(u>=1?Math.abs(sin((t-a-.3)*16))*.12*Math.exp(-(t-a-.3)*9):0);pos(n,[q[0],y,q[1]],[0,i*1.3,0])});
 S.bal.marca2=paso(t,[[0,"0.000"],...kg.map(([a,v])=>[a,v.toFixed(3)])]);if(S.bal.mk!==S.bal.marca2){S.bal.marca(S.bal.marca2);S.bal.mk=S.bal.marca2}
 // 4 · tecla F9, billete, vuelto y ticket
 const tk=(n,a,b,pr)=>{ve(n,t>a&&t<b+1);pos(n,[mz(-11,-2.45,K(t,[[a,0],[a+.8,1,ou],[b,1],[b+.9,0]])),0,3.9]);n.baja(K(t,[[pr-.14,0],[pr,1,ou],[pr+.12,1],[pr+.34,0]]))};tk(S.f9,28.6,31.1,29.95);tk(S.f10,40.2,42.6,41.55);
 {const u1=io(clamp((t-30.5)/1)),u2=io(clamp((t-33.0)/.7));ve(S.b50,t>30.5&&t<33.72);const a=mz([1.2,3.2,9],[.2,1.75,4.6],u1),b=mz(a,[.49,.6,ab-.42],u2);b[1]+=sin(u2*PI)*.5;pos(S.b50,b,[mz(1.15,0,u2),mz(.05,PI/2,u2),0],mz(1.5,1,u2))}
 {const u=io(clamp((t-35.4)/1)),v=io(clamp((t-37.0)/.8));ve(S.v20,t>35.4&&t<37.9);const p=mz(mz([-.49,.6,ab-.42],[-.55,1.75,4.7],u),[-.7,2.4,10],v);pos(S.v20,p,[mz(0,1.0,u),mz(PI/2,.12,u),0],mz(1,1.4,u));S.vm.forEach((m,i)=>{const w=io(clamp((t-35.7-i*.1)/.9));ve(m,t>35.7&&t<37.9);const q=mz(mz([-1.4+i*.3,.4,ab+1.2],[.8+i*.5,1.5+.16*(i%2),4.75],w),[.9+i*.5,2.2,10],v);pos(m,q,[mz(0,1.15,w),0,0],mz(1,1.9,w))})}
 S.imp.papel(t>66.8?2.4:t<39.8?K(t,[[35.7,0],[37.1,2.55,li],[39.2,2.55],[39.7,3.05]])*(t<39.75?1:0):0,X.tk);
 // 5 · avena, paltas y celular
 {const q=8*K(t,[[39.6,1],[40.9,0],[48.2,0],[49.4,1]]);const v=t>39.6&&t<49.5;[S.avena,...S.pal].forEach(n=>ve(n,v));pos(S.avena,[-.75+q,0,3.1],[0,.15,0]);pos(S.pal[0],[.45+q,0,3.35],[0,.5,0]);pos(S.pal[1],[1.15+q,0,2.95],[0,2.2,0])}
 {const u=K(t,[[42.9,0],[43.8,1,ou],[46.0,1],[46.7,0]]);ve(S.cel,u>.001);pos(S.cel,[2.35,mz(-3.2,2.2,u),3.6],[-.18,-.2,mz(.25,.03,u)],1.06);S.cel.pantalla.t=X.ce[t<44.9?0:1]}
 // 6 · el cuaderno se va
 {const u=K(t,[[49.4,1],[50.4,0,ou],[51.0,0],[51.9,1,x=>x*x]]);ve(S.cua,t>49.4&&t<51.95);pos(S.cua,[-.5-10*u*(t>50.7?1:0),0,3.45+(t<50.7?7*u:0)],[0,.14+u*(t>50.7?1.2:0),0])}
 // 7 · contar: los montones salen del cajón al mostrador
 S.mt.forEach((m,j)=>{const a=({100:59.6,50:60.15,10:61.0})[m.g]+m.i*.05,u=clamp((t-a)/.65),w=io(u);ve(m.n,t>a&&t<65.0+0);const v=io(clamp((t-64.4)/.5));pos(m.n,[mz(m.x*.45,m.x,w),mz(.6,m.y,w)+sin(u*PI)*.9,mz(ab-.4,5.55+m.z,w)],[0,mz(PI/2,.06*sin(m.i*5),w),0])});
 S.mm.forEach(m=>{const a=[61.0,61.6,62.3,62.5][m.a]+m.i*.1,u=clamp((t-a)/.55),w=io(u);ve(m.n,t>a&&t<65.0);pos(m.n,[mz(m.x*.6,m.x,w),mz(.5,m.y,w)+sin(u*PI)*.8,mz(ab+1.2,6.35,w)],[0,m.i,0])});
 // pantalla
 pan=paso(t,[[0,"v0"],[4.2,"a1"],[8.55,"a2"],[9.3,"a3"],[10.15,"a4"],[11.6,"v0"],[13.1,"v1"],[15.4,"v2"],[17.7,"v3"],[25.5,"v4"],[26.2,"v5"],[30.0,"c1"],[32.55,"c3"],[39.8,"y0"],[40.7,"y1"],[41.6,"y2"],[46.65,"y3"],[49.2,"f0"],[49.9,"f1"],[52.1,"f2"],[52.7,"f3"],[55.0,"f4"],[57.6,"z0"],[58.9,"z1"],[60.6,"z2"],[61.5,"z3"],[62.2,"z4"],[62.9,"z5"],[65.2,"z6"],[67.4,"v5"]]);
 tq=toque(t,8.35,512,222)||toque(t,9.95,625,488)||toque(t,32.25,742,424)||toque(t,46.35,757,634)||toque(t,58.45,173,415)||toque(t,64.85,640,694);pantalla(pan,tq);
}
// letras de arriba
function letras(g,t){let i=0;while(i<PASOS.length-1&&t>=PASOS[i+1][0])i++;const [a,n,ti,fr]=PASOS[i],b=i<PASOS.length-1?PASOS[i+1][0]:DUR+9,k=W/864;const e=ou(clamp((t-a-.12)/.4)),s=1-clamp((t-(b-.22))/.2),al=(i?e:1)*s;if(al<=0)return;g.save();g.scale(k,k);g.globalAlpha=al;g.translate(0,(1-(i?e:1))*14);g.textBaseline="alphabetic";let x=56,y=118;g.fillStyle="#0B1B33";
 if(n){g.fillStyle="#1557C0";g.beginPath();g.arc(x+33,y-21,33,0,7);g.fill();g.fillStyle="#fff";g.font="600 40px Geist";g.textAlign="center";g.fillText(n,x+33,y-7);g.textAlign="left";g.fillStyle="#0B1B33";g.font="600 62px Geist";g.letterSpacing="-2px";g.fillText(ti,x+86,y);y+=60}
 else{g.font="600 84px Geist";g.letterSpacing="-3.2px";ti.split("\n").forEach((l,j)=>{g.fillText(l,x,y+14+j*88)});y+=14+88*(ti.split("\n").length-1)+62}
 g.letterSpacing="-.4px";g.font="400 34px Geist";g.fillStyle="#45536A";const P=fr.split(" ");let l="",yy=y;for(const p of P){if(g.measureText(l+p).width>752){g.fillText(l,x,yy);l="";yy+=45}l+=p+" "}g.fillText(l,x,yy);
 g.restore();
 // avance
 const m=PASOS.filter(p=>p[1]).length;g.save();g.scale(k,k);const w0=(864-112-(m-1)*10)/m;for(let j=0;j<m;j++){const p=PASOS[j+1],q=PASOS[j+2],u=clamp((t-p[0])/(q[0]-p[0]));g.fillStyle="#C6D1E1";C.red(g,56+j*(w0+10),36,w0,7,3.5);g.fill();if(u>0){g.fillStyle="#1557C0";C.red(g,56+j*(w0+10),36,Math.max(7,w0*u),7,3.5);g.fill()}}g.restore()}
let ult="";
function cuadro(t,n,q){mundo(t);const f=E.nodos.filter(o=>o.ver).map(o=>[o.p,o.r,o.s,o.op].flat().map(v=>v===undefined?"":(+v).toFixed(4)).join()).join("|")+JSON.stringify([E.cam.p,E.cam.t].flat().map(v=>v.toFixed(4)))+X.pk+S.bal.mk+(S.cel.pantalla.t===X.ce[0])+E.cam.dy;let dib=0;if(f!==ult){E.suma(0,n,n);E.sale();ult=f;dib=1}const g=o2.getContext("2d");g.drawImage(cv,0,0);letras(g,t);return [dib,o2.toDataURL("image/jpeg",q||.93)]}
