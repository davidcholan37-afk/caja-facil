from PIL import Image
O='/home/claude/caja-facil/web/img/'
def g(a,w,h,n,q=82): a.resize((w,h),Image.LANCZOS).save(O+n,quality=q,method=6)
a=Image.open('F1.png').convert('RGB');W,H=a.size;g(a,1600,914,'caja-3d-1600.webp');g(Image.open('F4.png').convert('RGB'),900,900,'caja-3d-900.webp')
a=Image.open('F2.png').convert('RGB');W,H=a.size;g(a,1800,720,'equipos-3d-1800.webp');c=(W-H)//2;g(a.crop((c,0,c+H,H)),900,900,'equipos-3d-900.webp')
g(Image.open('F3.png').convert('RGB'),1100,860,'celulares-3d-1100.webp')
