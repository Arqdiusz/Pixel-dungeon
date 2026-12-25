# Uruchom z katalogu repo: python3 design/wrogowie/skrypty/podziel.py
# Wejscie: PNG bez tla (Arek wycina sam), wyjscie: natywne postacie (siatka 4 px) i podglad.
import numpy as np, sys
from PIL import Image, ImageDraw
from collections import deque
from natyw import natyw
src='design/wrogowie/zrodla/banda_brunona_wycieta.png'
def comps(m):
  H,W=m.shape; lab=np.zeros((H,W),int); out=[]; k=0
  for y,x in zip(*np.nonzero(m)):
    if lab[y,x]: continue
    k+=1; lab[y,x]=k; q=[(y,x)]; i=0
    while i<len(q):
      cy,cx=q[i]; i+=1
      for dy in (-1,0,1):
        for dx in (-1,0,1):
          yy,xx=cy+dy,cx+dx
          if 0<=yy<H and 0<=xx<W and m[yy,xx] and not lab[yy,xx]: lab[yy,xx]=k; q.append((yy,xx))
    out.append((len(q),k))
  return lab,out
# szare resztki tla w pelnym obrazie
a=np.asarray(Image.open(src).convert('RGBA')).astype(int)
gray=(a[...,3]>0)&(np.abs(a[...,:3]-137).max(2)<=4)
_,c=comps(gray[::2,::2]); big=sorted([s for s,_ in c],reverse=True)[:5]; print('szare plamy (px/4):',big)
n,P,f=natyw(src,4.0); print(n.shape,f)
lab,c=comps(n[...,3]>0)
c.sort(reverse=True); print('plamy',[s for s,_ in c[:10]],len(c))
main=[k for _,k in c[:6]]
boxes=[]
for k in main:
  ys,xs=np.nonzero(lab==k); boxes.append((xs.min(),xs.max(),ys.min(),ys.max(),k))
boxes.sort()
# drobne okruchy: do najblizszej postaci
small=[(s,k) for s,k in c[6:]]
own={b[4]:[b[4]] for b in boxes}
for s,k in small:
  if s<4: continue
  ys,xs=np.nonzero(lab==k); cx=xs.mean()
  b=min(boxes,key=lambda b:max(b[0]-cx,cx-b[1],0)); own[b[4]].append(k)
names=['brunon','zbojca_koscielny','dlugi','szczurek','pniak','kolek']
figs=[]
for name,b in zip(names,boxes):
  m=np.isin(lab,own[b[4]]); ys,xs=np.nonzero(m)
  o=n.copy(); o[~m]=0
  crop=Image.fromarray(o[ys.min():ys.max()+1,xs.min():xs.max()+1])
  figs.append((name,crop)); print(name,crop.size)
import os
os.makedirs('design/wrogowie/banda',exist_ok=True)
for name,cr in figs: cr.save(f'design/wrogowie/banda/{name}.png')
W=sum(f.width+10 for _,f in figs); H=max(f.height for _,f in figs)+10
sheet=Image.new('RGBA',(W,H),(154,154,154,255)); x=5
for _,fi in figs: sheet.alpha_composite(fi,(x,H-5-fi.height)); x+=fi.width+10
sheet.resize((W*2,H*2),Image.NEAREST).save('design/wrogowie/banda/podglad.png')
