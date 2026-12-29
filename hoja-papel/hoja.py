# Hoja del día (A4) para anotar en papel lo que después se pasa a la caja.
# Uso: python3 hoja.py  ->  hoja.html (en blanco) y ejemplo.html (llenada a mano, con datos inventados)
# 28 dic 2026: Proveedores a todo el ancho (los nombres son largos: 9 de cada 10 tienen hasta 20 letras, casi todos menos de 24)
# y en cada renglón de dónde salió la plata, como en el sistema: mi caja, caja central o Yape.
import base64
F=lambda p:base64.b64encode(open(p,'rb').read()).decode()
R='/home/claude/work/lt/fonts/'
FT='@font-face{font-family:Ar;src:url(data:font/woff2;base64,'+F(R+'archivo.woff2')+') format("woff2");font-weight:100 900;font-stretch:62% 125%}@font-face{font-family:Cb;src:url(data:font/woff2;base64,'+F(R+'caveatbrush.woff2')+') format("woff2")}'
LG=F('logo.png')
RET,PROV,FIA,PAG=4,14,5,5
CSS=FT+'''
@page{size:210mm 297mm;margin:0}
:root{--nv:#0B2F5E;--ti:#D5E3F2;--li:#5F86AF;--tx:#0A1B33;--h:7.95mm;--g:1mm;--b:8.7mm}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:210mm;height:297mm;background:#fff}
body{font-family:Ar,Arial,sans-serif;color:var(--tx);-webkit-print-color-adjust:exact;print-color-adjust:exact;position:relative}
.pg{position:absolute;inset:8mm;display:flex;flex-direction:column;justify-content:space-between}
.top{display:flex;align-items:center;height:18mm;flex:none}
.top img{height:14.4mm;display:block;margin-right:5.5mm}
.top h1{font-size:30pt;font-weight:900;letter-spacing:-.5pt;line-height:.86;color:var(--nv);white-space:nowrap}
.top p{font-size:13.2pt;font-weight:550;line-height:1;margin-top:2.6mm;white-space:nowrap}
.fe{margin-left:auto;display:flex;gap:1.6mm;background:var(--ti);padding:.9mm 1.4mm 1.4mm}
.fe div{text-align:center;font-size:13.6pt;font-weight:700;line-height:5mm}
.w{background:#fff;border:.28mm solid var(--li);display:flex;align-items:center;height:var(--h);min-width:0;position:relative}
.w s{text-decoration:none;font-size:13pt;font-weight:600;color:#3F5F86;margin-left:1.4mm}
.fe .w{width:15.5mm;height:10.7mm;margin-top:0}.fe .an{width:20mm}
.sec{background:var(--ti);padding:0 1.4mm 1.4mm;display:flex;flex-direction:column}
.bar{background:var(--nv);color:#fff;height:var(--b);display:flex;align-items:center;flex:none;margin:0 -1.4mm;position:relative}
.bar b{width:var(--b);height:var(--b);background:#fff;color:var(--nv);border:.65mm solid var(--nv);font-size:20pt;font-weight:900;display:flex;align-items:center;justify-content:center;flex:none;line-height:1;padding-top:.8mm}
.bar h2{font-size:17pt;font-weight:850;letter-spacing:.1pt;line-height:1;white-space:nowrap;margin-left:2.4mm}
.ej{font-style:normal;position:absolute;right:2.6mm;top:50%;transform:translateY(-50%);background:#fff;color:#C8102E;font-size:13pt;font-weight:850;line-height:1;padding:.9mm 1.8mm .7mm}
.dos{display:grid;gap:3.6mm;flex:none}.f1{grid-template-columns:112mm minmax(0,1fr)}.f3{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
.r,.lab{display:grid;grid-template-columns:5.8mm minmax(0,1fr) 31mm;column-gap:var(--g);align-items:center}
.f1 .r,.f1 .lab{grid-template-columns:5mm minmax(0,1fr) 25.4mm}
.f1 .lab .q,.f3 .q{white-space:nowrap}
.r.ye,.lab.ye{grid-template-columns:5.8mm minmax(0,1fr) 31mm 10.4mm}
.r{margin-top:var(--g)}
.r>i{font-style:normal;font-size:13.4pt;font-weight:750;text-align:center;letter-spacing:-.4pt}
.lab{height:6.3mm;align-items:end;font-size:14.4pt;font-stretch:94%;font-weight:700;line-height:5.1mm;white-space:nowrap;color:var(--nv)}
.f1 .lab{font-size:13.6pt;font-stretch:84%}
.lab u{text-decoration:none;padding-left:.6mm}.lab u+u{padding:0;text-align:center}.ye.lab u:nth-child(4){font-size:13pt;letter-spacing:-.3pt;display:flex;justify-content:center}
/* 1 · venta */
.v,.vl{display:grid;grid-template-columns:32.6mm minmax(0,1fr) minmax(0,1fr);column-gap:1.4mm;align-items:center}
.vl{height:6.3mm;align-items:end;font-size:14.4pt;font-weight:700;line-height:5.1mm;color:var(--nv)}.vl u{text-decoration:none;padding-left:1mm}
.v{flex:1;margin-top:1mm;align-items:stretch}.v em{font-style:normal;font-size:16.4pt;font-weight:800;line-height:6.2mm;padding-left:1mm;color:var(--nv);align-self:center}
.v .w{height:auto}.v .w s{font-size:14.4pt}
/* 3 · proveedores: el nombre a todo el ancho; en cada renglón, de dónde salió la plata */
.pv .r{grid-template-columns:7mm minmax(0,1fr) 30mm 21.2mm 28.8mm 17.6mm}
.pv .bar{display:grid;grid-template-columns:auto minmax(0,1fr) 30mm 69.6mm;column-gap:1mm;padding-right:1.4mm}
.pv .bar u{text-decoration:none;font-size:14.4pt;font-stretch:94%;font-weight:700;text-align:center;line-height:1;white-space:nowrap}
.pv .r>i{font-size:14pt}
.op{padding:0 0 0 1.1mm}
.op span{display:flex;align-items:center;gap:1.2mm;font-size:11.8pt;font-stretch:74%;font-weight:700;line-height:1;white-space:nowrap;position:relative}
.op span::before{content:"";width:5.3mm;height:5.3mm;border:.46mm solid var(--nv);background:#fff;flex:none}
.op svg{left:-.2mm!important;top:-1.9mm!important;margin:0!important;width:7.4mm!important;height:7.4mm!important}
.pie{flex:none;font-size:12.6pt;font-weight:550;line-height:1;display:flex;justify-content:space-between;align-items:center;height:4.8mm;white-space:nowrap}
.pie span{display:flex;align-items:center;gap:2mm}.pie span::after{content:"";width:4.8mm;height:4.8mm;border:.4mm solid var(--nv);background:#fff}
.k{font-family:Cb;font-size:20.5pt;color:#1B3FA8;position:absolute;left:2.4mm;top:50%;line-height:1;white-space:nowrap;font-weight:400;transform:translateY(-47%) rotate(var(--ro,0deg));transform-origin:left}
.a .k{left:9.4mm}.f1 .r .a .k{left:8.4mm}.v .k{left:10mm;font-size:24pt}.fe .k{left:0;right:0;font-size:27pt}
.w svg{position:absolute;left:50%;top:50%;width:7mm;height:7mm;margin:-3.6mm 0 0 -3.4mm}
'''
OK='<svg viewBox="0 0 24 24" fill="none" stroke="#1B3FA8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13.4c1.900 1.700 3.200 3.600 4.400 6C11 13 14.800 7.600 21 3.200"/></svg>'
n=0
def w(c='',k='',s=False):
    global n;n+=1
    t=OK if k=='si' else f'<span class="k" style="--ro:{[-.7,.4,-.3,.6,-.5,.2][n%6]}deg">{k}</span>' if k else ''
    return f'<div class="w {c}">{"<s>S/</s>" if s else ""}{t}</div>'
