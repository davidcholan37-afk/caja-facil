from marcas import *
h=''
for n in (1,2,3,5): h+=f'<div style="background:{CAMPO[n]}">'+dib(marca(n),8,ex='width="1180"')+'</div>'
open('t17.html','w').write('<meta charset=utf8><body style="margin:10px;background:#fff;display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:center">'+h)
open('t18.html','w').write('<meta charset=utf8><body style="margin:0;background:#0B2D6B">'+dib(marca(4),8,ex='width="1900"'))
