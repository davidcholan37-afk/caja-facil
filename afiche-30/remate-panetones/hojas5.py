# hojas para pegar sin cortar: 8 paradas (cada afiche = 4 hojas, 42 x 59 cm, entra en la cartulina) y 16 echadas (cada panetón una hoja, 59 x 84 cm, directo a la pared); y la foto de cómo van
import sys;from PIL import Image,ImageDraw,ImageFont,ImageFilter
Image.MAX_IMAGE_PIXELS=None;F='/home/claude/work/logo/gf/ofl/figtree/Figtree[wght].ttf'
def fu(px,w): f=ImageFont.truetype(F,int(px));f.set_variation_by_axes([w]);return f
def parte(q,cols,fil,W,H): im=Image.open(q).convert('RGB');w,h=im.width/cols,im.height/fil;return [im.crop((round(c*w),round(r*h),round((c+1)*w),round((r+1)*h))).resize((W,H),Image.LANCZOS) for r in range(fil) for c in range(cols)]
def pdf(P,n,res): P[0].save(n,'PDF',resolution=res,save_all=True,append_images=P[1:],quality=90);print(n,len(P),P[0].size)
if sys.argv[1]=='pdf':
    pdf(sum([parte(f'b{q}.png',2,2,2480,3508) for q in 'AB'],[]),'env/Remate 8 hojas para cartulina.pdf',2480/210*25.4)
    pdf(sum([parte(f'b{q}.png',2,4,2480,1754) for q in 'AB'],[]),'env/Remate 16 hojas para pared.pdf',2480/297*25.4)
else:
    k=3.3;w,h=round(210*k),round(297*k);o=Image.new('RGB',(round(500*k)*2+150,round(650*k)+250),'#DAD5CC');d=ImageDraw.Draw(o);n=0
    for i,q in enumerate('AB'):
        X,Y=50+i*(round(500*k)+50),150;pw,ph=round(500*k),round(650*k);m=Image.new('L',o.size,0);ImageDraw.Draw(m).rectangle((X,Y+12,X+pw,Y+ph+12),fill=110);o.paste(Image.new('RGB',o.size,'#2e2620'),(0,0),m.filter(ImageFilter.GaussianBlur(16)));d=ImageDraw.Draw(o);d.rectangle((X,Y,X+pw,Y+ph),fill='#F6F3EC');x0,y0=X+(pw-2*w)//2,Y+(ph-2*h)//2
        d.text((X+pw/2,86),f'Cartulina {i+1}',font=fu(72,800),fill='#1d1d1f',anchor='mm')
        for j,t in enumerate(parte(f'f{q}.png',2,2,w*2,h*2)):
            n+=1;t=t.resize((w,h),Image.LANCZOS);a=[round(v*k) for v in (3.4,3,3.4,5)];x,y=x0+(j%2)*w,y0+(j//2)*h;d.rectangle((x,y,x+w-1,y+h-1),fill='white');o.paste(t.crop((a[0],a[1],w-a[2],h-a[3])),(x+a[0],y+a[1]))      # el filito que la impresora no pinta
        for j in range(4):
            x,y=(x0-66 if j%2==0 else x0+2*w+66),y0+(j//2)*h+h/2;d.ellipse((x-44,y-44,x+44,y+44),fill='#111',outline='white',width=6);d.text((x,y),str(n-3+j),font=fu(54,850),fill='white',anchor='mm')
    d.text((o.width/2,o.height-50),'4 hojas por cartulina, pegadas una al lado de la otra, sin cortar',font=fu(52,650),fill='#3a3733',anchor='mm');o.save('env/Como van las hojas.jpg',quality=91);print(o.size)
