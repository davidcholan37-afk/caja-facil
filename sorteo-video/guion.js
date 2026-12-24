// Video: cómo se entrega el ticket del sorteo, en la caja y en persona. Todo depende solo de t: cada cuadro sale siempre igual.
"use strict";
const sin=Math.sin,cos=Math.cos,PI=Math.PI,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const {r_,s_,m_,nor,cru}=VEC;
const io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2, ou=x=>1-Math.pow(1-x,3), li=x=>x, sq=x=>x*x, su=x=>x*x*(3-2*x);
const mz=(a,b,u)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*u):a+(b-a)*u;
const K=(t,L)=>{if(t<=L[0][0])return L[0][1];for(let i=1;i<L.length;i++)if(t<=L[i][0]){const a=L[i-1],b=L[i];return mz(a[1],b[1],(b[2]||su)(clamp((t-a[0])/(b[0]-a[0]||1))))}return L[L.length-1][1]};
const paso=(t,L)=>{let v=L[0][1];for(const [a,b] of L)if(t>=a)v=b;return v};
const TI={cob:3.8,dic:11.2,ent:16.6,sig:22.4,tal:29.8,fin:40.4};const DUR=47;
// sonidos: [segundo, cuál]
const SON=[[0.15,"ok"],[5.0,"bip"],[5.45,"bolsa"],[5.85,"bip"],[6.3,"bolsa"],[6.7,"bip"],[7.15,"bolsa"],[7.5,"bip"],[7.98,"tecla"],[8.2,"bolsa"],[8.5,"billete"],[8.98,"tecla"],[8.97,"cajon"],[9.45,"billete"],[10.05,"billete"],[10.7,"cierra"],[11.35,"aviso"],[13.15,"papel"],[13.5,"papel"],[14.75,"ok"],[17.9,"papel"],[18.95,"papel"],[21.6,"bolsa"],[25.3,"bip"],[25.75,"bolsa"],[26.1,"bip"],[26.55,"bolsa"],[26.9,"bip"],[27.35,"bolsa"],[27.6,"bip"],[28.05,"bolsa"],[28.75,"aviso"],[30.35,"papel"],[31.0,"lapiz"],[31.35,"lapiz"],[31.7,"lapiz"],[32.1,"lapiz"],[32.42,"lapiz"],[33.0,"lapiz"],[33.36,"lapiz"],[33.72,"lapiz"],[34.5,"corta"],[34.85,"corta"],[35.2,"corta"],[35.95,"papel"],[37.3,"cae"],[37.85,"papel"],[38.6,"ok"],[41.9,"bip"],[42.35,"bolsa"],[42.0,"papel"],[43.0,"bip"],[43.45,"bolsa"],[43.55,"papel"],[44.2,"bip"],[44.8,"ok"]];
let E,C,X,L,S={},I={},cv,o2,W=1080,H=1920,H3=936;
const carga=async n=>{const i=new Image();i.src="/s/"+n;await i.decode();return i};
async function prepara(esc){
 await Promise.all(["700 20px Geist","600 20px Geist","800 20px Geist","700 20px 'Caja Mono'","400 20px 'Caveat Brush'","900 20px Archivo","800 20px Archivo","700 20px Archivo","600 20px Archivo","italic 900 20px Archivo"].map(f=>document.fonts.load(f)));
 cv=document.getElementById("c");o2=document.getElementById("o");o2.width=W;o2.height=H;E=T3.crea(cv,{guarda:true,sombra:1024,luzR:12});C=C3(E);X=GENTE(E,C);E.mide(Math.round(W*(esc||1)),Math.round(H3*(esc||1)));E.piso.p=[0,-9,0];E.pisoR=70;
 for(const n of ["v0","a1","a2","a3","a4","b1","c1","d1","d2","d3","d4","e1","e2","g1","g2","g3"])I[n]=await carga(n+".jpg");for(const n of [51,52,53,54,55,56])I["t"+n]=await carga("t"+n+".png");
 L=LOCAL(E,C,X);S.pt=E.tex();S.pc=C.lienzo(1536,1152,()=>{});L.mon.pantalla.t=S.pt;
 // tickets: el 0051 (con lo que escribe la clienta) y los que siguen
 S.k51=C.lienzo(1430,500,g=>g.drawImage(I.t51,0,0,1430,500));S.t51=E.tex(S.k51);S.tt={};[52,53,54,55,56].forEach(n=>S.tt[n]=E.tex(I["t"+n]));
 S.T=L.ticket(S.t51);S.T2=L.ticket(S.tt[52]);S.arr=L.ticket(S.tt[52]);S.CL=L.ticket(S.t51);S.CL.ta.ver=false;
 const ll=[53,54,55,56].map((n,i)=>E.tex(C.lienzo(715,250,g=>{g.drawImage(I["t"+n],0,0,715,250);g.fillStyle="#15217A";g.font="26px 'Caveat Brush'";g.fillText(["José Rojas","Carmen Díaz","Luis Quispe","Ana Torres"][i],534,93);g.fillText(["912 345 678","923 456 781","934 567 812","945 678 123"][i],572,160)})));L.talones(ll);
 // gente
 const uni={ropa:"#C8102E",cuello:"#FFD400",puno:"#FFD400",espalda:C.dib(700,300,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle="#FFE500";g.font="italic 900 98px Archivo";g.textAlign="center";g.letterSpacing="-3px";g.fillText("Don Lucho",w/2,185)})};
 S.cj=X.persona({tipo:"m",piel:"#B4764C",piel2:"#A3653F",...uni,pelo:"#1E1512",estilo:"mono",fase:.3});
 S.ay=X.persona({tipo:"h",piel:"#A56C47",piel2:"#935B38",...uni,pelo:"#17110F",estilo:"corto",fase:2.2});
 S.c1=X.persona({tipo:"m",piel:"#C08457",piel2:"#AE7248",ropa:"#E9B63B",pelo:"#2A1A14",estilo:"largo",fase:1.1});
 S.c2=X.persona({tipo:"h",piel:"#96603D",piel2:"#855231",ropa:"#2E7F78",cuello:"#24655F",pelo:"#17110F",estilo:"corto",bigote:1,fase:2});
 S.c3=X.persona({tipo:"m",piel:"#BF8A66",piel2:"#AF7853",ropa:"#8A5AA8",cuello:"#EDE7F3",pelo:"#C9CCD2",ceja:"#9A9CA3",estilo:"abuela",lentes:1,mangaL:.8,fase:3});
 S.c4=X.persona({tipo:"h",piel:"#A56C47",piel2:"#935B38",ropa:"#3E78C4",pelo:"#17110F",estilo:"gorra",gorra:"#E8542F",fase:4});
 S.c5=X.persona({tipo:"m",piel:"#B4764C",piel2:"#A3653F",ropa:"#E07A8B",pelo:"#120D0C",estilo:"mono",liga:"#FFFFFF",fase:5.2});
 // productos
 S.p1=[C.arroz([0,0,0]),C.aceite([0,0,0]),L.huevos(),L.fideos()];S.p2=[C.leche([0,0,0]),L.papel(),L.deterg(),L.atun()];S.p3=[C.arroz([0,0,0]),C.leche([0,0,0]),L.fideos()];
 S.b1=L.bolsa();S.b2=L.bolsa("#BF8F57");S.b50=C.billete(null,50,[0,0,0],0,.05);S.b10=C.billete(null,10,[0,0,0],0,.05);
 L.tijera.s=[.85,.85,.85];L.hornea();[...S.p1,...S.p2,...S.p3,S.b1,S.b2].forEach(n=>{n.din=1;E.hornea(n)});
 for(const k of GT){const P=S[k];P.pon0=P.pon;P.pon=q=>{if(S.rec)S.rec[k]=q;else P.pon0(q)}}
}

