# Sonidos del video 3D: todo hecho aquí con cuentas (sin grabaciones ni música de nadie)
import re,json,numpy as np,wave,subprocess
R=48000;rng=np.random.default_rng(7);src=open('guion.js').read();DUR=float(re.search(r'DUR=([\d.]+)',src)[1])
SON=[(float(a),b) for a,b in re.findall(r'\[([\d.]+),"(\w+)"\]',re.search(r'const SON=(\[.*?\]);\n',src,re.S)[1])]
N=int((DUR+.05)*R);L=np.zeros(N);D=np.zeros(N)
T=lambda s:np.arange(int(s*R))/R
def env(t,a,d): return np.minimum(1,t/a)*np.exp(-t/d)
def paso_bajo(x,fc):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);return np.fft.irfft(X/(1+(f/fc)**4),len(x))
def banda(x,a,b):
    X=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/R);return np.fft.irfft(X*(1/(1+(a/np.maximum(f,1))**4))*(1/(1+(f/b)**4)),len(x))
def pon(t0,x,g,pan=0):
    i=int(t0*R);x=x[:max(0,N-i)];L[i:i+len(x)]+=x*g*min(1,1-pan);D[i:i+len(x)]+=x*g*min(1,1+pan)
def ruido(s): return rng.standard_normal(int(s*R))
def s_bip():
    t=T(.13);return (np.sin(2*np.pi*2350*t)+.18*np.sin(2*np.pi*4700*t))*np.minimum(1,t/.004)*np.minimum(1,(t[-1]-t)/.02)
def s_tecla(): t=T(.07);return banda(ruido(.07),900,4200)*env(t,.001,.012)*.5+np.sin(2*np.pi*190*t)*env(t,.001,.016)*.5
def s_clac(): t=T(.16);return banda(ruido(.16),500,3000)*env(t,.001,.016)*.5+np.sin(2*np.pi*(150-140*t)*t)*env(t,.002,.04)
def s_cajon():
    t=T(.9);x=np.sin(2*np.pi*95*t)*env(t,.002,.06)*1.1+banda(ruido(.9),300,2600)*(env(t,.001,.03)*.7+.16*np.exp(-((t-.16)/.09)**2))
    for f,a in ((1975,.22),(2637,.16),(3951,.07)): x+=a*np.sin(2*np.pi*f*t)*env(t,.002,.32)
    return x
def s_cierra(): t=T(.4);return np.sin(2*np.pi*82*t)*env(t,.002,.07)*1.2+banda(ruido(.4),200,1800)*env(t,.001,.035)*.8
def s_billete(): t=T(.26);return banda(ruido(.26),1800,7500)*np.sin(np.pi*np.minimum(1,t/.26))**1.6*(.7+.3*np.sin(2*np.pi*34*t))*.42
def s_moneda():
    t=T(.5);x=0*t
    for f,a,d in ((4186,.5,.12),(5919,.35,.09),(7902,.2,.06),(3322,.25,.1)): x+=a*np.sin(2*np.pi*f*t)*env(t,.001,d)
    return x*.55
def s_toc(): t=T(.2);return np.sin(2*np.pi*(135-150*t)*t)*env(t,.002,.045)+banda(ruido(.2),200,1200)*env(t,.001,.018)*.4
def s_imprime():
    t=T(1.35);g=(np.sin(2*np.pi*23*t)>-.2)*1.;g=np.convolve(g,np.ones(240)/240,'same');return (banda(ruido(1.35),900,4800)*.5+.2*np.sign(np.sin(2*np.pi*310*t)))*g*np.minimum(1,t/.02)*np.minimum(1,(t[-1]-t)/.05)*.34
def nota(f,s,d): t=T(s);return (np.sin(2*np.pi*f*t)+.28*np.sin(4*np.pi*f*t)*np.exp(-t/.12)+.1*np.sin(6*np.pi*f*t)*np.exp(-t/.06))*env(t,.004,d)
def s_aviso(): x=np.zeros(int(.8*R));a=nota(1318.5,.6,.16);b=nota(1760,.6,.2);x[:len(a)]+=a*.7;i=int(.12*R);x[i:i+len(b)]+=b*.7;return x
def s_ok():
    x=np.zeros(int(1.*R))
    for k,f in enumerate((659.3,880,1318.5)): a=nota(f,.7,.2);i=int(k*.075*R);x[i:i+len(a)]+=a*.5
    return x