def lista(m,D,ye):
    o=''
    for i in range(1,m+1):
        d=list(D[i-1])+['']*3 if i<=len(D) else ['']*3
        o+=f'<div class="r{" ye" if ye else ""}"><i>{i}</i>{w("",d[0])}{w("a",d[1],True)}{w("",d[2]) if ye else ""}</div>'
    return o
def provs(D):
    o=''
    for i in range(1,PROV+1):
        d=list(D[i-1]) if i<=len(D) else ['','','']
        ops=''.join(f'<div class="w op"><span>{OK if d[2]==q else ""}{t}</span></div>' for q,t in (('caja','Mi caja'),('central','Caja central'),('yape','Yape')))
        o+=f'<div class="r"><i>{i}</i>{w("",d[0])}{w("a",d[1],True)}{ops}</div>'
    return o
lab=lambda t,ye=False:f'<div class="lab{" ye" if ye else ""}"><i></i><u class="q">{t}</u><u>¿Cuánto?</u>{"<u>Yape</u>" if ye else ""}</div>'
bar=lambda k,t,x='':f'<div class="bar"><b>{k}</b><h2>{t}</h2>{x}</div>'
def pagina(E={}):
    v=E.get('v',['']*4);f=E.get('f',['']*3)
    vb=lambda t,a,b:f'<div class="v"><em>{t}</em>{w("a",a,True)}{w("a",b,True)}</div>'
    return f'''<!doctype html><html lang="es"><meta charset="utf-8"><title>Hoja del día</title><style>{CSS}</style><body><div class="pg">
<div class="top"><img src="data:image/png;base64,{LG}" alt=""><div><h1>HOJA DEL DÍA</h1><p>Anota al momento, no al final del día.</p></div>
<div class="fe"><div>Día{w("",f[0])}</div><div>Mes{w("",f[1])}</div><div>Año{w("an",f[2])}</div></div></div>
<div class="dos f1"><div class="sec">{bar(1,"VENTA",'<em class="ej">EJEMPLO</em>' if E else "")}<div class="vl"><i></i><u>Efectivo</u><u>Yape</u></div>{vb("Venta<br>del día",v[0],v[1])}{vb("Venta<br>de la tarde",v[2],v[3])}</div>
<div class="sec">{bar(2,"RETIROS")}{lab("¿Quién y para qué?")}{lista(RET,E.get("r",[]),False)}</div></div>
<div class="sec pv"><div class="bar"><b>3</b><h2>PROVEEDORES</h2><u>¿Cuánto?</u><u>¿De dónde salió la plata?</u></div>{provs(E.get("p",[]))}</div>
<div class="dos f3"><div class="sec">{bar(4,"FIADOS")}{lab("¿Quién se llevó?")}{lista(FIA,E.get("q",[]),False)}</div>
<div class="sec">{bar(5,"PAGARON SU FIADO")}{lab("¿Quién pagó?",True)}{lista(PAG,E.get("g",[]),True)}</div></div>
<div class="pie"><p><b>Proveedores:</b> marca una sola casilla y engrapa la boleta atrás.</p><span>Ya está en el sistema</span></div></div></body></html>'''
EJ=dict(f=['28','12','26'],v=['850.00','320.00','1,240.50','510.00'],r=[('Papá, al banco','500'),('Pasaje','12'),('Bolsas','18.50')],
 p=[('Panadería La Espiga','35','caja'),('Distribuidora El Sol SAC','246.10','caja'),('Quesos y yogurt Santa Rosa','120','central'),('Huevos de la granja','310','central'),('Especias y condimentos','98.50','yape'),('Agua de mesa','60','caja'),('Abarrotes Los Andes','842.20','caja')],
 q=[('Sra. Carmen','15.40'),('Luis del taller','8')],g=[('Don Pedro','20'),('Rosita','35','si')])
open('hoja.html','w').write(pagina());open('ejemplo.html','w').write(pagina(EJ))
