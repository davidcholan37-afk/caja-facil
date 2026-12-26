from luzc import *
import sys
q=[canasta().mueve(rot('y',-24))]
C=dict(ojo=(0,36,92),mira=(0,14.2,0),alto=37)
tira(q,C,800,800,24,'c1.png')
b=[bolsa()]
tira([b[0].mueve(rot('y',-22))],dict(ojo=(0,30,92),mira=(0,11,0),alto=28),800,800,24,'c2.png')
