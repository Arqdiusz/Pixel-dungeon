// Wspólny model ciała (10.12): jedna tabela przekrojów. Na każdej wysokości (barki, pacha, biust, talia,
// brzuch, biodra, krok, kolano, łydka, kostka) liczona jest szerokość (przód) i głębokość z przodu i z tyłu (profil).
// Biust, brzuch i pośladki to wspólne kształty: ten sam suwak zmienia oba widoki. Głowa z silnika postaci.
(function(){
const K=Chars39._k, {INK,NS,fx,o,ln,splC,limb,hand,bustG,bust2,BUST2,nudeFoot,face,TF,helm,hairBack,profHead,prepC,LONGS,ANK,GRD,chestW}=K;
const CX=100, HEAD={head:1.45,drop:14,neck:.5}, lerp=(a,b,t)=>a+(b-a)*t;
const PROF={tulow:1,biust:1,plecy:0,nos:1,broda:0,glowaX:0,pochyl:0,krok:0,reka:0,stopa:1,lewo:false};
// biust z boku według kształtu z przodu: wysokość szczytu (0 góra, 1 dół), pełność góry i dołu, opadanie, wysunięcie
const PBUST={kule:{apex:.52,uf:.9,lf:.95,droop:.1,d:1},zlaczone:{apex:.52,uf:.8,lf:.9,droop:.1,d:1},lezki:{apex:.68,uf:.15,lf:1.05,droop:.35,d:1.05},drobne:{apex:.5,uf:.55,lf:.7,droop:0,d:.8},
 rozchylone:{apex:.58,uf:.45,lf:.8,droop:.15,d:.9},boczne:{apex:.6,uf:.45,lf:.8,droop:.2,d:.82},smukle:{apex:.74,uf:.05,lf:.6,droop:.5,d:.95},plytkie:{apex:.42,uf:.25,lf:.65,droop:0,d:.8},plaskie:{apex:.5,uf:.3,lf:.4,droop:0,d:.55}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const M=(p)=>`M${fx(p[0])} ${fx(p[1])}`;
const run=(pts,t0,t1)=>splC(pts,t0,t1);

function model(C){
 const B=C.body, F=C.face, V2=!!B.v2, fem=!!B.fem;
 const ct=B.ct+HEAD.drop, hy=B.hy+HEAD.drop, bh=hy-ct, hs=B.hs*HEAD.head, nk=B.nk*HEAD.neck;
 const headCY=ct-nk-(F.hh+1)*hs, NW=7*hs*(B.nw||1)*.95;
 const Pf={...PROF,...(C.profil||{})};
 // szerokości z przodu (połowy, od środka ciała)
 let sh,ch,wa,hp,tum;
 if(V2){sh=B.sh;ch=chestW(B);wa=B.wa;hp=B.hp;tum=B.tum||0;}
 else{sh=B.sw-5;ch=B.sw-8;wa=B.w;hp=B.w+(fem?4:1.5);tum=(B.belly||0)*.45;}
 const pos=B.pos??1, lw=B.lw, ud=V2?(B.udo??1):1, g=(V2?(B.lgap||0):1.2)/2, kolX=V2?(B.kolX||0):0;
 // wysokości
 const yS=ct+10, yA=ct+20, yW=V2?ct+bh*(B.wy||.52):ct+bh*.55, yH=V2?hy-bh*.17:hy-8, yBel=lerp(yW,yH,.52), yC=hy, yK=hy+(ANK-hy)*.5, yCf=yK+(ANK-yK)*.38;
 // nogi: udo wypełnia biodro do krocza, kolano i łydka z grubości nóg
 const tW=Math.max(lw*.6,(hp-g)/2*ud), xL=g+tW, kn=Math.max(lw*.5,tW*.58), cf=Math.max(lw*.55,tW*.6), an=lw*.27, xK=Math.max(kn+g+.5,xL*.66+kolX), xA=Math.max(an+g+1,xK*.94);
 // głębokości z boku: tułów ok. 2/3 szerokości, kończyny okrągłe (głębokość = szerokość)
 const T=Pf.tulow, hunch=Pf.plecy*3;
 const D={Fc:ch*.66*T, Bc:ch*.62*T+hunch, Fw:wa*.7*T, Bw:wa*.55*T, Fh:hp*.55*T, Bh:hp*.64*T, tum:tum*1.6, pos:hp*.24*pos, hunch};
 Object.assign(D,{tf:Math.min(tW*.92+tum*.1,D.Fh+D.tum*.45), tb:Math.min(tW*.98+hp*.05*pos,(D.Bh+D.pos)*.86), kf:kn*1.15, kb:kn*1.08, _k:1, sf:cf*.6, sb:cf*1.12, aw:lw*.33, fl:(lw*.9+8)*Pf.stopa});
 D.kf=Math.max(D.kf,D.tf*.62); D.kb=Math.max(D.kb,D.tb*.6); D.sb=Math.max(D.sb,D.kb*1.05);
 const G=V2?bustG(B,CX,ct,bh):null;
 return {B,F,V2,fem,ct,hy,bh,hs,nk,headCY,NW,Pf,sh,ch,wa,hp,tum,pos,lw,g,tW,xL,kn,cf,an,xK,xA,yS,yA,yW,yH,yBel,yC,yK,yCf,D,G,arm:B.arm,fr:B.fr};
}

// ręce z przodu (te same długości w profilu)
function arms(m,C){
 const P=C.pose||{}, aY=m.V2?Math.max(0,(m.arm-12.5)*.6):0;
 const SR=[CX-m.sh+(m.V2?8:5)-(P.barkX||0),m.ct+13+aY+(P.barkY||0)], SL=[2*CX-SR[0],SR[1]];
 const ox=Math.max(m.hp+2,m.ch+3,m.wa+m.tum*.35+2)+m.fr*.9, hY=SR[1]+(m.hy+6-SR[1])*.7;
 const rotA=(S,H,a,l)=>{const dx=H[0]-S[0],dy=H[1]-S[1],r=a*Math.PI/180,c=Math.cos(r),q=Math.sin(r),L=l??1;return [S[0]+(dx*c-dy*q)*L,S[1]+(dx*q+dy*c)*L]};
 const rH=rotA(SR,[CX-ox,hY],P.rA||0,P.rL), lH=rotA(SL,[CX+ox,hY-3],-(P.lA||0),P.lL);
 return {SR,SL,rH,lH,len:Math.hypot(rH[0]-SR[0],rH[1]-SR[1])};
}

function head(m,C,eq,side){
 const P=C.pose||{}, hs=m.hs, F=m.F, Lk=C.look;
 if(side){const Hh=profHead(F,Lk,eq,m.Pf,eq.armor==='kukla'), gs=P.gs??1;
  const HT=`translate(${fx(CX-100*hs+m.Pf.glowaX)} ${fx(m.headCY-52*hs+(P.gy||0))}) scale(${hs})`, HS=`translate(100 52) scale(${gs}) translate(-100 -52)`;
  return {back:`<g transform="${HT}"><g transform="${HS}">${Hh.back}</g></g>`,front:`<g transform="${HT}"><g transform="${HS}"><g class="glowa">${Hh.head}</g></g></g>`};}
 const HT=`translate(${P.gx||0} ${P.gy||0}) rotate(${P.gr||0} 100 76) translate(100 52) scale(${P.gs??1}) translate(-100 -52)`, G0=`translate(${fx(CX-100*hs)} ${fx(m.headCY-52*hs)}) scale(${hs})`;
 return {back:LONGS.includes(Lk.style)&&eq.helm!=='great'?`<g transform="${G0}"><g transform="${HT}">${TF(F,'wlosy',hairBack({...F,back:true},Lk,eq),100,52-F.hh,0)}</g></g>`:'',
  front:`<g transform="${G0}"><g transform="${HT}"><g class="glowa">${face(F,Lk,eq)}</g>${TF(F,'nakrycie',helm(eq),100,34,0)}</g></g>`};
}

function guides(m,x0,x1){
 const L=[[m.yS,'barki'],...(m.G?[[m.G.y0,'biust']]:[]),[m.yW,'talia'],[m.yH,'biodra'],[m.yC,'krok'],[m.yK,'kolana']];
 return L.map(([y,l])=>`<path fill="none" stroke="${INK}" stroke-opacity=".4" stroke-width="1" stroke-dasharray="2 2" ${NS} d="M${x0} ${fx(y)}H${x1}"/><text x="${x0-2}" y="${fx(y+1.7)}" text-anchor="end" font-size="6.5" fill="${INK}" opacity=".7" font-family="sans-serif">${l}</text>`).join('');
}
const wrap=(m,inner,label,flip)=>`<svg viewBox="0 -24 200 324" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}"><g transform="${flip?'translate(200 0) scale(-1 1) ':''}translate(100 272) scale(${(m.B.h||1).toFixed(3)}) translate(-100 -272)">${inner}</g></svg>`;

// ---------- przód ----------
function front(C,eq={}){
 C=prepC(C); const m=model(C), skin=C.look.skin, A=arms(m,C), {NW,ct,hs,headCY,sh,ch,wa,hp,tum,g,tW,xL,kn,cf,an,xK,xA}=m;
 // bok ciała (x od środka), od szyi do kostki
 const tO=g+2*tW;
 const side=[[NW*.98,headCY+12*hs],[NW,ct-3],[lerp(NW,sh,.55),ct+2.5],[sh-1.5,ct+7.5],[sh,m.yS+3],[ch,m.yA],[lerp(ch,wa,.55),lerp(m.yA,m.yW,.5)],[wa+tum*.12,m.yW],[lerp(wa,Math.max(hp,tO-1),.62)+tum*.35,m.yBel],[Math.max(hp,tO-1),m.yH],[tO*.99,m.yC+4],[lerp(tO*.99,xK+kn,.5)+.6,lerp(m.yC+4,m.yK,.5)],[xK+kn,m.yK],[xA+cf,m.yCf],[xA+an,ANK]];
 const inner=[[xA-an,ANK],[xA-cf*.8,m.yCf],[xK-kn*.86,m.yK],[lerp(g+.4,xK-kn*.86,.55),lerp(m.yC+5,m.yK,.55)],[g+.4,m.yC+5]];
 const L=p=>[CX-p[0],p[1]], R=p=>[CX+p[0],p[1]];
 const sL=side.map(L), iL=inner.map(L), iR=inner.slice().reverse().map(R), sR=side.slice().reverse().map(R);
 const body=M(sL[0])+run(sL,[0,1],[0,1])+nudeFoot(CX,-1,xA+an,xA-an,false)+run(iL,[0,-1],[.2,-1])+`Q${CX} ${fx(m.yC-1.5)} ${fx(iR[0][0])} ${fx(iR[0][1])}`+run(iR,[.2,1],[0,1])+nudeFoot(CX,1,xA+an,xA-an,true)+run(sR,[0,-1],[0,-1])+'Z';
 const arm=[limb(A.SR,[A.rH[0],A.rH[1]-m.fr*.5],m.arm,m.V2?5:10,1),limb(A.SL,[A.lH[0],A.lH[1]-m.fr*.5],m.arm,m.V2?5:10,-1)];
 const bust=m.V2&&m.B.bsz>.02;
 const H=head(m,C,eq,false);
 let s=`<ellipse fill="#000" opacity=".25" cx="100" cy="272" rx="${fx(Math.max(36,xA+an+12))}" ry="7"/>`+H.back;
 s+=`<g fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round" ${NS}><path d="${body}"/>${arm.map(d=>`<path d="${d}"/>`).join('')}</g>`+(bust?bust2(m.B,CX,ct,m.bh,skin,'outline'):'');
 s+=`<path fill="${skin}" d="${body}"/>`+arm.map(d=>`<path fill="${skin}" d="${d}"/>`).join('')+(bust?bust2(m.B,CX,ct,m.bh,skin,'fill'):'');
 // delikatne linie ciała
 const sl=(op,w=1.2)=>`fill="none" stroke="${INK}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round" ${NS}`;
 const nY=lerp(m.yW,m.yH,.36);
 let d=`<path ${sl(.45)} d="M${CX-1} ${fx(nY)}q1 1.4 2 0"/>`;
 d+=`<path ${sl(.22)} d="M${fx(CX-NW*1.3)} ${fx(ct+3)}Q${fx(CX-sh*.4)} ${fx(ct+1.5)} ${fx(CX-sh*.62)} ${fx(ct+3.5)}M${fx(CX+NW*1.3)} ${fx(ct+3)}Q${fx(CX+sh*.4)} ${fx(ct+1.5)} ${fx(CX+sh*.62)} ${fx(ct+3.5)}"/>`;  // obojczyki
 if(tum>1.2) d+=`<path ${sl(Math.min(.45,.12+tum*.05))} d="M${fx(CX-hp*.62)} ${fx(m.yH-2)}Q${CX} ${fx(m.yH+3+tum*.5)} ${fx(CX+hp*.62)} ${fx(m.yH-2)}"/>`;  // fałd pod brzuchem
 d+=`<path ${sl(.25)} d="M${fx(CX-hp*.42)} ${fx(m.yH+(tum>1.2?3:0))}Q${fx(CX-g-3)} ${fx(m.yC-3)} ${fx(CX-g-.5)} ${fx(m.yC+2)}M${fx(CX+hp*.42)} ${fx(m.yH+(tum>1.2?3:0))}Q${fx(CX+g+3)} ${fx(m.yC-3)} ${fx(CX+g+.5)} ${fx(m.yC+2)}"/>`;  // pachwiny
 d+=[-1,1].map(k=>`<path ${sl(.22)} d="M${fx(CX+k*(xK-kn*.4))} ${fx(m.yK+1.5)}q${fx(k*kn*.4)} 1.6 ${fx(k*kn*.8)} 0"/>`).join('');  // kolana
 const mi=m.B.mies||0;
 if(mi>.02){const op=fx(.12+.4*mi), L=`fill="none" stroke="${INK}" stroke-opacity="${op}" stroke-width="1.3" stroke-linecap="round" ${NS}`, ar=m.arm;
  for(const k of [-1,1]){const S=k<0?A.SR:A.SL, Hh=k<0?A.rH:A.lH, ux=(Hh[0]-S[0])/A.len, uy=(Hh[1]-S[1])/A.len, pt=f=>[S[0]+(Hh[0]-S[0])*f,S[1]+(Hh[1]-S[1])*f];
   const a=pt(.36), b=pt(.5), c=pt(.12);
   d+=`<path ${L} d="M${fx(c[0]-k*ar*.45)} ${fx(c[1]-2)}Q${fx(a[0]-k*ar*.1)} ${fx(a[1]-ar*.15)} ${fx(a[0]+k*ar*.42)} ${fx(a[1]-1)}"/>`;  // naramienny
   d+=`<path ${L} d="M${fx(a[0]+k*ar*.15)} ${fx(a[1]+1)}Q${fx(b[0]+k*ar*.3)} ${fx(b[1])} ${fx(b[0]+k*ar*.05)} ${fx(b[1]+ar*.6)}"/>`;  // biceps
   d+=`<path ${L} d="M${fx(CX+k*(xL+tW*.55))} ${fx(m.yC+3)}Q${fx(CX+k*(xL+tW*.1))} ${fx(lerp(m.yC,m.yK,.5))} ${fx(CX+k*(xK-kn*.35))} ${fx(m.yK-3)}"/>`;  // udo
   d+=`<path ${L} d="M${fx(CX+k*(xA+cf*.75))} ${fx(m.yK+3)}Q${fx(CX+k*(xA+cf*.85))} ${fx(m.yCf)} ${fx(CX+k*(xA+cf*.4))} ${fx(m.yCf+6)}"/>`;  // łydka
   if(!bust||m.B.bsz<.3) d+=`<path ${L} d="M${fx(CX+k*1.5)} ${fx(m.yA+8)}Q${fx(CX+k*ch*.5)} ${fx(m.yA+11)} ${fx(CX+k*ch*.82)} ${fx(m.yA+2)}"/>`;}  // piersiowe
  const aT=bust&&m.G?m.G.y0+m.G.sides[1].rr+3:m.yA+12;
  d+=`<path ${L} d="M${CX} ${fx(aT)}V${fx(nY-3)}"/>`+[.3,.62].map(f=>{const y=lerp(aT,nY-3,f);return `<path ${L} d="M${fx(CX-wa*.42)} ${fx(y+1)}Q${fx(CX-wa*.2)} ${fx(y-1)} ${CX} ${fx(y)}Q${fx(CX+wa*.2)} ${fx(y-1)} ${fx(CX+wa*.42)} ${fx(y+1)}"/>`}).join('');}  // brzuch
 s+=d+(bust?bust2(m.B,CX,ct,m.bh,skin,'lines'):'');
 s+=hand(A.rH[0],A.rH[1],m.fr,skin,1,'open')+hand(A.lH[0],A.lH[1],m.fr,skin,-1,'open');
 s+=H.front;
 if(eq._guides) s+=guides(m,46,154);
 return wrap(m,s,(C.name||'Postać')+' z przodu');
}

// ---------- głowa z profilu (rysowana od nowa: czaszka, twarz, oko na wprost, usta, włosy) ----------
function headSide(F,Lk,eq,P){
 const hw=Math.max(F.hw,F.hh*.9), hh=F.hh, ex=F.extras||[], X=v=>fx(100+v), Y=v=>fx(52+v), fem=!!F.fem;
 const tf=k=>(F.tf&&F.tf[k])||{};
 const nT=F.nose||'', nL=(/long|roman|hook|big/.test(nT)?1.25:/snub|button|small/.test(nT)?.75:1)*(P.nos??1)*(tf('nos').s||1)*(fem?.85:1.1), up=/snub|button/.test(nT)?1:0;
 const br=(P.broda||0)*.8+(F.chin??.4)*1.2, sq=F.jawShape==='square', jaw=F.jaw||0;
 const f0=hw*.9;  // linia twarzy (czoło, policzek)
 // obrys: kark -> tył czaszki -> czubek -> czoło -> nos -> usta -> broda -> żuchwa
 const skull=[[-hw*.55,hh*.55],[-hw*1.02,hh*.05],[-hw*.92,-hh*.62],[-hw*.25,-hh*1.02],[hw*.5,-hh*.86],[f0,-hh*.35],[f0+.4,-hh*.08]];
 const nose=[[f0+.6+nL*.6,hh*.1],[f0+nL*4.2,hh*.24-up*.8],[f0+nL*3.6,hh*.31],[f0+.9,hh*.33]];
 const mouth=[[f0+1.6,hh*.4],[f0+1.0,hh*.47],[f0+1.4,hh*.54],[f0+.2,hh*.62]];
 const chin=[[f0+1.4+br,hh*.76],[f0-1+br*.6,hh*.9],[hw*.45,hh*(sq?.95:.92)],[hw*(sq?.05:.12)-jaw*.3,hh*(sq?.8:.72)],[-hw*.25,hh*.5]];
 const T=p=>[100+p[0],52+p[1]];
 const all=[...skull,...nose].map(T);
 const d=`M${X(skull[0][0])} ${Y(skull[0][1])}`+splC(all,[-.5,-1],[-1,.1])+`L${X(mouth[0][0])} ${Y(mouth[0][1])}`+splC([...mouth,...chin].map(T),[-.2,1],[-1,-.6])+'Z';
 const hair=Lk.hair, sty=Lk.style, kerch=eq.helm==='kerchief', helm=eq.helm&&!['none','kerchief','ribbon','wreath'].includes(eq.helm);
 const O=c=>`fill="${c}" stroke="${INK}" stroke-width="2" stroke-linejoin="round" ${NS}`;
 let back='', s='', top='';
 // włosy za głową i kok
 if(!kerch&&!helm&&sty!=='bald'){
  if(LONGS.includes(sty)) back+=`<path ${O(hair)} d="M${X(-hw*.3)} ${Y(-hh*1.02)}C${X(-hw*1.35)} ${Y(-hh*.8)} ${X(-hw*1.3)} ${Y(hh*.4)} ${X(-hw*1.25)} ${Y(hh*1.5)}Q${X(-hw*1.3)} ${Y(hh*2.2)} ${X(-hw*.85)} ${Y(hh*2.45)}Q${X(-hw*.35)} ${Y(hh*1.8)} ${X(-hw*.3)} ${Y(hh*.6)}Z"/>`;
  if(sty==='braid') for(let i=0;i<5;i++) back+=`<ellipse ${O(hair)} cx="${X(-hw*.98+i*.3)}" cy="${Y(hh*.55+i*hh*.32)}" rx="${fx(hw*.27)}" ry="${fx(hh*.2)}"/>`;
  if(sty==='bun') back+=`<circle ${O(hair)} cx="${X(-hw*.82)}" cy="${Y(-hh*.88)}" r="${fx(hw*.48)}"/>`;
 }
 s+=`<path ${O(Lk.skin)} d="${d}"/>`;
 // ucho (pod włosami, gdy włosy długie)
 const eS=(F.ears||1), eY=tf('uszy').y||0;
 s+=`<ellipse ${O(Lk.skin)} cx="${X(-hw*.12)}" cy="${Y(hh*.06+eY)}" rx="${fx(hw*.2*eS)}" ry="${fx(hh*.2*eS)}"/><path ${ln(INK,.35,1.1)} d="M${X(-hw*.12+.8)} ${Y(hh*.06+eY-hh*.1)}q${fx(-hw*.1)} ${fx(hh*.1)} 0 ${fx(hh*.2)}"/>`;
 // oko na wprost (migdał, tęczówka z przodu), rzęsy, brew
 const eyX=hw*.55+(tf('oczy').x||0)*.3, eyY=-hh*.12+(tf('oczy').y||0)*.6, mr=F.eyes==='mruz'?(F.mruz??.7):0, ew=hw*.34, eh=hh*.12*(1-mr*.35);
 s+=`<path fill="#fff" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round" ${NS} d="M${X(eyX-ew*.55)} ${Y(eyY)}Q${X(eyX+ew*.1)} ${Y(eyY-eh*1.6)} ${X(eyX+ew*.55)} ${Y(eyY-eh*.1)}Q${X(eyX+ew*.1)} ${Y(eyY+eh*1.1)} ${X(eyX-ew*.55)} ${Y(eyY)}Z"/>`;
 s+=`<circle fill="${F.eyeCol||'#4a3626'}" cx="${X(eyX+ew*.22)}" cy="${Y(eyY-eh*.15)}" r="${fx(eh*1.05)}"/><circle fill="${INK}" cx="${X(eyX+ew*.3)}" cy="${Y(eyY-eh*.15)}" r="${fx(eh*.5)}"/><circle fill="#fff" cx="${X(eyX+ew*.12)}" cy="${Y(eyY-eh*.5)}" r="${fx(eh*.3)}"/>`;
 s+=`<path fill="none" stroke="${INK}" stroke-width="${fem?2:1.6}" stroke-linecap="round" ${NS} d="M${X(eyX-ew*.7)} ${Y(eyY-eh*.2)}Q${X(eyX+ew*.1)} ${Y(eyY-eh*1.75)} ${X(eyX+ew*.6)} ${Y(eyY-eh*.15)}"/>`;
 if(fem) s+=`<path ${ln(INK,.9,1.1)} d="M${X(eyX-ew*.62)} ${Y(eyY-eh*.4)}l${fx(-ew*.28)} ${fx(-eh*.5)}M${X(eyX-ew*.4)} ${Y(eyY-eh*.9)}l${fx(-ew*.2)} ${fx(-eh*.65)}"/>`;
 const bY=eyY-hh*.22+(tf('brwi').y||0)*.5-(F.browUp||0)*.4;
 s+=`<path ${ln(shadeH(hair),1,Math.max(1.3,(F.browW||1.8)*.85))} d="M${X(eyX-ew*.75)} ${Y(bY+.8)}Q${X(eyX)} ${Y(bY-1.6)} ${X(eyX+ew*.65)} ${Y(bY+.3+(F.brow||0)*1.2)}"/>`;
 // usta: wypełnione wargi
 const lc=F.lipCol||(fem?'#b0574c':'#a8705e');
 if(fem||/lips/.test(F.mouth||'')) s+=`<path fill="${lc}" stroke="${INK}" stroke-width="1" stroke-linejoin="round" ${NS} d="M${X(f0-.6)} ${Y(hh*.38)}Q${X(f0+1.4)} ${Y(hh*.37)} ${X(f0+1.6)} ${Y(hh*.41)}Q${X(f0+.9)} ${Y(hh*.47)} ${X(f0-1.2)} ${Y(hh*.47)}Q${X(f0+1.1)} ${Y(hh*.48)} ${X(f0+1.3)} ${Y(hh*.53)}Q${X(f0+.6)} ${Y(hh*.6)} ${X(f0-.8)} ${Y(hh*.55)}Z"/>`;
 else s+=`<path ${ln(INK,.6,1.3)} d="M${X(f0-1.6)} ${Y(hh*.47)}L${X(f0+1)} ${Y(hh*.47)}"/>`;
 // nozdrze, rumieniec, piegi, zmarszczki
 s+=`<path ${ln(INK,.4,1)} d="M${X(f0+nL*1.6)} ${Y(hh*.28)}q${fx(nL*.6)} .8 ${fx(nL*1.1)} .2"/>`;
 if(ex.includes('blush')) s+=`<ellipse fill="#d9776a" opacity=".32" cx="${X(hw*.42)}" cy="${Y(hh*.22)}" rx="${fx(hw*.22)}" ry="${fx(hh*.1)}"/>`;
 if(ex.includes('freckles')) s+=[[.3,.12],[.42,.16],[.52,.1],[.36,.2],[.48,.22],[.6,.17]].map(([a,b])=>`<circle fill="#a8654c" opacity=".55" cx="${X(hw*a)}" cy="${Y(hh*b)}" r=".55"/>`).join('');
 if(ex.includes('kurze')) s+=`<path ${ln(INK,.3,.9)} d="M${X(hw*.22)} ${Y(hh*.22)}q-1 1.6 -.6 3.2M${X(hw*.3)} ${Y(hh*.32)}q-.8 1.2 -.4 2.4"/>`;
 // zarost
 if(Lk.beard){const bc=Lk.beard==='full'||Lk.beard==='long';
  if(bc||Lk.beard==='stubble') s+=`<path fill="${hair}" opacity="${bc?1:.4}" stroke="${bc?INK:'none'}" stroke-width="1.6" ${NS} d="M${X(-hw*.1)} ${Y(hh*.3)}Q${X(hw*.15)} ${Y(hh*.72)} ${X(f0-1)} ${Y(hh*.6)}L${X(f0+1+br)} ${Y(hh*(Lk.beard==='long'?1.4:.95))}Q${X(hw*.4)} ${Y(hh*(Lk.beard==='long'?1.3:1.02))} ${X(hw*.05)} ${Y(hh*.78)}Q${X(-hw*.25)} ${Y(hh*.55)} ${X(-hw*.1)} ${Y(hh*.3)}Z"/>`;
  if(Lk.beard==='moustache'||bc) s+=`<path ${ln(hair,1,2.6)} d="M${X(f0-2.4)} ${Y(hh*.38)}q2 -.8 ${fx(3.4)} .6"/>`;}
 // włosy na głowie: czapka od linii włosów nad czołem przez czubek po kark, za uchem
 if(!kerch&&!helm&&sty!=='bald'){const nape=LONGS.includes(sty)||sty==='bun'||sty==='braid'?.72:.32, hl=sty==='tonsure'?.2:0;
  top+=`<path ${O(hair)} d="M${X(hw*.58)} ${Y(-hh*.74+hl*6)}Q${X(hw*.35)} ${Y(-hh*1.12)} ${X(-hw*.3)} ${Y(-hh*1.1)}Q${X(-hw*1.15)} ${Y(-hh*.85)} ${X(-hw*1.08)} ${Y(hh*.05)}Q${X(-hw*1.0)} ${Y(hh*nape)} ${X(-hw*.6)} ${Y(hh*(nape+.08))}Q${X(-hw*.45)} ${Y(hh*.25)} ${X(-hw*.32)} ${Y(-hh*.08)}Q${X(-hw*.1)} ${Y(-hh*.42)} ${X(hw*.22)} ${Y(-hh*.48)}Q${X(hw*.45)} ${Y(-hh*.55)} ${X(hw*.58)} ${Y(-hh*.74+hl*6)}Z"/>`;
  top+=`<path ${ln(INK,.3,1)} d="M${X(hw*.3)} ${Y(-hh*.8)}Q${X(-hw*.2)} ${Y(-hh*.9)} ${X(-hw*.7)} ${Y(-hh*.45)}M${X(hw*.1)} ${Y(-hh*.66)}Q${X(-hw*.35)} ${Y(-hh*.66)} ${X(-hw*.8)} ${Y(-hh*.15)}"/>`;}
 if(kerch){const kc=eq.kerch||'#efe7d2';
  top+=`<path ${O(kc)} d="M${X(hw*.66)} ${Y(-hh*.62)}Q${X(hw*.4)} ${Y(-hh*1.2)} ${X(-hw*.35)} ${Y(-hh*1.16)}Q${X(-hw*1.22)} ${Y(-hh*.9)} ${X(-hw*1.12)} ${Y(hh*.12)}Q${X(-hw*.8)} ${Y(hh*.32)} ${X(-hw*.45)} ${Y(hh*.12)}Q${X(-hw*.3)} ${Y(-hh*.3)} ${X(hw*.25)} ${Y(-hh*.42)}Q${X(hw*.5)} ${Y(-hh*.48)} ${X(hw*.66)} ${Y(-hh*.62)}Z"/><path ${O(kc)} d="M${X(-hw*1.05)} ${Y(hh*.05)}l${fx(-hw*.4)} ${fx(hh*.45)}l${fx(hw*.25)} ${fx(hh*.06)}l${fx(hw*.25)} ${fx(-hh*.3)}z"/>`;}
 if(helm){const H=profHead(F,Lk,eq,P,false);return {back:H.back,head:H.head};}  // hełmy: na razie stary rysunek
 return {back,head:s+top,face:s,top};
}
const shadeH=c=>c&&c.startsWith('#')?K.shade(c,.75):c;

// ---------- profil ----------
function side(C,eq={}){
 C=prepC(C); const m=model(C), Pf=m.Pf, D=m.D, skin=C.look.skin, A=arms(m,C), {NW,ct,hs,headCY,bh,G}=m;
 const kr=Pf.krok, piv=[CX,m.yH+4], dn=(GRD-piv[1])*(1-Math.cos(kr*.5*Math.PI/180));
 const rot=(a)=>p=>{const r=a*Math.PI/180,c=Math.cos(r),q=Math.sin(r),x=p[0]-piv[0],y=p[1]-piv[1];return [piv[0]+x*c-y*q,piv[1]+x*q+y*c]};
 const NB=NW*1.25, NF=NW*1.0;  // szyja z boku grubsza, lekko w przód
 // biust z boku: ta sama wysokość i wielkość co z przodu; ciężki: prosty stok od obojczyka, okrągły dół
 let bustD='', crease='', bBot=ct+bh*.38, chestY=ct+bh*.22;
 if(G&&Pf.biust>0){const S=G.sides[1], T0=PBUST[m.B.btpl]||PBUST.kule, bsy=m.B.bsy??1, rr=S.rr;
  const apex=clamp(T0.apex+(Pf.bSzczyt||0),.2,.9), uf=clamp(T0.uf+(Pf.bGora||0),0,1.3), lf=clamp(T0.lf+(Pf.bDol||0),.1,1.4), droop=Math.max(0,T0.droop+(Pf.bOpad||0));
  const dep=rr*(m.B.bsx??1)*1.45*T0.d*Pf.biust, y0=G.y0+(m.B.bdy||0)/2, wall=CX+D.Fc*.9;
  const yTop=Math.max(ct+5,y0-rr*bsy*1.25), yBot=y0+rr*bsy*(.95+droop*.55), yA=lerp(yTop,yBot,apex), yF=y0+rr*bsy*.75;
  const Tp=[CX+D.Fc*.5,yTop-2], A=[wall+dep,yA], Bt=[wall+dep*(.5-droop*.1),yBot], Fp=[wall-5,yF];
  bBot=Math.max(yF,yBot-rr*.3); chestY=yTop+2;
  bustD=`M${fx(Tp[0])} ${fx(Tp[1])}C${fx(wall+dep*.55*uf)} ${fx(yTop+(yA-yTop)*.08)} ${fx(A[0])} ${fx(yA-(yA-yTop)*(.22+.33*uf))} ${fx(A[0])} ${fx(A[1])}`
   +`C${fx(A[0])} ${fx(yA+(yBot-yA)*(.25+.32*lf))} ${fx(Bt[0]+(A[0]-Bt[0])*(.3+.3*lf))} ${fx(yBot)} ${fx(Bt[0])} ${fx(yBot)}`
   +`C${fx(Bt[0]-dep*.35)} ${fx(yBot)} ${fx(Fp[0]+3)} ${fx(lerp(Fp[1],yBot,.7))} ${fx(Fp[0])} ${fx(Fp[1])}Z`;
  crease=`<path ${ln(INK,.3,2)} d="M${fx(wall-1)} ${fx(yF-1)}Q${fx(lerp(wall,Bt[0],.6))} ${fx(yBot-rr*.12)} ${fx(lerp(Bt[0],A[0],.6))} ${fx(lerp(yBot,yA,.35))}"/>`;}
 // noga (x od osi), od nasady uda w dół: tył, pięta | podeszwa | palce, przód
 const aw=D.aw, fl=D.fl, yT=m.yC+9;
 const legB=[[-D.tb,yT],[-lerp(D.tb,D.kb,.5),lerp(yT,m.yK,.5)],[-D.kb,m.yK-1],[-D.sb,m.yCf],[-aw,ANK-1],[-aw*1.05,257],[-aw*1.3,265],[-aw*.6,GRD]];
 const legF=[[aw+fl-.4,GRD],[aw+fl,265.5],[aw+fl*.55,261.5],[aw*1.1,255],[aw*.95,ANK],[D.sf,m.yCf],[D.kf,m.yK-1],[lerp(D.kf,D.tf,.5),lerp(m.yK,yT,.5)],[D.tf,yT]];
 const X=p=>[CX+p[0],p[1]];
 const nearB=legB.map(X).map(rot(kr*.5)), nearF=legF.map(X).map(rot(kr*.5));
 // plecy: kark, zaokrąglona górna część pleców, wcięcie lędźwi, okrągły pośladek
 const HW2=Math.max(m.F.hw,m.F.hh*.9)*hs, HH=m.F.hh*hs, BP=D.Bh+D.pos, back=[[-HW2*.4,headCY+HH*.6],[-lerp(HW2*.44,D.Bc,.62)-D.hunch*.3,ct+bh*.07],[-D.Bc,ct+bh*.27],[-lerp(D.Bw,D.Bc,.25),m.yW-2],[-lerp(D.Bw,BP,.55),lerp(m.yW,m.yH,.5)],[-BP,lerp(m.yH,m.yC,.25)],[-BP*.95,lerp(m.yH,m.yC,.78)],[-lerp(D.tb,BP*.92,.5),m.yC+5]].map(X);
 const bel=Math.max(D.Fw,D.Fh)*.95+D.tum;
 const frontT=[[D.tf+1,m.yC],[D.Fh*.92+D.tum*.6,m.yH],[bel,m.yBel+2],[D.Fw*.96+D.tum*.55,lerp(m.yW,m.yBel,.3)],[D.Fc*.97,Math.max(bBot-1,m.yW-bh*.14)],[D.Fc,chestY],[D.Fc*.74,ct+5],[lerp(HW2*.3,D.Fc*.74,.5),lerp(headCY+HH*.86,ct+5,.6)],[HW2*.3,headCY+HH*.86]].map(X);
 const A1=[...back,...nearB], A2=[...nearF,...frontT];
 const body=M(A1[0])+run(A1,[-.25,1],[1,0])+`L${fx(A2[0][0])} ${fx(A2[0][1])}`+run(A2,[.5,-1],[-.2,-1])+`L${CX} ${fx(headCY)}Z`;
 // tylna noga (krok): ciemniejsza, za ciałem
 let farLeg='';
 if(kr>.5){const fB=legB.map(X).map(rot(-kr*.5)), fF=legF.map(X).map(rot(-kr*.5)), top=[[CX+D.tf*.8,m.yC-6],[CX-D.tb*.8,m.yC-6]];
  const d=M(top[1])+`L${fx(fB[0][0])} ${fx(fB[0][1])}`+run(fB,[0,1],[1,0])+`L${fx(fF[0][0])} ${fx(fF[0][1])}`+run(fF,[.5,-1],[0,-1])+`L${fx(top[0][0])} ${fx(top[0][1])}Z`;
  farLeg=`<path ${o(K.shade(skin,.84))} d="${d}"/>`;}
 // ręka: z barku przy plecach, prosto w dół, dłoń przy biodrze; ta sama długość co z przodu
 const aT=m.arm*.85, SH=[CX-D.Bc*.42,ct+9], LA=A.len, ang=Pf.reka*Math.PI/180, Hn=[SH[0]+Math.sin(ang)*LA,SH[1]+Math.cos(ang)*LA];
 const armD=limb(SH,[Hn[0],Hn[1]-m.fr*.4],aT,3,1);
 const dk=K.shade(skin,.84), H=headSide(m.F,C.look,eq,Pf), P=C.pose||{}, gs=P.gs??1;
 const HT=`translate(${fx(CX-100*hs+Pf.glowaX)} ${fx(headCY-52*hs+(P.gy||0))}) scale(${hs})`, HS=`translate(100 52) scale(${gs}) translate(-100 -52)`;
 const id='cs'+(Math.random()*1e6|0);
 let s=`<defs><clipPath id="${id}a"><rect x="0" y="${fx(SH[1]+aT*.9)}" width="200" height="300"/></clipPath></defs>`;
 s+=`<ellipse fill="#000" opacity=".25" cx="${fx(100+fl*.3)}" cy="272" rx="${fx(Math.max(28,fl+m.lw+kr*.6))}" ry="6"/>`;
 s+=`<g transform="translate(0 ${fx(dn)}) rotate(${Pf.pochyl} 100 268)">`;
 s+=farLeg+`<g transform="${HT}"><g transform="${HS}">${H.back}</g></g>`;
 // jeden obrys: ciało, biust i ręka; potem wypełnienia i linie ręki na ciele
 s+=`<g fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round" ${NS}><path d="${body}"/>${bustD?`<path d="${bustD}"/>`:''}<path d="${armD}"/></g>`;
 s+=`<path fill="${skin}" d="${body}"/>`+(bustD?`<path fill="${skin}" d="${bustD}"/>`:'')+crease+`<path fill="${skin}" d="${armD}"/>`;
 const sl=(op,w=1.4)=>`fill="none" stroke="${INK}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round" ${NS}`;
 let d='';
 if(m.tum>1.2) d+=`<path ${sl(Math.min(.4,.1+m.tum*.04),2)} d="M${fx(CX+bel-D.tum*.55-2)} ${fx(m.yH+1+m.tum*.3)}Q${fx(CX+D.Fh*.75)} ${fx(m.yH+4)} ${fx(CX+D.Fh*.55)} ${fx(m.yC-4)}"/>`;  // fałd pod brzuchem ku pachwinie
 d+=`<path ${sl(.3,1.8)} d="M${fx(CX-BP*.25)} ${fx(m.yC+4)}Q${fx(CX-BP*.5)} ${fx(m.yC+8)} ${fx(CX-BP*.74)} ${fx(m.yC+5.5)}"/>`;  // fałd pod pośladkiem
 if((m.B.mies||0)>.02){const op=.12+.4*m.B.mies; d+=`<path ${sl(op,1.3)} d="M${fx(CX-D.kb*.45)} ${fx(m.yK+3)}Q${fx(CX-D.sb*.75)} ${fx(m.yCf-1)} ${fx(CX-D.sb*.35)} ${fx(m.yCf+7)}"/><path ${sl(op,1.3)} d="M${fx(CX+D.tf*.6)} ${fx(yT)}Q${fx(CX+D.tf*.5)} ${fx(lerp(yT,m.yK,.5))} ${fx(CX+D.kf*.4)} ${fx(m.yK-3)}"/>`;}
 s+=d;
 s+=`<g clip-path="url(#${id}a)"><path fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" ${NS} d="${armD}"/></g>`;  // ręka: linie na ciele, góra zlana z barkiem
 s+=`<path ${sl(.75,2.2)} d="M${fx(SH[0]-aT*.55)} ${fx(SH[1]+aT*.9)}Q${fx(SH[0])} ${fx(SH[1]-aT*.15)} ${fx(SH[0]+aT*.6)} ${fx(SH[1]+aT*.75)}"/>`;  // bark (mięsień naramienny)
 s+=`<circle ${o(skin)} cx="${fx(Hn[0])}" cy="${fx(Hn[1])}" r="${m.fr}"/>`;
 s+=`<path ${sl(.3,1.2)} d="M${fx(nearF[4][0]-aw*.9)} ${fx(ANK+2)}q1 2 0 3.5"/>`;  // kostka
 if(H.face){const nk=[[CX-HW2*.38,headCY+HH*.64],[CX+HW2*.26,headCY+HH*.84],[CX+HW2*.3,ct],[CX-HW2*.5,ct]];
  s+=`<defs><clipPath id="${id}b"><path d="${body}"/></clipPath></defs><g class="glowa-p" transform="${HT}"><g transform="${HS}"><g class="glowa">${H.face}</g></g></g>`;
  s+=`<path clip-path="url(#${id}b)" fill="${skin}" d="M${nk.map(p=>fx(p[0])+' '+fx(p[1])).join('L')}Z"/>`;  // szyja zakrywa dół żuchwy: miękkie przejście
  s+=`<path ${sl(.45,1.4)} d="M${fx(CX+HW2*.3)} ${fx(headCY+HH*.86)}Q${fx(CX+HW2*.05)} ${fx(headCY+HH*.84)} ${fx(CX-HW2*.12)} ${fx(headCY+HH*.66)}"/>`;  // linia żuchwy
  s+=`<g transform="${HT}"><g transform="${HS}">${H.top}</g></g>`;}
 else s+=`<g class="glowa-p" transform="${HT}"><g transform="${HS}"><g class="glowa">${H.head}</g></g></g>`;
 s+='</g>';
 if(eq._guides) s+=guides(m,46,170);
 return wrap(m,s,(C.name||'Postać')+' z profilu',Pf.lewo);
}

window.Cialo={model,front,side,headSide,PROF};
})();
