// Widok trzy czwarte (21.12, prototyp): rysunek 2D liczony z tych samych przekrojów co przód i profil.
// Na każdej wysokości ciało ma szerokość z przodu (w) i głębokość z przodu (f) i z tyłu (b), z cialo.js (Cialo.ksztalt).
// Po obróceniu o kąt k brzeg od strony twarzy to √(w²cos²k + f²sin²k), brzeg od strony pleców √(w²cos²k + b²sin²k).
// Nogi, piersi i ręce tak samo, każda część osobno. Głowa: na razie gotowa głowa z profilu.
(function(){
const K=Chars39._k, {INK,NS,fx,limb,hand,prepC,ANK,GRD,shade}=K;
const CX=100, rad=Math.PI/180, lerp=(a,b,t)=>a+(b-a)*t;
// gładka linia przez punkty (Catmull-Rom jako krzywe Béziera)
const gl=(P,start=true)=>{let d=start?`M${fx(P[0][0])} ${fx(P[0][1])}`:`L${fx(P[0][0])} ${fx(P[0][1])}`;
 for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],e=P[Math.min(P.length-1,i+2)];
  d+=`C${fx(b[0]+(c[0]-a[0])/6)} ${fx(b[1]+(c[1]-a[1])/6)} ${fx(c[0]-(e[0]-b[0])/6)} ${fx(c[1]-(e[1]-b[1])/6)} ${fx(c[0])} ${fx(c[1])}`;}
 return d;};
const OW=m=>(m.B.obrys??(m.fem||m.V2?2.6:3.6)).toFixed(2);
// dłoń ¾ (zamiast kółka): zwisa palcami w dół, kciuk od strony twarzy; f = szerokość przedramienia
const dlon=(x,y,f,dir=1)=>{const W=f*1.45, L=f*2.4, X=v=>fx(x+v*dir), Y=v=>fx(y+v);
 const d=`M${X(-W*.5)} ${Y(0)}C${X(-W*.56)} ${Y(L*.4)} ${X(-W*.62)} ${Y(L*.78)} ${X(-W*.32)} ${Y(L*.98)}Q${X(-W*.02)} ${Y(L*1.08)} ${X(W*.26)} ${Y(L*.9)}`
  +`C${X(W*.44)} ${Y(L*.74)} ${X(W*.48)} ${Y(L*.6)} ${X(W*.46)} ${Y(L*.5)}Q${X(W*.86)} ${Y(L*.46)} ${X(W*.8)} ${Y(L*.3)}Q${X(W*.7)} ${Y(L*.16)} ${X(W*.5)} ${Y(L*.12)}Q${X(W*.5)} ${Y(L*.05)} ${X(W*.48)} ${Y(0)}Z`;
 const l=`M${X(-W*.18)} ${Y(L*.6)}Q${X(-W*.2)} ${Y(L*.8)} ${X(-W*.12)} ${Y(L*.98)}M${X(W*.08)} ${Y(L*.58)}Q${X(W*.08)} ${Y(L*.76)} ${X(W*.12)} ${Y(L*.92)}`;
 return {d,l}};
let CID=0;
const kszt=(c,s)=>(w,f,b)=>[Math.sqrt(w*w*c*c+f*f*s*s),Math.sqrt(w*w*c*c+b*b*s*s)];

