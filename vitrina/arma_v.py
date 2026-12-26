# afiche del sorteo a la medida de la vitrina de la NCR (354.4 × 436 → 1240 × 1525.6)
import json,sys
t=json.load(open('/home/claude/work/afs/trazos.json'))
G='/usr/share/fonts/truetype/google-fonts/'
W,H=1240,1525.6
Y1,Y2,Y3=1041,1160,1344      # fecha, compra y franja
html=f'''<!doctype html><html lang="es"><meta charset="utf-8"><title>Afiche del sorteo · vitrina</title><style>
@font-face{{font-family:Mo;src:url("file://{G}ofl/montserrat/Montserrat[wght].ttf");font-weight:100 900}}
@font-face{{font-family:Mo;font-style:italic;src:url("file://{G}ofl/montserrat/Montserrat-Italic[wght].ttf");font-weight:100 900}}
@font-face{{font-family:An;src:url("file://{G}ofl/anton/Anton-Regular.ttf")}}
@font-face{{font-family:Ar;src:url("file:///home/claude/caja-facil/fonts/archivo.woff2");font-weight:100 900;font-stretch:62% 125%}}
@font-face{{font-family:Lo;font-style:italic;src:url("file://{G}Lora-Italic-Variable.ttf");font-weight:400 700}}
*{{box-sizing:border-box;margin:0;padding:0}}body{{width:{W}px;height:{H}px;background:#7a0209;position:relative;overflow:hidden}}
svg{{position:absolute;left:0;top:0;display:block}}text{{font-family:Mo}}
</style><body><svg id="s" width="{W}" height="{H}" viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg">
<image href="escena_v.png" width="1240" height="1049"/>
<g id="tit">
 <g fill="#3d0004" opacity=".55" transform="translate(3 5)"><use href="#gran"/><use href="#gana"/></g>
 <g fill="#46000a"><g transform="translate(5 7)"><use href="#can"/></g></g>
 <g fill="#fff"><path id="gran" d="{t['gran']}" fill-rule="evenodd" transform="translate(-85 -99) scale(1.33)"/></g>
 <g fill="#FFE500"><text id="gana" x="620" y="221" text-anchor="middle" font-size="60" font-weight="900" font-style="italic">de</text></g>
 <g fill="#FFE500"><g id="can"><text id="cn" style="font-family:Ar;font-stretch:extra-condensed" font-size="270" font-weight="900" x="0" y="0">CANASTAS</text></g></g>
</g>
<image id="gorro" href="../gorro.png" width="230" height="180"/>
<g id="cin2" font-weight="900" font-style="italic" style="font-feature-settings:'case' 1"><text id="sor" x="0" y="0" font-size="86"><tspan fill="#fff" letter-spacing="5">¡</tspan><tspan fill="#fff">Y </tspan><tspan fill="#FFE500">MÁS</tspan><tspan fill="#fff"> SORPRESAS!</tspan></text></g>
<g id="fecha"><rect x="0" y="{Y1}" width="{W}" height="{Y2-Y1}" fill="#FFE500"/>
 <g id="dia2"><text id="dia" style="font-family:An" font-size="80" fill="#A50014" letter-spacing="1.5" x="0" y="0">MARTES 29 DE DICIEMBRE</text></g>
 <rect x="853" y="{Y1+20}" width="6" height="{Y2-Y1-40}" fill="#A50014"/>
 <g id="hor"><text id="ho" style="font-family:An" font-size="80" fill="#A50014" letter-spacing="1.5" x="0" y="0">5:00 P. M.</text></g></g>
<g id="como"><rect x="0" y="{Y2}" width="{W}" height="{Y3-Y2}" fill="#fff"/>
 <text id="cta" x="620" y="{Y2+73}" text-anchor="middle" font-size="77" font-weight="900" fill="#D0021B" letter-spacing="-1.6">Compra y pide aquí tu ticket</text>
 <text id="chi" x="620" y="{Y2+127}" text-anchor="middle" font-size="45" font-weight="800" fill="#2a0a0c" letter-spacing="-.5">Cada persona puede ganar una sola vez.</text>
 <text id="chx" x="620" y="{Y2+166}" text-anchor="middle" font-size="31" font-weight="650" fill="#2a0a0c">Tickets limitados. Imagen referencial.</text></g>
<g id="franja"><rect x="0" y="{Y3}" width="{W}" height="{H-Y3}" fill="#E2001A"/><rect x="0" y="{Y3}" width="{W}" height="9" fill="#FFE500"/>
 <path d="{t['logo']}" fill="#fff" fill-rule="evenodd" transform="translate(46 {Y3+38}) scale(1.13) translate(-294 -8)"/>
 <text x="203" y="{Y3+61}" font-size="35" font-weight="800" font-style="italic" fill="#fff" letter-spacing="2.4">MINIMARKET</text>
 <text id="dl" x="196" y="{Y3+144}" font-size="101" font-weight="900" font-style="italic" fill="#FFE500" letter-spacing="-.7">Don Lucho</text>
 <rect x="805" y="{Y3+40}" width="3" height="{H-Y3-72}" fill="#fff" opacity=".5"/>
 <g style="font-family:Lo;font-style:italic" font-weight="700" fill="#fff" text-anchor="middle"><text x="1022" y="{Y3+65}" style="font-family:Lo" font-size="53">“Dios ama al</text><text x="1022" y="{Y3+113}" style="font-family:Lo" font-size="53">dador alegre”</text></g>
 <text x="1022" y="{Y3+158}" text-anchor="middle" font-weight="800" font-size="31" fill="#FFE500">2 Corintios 9:7</text>
</g></svg>
<script>
const $=i=>document.getElementById(i);
function caja(id,g,x,y,w,h,ref){{const c=document.createElement('canvas').getContext('2d'),t=$(id),cs=getComputedStyle(t);c.font=`${{cs.fontStyle}} ${{cs.fontWeight}} ${{cs.fontSize}} ${{cs.fontFamily}}`;c.letterSpacing=cs.letterSpacing;c.fontStretch=cs.fontStretch==='62.5%'?'extra-condensed':'normal';const m=c.measureText(t.textContent),r=c.measureText(ref||'N');
 const sx=w/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),sy=h/r.actualBoundingBoxAscent;$(g).setAttribute('transform',`translate(${{x+m.actualBoundingBoxLeft*sx}} ${{y}}) scale(${{sx}} ${{sy}})`);return [sx,sy].map(v=>+v.toFixed(3))}}
document.fonts.load('900 italic 80px Mo').then(()=>Promise.all([document.fonts.load('80px An'),document.fonts.load('900 80px Ar'),document.fonts.load('800 30px Mo'),document.fonts.load('italic 700 40px Lo'),document.fonts.ready])).then(()=>{{
 const o={{}};
 o.can=caja('cn','can',112,424,1012,190,'N');
 $('gorro').setAttribute('transform','translate(944 163) scale(.93)');
 o.sor=caja('sor','cin2',164,1015.5,912,53,'N');
 o.dia=caja('dia','dia2',36,{Y2-19.5},790,80,'N');o.hor=caja('ho','hor',886,{Y2-19.5},318,80,'5');
 for(const i of ['cta','chi','chx','dl'])o[i]=Math.round($(i).getBBox().width);
 window.LISTO=o}});
</script></body></html>'''
open('/home/claude/work/afs/vit/afiche_v.html','w').write(html)