/* ---------- ayudas ---------- */
const HOM=[0,0,0],n3=v=>nor(v);
// pose de un ticket por claves [[t, centro, derecha del texto, alto del texto, curva]]
const tkPose=(t,Z)=>{const v=K(t,Z.map(z=>[z[0],[...z[1],...z[2],...z[3]],z[4]||su]));return [v.slice(0,3),n3(v.slice(3,6)),n3(v.slice(6,9))]};
const AG=1.36; // de la muñeca a donde aprietan los dedos
// mano que tiene el ticket: por el borde de abajo (quien lo da) o por el de arriba (quien lo recibe)
const manoDa=(T,dx,ov)=>({p:s_(s_(s_(T.c,m_(T.up,-(TK.h/2+AG-(ov||.26)))),m_(T.no,-.2)),m_(T.rg,dx||0)),f:T.up,b:m_(T.no,-1),pose:"pinza"});
const manoRe=(T,dx,ov)=>({p:s_(s_(s_(T.c,m_(T.up,TK.h/2+AG-(ov||.26))),m_(T.no,-.2)),m_(T.rg,dx||0)),f:m_(T.up,-1),b:m_(T.no,-1),pose:"pinza"});
const mezM=(a,b,u,pose)=>({p:mz(a.p,b.p,u),f:mz(a.f,b.f,u),b:mz(a.b,b.b,u),pose:pose||(u<.5?a.pose:b.pose),mez:mz(a.mez===undefined?1:a.mez,b.mez===undefined?1:b.mez,u)});
const mirar=(x,z,g,o,k)=>{const dx=o[0]-x,dz=o[2]-z,q=((Math.atan2(dx,dz)-g+3*PI)%(2*PI))-PI,pi=Math.atan2(o[1]-6.7,Math.hypot(dx,dz));return [clamp(q,-1.05,1.05)*(k===undefined?1:k),clamp(pi,-.55,.45)*(k===undefined?1:k)]};
const ve=(n,b)=>{n.ver=b};
const PZ1=[4.4,-4.7]; // donde se paga
const FILA=[[4.4,-4.7,-.32],[8.1,-7.2,-.62],[10.6,-10.4,-.62],[12.8,-13.8,-.62],[15,-17.2,-.62],[17.4,-20.6,-.62]];
// lugar en la fila que va avanzando: v = puesto (0 paga, 1 sigue…), con pasitos
const enFila=(t,L)=>{const v=K(t,L),i=Math.min(FILA.length-2,Math.floor(v)),u=v-i,a=FILA[i],b=FILA[i+1],d=.02,vv=(K(t+d,L)-K(t-d,L))/(2*d);return {x:mz(a[0],b[0],u),z:mz(a[1],b[1],u),giro:mz(a[2],b[2],u)+(Math.abs(vv)>.05?-.25:0),anda:clamp(Math.abs(vv)*1.3),paso:v*9}};
const BIP1=[5.0,5.85,6.7,7.5],BIP2=[25.3,26.1,26.9,27.6],BIP3=[41.9,43.0,44.2];
const LEC=[1.15,.95,.62]; // donde se pasa por el lector
// un producto: espera, la mano lo lleva al lector, suena y cae en la bolsa. Devuelve dónde tiene que estar la mano (o nada)
function pasa(n,t,tb,A,alto,bo,h0){const t0=tb-.52,t1=tb+.12,t2=tb+.5;
 if(t<t0){n.p=A;n.r=[0,0,0];return null}
 if(t<tb){const u=su((t-t0)/(tb-t0)),p=mz(A,[LEC[0],LEC[1]-alto*.45,LEC[2]],u);p[1]+=sin(u*PI)*.5;n.p=p;n.r=[0,-.5*u,0]}
 else if(t<t1){n.p=[LEC[0],LEC[1]-alto*.45+.05*sin((t-tb)/.12*PI),LEC[2]];n.r=[0,-.5,0]}
 else{const u=clamp((t-t1)/(t2-t1+.28)),e=su(u),B=[bo[0],bo[1],bo[2]],p=mz([LEC[0],LEC[1]-alto*.45,LEC[2]],B,e);p[1]=mz(LEC[1]-alto*.45,3.1,Math.min(1,e*1.5))-(u>.72?Math.pow((u-.72)/.28,2)*3.2:0);n.p=p;n.r=[0,-.5*(1-e),-.25*e];if(u>=1)n.ver=false}
 if(t<t2-.08)return {p:[n.p[0]-.15,n.p[1]+alto*.62+.1,n.p[2]+1.05],f:[.1,-.45,-1],b:[0,1,-.5],pose:"agarra"};return null}
