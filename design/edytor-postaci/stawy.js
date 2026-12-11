// Ruchoma kukła (10.12): szkielet 3D liczony z wymiarów modelu ciała (Cialo.model), stawy na zawiasach.
// Każda część to stos przekrojów (elips) albo elipsoida; rysunek = otoczki rzutów, najpierw obrys, potem wypełnienie,
// części posortowane od najdalszej. Kąty w C.staw (stopnie), widok: obrót kamery wokół pionu i z góry.
(function(){
const K=Chars39._k, {INK,NS,fx,prepC,ANK,GRD}=K;
const CX=100, rad=Math.PI/180, lerp=(a,b,t)=>a+(b-a)*t;
let fid=0;
// ---------- wektory i macierze ----------
const Rx=a=>{const c=Math.cos(a*rad),s=Math.sin(a*rad);return [1,0,0, 0,c,-s, 0,s,c]};
const Ry=a=>{const c=Math.cos(a*rad),s=Math.sin(a*rad);return [c,0,s, 0,1,0, -s,0,c]};
const Rz=a=>{const c=Math.cos(a*rad),s=Math.sin(a*rad);return [c,-s,0, s,c,0, 0,0,1]};
const mul=(A,B)=>{const r=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)r.push(A[i*3]*B[j]+A[i*3+1]*B[3+j]+A[i*3+2]*B[6+j]);return r};
const mm=(...Ms)=>Ms.reduce(mul);
const ap=(M,v)=>[M[0]*v[0]+M[1]*v[1]+M[2]*v[2],M[3]*v[0]+M[4]*v[1]+M[5]*v[2],M[6]*v[0]+M[7]*v[1]+M[8]*v[2]];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const I3=[1,0,0,0,1,0,0,0,1];

// ---------- pozy bazowe ----------
const L0={p:0,b:0,o:0,l:0}, N0={p:0,b:0,o:0,k:0,s:0};
const POZY={
 stoi:{t:'Stoi'},
 swob:{t:'Stoi swobodnie',gb:4,go:-8,tb:-2,rP:{b:6,l:12},rL:{b:5,l:18,o:-10},nP:{b:3},nL:{b:-2,k:8,o:-8}},
 idzie:{t:'Idzie',widok:90,tp:4,rP:{p:-24,l:12},rL:{p:26,l:22},nP:{p:24,k:8,s:-10},nL:{p:-18,k:24,s:16}},
 lawa:{t:'Siedzi na ławie',lawa:1,tp:4,gp:4,rP:{p:24,b:4,l:48},rL:{p:24,b:-2,l:48},nP:{p:88,b:4,k:88},nL:{p:88,b:-2,k:88}},
 ziemia:{t:'Siedzi na ziemi',tp:-12,rP:{p:-32,b:12,l:4},rL:{p:-32,b:12,l:4},nP:{p:86,b:6,k:4,s:-10},nL:{p:86,b:6,k:4,s:-10}},
 kuczna:{t:'Siedzi z kolanami pod brodą',widok:90,tp:24,gp:8,rP:{p:50,l:70},rL:{p:50,l:70},nP:{p:120,k:140},nL:{p:120,k:140}},
 kleczy:{t:'Klęczy',nP:{k:90,s:40},nL:{k:90,s:40}},
 plecy:{t:'Leży na plecach',widok:90,cp:-90,gp:-6,rP:{b:8,l:6},rL:{b:8,l:6},nP:{p:4},nL:{p:30,k:50}},
 bok:{t:'Leży na boku',cb:-90,tp:8,gp:6,rP:{p:40,l:60},rL:{p:24,b:-40,l:20},nP:{p:34,k:44},nL:{p:22,k:30}},
 brzuch:{t:'Leży na brzuchu',widok:90,cp:90,gp:-40,rP:{p:160,b:20,l:100},rL:{p:160,b:20,l:100},nL:{k:30}},
 rece:{t:'Ręce w górę',rP:{b:128,l:24},rL:{b:128,l:24}}
};
const pelna=S=>{S=S||{};return {cp:0,cb:0,co:0,tp:0,tb:0,to:0,gp:0,gb:0,go:0,widok:0,widokP:0,lawa:0,...S,rP:{...L0,...(S.rP||{})},rL:{...L0,...(S.rL||{})},nP:{...N0,...(S.nP||{})},nL:{...N0,...(S.nL||{})}}};
// poza z listy jako ustawienia C.staw (bez pola t)
const poza=k=>{const P=JSON.parse(JSON.stringify(POZY[k]||{}));delete P.t;return {poza:k,...P}};

// ---------- geometria ----------
const NR=28;
// przekrój: elipsa w płaszczyźnie poziomej (x szerokość, z głębokość), środek z przesunięciem w z
const ring=(x,y,z,rx,rz)=>{const P=[];for(let i=0;i<NR;i++){const t=i/NR*2*Math.PI;P.push([x+rx*Math.cos(t),y,z+rz*Math.sin(t)])}P.q={x,y,z,rx,rz};return P};
// elipsoida o półosiach rx,ry,rz
const ell=(x,y,z,rx,ry,rz)=>{const P=[];for(let j=1;j<10;j++){const v=j/10*Math.PI,sv=Math.sin(v),cv=Math.cos(v);for(let i=0;i<20;i++){const u=i/20*2*Math.PI;P.push([x+rx*sv*Math.cos(u),y-ry*cv,z+rz*sv*Math.sin(u)])}}P.push([x,y-ry,z],[x,y+ry,z]);return P};
function hull(P){P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);if(P.length<3)return P;
 const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];
 for(const p of P){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
 for(let i=P.length-1;i>=0;i--){const p=P[i];while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}
 return lo.slice(0,-1).concat(up.slice(0,-1))}
