import ll2
from luzc import *
D=cv2.imread('d7.png',cv2.IMREAD_UNCHANGED)[...,3].astype(float)/255
tira(ll2.llenab((D,0.,9.0,8.4)),ll2.C,840,1080,169,'bolsa7.png',exp=.80,guarda='bolsa7')
