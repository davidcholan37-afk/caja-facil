# etiquetas propias de los productos peruanos (sin marcas) → etiq2.html
from andino import *
G='/home/claude/work/logo/gf/ofl/'
F=f'''@font-face{{font-family:Arc;src:url('file://{G}archivo/Archivo[wdth,wght].ttf');font-weight:100 900;font-stretch:62% 125%}}@font-face{{font-family:Fg;src:url('file://{G}figtree/Figtree[wght].ttf');font-weight:300 900}}@font-face{{font-family:Lob;src:url('file://{G}lobster/Lobster-Regular.ttf')}}@font-face{{font-family:Pas;src:url('file://{G}passionone/PassionOne-Black.ttf')}}@font-face{{font-family:Alf;src:url('file://{G}alfaslabone/AlfaSlabOne-Regular.ttf')}}*{{margin:0;box-sizing:border-box}}.e{{position:relative;overflow:hidden;margin-bottom:20px}}.e svg{{display:block}}'''
def tx(x,y,t,f,s,c,a='middle',w=None,e='',ls=0): return f'<text x="{x}" y="{y}" font-family="{f}" font-size="{s}" fill="{c}" text-anchor="{a}"'+(f' textLength="{w}" lengthAdjust="spacingAndGlyphs"' if w else '')+(f' letter-spacing="{ls}"' if ls else '')+f' {e}>{t}</text>'
E={}
def et(n,w,h,c): E[n]=f'<div class="e" id="{n}" style="width:{w}px;height:{h}px"><svg width="{w}" height="{h}" viewBox="0 0 {w} {h}">{c}</svg></div>'
B='font-weight="800"';N='font-weight="900"'
# quinua de Puno: ventana de lado a lado con los granos de tres colores
q='<path d="M0 0H720V470C600 520 480 490 360 520S120 480 0 520Z" fill="#B3126A"/>'+franja(720,72,96,'m')+tx(360,350,'QUINUA','Pas',222,'#fff',w=620)+tx(360,446,'de Puno','Lob',96,'#FFD23C')+'<path d="M0 940H720V1120H0Z" fill="#B3126A"/>'+franja(720,900,70,'m',CHAK,({},{'a':'t','r':'f'},{'a':'o','r':'v'}))+tx(50,1050,'Granos andinos','Fg',36,'#fff','start',e='font-weight="700"')+tx(672,1062,'500 g','Arc',74,'#fff','end',e=N)
et('quinua',720,1120,q)
c='<path d="M0 0H630V340C500 384 420 350 315 372S120 344 0 372Z" fill="#0B6B3C"/><path d="M0 372C120 344 210 394 315 372S500 384 630 340V364C500 408 420 374 315 396S120 368 0 396Z" fill="#F6C21C"/>'+tx(315,148,'FREJOL','Fg',74,'#F6C21C',e=N,ls=14)+tx(315,300,'CANARIO','Pas',178,'#fff',w=556)+'<path d="M0 846H630V1000H0Z" fill="#0B6B3C"/><path d="M0 826H630V850H0Z" fill="#F6C21C"/>'+tx(44,930,'Menestra peruana','Fg',36,'#fff','start',e='font-weight="700"')+tx(590,944,'500 g','Arc',70,'#fff','end',e=N)
et('canario',630,1000,c)
# café de Chanchamayo: cerros, sol y granos
ray=''.join(f'<path d="M300 560L{300+420*np.cos(a):.0f} {560+420*np.sin(a):.0f}L{300+420*np.cos(a+.09):.0f} {560+420*np.sin(a+.09):.0f}Z" fill="#F9B233"/>' for a in np.arange(0,2*np.pi,.19))
ce=''.join(f'<g transform="translate({x} {y}) rotate({r})"><ellipse rx="25" ry="20" fill="{co}"/><ellipse cx="-7" cy="-7" rx="8" ry="5" fill="#fff" opacity=".5"/></g>' for x,y,r,co in ((214,738,10,'#D3142B'),(262,760,-12,'#E2342B'),(338,760,20,'#D3142B'),(388,738,-6,'#E2342B'),(300,738,0,'#C10F24')))
ho=''.join(f'<path transform="translate({x} {y}) rotate({r}) scale({s})" d="M0 0C30 -34 92 -40 134 -8 92 22 34 26 0 0Z" fill="{co}"/>' for x,y,r,s,co in ((300,748,-158,1.1,'#2F7D32'),(300,748,-22,1.1,'#2F7D32'),(300,752,-186,1.05,'#3F9A3E'),(300,752,6,1.05,'#3F9A3E')))
k='<rect width="600" height="1040" fill="#24110B"/>'+franja(600,66,92,'n',ROMBO,({'r':'o','t':'r'},{'r':'v','t':'a','a':'o'},{'r':'t','t':'f','a':'b','b':'a'}))+tx(300,372,'CAFÉ','Pas',236,'#FFF1D0',w=470)+f'<clipPath id="ci"><circle cx="300" cy="610" r="196"/></clipPath><circle cx="300" cy="610" r="206" fill="#F6C21C"/><g clip-path="url(#ci)"><rect x="90" y="400" width="420" height="420" fill="#F07A17"/>{ray}<circle cx="300" cy="560" r="74" fill="#FFF1D0"/><path d="M90 640C170 540 214 520 262 590 306 520 366 500 510 640V820H90Z" fill="#1E6B3A"/><path d="M90 700C190 620 260 640 320 690 380 640 440 640 510 690V820H90Z" fill="#134B2A"/>{ho}{ce}</g>'+'<path d="M0 850H600V1040H0Z" fill="#D3142B"/>'+tx(300,936,'de Chanchamayo','Lob',74,'#fff')+tx(300,994,'tostado y molido','Fg',36,'#FFE2A8',e='font-weight="700"')
et('cafe',600,1040,k)
h='<defs><linearGradient id="ch" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6A2B12"/><stop offset="1" stop-color="#3D1507"/></linearGradient></defs><rect width="560" height="1000" fill="url(#ch)"/>'+franja(560,34,104,'n',CHAK,({},{'a':'o','r':'t'},{'a':'b','r':'f'}))+tx(280,262,'Chocolate','Lob',128,'#F3CC73',w=490)+tx(280,362,'del Cusco','Lob',92,'#fff')+'<g transform="translate(272 640) scale(.86)"><path d="M-150 -40H130C130 70 80 130 -10 130S-150 70 -150 -40Z" fill="#fff"/><path d="M128 -20C190 -30 200 60 104 70" fill="none" stroke="#fff" stroke-width="22"/><ellipse cx="-10" cy="-40" rx="140" ry="30" fill="#7A3214"/><ellipse cx="-10" cy="-40" rx="140" ry="30" fill="none" stroke="#fff" stroke-width="8"/><g fill="none" stroke="#F3CC73" stroke-width="11" stroke-linecap="round"><path d="M-70 -100C-95 -130 -45 -150 -70 -184"/><path d="M-8 -100C-33 -130 17 -150 -8 -184"/><path d="M54 -100C29 -130 79 -150 54 -184"/></g></g>'+tx(280,840,'PARA TAZA','Fg',56,'#fff',e=B,ls=9)+franja(560,872,94,'n',CHAK,({'a':'o','r':'t'},{},{'a':'b','r':'f'}))
et('choco',560,1000,h)
a='<rect width="1400" height="480" fill="#FFF3D2"/><rect width="1400" height="58" fill="#D3142B"/><rect y="422" width="1400" height="58" fill="#D3142B"/>'
for x in (-350,350,1050): a+=f'<g transform="translate({x} 0)">'+tx(350,206,'AJÍ','Pas',176,'#D3142B')+tx(350,312,'AMARILLO','Pas',118,'#E8650C',w=420)+tx(350,386,'en pasta','Lob',66,'#1E6B3A')+aji(178,126,.66,-24)+aji(524,140,.62,200)+'</g>'
et('ajia',1400,480,a)
m='<rect width="1100" height="620" fill="#F6C21C"/><rect width="1100" height="34" fill="#5A0F4C"/><rect y="586" width="1100" height="34" fill="#5A0F4C"/>'+tx(550,250,'Chicha','Lob',210,'#5A0F4C')+tx(550,430,'MORADA','Pas',214,'#5A0F4C',w=560)+tx(550,520,'de maíz morado','Fg',52,'#7A1B78',e=B)+maiz(170,310,1.05,14)+maiz(930,310,1.05,-14)
et('chicha',1100,620,m)
z='<defs><linearGradient id="az" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E57B5"/><stop offset="1" stop-color="#083C86"/></linearGradient></defs><rect width="830" height="1300" fill="#F7F9FC"/><path d="M0 0H830V360C640 455 190 455 0 360Z" fill="url(#az)"/><path d="M0 372C190 467 640 467 830 372V398C640 493 190 493 0 398Z" fill="#D3142B"/>'+tx(415,160,'NORTEÑO','Fg',60,'#fff',e=B,ls=14)+tx(415,335,'ARROZ','Pas',235,'#fff',w=640)+tx(415,585,'Extra','Lob',120,'#083C86')+tx(415,650,'grano largo y graneado','Fg',40,'#083C86',e='font-weight="700"')+'<ellipse cx="415" cy="905" rx="318" ry="205" fill="#083C86"/><ellipse cx="415" cy="905" rx="300" ry="188" fill="#fff" class="ven"/><rect x="0" y="1150" width="830" height="150" fill="url(#az)"/>'+tx(770,1250,'1 kg','Arc',82,'#fff','end',e=N)
et('arroz',830,1300,z)
# manta: franjas de colores vivos con dibujo (se repite de lado a lado)
W=2400;y=0;o=''
def liso(cs):
    global y,o
    for c,hh in cs: o+=f'<rect x="0" y="{y}" width="{W}" height="{hh+.5}" fill="{PAL[c]}"/>';y+=hh
def dib(hh,f,d,cm,ori=('a','t')):
    global y,o
    o+=franja(W,y,hh,f,d,cm,ori,cose=True);y+=hh
liso([('r',46),('n',10),('f',40),('a',12),('o',34),('n',10)]);dib(118,'n',ROMBO,({},{'r':'v','t':'a','a':'o'},{'r':'t','t':'f','a':'b','b':'a'}));liso([('n',8),('t',36),('b',10),('z',34),('n',10),('f',58),('a',14)]);dib(96,'r',CHAK,({'r':'t'},{'a':'b','r':'n'},{'a':'t','r':'a'}));liso([('a',14),('v',44),('n',10),('o',40),('b',10),('f',36),('n',10)]);dib(118,'m',ROMBO,({'r':'o'},{'r':'t','t':'a','a':'f'},{'r':'v','t':'f','a':'b','b':'a'}));liso([('n',10),('a',30),('r',48),('n',10),('t',30)])
et('manta',W,y,o);print('manta',W,y)
open('etiq2.html','w').write('<!doctype html><meta charset=utf8><style>'+F+'</style>'+''.join(E.values()))
