const {open,SEED}=require('/home/claude/work/ncr/cj.js');
(async()=>{let o=await open({root:'/home/claude/caja-facil/',seed:SEED}),{p,ev,b}=o;await p.waitForTimeout(800);
await ev(`DB.users[0].pin=pinHash('1234');DB.users.push(Object.assign({},DB.users[0],{id:'u2',name:'Rosa Quispe',role:'cajero'}));save();go('prod');loginScreen();1`);
await p.waitForTimeout(400);await p.screenshot({path:'lock1.png'}); await p.keyboard.press('F8');await p.keyboard.press('F12');await p.waitForTimeout(150);console.log('teclas con candado: menú abierto',await ev(`!document.querySelector('#modal').hidden`)); await p.click('#lockUsers .luser'); await p.keyboard.type('12');await p.waitForTimeout(300);await p.screenshot({path:'lock2.png'});await p.keyboard.press('Backspace');await p.keyboard.press('Backspace');
await p.keyboard.type('1234');await p.waitForTimeout(500);console.log('entra con clave',await ev(`!ui.locked&&ui.user`));
await ev(`go('venta');ui.user='u2';ui.locked=false;render();1`);
for(const t of ['ventas','prod','caja','rep','aj']){await ev(`go('${t}');1`);await p.waitForTimeout(200);console.log('cajero',t,await ev(`ui.tab+' '+[...document.querySelectorAll('#fkbar .fkt:not(.no)')].map(x=>x.innerText.replace(/\\n/g,' ')).join(' | ')`));}
await b.close();
o=await open({root:'/home/claude/caja-facil/',seed:SEED});p=o.p;ev=o.ev;await p.waitForTimeout(800);
await ev(`REM=Object.assign({neg:'x',sid:'TVH4Z3',name:'Minimarket Don Lucho'},(()=>{REM={};return remSnap()})());ui.tab='prod';render();remPaint();1`).catch(e=>console.log(String(e).slice(0,200)));await p.waitForTimeout(400);await p.screenshot({path:'rem.png'});await o.b.close()})();
