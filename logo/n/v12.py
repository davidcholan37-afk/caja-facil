import m1,m2,m3,m5
from forja import *
VE='#0B5D34';NA='#F47A12';RO='#C8102E';VB='#0F4A2C';ROJ='#D22B1F';AMA='#FFC629';VH='#2C7A3A'
h=''
R=m1.hace();x0,y0,x1,y1=R['caja'];v=(x0-18,y0-16,x1+18,y1+16)
h+=svg(P(R['D']+R['let']+R['mini'],VE)+P(R['ga'],NA),*v,ex='width=790')
h+=svg(P(R['DB']+R['let']+R['mini'],'#fff')+P(R['ga'],NA),*v,VE,ex='width=790')
R=m2.hace();x0,y0,x1,y1=R['caja'];v=(x0-18,y0-16,x1+18,y1+16)
h+=svg(P(R['let']+R['mini'],RO),*v,ex='width=790')
h+=svg(P(R['let']+R['mini'],'#fff'),*v,RO,ex='width=790')
R=m3.hace();x0,y0,x1,y1=R['caja'];v=(x0-20,y0-18,x1+20,y1+17)
h+=svg(f'<rect x="{v[0]}" y="{v[1]}" width="{v[2]-v[0]}" height="{v[3]-v[1]}" rx="9" fill="{AMA}"/>'+P(R['let'],VB)+P(R['tom'],ROJ)+P(R['ho'],VH)+P(R['mini'],VB),*v,ex='width=500')
L=R['lin'];a=L['caja'];w=(a[0]-14,a[1]-10,a[2]+14,a[3]+10)
h+=svg(P(L['let'],VB)+P(L['tom'],ROJ)+P(L['ho'],VH),*w,AMA,ex='width=500')
R5=m5.hace();g,b=m5.pinta(R5);h+=svg(g,b[0]-4,b[1]-4,b[2]+4,b[3]+4,ex='width=540')
open('t13.html','w').write('<meta charset=utf8><body style="margin:20px;background:#fff;display:flex;flex-wrap:wrap;gap:20px;align-items:center">'+h)
