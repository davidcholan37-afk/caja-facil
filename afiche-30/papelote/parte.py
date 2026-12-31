# parte el letrero en 8 hojas A4 echadas (283 × 196 mm de dibujo y 7 mm de borde blanco para cortar) y arma la foto de cómo se pega
# Uso: python3 parte.py entero.png salida.pdf        |   python3 parte.py mapa entero.png mapa.jpg
import sys,os
Z=float(os.environ.get('ESCALA','1'));PAP=[float(v) for v in os.environ.get('PAP','61x86').split('x')]     # tamaño del dibujo y de la cartulina
from PIL import Image,ImageDraw,ImageFont,ImageFilter
Image.MAX_IMAGE_PIXELS=None;F='/home/claude/work/logo/gf/ofl/figtree/Figtree[wght].ttf'
def fu(px,w): f=ImageFont.truetype(F,int(px));f.set_variation_by_axes([w]);return f
NOM=['arriba, izquierda','arriba, derecha','2.ª fila, izquierda','2.ª fila, derecha','3.ª fila, izquierda','3.ª fila, derecha','abajo, izquierda','abajo, derecha']
def trozos(im):
    W,H=im.size;xs=[0,W//2,W];ys=[round(H*i/4) for i in range(5)];return [im.crop((xs[c],ys[r],xs[c+1],ys[r+1])) for r in range(4) for c in range(2)]
if sys.argv[1]!='mapa':
    im=Image.open(sys.argv[1]).convert('RGB');k=(im.width/2)/283/Z;P=[]
    for i,t in enumerate(trozos(im)):
        p=Image.new('RGB',(round(297*k),round(210*k)),'white');t=t.resize((round(283*Z*k),round(196*Z*k)),Image.LANCZOS);p.paste(t,(round(7*k),round(7*k)));d=ImageDraw.Draw(p);x0,y0=round(7*k)-2,round(7*k)-2;d.rectangle((x0,y0,x0+t.width+3,y0+t.height+3),outline='#8f8f8f',width=2);d.text((round(8*k),round(5.3*k)),f'HOJA {i+1} de 8  ·  {NOM[i]}  ·  corta el borde blanco',font=fu(2.7*k,700),fill='#444',anchor='ls');P.append(p)
    P=P[:int(sys.argv[3])] if len(sys.argv)>3 else P;P[0].save(sys.argv[2],'PDF',resolution=k*25.4,save_all=True,append_images=P[1:],quality=92);print(len(P),P[0].size,'%.0f puntos por pulgada'%(k*25.4))
else:
    im=Image.open(sys.argv[2]).convert('RGB');W,H=1700,1560;o=Image.new('RGB',(W,H),'#E7E3DC');d=ImageDraw.Draw(o)
    def hoja(t,x,y,w,h,s=26):
        global o,d
        m=Image.new('L',o.size,0);ImageDraw.Draw(m).rectangle((x,y+10,x+w,y+h+10),fill=96);m=m.filter(ImageFilter.GaussianBlur(s/2));o.paste(Image.new('RGB',o.size,'#3a2f22'),(0,0),m);o.paste(t.resize((w,h),Image.LANCZOS),(x,y));d=ImageDraw.Draw(o)
    pw,ph=930,round(930*PAP[1]/PAP[0]);x0,y0=56,56;pap=Image.new('RGB',(pw,ph),'#fdfdfb');hoja(pap,x0,y0,pw,ph);aw=round(pw*56.6*Z/PAP[0]);ah=round(aw*im.height/im.width);o.paste(im.resize((aw,ah),Image.LANCZOS),(x0+(pw-aw)//2,y0+(ph-ah)//2))
    d.text((x0+pw/2,y0+ph+72),'Así queda en '+os.environ.get('QUE','el papelote'),font=fu(44,760),fill='#1d1d1f',anchor='mm')
    T=trozos(im);tw=286;th=round(tw*196/283);gx,gy=34,64;X0=1062;Y0=150
    d.text((X0+tw+gx/2,92),'Cómo van las 8 hojas',font=fu(44,760),fill='#1d1d1f',anchor='mm')
    for i,t in enumerate(T):
        x=X0+(i%2)*(tw+gx);y=Y0+(i//2)*(th+gy+16);b=Image.new('RGB',(tw,round(tw*210/297)),'white');e=tw/297;b.paste(t.resize((round(283*Z*e),round(196*Z*e)),Image.LANCZOS),(round(7*e),round(7*e)));hoja(b,x,y,tw,b.height,14);d.ellipse((x+tw/2-24,y+b.height-12,x+tw/2+24,y+b.height+36),fill='#1F5FAD',outline='white',width=4);d.text((x+tw/2,y+b.height+12),str(i+1),font=fu(32,800),fill='white',anchor='mm')
    y=Y0+4*(th+gy+16)+8;[d.text((X0+tw+gx/2,y+i*42),s,font=fu(33,600),fill='#4d4a45',anchor='mm') for i,s in enumerate(('Corta el borde blanco','y pégalas bien juntas, en este orden'))];o.save(sys.argv[3],quality=93);print(o.size)