const pon3=(n,p,r,s)=>{n.p=p;if(r)n.r=r;if(s)n.s=[s,s,s]};
const TB=()=>L.TB;
// letra: cuánto se ha escrito (0..1 de cada renglón)
const REN=[["Rosa Huamán",1068,186,50],["Quispe",1064,254,50],["987 654 321",1144,321,46]],TES=[[31.0,32.05],[32.1,32.75],[33.0,34.1]];
function escrito(t){return TES.map(([a,b])=>clamp((t-a)/(b-a)))}
function pintaTalon(q){const k=q.map(v=>v.toFixed(2)).join();if(k===S.kt)return;S.kt=k;const g=S.k51.getContext("2d");g.drawImage(I.t51,0,0,1430,500);letra(g,q);S.t51.pon(S.k51)}
function letra(g,q){g.fillStyle="#15217A";REN.forEach(([s,x,y,z],i)=>{if(q[i]<=0)return;g.save();g.font=z+"px 'Caveat Brush'";const w=g.measureText(s).width;g.beginPath();g.rect(x-10,y-60,w*q[i]+10,90);g.clip();g.fillText(s,x,y);g.restore()})}
const punta=q=>{let i=q.findIndex(v=>v<1);if(i<0)i=2;const g=S.k51.getContext("2d");g.font=REN[i][3]+"px 'Caveat Brush'";const w=g.measureText(REN[i][0]).width;return [REN[i][1]+w*q[i],REN[i][2]-12]};
/* ---------- la tienda en el segundo t ---------- */
function mundo0(t){
 const V=K(t+1e-4,[[0,[5.0,.7,-4.4,.58,.29,50]],[3.4,[4.7,.8,-4.0,.55,.28,46],li],[4.7,[2.4,1.9,-.4,.52,.33,24.5]],[8.0,[2.4,1.9,-.4,.49,.33,24],li],[9.2,[1.7,2.1,-.2,.5,.33,22.5]],[11.3,[1.7,2.1,-.2,.47,.33,22],li],
  [12.6,[2.95,1.15,1.35,.34,.55,11.4]],[13.4,[2.95,1.3,1.4,.33,.54,11],li],[14.6,[2.85,1.95,1.9,.30,.46,9.2]],[16.5,[2.85,1.97,1.9,.27,.45,8.7],li],
  [17.9,[3.45,2.95,-.95,.42,.30,16.6]],[19.4,[3.5,3.05,-1.05,.39,.29,16],li],[21.2,[3.7,3.5,-1.7,.36,.24,17.2]],[22.2,[3.7,3.5,-1.7,.35,.24,17],li],[23.8,[1.9,1.5,-3.6,.5,.34,29]],[27.6,[1.5,1.5,-3.6,.45,.34,27.5],li],[29.8,[1.4,1.4,-3.8,.43,.34,27],li],[29.8,[-4.2,2.7,-13.0,.19,.31,23]],
  [31.0,[-4.3,2.5,-12.9,.17,.33,21]],[33.0,[-4.75,1.3,-12.3,.13,.45,14.2]],[35.6,[-4.75,1.15,-12.2,.10,.47,13.2],li],[36.8,[-3.6,2.5,-12.7,.12,.31,17]],[37.7,[-3.55,2.5,-12.7,.11,.31,16.8],li],[38.7,[-4.1,4.1,-13.8,.09,.14,15.5]],[40.4,[-4.1,4.1,-13.8,.05,.14,14.8],li],[40.4,[4.5,1.8,-.4,.90,.31,33]],
  [41.7,[4.6,1.9,-.5,.86,.30,30]],[47,[5.0,2.0,-.9,.80,.29,33],li]]);
 const c=E.cam;c.f=28;E.orbita([V[0],V[1],V[2]],V[3],V[4],V[5]);E.luzC=[V[0],clamp(V[1],0,2),V[2]];E.luzR=clamp(V[5]*.5,8,17);
 const fin=t>=TI.fin,mesa=t>30.2&&t<TI.fin;
 /* pantalla de la caja */
 const pa=pantallaDe(t);if(pa!==S.pk&&!S.prueba){S.pk=pa;const g=S.pc.getContext("2d");g.drawImage(I[pa],0,0,1536,1152);S.pt.pon(S.pc)}
 S.lec=Math.max(0,...[...BIP1,...BIP2,...BIP3].map(b=>1-Math.abs(t-b)/.2));L.lec.luz.op=S.lec*.95;
 L.caj.abre(K(t,[[8.95,0],[9.35,.85,ou],[10.65,.85],[10.95,0]]));
 /* tickets: el 0051 y el montón */
 const pr=[1,0,0],B0=[3.1,L.pilaY+.012,1.55],rg0=[cos(.1),0,-sin(.1)],up0=[-sin(.1),0,-cos(.1)];
 S.arr.pon([B0[0],L.pilaY-.004,B0[2]],rg0,up0);const nx=fin?53:t>13.05?52:51;S.arr.tex(S.tt[Math.max(52,nx)]);
 const cam3=n3(r_(c.p,[2.95,2.3,2.05])); // hacia la cámara, para enseñar el número
 const upC=n3(cru(cam3,n3(cru([0,1,0],cam3)))),rgC=n3(cru([0,1,0],cam3));
 const T=S.T,c1=S.c1,DA=[3.55,2.55,-.35],nDA=[0,.72,.69],uDA=[0,.69,-.72];
 S.eT=null;
 let PT=tkPose(t,[[13.15,B0,rg0,up0],[13.55,[3.05,1.05,1.75],rg0,[0,.3,-.95]],[14.45,[2.95,2.3,2.05],rgC,upC],[16.55,[2.95,2.3,2.05],rgC,upC],[17.85,DA,pr,uDA],[19.0,DA,pr,uDA],[20.1,[3.75,2.75,-1.25],pr,[0,.42,-.9]],[22.2,[3.75,2.75,-1.25],pr,[0,.42,-.9]]]);
 /* clientes: caminata de la clienta a la mesa */
 const CA=[[22.3,[4.4,-4.7]],[23.4,[2.9,-8.6]],[24.7,[1.6,-13.2]],[26.4,[-4.6,-15.6]]],cp=t<22.3?[4.4,-4.7]:t>26.4?[-4.6,-15.6]:caTR(t,CA),cv0=t<22.3||t>26.4?[0,0]:r2(caTR(Math.min(26.4,t+.05),CA),caTR(Math.max(22.3,t-.05),CA)),vel=Math.hypot(cv0[0],cv0[1])*10;
 const gi=vel>.4?Math.atan2(cv0[0],cv0[1]):0,mzg=clamp(vel/2),g1=t<22.3?-.32:t>26.4?0:ang(t<24?-.32:0,gi,mzg*.86);
 S.pd=(S.pd||0);const pas=distTR(t,CA)*1.15;
 const q1={x:cp[0],z:cp[1],giro:g1,t,anda:clamp(vel/3.2),paso:pas};
 const cMira=(o,k)=>mirar(q1.x,q1.z,q1.giro,o,k);
 // en la mano de la clienta mientras camina
 const cu=(dx,dy,dz)=>[q1.x+cos(g1)*dx+sin(g1)*dz,dy,q1.z-sin(g1)*dx+cos(g1)*dz];
 const enM={c:cu(-1.15,2.6,2.5),rg:[cos(g1),0,-sin(g1)],up:n3([sin(g1)*-.55,.84,-cos(g1)*.55])};
 const TT=[-5.35,L.TB[1]+.022,-11.75],lay=[TT,[-1,0,0],[0,0,1]];
 if(t>22.0&&t<30.6){const u=su(clamp((t-22)/.8)),w=su(clamp((t-29.6)/.8));PT=[mz(PT[0],enM.c,u),n3(mz(PT[1],enM.rg,u)),n3(mz(PT[2],enM.up,u))];if(w>0)PT=[mz(PT[0],lay[0],w),n3(mz(PT[1],lay[1],w)),n3(mz(PT[2],lay[2],w))]}
 if(t>=30.4)PT=lay;
 // la parte de la clienta se levanta al final
 const lev=su(clamp((t-37.9)/.8)),GU=[[-2.55,4.75,-13.35]];
 T.pon(PT[0],PT[1],PT[2]);ve(T,t<TI.fin);{const e=K(t,[[13.2,0],[14.3,.42],[16.7,.42],[17.8,0]]);T.f.forEach(n=>n.emi=e)}
 if(!S.prueba)pintaTalon(escrito(t));
 /* cajera */
 const cx=K(t,[[3.8,-1.2],[4.6,.7],[7.9,.7],[8.7,-.6],[10.9,-.6],[12.4,-.3],[16.6,-.3],[17.8,.55],[19.4,.5],[20.4,-.6],[24.4,-.6],[25.0,.7],[28.0,.7],[29,-.4]]),cz=5.0;
 let q0={x:fin?-.1:cx,z:cz,giro:PI-.18,t,incl:.05};const cm=o=>mirar(q0.x,q0.z,q0.giro,o);let mr=null,miro=[4.4,6,-4.7];
 const rep={p:[q0.x+2.0,1.1,3.3],f:[.05,-.35,-1],b:[0,1,-.35],pose:"suelta"}; // manos apoyadas cerca del mostrador
 const izq={p:[q0.x-1.7,.9,3.1],f:[.2,-.3,-1],b:[0,1,-.3],pose:"suelta"};
 const bol=[6.35,.35,-1.45];
 const A1=i=>[4.6+i*1.45,0,1.35-(i%2)*.75],alt1=[1.7,2.3,.75,1.55],alt2=[1.05,1.75,1.65,.95],alt3=[1.7,1.05,1.55];
 const corre=(BI,i)=>{let k=0;for(let j=0;j<i;j++)k+=su(clamp((t-BI[j]+.35)/.5));return k};
 const lleva=(P,BI,al,t0)=>{let m=null,seg=null;P.forEach((n,i)=>{const a=A1(i),k=corre(BI,i),A=[Math.max(4.2,a[0]-1.35*k),0,a[2]],en=t0===undefined?0:9*(1-ou(clamp((t-t0-i*.08)/.8)));n.ver=true;const h=pasa(n,t,BI[i],[A[0]+en,A[1],A[2]],al[i],bol);if(h){m=h;seg=i}else if(!seg&&seg!==0&&t<BI[i]-.52&&!m){m=null}});return m};
 if(t<8.4){const h=lleva(S.p1,BIP1,alt1);const i=t<8?BIP1.findIndex(b=>t<b+.42):-1;if(h)mr=h;else if(t>4.3&&i>=0&&i<4){const nx=S.p1[i].p;mr={p:[nx[0]-.15,alt1[i]*.62+.35,nx[2]+1.05],f:[.1,-.45,-1],b:[0,1,-.5],pose:"agarra"}}if(t>4.2&&t<8)miro=mr?s_(mr.p,[0,-1,-1]):miro}
 S.p1.forEach(n=>{if(t>=8.4)n.ver=false});
 const v2=t>23.6&&t<TI.fin;if(v2){const h=lleva(S.p2,BIP2,alt2,23.7);const i=BIP2.findIndex(b=>t<b+.42);if(h)mr=h;else if(t>24.7&&i>=0){const nx=S.p2[i].p;mr={p:[nx[0]-.15,alt2[i]*.62+.35,nx[2]+1.05],f:[.1,-.45,-1],b:[0,1,-.5],pose:"agarra"}}if(mr)miro=s_(mr.p,[0,-1,-1])}else S.p2.forEach(n=>ve(n,false));
 if(fin){const h=lleva(S.p3,BIP3,alt3);const i=BIP3.findIndex(b=>t<b+.42);if(h)mr=h;else if(i>=0){const nx=S.p3[i].p;mr={p:[nx[0]-.15,alt3[i]*.62+.35,nx[2]+1.05],f:[.1,-.45,-1],b:[0,1,-.5],pose:"agarra"}}if(mr)miro=s_(mr.p,[0,-1,-1])}else S.p3.forEach(n=>ve(n,false));
 /* billete de 50: de la clienta a la caja; y el vuelto de regreso */
 const DB_=[3.3,2.2,-.5],cajP=[-2.6,.95,3.1];
 const COL=[2.15,-.9,-3.95],GB=.95; // colgando de la mano, detrás del mostrador
 {const b=S.b50,u=K(t,[[7.92,0],[8.52,1]]),w=K(t,[[8.95,0],[9.6,1]]),p=mz(mz(COL,DB_,u),cajP,w);ve(b,t>7.9&&t<9.75);S.ba=GB*(1-u);pon3(b,p,[(.55+S.ba)*(1-w),.15,0],1.15);S.bp=p}
 {const b=S.b10,u=K(t,[[9.95,0],[10.55,1]]),w=K(t,[[10.75,0],[11.45,1]]),p=mz(mz(cajP,DB_,u),COL,w);ve(b,t>9.9&&t<11.55);S.va=GB*w;pon3(b,p,[.55*u+S.va,.15,0],1.15);S.vp=p}
 const bm=p=>({p:[p[0]-.2,p[1]+.05,p[2]+1.55],f:[.05,.05,-1],b:[0,1,.1],pose:"pinza"}),gx=(v,a)=>[v[0],v[1]*cos(a)-v[2]*sin(a),v[1]*sin(a)+v[2]*cos(a)],br=(p,a)=>({p:s_(p,gx([.1,-.28,-1.6],a||0)),f:gx([0,.05,1],a||0),b:gx([0,-1,.1],a||0),pose:"pinza"});
 if(t>8.0&&t<11.4){const a=bm(DB_);if(t<8.75)mr=mezM(rep,a,su(clamp((t-8.1)/.6)),"pinza");else if(t<9.65)mr=bm(S.bp);else if(t<9.95)mr=bm(cajP);else if(t<10.75)mr=bm(S.vp);else mr=mezM(bm(DB_),rep,su(clamp((t-10.8)/.55)));miro=t<9.2||t>10.3?[4,3,-3]:[-2.6,1,2.6]}
 /* saca el ticket del montón y lo entrega */
 if(t>=11.9&&t<20.2){const g=manoDa(T,.12);if(t<13.1){const lej=Object.assign({},g,{p:s_(g.p,[.0,.75*(1-su(clamp((t-12.4)/.6))),.35*(1-su(clamp((t-12.4)/.6)))])});mr=mezM(rep,lej,su(clamp((t-11.9)/.75)),"pinza")}else if(t<19.0)mr=g;else{const T0=tkPose(19,[[19,DA,pr,uDA]]),h={c:T0[0],rg:T0[1],up:T0[2],no:nDA},g0=manoDa(h,.12);mr=mezM(g0,rep,su(clamp((t-19.05)/.8)))}miro=t<16.6?PT[0]:t<18.2?[3.8,3.5,-2]:[4.4,6.4,-4.7]}
 if(t>=20.2&&t<24.2)miro=t<22.6?[4.4,6.4,-4.7]:[7,5,-6];if(t>=28.1&&t<TI.fin)miro=[4.4,6,-4.7];
 q0.der=mr||rep;q0.izq=izq;q0.mira=cm(miro);const al=mr?clamp((mr.p[0]-q0.x-1.5)*.05,-.1,.22):0;q0.cint=-al;q0.incl=.05+(mr?clamp((3.6-mr.p[2])*.05,0,.2):0);if(t>17&&t<19.4)q0.incl=mz(q0.incl,.2,.6);S.cj.pon(q0);S.cj.ver(t<TI.tal-1e-5||fin);[L.mon,L.caj,L.lec,L.pila,S.arr].forEach(n=>ve(n,t<TI.tal-1e-5||fin));
 /* clienta 1 */
 let d=null,iz=null;const TR=manoRe(T,-.25);
 if(t<7.55){q1.mira=cMira(t<4.4?[-1,6.5,5]:[2,1,1],.9)}
 else if(t<8.95){d=br(S.bp,S.ba);d.mez=su(clamp((t-7.55)/.35));q1.mira=t<8?cMira([2,1,1],.9):cMira([0,5.5,4])}
 else if(t<10.5){const a=br(DB_);a.mez=1-su(clamp((t-8.95)/.5))+su(clamp((t-10.0)/.5));a.mez=clamp(a.mez);d=a;q1.mira=cMira([0,5.5,4])}
 else if(t<11.95){d=br(S.vp,S.va);d.mez=1-su(clamp((t-11.5)/.4));q1.mira=cMira([1,4,3])}
 else if(t<17.1)q1.mira=cMira([2.5,2.5,2],.9);
 else{const e=su(clamp((t-17.1)/1.3));d=Object.assign({},TR);if(t<18.5){const lj=Object.assign({},TR,{p:s_(TR.p,[.2,-.3*(1-e),-1.1*(1-e)])});d=lj;d.mez=e}q1.mira=t<19.2?cMira([3.4,2.6,-.2]):t<20.4?cMira(PT[0],1):t<22.2?cMira([.2,6.4,5]):t<26.4?[0,K(t,[[22.2,0],[23,-.12]])]:null}
 if(t>=19.9&&t<22)q1.incl=.05*sin(clamp((t-20.7)/.9)*PI);
 // bolsa: se la lleva en la mano izquierda
 const bo1=[6.35,0,-1.45],asa=[q1.x+cos(g1)*2.5+sin(g1)*.5,-.1,q1.z-sin(g1)*2.5+cos(g1)*.5];
 {const u=su(clamp((t-21.5)/.5)),w=su(clamp((t-22.0)/.7));ve(S.b1,t<TI.tal-1e-5);const p=mz(bo1,[asa[0],-2.3,asa[2]],w);p[1]+=sin(w*PI)*1.6;pon3(S.b1,p,[0,mz(0,g1,w),0]);if(t>21.2&&t<TI.tal-1e-5){const h=[p[0]-.1,p[1]+2.75,p[2]];iz={p:s_(h,[0,.35,-.1]),f:[0,-1,.15],b:[1,.05,0],pose:"agarra",mez:u}}}
 if(mesa||t>29.4){ // en la mesa
  const e=escrito(t),pt=punta(e);const aM=(px,py)=>{const x=(px/1430-.5)*TK.w,y=(.5-py/500)*TK.h;return s_(s_(TT,m_([-1,0,0],x)),m_([0,0,1],y))};
  const es=t>=30.75&&t<34.25,jit=es?[.012*sin(t*41),.03*Math.abs(sin(t*23)),.02*sin(t*31)]:[0,0,0];const P=s_(aM(pt[0],pt[1]),jit),inc=[-.38,.86,-.34];
  const dP={p:s_(P,[-.62,1.0,-1.15]),f:[.35,-.42,.95],b:[-.25,1,.25],pose:"escribe"};
  const lx=n3(inc);L.pluma.ver=true;
  const tijP=[-.0,0,0],cort=aM(920,250),ab=t>34.35&&t<35.55,zc=K(t,[[34.45,-1.7],[34.75,-1.3],[35.45,-.62,li],[35.7,-1.5]]);
  const tj=[cort[0],L.TB[1]+.09,cort[2]+zc],dT={p:[tj[0]-.05,tj[1]+.42,tj[2]-1.72],f:[.05,-.25,1],b:[-.2,1,.1],pose:"agarra"};
  if(t<30.2){d=manoRe(T,-.25);d.pose="pinza"}else if(t<30.75)d=mezM(manoRe(T,-.25),dP,su((t-30.2)/.55));else if(es)d=dP;else if(t<34.6)d=mezM(dP,dT,su((t-34.25)/.35));else if(t<35.7)d=dT;
  // pluma
  if(t>30.6&&t<34.4){const n=L.pluma;n.p=P;const y=Math.atan2(lx[0],lx[2]),pi=Math.acos(lx[1]);n.r=[pi,y,0]}else pon3(L.pluma,[-6.9,L.TB[1]+.09,-12.6],[PI/2-.04,.5,0]);
  if(ab){pon3(L.tijera,tj,[0,0,0]);L.tijera.abre(.12+.16*Math.abs(sin((t-34.45)*9)))}else{pon3(L.tijera,[-7.2,L.TB[1]+.07,-11.6],[0,2.2,0]);L.tijera.abre(.16)}
  // corte: el talón se separa, sube y cae al ánfora
  const cor=clamp((t-35.45)/.35),slot=[L.anf.p[0],L.TB[1]+L.anfH+.15,L.anf.p[2]];
  const ta=S.T.ta;const ku=su(clamp((t-35.95)/.95)),ca=clamp((t-37.15)/.5);
  const loc=w=>{const v=r_(w,PT[0]);return [v[0]*PT[1][0]+v[1]*PT[1][1]+v[2]*PT[1][2],v[0]*T.up[0]+v[1]*T.up[1]+v[2]*T.up[2],v[0]*T.no[0]+v[1]*T.no[1]+v[2]*T.no[2]]};
  const b0=[(TK.w-TK.t)/2+.1*su(cor),0,0];
  if(t<35.95){pon3(ta,b0,[0,0,0]);S.tw=null}else{const w0=s_(s_(TT,m_([-1,0,0],b0[0])),[0,0,0]),wa=[slot[0],slot[1]+.62,slot[2]],w=mz(w0,wa,ku);w[1]+=sin(ku*PI)*1.0-ca*ca*2.6;pon3(ta,loc(w),[mz(0,-PI/2,su(clamp((t-36.1)/.6))),0,0]);S.tw=w;ve(ta,ca<1)}
  if(t>=35.55&&t<37.75){const w=S.tw||s_(TT,m_([-1,0,0],b0[0])),kk=su(clamp((t-36.1)/.6)),ga={p:[w[0]-.05,w[1]+mz(.2,.38,kk),w[2]-mz(1.5,1.35,kk)],f:n3([.02,mz(-.12,-.55,kk),1]),b:[-.05,1,mz(.1,.6,kk)],pose:"pinza"};const hq={p:[slot[0]-.05,slot[1]+1.0,slot[2]-1.4],f:n3([.02,-.55,1]),b:[-.05,1,.6],pose:"pinza"};d=t<35.95?mezM(dT,ga,su(clamp((t-35.55)/.4)),"pinza"):t<37.15?ga:mezM(hq,Object.assign({},hq,{mez:0}),su(clamp((t-37.2)/.5)))}
  if(t>=37.75)d=null; // ya soltó el talón: el brazo descansa
  // mano izquierda: sujeta la parte del cliente y al final la enseña
  const cl=S.T.cl,dC=(TK.w-TK.c)/2;pon3(cl,[-dC,0,0],[0,0,0]);let gr=null;ve(cl,lev<=0);ve(S.CL,lev>0);
  {const A=PI/2*su(clamp(lev/.6))*1.04,B=PI*su(clamp((lev-.42)/.58))*.96,rg=[-cos(B),0,-sin(B)],hh=cru([0,1,0],rg),up=n3(s_(m_(hh,cos(A)),[0,sin(A),0])),w=mz(s_(TT,m_([-1,0,0],-dC)),GU[0],lev);w[1]+=sin(lev*PI)*.25;const Z={c:w,rg,up,no:n3(cru(rg,up))};S.CL.pon(s_(w,m_(rg,dC)),rg,up);gr=manoDa(Z,.25)}
  const suj={p:[TT[0]+1.42,TT[1]+.34,TT[2]-1.4],f:[-.34,-.22,1],b:[.1,1,.15],pose:"suelta"};
  iz=t<30.2?iz:t<30.7?mezM(iz||Object.assign({},suj,{mez:0}),suj,su((t-30.2)/.5)):t<37.45?suj:t<37.9?mezM(suj,gr,su((t-37.45)/.45),"pinza"):gr;
  q1.incl=K(t,[[29.6,0],[30.6,.17],[35.9,.17],[36.8,.08],[37.9,.05],[38.6,0]]);q1.z=-15.6+K(t,[[29.4,0],[30.4,.35]]);
  q1.mira=t<30.2?[0,-.2]:t<35.8?mirar(q1.x,q1.z,0,s_(TT,[.0,-1.2,-.6])):t<37.8?mirar(q1.x,q1.z,0,[slot[0],1.2,slot[2]]):t<38.7?[-.12,-.05]:[K(t,[[38.7,-.1],[39.2,.12]]),0];if(t>38.6)q1.cab=.07*sin((t-38.6)*3);
 }else{ve(S.CL,false);ve(S.T.cl,true);ve(S.T.ta,true);pon3(S.T.ta,[(TK.w-TK.t)/2,0,0],[0,0,0]);pon3(S.T.cl,[-(TK.w-TK.c)/2,0,0],[0,0,0]);pon3(L.pluma,[-6.9,L.TB[1]+.09,-12.6],[PI/2-.04,.5,0]);pon3(L.tijera,[-7.2,L.TB[1]+.07,-11.6],[0,2.2,0]);L.tijera.abre(.16)}
 q1.der=d;q1.izq=iz;if(fin){q1.x=-4.6;q1.z=-15.6;q1.der=q1.izq=null}c1.pon(q1);c1.ver(!fin);
 /* los que siguen */
 const q=(n,L0,o)=>{const e=enFila(t,L0);S[n].pon(Object.assign({x:e.x,z:e.z,giro:e.giro,t,anda:e.anda,paso:e.paso,mira:[.18*sin(t*.7+S[n].o.fase),.03*sin(t*.9+S[n].o.fase)]},o||{}))};
 if(!fin){const s=.0;q("c2",[[22.9,1],[24.3,0]],t>24.4?{mira:mirar(4.4,-4.7,-.32,mr?mr.p:[0,6,5],.9)}:0);q("c3",[[23.3,2],[24.9,1]]);q("c4",[[23.6,3],[25.3,2]]);q("c5",[[23.9,4],[25.7,3]]);S.ay.ver(false);S.ay.pon({x:60,z:5,giro:PI,t});ve(S.T2,false)}
 else{ // uno cobra y otro entrega
  S.ay.ver(true);const D2=[6.75,2.45,-.3],Tq=tkPose(t,[[41.6,B0,rg0,up0],[42.0,[3.6,1.3,1.6],rg0,[0,.4,-.9]],[42.9,D2,pr,uDA],[43.7,D2,pr,uDA],[44.6,[7.3,2.75,-1.25],pr,[0,.42,-.9]],[47,[7.3,2.75,-1.25],pr,[0,.42,-.9]]]);S.T2.pon(Tq[0],Tq[1],Tq[2]);S.T2.tex(S.tt[52]);ve(S.T2,true);S.arr.tex(S.tt[t>41.6?53:52]);
  const rA={p:[7.0,1.0,3.3],f:[0,-.35,-1],b:[0,1,-.35],pose:"suelta"},gA=manoDa(S.T2,.12);let m;if(t<41.6)m=mezM(rA,gA,su(clamp((t-40.7)/.8)),"pinza");else if(t<43.65)m=gA;else{const h={c:D2,rg:pr,up:uDA,no:nDA};m=mezM(manoDa(h,.12),rA,su(clamp((t-43.7)/.8)))}
  const xa=K(t,[[40.4,3.9],[41.6,3.9],[42.9,5.2],[44.6,5.0]]);const qa={x:xa,z:5.15,giro:PI-.12,t,der:m,izq:{p:[xa-1.9,.9,3.2],f:[.2,-.3,-1],b:[0,1,-.3],pose:"suelta"},incl:t>42&&t<44?.16:.06};qa.mira=mirar(xa,5.15,qa.giro,t<42.2?[3.4,1,1.6]:[7.9,6.2,-4.7]);S.ay.pon(qa);
  const r2q=manoRe(S.T2,-.25),e2=su(clamp((t-42.5)/1.0));const dd=Object.assign({},r2q,{p:s_(r2q.p,[.2,-.3*(1-e2),-1*(1-e2)]),mez:e2});S.c2.pon({x:7.9,z:-4.7,giro:-.3,t,der:dd,mira:mirar(7.9,-4.7,-.3,t<44.4?[6.7,2.4,-.2]:[5.2,6.4,5])});
  S.c3.pon({x:3.9,z:-4.7,giro:-.32,t,mira:mirar(3.9,-4.7,-.32,mr?mr.p:[0,6,5],.9)});q("c4",[[0,2]]);q("c5",[[0,3]])}
 pon3(S.b2,t<TI.fin?[6.35+9*(1-ou(clamp((t-23.5)/.9))),0,-1.45]:[6.35-.0,0,-1.45]);ve(S.b2,t>23.4&&!fin);if(fin){ve(S.b2,true);S.b2.p=[5.9,0,-1.5]}
}
/* Cada cuadro mira un poquito antes y un poquito después (0.17 s) y promedia: cabezas, cuerpos, manos y lo que llevan. No cruza los cortes de cámara. */
const CORTES=[TI.tal,TI.fin],PB=10,PD=1/60;
const promV=(R,f)=>{let s=null,w=0;for(const r of R){const v=f(r);if(!v)continue;w+=r.w;s=s?s.map((x,i)=>x+v[i]*r.w):v.map(x=>x*r.w)}return s&&s.map(x=>x/w)};
const poseMez=po=>{const k=Object.keys(po).filter(x=>po[x]>1e-6).sort((a,b)=>po[b]-po[a]);if(k.length<2)return k[0]||"suelta";const u=Math.round(4*po[k[1]]/(po[k[0]]+po[k[1]]))/4;if(!u)return k[0];return k[0]<k[1]?k[0]+":"+(1-u)+","+k[1]+":"+u:k[1]+":"+u+","+k[0]+":"+(1-u)};
function promMano(R,k,la){let M=0,T=0;const p=[0,0,0],f=[0,0,0],b=[0,0,0],po={};for(const r of R){const h=r[k]&&r[k][la];T+=r.w;const m=h?(h.mez===undefined?1:h.mez)*r.w:0;po.suelta=(po.suelta||0)+r.w-m;if(!h||!m)continue;M+=m;const F=nor(h.f);for(let i=0;i<3;i++){p[i]+=h.p[i]*m;f[i]+=F[i]*m;b[i]+=h.b[i]*m}const s=h.pose||"pinza";po[s]=(po[s]||0)+m}
 if(M<1e-6)return null;return {p:m_(p,1/M),f:nor(f),b:m_(b,1/M),mez:M/T>.9999?1:M/T,pose:poseMez(po)}}
