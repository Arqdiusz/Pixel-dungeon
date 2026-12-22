import numpy as np, sys
from PIL import Image
a=np.asarray(Image.open('/mnt/user-data/uploads/19db34b5-image.png')).astype(float)
P=8.4
g=a[...,:3].mean(2)
def phase(ax):
  d=np.abs(np.diff(g,axis=ax)).sum(axis=1-ax)
  c=(d*np.exp(2j*np.pi*np.arange(len(d))/P)).sum()
  return (-np.angle(c)/(2*np.pi)*P)%P
py,px=phase(0),phase(1); print('phase',py,px)
H=int((a.shape[0]-py)//P); W=int((a.shape[1]-px)//P)
nat=np.zeros((H,W,4),np.uint8)
for y in range(H):
  for x in range(W):
    y0=py+y*P+0.5; x0=px+x*P+0.5  # boundary edges at phase; cell from edge+1
    c=a[int(y0+1.5):int(y0+P-1.5), int(x0+1.5):int(x0+P-1.5)].reshape(-1,4)
    op=c[c[:,3]>128]
    if len(op)>=len(c)/2: nat[y,x,:3]=np.median(op[:,:3],0); nat[y,x,3]=255
np.save('przesz_nat.npy',nat); print(nat.shape)
Image.fromarray(nat).save('przesz_nat.png')
