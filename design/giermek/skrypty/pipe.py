exec(open('/tmp/s/snap.py').read().split('import sys')[0])
import cv2
from scipy import ndimage as nd
s=snap(load('sko'),P=7.3,ox=-0.8,oy=-1.1);Image.fromarray(s).save('/tmp/w/n_sko.png')
N={k:np.asarray(Image.open('/tmp/w/n_%s.png'%k)).astype(int) for k in ['tun','gol','mie','bul','sko']}
print({k:v.shape for k,v in N.items()})
T=N['tun']
# wyrównanie: szukaj przesunięcia (cała klatka, na rejonie głowy)
for k in ['gol','mie','bul','sko']:
    A=N[k];best=None
    for dy in range(-4,5):
        for dx in range(-4,5):
            B=np.roll(np.roll(A,dy,0),dx,1)
            s_=np.abs(B[30:80,85:140]-T[30:80,85:140]).mean()
            if best is None or s_<best[0]: best=(round(s_,2),dy,dx)
    print(k,'shift',best)
