# hoja de letras: "Don Lucho" en cada fuente
import sys,glob,os
sys.path.insert(0,'/home/claude/work/logo')
from fontTools.ttLib import TTFont
def hoja(fs,out,txt='Don Lucho',cols=5):
    css='';h=''
    for i,f in enumerate(fs):
        fam=f.split(':')[0];ex=f.split(':')[1] if ':' in f else ''
        c=glob.glob(f'/home/claude/work/logo/gf/*/{fam}/*.ttf')
        if not c: print('falta',f);continue
        # preferir Bold si es estática
        b=[p for p in c if 'Black' in p or 'Bold' in p] if '[' not in ''.join(c) else [p for p in c if '[' in p]
        it=[p for p in b if 'Italic' in p] if ex=='i' else [p for p in b if 'Italic' not in p]
        p=(it or b or c)[0]
        w='900' if '[' in p else 'normal'
        css+=f"@font-face{{font-family:f{i};src:url('file://{p}');font-weight:1 1000}}"
        h+=f'<div class=c><i>{i} {os.path.basename(p)[:34]}</i><b style="font-family:f{i};font-weight:{w}">{txt}</b></div>'
    open(out,'w').write(f'<meta charset=utf8><style>{css}body{{margin:0;font:12px Arial;background:#fff}}.g{{display:grid;grid-template-columns:repeat({cols},1fr)}}.c{{border:1px solid #ddd;padding:8px 10px;height:92px;overflow:hidden}}.c i{{display:block;color:#888;font-style:normal;font-size:11px}}.c b{{font-size:58px;line-height:76px;white-space:nowrap}}</style><div class=g>{h}</div>')
if __name__=='__main__': hoja(sys.argv[2:],sys.argv[1])
