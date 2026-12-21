exec(open('/tmp/s/fix.py').read())
O='/home/user/art/img/';P='/mnt/project-files/eq-bron/'
nm={'gol':'golas','tun':'tunika','sko':'skora'};wn={'pk':'miecz','pb':'bulawa'}
for k in wn:
    a=np.dstack([N[k],(M[k]*255).astype(np.uint8)])
    Image.fromarray(a,'RGBA').save(P+'warstwa-dlon-%s.png'%wn[k])
    c=Image.fromarray(a,'RGBA');bb=c.getbbox();bb=(bb[0]-2,bb[1]-2,bb[2]+2,bb[3]+2);c=c.crop(bb).resize(((bb[2]-bb[0])*6,(bb[3]-bb[1])*6),Image.NEAREST)
    for d in (O,P): c.save(d+'wc-%s.png'%wn[k])
    for b in nm:
        r=compose3(b,k,True)
        for d in (O,P): Image.fromarray(r).save(d+'%s-%s.png'%(nm[b],wn[k]))
        Image.fromarray(r).crop((50,150,180,245)).save(O+'z-%s-%s.png'%(nm[b],wn[k]))
rows=[]
for b in ['gol','tun','sko']:
    for k in [None,'pk','pb']:
        im=N[b] if k is None else compose3(b,k,True);rows.append(im[20:320,40:200])
cc=np.concatenate(rows,1);im=Image.fromarray(cc).resize((cc.shape[1]*2,cc.shape[0]*2),Image.NEAREST)
for d in (O,P): im.save(d+'podglad-9.png')
# przed/po: 2 rzędy na broń
rows=[]
for k in ['pk','pb']:
    for f in (False,True):
        rows.append(np.concatenate([compose3(b,k,f)[158:205,66:112] for b in ['gol','tun','sko']],1))
z=np.concatenate(rows,0);im=Image.fromarray(z).resize((z.shape[1]*6,z.shape[0]*6),Image.NEAREST)
for d in (O,P): im.save(d+'dlon-przed-po.png')
print(im.size)
