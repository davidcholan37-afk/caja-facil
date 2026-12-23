const {open}=require('/home/claude/work/ncr/cj.js');const {TIENDA}=require('/home/claude/work/ger/tienda.js');const fs=require('fs');const D='/home/claude/work/t3/s/';fs.mkdirSync(D,{recursive:true});
(async()=>{const W=+process.env.W||1024,H=+process.env.H||768,dark=!!process.env.DARK,T=process.env.TAG||(W+(dark?'d':''));const o=await open({w:W,h:H,dark,ds:+process.env.DS||1,now:'2026-12-23T19:46:00-05:00'}),{p,ev}=o;
await ev(TIENDA({seed:7}));
// ventas de hoy también (para Reponer)
await ev(`(()=>{const H=dkey(),b=pk(H).getTime(),ay=addD(H,-1);DB.sales.filter(s=>s.date===ay&&s.t<pk(ay).getTime()+19*36e5).forEach(s=>{const x=JSON.parse(JSON.stringify(s));x.id=++DB.seq;x.t+=864e5;x.date=H;x.shift='hoy';delete x.void;DB.sales.push(x)});DB.biz.name='Minimarket Prueba';DBV++;save();return 1})()`);
await ev("ui.t3=null;go('tie');1");await p.waitForTimeout(500);const S=async n=>{await p.waitForTimeout(420);await p.screenshot({path:D+T+'_'+n+'.png',fullPage:W<960});};
const only=(process.env.ONLY||'').split(',').filter(Boolean),q=n=>!only.length||only.includes(n);
if(q('0'))await S('0ini');await p.click('[data-a=t3arma]');await p.waitForTimeout(700);if(q('1'))await S('1plata');
if(q('2')){await p.locator('.t3-i').nth(1).click();await S('2det');}
const tab=async t=>{await p.click(`[data-a=t3tab][data-t=${t}] >> nth=0`);await p.waitForTimeout(150)};
if(q('3')){await tab('donde');await p.fill('#t3q','');await p.locator('#t3q').pressSequentially('lent');await p.keyboard.press('Enter');await S('3donde');}
if(q('4')){await tab('rep');await S('4rep');}
if(q('5')){await tab('marca');await S('5marca');await p.locator('.t3-i').nth(0).click();await S('5marca1');}
if(q('6')){await ev("DB.cfg.t3.ok=true;t3Ver++;save();1");await tab('idea');await S('6idea');}
if(q('7')){await tab('arm');await S('7arm');await ev("ui.t3.sel=DB.cfg.t3.m.find(m=>m.k==='gon').id;t3Pinta();1");await S('7sel');await p.click('[data-a=t3que]');await S('7que');}
console.log(T,'errores',p.errs.length,p.errs.join('|').slice(0,500), await ev("JSON.stringify(DB.cfg.t3.m.map(m=>[m.k,m.n,m.x,m.y,m.r,m.w,(m.c||[]).join('+')]))"));await o.b.close();})().catch(e=>{console.log('EXC',e.message.slice(0,700));process.exit(1)});
