# Quita de src/style.css los selectores que piden una clase que ya no existe en ningún archivo de la caja.
import re,sys
SRC,OUT=sys.argv[1],sys.argv[2]; D=set(sys.argv[3].split(','))
s=open(SRC,encoding='utf-8').read()
def corta(t,ch):  # parte por ch a nivel 0
    o=[];d=0;q=None;st=0;i=0
    while i<len(t):
        c=t[i]
        if q:
            if c=='\\': i+=2; continue
            if c==q: q=None
        elif t.startswith('/*',i): i=t.index('*/',i)+2; continue
        elif c in '"\'': q=c
        elif c in '([': d+=1
        elif c in ')]': d-=1
        elif c==ch and d==0: o.append(t[st:i]); st=i+1
        i+=1
    o.append(t[st:]); return o
def muerto(sel):
    z=re.sub(r'/\*.*?\*/','',sel,flags=re.S)
    # fuera lo que va entre paréntesis (:not, :is, :has…)
    o='';d=0
    for c in z:
        if c=='(': d+=1
        elif c==')': d-=1
        elif d==0: o+=c
    return any(m.group(1) in D for m in re.finditer(r'\.(-?[A-Za-z_][\w-]*)',o))
out=[];n=[0,0,0]
def bloque(t):
    i=0;r=''
    ini=0
    while i<len(t):
        if t.startswith('/*',i): i=t.index('*/',i)+2; continue
        c=t[i]
        if c in '"\'':
            j=i+1
            while t[j]!=c: j+=2 if t[j]=='\\' else 1
            i=j+1; continue
        if c==';': i+=1; r+=t[ini:i]; ini=i; continue
        if c=='{':
            pre=t[ini:i]; d=1;j=i+1
            while d:
                if t.startswith('/*',j): j=t.index('*/',j)+2; continue
                if t[j] in '"\'':
                    q=t[j]; j+=1
                    while t[j]!=q: j+=2 if t[j]=='\\' else 1
                    j+=1; continue
                if t[j]=='{': d+=1
                elif t[j]=='}': d-=1
                j+=1
            cu=t[i+1:j-1]; lim=re.sub(r'/\*.*?\*/','',pre,flags=re.S).strip()
            if lim.startswith('@'):
                if re.match(r'@(media|supports|container|layer)',lim):
                    b=bloque(cu); r+=pre+'{'+b+'}' if re.sub(r'/\*.*?\*/','',b,flags=re.S).strip() else re.search(r'^\s*(?:/\*.*?\*/\s*)*',pre,re.S).group()
                else: r+=t[ini:j]
            else:
                com=re.match(r'^\s*(?:/\*.*?\*/\s*)*',pre,re.S).group(); L=corta(pre[len(com):],','); K=[x for x in L if not muerto(x)]
                if len(K)==len(L): r+=t[ini:j]
                elif K: n[1]+=len(L)-len(K); r+=com+','.join(K)+'{'+cu+'}'
                else: n[0]+=1; n[2]+=j-ini; r+=com.rstrip('\n') if com.strip() else ''
            ini=i=j; continue
        i+=1
    return r+t[ini:]
o=bloque(s); open(OUT,'w',encoding='utf-8').write(o); print('reglas quitadas',n[0],'· selectores sueltos',n[1],'·',len(s),'->',len(o))
