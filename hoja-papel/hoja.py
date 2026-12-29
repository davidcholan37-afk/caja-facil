# Hoja del día (A4) para anotar en papel lo que después se pasa a la caja.
# Uso: python3 hoja.py  ->  hoja.html (en blanco) y ejemplo.html (llenada a mano, con datos inventados)
# 28 dic 2026: Proveedores a todo el ancho (nombres largos, unas 23 letras) con de dónde salió la plata en cada renglón (mi caja,
# caja central o Yape) y 24 renglones (David: «son más proveedores»; en el sistema no anotan todos). Para que entren, los renglones
# van pegados como en un cuaderno (6.8 mm) y los rótulos subieron a la franja azul. Retiros, Fiados y Pagaron van en tres columnas,
# con 8 renglones cada uno (David: «más casillas a los demás»). Sin números en los títulos: el orden ya no es el de la pantalla.
import base64,sys
F=lambda p:base64.b64encode(open(p,'rb').read()).decode()
R='/home/claude/work/lt/fonts/'
FT='@font-face{font-family:Ar;src:url(data:font/woff2;base64,'+F(R+'archivo.woff2')+') format("woff2");font-weight:100 900;font-stretch:62% 125%}@font-face{font-family:Cb;src:url(data:font/woff2;base64,'+F(R+'caveatbrush.woff2')+') format("woff2")}'
LG=F('logo.png')
RET,PROV,FIA,PAG=8,24,8,8
CSS=FT+'''
@page{size:210mm 297mm;margin:0}
:root{--nv:#0B2F5E;--ti:#D5E3F2;--li:#5F86AF;--tx:#0A1B33;--h:6.97mm;--e:.28mm;--b:7.6mm}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:210mm;height:297mm;background:#fff}
body{font-family:Ar,Arial,sans-serif;color:var(--tx);-webkit-print-color-adjust:exact;print-color-adjust:exact;position:relative}
.pg{position:absolute;inset:7mm;display:flex;flex-direction:column;justify-content:space-between}
.top{display:flex;align-items:center;height:14mm;flex:none}
.top img{height:13mm;display:block;margin-right:5.5mm}
.top h1{font-size:26pt;font-weight:900;letter-spacing:-.5pt;line-height:.86;color:var(--nv);white-space:nowrap}
.top p{font-size:12.4pt;font-weight:550;line-height:1;margin-top:2mm;white-space:nowrap}
.fe{margin-left:auto;display:flex;gap:1.6mm;background:var(--ti);padding:.3mm 1.2mm 1mm}
.fe div{text-align:center;font-size:12.4pt;font-weight:700;line-height:4.4mm}
.w{background:#fff;border:var(--e) solid var(--li);display:flex;align-items:center;height:var(--h);min-width:0;position:relative}
.w s{text-decoration:none;font-size:12.4pt;font-weight:600;color:#3F5F86;margin-left:1.3mm}
.fe .w{width:16mm;height:8.3mm}.fe .an{width:20mm}
.sec{background:var(--ti);padding:0 1mm 1mm 0;display:flex;flex-direction:column}
.bar{background:var(--nv);color:#fff;height:var(--b);display:flex;align-items:center;flex:none;margin:0 -1mm 0 0;position:relative}
.bar b{width:var(--b);height:var(--b);background:#fff;color:var(--nv);border:.6mm solid var(--nv);font-size:18.5pt;font-weight:900;display:flex;align-items:center;justify-content:center;flex:none;line-height:1;padding-top:.7mm}
.bar h2{font-size:15.6pt;font-weight:850;letter-spacing:.1pt;line-height:1;white-space:nowrap;margin-left:2.2mm}
.bar u,.bar small{text-decoration:none;font-size:13.6pt;font-stretch:92%;font-weight:700;line-height:1;white-space:nowrap}
.bar small{margin-left:2.6mm;font-stretch:84%;font-weight:600}
.tres .bar h2{font-size:13.6pt;margin-left:1.8mm;letter-spacing:0}.tres .bar small{font-size:12pt;font-stretch:78%;margin-left:2mm}
.bar .y{margin-left:auto;margin-right:.8mm;width:9.6mm;text-align:center;font-size:12pt;font-stretch:78%}
.tres{display:grid;grid-template-columns:61mm 62mm minmax(0,1fr);gap:2mm;flex:none}
/* renglones pegados, como un cuaderno: cada borde es del de arriba y del de abajo */
.r{display:grid;grid-template-columns:7mm minmax(0,1fr) 30mm;align-items:center}
.r+.r{margin-top:calc(-1*var(--e))}.r>*+*{margin-left:calc(-1*var(--e))}
.tres .r{grid-template-columns:minmax(0,1fr) 20mm;margin-left:1mm}.tres .r.ye{grid-template-columns:minmax(0,1fr) 19.6mm 9.4mm}
.tres .w s{font-size:10.4pt;margin-left:.9mm}
.r>i{font-style:normal;font-size:12.2pt;font-weight:750;text-align:center;letter-spacing:-.4pt}
.r:nth-child(odd) .w{background:#F2F7FD}
/* 1 · venta */
.vta{flex:none}.vta .bar,.v{display:grid;grid-template-columns:58mm minmax(0,1fr) minmax(0,1fr);align-items:center}
.vta .bar{padding-right:1mm}.vta .bar>div{display:flex;align-items:center}.vta .bar u{padding-left:1.4mm;font-size:14.4pt}
.v{align-items:stretch}.v+.v{margin-top:calc(-1*var(--e))}.v .w+.w{margin-left:calc(-1*var(--e))}
.v em{font-style:normal;font-size:16pt;font-weight:800;line-height:1;padding-left:2.4mm;white-space:nowrap;color:var(--nv);align-self:center}
.v .w{height:8.9mm}.v .w s{font-size:14pt}
/* 3 · proveedores */
.pv .r{grid-template-columns:7mm minmax(0,1fr) 29mm 21mm 28.6mm 17.4mm}
.pv .bar{display:grid;grid-template-columns:minmax(0,1fr) 29mm 67mm;padding-right:1mm}.pv .bar u{text-align:center}
.op{padding:0 0 0 1.3mm}
.op span{display:flex;align-items:center;gap:1.2mm;font-size:11.8pt;font-stretch:74%;font-weight:700;line-height:1;white-space:nowrap;position:relative}
.op span::before{content:"";width:5mm;height:5mm;border:.44mm solid var(--nv);background:#fff;flex:none}
.op svg{left:-.2mm!important;top:-1.8mm!important;margin:0!important;width:7mm!important;height:7mm!important;z-index:2}
.ej{font-style:normal;position:absolute;left:62mm;top:50%;transform:translateY(-50%);background:#fff;color:#C8102E;font-size:12.6pt;font-weight:850;line-height:1;padding:.8mm 1.7mm .6mm}
.pie{flex:none;font-size:12.4pt;font-weight:550;line-height:1;display:flex;justify-content:space-between;align-items:center;height:4.8mm;white-space:nowrap}
.pie span{display:flex;align-items:center;gap:2mm}.pie span::after{content:"";width:4.8mm;height:4.8mm;border:.4mm solid var(--nv);background:#fff}
.k{font-family:Cb;font-size:19.5pt;color:#1B3FA8;position:absolute;left:2.2mm;top:50%;line-height:1;white-space:nowrap;font-weight:400;transform:translateY(-51%) rotate(var(--ro,0deg));transform-origin:left;z-index:2}
.a .k{left:9mm}.tres .a .k{left:5.6mm}.tres .k{font-size:18.5pt;left:1.8mm}.v .k{left:11mm;font-size:23pt}.fe .k{left:0;right:0;font-size:25pt}
.w svg{position:absolute;left:50%;top:50%;width:6.6mm;height:6.6mm;margin:-3.4mm 0 0 -3.2mm}
'''
OK='<svg viewBox="0 0 24 24" fill="none" stroke="#1B3FA8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13.4c1.900 1.700 3.200 3.600 4.400 6C11 13 14.800 7.600 21 3.200"/></svg>'
n=0
def w(c='',k='',s=False):
    global n;n+=1
    t=OK if k=='si' else f'<span class="k" style="--ro:{[-.6,.3,-.3,.5,-.4,.2][n%6]}deg">{k}</span>' if k else ''
    return f'<div class="w {c}">{"<s>S/</s>" if s else ""}{t}</div>'
