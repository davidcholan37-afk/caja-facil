from mas import *
h=''
for n in (6,7,8):
    cam={6:'#dfe5ea',7:RO,8:NA}[n]
    a=dib(marca(n,'sobre',cola=60 if n==8 else 0),0,ex='style="width:100%;height:190px;display:block;overflow:visible"')
    b=dib(marca(n,'blanco' if n!=6 else 'sobre'),0,ex='style="width:100%;height:150px;display:block"')
    u=dib(marca(n,'uno'),0,ex='style="width:100%;height:120px;display:block"')
    fr=dib(marca(n,'franja'),0,ex='style="height:33px;display:block"');fg=dib(marca(n,'franja'),0,ex='style="width:100%;height:96px;display:block"')
    h+=f'<div style="background:{cam};padding:26px 40px;grid-column:span 2;overflow:hidden">{a}</div><div style="background:#fff;padding:26px">{b}</div><div style="background:#fff;padding:26px">{u}</div><div style="background:{ {6:AZ,7:RO,8:NA}[n]};padding:18px">{fg}</div><div style="background:#0b2f5e;padding:20px;display:flex;gap:14px;align-items:center"><div style="background:{ {6:AZ,7:RO,8:NA}[n]};padding:5px 14px">{fr}</div>{svg(icono(n),0,0,100,100,ex="width=92")}{svg(icono(n),0,0,100,100,ex="width=40")}</div>'
open('ver.html','w').write('<meta charset=utf8><body style="margin:0;background:#bbb;display:grid;grid-template-columns:1fr 1fr;gap:4px;width:1300px">'+h)
