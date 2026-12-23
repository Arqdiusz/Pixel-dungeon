# natyw.py OBRAZ OKRES -> zwraca natywną tablicę RGBA (siatka z fazą)
import numpy as np
from PIL import Image
def okres(a):
  g=a[...,:3].mean(2); r=[]
  for ax in (0,1):
    d=np.abs(np.diff(g,axis=ax)).sum(axis=1-ax); d=d-d.mean()
    r.append(max(((abs((d*np.exp(2j*np.pi*np.arange(len(d))/p)).sum()),p) for p in np.arange(4,11,0.01)))[1])
  return r
def natyw(path,P=None,faza=None):
  a=np.asarray(Image.open(path).convert('RGBA')).astype(float)
  if P is None: P=round(sum(okres(a))/2,2)
  g=a[...,:3].mean(2)
  def ph(ax):
    d=np.abs(np.diff(g,axis=ax)).sum(axis=1-ax)
    return (-np.angle((d*np.exp(2j*np.pi*np.arange(len(d))/P)).sum())/(2*np.pi)*P)%P
  py,px=faza if faza is not None else (ph(0),ph(1))
  H=int((a.shape[0]-py)//P); W=int((a.shape[1]-px)//P)
  n=np.zeros((H,W,4),np.uint8); k=max(1,int(P*0.25))
  for y in range(H):
    for x in range(W):
      y0=py+y*P+0.5; x0=px+x*P+0.5
      c=a[int(y0+k):int(y0+P-k), int(x0+k):int(x0+P-k)].reshape(-1,4)
      op=c[c[:,3]>128]
      if len(op)>=len(c)/2: n[y,x,:3]=np.median(op[:,:3],0); n[y,x,3]=255
  return n,P,(py,px)
