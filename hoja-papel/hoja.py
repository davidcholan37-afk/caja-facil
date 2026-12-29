# Hoja del día (A4) para anotar en papel lo que después se pasa a la caja.
# Uso: python3 hoja.py  ->  hoja.html (en blanco) y ejemplo.html (llenada a mano, con datos inventados)
# 28 dic 2026: Proveedores en una sola lista, con de dónde sale la plata como en el sistema (mi caja, caja central o Yape).
import base64
F=lambda p:base64.b64encode(open(p,'rb').read()).decode()
R='/home/claude/work/lt/fonts/'
FT='@font-face{font-family:Ar;src:url(data:font/woff2;base64,'+F(R+'archivo.woff2')+') format("woff2");font-weight:100 900;font-stretch:62% 125%}@font-face{font-family:Cb;src:url(data:font/woff2;base64,'+F(R+'caveatbrush.woff2')+') format("woff2")}'
LG=F('logo.png')
RET,PROV,FIA,PAG=6,16,6,5
CSS=FT+'''
@page{size:210mm 297mm;margin:0}
:root{--nv:#0B2F5E;--ti:#D5E3F2;--li:#5F86AF;--tx:#0A1B33;--h:8.42mm;--g:1mm;--b:8.7mm}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:210mm;height:297mm;background:#fff}
body{font-family:Ar,Arial,sans-serif;color:var(--tx);-webkit-print-color-adjust:exact;print-color-adjust:exact;position:relative}
.pg{position:absolute;inset:8mm;display:flex;flex-direction:column}
.top{display:flex;align-items:center;height:18mm;margin-bottom:2.4mm;flex:none}
.top img{height:14.4mm;display:block;margin-right:5.5mm}
.top h1{font-size:30pt;font-weight:900;letter-spacing:-.5pt;line-height:.86;color:var(--nv);white-space:nowrap}
.top p{font-size:13.2pt;font-weight:550;line-height:1;margin-top:2.6mm;white-space:nowrap}
.fe{margin-left:auto;display:flex;gap:1.6mm;background:var(--ti);padding:.9mm 1.4mm 1.4mm}
.fe div{text-align:center;font-size:13.6pt;font-weight:700;line-height:5mm}
.w{background:#fff;border:.28mm solid var(--li);display:flex;align-items:center;height:var(--h);min-width:0;position:relative}
.w s{text-decoration:none;font-size:13pt;font-weight:600;color:#3F5F86;margin-left:1.4mm}
.fe .w{width:15.5mm;height:10.7mm;margin-top:0}.fe .an{width:20mm}
.sec{background:var(--ti);padding:0 1.4mm 1.4mm;display:flex;flex-direction:column}
.bar{background:var(--nv);color:#fff;height:var(--b);display:flex;align-items:center;flex:none;margin:0 -1.4mm}
.bar b{width:var(--b);height:var(--b);background:#fff;color:var(--nv);border:.65mm solid var(--nv);font-size:20pt;font-weight:900;display:flex;align-items:center;justify-content:center;flex:none;line-height:1;padding-top:.8mm}
.bar h2{font-size:16.4pt;font-weight:850;letter-spacing:.1pt;line-height:1;white-space:nowrap;margin-left:2.3mm}
.ej{font-style:normal;position:absolute;right:2.6mm;top:50%;transform:translateY(-50%);background:#fff;color:#C8102E;font-size:13pt;font-weight:850;line-height:1;padding:.9mm 1.8mm .7mm}
/* 1 · venta: una tabla de dos renglones, con «Efectivo» y «Yape» en la franja */
.vta{flex:none}
.vta .bar,.v{display:grid;grid-template-columns:62mm minmax(0,1fr) minmax(0,1fr);column-gap:3mm;align-items:center}
.vta .bar{padding-right:1.4mm;position:relative}.vta .bar>div{display:flex;align-items:center;height:100%}.vta .bar u{text-decoration:none;font-size:16.4pt;font-weight:750;padding-left:.8mm;line-height:1}
.v{margin-top:1.1mm}.v em{font-style:normal;font-size:18pt;font-weight:750;padding-left:2mm;color:var(--nv)}
.v .w{height:10.4mm}.v .w s{font-size:15pt}
.dos{display:grid;grid-template-columns:75mm minmax(0,1fr);gap:3.6mm;flex:1;margin-top:3.2mm;min-height:0}
.izq{display:flex;flex-direction:column;justify-content:space-between}
.r,.lab{display:grid;grid-template-columns:5.8mm minmax(0,1fr) 27mm;column-gap:var(--g);align-items:center}
.ye{grid-template-columns:5.8mm minmax(0,1fr) 25.6mm 10mm}
.r{margin-top:var(--g)}
.r>i{font-style:normal;font-size:13.4pt;font-weight:750;text-align:center;letter-spacing:-.4pt}
.lab{height:6.5mm;align-items:end;font-size:13.4pt;font-stretch:84%;font-weight:700;line-height:5.1mm;white-space:nowrap;color:var(--nv)}
.lab u{text-decoration:none;padding-left:.6mm}.lab u+u{padding:0;text-align:center}.ye.lab u:nth-child(4){font-size:12.8pt;letter-spacing:-.2pt;display:flex;justify-content:center}
/* 3 · proveedores: una sola lista de arriba a abajo; al lado del monto, de dónde salió la plata */
.pv{--h:10.95mm}
.pv .r,.pv .lab{grid-template-columns:6.4mm minmax(0,1fr) 29mm .8mm repeat(3,12.7mm)}
.pv .lab{font-stretch:92%;height:auto;grid-template-rows:6.6mm 9.3mm;align-items:end;font-size:14.6pt}
.pv .lab u{grid-row:2;padding-bottom:.5mm}
.pv .lab .dd{grid-row:1;grid-column:5/8;font-size:14.4pt;font-stretch:88%;text-align:center;padding:0;line-height:6mm}
.pv .lab .op{font-size:11.5pt;font-stretch:66%;font-weight:750;line-height:3.95mm;text-align:center;white-space:normal;padding:0;color:var(--tx);display:flex;align-items:center;justify-content:center;height:9.3mm;background:#fff;border:.42mm solid var(--nv);border-bottom:0;margin-bottom:-1mm;padding-bottom:.5mm}
.pv .r>i{font-size:14pt}
.pv .m{border-color:var(--nv);border-width:.42mm}
.pv .w s{font-size:14pt}
.pie{flex:none;margin-top:1.8mm;font-size:12.6pt;font-weight:550;line-height:1;display:flex;justify-content:space-between;align-items:center;height:5mm;white-space:nowrap}
.pie span{display:flex;align-items:center;gap:2mm}.pie span::after{content:"";width:5mm;height:5mm;border:.4mm solid var(--nv);background:#fff}
.k{font-family:Cb;font-size:20.5pt;color:#1B3FA8;position:absolute;left:2.2mm;top:50%;line-height:1;white-space:nowrap;font-weight:400;transform:translateY(-47%) rotate(var(--ro,0deg));transform-origin:left}
.a .k{left:9mm}.v .k{left:12mm;font-size:25pt}.fe .k{left:0;right:0;font-size:27pt}.pv .k{font-size:22.5pt}
.w svg{position:absolute;left:50%;top:50%;width:7mm;height:7mm;margin:-3.6mm 0 0 -3.4mm}.pv .w svg{width:8.4mm;height:8.4mm;margin:-4.3mm 0 0 -4mm}
'''
OK='<svg viewBox="0 0 24 24" fill="none" stroke="#1B3FA8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13.4c1.900 1.700 3.200 3.600 4.400 6C11 13 14.800 7.600 21 3.200"/></svg>'
n=0
def w(c='',k='',s=False):
    global n;n+=1
    t=OK if k=='si' else f'<span class="k" style="--ro:{[-1.2,.6,-.5,1.1,-.8,.3][n%6]}deg">{k}</span>' if k else ''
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
        o+=f'<div class="r"><i>{i}</i>{w("",d[0])}{w("a",d[1],True)}<b></b>{"".join(w("m","si" if d[2]==q else "") for q in ("caja","central","yape"))}</div>'
    return o
