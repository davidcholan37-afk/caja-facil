from marca3d import *
FF="@font-face{font-family:Fg;src:url('file:///home/claude/work/logo/gf/ofl/figtree/Figtree[wght].ttf');font-weight:300 900}"
def hoja(c): return f'<meta charset=utf8><style>{FF}*{{box-sizing:border-box;margin:0}}body{{font-family:Fg;background:#fff;width:1440px;color:#1b1f27}}img{{display:block}}</style>'+c
NOM={7:'Logo 7 con canasta',2:'Logo 2 con bolsa'}
for n in (7,2):
    if os.path.exists(f'calle{n}b.png'): cv2.imwrite(f'fin_calle{n}.jpg',cv2.imread(f'calle{n}b.png'),[1,93])
    open(f'l{n}.html','w').write(hoja(f'<img src="fin_calle{n}.jpg" style="width:1440px;height:1580px"><div style="height:570px;position:relative"><p style="position:absolute;left:40px;top:24px;font-size:34px;font-weight:700">{NOM[n]}</p><div style="position:absolute;left:0;right:0;top:{104 if n==7 else 102}px;width:{1240 if n==7 else 1130}px;margin:0 auto">{dib(marca(n),2,ex="width=100% style=display:block")}</div></div><img src="caja{n}.png" style="width:1440px;height:1080px">'))

if os.path.exists('bolsa7.npz'):
    f=''
    for et,n,fi,w,h_ in (('7A','7','canasta',1130,450),('7B','7','bolsa7',1110,490),('2A','2','bolsa',1060,470),('2B','2','canasta',1090,460)):
        f+=f'<div style="position:relative;height:{h_}px;display:flex;align-items:center;justify-content:flex-end;padding-right:70px;{"" if et=="7A" else "border-top:2px solid #E3E7EE"}"><b style="position:absolute;left:44px;top:50%;margin-top:-34px;font-size:56px;line-height:68px;font-weight:800;color:#1b1f27">{et}</b><div style="width:{w}px">{dib(marca(int(n),fi),2,ex="width=100% style=display:block")}</div></div>'
    open('l4.html','w').write(hoja(f))
