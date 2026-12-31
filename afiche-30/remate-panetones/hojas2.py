# PDF del remate grande. python3 hojas2.py cartulina  (16 hojas echadas: llena la cartulina de 50 x 65)  |  a4  (2 hojas paradas, llenas)  |  foto
import sys;from PIL import Image,ImageDraw,ImageFont,ImageFilter
Image.MAX_IMAGE_PIXELS=None;F='/home/claude/work/logo/gf/ofl/figtree/Figtree[wght].ttf';Q=sys.argv[1]
def fu(px,w): f=ImageFont.truetype(F,int(px));f.set_variation_by_axes([w]);return f
NOM=['arriba, izquierda','arriba, derecha','2.ª fila, izquierda','2.ª fila, derecha','3.ª fila, izquierda','3.ª fila, derecha','abajo, izquierda','abajo, derecha'];P=[]
if Q=='cartulina':
    AL=[0,676,1516,2356,3226]                                  # alto de cada fila en px del afiche (5 px = 1 mm)
    for c,q in enumerate('AB'):
        im=Image.open(f'b{q}.png').convert('RGB');e=im.width/2480;k=11.
        for i in range(8):
            r,l=divmod(i,2);t=im.crop((round(1240*l*e),round(AL[r]*e),round(1240*(l+1)*e),round(AL[r+1]*e))).resize((round(248*k),round((AL[r+1]-AL[r])/5*k)),Image.LANCZOS);p=Image.new('RGB',(round(297*k),round(210*k)),'white');x0,y0=round(7*k),round(8*k);p.paste(t,(x0,y0));d=ImageDraw.Draw(p);d.rectangle((x0-2,y0-2,x0+t.width+1,y0+t.height+1),outline='#8f8f8f',width=2);d.text((x0+4,round(6*k)),f'CARTULINA {c+1}  ·  HOJA {i+1} de 8  ·  {NOM[i]}  ·  corta el borde blanco',font=fu(3*k,700),fill='#444',anchor='ls');P.append(p)
    P[0].save('env/Remate panetones 2 cartulinas 50x65.pdf','PDF',resolution=k*25.4,save_all=True,append_images=P[1:],quality=88);print(len(P),P[0].size,'%.0f ppp'%(k*25.4))
elif Q=='a4':
    kk=300/25.4
    for q in 'AB': im=Image.open(f'b{q}.png').convert('RGB');a=Image.new('RGB',(round(210*kk),round(297*kk)),'white');w=round(200*kk);h=round(w*im.height/im.width);a.paste(im.resize((w,h),Image.LANCZOS),((a.width-w)//2,(a.height-h)//2));P.append(a);print('%.1f x %.1f mm'%(w/kk,h/kk))
    P[0].save('env/Remate panetones 2 hojas A4.pdf','PDF',resolution=300,save_all=True,append_images=P[1:],quality=90)
else:
    A=[Image.open(f'f{q}.png').convert('RGB') for q in 'AB'];w=1500;h=round(w*A[0].height/A[0].width);A=[x.resize((w,h),Image.LANCZOS) for x in A];o=Image.new('RGB',(2*w+110,h+76),'#ECE9E4');m=Image.new('L',o.size,0);d=ImageDraw.Draw(m);X=[(38,36),(w+72,36)]
    for x,y in X: d.rectangle((x,y+12,x+w,y+h+10),fill=120)
    o.paste(Image.new('RGB',o.size,'#2e2620'),(0,0),m.filter(ImageFilter.GaussianBlur(14)));[o.paste(t,p) for t,p in zip(A,X)];o.save('env/Remate de panetones.jpg',quality=92);print(o.size)
