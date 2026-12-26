import math
from t1 import espiral
# silueta del torito (mira a la derecha). Base de las patas en y=187
CU=('M147 47C152 38 162 34 173 36C187 38.5 199 43 210 47.5C221 49 231 53 233.5 62C235.5 70 234.5 80 229.5 86C224 92 211 93 198 92'
    'C192 94 191 98 194 103C200 107 200 116 194.5 120C199 125 198 133 191.5 136C193 142 188 147 185.5 151C186 163 187 176 188 187'
    'L160 187C160 175 158.5 164 155 156.5C151.5 158 149.5 158.4 148.6 158.8C148.8 168 149.6 178 150.4 187L130 187C130.6 177 130.4 169 129.4 162.3C124 163 118 163.2 113.5 163C113.6 171 114.4 179 115.2 187L95 187C95.4 177 95 168 93.6 160.4C91.5 160 90 159.4 88.8 159'
    'C86.4 167 86 177 86 187L58 187C57.5 169 52 153 43.5 140C33.5 123 31 105 36 90C41.5 73.5 57 65 75 65C94 65 106 71.5 120 70C134.5 68 140 58.5 147 47Z')
CUER='M139.5 3.5C132 21 138.5 40 159 43.5C181 47 195.5 31 193.5 9.5C186.5 21 176.5 27.6 164.5 26C152 24.4 143.5 16.8 139.5 3.5Z'
OREJA='M151 51C143 42 131 39.5 121 43.5C126.5 56 140 61.5 151.5 58Z'
def toro(c,f,ojo='#fff',len_='#E0252B',collar=None,m=6,uno=False):
    """c cuerpo, f color del fondo (surcos)"""
    g=f'<path d="M45 88C22 81 14 52 33 41C48.5 33 62.5 45.5 54.5 56.5" fill="none" stroke="{c}" stroke-width="9.6" stroke-linecap="round"/><circle cx="52.2" cy="57.2" r="8.2" fill="{c}"/>'
    g+=f'<circle cx="103" cy="60.5" r="12.6" fill="none" stroke="{c}" stroke-width="8.8"/>'
    g+=f'<path d="{OREJA}" fill="{c}"/><path d="{CUER}" fill="{c}"/><path d="{CU}" fill="{c}"/>'
    L=f'fill="none" stroke="{f}" stroke-width="{m}" stroke-linecap="round" stroke-linejoin="round"'
    g+=f'<path d="{espiral(84,113,1.5,28.5,2.45,a0=.15)}" {L}/>'
    g+=f'<path d="M137 73C140 93 155 108 183 111" {L}/><path d="M126 80C129 104 147 123 179 126" {L}/>'
    g+=''.join(f'<circle cx="{x}" cy="{y}" r="2.9" fill="{f}"/>' for x,y in ((133.6,89),(140.8,102.3),(152,112.2),(166,117.6)))
    # ojo
    g+=f'<circle cx="184" cy="58" r="10.4" fill="{f if uno else ojo}"/>'+(f'<circle cx="184" cy="58" r="10.4" fill="none" stroke="{f}" stroke-width="3.4"/>' if not uno else '')+f'<circle cx="186" cy="57.4" r="{4.8}" fill="{c if uno else f}"/>'
    # hocico: nariz, boca y lengua que se relame
    g+=f'<circle cx="221" cy="62" r="3" fill="{f}"/>'
    g+=f'<path d="M205 78.5C211 80.5 218 80 224 77" {L.replace(str(m),"5",1)}/>'
    if not uno: g+=f'<path d="M221 79C231 81 239.5 75 238 65.5C236.8 58.5 229 57.4 226.4 62.6" fill="none" stroke="{len_}" stroke-width="7" stroke-linecap="round"/>'
    return g
if __name__=='__main__':
    B=[('#0B4DA2',toro('#FFC629','#0B4DA2')),('#fff',toro('#C8202B','#fff',uno=True)),('#0B4DA2',toro('#FFC629','#0B4DA2',uno=True)),('#fff',toro('#FFC629','#0B4DA2'))]
    open('t2.html','w').write('<meta charset=utf8><body style="margin:0;background:#ddd;display:grid;grid-template-columns:1fr 1fr">'+''.join(f'<div style="background:{b};padding:24px"><svg viewBox="0 -4 250 200" width="560" style="display:block">{g}</svg></div>' for b,g in B)+''.join(f'<div style="background:{b};padding:14px">'+''.join(f'<svg viewBox="0 -4 250 200" width="{w}">{g}</svg>' for w in (160,90,54,34))+'</div>' for b,g in B[:2]))
