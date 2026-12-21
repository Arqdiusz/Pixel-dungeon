from PIL import Image;import numpy as np,sys
U='/mnt/user-data/uploads/'
names={'tun':'147a42c7','gol':'2c1b74a8','mie':'47294e83','bul':'66a8617a','sko':'cb38c4cc'}
import glob
def load(k):
    f=glob.glob(U+names[k]+'*')[0];im=Image.open(f).convert('RGB')
    return np.asarray(im).astype(np.float32)
T=load('tun')
def score(A,B,box):
    y0,y1,x0,x1=box
    return np.abs(A[y0:y1,x0:x1]-B[y0:y1,x0:x1]).mean()
head=(250,700,700,1100)  # rough head region
for k in ['gol','mie','bul']:
    A=load(k);best=None
    for dy in range(-12,13):
        for dx in range(-12,13):
            B=np.roll(np.roll(A,dy,0),dx,1);s=score(T,B,head)
            if best is None or s<best[0]: best=(s,dy,dx)
    print(k,best, 'noshift',score(T,A,head))