def lista(m,D,ye=False):
    o=''
    for i in range(1,m+1):
        d=list(D[i-1])+['']*3 if i<=len(D) else ['']*3
        o+=f'<div class="r{" ye" if ye else ""}">{w("",d[0])}{w("a",d[1],True)}{w("",d[2]) if ye else ""}</div>'
    return o
def provs(D):
    o=''
    for i in range(1,PROV+1):
        d=list(D[i-1]) if i<=len(D) else ['','','']
        ops=''.join(f'<div class="w op"><span>{OK if d[2]==q else ""}{t}</span></div>' for q,t in (('caja','Mi caja'),('central','Caja central'),('yape','Yape')))
        o+=f'<div class="r"><i>{i}</i>{w("",d[0])}{w("a",d[1],True)}{ops}</div>'
    return o
bar=lambda t,x='':f'<div class="bar"><h2>{t}</h2>{x}</div>'
def pagina(E={}):
    v=E.get('v',['']*4);f=E.get('f',['']*3)
    vb=lambda t,a,b:f'<div class="v"><em>{t}</em>{w("a",a,True)}{w("a",b,True)}</div>'
    return f'''<!doctype html><html lang="es"><meta charset="utf-8"><title>Hoja del día</title><style>{CSS}</style><body><div class="pg">
<div class="top"><img src="data:image/png;base64,{LG}" alt=""><div><h1>HOJA DEL DÍA</h1><p>Anota al momento, no al final del día.</p></div>
<div class="fe"><div>Día{w("",f[0])}</div><div>Mes{w("",f[1])}</div><div>Año{w("an",f[2])}</div></div></div>
<div class="sec vta"><div class="bar"><h2>VENTA</h2><u>Efectivo</u><u>Yape</u></div>{vb("Venta del día",v[0],v[1])}{vb("Venta de la tarde",v[2],v[3])}</div>
<div class="sec pv"><div class="bar"><h2>PROVEEDORES</h2><u>¿Cuánto?</u><u>¿De dónde salió la plata?</u>{'<em class="ej">EJEMPLO</em>' if E else ""}</div>{provs(E.get("p",[]))}</div>
<div class="tres"><div class="sec">{bar("RETIROS",'<small>¿Quién y para qué?</small>')}{lista(RET,E.get("r",[]))}</div>
<div class="sec">{bar("FIADOS",'<small>¿Quién se llevó?</small>')}{lista(FIA,E.get("q",[]))}</div>
<div class="sec">{bar("PAGARON SU FIADO",'<u class="y">Yape</u>')}{lista(PAG,E.get("g",[]),True)}</div></div>
<div class="pie"><p><b>Proveedores:</b> marca una sola casilla y engrapa la boleta atrás.</p><span>Ya está en el sistema</span></div></div></body></html>'''
EJ=dict(f=['28','12','26'],v=['850.00','320.00','1,240.50','510.00'],r=[('Papá, al banco','500'),('Pasaje','12'),('Bolsas','18.50')],
 p=[('Panadería La Espiga','35','caja'),('Distribuidora El Sol SAC','246.10','caja'),('Quesos y yogurt Santa Rosa','120','central'),('Huevos de la granja','310','central'),('Especias y condimentos','98.50','yape'),('Agua de mesa','60','caja'),('Abarrotes Los Andes','842.20','caja'),('Galletas y golosinas','75','caja'),('Pollo fresco','180','yape')],
 q=[('Sra. Carmen','15.40'),('Luis del taller','8')],g=[('Don Pedro','20'),('Rosita','35','si')])
open('hoja.html','w').write(pagina());open('ejemplo.html','w').write(pagina(EJ))
