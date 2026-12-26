import math
def espiral(cx,cy,r0,r1,v,a0=0,s=1,n=90):
    p=[]
    for i in range(n+1):
        u=i/n;a=a0+s*u*v*2*math.pi;r=r0+(r1-r0)*u;p.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    return 'M'+'L'.join('%.2f %.2f'%q for q in p)
CU='M150 40C156 33 166 31 175 33C191 36 207 43 217 50C227 57 227 73 217 79C207 85 197 85 189 85C185 90 188 98 189 107C190 116 188 128 186 138C185 150 185 168 186 187L160 187C160 172 158 160 153 152C138 158 112 158 97 152C92 160 91 172 91 187L64 187C64 168 57 151 48 138C37 121 34 104 38 91C43 74 57 66 75 66C95 66 106 74 122 72C138 70 142 50 150 40Z'
def toro(c,f,det=None,acc=None):
    det=det or f
    g=''
    # patas de atrás (lejanas)
    g+=f'<path d="M118 150L139 150C137 162 137 175 138 187L117 187C117 172 116 160 112 152Z" fill="{c}"/><path d="M150 150C146 160 145 174 145 187" fill="none" stroke="{c}" stroke-width="0"/>'
    # cola
    g+=f'<path d="M46 86C24 78 18 50 36 40C50 33 62 44 55 54" fill="none" stroke="{c}" stroke-width="9.5" stroke-linecap="round"/><circle cx="54" cy="55" r="8.6" fill="{c}"/>'
    # asa
    g+=f'<circle cx="104" cy="60" r="12.5" fill="none" stroke="{c}" stroke-width="8.5"/>'
    # cuernos
    g+=f'<path d="M139 -2C132 16 138 36 160 38C182 40 194 22 190 2C184 14 176 22 163 21C150 20 142 12 139 -2Z" fill="{c}"/>'
    # oreja
    g+=f'<path d="M152 42C142 34 130 33 122 38C128 50 142 54 152 50Z" fill="{c}"/>'
    g+=f'<path d="{CU}" fill="{c}"/>'
    L=f'fill="none" stroke="{det}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"'
    g+=f'<path d="{espiral(88,112,2,27,2.35,a0=.4)}" {L}/>'
    g+=f'<circle cx="181" cy="55" r="9.5" fill="{det}"/><circle cx="181" cy="55" r="4.6" fill="{c}"/>'
    g+=f'<path d="M224 68C214 73 206 73 199 71" {L} />'
    g+=f'<path d="M140 74C146 92 160 102 180 104" {L}/><path d="M131 82C138 104 154 116 180 118" {L}/>'
    return g
def hoja(items,w=560):
    return '<meta charset=utf8><body style="margin:0;background:#ddd;display:grid;grid-template-columns:1fr 1fr">'+''.join(f'<div style="background:{b};padding:24px"><svg viewBox="0 -12 244 206" width="{w}">{g}</svg></div>' for b,g in items)
if __name__=='__main__':
    open('t1.html','w').write(hoja([('#0B4DA2',toro('#FFC629','#0B4DA2')),('#fff',toro('#C8202B','#fff'))]))
