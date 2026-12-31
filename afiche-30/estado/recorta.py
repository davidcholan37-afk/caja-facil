# recortes de las 14 entregas (una por ganador; sin niños de cerca)
from PIL import Image
U='/mnt/user-data/uploads/%s-image.jpg'
F='3893e5d0 041d5f95 749aebd8 f5b5096a 6b8b338b 2a9e4723 71eafca6 c4e19d9f 263817fc c5cd55c8 7035eff9 402ecaa4 f27eaacc 51b1bcbd 5ea34c33 5b70cc3a 0385fb37 244413db aa4f79ce 46ba5a2c'.split()
AN,PO=515/418,340/418          # celda ancha y celda parada
#      foto: (forma, x centro, y arriba, ancho)
C={7:(AN,535,440,900),2:(AN,655,395,770),3:(PO,540,345,610),8:(PO,412,345,690),10:(PO,625,265,690),12:(AN,590,180,960),5:(AN,600,400,760),
   18:(AN,650,140,900),20:(AN,665,262,690),16:(PO,560,60,900),13:(PO,560,70,1080),19:(PO,680,262,870),15:(AN,590,75,1130),17:(AN,640,150,900)}
def caja(i):
    r,xc,y,w=C[i];h=w/r;return (round(xc-w/2),round(y),round(xc+w/2),round(y+h))
if __name__=='__main__':
    o=Image.new('RGB',(4*530,4*430),'#444')
    for n,i in enumerate(C):
        b=caja(i);assert b[0]>=0 and b[1]>=0 and b[2]<=1200 and b[3]<=1600,(i,b);a=Image.open(U%F[i-1]).convert('RGB').crop(b);w=515 if C[i][0]==AN else 340;o.paste(a.resize((w,418),Image.LANCZOS),((n%4)*530+5,(n//4)*430+5));print(i,b,'x%.2f'%((b[2]-b[0])/w))
    o.save('hoja.png')
