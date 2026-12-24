# Cambia «:has(…)» por marcas que pone el código (misma fuerza), solo donde un cambio chico obligaba a recalcular toda la pantalla
from reglas import *
ruta='/home/claude/caja-facil/src/style.css'; src,L=reglas(ruta)
M=[('.cart-in:has(.paper.done)','.cart-in.fin:not(._)',14),
('.lines:has(.ln)','.lines.hay',9),('.lines:has(> .cart-empty)','.lines:not(.hay)',1),
('.tot:not(:has(.trow))','.tot.vac',1),('.tot:not(:has(.tart))','.tot.vac',1),('.bigtot:has(.tt-rd)','.bigtot.conred',1),
('.rhead:not(:has(#tks))','.rhead:where(:not(.contk)):not(#_)',1),('.cl:has(.av.none)','.cl:not(.set):not(._)',1),
('.nm:has(.lim:not(.noimg))','.nm.conimg:not(._)',1),('.trl:not(:has(.disc))','.trl:not(.condis)',2),('.pu:not(:has(small))','.pu:where(:not(.consm)):not(_)',1),
('.paybox:has(.pay2)','.paybox.conpay',1),('section.left:has(> #grid > .vit-home)','section.left.convit:not(#_)',42),
('#grid:has(> .vres)','#grid.conres',1),('#grid.scanlist:has(.vres)','#grid.scanlist.conres',1),('#grid.scanlist:has(>.prow)','#grid.scanlist.conprow',1),('#grid:has(> .vit-home)','#grid.convit',1),
('body[data-tab="venta"] #view:has(#cartbar:not([hidden]))','body[data-tab="venta"].m-barra #view:not(#_)',1),('body:has(#cartbar:not([hidden])).vit','body.m-barra:not(#_).vit',1),
('html:not([data-theme=dark]):has(body.vtk[data-tab=venta])','html:not([data-theme=dark])[data-pt=venta]:not(_._)',1),('html:not([data-theme=dark]):root:has(body[data-tab])','html:not([data-theme=dark]):root[data-pt]:not(_)',1),
('body:has(#modal:not([hidden]) .sheet.mnu)','body.m-mnu:not(#_._._)',1),
('body:has(#guia)','body:where(.m-guia):not(#_)',3),('body:has(#gucoach)','body:where(.m-coach):not(#_)',1),('body:has(#hjroot)','body:where(.m-hoja):not(#_)',1),('body[data-tab=caja]:has(.cjlu)','body[data-tab=caja].m-cjlu',1),
(':not(:has(> #pe,> .arqv,> .arqfin,> .vzbox,> .remfresh))',':where(:not(.propia)):not(#_)',99)]
n={a:0 for a,_,_ in M}; out=[];pos=0
for ln,ctx,s,a,b in L:
    if ':has(' not in s: continue
    raw=src[a:b]; nuevo=raw
    # normalizar solo para buscar: el texto del repo ya usa estas formas exactas
    for x,y,_ in M:
        k=nuevo.count(x)
        if k: n[x]+=k; nuevo=nuevo.replace(x,y)
    if nuevo!=raw:
        A=[R.fuerza(re.sub(r'\s+',' ',x.strip())) for x,_ in R.partir(re.sub(r'/\*.*?\*/','',raw,flags=re.S),',')]; B=[R.fuerza(re.sub(r'\s+',' ',x.strip())) for x,_ in R.partir(re.sub(r'/\*.*?\*/','',nuevo,flags=re.S),',')]
        assert A==B,(ln,raw[:300],nuevo[:300],A,B)
        out.append(src[pos:a]); out.append(nuevo); pos=b
out.append(src[pos:]); res=''.join(out)
for a,_,e in M: print(('ok ' if n[a]==e else '¿? '),n[a],'de',e,a)
open('/home/claude/work/vel/nuevo.css','w',encoding='utf-8').write(res)
