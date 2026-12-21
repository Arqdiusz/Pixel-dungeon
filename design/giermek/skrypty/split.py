exec(open('/tmp/s/fix.py').read())
def split(k):
    L=M[k];img=N[k]
    light,ring=handmask(img,L)
    H=nd.binary_fill_holes(light|ring)&L
    W=L&~H                      # widoczna broń
    pts=np.argwhere(W).astype(float);c=pts.mean(0)
    u=np.linalg.svd(pts-c)[2][0]  # oś broni (y,x)
    v=np.array([-u[1],u[0]])
    def ts(p): d=np.asarray(p,float)-c;return d@u,d@v
    # szerokość rękojeści przy dłoni
    hp=np.argwhere(H);th,_=ts(hp);t0,t1=th.min(),th.max()
    wp=np.argwhere(W);tw,sw=ts(wp)
    sides=[(tw>t0-4)&(tw<t0),(tw>t1)&(tw<t1+4)]
    rng=[(sw[n].min(),sw[n].max()) if n.sum() else (0,99) for n in sides]
    smin,smax=min(rng,key=lambda r:r[1]-r[0])
    out=img.copy();Wn=W.copy()
    for (y,x) in hp:
        t,s=ts((y,x))
        if s<smin-0.3 or s>smax+0.3: continue
        best=None
        for kk in np.arange(0.5,40,0.5):
            for sg in (-1,1):
                q=np.round(np.array([y,x])+sg*kk*u).astype(int)
                if 0<=q[0]<320 and 0<=q[1]<240 and W[q[0],q[1]]:
                    best=q;break
            if best is not None: break
        if best is not None: out[y,x]=img[best[0],best[1]];Wn[y,x]=True
    return out,Wn,H
if __name__=='__main__':
    rows=[]
    for k in ['pk','pb']:
        out,Wn,H=split(k)
        np.save('/tmp/w/W_%s.npy'%k,Wn);np.save('/tmp/w/H_%s.npy'%k,H);Image.fromarray(out).save('/tmp/w/Wimg_%s.png'%k)
        pk=np.zeros_like(out);pk[:]=(255,0,200)
        a=np.where(Wn[...,None],out,pk)[160:240,55:185];b=np.where(H[...,None],N[k],pk)[160:240,55:185]
        rows.append(np.concatenate([a,b],1))
    z=np.concatenate(rows,0);Image.fromarray(z).resize((z.shape[1]*5,z.shape[0]*5),Image.NEAREST).save('/tmp/w/split.png')
