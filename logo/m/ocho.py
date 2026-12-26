from lam import hoja
N='/home/claude/work/logo/n/fin/';M='/home/claude/work/logo/m/fin/'
# recorte de cada letrero: (arriba en px de la foto a 716 de ancho)
T={1:-48,2:-48,3:-22,4:-24,5:-12,6:-14,7:-46,8:-54}
f='<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;background:#fff">'
for n in range(1,9): f+=f'<div style="position:relative;height:330px;overflow:hidden"><img src="file://{N if n<6 else M}calle{n}.jpg" style="position:absolute;left:0;top:{T[n]}px;width:716px;height:786px"><b style="position:absolute;left:14px;bottom:4px;font-size:46px;font-weight:800;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.75)">{n}</b></div>'
open('l9.html','w').write(hoja(f+'</div>'))
