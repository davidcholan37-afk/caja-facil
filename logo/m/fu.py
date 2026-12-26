import glob,os
G='/home/claude/work/logo/gf/ofl/'
L=[('delagothicone',400),('bowlbyonesc',400),('paytoneone',400),('unbounded',900),('bricolagegrotesque',800),('gabarito',900),('lilitaone',400),('rubik',900),('bakbakone',400),('kronaone',400),('rammettoone',400),('alfaslabone',400),('titanone',400),('rowdies',700),('golostext',900),('redhatdisplay',900),('sora',800),('leaguespartan',900),('anybody',900),('poetsenone',400),('chango',400),('hankengrotesk',900),('radiocanadabig',700),('rethinksans',800)]
css='';h=''
for n,w in L:
    F=[f for f in glob.glob(G+n+'/*.ttf') if 'Italic' not in f and os.path.getsize(f)>5000]
    if not F: continue
    F.sort(key=lambda f:('[' not in f,'Bold' not in f));css+=f"@font-face{{font-family:{n};src:url('file://{F[0]}');font-weight:100 900}}"
    h+=f'<div style="background:#0B4DA2;color:#fff;padding:10px 14px;border:1px solid #fff"><small style="font:11px Arial;opacity:.7">{n}</small><div style="font:{w} 54px/1 {n};letter-spacing:-.02em;white-space:nowrap">DON LUCHO</div><div style="font:{w} 54px/1.1 {n};letter-spacing:-.03em;white-space:nowrap">Don Lucho</div></div>'
open('fu.html','w').write(f'<meta charset=utf8><style>{css}</style><body style="margin:0;display:grid;grid-template-columns:repeat(3,1fr)">{h}')