// ---- twarz ¾: części twarzy z edytora (oczy, brwi, nos, usta, uszy) przesunięte po kuli głowy i ścieśnione;
// obrys głowy, włosy i zarost przesunięte łagodnie w stronę twarzy (broda wysunięta). Suwaki twarzy działają jak z przodu.
const GLEB={nos:.12,usta:.06,zarost:.05,oczy:0,brwi:.02,policzki:0,uszy:-.05}, RT=.86;  // RT: promień, po którym idą części twarzy (część szerokości głowy)
const TF34={on:false,late:[],kat:45,hw:16,hh:20,
 G(x,y){const t=this, s=Math.sin(t.kat*rad), hw=t.hw, u=(x-100)/hw, q=Math.max(0,1-u*u), c0=Math.min(.42,.75*s);
  const ch=Math.max(0,Math.min(1,(y-(52+t.hh*.25))/(t.hh*.8)));return [100+hw*(u+c0*q)+s*hw*.22*ch*ch*q,y]},
 warpD(d){if(/[a-df-zA-DF-KN-PR-SU-Z]/.test(d.replace(/[MLQCTZ]/g,'')))return d;  // tylko ścieżki z punktami bezwzględnymi
  const toks=d.match(/[MLQCTZ]|-?\d*\.?\d+(?:e-?\d+)?/g);if(!toks)return d;let o='',buf=[];
  for(const k of toks){if(/[A-Z]/.test(k)){o+=k;continue}buf.push(+k);if(buf.length===2){const [x,y]=this.G(buf[0],buf[1]);o+=fx(x)+' '+fx(y)+' ';buf=[]}}
  return o},
 wrap(F,part,svg,cx,cy,side){const s=Math.sin(this.kat*rad), hw=this.hw;
  if(part==='wlosy'||part==='zarost'||part==='nakrycie')return svg.replace(/ d="([^"]*)"/g,(m0,d)=>` d="${this.warpD(d)}"`);
  const R0=part==='uszy'?hw*1.05:hw*RT, u=Math.max(-.99,Math.min(.99,(cx-100)/R0)), a=Math.asin(u), b=a+this.kat*rad;
  if(b>Math.PI/2*.92)return '';                                    // dalsze ucho i to, co schowane za policzkiem
  const X=100+R0*Math.sin(b)-(part==='uszy'?2:0)+(GLEB[part]??0)*hw*s, sx=part==='uszy'?.8:Math.max(.25,Math.cos(b)/Math.cos(a));
  const g=`<g transform="translate(${fx(X)} ${fx(cy)}) scale(${fx(sx)} 1) translate(${fx(-cx)} ${fx(-cy)})">${svg}</g>`;
  if(part==='uszy'){this.late.push(g);return ''}                  // bliższe ucho leży na policzku: rysowane po obrysie głowy
  return g}};
window.TF34=TF34;

