# 16 hojas A4 echadas (8 por cartulina de 50 x 65), 2 hojas A4 paradas (un letrero en cada una) y la foto de cómo quedan
from PIL import Image,ImageDraw,ImageFont,ImageFilter
Image.MAX_IMAGE_PIXELS=None;F='/home/claude/work/logo/gf/ofl/figtree/Figtree[wght].ttf';Z=.8
def fu(px,w): f=ImageFont.truetype(F,int(px));f.set_variation_by_axes([w]);return f
NOM=['arriba, izquierda','arriba, derecha','2.ª fila, izquierda','2.ª fila, derecha','3.ª fila, izquierda','3.ª fila, derecha','abajo, izquierda','abajo, derecha'];P=[];V=[]
for c,q in enumerate('AB'):
    im=Image.open(f'b{q}.png').convert('RGB');W,H=im.size;k=(W/2)/283/Z;xs=[0,W//2,W];ys=[round(H*i/4) for i in range(5)]
    for i in range(8):
        r,l=divmod(i,2);t=im.crop((xs[l],ys[r],xs[l+1],ys[r+1])).resize((round(283*Z*k),round(196*Z*k)),Image.LANCZOS);p=Image.new('RGB',(round(297*k),round(210*k)),'white');p.paste(t,(round(7*k),round(7*k)));d=ImageDraw.Draw(p);x0=round(7*k)-2;d.rectangle((x0,x0,x0+t.width+3,x0+t.height+3),outline='#8f8f8f',width=2);d.text((round(8*k),round(5.3*k)),f'CARTULINA {c+1}  ·  HOJA {i+1} de 8  ·  {NOM[i]}  ·  corta el borde blanco',font=fu(2.7*k,700),fill='#444',anchor='ls');P.append(p)
    kk=300/25.4;a=Image.new('RGB',(round(210*kk),round(297*kk)),'white');w=round(196*kk);h=round(w*H/W);a.paste(im.resize((w,h),Image.LANCZOS),((a.width-w)//2,(a.height-h)//2));V.append(a)
P[0].save('env/Remate panetones 2 cartulinas 50x65.pdf','PDF',resolution=k*25.4,save_all=True,append_images=P[1:],quality=88);V[0].save('env/Remate panetones 2 hojas A4.pdf','PDF',resolution=300,save_all=True,append_images=V[1:],quality=90);print(len(P),P[0].size,'%.0f ppp'%(k*25.4),V[0].size)
A,B=[Image.open(f'f{q}.png').convert('RGB').resize((1488,2061),Image.LANCZOS) for q in 'AB'];o=Image.new('RGB',(3120,2145),'#ECE9E4');m=Image.new('L',o.size,0);d=ImageDraw.Draw(m);X=[(42,42),(1590,42)]
for x,y in X: d.rectangle((x,y+12,x+1488,y+2073),fill=120)
o.paste(Image.new('RGB',o.size,'#2e2620'),(0,0),m.filter(ImageFilter.GaussianBlur(14)))
for t,(x,y) in zip((A,B),X): o.paste(t,(x,y))
o.save('env/Remate de panetones.jpg',quality=92);print(o.size)