function promQ(R,k,q){const o=Object.assign({},q),n=c=>promV(R,r=>r[k]&&[r[k][c]||0])[0];for(const c of ["x","z","sube","incl","cint","lado","cab","anda","paso"])o[c]=n(c);const g0=q.giro||0;o.giro=g0+promV(R,r=>r[k]&&[(((r[k].giro||0)-g0+3*PI)%(2*PI)+2*PI)%(2*PI)-PI])[0];o.mira=promV(R,r=>r[k]&&(r[k].mira||[0,0]));o.der=promMano(R,k,"der");o.izq=promMano(R,k,"izq");return o}
function mundo(t){let a=-1e9,b=1e9;for(const c of CORTES){if(t>=c-1e-5)a=Math.max(a,c);else b=Math.min(b,c-1e-3)}
 const NO=S.NO||(S.NO=[...S.p1,...S.p2,...S.p3,S.b1,S.b2,S.b50,S.b10,L.pluma,L.tijera,S.T.ta,S.T.cl]),TS=[S.T,S.T2,S.CL],R=[];
 S.prueba=true;for(let j=-PB;j<=PB;j++){S.rec={w:PB+1-Math.abs(j)};mundo0(clamp(t+j*PD+1e-5,a,b));S.rec.n=NO.map(n=>[...n.p,...n.r]);S.rec.k=TS.map(q=>q.c?[...q.c,...q.rg,...q.up]:null);R.push(S.rec)}
 S.prueba=false;S.rec={};mundo0(Math.max(t,a));const Q=S.rec;S.rec=null;
 NO.forEach((n,i)=>{const v=promV(R,r=>r.n[i]);n.p=v.slice(0,3);n.r=v.slice(3,6)});
 TS.forEach((q,i)=>{const v=promV(R,r=>r.k[i]);if(v)q.pon(v.slice(0,3),nor(v.slice(3,6)),nor(v.slice(6,9)))});
 for(const k of GT)if(Q[k])S[k].pon0(promQ(R,k,Q[k]))}