def s_papel(): t=T(.24);return banda(ruido(.24),1500,8200)*np.sin(np.pi*t/.24)**1.4*(.65+.35*np.sin(2*np.pi*27*t+.4))*.4
def s_bolsa(): t=T(.3);return banda(ruido(.3),500,3600)*np.sin(np.pi*np.minimum(1,t/.3))**1.8*(.6+.4*np.sign(np.sin(2*np.pi*19*t)))*.4+np.sin(2*np.pi*110*t)*env(t,.002,.03)*.35
def s_lapiz(): t=T(.27);return banda(ruido(.27),2400,6800)*np.abs(np.sin(2*np.pi*(7.5*t+1.6*t*t)))**.8*np.minimum(1,t/.02)*np.minimum(1,(t[-1]-t)/.04)*.34
def s_corta(): t=T(.26);return banda(ruido(.26),2600,9000)*(np.exp(-((t-.05)/.03)**2)*.5+np.exp(-((t-.17)/.045)**2)*.8)*.55+.12*np.sin(2*np.pi*5200*t)*env(np.maximum(0,t-.2),.001,.02)*(t>.2)
def s_cae(): t=T(.32);return banda(ruido(.32),700,5200)*(np.exp(-((t-.06)/.045)**2)*.5+np.exp(-((t-.21)/.03)**2)*.7)*.5+np.sin(2*np.pi*170*t)*env(np.maximum(0,t-.2),.002,.03)*(t>.2)*.35
V={'papel':.5,'bolsa':.34,'lapiz':.42,'corta':.42,'cae':.5,'bip':.17,'tecla':.3,'clac':.42,'cajon':.3,'cierra':.42,'billete':.5,'moneda':.17,'toc':.5,'imprime':.24,'aviso':.24,'ok':.2}
for t,k in SON: pon(t,globals()['s_'+k](),V[k],{'bip':-.25,'imprime':.35,'aviso':.3}.get(k,0))
# colchón suave: acordes largos y unas notas sueltas, a 88 por minuto
bt=60/88;ac=[[130.8,196,246.9,329.6],[110,164.8,196,261.6],[87.3,174.6,220,261.6],[98,146.8,196,293.7]];mus=np.zeros(N);t0=0;k=0
while t0<DUR:
    s=4*bt;c=ac[k%4];t=T(min(s+.9,DUR-t0+.05));e=np.minimum(1,t/.5)*np.minimum(1,np.maximum(0,(t[-1]-t))/.9)
    x=sum(np.sin(2*np.pi*f*t+i)*(.5 if i else .8)+.5*np.sin(2*np.pi*f*1.003*t) for i,f in enumerate(c))*e*.1;i=int(t0*R);m=min(len(x),N-i);mus[i:i+m]+=paso_bajo(x,900)[:m]
    for j,q in enumerate((0,1.5,2.5,3)):
        f=c[[3,2,3,1][j]]*2;a=nota(f,1.1,.34)*.13;i=int((t0+q*bt)*R)
        if i<N: m=min(len(a),N-i);mus[i:i+m]+=a[:m]
    t0+=s;k+=1
f=np.minimum(1,np.arange(N)/R/1.2)*np.minimum(1,(N-np.arange(N))/R/2.2)
# la música baja cuando suena algo
gol=np.zeros(N)
for t,k in SON: i=int(t*R);gol[i:i+int(.35*R)]=1
gol=np.convolve(gol[::48],np.hanning(200)/np.hanning(200).sum(),'same');gol=np.interp(np.arange(N),np.arange(len(gol))*48,gol)
mus*=f*(1-.45*gol)*.5
X=np.stack([L+mus,D+mus],1);d=int(.023*R);X[d:,0]+=mus[:-d]*.18;X[int(.031*R):,1]+=mus[:-int(.031*R)]*.18
X/=max(1e-9,np.abs(X).max())/.82
w=wave.open('sonido.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((X*32767).astype('<i2').tobytes());w.close()
print(len(SON),'sonidos',DUR,'s','música',20*np.log10(np.sqrt((mus**2).mean())/np.abs(X).max()+1e-9))
