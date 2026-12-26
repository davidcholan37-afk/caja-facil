from aprieta import *
FS=[('leaguespartan',{'wght':900},.6),('jost',{'wght':900},.8),('outfit',{'wght':900},1),('urbanist',{'wght':900},1),('ofl/poppins/Poppins-Black.ttf',{},.4),('sora',{'wght':800},1.4),('lexend',{'wght':900},.4),('kumbhsans',{'wght':900},1),('ofl/montserrat/Montserrat[wght].ttf',{'wght':900},.5),('passionone',{},.6),('changaone',{},.6),('carterone',{},.4),('lemon',{},0),('fugazone',{},.4),('squadaone',{},1.4),('ofl/archivo/Archivo[wdth,wght].ttf',{'wght':900,'wdth':100},1),('ofl/archivo/Archivo[wdth,wght].ttf',{'wght':900,'wdth':75},1.4),('antonsc',{},.6),('anton',{},.8),('leaguegothic',{'wdth':100},1.6),('familjengrotesk',{'wght':700},4),('bricolagegrotesque',{'wght':800},1.2),('hankengrotesk',{'wght':900},.8),('baloo2',{'wght':800},2),('fredoka',{'wght':700},2),('dynapuff',{'wght':700},1),('museomoderno',{'wght':900},.6),('signika',{'wght':700},3),('kanit',{},0),('ofl/mitr/Mitr-Bold.ttf',{},1),('ofl/prompt/Prompt-Black.ttf',{},.6),('russoone',{},1),('krona one'.replace(' ',''),{},1.6),('rubikone',{},0),('ofl/rubik/Rubik[wght].ttf',{'wght':900},.8),('sofiasansextracondensed',{'wght':900},2)]
h=''
for nom,ej,g in FS:
    try: F=fuente(nom,**ej)
    except Exception as e: print('falla',nom,e);continue
    a=junta(F,'Don Lucho',1.6+2*g,esp=22)
    pl=Plancha(-20,-45,820,150,6);m=pon(pl,F,a);m=pl.engorda(m,g);m=pl.redondea(m,.9,.9)
    x0,y0,x1,y1=hueco(m)
    h+=f'<div style="padding:4px 10px"><small style="display:block">{nom.split("/")[-1]} {ej} +{g}</small>'+svg(P(pl.trazo(m,.09),'#C8102E'),-10,-25,x1/6-12,125,ex='style="height:96px;display:block"')+'</div>'
open('t5.html','w').write('<meta charset=utf8><body style="margin:0;background:#fff;display:grid;grid-template-columns:repeat(4,1fr);font:11px Arial">'+h)