const GT=["cj","ay","c1","c2","c3","c4","c5"];
const r2=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const ang=(a,b,u)=>{let d=((b-a+3*PI)%(2*PI))-PI;return a+d*u};
// camino suave por puntos
function caTR(t,C){let i=0;while(i<C.length-2&&t>C[i+1][0])i++;const T0=C[0][0],T1=C[C.length-1][0],g=T0+(T1-T0)*(x=>x<.12?x*x/.24+0*x:x>.88?1-(1-x)*(1-x)/.24-.0:x-.06)(clamp((t-T0)/(T1-T0)))/.94+0;const tt=clamp((g-T0)/(T1-T0));const n=C.length-1,L=C.map(c=>[c[1][0],c[1][1]]);return VEC.curva(L,(()=>{let s=0,D=[0];for(let k=1;k<=n;k++){s+=Math.hypot(L[k][0]-L[k-1][0],L[k][1]-L[k-1][1]);D.push(s)}const d=tt*s;let k=0;while(k<n-1&&d>D[k+1])k++;return (k+(d-D[k])/(D[k+1]-D[k]))/n})())}
function distTR(t,C){const a=clamp((t-C[0][0])/(C[C.length-1][0]-C[0][0]));return a*16}
const pantallaDe=t=>paso(t,[[0,"v0"],[BIP1[0],"a1"],[BIP1[1],"a2"],[BIP1[2],"a3"],[BIP1[3],"a4"],[8.3,"b1"],[9.3,"c1"],[23.6,"v0"],[23.6,"c1"],[BIP2[0],"d1"],[BIP2[1],"d2"],[BIP2[2],"d3"],[BIP2[3],"d4"],[TI.fin-.4,"e2"],[BIP3[0],"g1"],[BIP3[1],"g2"],[BIP3[2],"g3"]]);

