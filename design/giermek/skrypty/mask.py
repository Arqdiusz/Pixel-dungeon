exec(open('/tmp/s/pipe.py').read().split('# wyrównanie')[0])
def hsv(a): return cv2.cvtColor(a.astype(np.uint8)[None] if a.ndim==2 else a.astype(np.uint8),cv2.COLOR_RGB2HSV).astype(int)
bgc=np.array([152,152,151])
HULLX={'mie':110,'bul':143}
def mask(k,thr=30):
    A=N[k];d=np.abs(A-T).max(2)
    h=hsv(A);H,S,V=h[...,0],h[...,1],h[...,2]
    yy,xx=np.mgrid[:320,:240]
    box=(yy>155)&(yy<215)&(xx<125)
    skin=((H<=20)|(H>=170))&(S>80)&box
    m=(d>thr)|skin
    ht=hsv(T);tskin=((ht[...,0]<=20)|(ht[...,0]>=170))&(ht[...,1]>80)
    blue=(H>100)&(H<130)&(S>55)&tskin&~skin
    m=nd.binary_closing(m,np.ones((2,2)))
    m&=~blue
    m=nd.binary_fill_holes(m)
    m&=~blue
    lab,n=nd.label(m,np.ones((3,3)));sz=nd.sum(m,lab,range(1,n+1))
    m=lab==(1+np.argmax(sz))
    # obrys: jeden pierścień ciemnych komórek przy masce, które różnią się od tła T albo są ciemniejsze niż T
    ring=nd.binary_dilation(m,np.ones((3,3)))&~m
    dark=(V<95)&(V<hsv(T)[...,2]-8)
    m|=ring&dark
    # usuń cienkie wypustki (komórka z <=1 sąsiadem w masce, 4-sąsiedztwo)
    for _ in range(2):
        nb=nd.convolve(m.astype(int),np.array([[0,1,0],[1,0,1],[0,1,0]]),mode='constant')
        m&=~(nb<=1)
    # część sztywna (głownia / głowica buławy) = otoczka wypukła
    core=nd.binary_opening(m,np.ones((2,2)));m&=nd.binary_dilation(core,np.ones((3,3)))
    lab,n=nd.label(m,np.ones((3,3)));sz=nd.sum(m,lab,range(1,n+1));m=lab==(1+np.argmax(sz))
    if k=='mie':  # głownia: ręcznie wyznaczony wielokąt (dolna krawędź bez obrysu zlewa się z tkaniną)
        yy=np.mgrid[:320,:240][0];xx=np.mgrid[:320,:240][1]
        poly=np.array([(112,190),(150,216),(163,226),(168,232),(167,234),(156,234),(140,224),(120,211),(112,206)],np.int32)
        hm=np.zeros((320,240),np.uint8);cv2.fillPoly(hm,[poly],1)
        xx=np.mgrid[:320,:240][1]
        cloth=((H>100)&(H<130)&(S>50))|((H>100)&(H<135)&(S>30)&(V<115)&(yy>=np.interp(xx,[112,168],[196,230])))|(((H<=25)|(H>=170))&(S>60)&(V<110))
        isbg=np.abs(A-bgc).max(2)<7
        hm=(hm>0)&~cloth&~isbg
        lab,n=nd.label(hm);sz=nd.sum(hm,lab,range(1,n+1));hm=lab==(1+np.argmax(sz))
        hm=nd.binary_fill_holes(hm)
        ring=nd.binary_dilation(hm,np.ones((3,3)))&~hm&(V<80)
        pass
        m=np.where(xx>=118,hm,m|hm)
    # mankiet: górne 2 rzędy dłoni bez koloru skóry
    yy,xx=np.mgrid[:320,:240]
    skinc=((H<=20)|(H>=170))&(S>60)
    hz=m&skinc&(xx>=80)&(xx<=100)
    top=np.nonzero(hz.any(1))[0].min()
    m&=~((yy<=top+2)&(xx>=80)&(xx<=100)&~skinc)
    return m
import sys
for k in ['mie','bul']:
    m=mask(k);np.save('/tmp/w/nm_%s.npy'%k,m)
    A=N[k].astype(np.uint8);pk=np.zeros_like(A);pk[:]=(255,0,200)
    o=np.where(m[...,None],A,pk)
    ys,xs=np.nonzero(m);print(k,ys.min(),ys.max(),xs.min(),xs.max(),m.sum())
    Image.fromarray(np.concatenate([A,o],1)[150:250,40:200].repeat(6,0).repeat(6,1) if False else np.concatenate([A[160:240,60:180],o[160:240,60:180]],1)).resize((1440,480),Image.NEAREST).save('/tmp/w/nm_%s.png'%k)