const pathOf=H=>'M'+H.map(p=>fx(p[0])+' '+fx(p[1])).join('L')+'Z';

// ---------- szkielet ----------
function szkielet(C){
 const m=Cialo.model(C), S=pelna(C.staw), B=m.B, D=m.D;
 const {ct,hs,headCY,NW,sh,ch,wa,hp,tum,g,tW,xK,xA,kn,cf,an,yA,yS,yW,yH,yBel,yC,yK}=m;
 const H0=[CX,yH,0];                                       // korzeń: środek miednicy
 const side=k=>k<0?1:-1;                                   // k=-1 prawa strona postaci (lewa na ekranie)
 // macierze stawów
 const Rv=mm(Rx(-S.widokP),Ry(S.widok));
 const Rr=mm(Rv,Rz(S.cb),Rx(-S.cp),Ry(S.co));
 const nodes={};
 const node=(name,parent,pivot,R)=>{const P=parent?nodes[parent]:null;const Rw=P?mul(P.Rw,R):R;const pw=P?P.X(pivot):ap(Rw,sub(pivot,H0));
  const n={Rw,X:p=>add(pw,ap(Rw,sub(p,pivot)))};nodes[name]=n;return n};
 node('miednica',null,H0,Rr);
 // kręgosłup: płynny łuk od bioder (ledzwie0) przez brzuch, talię i środek pleców po klatkę (cały skłon rozłożony równomiernie)
 const yM0=lerp(yA,yW,.5), Rk=w=>mm(Rz(S.tb*w),Rx(-S.tp*w),Ry(S.to*w));
 node('ledzwie0','miednica',[CX,lerp(yH,yC,.1),0],Rk(.18));
 node('ledzwie1','ledzwie0',[CX,yBel,0],Rk(.24));
 node('kreg','ledzwie1',[CX,yW,0],Rk(.26));
 node('kreg2','kreg',[CX,yM0,0],Rk(.20));
 node('klatka','kreg2',[CX,yA,0],Rk(.12));
 node('glowa','klatka',[CX,ct,0],mm(Rz(S.gb),Rx(-S.gp),Ry(S.go)));
 // ręce: bark z modelu, dłoń zwisa jak w kukle z przodu
 const pose0={...C,pose:{...(C.pose||{}),rA:0,lA:0,rL:1,lL:1}};
 const A=(()=>{const P=pose0.pose,aY=m.V2?Math.max(0,(m.arm-12.5)*.6):0;const SR=[CX-m.sh+(m.V2?Math.min(8,m.arm*.55):5)-(P.barkX||0),m.ct+13+aY+(P.barkY||0)];
  const hY=SR[1]+(m.hy+6-SR[1])*.7, ox=Math.max(m.hp+2,m.ch+3,m.wa+m.tum*.35+2)+m.fr*.9, dxh=Math.abs((CX-ox)-SR[0]);
  return {SR,len:Math.max(30,Math.hypot(dxh,hY-SR[1])),a0:Math.atan2(dxh,hY-SR[1])/rad}})();
 const ru=m.arm*.55, rh=Math.max((m.V2?5:10)*.5,m.arm*.3), rd=Math.min(m.fr*.92,m.arm*.52), Lu=A.len*.5, Lf=A.len*.46;
 for(const k of [-1,1]){const J=k<0?S.rP:S.rL, s=side(k), id=k<0?'P':'L', x=CX+k*(CX-A.SR[0]);
  node('ramie'+id,'klatka',[x,A.SR[1],0],mm(Rz(s*(J.b+A.a0)),Rx(J.p),Ry(-s*J.o)));
  node('przedr'+id,'ramie'+id,[x,A.SR[1]+Lu,0],Rx(J.l));
  const hx=x+k*1.5, hipX=CX+k*(g+tW*.9), hipY=lerp(yH,yC,.35), N=k<0?S.nP:S.nL;
  node('udo'+id,'miednica',[hipX,hipY,0],mm(Rz(s*N.b),Rx(N.p),Ry(-s*N.o)));
  node('lydka'+id,'udo'+id,[CX+k*xK,yK,0],Rx(-N.k));
  node('stopa'+id,'lydka'+id,[CX+k*xA,ANK,0],Rx(-N.s));
  nodes['ramie'+id].geo={x,y:A.SR[1],hx};nodes['udo'+id].geo={hipX,hipY};}
 // ---------- części (grupy) ----------
 const G=[];  // {pts:[[poly3d...]], fill, n:nazwa}
 const skin=C.look.skin;
 const flat=r=>(r.flat=1,r);
 const bryla=(rings,i)=>{const r=rings[i],q=r.q;if(!q||r.flat)return r;const d=Math.min(...[rings[i-1],rings[i+1]].filter(Boolean).map(x=>Math.hypot(x.q.x-q.x,x.q.y-q.y,x.q.z-q.z)));
  const ry=Math.min(Math.max(q.rx,q.rz)*.85,Math.max(d*.85,Math.min(q.rx,q.rz)*.45));return ell(q.x,q.y,q.z,q.rx,ry,q.rz)};
 const piece=(n,rings)=>{const E=rings.map((r,i)=>bryla(rings,i)),P=[];for(let i=0;i<rings.length-1;i++)P.push(E[i].concat(E[i+1]));return P};
 const tr=(nd,P)=>P.map(nd.X);
 // tułów: gęste płaskie przekroje wzdłuż kręgosłupa (zachowane wcięcie talii u kobiet i gładki łuk przy skłonie bez guzów)
 const sec=(y,w,F,Bk)=>ring(CX,y,(F-Bk)/2,w,(F+Bk)/2);
 // pośladki: dwie okrągłe bryły na miednicy (pełne przy każdym zgięciu uda), wypukłość z suwaka pośladków
 const pR=Math.max(D.BP*.58,hp*.42), pY=lerp(yH,yC,.2)+(m.Sk.posOp||0)*4, POS=[-1,0,1].map(k=>ell(CX+k*hp*.36,pY-(k?0:pR*.12),-(D.BP-pR*.95)-(k?0:pR*.04),hp*(k?.6:.5),Math.max(pR,(yC-yH)*.85),pR));
 const yP=pY-pR*.35, P0=[ct,NW*.9], P1=[yA,D.Bc], P2=[yP,D.BP*.97];
 const plecy=y=>{y=Math.max(ct,Math.min(yP,y));return P0[1]*(y-P1[0])*(y-P2[0])/((P0[0]-P1[0])*(P0[0]-P2[0]))+P1[1]*(y-P0[0])*(y-P2[0])/((P1[0]-P0[0])*(P1[0]-P2[0]))+P2[1]*(y-P0[0])*(y-P1[0])/((P2[0]-P0[0])*(P2[0]-P1[0]))};
 const Bk=(y,b)=>Math.max(b*.8,plecy(y)), yM=lerp(yA,yW,.5), yM1=lerp(yW,yBel,.5), yM3=lerp(yH,yBel,.5), yN0=lerp(ct,yS,.55);
 const mi=nodes.miednica, l0=nodes.ledzwie0, l1=nodes.ledzwie1, kr=nodes.kreg, kr2=nodes.kreg2, kl=nodes.klatka, gl=nodes.glowa;
 const HR=[Math.max(15,m.F.hw*1.12)*hs,Math.max(18,m.F.hh*1.12)*hs,Math.max(17,m.F.hw*1.25)*hs], HC=[CX,headCY-3*hs,0];
 const wBel=lerp(wa,hp,.62)+tum*.35, fBel=D.bel, bBel=Bk(yBel,lerp(D.Bw,D.Bh,.7));
 const wW=wa+tum*.12, fW=D.Fw+tum*.2, bW=Bk(yW,D.Bw);
 const wH=Math.max(hp,g+2*tW-1), fH=D.Fh, bH=D.Bh*.95;
 const wM=lerp(ch,wW,.48), fM=lerp(D.Fc,fW,.54), bM=Bk(yM,lerp(D.Bc,bW,.5));
 const yC0=lerp(yH,yC,.68), yWA=lerp(yW,yM,.5), yMA=lerp(yM,yA,.5);
 const st=[
  [yC0,mi,g+2*tW*.92,D.TF*1.02,D.Bh*.7],
  [yH,mi,wH,fH,bH],
  [yM3,l0,lerp(wH,wBel,.5),lerp(fH,fBel,.5),Bk(yM3,lerp(bH,bBel,.5))],
  [yBel,l1,wBel,fBel,bBel],
  [yM1,l1,lerp(wBel,wW,.5),lerp(fBel,fW,.5),Bk(yM1,lerp(bBel,bW,.5))],
  [yW,kr,wW,fW,bW],
  [yWA,kr,lerp(wW,wM,.5),lerp(fW,fM,.5),Bk(yWA,lerp(bW,bM,.5))],
  [yM,kr2,wM,fM,bM],
  [yMA,kr2,lerp(wM,ch,.5),lerp(fM,D.Fc,.5),Bk(yMA,lerp(bM,D.Bc*.8,.5))],
  [yA,kl,ch,D.Fc,Bk(yA,D.Bc*.8)],
  [yS-1,kl,sh*.97,D.Fc*.8,Bk(yS-1,D.Bc*.7)],
  [yN0,kl,lerp(NW,sh,.6),lerp(NW*.9,D.Fc*.8,.5),Bk(yN0,NW)],
  [ct+1,kl,NW*1.02,NW*.9,NW*.92]
 ].map(([y,nd,w,F,Bk0])=>tr(nd,sec(y,w,F,Bk0)));
 // szyja włączona płynnie do tułowia (brak czarnego szwu u nasady szyi)
 const nBot=st[st.length-1], nTopR=ring(CX,headCY+15*hs,-HR[2]*.15,NW*.92,NW*.9), nTop=tr(gl,nTopR);
 const nMidR=ring(CX,lerp(ct+1,headCY+15*hs,.5),-HR[2]*.07,NW*.96,NW*.9), nMid=nMidR.map(p=>{const a=kl.X(p),b=gl.X(p);return [(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]});
 const capBot=tr(mi,ell(CX,yC0,(D.TF*1.02-D.Bh*.7)/2,g+2*tW*.92,Math.min(7,(yC-yH)*.4),(D.TF*1.02+D.Bh*.7)/2));
 const tors=[capBot,...POS.map(P=>tr(mi,P))];
 for(let i=0;i<st.length-1;i++)tors.push(st[i].concat(st[i+1]));
 tors.push(nBot.concat(nMid),nMid.concat(nTop));
 G.push({n:'tulow',P:tors,fill:skin});
 // biust (bez szczegółów): elipsoidy z kształtu piersi z przodu
 if(m.V2&&m.G){const pB=(m.Pf.biust??1);for(const sd of m.G.sides){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<36;i++){const [x,y]=sd.P(i*10*rad);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const rx=(x1-x0)/2, ry=(y1-y0)/2, rz=Math.min(rx,ry)*.95*pB, yc=(y0+y1)/2, zc=lerp(D.Fc*.55,D.Fc*.3,0)+rz*.35;
  G.push({n:'piers',P:[tr(kl,ell((x0+x1)/2,yc,zc,rx*.98,ry,rz))],fill:skin});}}
 // ręce
 for(const id of ['P','L']){const k=id==='P'?-1:1, r=nodes['ramie'+id], f=nodes['przedr'+id], {x,y,hx}=r.geo;
  G.push({n:'ramie',P:[tr(r,ell(x,y+ru*.2,0,ru*1.05,ru*1.1,ru*1.05)),...piece(0,[ring(x,y+ru*.4,0,ru,ru*.95),ring(x,y+Lu,0,lerp(ru,rh,.4),lerp(ru,rh,.4)*.95)]).map(P=>tr(r,P))],fill:skin});
  const re=lerp(ru,rh,.4);
  G.push({n:'przedr',P:[tr(f,ell(x,y+Lu,0,re,re,re)),...piece(0,[ring(x,y+Lu,0,re,re*.95),flat(ring(x,y+Lu+Lf*.35,0,lerp(re,rh,.3),lerp(re,rh,.3)*.9)),ring(hx,y+Lu+Lf,0,rh*.9,rh*.75)]).map(P=>tr(f,P)),tr(f,ell(hx,y+Lu+Lf+rd*.6,0,rd,rd*1.05,rd*.85))],fill:skin});}
 // nogi
 const lY=B.lydY??.3, yCv=yK+(ANK-yK)*lY, cW=Math.max(cf*.95,kn*1.04*(B.lyd??1));
 for(const id of ['P','L']){const k=id==='P'?-1:1, u=nodes['udo'+id], l=nodes['lydka'+id], st=nodes['stopa'+id], {hipX,hipY}=u.geo;
  const xk=CX+k*xK, xa=CX+k*xA, xc=CX+k*lerp(xK,xA,lY), tz=(D.TF-D.TB)/2, kz=(D.KF-D.KB)/2;
  G.push({n:'udo',P:[tr(u,ell(hipX,hipY,tz,tW*.95,tW*.55,D.TD/2*.95)),...piece(0,[ring(hipX,hipY,tz,tW,D.TD/2),flat(ring(lerp(hipX,xk,.5),lerp(hipY,yK,.5),lerp(tz,kz,.5),lerp(tW,kn,.6),lerp(D.TD,D.KD,.6)/2)),ring(xk,yK,kz,kn,D.KD/2)]).map(P=>tr(u,P))],fill:skin});
  const fl=D.fl, fh=GRD-ANK;
  G.push({n:'lydka',P:[tr(l,ell(xk,yK,kz,kn,kn,D.KD/2)),...piece(0,[ring(xk,yK,kz,kn,D.KD/2),flat(ring(xc,yCv,-cW*.15,cW,cW*1.05)),ring(xa,ANK,0,an,D.aw*1.2)]).map(P=>tr(l,P))],fill:skin});
  G.push({n:'stopa',P:[tr(st,ell(xa,ANK+fh*.25,0,an*1.2,fh*.6,D.aw*1.35)),tr(st,ell(xa+k*1,ANK+fh*.6,fl*.32,an*1.3,fh*.45,fl*.6))],fill:skin});}
 // głowa: elipsoida, twarz i włosy z punktów na powierzchni
 const nos=naGlowie(HC,HR,0,.2,1.0), ns=HR[0]*.13*(m.Pf.nos??1);  // nos: wypukłość na obrysie z boku
 G.push({n:'glowa',P:[tr(gl,ell(...HC,...HR).concat(ell(nos[0],nos[1],nos[2]-ns*.3,ns*.8,ns*1.3,ns*1.4)))],fill:skin,glowa:true});
 return {m,S,G,gl,HC,HR,nodes};
}

// punkt na powierzchni głowy w kierunku (u w poziomie, v w pionie), w radianach
const naGlowie=(HC,HR,u,v,s=1)=>[HC[0]+HR[0]*s*Math.sin(u)*Math.cos(v),HC[1]+HR[1]*s*Math.sin(v),HC[2]+HR[2]*s*Math.cos(u)*Math.cos(v)];

function rysuj(C,opt={}){
 C=prepC(C);
 const S0=pelna(C.staw), C2={...C,staw:{...S0,widok:S0.widok+(opt.obrot||0)}};
 const {m,S,G,gl,HC,HR}=szkielet(C2);
 const hair=C.look.hair||'#5a3a22', bald=C.look.style==='bald', ow=2.6;
 // rzut: po ziemi (najniższy punkt na GRD)
 let maxY=-1e9,minY=1e9,minX=1e9,maxX=-1e9;
 for(const g of G)for(const P of g.P)for(const p of P){maxY=Math.max(maxY,p[1]);minY=Math.min(minY,p[1]);minX=Math.min(minX,p[0]);maxX=Math.max(maxX,p[0])}
 const dy=GRD-maxY, dx=CX-(minX+maxX)/2;
 const pr=p=>[p[0]+dx,p[1]+dy,p[2]];
 for(const g of G){g.P=g.P.map(P=>P.map(pr));let z=0,n=0;for(const P of g.P)for(const p of P){z+=p[2];n++}g.z=z/n+(/ramie|przedr/.test(g.n)?3:0);g.H=g.P.map(P=>hull(P))}
 G.sort((a,b)=>a.z-b.z);
 const X=p=>pr(gl.X(p));
 const fid0='st'+(++fid), kk=(m.B.h||1), br=(3.4/kk).toFixed(2), ob=(ow*.55/kk).toFixed(2);
 let s=`<defs><filter id="${fid0}Obly" x="-45%" y="-35%" width="190%" height="170%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${br}" result="b"/><feColorMatrix in="b" type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 20 -8"/></filter><filter id="${fid0}Obrys" x="-45%" y="-35%" width="190%" height="170%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${br}" result="b"/><feColorMatrix in="b" type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 20 -8" result="t"/><feGaussianBlur in="t" stdDeviation="${ob}" result="o"/><feColorMatrix in="o" type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 18 -3"/></filter></defs><ellipse fill="#000" opacity=".22" cx="${fx(CX)}" cy="${fx(GRD+3)}" rx="${fx((maxX-minX)/2+10)}" ry="6"/>`;
 // ława: pod najniższym punktem miednicy
 if(S.lawa){const T=G.find(g=>g.n==='tulow');let by=-1e9,x0=1e9,x1=-1e9;for(const P of T.P)for(const p of P){if(p[1]>by)by=p[1];}
  for(const P of T.P)for(const p of P)if(p[1]>by-12){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0])}
  const W=getComputedStyle(document.documentElement).getPropertyValue('--pg-drewno').trim()||'#8a6a44', a=x0-10, b=x1+10, t=by-1;
  s+=`<g stroke="${INK}" stroke-width="2" stroke-linejoin="round" ${NS} fill="${W}"><path d="M${fx(a+4)} ${fx(t+5)}H${fx(a+10)}V${fx(GRD+2)}H${fx(a+4)}Z"/><path d="M${fx(b-10)} ${fx(t+5)}H${fx(b-4)}V${fx(GRD+2)}H${fx(b-10)}Z"/><path d="M${fx(a)} ${fx(t)}H${fx(b)}V${fx(t+6)}H${fx(a)}Z"/></g>`;}
 // włosy z tyłu głowy (rzucone pod głowę)
 const hairBack=[], hairFront=[], bun=[];
 if(!bald){for(let i=0;i<=24;i++)for(let j=0;j<=12;j++){const u=i/24*2*Math.PI, v=-Math.PI/2+j/12*Math.PI*.62, p=naGlowie(HC,HR,u,v,1.07);
   const front=Math.cos(u)>.15, top=v<-.5;if(!front||top)hairBack.push(X(p));}
  if(['bun','braid'].includes(C.look.style)){const b=naGlowie(HC,HR,Math.PI,-1.0,1.08), r=8.5*m.hs;for(let i=0;i<32;i++){const t=i/32*2*Math.PI;for(let j=0;j<11;j++){const v=(j/10-.5)*Math.PI;bun.push(X([b[0]+r*Math.cos(t)*Math.cos(v),b[1]+r*Math.sin(v),b[2]+r*Math.sin(t)*Math.cos(v)]))}}}}
 for(const g of G){
  const bunD=bun.length?`<path fill="${hair}" stroke="${INK}" stroke-width="${ow}" stroke-linejoin="round" ${NS} d="${pathOf(hull(bun))}"/>`:'', bunPrzod=bun.length&&bun.reduce((a,p)=>a+p[2],0)/bun.length>X(HC)[2];
  if(g.glowa&&bun.length&&!bunPrzod){s+=bunD;}
  if(g.glowa&&hairBack.length){const H=hull(hairBack);s+=`<path fill="${hair}" stroke="${INK}" stroke-width="${ow}" stroke-linejoin="round" ${NS} d="${pathOf(H)}"/>`;}
  const dd=g.H.map(H=>`<path d="${pathOf(H)}"/>`).join('');
  if(g.glowa){s+=`<g fill="${INK}" stroke="${INK}" stroke-width="${ow}" stroke-linejoin="round" ${NS}>${dd}</g><g fill="${g.fill}">${dd}</g>`;}
  else s+=`<g fill="${INK}" filter="url(#${fid0}Obrys)">${dd}</g><g fill="${g.fill}" filter="url(#${fid0}Obly)">${dd}</g>`;  // obłe: gładkie rozmycie i łagodny próg zaokrąglają złączenia bez poszarpania
  if(g.glowa){
   // twarz: tylko części zwrócone do widza
   const vis=(u,v)=>{const p=X(naGlowie(HC,HR,u,v,1)),c=X(HC);return p[2]-c[2]>HR[2]*.12?p:null};
   const eyeR=2.3*hs(m), F=[];
   for(const e of [-1,1]){const p=vis(e*.36,.05);if(p)F.push(`<ellipse fill="${INK}" cx="${fx(p[0])}" cy="${fx(p[1])}" rx="${fx(eyeR*.8)}" ry="${fx(eyeR)}"/>`);
    const b1=vis(e*.2,-.16),b2=vis(e*.55,-.15);if(b1&&b2)F.push(`<path fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" ${NS} d="M${fx(b1[0])} ${fx(b1[1])}L${fx(b2[0])} ${fx(b2[1])}"/>`);}
   const n1=vis(0,.1),n2=vis(0,.32);if(n1&&n2)F.push(`<path fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round" ${NS} opacity=".7" d="M${fx(n1[0])} ${fx(n1[1])}L${fx(n2[0])} ${fx(n2[1])}"/>`);
   const u1=vis(-.22,.5),u2=vis(0,.53),u3=vis(.22,.5);if(u1&&u2&&u3)F.push(`<path fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" ${NS} d="M${fx(u1[0])} ${fx(u1[1])}Q${fx(u2[0])} ${fx(u2[1]+1)} ${fx(u3[0])} ${fx(u3[1])}"/>`);
   s+=F.join('');
   // włosy na powierzchni głowy: siatka, rysowane tylko oczka zwrócone do widza
   if(!bald){const NU=56,NV=28,v0=-Math.PI/2,v1=.42,c=X(HC);let d='';
    const lim=u=>Math.min(v1,-.42+.84*Math.max(0,Math.min(1,(.6-Math.cos(u))/.6)));  // linia włosów: czoło, łagodnie w dół do skroni
    for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const u0=i/NU*2*Math.PI,u1=(i+1)/NU*2*Math.PI,va=v0+(v1-v0)*j/NV,vb=v0+(v1-v0)*(j+1)/NV,um=(u0+u1)/2;
     const l0=lim(u0),l1=lim(u1);if(va>=Math.max(l0,l1))continue;const vm=(va+Math.min(vb,(l0+l1)/2))/2;
     const q=X(naGlowie(HC,HR,um,vm,1));if(q[2]-c[2]<=0)continue;
     const P=[[u0,Math.min(va,l0)],[u1,Math.min(va,l1)],[u1,Math.min(vb,l1)],[u0,Math.min(vb,l0)]].map(([u,v])=>X(naGlowie(HC,HR,u,v,1.005)));d+=pathOf(P);}
    if(d)s+=`<path fill="${hair}" stroke="${hair}" stroke-width=".8" stroke-linejoin="round" d="${d}"/>`;}
   if(bunPrzod)s+=bunD;
  }
 }
 // kadr: stała skala jak w bez ubrania, poszerzany przy wyjściu poza ramkę z uwzględnieniem skali wzrostu
 const sx=x=>100+(x-100)*kk, sy=y=>GRD+(y-GRD)*kk;
 const bx0=Math.min(0,sx(minX+dx)-14), bx1=Math.max(200,sx(maxX+dx)+14), by0=Math.min(-24,sy(minY+dy)-14), by1=Math.max(300,sy(GRD)+32);
 return `<svg viewBox="${fx(bx0)} ${fx(by0)} ${fx(bx1-bx0)} ${fx(by1-by0)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${opt.label||'Kukła'}"><g transform="translate(100 ${GRD}) scale(${(m.B.h||1).toFixed(3)}) translate(-100 ${-GRD})">${s}</g></svg>`;
}
const hs=m=>m.hs;

window.Stawy={rysuj,szkielet,POZY,poza,pelna};
})();