/* ---------- lo que va encima: títulos, pantalla de la caja y ticket en grande ---------- */
const PASOS=[[0,0,"Así se entrega","el ticket del sorteo"],[TI.cob,1,"Cobra como siempre",""],[TI.dic,2,"La caja te dice","qué ticket dar"],[TI.ent,3,"Entrega el de arriba:","es el mismo número"],[TI.sig,4,"Sigue con el otro cliente","El número se queda abajo"],[TI.tal,5,"El cliente llena su talón","aparte, en la mesita"],[TI.fin,0,"¿Mucha cola?","Uno cobra y otro entrega"]];
const AZ="#0B2A57",RO="#C8102E",AM="#FFD400",FA="Archivo,Arial,sans-serif";
const PX=40,PY=212,PW=1000,PH=750,Y3=H-H3; // pantalla de la caja y dónde empieza la tienda
function titulo(g,t){let i=0;while(i<PASOS.length-1&&t>=PASOS[i+1][0])i++;const [a,n,l1,l2]=PASOS[i],b=i<PASOS.length-1?PASOS[i+1][0]:DUR+9,e=ou(clamp((t-a-.08)/.38)),s=1-clamp((t-(b-.16))/.16),al=(i?e:1)*s;if(al<=0||(!n&&!i))return;g.save();g.globalAlpha=al;g.translate(0,(1-e)*18);g.textBaseline="alphabetic";let x=40;
 if(n){g.fillStyle=RO;C.red(g,40,52,116,116,18);g.fill();g.fillStyle="#fff";g.font="900 84px "+FA;g.textAlign="center";g.fillText(n,98,140);x=184}
 g.textAlign="left";g.fillStyle=AZ;g.letterSpacing="-1.6px";const f1=l2?64:72;g.font="800 "+f1+"px "+FA;if(l2){g.fillText(l1,x,106);const chico=n===4||n===5;g.font=(chico?"600 46px ":"800 64px ")+FA;g.fillStyle=chico?"#3A4F70":n?AZ:RO;g.fillText(l2,x,chico?166:174)}else g.fillText(l1,x,136);g.restore()}
