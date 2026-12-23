# imágenes de la web v4: pantallas 4:3 para PC, 4:5 para celular y recortes de la foto de la bodega
from PIL import Image, ImageEnhance
O='/home/claude/caja-facil/web/img/'
def pc(src,dst,w=1440,q=80):
    a=Image.open(f's/{src}.png').convert('RGB');a=a.resize((w,round(a.height*w/a.width)),Image.LANCZOS);a.save(O+dst,quality=q,method=6);print(dst,a.size)
def cel(src,dst,y0=0,q=80):
    a=Image.open(f's/{src}.png').convert('RGB');k=a.width/390;h=round(a.width*1.25);y=round(y0*k);a=a.crop((0,y,a.width,y+h)).resize((780,975),Image.LANCZOS);a.save(O+dst,quality=q,method=6);print(dst,a.size)
for s,d in [('w_vender','vender'),('w_cobro','cobro'),('w_caja','caja'),('w_prod','productos'),('w_fiado','fiado'),('w_prov','prov'),('w_pers','personal'),('num_pc','numeros'),('w_fichas','fichas')]: pc(s,f't-{d}-1440.webp')
for s,d,y in [('w_c_vender','vender',0),('w_c_caja','caja',186),('w_c_prod','productos',0),('w_c_fiado','fiado',216),('w_c_prov','prov',0),('w_c_pers','personal',0),('num_cel','numeros',0)]: cel(s,f't-{d}-780.webp',y)
b=Image.open(O+'bodega-2000.webp').convert('RGB')
c=b.crop((470,150,1064,782)).resize((900,957),Image.LANCZOS);c.save(O+'hero-tienda-900.webp',quality=30,method=6)
# mosaicos por tipo de negocio, con las fotos de productos de la caja (fotos.js)
MOS={'bodega':['_p_mvka9qsbw03r','_p_mvka9qsecouy','_p_mvka9qs8feio','_p_mvka9qs8vpql','_p_mvka9qs8ttes','_p_mvka9qs882wx'],
 'minimarket':['_p_mvka9qrstnrg','_p_mvka9qsa7lp5','_p_mvka9qru9o5x','_p_mvka9qs7hfql','_p_mvka9qrzx5ie','_p_mvka9qs0yp0l'],
 'fruteria':['tomate','limon','platano','mango','zanahoria','manzana_verde']}
for n,L in MOS.items():
    G=6;C=240;o=Image.new('RGB',(3*C+2*G,2*C+G),'white')
    for i,k in enumerate(L):
        a=Image.open(f'fo/{k}.webp').convert('RGB');s=min(a.size);a=a.crop(((a.width-s)//2,(a.height-s)//2,(a.width+s)//2,(a.height+s)//2)).resize((C,C),Image.LANCZOS)
        if n=='fruteria': a=ImageEnhance.Brightness(a).enhance(1.12)
        o.paste(a,((i%3)*(C+G),(i//3)*(C+G)))
    o.save(O+f'n-{n}-732.webp',quality=64,method=6)

a=Image.open('s/w_c_cobro.png').convert('RGB');k=a.width/390;w=round(368*k);a=a.crop((round(11*k),round(72*k),round(11*k)+w,round(72*k)+round(w*1.25))).resize((780,975),Image.LANCZOS);a.save(O+'t-cobro-780.webp',quality=80,method=6)
