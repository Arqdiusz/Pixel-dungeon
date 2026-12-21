import numpy as np
from PIL import Image
from scipy import ndimage as nd
import sys
A=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int)
dm=np.abs(A-np.array([255,0,255])).max(2)
# piksel "czysty" = daleko od różu i bez zabarwienia (G nie zaniżone względem R i B)
tint=np.minimum(A[...,0],A[...,2])-A[...,1]
pure=(dm>110)&(tint<45)
mg=dm<110
P=7.2;o=-1.0
n=np.zeros((320,240,3),np.uint8);m=np.zeros((320,240),bool)
for j in range(160,245):
    y0=int(round(o+j*P));y1=int(round(o+(j+1)*P))
    for i in range(55,185):
        x0=int(round(o+i*P));x1=int(round(o+(i+1)*P))
        c=A[y0:y1,x0:x1].reshape(-1,3);pu=pure[y0:y1,x0:x1].reshape(-1)
        if pu.mean()>=0.5:
            m[j,i]=True
            # środek komórki ważniejszy: mediana czystych pikseli z wnętrza
            yi0,yi1,xi0,xi1=y0+1,y1-1,x0+1,x1-1
            ci=A[yi0:yi1,xi0:xi1].reshape(-1,3);pi=pure[yi0:yi1,xi0:xi1].reshape(-1)
            src=ci[pi] if pi.sum()>=3 else c[pu]
            n[j,i]=np.median(src,0)
# usuń pojedyncze wystające komórki
m=nd.binary_fill_holes(m)
lab,k=nd.label(m,np.ones((3,3)));sz=nd.sum(m,lab,range(1,k+1));m=lab==(1+np.argmax(sz))
np.save('/tmp/w/nm_'+sys.argv[2]+'.npy',m);Image.fromarray(n).save('/tmp/w/n_'+sys.argv[2]+'.png')
e=m&~nd.binary_erosion(m);c=n[e].astype(int)
print('cells',m.sum(),'edge',e.sum(),'pinkish',((np.minimum(c[:,0],c[:,2])-c[:,1])>40).sum())
pk=np.zeros_like(n);pk[:]=(255,0,200)
oo=np.where(m[...,None],n,pk)[160:245,55:185]
Image.fromarray(oo).resize((oo.shape[1]*9,oo.shape[0]*9),Image.NEAREST).save('/tmp/w/pk4.png')
