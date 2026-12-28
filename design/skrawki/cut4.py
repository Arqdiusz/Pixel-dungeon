import numpy as np
from PIL import Image
from scipy import ndimage as nd
import glob
src=glob.glob('/mnt/user-data/uploads/cdeea63e-image.jpg')[0]
im=np.array(Image.open(src).convert('RGB')).astype(np.int16)
bg=np.median(im[:60].reshape(-1,3),axis=0)
d=np.sqrt(((im-bg)**2).sum(2)); chroma=im.max(2)-im.min(2)
near=(d<14)&(chroma<10)
lab,n=nd.label(near)
border=set(np.unique(np.concatenate([lab[0],lab[-1],lab[:,0],lab[:,-1]])))-{0}
back=np.isin(lab,list(border))
ids=np.array([i for i in range(1,n+1) if i not in border])
area=nd.sum(np.ones_like(d),lab,ids); mean=nd.mean(d,lab,ids)
back|=np.isin(lab,ids[(area>60)&(mean<10.5)])
holes=[(int(a),round(float(m),1)) for a,m in zip(area,mean) if a>60]
print(holes)
for _ in range(1): back|=nd.binary_dilation(back)&(d<22)&(chroma<14)
fg=~back
l2,n2=nd.label(fg,structure=np.ones((3,3)))
s=nd.sum(fg,l2,range(1,n2+1))
fg=np.isin(l2,[i+1 for i,v in enumerate(s) if v>50])
fg=nd.binary_erosion(fg,iterations=1)
alpha=(nd.gaussian_filter(fg.astype(float),0.5)*255).round().astype(np.uint8)
full=Image.fromarray(np.dstack([im.astype(np.uint8),alpha]))
full.save('/tmp/cut2/out/pelne.png')
for name,(x0,y0) in zip(['skrawki_metal','skrawki_skora','skrawki_plotno','skora_zwierzeca'],[(0,0),(512,0),(0,512),(512,512)]):
    ys,xs=np.where(fg[y0:y0+512,x0:x0+512]); c=full.crop((x0+xs.min()-2,y0+ys.min()-2,x0+xs.max()+3,y0+ys.max()+3))
    c.save(f'/tmp/cut2/out/{name}.png'); w,h=c.size; k=94/max(w,h)
    r=c.resize((round(w*k),round(h*k)),Image.LANCZOS); t=Image.new('RGBA',(96,96)); t.paste(r,((96-r.width)//2,(96-r.height)//2))
    t.save(f'/tmp/cut2/out/{name}_96.png'); print(name,c.size)
b=Image.new('RGBA',full.size,(255,0,255,255)); b.alpha_composite(full); b.convert('RGB').save('/tmp/cut2/m.png')
