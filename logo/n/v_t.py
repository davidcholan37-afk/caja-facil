from marcas import *
h=''
for n in range(1,6):
    h+=f'<div class=f><div style="background:{CAMPO[n]};padding:26px 30px;flex:0 0 600px;height:210px;display:flex;align-items:center;justify-content:center">'+dib(marca(n,'sobre'),2,ex='style="max-width:540px;max-height:200px;width:540px;height:200px"')+'</div>'
    h+='<div style="flex:0 0 420px;height:210px;display:flex;align-items:center;justify-content:center">'+dib(marca(n,'blanco'),2,ex='style="width:380px;height:180px"')+'</div>'
    h+=svg(icono(n),0,0,100,100,ex='width=150')
    h+=f'<div style="background:#123b7a;padding:0 40px;height:60px;display:flex;align-items:center"><div style="background:{["",VE,RO,AM,"#fff","none"][n]};height:42px;padding:0 12px;display:flex;align-items:center">'+dib(marca(n,'franja'),1,ex=f'style="height:{["",32,32,30,40,42][n]}px"')+'</div></div>'
    h+='<div style="width:330px;height:150px;display:flex;align-items:center">'+dib(marca(n,'uno',c='#111'),2,ex='style="width:300px;height:130px"')+'</div></div>'
open('t16.html','w').write('<meta charset=utf8><style>body{margin:14px;background:#fff}.f{display:flex;gap:26px;align-items:center;margin-bottom:16px}</style>'+h)
