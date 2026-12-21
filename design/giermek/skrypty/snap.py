exec(open('/tmp/s/al.py').read().split('head=')[0])
P=7.2;OFF=6.2-7.2  # granica komórki
def snap(A,P=P,ox=OFF,oy=OFF):
    H,W,_=A.shape
    nx=int((W-ox)/P);ny=int((H-oy)/P)
    out=np.zeros((ny,nx,3),np.uint8)
    for j in range(ny):
        y0=int(round(oy+j*P+1.6));y1=int(round(oy+(j+1)*P-1.6))
        y0=max(y0,0)
        for i in range(nx):
            x0=int(round(ox+i*P+1.6));x1=int(round(ox+(i+1)*P-1.6));x0=max(x0,0)
            out[j,i]=np.median(A[y0:y1,x0:x1].reshape(-1,3),0)
    return out
import sys
for k in ['tun','gol','mie','bul']:
    s=snap(load(k));Image.fromarray(s).save('/tmp/w/n_%s.png'%k);print(k,s.shape)