const etiq=(g,s,x,y,al)=>{g.save();g.globalAlpha=al===undefined?1:al;g.font="800 34px "+FA;g.letterSpacing="-.4px";const w=g.measureText(s).width+44;g.fillStyle=AZ;C.red(g,x,y,w,56,10);g.fill();g.fillStyle="#fff";g.textAlign="left";g.textBaseline="alphabetic";g.fillText(s,x+22,y+40);g.restore();return w};
// recuadro que se mira de la pantalla (en puntos de 1024 x 768)
const mira2=t=>K(t,[[0,[0,0,1024]],[11.0,[0,0,1024]],[12.1,[4,146,648]],[16.7,[4,146,648]],[17.7,[0,0,1024]],[27.9,[0,0,1024]],[28.7,[0,279,652]],[38,[0,279,652]],[39,[0,0,1024]]]);
function pantallaT(g,t){const n=pantallaDe(t),v=mira2(t),im=I[n];g.save();g.shadowColor="rgba(11,30,64,.34)";g.shadowBlur=34;g.shadowOffsetY=12;g.fillStyle="#141A24";C.red(g,PX-12,PY-12,PW+24,PH+24,22);g.fill();g.restore();g.save();C.red(g,PX,PY,PW,PH,8);g.clip();g.imageSmoothingQuality="high";g.drawImage(im,v[0]*2,v[1]*2,v[2]*2,v[2]*1.5,PX,PY,PW,PH);
 const e=PW/v[2],p=(x,y)=>[PX+(x-v[0])*e,PY+(y-v[1])*e];
 // dónde se toca
 for(const [a,x,y] of [[7.95,742,684],[8.95,750,430]]){const u=(t-a)/.5;if(u>=0&&u<1){const [X,Y]=p(x,y);g.globalAlpha=.95*(1-u*u);g.lineWidth=9;g.strokeStyle="#FFC21A";g.beginPath();g.arc(X,Y,20+u*46,0,7);g.stroke();g.globalAlpha=.5*(1-u);g.fillStyle="#FFC21A";g.beginPath();g.arc(X,Y,18,0,7);g.fill();g.globalAlpha=1}}
 // marco que resalta
 const marco=(x,y,w,h,a,b)=>{const u=clamp((t-a)/.3)*(1-clamp((t-b)/.25));if(u<=0)return;const [X,Y]=p(x,y),k=1+.012*sin((t-a)*6)+.12*(1-ou(clamp((t-a)/.35))),m=9;const cw=w*e+m*2,ch=h*e+m*2,cx=X-m+cw/2,cy=Y-m+ch/2;g.save();g.translate(cx,cy);g.scale(k,k);g.globalAlpha=u;g.lineWidth=8;g.strokeStyle=RO;C.red(g,-cw/2,-ch/2,cw,ch,16);g.stroke();g.restore()};
 g.restore();marco(18,378,615,63,12.0,16.7);marco(338,741,226,26,28.7,29.7);marco(338,741,226,26,42.2,44.6)}
// el ticket en grande, como lo ve la clienta
function ticketT(g,t){const e=escrito(t),k=1000/1430,w=1000,h=500*k,cor=su(clamp((t-35.45)/.45)),va=su(clamp((t-36.2)/.9)),q=su(clamp((t-37.9)/.6));const y0=300;
 S.kg=S.kg||C.lienzo(2860,1000,()=>{});const kk=e.map(v=>v.toFixed(3)).join();if(S.kgk!==kk){S.kgk=kk;const c=S.kg.getContext("2d");c.drawImage(I.t51,0,0);c.save();c.scale(2,2);letra(c,e);c.restore()}
 const som=()=>{g.shadowColor="rgba(11,30,64,.32)";g.shadowBlur=30;g.shadowOffsetY=12};
 const cx=920*k;g.save();som();g.translate(-26*cor*(1-q)+q*(500-cx/2-0),q*10);g.drawImage(S.kg,0,0,1840,1000,PX,y0,cx,h);g.restore();
 const ca2=clamp((t-36.25)/.95);if(ca2<1){g.save();som();const X=PX+cx+34*cor,Y=y0+ca2*ca2*760-sin(ca2*PI)*26;g.translate(X+(w-cx)/2,Y+h/2);g.rotate(.1*cor-.16*ca2);g.drawImage(S.kg,1840,0,1020,1000,-(w-cx)/2,-h/2,w-cx,h);g.restore()}
 // tijera que recorre el corte
 if(t>34.3&&t<35.75){const u=clamp((t-34.5)/.95),X=PX+cx,Y=y0+h+34-u*(h+20),a=.1+.18*Math.abs(sin((t-34.45)*9)),al=clamp((t-34.3)/.15)*(1-clamp((t-35.55)/.2));g.save();g.globalAlpha=al;g.translate(X,Y);g.lineCap="round";for(const s of [1,-1]){g.save();g.rotate(s*a);g.fillStyle="#8D98A8";g.beginPath();g.moveTo(-9*s,0);g.lineTo(-2*s,-96);g.quadraticCurveTo(8*s,-60,9*s,0);g.closePath();g.fill();g.strokeStyle=RO;g.lineWidth=13;g.beginPath();g.ellipse(-24*s,62,20,30,s*.25,0,7);g.stroke();g.beginPath();g.moveTo(0,4);g.lineTo(-12*s,32);g.stroke();g.restore()}g.fillStyle="#4A5568";g.beginPath();g.arc(0,0,6,0,7);g.fill();g.restore()}
 // frases debajo
 const fr=(s,a,b,c,iz)=>{const u=ou(clamp((t-a)/.35))*(1-clamp((t-b)/.2));if(u<=0)return;g.save();g.globalAlpha=u;g.translate(0,(1-u)*14);g.font="800 50px "+FA;g.letterSpacing="-1px";g.textAlign=iz?"left":"center";g.fillStyle=c||AZ;g.fillText(s,iz?44:540,798);g.restore()};
 fr("Escribe su nombre y su celular",30.6,34.1);fr("Corta por la línea",34.4,35.95);fr("El talón va al ánfora",36.15,37.75,RO,1);fr("Y se queda con su parte y su clave",38.1,TI.fin-.15)}
