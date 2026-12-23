import numpy as np
from PIL import Image, ImageDraw
N=np.load('N.npy')
im=Image.open('/home/user/Pixel-dungeon/design/giermek/warstwy/baza-golas.png').convert('RGB')
for q in [(0,0),(239,0),(0,319),(239,319)]: ImageDraw.floodfill(im,q,(255,0,255),thresh=30)
b=np.asarray(im).astype(int); bm=~(b==[255,0,255]).all(2)
nm=N[...,3]>0; d=np.abs(N[...,:3]-b).sum(2)
skin=(b[...,0]>b[...,2]+45)&(b[...,0]>140)
rows=np.zeros_like(nm); rows[76:215]=True
L=nm&rows
L&=~(skin&(d<50)&bm)           # hands, neck, thighs
und=bm&~skin; und[:150]=False; und[205:]=False

# head: anything above collar that's base and matches
def sh(m,i,j): return np.roll(np.roll(m,i,0),j,1)
for it in range(2):
  p=L.astype(int); nb=sum(sh(p,i,j) for i in (-1,0,1) for j in (-1,0,1))-p
  L=L&(nb>=3)
free=~L; reach=np.zeros_like(L); reach[0,:]=reach[-1,:]=reach[:,0]=reach[:,-1]=True; reach&=free
while True:
  r2=reach.copy(); r2[1:]|=reach[:-1]; r2[:-1]|=reach[1:]; r2[:,1:]|=reach[:,:-1]; r2[:,:-1]|=reach[:,1:]; r2&=free
  if (r2==reach).all(): break
  reach=r2
hole=free&~reach
L=L|(hole&nm)
np.save('L.npy',L)
lay=np.zeros((320,240,4),np.uint8); lay[L,:3]=N[L,:3]; lay[L,3]=255
Image.fromarray(lay).save('przeszywanica-240.png')
comp=b.copy().astype(np.uint8); comp[L]=N[L,:3]
tun=np.asarray(Image.open('/home/user/Pixel-dungeon/design/giermek/warstwy/baza-tunika.png').convert('RGB')).copy(); tun2=tun.copy(); tun2[L]=N[L,:3]
diff=np.zeros((320,240,3),np.uint8); diff[bm]=[90,90,90]; diff[L]=[255,60,60]
Sx=Image.new('RGB',(960,320),'white')
for i,x in enumerate([N[...,:3].astype(np.uint8),comp,diff,tun2]): Sx.paste(Image.fromarray(x),(240*i,0))
Sx.resize((1920,640),Image.NEAREST).save('chk.png')
