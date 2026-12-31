# cartulina echada: PDF de 12 hojas A4 paradas (6 por cartulina) y la foto de cómo van pegadas. Uso: python3 hojas6.py pdf | foto
import sys;from PIL import Image,ImageDraw,ImageFont,ImageFilter
Image.MAX_IMAGE_PIXELS=None;F='/home/claude/work/logo/gf/ofl/figtree/Figtree[wght].ttf'
def fu(px,w): f=ImageFont.truetype(F,int(px));f.set_variation_by_axes([w]);return f
def parte(q,W,H): im=Image.open(q).convert('RGB');w,h=im.width/3,im.height/2;return [im.crop((round(c*w),round(r*h),round((c+1)*w),round((r+1)*h))).resize((W,H),Image.LANCZOS) for r in range(2) for c in range(3)]
if sys.argv[1]=='pdf':
    P=sum([parte(f'b{q}.png',2480,3508) for q in 'AB'],[]);n='env/Remate cartulina llena 12 hojas.pdf';P[0].save(n,'PDF',resolution=2480/210*25.4,save_all=True,append_images=P[1:],quality=90);print(n,len(P),P[0].size)
else:
    k=3.;mm=lambda v:round(v*k);w,h=mm(210),mm(297);X0=90;alto=150+70+mm(500)+mm(94)+60;o=Image.new('RGB',(mm(650)+2*X0,alto*2+10),'#DAD5CC')
    for i,q in enumerate('AB'):
        d=ImageDraw.Draw(o);Y=i*alto+190;pw,ph=mm(650),mm(500);x0=X0+(pw-3*w)//2;L=parte(f'f{q}.png',w*2,h*2)
        d.text((X0,Y-118),f'Cartulina {i+1}, echada',font=fu(58,800),fill='#1d1d1f',anchor='lm')
        a=[mm(v) for v in (3.4,3,3.4,5)];H=Image.new('RGB',(3*w,2*h),'white')
        for j,t in enumerate(L): t=t.resize((w,h),Image.LANCZOS);x,y=(j%3)*w,(j//3)*h;H.paste(t.crop((a[0],a[1],w-a[2],h-a[3])),(x+a[0],y+a[1]))      # el filito que la impresora no pinta
        f=Image.new('RGB',(3*w,2*h-ph),'#DE9C98');fd=ImageDraw.Draw(f);[fd.line((j*w,0,j*w,2*h),fill='#EFE9E1',width=mm(6.8)) for j in (1,2)];o.paste(f,(x0,Y+ph))              # lo que se dobla hacia atrás
        m=Image.new('L',o.size,0);ImageDraw.Draw(m).rectangle((X0,Y+10,X0+pw,Y+ph+8),fill=105);o.paste(Image.new('RGB',o.size,'#2e2620'),(0,0),m.filter(ImageFilter.GaussianBlur(12)));d=ImageDraw.Draw(o);d.rectangle((X0,Y,X0+pw,Y+ph),fill='#F6F3EC');o.paste(H.crop((0,0,3*w,ph)),(x0,Y));d=ImageDraw.Draw(o)
        for j in range(6):
            x,y=x0+(j%3)*w+w/2,(Y-44 if j<3 else Y+ph+mm(94)-50);d.ellipse((x-34,y-34,x+34,y+34),fill='#111',outline='white',width=5);d.text((x,y),str(i*6+j+1),font=fu(42,850),fill='white',anchor='mm')
        d.text((o.width/2,Y+ph+mm(30)),'Esta parte de abajo se dobla hacia atrás de la cartulina',font=fu(50,800),fill='#1d1d1f',anchor='mm')
    o.save('env/Como llenar la cartulina.jpg',quality=91);print(o.size)
