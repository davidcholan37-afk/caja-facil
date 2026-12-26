from mas import *
h=''
for n in (6,7,8):
    cam={6:'#dfe5ea',7:RO,8:NA}[n]
    h+=f'<div style="background:{cam};padding:26px 60px 30px;overflow:hidden">{dib(marca(n,"sobre",cola=60 if n==8 else 0),0,ex=chr(119)+"idth=1080 style=display:block;overflow:visible")}</div>'
open('ver2.html','w').write('<meta charset=utf8><body style="margin:0;background:#bbb;width:1200px">'+h)
