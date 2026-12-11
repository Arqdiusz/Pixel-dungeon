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
 stoi:{t:'1. Stawanie'},
 kucanie:{t:'2. Kucanie',tp:26,gp:-14,rP:{p:28,b:-4,l:18},rL:{p:28,b:-4,l:18},nP:{p:114,b:16,k:134,s:-22},nL:{p:114,b:16,k:134,s:-22}},
 schylanie:{t:'3. Schylanie się',tp:88,gp:-36,rP:{p:0,b:-6,l:6},rL:{p:0,b:-6,l:6},nP:{p:-4,k:10,s:-6},nL:{p:-4,k:10,s:-6}},
 plecy:{t:'4. Leżenie',cp:-90,gp:8,zwis:false,rP:{p:4,b:10,l:6},rL:{p:4,b:10,l:6},nP:{p:2,b:4,k:4},nL:{p:2,b:4,k:4}},
 kleczy:{t:'5. Klęczenie',tp:2,rP:{p:10,b:4,l:20},rL:{p:10,b:4,l:20},nP:{p:2,b:3,k:96,s:62},nL:{p:2,b:3,k:96,s:62}},
 lawa:{t:'6. Siedzenie (krzesło)',lawa:1,tp:4,gp:4,rP:{p:24,b:2,l:50},rL:{p:24,b:2,l:50},nP:{p:88,b:4,k:88},nL:{p:88,b:4,k:88}},
 idzie:{t:'7. Chodzenie',tp:4,rP:{p:22,b:4,l:16},rL:{p:-20,b:4,l:12},nP:{p:-20,k:22,s:14},nL:{p:24,k:10,s:-8}},
 bieg:{t:'8. Bieganie',tp:14,gp:-8,rP:{p:48,b:6,l:92},rL:{p:-38,b:6,l:88},nP:{p:-32,k:94,s:24},nL:{p:58,k:86,s:-10}},
 skok:{t:'9. Skakanie',tp:-6,gp:-10,rP:{p:12,b:142,l:10},rL:{p:12,b:142,l:10},nP:{p:36,b:6,k:104,s:30},nL:{p:36,b:6,k:104,s:30}},
 gest:{t:'10. Gestykulacja',tb:-3,gb:4,go:-8,rP:{p:6,b:8,l:16},rL:{p:68,b:26,l:22},nP:{b:3},nL:{b:4,k:10}},
 pchanie:{t:'11. Dźwiganie / pchanie',tp:34,gp:-18,zwis:false,rP:{p:82,b:4,l:16},rL:{p:82,b:4,l:16},nP:{p:-28,k:18,s:22},nL:{p:32,k:42,s:-12}},
 oparcie:{t:'12. Opieranie się',tb:4,cb:-4,go:8,rP:{b:14,l:26},rL:{p:12,b:42,l:75},nP:{b:2},nL:{p:14,b:-10,k:26,s:12}},
 swob:{t:'Stoi swobodnie',gb:4,go:-8,tb:-2,rP:{b:6,l:12},rL:{b:5,l:18,o:-10},nP:{b:3},nL:{b:-2,k:8,o:-8}},
 ziemia:{t:'Siedzi na ziemi',tp:-12,rP:{p:-32,b:12,l:4},rL:{p:-32,b:12,l:4},nP:{p:86,b:6,k:4,s:-10},nL:{p:86,b:6,k:4,s:-10}},
 bok:{t:'Leży na boku',cb:-90,tp:8,gp:6,zwis:false,rP:{p:40,l:60},rL:{p:24,b:-40,l:20},nP:{p:34,k:44},nL:{p:22,k:30}},
 brzuch:{t:'Leży na brzuchu',cp:90,gp:-40,zwis:false,rP:{p:160,b:20,l:100},rL:{p:160,b:20,l:100},nL:{k:30}}
};
const pelna=S=>{S=S||{};return {cp:0,cb:0,co:0,tp:0,tb:0,to:0,gp:0,gb:0,go:0,widok:0,widokP:0,lawa:0,zwis:true,...S,rP:{...L0,...(S.rP||{})},rL:{...L0,...(S.rL||{})},nP:{...N0,...(S.nP||{})},nL:{...N0,...(S.nL||{})}}};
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
 const m=Cialo.model(C), K2=Cialo.ksztalt(m), S=pelna(C.staw), B=m.B, D=m.D;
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
  const hY=SR[1]+(m.hy+6-SR[1])*.7, ox=Math.max(m.hp+2,m.g+2*m.tW+1,m.ch+3,m.wa+m.tum*.35+2)+m.arm*.35+m.fr*.7, dxh=Math.abs((CX-ox)-SR[0]);
  return {SR,len:Math.max(30,Math.hypot(dxh,hY-SR[1])),a0:Math.atan2(dxh,hY-SR[1])/rad}})();
 const ru=m.arm*.55, rh=Math.max((m.V2?5:10)*.5,m.arm*.3), rd=Math.min(m.fr*.92,m.arm*.52), Lu=A.len*.5, Lf=A.len*.46;
 const grav=(S.zwis!==false&&S.poza!=='brzuch'&&S.poza!=='plecy'&&S.poza!=='bok')?Math.max(0,S.tp)*.92:0;
 for(const k of [-1,1]){const J=k<0?S.rP:S.rL, s=side(k), id=k<0?'P':'L', x=CX+k*(CX-A.SR[0]);
  node('ramie'+id,'klatka',[x,A.SR[1],0],mm(Rz(s*(J.b+A.a0)),Rx(J.p+grav),Ry(-s*J.o)));
  node('przedr'+id,'ramie'+id,[x,A.SR[1]+Lu,0],Rx(J.l));
  const hx=x+k*1.5, hipX=CX+k*(g+tW*.9), hipY=lerp(yH,yC,.54), N=k<0?S.nP:S.nL;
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
 // tułów: dokładny obrys przodu i profilu z modelu Bez ubrania (Cialo.ksztalt) na płynnym kręgosłupie
 const sec=(y,nd)=>tr(nd,ring(CX,y,(K2.f(y)-K2.b(y))/2,K2.w(y),(K2.f(y)+K2.b(y))/2));
 // pośladki: subtelne zaokrąglenie obu półkul w granicy profilu backAt (bez wystającej półki)
 const pY=lerp(yH,yC,.25)+(m.Sk.posOp||0)*4, bP=K2.b(pY), pR=Math.min(bP*.55,hp*.34), POS=[-1,1].map(k=>ell(CX+k*hp*.34,pY,-(bP-pR),hp*.44,Math.max(pR,(yC-yH)*.75),pR));
 const yM=lerp(yA,yW,.5), yM1=lerp(yW,yBel,.5), yM3=lerp(yH,yBel,.5), yN0=lerp(ct,yS,.55);
 const mi=nodes.miednica, l0=nodes.ledzwie0, l1=nodes.ledzwie1, kr=nodes.kreg, kr2=nodes.kreg2, kl=nodes.klatka, gl=nodes.glowa;
 const HR=[Math.max(15,m.F.hw*1.12)*hs,Math.max(18,m.F.hh*1.12)*hs,Math.max(17,m.F.hw*1.25)*hs], HC=[CX,headCY-3*hs,0];
 const yC0=lerp(yH,yC,.72), yWA=lerp(yW,yM,.5), yMA=lerp(yM,yA,.5);
 const st=[
  [yC0,mi],[yH,mi],[yM3,l0],[yBel,l1],[yM1,l1],[yW,kr],[yWA,kr],[yM,kr2],[yMA,kr2],[yA,kl],[yS-1,kl],[yN0,kl],[ct+1,kl]
 ].map(([y,nd])=>sec(y,nd));
 // szyja włączona płynnie do tułowia (brak czarnego szwu u nasady szyi)
 const nBot=st[st.length-1], nTopR=ring(CX,headCY+15*hs,-HR[2]*.15,NW*.92,NW*.9), nTop=tr(gl,nTopR);
 const nMidR=ring(CX,lerp(ct+1,headCY+15*hs,.5),-HR[2]*.07,NW*.96,NW*.9), nMid=nMidR.map(p=>{const a=kl.X(p),b=gl.X(p);return [(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]});
 const capBot=tr(mi,ell(CX,yC0,(K2.f(yC0)-K2.b(yC0))/2,K2.w(yC0),Math.min(7,(yC-yH)*.38),(K2.f(yC0)+K2.b(yC0))/2));
 const tors=[capBot,...POS.map(P=>tr(mi,P))];
 for(let i=0;i<st.length-1;i++)tors.push(st[i].concat(st[i+1]));
 tors.push(nBot.concat(nMid),nMid.concat(nTop));
 G.push({n:'tulow',P:tors,fill:skin});
 // biust: przekroje oparte o kształt piersi (PBUST) i ścianę klatki (K2.f), jak w widoku Bez ubrania
 if(m.V2&&m.G){const T0=Cialo.PBUST[m.B.btpl]||Cialo.PBUST.kule, bsy=m.B.bsy??1, pB=m.Pf.biust??1;
  const apex=Math.max(.2,Math.min(.9,T0.apex+(m.Pf.bSzczyt||0))), uf=Math.max(0,Math.min(1.3,T0.uf+(m.Pf.bGora||0))), lf=Math.max(.1,Math.min(1.4,T0.lf+(m.Pf.bDol||0))), droop=Math.max(0,T0.droop+(m.Pf.bOpad||0));
  for(const sd of m.G.sides){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<36;i++){const [x,y]=sd.P(i*10*rad);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
   const xc=(x0+x1)/2, rx=(x1-x0)/2, rr=sd.rr, yc0=m.G.y0+(m.B.bdy||0)/2;
   const yTop=Math.max(ct+5,yc0-rr*bsy*1.25), yBot=yc0+rr*bsy*(.95+droop*.55), yAp=lerp(yTop,yBot,apex);
   const dep=rr*(m.B.bsx??1)*1.1*T0.d*pB, bt=dep*(.5-droop*.1);
   const br=(y,wf,f)=>{const w=rx*wf, wl=K2.f(y)*.97, zF=wl+f, zB=wl-3.5;return tr(kl,ring(xc,y,(zF+zB)/2,w,(zF-zB)/2))};
   const b1=br(lerp(yTop,yAp,.38),.55,dep*(.42+.38*uf)*.7), b2=br(yAp,.96,dep), b3=br(lerp(yAp,yBot,.55),.92,lerp(dep,bt,.35+.2*lf)), b4=br(yBot,.62,bt);
   const capB=tr(kl,ell(xc,lerp(yAp,yBot,.72),K2.f(lerp(yAp,yBot,.72))*.97+bt*.45,rx*.7,(yBot-yAp)*.44,Math.max(2,bt*.55)));
   G.push({n:'piers',P:[b1.concat(b2),b2.concat(b3),b3.concat(b4),capB],fill:skin});}}
 // ręce
 for(const id of ['P','L']){const k=id==='P'?-1:1, r=nodes['ramie'+id], f=nodes['przedr'+id], {x,y,hx}=r.geo;
  G.push({n:'ramie',P:[tr(r,ell(x,y+ru*.2,0,ru*1.05,ru*1.1,ru*1.05)),...piece(0,[ring(x,y+ru*.4,0,ru,ru*.95),ring(x,y+Lu,0,lerp(ru,rh,.4),lerp(ru,rh,.4)*.95)]).map(P=>tr(r,P))],fill:skin});
  const re=lerp(ru,rh,.4);
  G.push({n:'przedr',P:[tr(f,ell(x,y+Lu,0,re,re,re)),...piece(0,[ring(x,y+Lu,0,re,re*.95),flat(ring(x,y+Lu+Lf*.35,0,lerp(re,rh,.3),lerp(re,rh,.3)*.9)),ring(hx,y+Lu+Lf,0,rh*.9,rh*.75)]).map(P=>tr(f,P)),tr(f,ell(hx,y+Lu+Lf+rd*.6,0,rd,rd*1.05,rd*.85))],fill:skin});}
 // nogi i stopy dopasowane do obrysu przodu/profilu z Bez ubrania
 const lY=B.lydY??.3, yCv=yK+(ANK-yK)*lY;
 const lSec=(y,k)=>{const ox=K2.outX(y), ix=K2.innX(y), rx=Math.max(2.2,(ox-ix)/2), cx=CX+k*(ox+ix)/2, f=K2.legF(y), b=K2.legB(y);return [cx,rx,(f-b)/2,(f+b)/2]};
 for(const id of ['P','L']){const k=id==='P'?-1:1, u=nodes['udo'+id], l=nodes['lydka'+id], st0=nodes['stopa'+id], {hipX,hipY}=u.geo;
  const h0=lSec(yC,k), uRz=Math.min(h0[3],(K2.f(hipY)+K2.b(hipY))*.42), u0=ring(hipX,hipY,h0[2],Math.min(tW*.86,h0[1]),uRz);
  const yU=lerp(yC,yK,.48), uM=lSec(yU,k), uK=lSec(yK,k);
  G.push({n:'udo',P:[tr(u,ell(hipX,hipY,h0[2],u0.q.rx*.92,tW*.36,uRz*.88)),...piece(0,[u0,flat(ring(h0[0],yC,h0[2],h0[1],h0[3])),flat(ring(uM[0],yU,uM[2],uM[1],uM[3])),ring(uK[0],yK,uK[2],uK[1],uK[3])]).map(P=>tr(u,P))],fill:skin});
  const lK=lSec(yK,k), lC=lSec(yCv,k), lA=lSec(ANK,k), fl=D.fl, fh=GRD-ANK;
  G.push({n:'lydka',P:[tr(l,ell(lK[0],yK,lK[2],lK[1],lK[1]*.9,lK[3])),...piece(0,[ring(lK[0],yK,lK[2],lK[1],lK[3]),flat(ring(lC[0],yCv,lC[2],lC[1],lC[3])),ring(lA[0],ANK,lA[2],lA[1],lA[3])]).map(P=>tr(l,P))],fill:skin});
  const fA=lA[0], fH=ring(fA,ANK+fh*.45,(fl*.32-D.aw*1.05)/2,an*1.12,(fl*.32+D.aw*1.05)/2), fT=ell(fA+k*.6,ANK+fh*.68,fl*.72,an*1.08,fh*.28,fl*.28);
  G.push({n:'stopa',P:[tr(st0,ring(lA[0],ANK,lA[2],lA[1],lA[3]).concat(fH)),tr(st0,fH.concat(fT))],fill:skin});}
 // głowa: rzeźbiona bryła (czaszka, policzki, zwężona żuchwa/broda i nos), wygładzona jak reszta ciała
 const cranium=ell(CX,headCY-4*hs,-HR[2]*.08,HR[0]*.96,HR[1]*.78,HR[2]*.96);
 const cheek=ell(CX,headCY+4*hs,HR[2]*.14,HR[0]*.82,HR[1]*.56,HR[2]*.76);
 const jaw=ell(CX,headCY+HR[1]*.66,HR[2]*.2,HR[0]*.48,HR[1]*.34,HR[2]*.54);
 const nos=naGlowie(HC,HR,0,.18,1.0), ns=HR[0]*.13*(m.Pf.nos??1);
 const nose=ell(nos[0],nos[1],nos[2]+ns*.1,ns*.68,ns*1.15,ns*1.25);
 G.push({n:'glowa',P:[tr(gl,cranium),tr(gl,cheek),tr(gl,jaw),tr(gl,nose)],fill:skin,glowa:true});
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
 const fid0='st'+(++fid), kk=(m.B.h||1), br=(3.4/kk).toFixed(2), ob=(ow*.68/kk).toFixed(2);
 let s=`<defs><filter id="${fid0}Obly" x="-45%" y="-35%" width="190%" height="170%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${br}" result="b"/><feComponentTransfer in="b"><feFuncA type="linear" slope="20" intercept="-8"/></feComponentTransfer></filter><filter id="${fid0}Obrys" x="-45%" y="-35%" width="190%" height="170%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${br}" result="b"/><feComponentTransfer in="b" result="t"><feFuncA type="linear" slope="20" intercept="-8"/></feComponentTransfer><feGaussianBlur in="t" stdDeviation="${ob}" result="o"/><feComponentTransfer in="o"><feFuncA type="linear" slope="18" intercept="-2.5"/></feComponentTransfer></filter></defs><ellipse fill="#000" opacity=".22" cx="${fx(CX)}" cy="${fx(GRD+3)}" rx="${fx((maxX-minX)/2+10)}" ry="6"/>`;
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
  s+=`<g fill="${INK}" filter="url(#${fid0}Obrys)">${dd}</g><g fill="${g.fill}" filter="url(#${fid0}Obly)">${dd}</g>`;  // obłe: gładkie rozmycie i łagodny próg zaokrąglają złączenia bez poszarpania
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
