# uzycie: python3 warstwa.py OBRAZ.png WYJ.npy  -> natywne 320x240 RGBA wyrownane do bazy
import numpy as np, sys
from PIL import Image, ImageDraw
a=np.asarray(Image.open(sys.argv[1]).convert('RGBA')).astype(float)
g=a[...,:3].mean(2)
def per(ax):
  d=np.abs(np.diff(g,axis=ax)).sum(axis=1-ax); d-=d.mean()
  return max(((abs((d*np.exp(2j*np.pi*np.arange(len(d))/p)).sum()),p) for p in np.arange(5,11,0.01)))[1]
P=round((per(0)+per(1))/2,2)
def phase(ax):
  d=np.abs(np.diff(g,axis=ax)).sum(axis=1-ax)
  return (-np.angle((d*np.exp(2j*np.pi*np.arange(len(d))/P)).sum())/(2*np.pi)*P)%P
py,px=phase(0),phase(1)
H=int((a.shape[0]-py)//P); W=int((a.shape[1]-px)//P)
n=np.zeros((H,W,4),np.uint8)
for y in range(H):
  for x in range(W):
    y0=py+y*P+0.5; x0=px+x*P+0.5
    c=a[int(y0+1.5):int(y0+P-1.5), int(x0+1.5):int(x0+P-1.5)].reshape(-1,4)
    op=c[c[:,3]>128]
    if len(op)>=len(c)/2: n[y,x,:3]=np.median(op[:,:3],0); n[y,x,3]=255
im=Image.open('/home/user/Pixel-dungeon/design/giermek/warstwy/baza-golas.png').convert('RGB')
for q in [(0,0),(239,0),(0,319),(239,319)]: ImageDraw.floodfill(im,q,(255,0,255),thresh=30)
b=np.asarray(im).astype(int); bm=~(b==[255,0,255]).all(2)
ni=n.astype(int); best=None
for dy in range(-30,31):
  for dx in range(-60,61):
    N=np.zeros((320,240,4),int)
    ys0=max(0,dy); ys1=min(320,H+dy); xs0=max(0,dx); xs1=min(240,W+dx)
    if ys1<=ys0 or xs1<=xs0: continue
    N[ys0:ys1,xs0:xs1]=ni[ys0-dy:ys1-dy, xs0-dx:xs1-dx]
    m=bm&(N[...,3]>0); m[:200]=False  # nogi i stopy
    if m.sum()<800: continue
    s=np.abs(N[...,:3]-b).sum(2)[m].mean()
    if best is None or s<best[0]: best=(s,dy,dx,N)
print('P',P,'dy dx',best[1],best[2],'blad',round(best[0],1))
np.save(sys.argv[2],best[3])
