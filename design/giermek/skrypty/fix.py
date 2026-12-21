exec(open('/tmp/s/erase.py').read())
import cv2
for k in ['pk','pb']:
    N[k]=np.asarray(Image.open('/tmp/w/n_%s.png'%k));M[k]=np.load('/tmp/w/nm_%s.npy'%k)
yy,xx=np.mgrid[:320,:240]
BOX=(yy>=150)&(yy<=215)&(xx>=55)&(xx<=110)
def cls(img):
    h=cv2.cvtColor(img,cv2.COLOR_RGB2HSV).astype(int)
    hue=(h[...,0]<=22)|(h[...,0]>=165)
    skin=hue&(h[...,1]>70)&(h[...,2]>150)
    line=hue&(h[...,1]>80)&(h[...,2]<=150)&(h[...,2]>25)
    lum=img.astype(int)@[30,59,11]
    return skin,line,lum
def km(c,k):
    c=np.float32(c);k=min(k,len(c))
    _,lab,cen=cv2.kmeans(c,k,None,(cv2.TERM_CRITERIA_EPS+cv2.TERM_CRITERIA_MAX_ITER,50,0.5),5,cv2.KMEANS_PP_CENTERS)
    return lab.ravel(),cen
def handmask(img,L):
    s,l,_=cls(img)
    light=s&L&BOX
    lab,n=nd.label(light);sz=nd.sum(light,lab,range(1,n+1));light=lab==(1+np.argmax(sz))
    light=nd.binary_fill_holes(light)
    ring=nd.binary_dilation(light,np.ones((3,3)))&~light&l&L
    return light,ring
def remap(layer,L,base,bmask,K=4):
    out=layer.copy()
    light,ring=handmask(layer,L)
    s2,l2,lu2=cls(base)
    for a,b,k in ((light,s2&bmask,K),(ring,l2&bmask,2)):
        if b.sum()<5 or a.sum()==0: continue
        la,ca=km(layer[a],k);lb,cb=km(base[b],k)
        oa=np.argsort(ca@[30,59,11]);ob=np.argsort(cb@[30,59,11])
        # kolor docelowy: najczęstszy rzeczywisty kolor bazy w danym klastrze (paleta bazy, nie średnia)
        tgt={}
        bc=base[b]
        for r,(ia,ib) in enumerate(zip(oa,ob)):
            cc=bc[lb==ib].astype(float);tgt[ia]=cc[np.argmin(((cc-cb[ib])**2).sum(1))]
        out[a]=np.array([tgt[i] for i in la])
    return out
def compose3(b,k,fix=True):
    L=M[k];lay=N[k]
    # 1. wymaż starą dłoń bazy (jak wcześniej)
    if b=='tun': er=hand(b)&~L;base=np.where(er[...,None],N['mie'],N[b])
    elif b=='gol': base=N[b].copy()
    else:
        top=np.nonzero(L[:,80:100].any(1))[0].min()+4;er=hand(b)&~L&(yy>=top);base=N[b].copy()
        for y,x in zip(*np.nonzero(er)):
            for dx in range(1,30):
                hit=[q for q in (x-dx,x+dx) if 0<=q<240 and not er[y,q] and not hand(b)[y,q]]
                if hit: base[y,x]=N[b][y,hit[0]];break
    if not fix: return np.where(L[...,None],lay,base)
    # 2. paleta skóry: z ręki tej bazy (przedramię + dłoń w pudełku)
    s2,l2,_=cls(N[b]);bm=(s2|l2)&BOX&hand(b) if b!='gol' else (s2|l2)&BOX&(xx<100)
    if b=='tun': bm=(s2|l2)&BOX&hand(b)
    lay=remap(lay,L,N[b],nd.binary_dilation(bm,np.ones((3,3))))
    # 3. szew: w pasie nadgarstka górne wiersze warstwy ustępują skórze bazy
    top=np.nonzero((L&BOX&(xx>=78)&(xx<=102)).any(1))[0].min()
    sb,lb,_=cls(N[b])
    band=(yy>=top)&(yy<=top+3)&(xx>=75)&(xx<=105)
    keep_base=band&(sb|lb)
    L2=L&~keep_base
    return np.where(L2[...,None],lay,base)
