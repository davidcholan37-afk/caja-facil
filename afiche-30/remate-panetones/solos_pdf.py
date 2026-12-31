from PIL import Image
N=[('gumi','Doña Gumi bolsa 14'),('todinnob','Todinno bolsa 18'),('blancaflorc','Blanca Flor caja 22')];P=[]
for k,n in N: i=Image.open(f'sb_{k}.png').convert('RGB').resize((3508,2480),Image.LANCZOS);i.save(f'env/Remate {n}.jpg',quality=92,dpi=(300,300));P.append(i)
P[0].save('env/Remate 3 panetones.pdf','PDF',resolution=300,save_all=True,append_images=P[1:],quality=92);print([p.size for p in P])