function portada(g,t){const s=1-clamp((t-3.5)/.3);if(s<=0)return;g.save();g.globalAlpha=s;const u=ou(clamp(t/.6)*.999+.001);g.fillStyle=RO;g.fillRect(0,0,W,Y3+10);g.fillStyle=AM;g.fillRect(0,Y3-14,W,14);
 // letrero
 g.textAlign="left";g.textBaseline="alphabetic";const Lh=L.letreroT;g.save();const cx=112,cy=138;g.fillStyle="#fff";g.strokeStyle="#fff";g.beginPath();g.moveTo(cx-54,cy-8);g.lineTo(cx+54,cy-8);g.lineTo(cx+40,cy+50);g.quadraticCurveTo(cx+38,cy+58,cx+30,cy+58);g.lineTo(cx-30,cy+58);g.quadraticCurveTo(cx-38,cy+58,cx-40,cy+50);g.closePath();g.fill();g.lineWidth=12;g.lineCap="round";g.beginPath();g.moveTo(cx-34,cy-10);g.lineTo(cx-14,cy-54);g.moveTo(cx+34,cy-10);g.lineTo(cx+14,cy-54);g.stroke();g.font="italic 800 34px "+FA;g.letterSpacing="5px";g.fillText("MINIMARKET",196,102);g.letterSpacing="-2px";g.fillStyle="#FFE500";g.font="italic 900 104px "+FA;g.fillText("Don Lucho",188,194);g.restore();
 g.fillStyle="#fff";g.letterSpacing="-3.4px";g.font="900 124px "+FA;g.fillText("Así se entrega",48,400);g.fillText("el ticket",48,520);g.fillStyle="#FFE500";g.fillText("del sorteo",48,640);g.letterSpacing="-.8px";g.fillStyle="#fff";g.font="700 50px "+FA;g.fillText("En la caja y en persona,",50,762);g.fillText("también cuando hay cola",50,824);g.restore()}
function cierre(g,t){const a=44.7,u=clamp((t-a)/.35);if(u<=0)return;g.save();g.globalAlpha=u;g.fillStyle=RO;g.fillRect(0,0,W,Y3+10);g.fillStyle=AM;g.fillRect(0,Y3-14,W,14);g.translate(0,(1-ou(u))*20);g.textAlign="left";g.textBaseline="alphabetic";g.fillStyle="#FFE500";g.letterSpacing="-1px";g.font="800 60px "+FA;g.fillText("Sorteo de canastas",50,190);g.fillStyle="#fff";g.letterSpacing="-3.4px";g.font="900 128px "+FA;g.fillText("Martes 29",46,350);g.fillText("de diciembre",46,476);g.letterSpacing="-1.2px";g.font="800 60px "+FA;g.fillStyle="#FFE500";g.fillText("5 canastas y más sorpresas",50,620);g.fillStyle="#fff";g.font="700 50px "+FA;g.letterSpacing="-.6px";g.fillText("Guarda tu parte del ticket:",50,740);g.fillText("sin ella no hay premio",50,802);g.restore()}
// el mismo número: une la pantalla con el ticket de la mano
function mismo(g,t){const u=ou(clamp((t-14.7)/.35))*(1-clamp((t-16.35)/.2));if(u<=0)return;const p=E.donde(S.T.f[0],[(.5-.5)*TK.c+.2,.14,0]);const X=p[0]/cv.width*W,Y=Y3+p[1]/cv.height*H3,k=1.12-.12*u;g.save();g.globalAlpha=u;
 // aro en el número del ticket
 const a=E.donde(S.T.f[0],[-.175,.165,0]),b=E.donde(S.T.f[0],[.455,-.028,0]),fx=q=>[q[0]/cv.width*W,Y3+q[1]/cv.height*H3],A=fx(a),B=fx(b),m=10;g.lineWidth=8;g.strokeStyle=RO;const x0=Math.min(A[0],B[0])-m,y0=Math.min(A[1],B[1])-m,w=Math.abs(B[0]-A[0])+2*m,h=Math.abs(B[1]-A[1])+2*m;g.save();g.translate(x0+w/2,y0+h/2);g.scale(k,k);C.red(g,-w/2,-h/2,w,h,14);g.stroke();g.restore();
 g.font="900 46px "+FA;g.letterSpacing="-.8px";const s="Es el mismo: 0051",tw=g.measureText(s).width+112,bx=W-tw-36,by=Y3+34;g.fillStyle="#137A3D";C.red(g,bx,by,tw,84,14);g.fill();g.strokeStyle="#fff";g.lineWidth=10;g.lineCap=g.lineJoin="round";g.beginPath();g.moveTo(bx+28,by+43);g.lineTo(bx+44,by+59);g.lineTo(bx+72,by+27);g.stroke();g.fillStyle="#fff";g.textAlign="left";g.textBaseline="alphabetic";g.fillText(s,bx+88,by+58);g.restore()}
function cuadro(t,n,q){mundo(t);E.suma(0,n,n);E.sale();const g=o2.getContext("2d");g.globalAlpha=1;g.fillStyle="#E8EEF7";g.fillRect(0,0,W,H);g.imageSmoothingQuality="high";g.drawImage(cv,0,Y3,W,H3);
 const enT=t>=TI.tal&&t<TI.fin;const cam=(t0)=>clamp((t-t0)/.3);
 g.save();g.beginPath();g.rect(0,0,W,Y3);g.clip();
 if(enT){g.globalAlpha=cam(TI.tal);ticketT(g,t);g.globalAlpha=1}else pantallaT(g,t);g.restore();
 g.fillStyle="#fff";g.fillRect(0,Y3-5,W,5);
 titulo(g,t);if(t>3.9){etiq(g,"En persona",28,Y3+26,clamp((t-3.9)/.3)*(1-clamp((t-44.5)/.2)));if(!enT)etiq(g,"En la caja",PX+18,PY+(/^[ce]\d|^c/.test(pantallaDe(t))&&pantallaDe(t)!=="e1"?606:548)*PW/1024,clamp((t-3.9)/.3)*(t>11&&t<17.7||t>27.9&&t<29.8?0:1)*(1-clamp((t-44.5)/.2)))}
 mismo(g,t);portada(g,t);cierre(g,t);
 return o2.toDataURL("image/jpeg",q||.93)}
