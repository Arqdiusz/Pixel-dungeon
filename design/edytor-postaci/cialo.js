// Wspólny model ciała (10.12): jedna tabela przekrojów. Na każdej wysokości (barki, pacha, biust, talia,
// brzuch, biodra, krok, kolano, łydka, kostka) liczona jest szerokość (przód) i głębokość z przodu i z tyłu (profil).
// Biust, brzuch i pośladki to wspólne kształty: ten sam suwak zmienia oba widoki. Głowa z silnika postaci.
(function(){
const K=Chars39._k, {INK,NS,fx,o,ln,splC,limb,hand,bustG,bust2,BUST2,nudeFoot,face,TF,helm,hairBack,profHead,prepC,LONGS,ANK,GRD,chestW}=K;
const CX=100, HEAD={head:1.45,drop:14,neck:.5}, lerp=(a,b,t)=>a+(b-a)*t;
const PROF={tulow:1,biust:1,plecy:0,nos:1,broda:0,glowaX:0,pochyl:0,krok:0,reka:0,stopa:1,lewo:false};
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
 const tW=Math.max(lw*.6,(hp-g)/2*ud), xL=g+tW, kn=lw*.5, cf=lw*.55, an=lw*.27, xK=Math.max(kn+g+.5,xL*.66+kolX), xA=Math.max(an+g+1,xK*.94);
 // głębokości z boku: tułów ok. 2/3 szerokości, kończyny okrągłe (głębokość = szerokość)
 const T=Pf.tulow, hunch=Pf.plecy*3;
 const D={Fc:ch*.6*T, Bc:ch*.6*T+hunch, Fw:wa*.62*T, Bw:wa*.52*T, Fh:hp*.5*T, Bh:hp*.58*T, tum:tum*1.3, pos:hp*.2*pos, hunch};
 Object.assign(D,{tf:Math.min(tW*.92+tum*.1,D.Fh+D.tum*.45), tb:Math.min(tW*.98+hp*.05*pos,(D.Bh+D.pos)*.86), kf:kn*1.02, kb:kn*.98, sf:cf*.6, sb:cf*1.12, aw:lw*.33, fl:(lw*.9+8)*Pf.stopa});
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
 const side=[[NW*.98,headCY+12*hs],[NW,ct-3],[lerp(NW,sh,.55),ct+2.5],[sh-1.5,ct+7.5],[sh,m.yS+3],[ch,m.yA],[lerp(ch,wa,.55),lerp(m.yA,m.yW,.5)],[wa+tum*.12,m.yW],[lerp(wa,Math.max(hp,tO-1),.62)+tum*.35,m.yBel],[Math.max(hp,tO-1),m.yH],[tO*.99,m.yC+4],[lerp(tO,xK+kn,.45),lerp(m.yC,m.yK,.45)],[xK+kn,m.yK],[xA+cf,m.yCf],[xA+an,ANK]];
 const inner=[[xA-an,ANK],[xA-cf*.8,m.yCf],[xK-kn*.86,m.yK],[lerp(g+.5,xK-kn,.45),lerp(m.yC,m.yK,.5)],[g+.4,m.yC+5]];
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
 d+=`<path ${sl(.25)} d="M${fx(CX-hp*.6)} ${fx(m.yH+(tum>1.2?3:0))}Q${fx(CX-g-3)} ${fx(m.yC-3)} ${fx(CX-g-.5)} ${fx(m.yC+2)}M${fx(CX+hp*.6)} ${fx(m.yH+(tum>1.2?3:0))}Q${fx(CX+g+3)} ${fx(m.yC-3)} ${fx(CX+g+.5)} ${fx(m.yC+2)}"/>`;  // pachwiny
 d+=[-1,1].map(k=>`<path ${sl(.22)} d="M${fx(CX+k*(xK-kn*.4))} ${fx(m.yK+1.5)}q${fx(k*kn*.4)} 1.6 ${fx(k*kn*.8)} 0"/>`).join('');  // kolana
 s+=d+(bust?bust2(m.B,CX,ct,m.bh,skin,'lines'):'');
 s+=hand(A.rH[0],A.rH[1],m.fr,skin,1,'open')+hand(A.lH[0],A.lH[1],m.fr,skin,-1,'open');
 s+=H.front;
 if(eq._guides) s+=guides(m,46,154);
 return wrap(m,s,(C.name||'Postać')+' z przodu');
}

// ---------- profil ----------
function side(C,eq={}){
 C=prepC(C); const m=model(C), Pf=m.Pf, D=m.D, skin=C.look.skin, A=arms(m,C), {NW,ct,hs,headCY,bh,G}=m;
 const kr=Pf.krok, piv=[CX,m.yH+4], dn=(GRD-piv[1])*(1-Math.cos(kr*.5*Math.PI/180));
 const rot=(a)=>p=>{const r=a*Math.PI/180,c=Math.cos(r),q=Math.sin(r),x=p[0]-piv[0],y=p[1]-piv[1];return [piv[0]+x*c-y*q,piv[1]+x*q+y*c]};
 // biust z boku: ta sama wysokość, wielkość i kształt co z przodu
 let bustD='', bBot=ct+bh*.38, chestY=ct+bh*.22;
 if(G&&Pf.biust>0){const S=G.sides[1], rr=S.rr, f=BUST2[G.shp]||BUST2.round, bsy=m.B.bsy??1, dep=rr*(m.B.bsx??1)*.95*Pf.biust, y0=G.y0+(m.B.bdy||0)/2;
  const wall=CX+D.Fc*.92, c0=wall+dep*.12, P=[];
  for(let a=-90;a<=130;a+=10){const t=a*Math.PI/180;let [u,v]=f(t,rr);u=Math.max(0,u)/rr;P.push([c0+u*dep,y0+v*bsy]);}
  bBot=Math.max(...P.map(p=>p[1])); chestY=Math.min(y0-rr*bsy*.6,ct+bh*.22);
  bustD=`M${fx(CX+NW*.9)} ${fx(ct+1)}Q${fx(wall+dep*.1)} ${fx(Math.max(ct+6,y0-rr*bsy*1.3))} ${fx(P[0][0])} ${fx(P[0][1])}`+P.slice(1).map(p=>`L${fx(p[0])} ${fx(p[1])}`).join('')+`Q${fx(P[P.length-1][0]-2)} ${fx(y0+rr*bsy*.75+1)} ${fx(wall-10)} ${fx(y0+rr*bsy*.75)}Z`;}
 // noga (x od osi), od nasady uda w dół: tył, pięta | podeszwa | palce, przód
 const aw=D.aw, fl=D.fl, yT=m.yC+9;
 const legB=[[-D.tb,yT],[-lerp(D.tb,D.kb,.5),lerp(yT,m.yK,.5)],[-D.kb,m.yK],[-D.sb,m.yCf],[-aw,ANK-1],[-aw*1.05,257],[-aw*1.3,265],[-aw*.6,GRD]];
 const legF=[[aw+fl-.4,GRD],[aw+fl,265.5],[aw+fl*.55,261.5],[aw*1.1,255],[aw*.95,ANK],[D.sf,m.yCf],[D.kf,m.yK],[lerp(D.kf,D.tf,.5),lerp(m.yK,yT,.5)],[D.tf,yT]];
 const X=p=>[CX+p[0],p[1]];
 const nearB=legB.map(X).map(rot(kr*.5)), nearF=legF.map(X).map(rot(kr*.5));
 const back=[[-NW*.8,headCY+5*hs],[-NW*1.02,ct-2],[-(D.Bc*.82+D.hunch*.4),ct+bh*.1],[-D.Bc,ct+bh*.3],[-D.Bw,m.yW+2],[-(D.Bh*.94+D.pos*.4),m.yH-3],[-(D.Bh+D.pos),lerp(m.yH,m.yC,.55)],[-(D.Bh*.9+D.pos*.78),m.yC+4]].map(X);
 const frontT=[[D.tf+1+D.tum*.06,m.yC],[D.Fh+D.tum*.55,m.yH-1],[Math.max(D.Fw,D.Fh)*.97+D.tum,m.yBel],[D.Fw+D.tum*.3,m.yW],[D.Fc*.97,Math.max(bBot,m.yW-bh*.12)],[D.Fc,chestY],[D.Fc*.74,ct+4],[NW*.95,ct],[NW*.75,headCY+12*hs]].map(X);
 const A1=[...back,...nearB], A2=[...nearF,...frontT];
 const body=M(A1[0])+run(A1,[-.3,1],[1,0])+`L${fx(A2[0][0])} ${fx(A2[0][1])}`+run(A2,[.5,-1],[-.3,-1])+'Z';
 // tylna noga (krok): ciemniejsza, za ciałem
 let farLeg='';
 if(kr>.5){const fB=legB.map(X).map(rot(-kr*.5)), fF=legF.map(X).map(rot(-kr*.5)), top=[[CX+D.tf*.8,m.yC-6],[CX-D.tb*.8,m.yC-6]];
  const d=M(top[1])+`L${fx(fB[0][0])} ${fx(fB[0][1])}`+run(fB,[0,1],[1,0])+`L${fx(fF[0][0])} ${fx(fF[0][1])}`+run(fF,[.5,-1],[0,-1])+`L${fx(top[0][0])} ${fx(top[0][1])}Z`;
  farLeg=`<path ${o(K.shade(skin,.84))} d="${d}"/>`;}
 // ręce: ta sama długość co z przodu
 const SH=[CX-1,ct+11], LA=A.len, ang=Pf.reka*Math.PI/180, Hn=[SH[0]+Math.sin(ang)*LA,SH[1]+Math.cos(ang)*LA], Hb=[SH[0]-2+Math.sin(-ang*.6)*LA,SH[1]+Math.cos(-ang*.6)*LA];
 const dk=K.shade(skin,.84), H=head(m,C,eq,true);
 let s=`<ellipse fill="#000" opacity=".25" cx="${fx(100+fl*.3)}" cy="272" rx="${fx(Math.max(26,fl+m.lw+kr*.6))}" ry="6"/>`;
 s+=`<g transform="translate(0 ${fx(dn)}) rotate(${Pf.pochyl} 100 268)">`;
 s+=`<path ${o(dk)} d="${limb([SH[0]-2,SH[1]],[Hb[0],Hb[1]-m.fr*.4],m.arm,4,-1)}"/><circle ${o(dk)} cx="${fx(Hb[0])}" cy="${fx(Hb[1])}" r="${m.fr}"/>`+farLeg+H.back;
 s+=`<g fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round" ${NS}><path d="${body}"/>${bustD?`<path d="${bustD}"/>`:''}</g>`;
 s+=`<path fill="${skin}" d="${body}"/>`+(bustD?`<path fill="${skin}" d="${bustD}"/>`:'');
 const sl=(op,w=1.2)=>`fill="none" stroke="${INK}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round" ${NS}`;
 const bx=CX+Math.max(D.Fw,D.Fh)*.97+D.tum, nY=lerp(m.yW,m.yH,.36);
 let d='';
 if(m.tum>1.2) d+=`<path ${sl(Math.min(.45,.12+m.tum*.05))} d="M${fx(bx-D.tum*.3)} ${fx(m.yH+1+m.tum*.3)}Q${fx(CX+D.Fh*.6)} ${fx(m.yH+3)} ${fx(CX+D.Fh*.3)} ${fx(m.yH+1)}"/>`;  // fałd pod brzuchem
 d+=`<path ${sl(.28)} d="M${fx(CX-D.Bh*.25)} ${fx(m.yC+3)}Q${fx(CX-D.Bh*.55)} ${fx(m.yC+8)} ${fx(CX-(D.Bh*.86+D.pos*.7))} ${fx(m.yC+5)}"/>`;  // fałd pod pośladkiem
 d+=`<path ${sl(.2)} d="M${fx(CX-D.kb*.6)} ${fx(m.yK-1)}q${fx(-D.kb*.3)} 1.5 ${fx(-D.kb*.5)} 3"/>`;  // dół podkolanowy
 s+=`<g transform="rotate(${fx(kr*.5)} ${piv[0]} ${piv[1]})">${d.split('<path').filter(Boolean).slice(-1).map(x=>'<path'+x).join('')}</g>`+d.split('<path').filter(Boolean).slice(0,-1).map(x=>'<path'+x).join('');
 s+=H.front;
 s+=`<path ${o(skin)} d="${limb(SH,[Hn[0],Hn[1]-m.fr*.4],m.arm,5,1)}"/><circle ${o(skin)} cx="${fx(Hn[0])}" cy="${fx(Hn[1])}" r="${m.fr}"/>`;
 s+='</g>';
 if(eq._guides) s+=guides(m,46,170);
 return wrap(m,s,(C.name||'Postać')+' z profilu',Pf.lewo);
}

window.Cialo={model,front,side,PROF};
})();