function rysuj(C,eq={},opt={}){
 C=prepC(C); const m=Cialo.model(C), Ks=Cialo.ksztalt(m), skin=C.look.skin, dk=shade(skin,.84);
 const kat=opt.kat??35, c=Math.cos(kat*rad), s=Math.sin(kat*rad), E=kszt(c,s);
 const {NW,ct,hs,headCY,yC,yH,yK}=m;
 const steps=(y0,y1,n)=>Array.from({length:n+1},(_,i)=>lerp(y0,y1,i/n));
 // ---- tułów: od szyi do krocza ----
 const yN=headCY+12*hs, yT=yC+1.5, TR=[],TL=[];
 for(const y of steps(yN,yT,36)){const [r,l]=E(Ks.w(y),Ks.f(y),Ks.b(y));TR.push([CX+r,y]);TL.push([CX-l,y]);}
 const tulow=gl(TR)+`Q${fx(CX+(TR.at(-1)[0]-CX)*.3)} ${fx(yT+2)} ${fx(CX)} ${fx(yT+2)}Q${fx(CX-(CX-TL.at(-1)[0])*.3)} ${fx(yT+2)} `+gl(TL.slice().reverse(),false).slice(1)+'Z';
 // ---- nogi: k=-1 bliższa (lewa na ekranie), k=1 dalsza ----
 const noga=k=>{const R=[],L=[];let xa=0;noga.R=R;
  for(const y of steps(yH-4,ANK,32)){const o=Ks.outX(y),i=Ks.innX(y),rx=Math.max(2,(o-i)/2),cx=k*((o+i)/2+Math.max(0,(y-yC)/(ANK-yC))*m.lw*.35),f=Ks.legF(y),b=Ks.legB(y),zc=(f-b)/2,rz=(f+b)/2;
   const x=CX+cx*c+zc*s, h=Math.sqrt(rx*rx*c*c+rz*rz*s*s);R.push([x+h,y]);L.push([x-h,y]);xa=x;}
  // stopa ¾: bliższa skierowana bardziej do widza, dalsza bardziej w bok (jak u giermka); pięta, podbicie, palce
  const fl=m.D.fl, an=m.lw*.27*(m.B.kost??1), fh=GRD-ANK, kf=Math.max(8,Math.min(85,kat+(k<0?-14:14)))*rad, cs=Math.cos(kf), sn=Math.sin(kf);
  const xr=R.at(-1)[0], xl=L.at(-1)[0], toe=xa+fl*.8*sn+an*.7*cs, heel=xa-an*1.05*cs-fl*.16*sn, tH=fh*(.34+.12*cs);
  const stopa=`C${fx(xr)} ${fx(ANK+fh*.35)} ${fx(lerp(xr,toe,.55))} ${fx(GRD-tH-fh*.1)} ${fx(toe-1.5)} ${fx(GRD-tH)}`
   +`Q${fx(toe+1.2)} ${fx(GRD-tH)} ${fx(toe+1)} ${fx(GRD-1.2)}Q${fx(toe+.6)} ${fx(GRD)} ${fx(toe-1.5)} ${fx(GRD)}`
   +`L${fx(heel+2.5)} ${fx(GRD)}Q${fx(heel-.8)} ${fx(GRD)} ${fx(heel-.6)} ${fx(GRD-fh*.35)}Q${fx(heel)} ${fx(ANK+fh*.25)} ${fx(xl)} ${fx(ANK)}`;
  // palce: krótkie kreski na czubku, im bardziej stopa do widza, tym więcej ich widać
  let palce='';{const n=cs>.6?4:3;for(let j=1;j<n;j++){const x=lerp(toe-1.2,toe-1.2-an*1.5*cs-1.5,j/n);palce+=`M${fx(x)} ${fx(GRD-.4)}l${fx(.3)} ${fx(-tH*.38)}`}}
  noga.palce=(noga.palce||'')+palce;
  const d=gl(R)+stopa+gl(L.slice().reverse(),false)+'Z';return {d,R};};
 // ---- ręce: bark z modelu, dłoń zwisa przy biodrze ----
 const P=C.pose||{}, aY=m.V2?Math.max(0,(m.arm-12.5)*.6):0, sx=m.sh-(m.V2?Math.min(8,m.arm*.55):5), sy=ct+13+aY;
 const ox=Math.max(m.hp+2,m.g+2*m.tW+1,m.ch+3,m.wa+m.tum*.35+2)+m.arm*.35+m.fr*.7, hY=sy+(m.hy+6-sy)*.7;
 const reka=k=>{const S=[CX+k*sx*c,sy], zH=k<0?2:-2, H=[CX+k*ox*c+zH*s+(k<0?-1:1)*m.fr*.2*s,hY];return {S,H,d:limb(S,[H[0],H[1]-m.fr*.5],m.arm,m.V2?5:10,k<0?1:-1)}};
 const rB=reka(-1), rD=reka(1);
 // ---- piersi (21.12, v2): w każdym rzędzie szerokość z kształtu z przodu (w) i wysunięcie z profilu (d, kształt łezki z PBUST);
 // brzeg od twarzy = środek + √(w²cos²k + d²sin²k), brzeg od pleców = środek − w·cos k (tam pierś leży na klatce). Rysowane jako część tułowia:
 // wspólny obrys z ciałem, od wewnątrz tylko fałd pod piersią i sutek.
 let piersi=[];
 if(m.V2&&m.G&&m.B.bsz>.02){const T0=Cialo.PBUST[m.B.btpl]||Cialo.PBUST.kule, pB=m.Pf.biust??1;
  const apex=Math.max(.2,Math.min(.9,T0.apex+(m.Pf.bSzczyt||0))), uf=Math.max(0,Math.min(1.3,T0.uf+(m.Pf.bGora||0))), lf=Math.max(.1,Math.min(1.4,T0.lf+(m.Pf.bDol||0)));
  for(const sd of m.G.sides){const Q=[];for(let i=0;i<72;i++)Q.push(sd.P((-180+360*i/72)*rad));
   let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const [x,y] of Q){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
   const xc=(x0+x1)/2, dep=sd.rr*(m.B.bsx??1)*1.1*T0.d*pB, yAp=lerp(y0,y1,apex);
   // szerokość kształtu z przodu w rzędzie y (przecięcie wielokąta)
   const span=y=>{let lo=1e9,hi=-1e9;for(let i=0;i<Q.length;i++){const A=Q[i],B=Q[(i+1)%Q.length];if((A[1]-y)*(B[1]-y)<=0&&A[1]!==B[1]){const x=A[0]+(B[0]-A[0])*(y-A[1])/(B[1]-A[1]);lo=Math.min(lo,x);hi=Math.max(hi,x)}}return hi>lo?[lo,hi]:null};
   const prof=y=>y<yAp?Math.pow(Math.max(0,(y-y0)/(yAp-y0)),1.7-uf):Math.pow(Math.max(0,1-((y-yAp)/(y1-yAp))**2),.35+.4*(1.4-lf));
   const R=[],L=[];
   for(const y of steps(y0+.3,y1-.3,26)){const sp=span(y);if(!sp)continue;const w=(sp[1]-sp[0])/2, mx=(sp[0]+sp[1])/2, d=dep*prof(y), cP=CX+(mx-CX)*c+Ks.f(y)*.97*s;
    R.push([cP+Math.sqrt(w*w*c*c+d*d*s*s),y]);L.push([cP-w*c,y]);}
   if(R.length<3)continue;
   const cA=CX+(xc-CX)*c+Ks.f(yAp)*.97*s;
   const dP=gl(R)+gl(L.slice().reverse(),false)+'Z';
   // fałd: dolna część obrysu, od szczytu po stronie twarzy, przez spód, do połowy wysokości po stronie pleców
   const fR=R.filter(p=>p[1]>=yAp), fL=L.filter(p=>p[1]>=lerp(y0,y1,.55)).reverse();
   piersi.push({blisko:xc<CX,d:dP,falda:gl([...fR,...fL]),sut:[cA+dep*s*.92,yAp+(y1-yAp)*.08],rr:sd.rr});}
  piersi.sort((a,b)=>a.blisko-b.blisko);}
 // ---- składanie: dalsze części pierwsze; każda grupa najpierw obrys (gruby tusz), potem wypełnienie ----
 const ow=OW(m), ink=d=>`<path fill="${INK}" stroke="${INK}" stroke-width="${ow}" stroke-linejoin="round" ${NS} d="${d}"/>`, fil=(d,f)=>`<path fill="${f}" d="${d}"/>`;
 // głowa ¾: twarz z edytora obrócona o trochę więcej niż ciało (jak giermek: ciało ~35°, głowa ~45°)
 const F=m.F, Lk=C.look, HT=`translate(${fx(CX-100*hs+NW*.2*s)} ${fx(headCY-52*hs+(P.gy||0))}) scale(${hs})`;
 TF34.on=true;TF34.late=[];TF34.kat=opt.katGlowy??Math.min(60,kat+8);TF34.hw=F.hw;TF34.hh=F.hh;
 let Hh;try{Hh={back:K.LONGS.includes(Lk.style)&&eq.helm!=='great'?K.TF(F,'wlosy',K.hairBack({...F,back:true},Lk,eq),100,52-F.hh,0):'',head:K.face(F,Lk,eq)+TF34.late.join('')+K.TF(F,'nakrycie',K.helm(eq),100,34,0)}}finally{TF34.on=false}
 noga.palce='';const ND=noga(1), NB=noga(-1), nD=ND.d, nB=NB.d, d2=shade(skin,.93);
 let o=`<ellipse fill="#000" opacity=".25" cx="${fx(CX+6*s)}" cy="${GRD+3}" rx="${fx(30+m.hp*.7)}" ry="7"/>`;
 const hD=dlon(rD.H[0],rD.H[1]-m.fr*.9,m.fr,1), hB=dlon(rB.H[0],rB.H[1]-m.fr*.9,m.fr,1), L2=(op,w=1)=>`fill="none" stroke="${INK}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round" ${NS}`;
 o+=`<g>${ink(rD.d)}${ink(hD.d)}</g>`+fil(rD.d,dk)+fil(hD.d,dk)+`<path ${L2(.45)} d="${hD.l}"/>`;               // dalsza ręka w cieniu
  o+=`<g transform="${HT}">${Hh.back}</g>`;
 // jeden obrys dla tułowia i obu nóg; dalsza noga lekko ciemniejsza, przód bliższej nogi oddzielony kreską od krocza w dół
 const przod=NB.R.filter(p=>p[1]>=yC-2);
 o+=`<g>${ink(tulow)}${ink(nB)}${ink(nD)}${ink(rB.d)}${ink(hB.d)}${piersi.map(p=>ink(p.d)).join('')}</g>`+fil(nD,skin)+fil(tulow,skin)+fil(nB,skin)+`<path fill="none" stroke="${INK}" stroke-width="${(ow*.8).toFixed(2)}" stroke-linecap="round" ${NS} d="${gl(przod)}"/><path fill="none" stroke="${INK}" stroke-opacity=".5" stroke-width="1" stroke-linecap="round" ${NS} d="${noga.palce}"/>`;
 // linie ciała: pępek, pachwina bliższej nogi, kolano
 const L1=(op,w=1.2)=>`fill="none" stroke="${INK}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round" ${NS}`, yP=lerp(m.yW,m.yH,.36), xP=CX+Ks.f(yP)*s*.92;
 o+=`<path ${L1(.45)} d="M${fx(xP-1)} ${fx(yP)}q1 1.4 2 0"/>`;
 o+=`<path ${L1(.25)} d="M${fx(CX-m.hp*.4*c+Ks.f(yH)*s*.4)} ${fx(yH+2)}Q${fx(CX+Ks.f(yC)*s*.5)} ${fx(yC-2)} ${fx(CX+Ks.f(yC)*s*.7)} ${fx(yC+2)}"/>`;
 for(const p of piersi)o+=fil(p.d,skin)+`<path ${L1(p.blisko?.55:.4,1.3)} d="${p.falda}"/>`+`<ellipse fill="${shade(skin,.78)}" cx="${fx(p.sut[0])}" cy="${fx(p.sut[1])}" rx="${fx(Math.max(1.2,p.rr*.16)*(p.blisko?c*.9+.1:c*.7))}" ry="${fx(Math.max(1.2,p.rr*.16))}"/>`;
 const wpn=eq.weapon&&eq.weapon!=='none', two=eq.weapon==='great'||eq.weapon==='maul', wS=1+(m.sh*1.6-50)/120;
 if(wpn) o+=`<g transform="translate(${fx(rB.H[0])} ${fx(rB.H[1])}) rotate(${two?-28:-8}) scale(${fx(wS)})">${Chars39.weapon(eq.weapon)}</g>`;  // broń z gry, ta sama co z przodu
 const cid='r34'+(++CID), yP0=rB.S[1]+m.arm*1.1;   // bliższe ramię wyrasta z barku: kreska dopiero od pachy w dół
 o+=`<defs><clipPath id="${cid}"><rect x="-100" y="${fx(yP0)}" width="400" height="400"/></clipPath></defs>`+fil(rB.d,skin)+`<path clip-path="url(#${cid})" fill="none" stroke="${INK}" stroke-width="${(ow/2).toFixed(2)}" stroke-linejoin="round" ${NS} d="${rB.d}"/>`+fil(hB.d,skin)+`<path ${L2(.45)} d="${hB.l}"/>`;             // bliższa ręka na wierzchu
 o+=`<g transform="${HT}"><g class="glowa">${Hh.head}</g></g>`;
 return `<svg viewBox="0 -24 200 324" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${opt.label||'Widok trzy czwarte'}"><g transform="translate(100 272) scale(${(m.B.h||1).toFixed(3)}) translate(-100 -272)">${o}</g></svg>`;
}
window.Cialo34={rysuj};
})();
