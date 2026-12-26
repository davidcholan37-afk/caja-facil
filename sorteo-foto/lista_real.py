# la lista privada para revisar los tickets de verdad (una hoja A4)
import json,html
J=json.load(open('real/secreto.json'));T=J['t'];F='/home/claude/caja-facil/fonts/'
fil=''.join(f'<tr><td>{n}</td><td class="k">{c}</td><td class="k g">{t}</td></tr>' for n,c,t in T);N=51
cols=''.join('<table><tr><th>N.º</th><th>Clave</th><th>Talón</th></tr>'+''.join(f'<tr><td>{n}</td><td class="k">{c}</td><td class="k">{t}</td></tr>' for n,c,t in T[i:i+N])+'</table>' for i in range(0,len(T),N))
h=f'''<!doctype html><html lang="es"><meta charset="utf-8"><title>Lista para revisar los tickets</title><style>
@font-face{{font-family:Ar;src:url("file://{F}archivo.woff2");font-weight:100 900;font-stretch:62% 125%}}@font-face{{font-family:Cm;src:url("file://{F}cajamono.woff2")}}
@page{{size:210mm 297mm;margin:0}}*{{box-sizing:border-box;margin:0;padding:0}}body{{width:210mm;height:297mm;padding:8mm 9mm 7mm;font:400 3.1mm/1.35 Ar,Arial;color:#1A1F36;-webkit-print-color-adjust:exact}}
h1{{font-weight:850;font-size:6.6mm;line-height:1.1}}.s{{font-weight:600;font-size:3.5mm;margin:1mm 0 2mm}}.av{{background:#CE0C20;color:#fff;font-weight:750;font-size:3.5mm;padding:1.5mm 2.5mm;margin-bottom:2.6mm}}
.c{{display:grid;grid-template-columns:repeat(6,1fr);gap:2.6mm}}table{{border-collapse:collapse;width:100%;align-self:start}}th{{font-weight:750;font-size:2.6mm;text-align:left;padding:0 0 .6mm .5mm;border-bottom:.35mm solid #1A1F36}}td{{height:4.32mm;font-weight:700;font-size:3.05mm;padding:0 0 0 .5mm;line-height:1;vertical-align:middle;white-space:nowrap}}tr:nth-child(odd) td{{background:#EEF1F6}}.k{{font-family:Cm;font-weight:700;font-size:3.15mm;padding-top:.35mm}}
.p{{display:grid;grid-template-columns:1fr 74mm;gap:6mm;margin-top:3mm;border-top:.35mm solid #1A1F36;padding-top:2.2mm}}h2{{font-weight:800;font-size:3.7mm;margin-bottom:.8mm}}ol{{padding-left:4.2mm}}li{{margin-bottom:.35mm}}.d{{display:grid;grid-template-columns:repeat(5,1fr);gap:1.6mm}}.d div{{font-weight:700;font-size:2.9mm}}.d i{{display:block;height:8.5mm;border:.3mm solid #1A1F36;margin-top:.8mm}}
</style><body><h1>Lista para revisar los tickets</h1><p class="s">Sorteo de canastas de {html.escape(J['tienda'])}, miércoles 30 de diciembre de 2026, 5:00 p. m. Tickets del 0001 al {T[-1][0]}.</p>
<p class="av">Guárdala tú. No la dejes en la caja: con esta lista cualquiera puede inventar un ticket.</p><div class="c">{cols}</div>
<div class="p"><div><h2>Cómo revisar al ganador</h2><ol><li>Busca su número. La clave de su parte y las letras del talón tienen que ser las de esta lista.</li><li>Junta las dos partes: el dibujo redondo y la firma o el sello tienen que calzar.</li><li>Mira su DNI: tiene que ser la persona escrita en el talón, y que no haya ganado antes.</li></ol></div>
<div><h2>¿Hasta qué número se dio?</h2><div class="d"><div>Sáb 26<i></i></div><div>Dom 27<i></i></div><div>Lun 28<i></i></div><div>Mar 29<i></i></div><div>Mié 30<i></i></div></div></div></div></body></html>'''
open('real/lista.html','w').write(h)
