from marcas import *
FF="@font-face{font-family:Fg;src:url('file:///home/claude/work/logo/gf/ofl/figtree/Figtree[wght].ttf');font-weight:300 900}"
def hoja(cuerpo): return f'<meta charset=utf8><style>{FF}*{{box-sizing:border-box;margin:0}}body{{font-family:Fg;background:#fff;width:1440px}}</style>'+cuerpo
def lamina(n):
    b=dib(marca(n,'blanco'),0,ex='style="width:100%;height:100%;display:block"');i=svg(icono(n),0,0,100,100,ex='style="width:100%;height:100%;display:block"')
    ic=f'<div style="width:220px;height:220px">{i}</div>' if n!=5 else f'<div style="width:290px;height:180px">{dib(marca(5,"uno",c="#111"),0,ex=chr(115)+"tyle=\"width:100%;height:100%;display:block\"")}</div>'
    return hoja(f'<img src="fin/calle{n}.jpg" style="display:block;width:1440px;height:1580px"><div style="display:flex;gap:12px;margin-top:12px;height:900px"><img src="fin/ncr{n}.jpg" style="width:800px;height:900px;object-fit:cover;display:block"><div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:34px 44px 50px"><p style="font-size:40px;font-weight:700;color:#1b1f27;width:100%">{n}. {NOM[n]}</p><div style="width:540px;height:300px">{b}</div>{ic}</div></div>')
if __name__=='__main__':
    for n in range(1,6): open(f'l{n}.html','w').write(lamina(n))
    f=''
    for n in range(1,6): f+=f'<div style="position:relative;height:520px;margin-bottom:10px;overflow:hidden"><img src="fin/calle{n}.jpg" style="position:absolute;left:0;top:{[0,-78,-78,-40,-62,-26][n]}px;width:1440px;height:1580px"><b style="position:absolute;left:22px;bottom:10px;font-size:58px;font-weight:800;color:#fff;text-shadow:0 2px 10px rgba(0,0,0,.6)">{n}</b></div>'
    open('l0.html','w').write(hoja(f))