lab=lambda t,ye=False:f'<div class="lab{" ye" if ye else ""}"><i></i><u>{t}</u><u>¿Cuánto?</u>{"<u>Yape</u>" if ye else ""}</div>'
bar=lambda k,t,x='':f'<div class="bar"><b>{k}</b><h2>{t}</h2>{x}</div>'
def pagina(E={}):
    v=E.get('v',['']*4);f=E.get('f',['']*3)
    vb=lambda t,a,b:f'<div class="v"><em>{t}</em>{w("a",a,True)}{w("a",b,True)}</div>'
    return f'''<!doctype html><html lang="es"><meta charset="utf-8"><title>Hoja del día</title><style>{CSS}</style><body><div class="pg">
<div class="top"><img src="data:image/png;base64,{LG}" alt=""><div><h1>HOJA DEL DÍA</h1><p>Anota al momento, no al final del día.</p></div>
<div class="fe"><div>Día{w("",f[0])}</div><div>Mes{w("",f[1])}</div><div>Año{w("an",f[2])}</div></div></div>
<div class="sec vta"><div class="bar"><div><b>1</b><h2>VENTA</h2></div><u>Efectivo</u><u>Yape</u>{'<em class="ej">EJEMPLO</em>' if E else ""}</div>{vb("Venta del día",v[0],v[1])}{vb("Venta de la tarde",v[2],v[3])}</div>
<div class="dos"><div class="izq">
<div class="sec">{bar(2,"RETIROS")}{lab("¿Quién y para qué?")}{lista(RET,E.get("r",[]),False)}</div>
<div class="sec">{bar(4,"FIADOS")}{lab("¿Quién se llevó?")}{lista(FIA,E.get("q",[]),False)}</div>
<div class="sec">{bar(5,"PAGARON SU FIADO")}{lab("¿Quién?",True)}{lista(PAG,E.get("g",[]),True)}</div></div>
<div class="sec pv">{bar(3,"PROVEEDORES")}<div class="lab"><span class="dd">¿De dónde salió?</span><u style="grid-column:2">¿A quién?</u><u style="grid-column:3">¿Cuánto?</u><u class="op" style="grid-column:5">Mi<br>caja</u><u class="op" style="grid-column:6">Caja<br>central</u><u class="op" style="grid-column:7">Yape</u></div>{provs(E.get("p",[]))}</div></div>
<div class="pie"><p><b>Proveedores:</b> marca una sola casilla y engrapa la boleta atrás.</p><span>Ya está en el sistema</span></div></div></body></html>'''
EJ=dict(f=['28','12','26'],v=['850.00','320.00','1,240.50','510.00'],r=[('Papá, banco','500'),('Pasaje','12'),('Bolsas','18.50')],
 p=[('Pan','35','caja'),('Gaseosas','246.10','caja'),('Queso','120','central'),('Yogurt','98.50','yape'),('Huevos','310','central'),('Agua','60','caja'),('Pollo','180','caja')],
 q=[('Sra. Carmen','15.40'),('Luis, taller','8')],g=[('Pedro','20'),('Rosita','35','si')])
open('hoja.html','w').write(pagina());open('ejemplo.html','w').write(pagina(EJ))
