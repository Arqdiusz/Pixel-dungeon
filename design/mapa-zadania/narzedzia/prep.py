from PIL import Image, ImageFilter, ImageDraw
import numpy as np, json
def novoid(im):
    a=np.array(im.convert('RGBA')); c=a[2,2,:3].astype(int)
    d=np.abs(a[:,:,:3].astype(int)-c).sum(2)
    a[d<6,3]=0
    return Image.fromarray(a)
for k in ['village','road1','road3','forest','tower','mill','meadow']:
    im=novoid(Image.open(k+'.png'))
    w,h=im.size
    im.resize((w//16,h//16),Image.BOX).save(f'out/wyspa_{k}.png')
    if k=='village': im.resize((w//4,h//4),Image.BOX).save('out/wies_mapa.png')
# mgła: biały = nieodkryte
T=8; W=48
m=Image.new('L',(W*T,W*T),255); d=ImageDraw.Draw(m)
pts=[(1,23),(6,23),(12,23),(18,23),(23,23),(24,18),(22,12),(22,8),(16,16),(12,16),(10,24),(12,28),(16,30),(20,26),(28,23),(32,25),(31,28),(23,30),(23,34)]
for x,y in pts:
    r=6.5*T; d.ellipse([x*T-r,y*T-r,x*T+r,y*T+r],fill=0)
m=m.filter(ImageFilter.GaussianBlur(10))
fog=Image.new('RGBA',m.size,(0,0,0,0)); fog.putalpha(m)
fog.save('out/mgla_wies.png')
