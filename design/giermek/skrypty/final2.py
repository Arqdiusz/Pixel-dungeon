exec(open('/tmp/s/split.py').read().split("if __name__")[0])
O='/home/user/art/img/';P='/mnt/project-files/eq-bron/'
nm={'gol':'golas','tun':'tunika','sko':'skora'};wn={'pk':'miecz','pb':'bulawa'}
icons=[]
for k in wn:
    out,Wn,H=split(k)
    lab,n=nd.label(Wn,np.ones((3,3)));sz=nd.sum(Wn,lab,range(1,n+1));Wn=lab==(1+np.argmax(sz))
    # warstwy
    Image.fromarray(np.dstack([out,(Wn*255).astype(np.uint8)]),'RGBA').save(P+'bron-%s.png'%wn[k])
    Image.fromarray(np.dstack([N[k],(H*255).astype(np.uint8)]),'RGBA').save(P+'palce-%s.png'%wn[k])
    ic=Image.fromarray(np.dstack([out,(Wn*255).astype(np.uint8)]),'RGBA');bb=ic.getbbox();ic=ic.crop((bb[0]-1,bb[1]-1,bb[2]+1,bb[3]+1))
    ic.save(P+'ikona-%s.png'%wn[k]);ic.resize((ic.width*5,ic.height*5),Image.NEAREST).save(O+'ikona-%s.png'%wn[k])
    # złożenie: obraz = broń (z dorysowaną rękojeścią) + palce na wierzchu
    N[k+'s']=np.where(H[...,None],N[k],out);M[k+'s']=Wn|H
    for b in nm:
        r=compose3(b,k+'s',True)
        for d in (O,P): Image.fromarray(r).save(d+'%s-%s.png'%(nm[b],wn[k]))
        Image.fromarray(r).crop((50,150,180,245)).save(O+'z-%s-%s.png'%(nm[b],wn[k]))
    # warstwa w podglądzie: broń | palce
    pk=np.zeros_like(out);pk[:]=(255,0,200)
    a=np.where(Wn[...,None],out,pk)[165:238,60:180];h=np.where(H[...,None],N[k],pk)[165:238,60:180]
    Image.fromarray(np.concatenate([a,h[:,10:60]],1)).resize((170*5,73*5),Image.NEAREST).save(O+'wc-%s.png'%wn[k])
rows=[]
for b in ['gol','tun','sko']:
    for k in [None,'pks','pbs']:
        im=N[b] if k is None else compose3(b,k,True);rows.append(im[20:320,40:200])
cc=np.concatenate(rows,1);im=Image.fromarray(cc).resize((cc.shape[1]*2,cc.shape[0]*2),Image.NEAREST)
for d in (O,P): im.save(d+'podglad-9.png')
z=np.concatenate([compose3(b,'pbs',True)[158:205,66:112] for b in ['gol','tun','sko']],1)
Image.fromarray(z).resize((z.shape[1]*7,z.shape[0]*7),Image.NEAREST).save('/tmp/w/chk.png')
