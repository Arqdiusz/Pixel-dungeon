import numpy as np,cv2
from PIL import Image
from scipy import ndimage as nd
N={k:np.asarray(Image.open('/tmp/w/n_%s.png'%k)) for k in ['tun','gol','mie','bul','sko']}
M={k:np.load('/tmp/w/nm_%s.npy'%k) for k in ['mie','bul']}
from functools import lru_cache
@lru_cache(None)
def hand(b):
    A=N[b];h=cv2.cvtColor(A,cv2.COLOR_RGB2HSV).astype(int)
    yy,xx=np.mgrid[:320,:240]
    box=(yy>=168)&(yy<=215)&(xx>=55)&(xx<=105)
    sk=((h[...,0]<=20)|(h[...,0]>=170))&(h[...,1]>60)&box
    lab,n=nd.label(sk);sz=nd.sum(sk,lab,range(1,n+1));sk=lab==(1+np.argmax(sz))
    sk=nd.binary_fill_holes(sk)
    return nd.binary_dilation(sk,np.ones((3,3)))&box
def compose(b,w):
    if w is None: return N[b]
    L=M[w]
    if b=='gol': base=N[b]
    elif b=='tun':
        er=hand(b)&~L; base=np.where(er[...,None],N[w],N[b])
    else:
        top=np.nonzero(L[:,80:100].any(1))[0].min()+4
        yy=np.mgrid[:320,:240][0]
        er=hand(b)&~L&(yy>=top)
        base=N[b].copy()
        for y,x in zip(*np.nonzero(er)):
            best=None
            for dx in range(1,30):
                for xx_ in (x-dx,x+dx):
                    if 0<=xx_<240 and not er[y,xx_] and not hand(b)[y,xx_]:
                        best=xx_;break
                if best is not None: break
            if best is not None: base[y,x]=N[b][y,best]
    return np.where(L[...,None],N[w],base)
