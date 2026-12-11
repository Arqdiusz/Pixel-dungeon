// Wspólny model ciała (10.12): jedna tabela przekrojów. Na każdej wysokości (barki, pacha, biust, talia,
// brzuch, biodra, krok, kolano, łydka, kostka) liczona jest szerokość (przód) i głębokość z przodu i z tyłu (profil).
// Biust, brzuch i pośladki to wspólne kształty: ten sam suwak zmienia oba widoki. Głowa z silnika postaci.
(function(){
const K=Chars39._k, {INK,NS,fx,o,ln,splC,limb,hand,bustG,bust2,BUST2,nudeFoot,face,TF,helm,hairBack,profHead,prepC,LONGS,ANK,GRD,chestW,doubleChinMode}=K;
const CX=100, HEAD={head:1.45,drop:14,neck:.5}, lerp=(a,b,t)=>a+(b-a)*t;
const PROF={tulow:1,biust:1,plecy:0,nos:1,broda:0,glowaX:0,pochyl:0,krok:0,reka:0,stopa:1,lewo:false};
// biust z boku według kształtu z przodu: wysokość szczytu (0 góra, 1 dół), pełność góry i dołu, opadanie, wysunięcie
// nosy z boku według rodzaju nosa z przodu: l długość, h garb (+) albo wklęsłość (−), d opadanie czubka, r zaokrąglenie czubka
const NOSEP={n_greek:{l:1,h:.2,d:0,r:.3},straight:{l:1,h:0,d:.3,r:.3},small:{l:.68,h:0,d:0,r:.5},n_button:{l:.6,h:-.4,d:-1,r:1},n_snub:{l:.78,h:-.9,d:-1.4,r:.6},n_long:{l:1.35,h:.1,d:.9,r:.3},
 n_round:{l:.92,h:0,d:.2,r:1},n_broad:{l:.95,h:.1,d:.3,r:.8},n_strong:{l:1.15,h:.5,d:.4,r:.6},n_roman:{l:1.25,h:1.3,d:.5,r:.3},n_hookish:{l:1.3,h:1,d:1.6,r:.2},n_broken:{l:1.05,h:.9,d:.3,r:.4},
 n_wings:{l:.95,h:0,d:.3,r:.6},n_tri:{l:1,h:.2,d:.4,r:.2},n_dots:{l:.85,h:0,d:.2,r:.6},n_shadow:{l:.9,h:0,d:.3,r:.4},big:{l:1.4,h:.4,d:.6,r:.8},hook:{l:1.35,h:1.5,d:2.2,r:.2},bulb:{l:1.05,h:0,d:.5,r:1.3}};
// kształt twarzy z boku według kształtu z przodu: fh czoło, cf wysunięcie brody, by dół brody, cw szerokość brody, jw kąt żuchwy, jy jego wysokość
const JAWP={round:{fh:.4,cf:-.4,by:.97,cw:.6,jw:.88,jy:.6},oval:{fh:.2,cf:0,by:1,cw:.45,jw:.72,jy:.62},heart:{fh:.6,cf:.3,by:1.03,cw:.2,jw:.6,jy:.6},triangle:{fh:-.2,cf:.2,by:1,cw:.7,jw:1,jy:.62},
 diamond:{fh:-.3,cf:.4,by:1.04,cw:.25,jw:.66,jy:.62},rectangle:{fh:0,cf:.5,by:1.06,cw:.75,jw:.98,jy:.72},long:{fh:.1,cf:.3,by:1.12,cw:.4,jw:.74,jy:.68},square:{fh:0,cf:.6,by:1.03,cw:.8,jw:.95,jy:.72}};
// oczy z boku (odpowiedniki rodzajów z przodu): o otwarcie, lo dolna powieka, t skos (+ zewnętrzny kącik w górę), ir tęczówka, lid powieka nachodzi, fold fałd, wing kreska, dark ciemna źrenica, hl drugi błysk, lw grubość powieki, m: line/happy/patch
const EYEP={migdal:{o:1,lo:1,t:.4,ir:1},duze:{o:1.35,lo:1.3,t:0,ir:1.15,hl:1},kocie:{o:.85,lo:.8,t:1.5,ir:.95,wing:1,lw:1.15},opadajace:{o:.95,lo:1.1,t:-1.2,ir:1,fold:.45},bystre:{o:.75,lo:.85,t:.35,ir:.95,fold:.4,lw:1.2},spokojne:{o:.85,lo:1,t:0,ir:1,lid:.42,fold:.4},
 mruz:{o:1,lo:.95,t:0,ir:1},doe:{o:1.3,lo:1.2,t:.2,ir:1.25,dark:1,hl:1},round:{o:1.25,lo:1.25,t:0,ir:.85},bright:{o:1.15,lo:1.1,t:0,ir:1.2,dark:1,hl:1},hero:{o:.95,lo:.9,t:0,ir:1,lid:.38,lw:1.2},
 narrow:{m:'line'},sleepy:{o:.9,lo:1,t:-.3,ir:1,lid:.55},happy:{m:'happy'},wide:{o:1.5,lo:1.4,t:0,ir:.7},angry:{o:.9,lo:.9,t:-.6,ir:.9,lid:.25,lw:1.3},cross:{o:1.2,lo:1.2,t:0,ir:.85,cross:1},patch:{m:'patch'}};
const PBUST={kule:{apex:.52,uf:.9,lf:.95,droop:.1,d:1},zlaczone:{apex:.52,uf:.8,lf:.9,droop:.1,d:1},lezki:{apex:.68,uf:.15,lf:1.05,droop:.35,d:1.05},drobne:{apex:.5,uf:.55,lf:.7,droop:0,d:.8},
 rozchylone:{apex:.58,uf:.45,lf:.8,droop:.15,d:.9},boczne:{apex:.6,uf:.45,lf:.8,droop:.2,d:.82},smukle:{apex:.74,uf:.05,lf:.6,droop:.5,d:.95},plytkie:{apex:.42,uf:.25,lf:.65,droop:0,d:.8},plaskie:{apex:.5,uf:.3,lf:.4,droop:0,d:.55}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const M=(p)=>`M${fx(p[0])} ${fx(p[1])}`;
// gładki obrys: krzywa B-sklejana (C2, bez załamań), punkty lekko odsunięte, żeby krzywa szła blisko nich; końce trafiają dokładnie
const SMK=.15;
const run=(pts,t0,t1,sk=SMK)=>{const n=pts.length; if(n<3) return splC(pts,t0,t1);
 const Q0=pts.map((p,i)=>{if(i===0||i===n-1)return p;const a=pts[i-1],c=pts[i+1];return [p[0]+sk*(p[0]-(a[0]+c[0])/2),p[1]+sk*(p[1]-(a[1]+c[1])/2)];});
 const Q=[Q0[0],Q0[0],...Q0,Q0[n-1],Q0[n-1]], f=(u,v,w)=>[u,v,w];let d='';
 for(let j=0;j<Q.length-3;j++){const A=Q[j],B=Q[j+1],C=Q[j+2],E=Q[j+3];
  const b1=[(4*B[0]+2*C[0])/6,(4*B[1]+2*C[1])/6], b2=[(2*B[0]+4*C[0])/6,(2*B[1]+4*C[1])/6], b3=[(B[0]+4*C[0]+E[0])/6,(B[1]+4*C[1]+E[1])/6];
  d+=`C${fx(b1[0])} ${fx(b1[1])} ${fx(b2[0])} ${fx(b2[1])} ${fx(b3[0])} ${fx(b3[1])}`;}
 return d;};

// ---- szablon profilu (10.12): obrys odrysowany ze wzoru „Propozycja 1” (y wzoru, tył, przód bez biustu) ----
// między punktami ciała (klatka, talia, biodra, udo, kolano, kostka) linia ma kształt ze wzoru, a punkty ustawiają suwaki
const PRF=[[134,30,22.2],[140,33.8,26],[146,36.4,30],[152,38.2,34],[158,39.8,38],[164,40.8,42],[170,41,46],[176,41,49],[182,40.4,52],[188,39.4,54],[194,38.6,56],[200,37.6,57.5],[206,37,58.5],
 [212,37.2,61],[218,38,63.8],[224,40.6,66],[230,44.6,67.6],[236,47.6,68.4],[242,49.6,68.8],[248,50.8,68],[254,51.4,66.8],[260,51,64.8],[266,49.6,61.6],[272,46.8,56.6],[278,42.6,47.8],[284,37.2,39.8],
 [290,33.4,37.8],[296,31.6,36.2],[302,29,34],[308,26,31],[314,22.6,27.4],[320,21.4,22.8],[326,22.4,20.4],[332,22.4,19.2],[338,21.2,17.8],[344,19.4,16.6],[350,17.2,15.4],[356,15.7,15]];
// linie bazowe bez brzucha i pośladka (brzuch i pośladek to osobne wypukłości ze wzoru, skalowane suwakami)
const PRB=[[200,37.6],[212,37.1],[230,37.2],[254,37],[272,36.2],[284,35],[290,33.4]], PRFB=[[200,57.5],[212,58.6],[230,55.5],[254,50],[272,45],[284,39.8],[290,37.8]];
const tab=(T,y,i=1)=>{if(y<=T[0][0])return T[0][i];for(let k=1;k<T.length;k++)if(y<=T[k][0]){const a=T[k-1],b=T[k];return lerp(a[i],b[i],(y-a[0])/(b[0]-a[0]))}return T[T.length-1][i]};
// ciało wzoru (Propozycja 1): przy tych ustawieniach kukła ma dokładnie obrys wzoru; inne ustawienia skalują strefy względem niego
const WZOR1={ct:100,hy:195,wy:.44,lw:17,arm:13,fr:9,hs:.96,nk:5,h:.95,fem:true,v2:true,sh:27,ch:27.6,wa:20.8,hp:30,tum:7,pos:1.3,udo:.88,lgap:1,kolX:0,bsz:.9,btpl:'lezki'}, SW=.6;
// szablon przodu: połowa szerokości od środka (bok ciała pod pachą, z zewnątrz i od środka nogi)
const FRO=[[156,46],[166,44],[176,42],[186,40],[196,38],[202,36.5],[208,36],[214,37.5],[220,40],[226,43],[232,46],[238,47.5],[244,49],[250,49.6],[256,50],[262,50],[268,50],[274,49],[280,48],[286,46.5],[292,44],[298,42],[304,39],[310,36.5],[316,36],[322,36],[328,36],[334,34.5],[340,33],[346,30.5],[352,29],[356,28]];
const FRI=[[292,1],[298,1.7],[304,3],[310,4.5],[316,5],[322,4.5],[328,4.2],[334,5],[340,6],[346,7.5],[352,8.5],[356,9]];
const fland=m=>{const lY=m.B.lydY??.3,cX=lerp(m.xK,m.xA,lY),cW=Math.max(m.cf*.95,m.kn*1.04*(m.B.lyd??1)),HX=Math.max(m.hp,m.g+2*m.tW-1);return {A:m.ch,W:m.wa+m.tum*.12,B:lerp(m.wa,HX,.62)+m.tum*.35,H:HX,T:m.g+2*m.tW,K:m.xK+m.kn,C:cX+cW,N:m.xA+m.an,iT:m.g+.4,iK:m.xK-m.kn*.84,iC:cX-cW*.88,iN:m.xA-m.an}};
let RF=null; const refF=()=>RF||(RF=fland(model({body:{...WZOR1},face:{hh:20.5,hw:16},profil:{}})));
let RD=null; const refD=()=>RD||(RD=model({body:{...WZOR1},face:{hh:20.5,hw:16},profil:{}}).D);
// grubość obrysu ciała (kukła): u kobiet cieńsza, suwak body.obrys
const OW=m=>(m.B.obrys??(m.fem||m.V2?2.6:3.6)).toFixed(2);
// wygładzanie Taubina (bez kurczenia): usuwa garby i załamania, zostawia duże kształty (pośladek, łopatki); końce stoją
const gladz=(P,it=4)=>{for(let k=0;k<it*2;k++){const l=k%2?-.53:.5, Q=P.map(p=>p.slice());for(let i=1;i<P.length-1;i++)for(const j of [0,1])P[i][j]=Q[i][j]+l*((Q[i-1][j]+Q[i+1][j])/2-Q[i][j]);}return P;};
const bump=(y,c,w)=>Math.max(0,1-((y-c)/w)**2);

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
 const yS=ct+10, yA=ct+20, yW=V2?ct+bh*(B.wy||.52):ct+bh*.55, yH=V2?hy-bh*.17:hy-8, yBel=lerp(yW,yH,.52), yC=hy, yK=hy+(ANK-hy)*.5, yCf=yK+(ANK-yK)*(B.lydY??.3), legX=(C.pose&&C.pose.legX)||0;
 // nogi: udo wypełnia biodro do krocza, kolano i łydka z grubości nóg
 const tW=Math.max(lw*.6,(hp-g)/2*ud), xL=g+tW, kn=Math.max(lw*.52,tW*.58)*(B.kol??1), cf=Math.max(lw*.55,tW*.6)*(B.lyd??1), an=lw*.27*(B.kost??1), xK=Math.max(kn+g+.5,xL*.66+kolX), xA=Math.max(an+g+1,xK*.94);
 // ---- przekroje z boku (model v3, 10.12): każda wartość z jednego suwaka, bez łańcuchów max() ----
 // kształty: lędźwie (wcięcie), brzuch (wysokość, opadanie), pośladki (wysokość, opadanie), głębokość klatki
 const Sk={ledz:B.ledz??.35,brzY:B.brzY??.43,brzOp:B.brzOp??0,posY:B.posY??.575,posOp:B.posOp??0,klG:B.klG??1,pec:B.pec??1,pecY:B.pecY??.45};
 const T=Pf.tulow, hunch=Pf.plecy*3;
 const D={Fc:ch*.68*T*Sk.klG, Bc:ch*.64*T+hunch, Fw:wa*.74*T, Bw:wa*.66*T, Fh:hp*.54*T, Bh:hp*.62*T, tum:tum*1.8, hunch};
 D.BP=D.Bh+hp*.24*pos;                                   // pośladek: najdalej w tył
 D.bel=Math.max(D.Fw*.98,D.Fh*.92)+D.tum;                // brzuch: najdalej w przód
 const uP=B.udoP??1;
 // nogi z boku: głębokość uda ≈ szerokość uda z przodu, kolano z szerokości kolana, kostka z grubości nóg; środek nogi lekko w przód
 D.TD=Math.min(2*tW*uP,(D.Fh+D.Bh)*.95); D.TF=D.TD*.52; D.TB=D.TD*.48;
 D.KD=2*kn; D.KF=D.KD*.53; D.KB=D.KD*.47;
 D.aw=lw*.33*(B.kost??1); D.fl=(lw*.9+8)*Pf.stopa;
 const G=V2?bustG(B,CX,ct,bh):null;
 return {B,F,V2,fem,ct,hy,bh,hs,nk,headCY,NW,Pf,Sk,sh,ch,wa,hp,tum,pos,lw,g,tW,xL,kn,cf,an,xK,xA,yS,yA,yW,yH,yBel,yC,yK,yCf,legX,D,G,arm:B.arm,fr:B.fr};
}

// ręce z przodu (te same długości w profilu)
function arms(m,C){
 const P=C.pose||{}, aY=m.V2?Math.max(0,(m.arm-12.5)*.6):0;
 const SR=[CX-m.sh+(m.V2?Math.min(8,m.arm*.55):5)-(P.barkX||0),m.ct+13+aY+(P.barkY||0)], SL=[2*CX-SR[0],SR[1]];
 const ox=Math.max(m.hp+2,m.g+2*m.tW+1,m.ch+3,m.wa+m.tum*.35+2)+m.arm*.35+m.fr*.7, hY=SR[1]+(m.hy+6-SR[1])*.7;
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
  front:`<g transform="${G0}"><g transform="${HT}"><g class="glowa">${face(F,Lk,eq)}</g><g class="glowa-nak">${TF(F,'nakrycie',helm(eq),100,34,0)}</g></g></g>`};
}

function guides(m,x0,x1){
 const L=[[m.yS,'barki'],...(m.G?[[m.G.y0,'biust']]:[]),[m.yW,'talia'],[m.yH,'biodra'],[m.yC,'krok'],[m.yK,'kolana']];
 return L.map(([y,l])=>`<path fill="none" stroke="${INK}" stroke-opacity=".4" stroke-width="1" stroke-dasharray="2 2" ${NS} d="M${x0} ${fx(y)}H${x1}"/><text x="${x0-2}" y="${fx(y+1.7)}" text-anchor="end" font-size="6.5" fill="${INK}" opacity=".7" font-family="sans-serif">${l}</text>`).join('');
}
const wrap=(m,inner,label,flip)=>`<svg viewBox="0 -24 200 324" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}"><g transform="${flip?'translate(200 0) scale(-1 1) ':''}translate(100 272) scale(${(m.B.h||1).toFixed(3)}) translate(-100 -272)">${inner}</g></svg>`;

// ---------- ubranie (10.12): rysowane na ciele kukły i przycięte do jej obrysu, więc postać w ubraniu ma sylwetkę kukły ----------
// spódnice i doły kaftanów to osobne kształty: od bioder (talii) w dół, nie węższe niż ciało, rozszerzają się ku dołowi
const pats=id=>`<pattern id="${id}mail" width="5" height="4.2" patternUnits="userSpaceOnUse"><rect width="5" height="4.2" fill="#8f989c"/><path d="M0 2.6a2.5 2.1 0 0 1 5 0" fill="none" stroke="#545d62" stroke-width=".9"/></pattern><pattern id="${id}quilt" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#cdb98a"/><path d="M4 0v8" stroke="#a8925f" stroke-width="1"/></pattern>`;
const fixPat=(s,id)=>s.replace(/url\(#(mail|quilt)\)/g,`url(#${id}$1)`);
const SKIRTS=['dress','shift','robe','cassock'];
const ubrany=eq=>!!(eq&&eq.armor&&eq.armor!=='kukla');
let cid=0; const nid=()=>'u'+(++cid)+'x'+(Math.random()*1e4|0);
const band=(y0,y1,f,x0=-60,x1=260)=>`<path fill="${f}" d="M${x0} ${fx(y0)}H${x1}V${fx(y1)}H${x0}Z"/>`;
const L1=(c,op,w)=>`fill="none" stroke="${c}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${NS}`;
const hline=(y,c,op,w)=>`<path ${L1(c,op,w)} d="M-60 ${fx(y)}H260"/>`;
const ixy=(P,y)=>{if(y<=P[0][1])return P[0][0];for(let k=1;k<P.length;k++)if(y<=P[k][1]){const a=P[k-1],b=P[k];return lerp(a[0],b[0],(y-a[1])/((b[1]-a[1])||1))}return P[P.length-1][0]};
const shd=(c,k)=>/^#[0-9a-f]{6}$/i.test(c||'')?K.shade(c,k):c;
function stroj(m,eq){
 const a=eq.armor, col=eq.col||K.SLEEVE[a]||'#8a6a42', skirt=SKIRTS.includes(a)&&(m.V2||a==='robe'||a==='cassock');
 const hem=skirt?{dress:ANK-3,shift:ANK-4,robe:ANK-1.5,cassock:ANK-1}[a]:lerp(m.yC,m.yK,{shirt:.14,farmer:.14,tunic:.42,gambeson:.5,leather:.32,mail:.55,plate:.36}[a]??.3);
 const fl=skirt?{dress:9,shift:7,robe:6,cassock:4}[a]:{shirt:.5,farmer:.5,tunic:2,gambeson:2.6,leather:1.2,mail:2,plate:1.6}[a]??1;
 const bk=eq.boots||'shoes', BT=K.BOOT[bk]||K.BOOT.shoes;
 // wysokość cholewy: ta sama część goleni (uda) co w starym rysunku, liczona od kolana tej postaci
 const Ko=m.yC+(ANK-m.yC)*.6, map=t=>t>=Ko?ANK-(ANK-t)/(ANK-Ko)*(ANK-m.yK):m.yK-(Ko-t)/(Ko-m.yC)*(m.yK-m.yC);
 const top=BT.top?(BT.top>=ANK?BT.top:Math.max(m.yC+5,map(BT.top))):null;
 const pc=skirt?null:(K.PANTS[eq.pants]||K.PANTS.worn), onu=BT.onuce?Math.max(m.yK+2,map(230)):null;
 return {a,eq,col,skirt,hem,fl,y0:skirt?m.yW:m.yH-6,mg:skirt?1.8:.8,pc,bk,BT,top,onu,
  legEnd:BT.bare||BT.open?ANK-1:onu?onu+1:top+2,
  neck:{dress:5,shift:5,shirt:4,farmer:4,tunic:3,robe:5,cassock:1.2,gambeson:2,leather:2,mail:2,plate:2}[a]??3,
  belt:!['shirt','farmer','cassock','dress','shift','kukla'].includes(a), beltY:lerp(m.yW,m.yH,.45),
  sash:(a==='dress'||a==='shift')&&skirt, apron:!!eq.apron||a==='farmer', skCol:eq.skirt||col};
}
// buty: c = pasy przycięte do nogi (cholewa, podeszwa, mankiet), t = na wierzchu (futro, ostroga)
// P.cen(y): środki nóg (sznurowanie), P.sp(y): zakresy nóg [x0,x1], P.heel: pięta (profil)
function buty(S,P){
 const B=S.BT, k=S.bk; let c='', t='';
 if(B.bare) return {c,t};
 if(B.sandal){c+=band(GRD-1.4,GRD+6,shd(B.c,.72))+band(ANK+.6,ANK+2.6,B.c)+hline(ANK+.6,INK,.6,1)+hline(ANK+2.6,INK,.6,1)+band(ANK+9,ANK+11,B.c)+hline(ANK+9,INK,.6,1)+hline(ANK+11,INK,.6,1);return {c,t};}
 const top=S.top, sole=B.sole||shd(B.c,.6);
 if(B.onuce){c+=band(S.onu,ANK+1,B.onuce)+[0,1,2].map(i=>hline(lerp(S.onu,ANK,(i+.6)/3.4),'#000',.18,1)).join('');
  let d='';for(const [x0,x1] of P.sp(lerp(S.onu,ANK,.5))){const n=3;for(let i=0;i<n;i++){const ya=lerp(S.onu,ANK,i/n),yb=lerp(S.onu,ANK,(i+1)/n);d+=`M${fx(x0-1)} ${fx(ya)}L${fx(x1+1)} ${fx(yb)}M${fx(x1+1)} ${fx(ya)}L${fx(x0-1)} ${fx(yb)}`;}}
  c+=`<path ${L1(B.str,.95,1.3)} d="${d}"/>`;}
 c+=band(top,GRD+6,B.c)+band(GRD-1.6,GRD+6,sole)+hline(GRD-1.6,'#000',.35,1);
 c+=hline(top,INK,.95,1.5);  // brzeg cholewy
 if(B.fold) c+=band(top,top+5,B.fold)+hline(top+5,'#000',.3,1);
 if(B.cuff){const h=k==='riding'?7:5; c+=band(top,top+h,B.cuff)+hline(top+h,'#000',.35,1.1);}
 if(B.wood) c+=hline(ANK+9,'#5a3d1e',.45,1)+hline(ANK+13,'#5a3d1e',.45,1)+hline(top+1.2,'#fff',.25,1.3);
 if(k==='lapcie'){let w='';for(let x=-20;x<230;x+=4)w+=`M${x} ${fx(top)}l9 ${fx(GRD-top)}M${x+9} ${fx(top)}l-9 ${fx(GRD-top)}`;c+=`<path ${L1('#5d4a1f',.45,1)} d="${w}"/>`+hline(top+1.5,B.str,.9,1.4);}
 if(k==='shoes'){c+=band(ANK+2.4,ANK+4.6,shd(B.c,.78))+hline(ANK+2.4,INK,.5,1);for(const x of P.cen(ANK+3))c+=`<path fill="none" stroke="${K.GOLD}" stroke-width="1.1" ${NS} d="M${fx(x-1)} ${fx(ANK+2.4)}h2.2v2.4h-2.2z"/>`;}
 if(B.lace){const y0=B.cuff?top+6:top+1.8, y1=ANK+3, n=Math.max(3,Math.round((y1-y0)/3.4)), w2=1.6;let d='';
  for(let i=0;i<n;i++){const ya=y0+(y1-y0)*i/n, yb=y0+(y1-y0)*(i+1)/n;for(const x of P.cen((ya+yb)/2))d+=`M${fx(x-w2)} ${fx(ya)}L${fx(x+w2)} ${fx(yb)}M${fx(x+w2)} ${fx(ya)}L${fx(x-w2)} ${fx(yb)}`;}
  c+=`<path ${L1(INK,.9,2.3)} d="${d}"/><path ${L1(B.lace,1,1.1)} d="${d}"/>`;}
 if(k==='steel'){let d='';for(const x of P.cen(lerp(top,ANK,.5)))d+=`M${fx(x)} ${fx(top+2)}V${fx(ANK-3)}`;c+=`<path ${L1('#fff',.6,1.5)} d="${d}"/>`+band(ANK-3,ANK+1.5,K.STEEL_D)+[ANK+5,ANK+9,ANK+13].map(y=>hline(y,INK,.7,1.1)+hline(y+1.1,'#fff',.45,.9)).join('');}
 if(B.spur&&!P.heel) c+=band(ANK+1.4,ANK+3.2,K.STEEL_D)+hline(ANK+1.4,INK,.5,1);
 if(k==='cizmy') c+=band(ANK,ANK+2.2,B.strap)+hline(ANK,INK,.5,1)+hline(ANK+2.2,INK,.5,1);
 if(B.fur){for(const [x0,x1] of P.sp(top)){const a=x0-2.2,b=x1+2.2,y=top+1,N=7;let d=`M${fx(a)} ${fx(y+4)}`;
   for(let i=0;i<=N;i++){const u=lerp(a,b,i/N);d+=`Q${fx(u-(b-a)/N/2)} ${fx(y-3.4+(i%2)*1.2)} ${fx(u)} ${fx(y-1.2+(i%3)*.5)}`;}
   d+=`L${fx(b)} ${fx(y+4)}`;for(let i=N;i>=0;i--){const u=lerp(a,b,i/N);d+=`Q${fx(u+(b-a)/N/2)} ${fx(y+7.2-(i%2)*1.3)} ${fx(u)} ${fx(y+5.2+(i%3)*.5)}`;}
   t+=`<path fill="${B.fur}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" ${NS} d="${d}Z"/>`;}}
 if(B.spur&&P.heel){const [x,y]=P.heel;t+=`<path ${L1(INK,1,3)} d="M${fx(x+1)} ${fx(y)}h-3.4"/><path ${L1(K.STEEL,1,1.4)} d="M${fx(x+1)} ${fx(y)}h-3.4"/><circle fill="${K.STEEL}" stroke="${INK}" stroke-width="1.1" ${NS} cx="${fx(x-3.6)}" cy="${fx(y)}" r="1.7"/>`;}
 return {c,t};
}
// nakolanniki i łaty na spodniach (knees: [x,y,szerokość])
function kolana(S,knees){
 const p=S.eq.pants; let c='', t='';
 if(!S.pc) return {c,t};
 knees.forEach(([x,y,w],i)=>{
  if(p==='worn'&&i===0) c+=`<path fill="#8a7658" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round" ${NS} d="M${fx(x-w*.55)} ${fx(y-4)}l${fx(w*1.1)} -.6l.4 8l${fx(-w*1.1)} .6z"/>`;
  if(p==='leather') c+=`<ellipse fill="#5e4b37" stroke="${INK}" stroke-opacity=".7" stroke-width="1.1" ${NS} cx="${fx(x)}" cy="${fx(y)}" rx="${fx(w*.8)}" ry="${fx(w*.64)}"/>`;
  if(p==='chausses'||p==='plate') t+=`<ellipse ${o(K.STEEL)} cx="${fx(x)}" cy="${fx(y)}" rx="${fx(w*.92)}" ry="${fx(w*.74)}"/><path ${ln('#fff',.5,1.1)} d="M${fx(x-w*.4)} ${fx(y-1.5)}q${fx(w*.4)} -2.2 ${fx(w*.8)} 0"/>`;});
 return {c,t};
}
// rękaw podwinięty: od łokcia w dół skóra, mankiet
function rekaw(S,armD,Sh,Hh,arm,skin,id){
 if(!S.eq.rolled) return `<path fill="${S.col}" d="${armD}"/>`;
 const dx=Hh[0]-Sh[0],dy=Hh[1]-Sh[1],L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,nx=-uy,ny=ux,Mx=Sh[0]+dx*.5,My=Sh[1]+dy*.5,big=80,hw=arm*.5+1.4;
 const cl=`<clipPath id="${id}"><path d="M${fx(Sh[0]-ux*big+nx*big)} ${fx(Sh[1]-uy*big+ny*big)}L${fx(Mx+nx*big)} ${fx(My+ny*big)}L${fx(Mx-nx*big)} ${fx(My-ny*big)}L${fx(Sh[0]-ux*big-nx*big)} ${fx(Sh[1]-uy*big-ny*big)}Z"/></clipPath>`;
 const a=[Mx-ux*2.4,My-uy*2.4], b=[Mx+ux*.6,My+uy*.6];
 return `<defs>${cl}</defs><path fill="${skin}" d="${armD}"/><path fill="${S.col}" clip-path="url(#${id})" d="${armD}"/><path fill="${shd(S.col,.9)}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round" ${NS} d="M${fx(a[0]+nx*hw)} ${fx(a[1]+ny*hw)}L${fx(b[0]+nx*hw)} ${fx(b[1]+ny*hw)}L${fx(b[0]-nx*hw)} ${fx(b[1]-ny*hw)}L${fx(a[0]-nx*hw)} ${fx(a[1]-ny*hw)}Z"/>`;
}
// fartuch: kształt od pasa w dół (xs(y): połowa szerokości), z własnym obrysem
const fartuch=(S,pts)=>`<path ${o(S.eq.apronCol||(S.a==='farmer'?'#b9ab84':'#efe7d2'))} d="${M(pts[0])}${run(pts,[0,1],[0,-1])}Z"/>`;
function klucze(K2,kx,ky){let s=`<circle fill="none" stroke="${INK}" stroke-width="3.4" ${NS} cx="${fx(kx)}" cy="${fx(ky)}" r="3.2"/><circle fill="none" stroke="${K2}" stroke-width="1.7" ${NS} cx="${fx(kx)}" cy="${fx(ky)}" r="3.2"/>`;
 for(const [dx,len,r] of [[-2.2,12,14],[0,15,0],[2.4,10,-16]]) s+=`<g transform="rotate(${r} ${fx(kx)} ${fx(ky+3)})"><path ${o(K2)} d="M${fx(kx+dx-1.1)} ${fx(ky+2.5)}h2.2v${len}h-2.2z"/><path ${o(K2)} d="M${fx(kx+dx+1.1)} ${fx(ky+len-2)}h2.6v2.2h-2.6zM${fx(kx+dx+1.1)} ${fx(ky+len-6)}h1.8v2h-1.8z"/></g>`;
 return s;}

// ubranie z przodu. X: outer/inn (bok ciała i środek nóg), body, arm, A (ręce), skin
function ubiorF(m,eq,X){
 const S=stroj(m,eq), id=nid(), {ct,yW,yH,yC,yK,bh,NW,sh,wa,G}=m, a=S.a;
 const oX=y=>ixy(X.outer,y), iX=y=>y<X.inn[0][1]?0:Math.max(0,ixy(X.inn,y));
 // dół: spódnica albo poła kaftana
 const N=18; let w=0; const Ls=[];
 for(let i=0;i<=N;i++){const t=i/N,y=lerp(S.y0,S.hem,t);w=Math.max(w,oX(y)+S.mg);Ls.push([w+S.fl*t**1.5,y]);}
 const sL=Ls.map(p=>[CX-p[0],p[1]]), sR=Ls.slice().reverse().map(p=>[CX+p[0],p[1]]), cv=S.skirt?2.4:1.4;
 const skD=M(sL[0])+run(sL,[0,1],[.2,1])+`Q${CX} ${fx(S.hem+cv*2)} ${fx(sR[0][0])} ${fx(sR[0][1])}`+run(sR,[.2,-1],[0,-1])+'Z';
 const hemD=`M${fx(sL[N][0])} ${fx(S.hem)}Q${CX} ${fx(S.hem+cv*2)} ${fx(sR[0][0])} ${fx(S.hem)}`;
 const clipB=`<clipPath id="${id}b"><path d="${X.body}"/></clipPath>`, clipBS=`<clipPath id="${id}s"><path d="${X.body}"/><path d="${skD}"/></clipPath>`;
 let L='';  // w obrysie ciała
 if(S.pc) L+=band(yW,S.legEnd,S.pc)+hline(S.legEnd,'#000',.3,1.1);
 const lx=m.legX||0, knees=[[CX-m.xK-lx,yK,m.kn],[CX+m.xK+lx,yK,m.kn]], KN=kolana(S,knees); L+=KN.c;
 const BT=buty(S,{cen:y=>[CX-(oX(y)+iX(y))/2,CX+(oX(y)+iX(y))/2],sp:y=>[[CX-oX(y),CX-iX(y)],[CX+iX(y),CX+oX(y)]]}); L+=BT.c;
 const nd=S.neck, nT=ct-3, nC=nT+nd*2;
 L+=`<path fill="${S.col}" d="M-60 ${fx(nT)}H${fx(CX-NW-.6)}Q${CX} ${fx(nC)} ${fx(CX+NW+.6)} ${fx(nT)}H260V${fx(S.skirt?yH:S.hem)}H-60Z"/>`;
 // szczegóły stroju na tułowiu
 const bb=G?G.y0+G.sides[1].rr*.8:ct+bh*.3;  // dół biustu
 if(a==='dress'){L+=`<path fill="#f2ead6" d="M-60 ${fx(nT)}H${fx(CX-NW-.6)}Q${CX} ${fx(nC)} ${fx(CX+NW+.6)} ${fx(nT)}H260V${fx(ct+3)}H${fx(CX+sh*.95)}Q${CX} ${fx(ct+15)} ${fx(CX-sh*.95)} ${fx(ct+3)}H-60Z"/><path ${L1(INK,.45,1.1)} d="M${fx(CX-sh*.95)} ${fx(ct+3)}Q${CX} ${fx(ct+15)} ${fx(CX+sh*.95)} ${fx(ct+3)}"/>`;
  const pw=wa*.82, yT=Math.min(bb,yW-8);
  L+=`<path fill="${eq.bodice||'#2e3b52'}" stroke="${INK}" stroke-opacity=".5" stroke-width="1" ${NS} d="M${fx(CX-pw*1.08)} ${fx(yT)}L${fx(CX-pw*.86)} ${fx(yW+2)}H${fx(CX+pw*.86)}L${fx(CX+pw*1.08)} ${fx(yT)}Z"/>`;
  const n=Math.max(2,Math.round((yW+1-yT)/4.5));let z='';for(let i=0;i<n;i++){const ya=lerp(yT+1,yW+1,i/n),yb=lerp(yT+1,yW+1,(i+1)/n);z+=`M${fx(CX-2.6)} ${fx(ya)}L${fx(CX+2.6)} ${fx(yb)}M${fx(CX+2.6)} ${fx(ya)}L${fx(CX-2.6)} ${fx(yb)}`;}
  L+=`<path ${L1('#f2ead6',.9,1)} d="${z}"/>`;}
 if(a==='shift') L+=`<path ${L1(INK,.35,1.1)} d="M${fx(CX-4)} ${fx(nC-1)}q4 3 8 0M${CX} ${fx(nC+1)}v5"/>`;
 if(a==='shirt'||a==='farmer') L+=`<path ${ln(INK,.5,1.2)} d="M${CX} ${fx(nC-nd)}V${fx(ct+bh*.3)}"/>`;
 if(a==='tunic') L+=`<rect fill="#9c7c50" stroke="${INK}" stroke-width="1.1" ${NS} x="${fx(CX-wa*.85)}" y="${fx(lerp(yW,yH,.2))}" width="${fx(wa*.42)}" height="${fx(wa*.42)}" transform="rotate(8 ${fx(CX-wa*.64)} ${fx(lerp(yW,yH,.4))})"/>`;
 if(a==='gambeson') L+=[.3,.52,.74].map(k=>hline(ct+bh*k,'#000',.22,1.1)).join('');
 if(a==='leather'){const P2='#9a7346',ST=`stroke="${INK}" stroke-width="1.2" stroke-linejoin="round" ${NS}`, y1=ct+bh*.6;
  L+=[-1,1].map(k=>`<path fill="${P2}" ${ST} d="M${fx(CX+k*sh*.82)} ${fx(ct+1)}L${fx(CX+k*sh*.34)} ${fx(ct+1)}L${fx(CX+k*sh*.12)} ${fx(y1)}L${fx(CX+k*sh*.5)} ${fx(y1)}Z"/>`).join('')+`<path ${ln('#2a1a0c',.5,1.3)} d="M${CX} ${fx(nC)}V${fx(yH)}"/>`+[0,1,2,3,4].map(i=>`<path ${ln('#2a1a0c',.5,1.1)} d="M${CX-3.5} ${fx(ct+9+i*bh*.1)}l7 2.6"/>`).join('');}
 if(a==='robe') L+=`<path ${ln('#000',.25,1.2)} d="M${CX} ${fx(ct+6)}V${fx(yH)}"/><path ${o('#d8c49a')} d="M${fx(CX-sh*.92)} ${fx(ct-1)}Q${CX} ${fx(ct+16)} ${fx(CX+sh*.92)} ${fx(ct-1)}Q${CX} ${fx(ct+7)} ${fx(CX-sh*.92)} ${fx(ct-1)}Z"/>`;
 if(a==='plate'){const pl=`M${fx(CX-sh*.78)} ${fx(ct+3)}Q${CX} ${fx(ct-3)} ${fx(CX+sh*.78)} ${fx(ct+3)}L${fx(CX+Math.max(wa,m.ch*.8)*1.02)} ${fx(yH-3)}Q${CX} ${fx(yH+3)} ${fx(CX-Math.max(wa,m.ch*.8)*1.02)} ${fx(yH-3)}Z`;
  L+=`<path fill="${K.STEEL}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" ${NS} d="${pl}"/><path ${ln('#fff',.5,1.6)} d="M${CX} ${fx(ct+1)}V${fx(lerp(ct,yH,.6))}"/>`;}
 L+=`<path ${L1(INK,.85,1.3)} d="M${fx(CX-NW-.6)} ${fx(nT)}Q${CX} ${fx(nC)} ${fx(CX+NW+.6)} ${fx(nT)}"/>`;  // dekolt
 let s=`<defs>${clipB}${clipBS}</defs><g clip-path="url(#${id}b)">${L}</g>`+BT.t+KN.t;
 // spódnica / poła
 const skC=S.skirt?S.skCol:S.col;
 s+=`<path fill="${skC}" d="${skD}"/>`;
 let F='';
 if(S.skirt){const hp=Ls[N][0];F+=`<path ${ln('#000',.16,1.3)} d="M${fx(CX-hp*.45)} ${fx(yC+4)}L${fx(CX-hp*.62)} ${fx(S.hem-1)}M${CX} ${fx(yC+6)}V${fx(S.hem+1)}M${fx(CX+hp*.45)} ${fx(yC+4)}L${fx(CX+hp*.62)} ${fx(S.hem-1)}"/>`;
  if(a==='robe') F+=band(S.hem-6,S.hem+6,'#d8c49a')+hline(S.hem-6,INK,.6,1.1);
  if(a==='cassock') F+=`<path ${ln('#000',.35,1.2)} d="M${CX} ${fx(yW)}V${fx(S.hem+2)}"/>`;}
 else if(a==='gambeson') F+=hline(lerp(yC,S.hem,.45),'#000',.22,1.1);
 if(F) s+=`<defs><clipPath id="${id}k"><path d="${skD}"/></clipPath></defs><g clip-path="url(#${id}k)">${F}</g>`;
 s+=`<path fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" ${NS} d="${hemD}"/>`;  // brzeg poły (na nogach)
 // pas, szarfa
 let P='';
 if(S.belt) P+=band(S.beltY-2.6,S.beltY+3.4,a==='mail'?'#4a3626':K.LEATHER)+hline(S.beltY-2.6,INK,.8,1.2)+hline(S.beltY+3.4,INK,.8,1.2);
 if(S.sash) P+=band(yW-2.2,yW+2.6,eq.sash||'#b8433a')+hline(yW-2.2,INK,.8,1.2)+hline(yW+2.6,INK,.8,1.2);
 if(a==='cassock') P+=[-1,1].map(k=>`<path fill="#5f7a3c" stroke="${INK}" stroke-width="1.2" ${NS} d="M${fx(CX+k*(NW+1))} ${fx(ct-3)}L${fx(CX+k*(NW+3))} ${fx(yH+14)}h${fx(k*5)}L${fx(CX+k*(NW+5.5))} ${fx(ct-2)}Z"/>`).join('');
 if(P) s+=`<g clip-path="url(#${id}s)">${P}</g>`;
 if(S.belt) s+=`<rect fill="${K.GOLD}" stroke="${INK}" stroke-width="1.4" ${NS} x="${CX-4}" y="${fx(S.beltY-3.4)}" width="8" height="7.6" rx="1.4"/>`;
 if(S.apron){const yA=(S.sash?yW+2.6:S.belt?S.beltY+3:yW)-.5, yB=S.skirt?S.hem-9:lerp(yC,yK,.55), w0=wa*.92, w1=S.skirt?wa*1.25:wa*1.05;
  s+=fartuch(S,[[CX-w0,yA],[CX-lerp(w0,w1,.5)-.6,lerp(yA,yB,.5)],[CX-w1,yB],[CX,yB+1.6],[CX+w1,yB],[CX+lerp(w0,w1,.5)+.6,lerp(yA,yB,.5)],[CX+w0,yA]]);}
 if(eq.keys) s+=klucze(eq.keys,CX+wa*.78,(S.sash?yW:S.belt?S.beltY:yW)+3.5);
 // linia ręki na ubraniu (rękaw w tym samym kolorze co tułów)
 s+=`<g clip-path="url(#${id}s)">${X.arm.map(d=>`<path fill="none" stroke="${INK}" stroke-opacity=".7" stroke-width="2.4" ${NS} d="${d}"/>`).join('')}</g>`;
 const arms=X.arm.map((d,i)=>rekaw(S,d,i?X.A.SL:X.A.SR,i?X.A.lH:X.A.rH,m.arm,X.skin,id+'r'+i)).join('');
 let over='';
 if(a==='plate') over+=[X.A.SR,X.A.SL].map(([px,py])=>`<ellipse ${o(K.STEEL)} cx="${fx(px+(px<CX?-3:3))}" cy="${fx(py-3)}" rx="${fx(sh*.36)}" ry="${fx(sh*.27)}"/>`).join('');
 return {S,ink:[skD],under:s,arms,bustCol:a==='plate'?K.STEEL:S.col,over};
}

// ubranie z profilu. X: body, bustD, armD, SH, Hn, aT, fA/bA (przód i tył ciała na wysokości y, bez obrotu nogi), near (obrót bliższej nogi), far: {d, T1, T2}
function ubiorS(m,eq,X){
 const S=stroj(m,eq), id=nid(), {ct,yW,yH,yC,yK,bh,NW,D}=m, a=S.a, kr=m.Pf.krok;
 const N=18; let bk=0, fr=0; const Bs=[], Fs=[];
 for(let i=0;i<=N;i++){const t=i/N,y=lerp(S.y0,S.hem,t);bk=Math.max(bk,X.bA(y)+S.mg);fr=Math.max(fr,X.fA(y)+S.mg);
  Bs.push([CX-bk-S.fl*.8*t**1.5,y]);Fs.push([CX+fr+(S.fl*1.1+kr*(S.skirt?.45:.3))*t**1.5,y]);}
 const cv=S.skirt?1.6:1, Fr=Fs.slice().reverse();
 const skD=M(Bs[0])+run(Bs,[0,1],[0,1])+`Q${CX} ${fx(S.hem+cv*2)} ${fx(Fr[0][0])} ${fx(Fr[0][1])}`+run(Fr,[0,-1],[0,-1])+'Z';
 const hemD=`M${fx(Bs[N][0])} ${fx(S.hem)}Q${CX} ${fx(S.hem+cv*2)} ${fx(Fr[0][0])} ${fx(S.hem)}`;
 const clipB=`<clipPath id="${id}b"><path d="${X.body}"/></clipPath>`, clipBS=`<clipPath id="${id}s"><path d="${X.body}"/><path d="${skD}"/>${X.bustD?`<path d="${X.bustD}"/>`:''}</clipPath>`;
 const sp=y=>[[CX-X.bA(y),CX+X.fA(y)]], P0={cen:y=>[CX+X.fA(y)-1.8],sp,heel:[CX-D.aw*1.15,ANK+5]};
 // nogi: spodnie i buty w układzie bliższej nogi (krok)
 let Lg='';
 if(S.pc) Lg+=band(yW,S.legEnd,S.pc)+hline(S.legEnd,'#000',.3,1.1);
 const KN=kolana(S,[[CX+D.KF*.45,yK,m.kn*.9]]), BT=buty(S,P0); Lg+=KN.c+BT.c;
 const nd=S.neck, nB=ct+.5, nF=ct+nd*1.3;
 let L=`<g transform="${X.near}">${Lg}</g>`;
 L+=`<path fill="${S.col}" d="M-60 ${fx(nB)}H${fx(CX-NW*.4)}Q${fx(CX+NW*.6)} ${fx(nB)} ${fx(CX+NW*1.3)} ${fx(nF)}H260V${fx(S.skirt?yH:S.hem)}H-60Z"/>`;
 let B2='';
 if(a==='dress'){B2+=`<path fill="#f2ead6" d="M-60 ${fx(nB)}H${fx(CX-NW*.4)}Q${fx(CX+NW*.6)} ${fx(nB)} ${fx(CX+NW*1.3)} ${fx(nF)}H260V${fx(ct+8)}H-60Z"/>`+hline(ct+8,INK,.45,1.1);
  const yT=Math.min(X.bBot-2,yW-8);B2+=band(yT,yW+2,eq.bodice||'#2e3b52')+hline(yT,INK,.5,1);}  // gorset wokół tułowia (nad biustem)
 if(a==='gambeson') B2+=[.3,.52,.74].map(k=>hline(ct+bh*k,'#000',.22,1.1)).join('');
 if(a==='leather') B2+=hline(ct+bh*.35,'#000',.25,1.2)+hline(ct+bh*.62,'#000',.25,1.2);
 if(a==='plate') B2+=band(ct+3,yH-3,K.STEEL)+hline(ct+3,INK,.8,1.4)+hline(yH-3,INK,.8,1.4)+`<path ${ln('#fff',.5,1.6)} d="M${fx(CX+D.Fc*.55)} ${fx(ct+8)}Q${fx(CX+D.Fc*.85)} ${fx(ct+bh*.3)} ${fx(CX+D.Fc*.55)} ${fx(ct+bh*.55)}"/>`;
 if(a==='robe') B2+=`<path ${o('#d8c49a')} d="M${fx(CX-NW*1.4)} ${fx(nB-1)}Q${fx(CX+NW*.4)} ${fx(nB+5)} ${fx(CX+NW*1.4)} ${fx(nF+1)}L${fx(CX+NW*1.6)} ${fx(nF+5)}Q${fx(CX)} ${fx(nB+9)} ${fx(CX-NW*1.5)} ${fx(nB+4)}Z"/>`;
 B2+=`<path ${L1(INK,.85,1.3)} d="M${fx(CX-NW*.4)} ${fx(nB)}Q${fx(CX+NW*.6)} ${fx(nB)} ${fx(CX+NW*1.3)} ${fx(nF)}"/>`;
 let s=`<defs>${clipB}${clipBS}</defs><g clip-path="url(#${id}b)">${L}</g><g transform="${X.near}">${BT.t+KN.t}</g>`;
 s+=`<path fill="${S.skirt?S.skCol:S.col}" d="${skD}"/>`;
 let F='';
 if(S.skirt){F+=`<path ${ln('#000',.16,1.3)} d="M${fx(CX-bk*.4)} ${fx(yC+4)}L${fx(CX-bk*.55)} ${fx(S.hem-1)}M${fx(CX+fr*.45)} ${fx(yC+6)}L${fx(CX+fr*.7)} ${fx(S.hem-1)}"/>`;
  if(a==='robe') F+=band(S.hem-6,S.hem+6,'#d8c49a')+hline(S.hem-6,INK,.6,1.1);}
 else if(a==='gambeson') F+=hline(lerp(yC,S.hem,.45),'#000',.22,1.1);
 if(F) s+=`<defs><clipPath id="${id}k"><path d="${skD}"/></clipPath></defs><g clip-path="url(#${id}k)">${F}</g>`;
 s+=`<path fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" ${NS} d="${hemD}"/>`;
 let P='', overBust=`<g clip-path="url(#${id}s)">${B2}</g>`;
 if(S.belt) P+=band(S.beltY-2.6,S.beltY+3.4,a==='mail'?'#4a3626':K.LEATHER)+hline(S.beltY-2.6,INK,.8,1.2)+hline(S.beltY+3.4,INK,.8,1.2);
 if(S.sash) P+=band(yW-2.2,yW+2.6,eq.sash||'#b8433a')+hline(yW-2.2,INK,.8,1.2)+hline(yW+2.6,INK,.8,1.2);
 if(a==='cassock') P+=`<path fill="#5f7a3c" stroke="${INK}" stroke-width="1.2" ${NS} d="M${fx(CX+NW*1.1)} ${fx(ct)}L${fx(CX+X.fA(yW)*.75+2)} ${fx(yH+14)}h4L${fx(CX+NW*1.1+4)} ${fx(ct)}Z"/>`;
 if(P) overBust+=`<g clip-path="url(#${id}s)">${P}</g>`;
 if(S.belt) overBust+=`<rect fill="${K.GOLD}" stroke="${INK}" stroke-width="1.4" ${NS} x="${fx(CX+X.fA(S.beltY)-4)}" y="${fx(S.beltY-3.4)}" width="5" height="7.6" rx="1.2"/>`;
 if(S.apron){const yA=(S.sash?yW+2.6:S.belt?S.beltY+3:yW)-.5, yB=S.skirt?S.hem-9:lerp(yC,yK,.55), fx0=X.fA(yA), fM=S.skirt?Math.max(...Fs.filter(p=>p[1]<=yB).map(p=>p[0]-CX)):fr;
  overBust+=fartuch(S,[[CX+fx0-3,yA],[CX+fx0+1.4,yA],[CX+lerp(fx0,fM,.6)+2.2,lerp(yA,yB,.4)],[CX+fM+3.4,yB],[CX+fM-1.4,yB+.4],[CX+lerp(fx0,fM,.6)-1.6,lerp(yA,yB,.45)]]);}
 if(eq.keys) overBust+=klucze(eq.keys,CX+D.Fc*.3,(S.sash?yW:S.belt?S.beltY:yW)+3.5);
 const bustCol=a==='plate'?K.STEEL:S.col;
 const arm=rekaw(S,X.armD,X.SH,X.Hn,X.aT,X.skin,id+'r');
 let over='';
 if(a==='plate') over+=`<ellipse ${o(K.STEEL)} cx="${fx(X.SH[0])}" cy="${fx(X.SH[1]-2)}" rx="${fx(X.aT*.85)}" ry="${fx(X.aT*.68)}"/>`;
 // dalsza noga: spodnie i buty w jej układzie (podział na udo i goleń przy zgięciu kolana), przyciemnione
 let far='';
 if(X.far){const f=X.far, b2=buty(S,{...P0,heel:null});
  let q='';
  if(f.un>.01){const cu=`<clipPath id="${id}fu"><rect x="-80" y="-40" width="360" height="${fx(f.yK+44)}"/></clipPath>`, cl=`<clipPath id="${id}fl"><rect x="-80" y="${fx(f.yK-4)}" width="360" height="360"/></clipPath>`;
   q=`<defs>${cu}${cl}</defs>`+(S.pc?`<g clip-path="url(#${id}fu)" transform="${f.T1}">${band(yW,S.legEnd,S.pc)}</g>`:'')+`<g clip-path="url(#${id}fl)" transform="${f.T2}">${(S.pc?band(yW,S.legEnd,S.pc):'')+b2.c}</g>`;}
  else{if(S.pc) q+=`<g transform="${f.T1}">${band(yW,S.legEnd,S.pc)}</g>`;q+=`<g transform="${f.T2}">${b2.c}</g>`;}
  far=`<defs><clipPath id="${id}f"><path d="${f.d}"/></clipPath></defs><g clip-path="url(#${id}f)">${q}<path fill="#000" opacity=".16" d="${f.d}"/></g><path fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" ${NS} d="${f.d}"/>`;}
 return {S,ink:[skD],under:s,overBust,arm,bustCol,over,far};
}

// ---------- przód ----------
function front(C,eq={}){
 C=prepC(C); const m=model(C), skin=C.look.skin, A=arms(m,C), {NW,ct,hs,headCY,sh,ch,wa,hp,tum,g,tW,xL,kn,cf,an,xK,xA,legX}=m;
 // bok ciała (x od środka), od szyi do kostki
 const lY=m.B.lydY??.3, yCv=m.yCf, cX=lerp(xK,xA,lY), cW=Math.max(cf*.95,kn*1.04*(m.B.lyd??1));  // łydka: najszersza 30% pod kolanem
 const SD=(sh-NW)*.36+2;  // spadek barków: jeden łagodny łuk od szyi do ramienia
 const tO=g+2*tW, HX=Math.max(hp,tO-1);  // biodro i udo jednym łukiem do kolana, łydka bez fali
 const Lr=fland(m), Rr=refF(), YM=[[130,ct],[208,m.yW],[290,m.yC],[322,m.yK],[334,yCv],[356,ANK]], ym=yr=>tab(YM,yr);
 const r=(k)=>Rr[k]>.05?Lr[k]/Rr[k]:1, FO=[[156,r('A')],[208,r('W')],[236,r('B')],[262,r('H')],[296,r('T')],[322,r('K')],[334,r('C')],[356,r('N')]], FI=[[292,1],[322,r('iK')],[334,r('iC')],[356,r('iN')]];
 const outer=FRO.map(([y,v])=>[v*SW*tab(FO,y)+(y>=262?legX:0),ym(y)]), inn=FRI.map(([y,v])=>[Math.max(.3,v*SW*tab(FI,y)+(y<300?Lr.iT-Rr.iT:0)+(y>=292?legX:0)),ym(y)]);
 outer[outer.length-1]=[xA+an+legX,ANK]; inn[inn.length-1]=[xA-an+legX,ANK];
 const ySh=Math.min(m.yA-3.5,ct-3+SD*1.55);  // bark zawsze wyraźnie nad pachą, bez ostrego załamania
 const side=[[NW*.98,headCY+12*hs],[NW,ct-3],[lerp(NW,sh,.5),ct-3+SD*.5],[lerp(NW,sh,.88),ct-3+SD],[sh,ySh],[ch,m.yA],...outer.filter(p=>p[1]>m.yA+4)];
 const inner=inn.slice().reverse();
 const L=p=>[CX-p[0],p[1]], R=p=>[CX+p[0],p[1]];
 const sL=side.map(L), iL=inner.map(L), iR=inner.slice().reverse().map(R), sR=side.slice().reverse().map(R);
 const body=M(sL[0])+run(sL,[0,1],[0,1])+nudeFoot(CX,-1,xA+an+legX,xA-an+legX,false)+run(iL,[0,-1],[.2,-1])+`Q${CX} ${fx(m.yC-1.5)} ${fx(iR[0][0])} ${fx(iR[0][1])}`+run(iR,[.2,1],[0,1])+nudeFoot(CX,1,xA+an+legX,xA-an+legX,true)+run(sR,[0,-1],[0,-1])+'Z';
 const arm=[limb(A.SR,[A.rH[0],A.rH[1]-m.fr*.5],m.arm,m.V2?5:10,1),limb(A.SL,[A.lH[0],A.lH[1]-m.fr*.5],m.arm,m.V2?5:10,-1)];
 const bust=m.V2&&m.B.bsz>.02, pId=nid();
 const H=head(m,C,eq,false);
 const U=ubrany(eq)?ubiorF(m,eq,{outer,inn,body,arm,A,skin}):null;  // ubranie: na ciele kukły, ta sama sylwetka
 let s=(U?`<defs>${pats(pId)}</defs>`:'')+`<ellipse fill="#000" opacity=".25" cx="100" cy="272" rx="${fx(Math.max(36,xA+an+legX+12))}" ry="7"/>`+H.back;
 s+=`<g fill="${INK}" stroke="${INK}" stroke-width="${OW(m)}" stroke-linejoin="round" ${NS}><path d="${body}"/>${arm.map(d=>`<path d="${d}"/>`).join('')}${U?U.ink.map(d=>`<path d="${d}"/>`).join(''):''}</g>`+(bust?bust2(m.B,CX,ct,m.bh,skin,'outline').replace(/stroke-width="4"/g,`stroke-width="${OW(m)}"`):'');
 s+=`<path fill="${skin}" d="${body}"/>`+(U?U.under+U.arms:arm.map(d=>`<path fill="${skin}" d="${d}"/>`).join(''));
 // delikatne linie ciała
 const sl=(op,w=1.2)=>`fill="none" stroke="${INK}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round" ${NS}`;
 const nY=lerp(m.yW,m.yH,.36);
 let d=`<path ${sl(.45)} d="M${CX-1} ${fx(nY)}q1 1.4 2 0"/>`;
 d+=`<path ${sl(.22)} d="M${fx(CX-NW*1.3)} ${fx(ct+3)}Q${fx(CX-sh*.4)} ${fx(ct+1.5)} ${fx(CX-sh*.62)} ${fx(ct+3.5)}M${fx(CX+NW*1.3)} ${fx(ct+3)}Q${fx(CX+sh*.4)} ${fx(ct+1.5)} ${fx(CX+sh*.62)} ${fx(ct+3.5)}"/>`;  // obojczyki
 const yF=lerp(m.yW,m.yC,clamp(.46+m.Sk.brzY*.32+m.Sk.brzOp*.2,.45,.9));
 if(tum>1.2){const wb=Math.min(hp*.88,lerp(wa,hp,.65)*.82+tum*.3), dp=3+tum*.65+m.Sk.brzOp*3.5, op=Math.min(.68,.16+tum*.055);
  if(tum>3) d+=`<path fill="#000" opacity=".07" d="M${fx(CX-wb)} ${fx(yF-2)}Q${CX} ${fx(yF+dp)} ${fx(CX+wb)} ${fx(yF-2)}Q${CX} ${fx(yF+dp+2.4)} ${fx(CX-wb)} ${fx(yF-2)}Z"/>`;
  d+=`<path ${sl(op,tum>4.5?1.5:1.25)} d="M${fx(CX-wb)} ${fx(yF-2)}Q${CX} ${fx(yF+dp)} ${fx(CX+wb)} ${fx(yF-2)}"/>`;}  // fałd podbrzusza (P3–P12)
 d+=`<path ${sl(.25)} d="M${fx(CX-hp*.42)} ${fx(m.yH+(tum>1.2?3.5:0))}Q${fx(CX-g-3)} ${fx(m.yC-2)} ${fx(CX-g-.5)} ${fx(m.yC+2.5)}M${fx(CX+hp*.42)} ${fx(m.yH+(tum>1.2?3.5:0))}Q${fx(CX+g+3)} ${fx(m.yC-2)} ${fx(CX+g+.5)} ${fx(m.yC+2.5)}"/>`;  // pachwiny
 d+=[-1,1].map(k=>`<path ${sl(.22)} d="M${fx(CX+k*(xK+legX-kn*.4))} ${fx(m.yK+1.5)}q${fx(k*kn*.4)} 1.6 ${fx(k*kn*.8)} 0"/>`).join('');  // kolana
 const mi=m.B.mies||0;
 if(mi>.02){const op=fx(.12+.4*mi), L=`fill="none" stroke="${INK}" stroke-opacity="${op}" stroke-width="1.3" stroke-linecap="round" ${NS}`, ar=m.arm;
  for(const k of [-1,1]){const S=k<0?A.SR:A.SL, Hh=k<0?A.rH:A.lH, ux=(Hh[0]-S[0])/A.len, uy=(Hh[1]-S[1])/A.len, pt=f=>[S[0]+(Hh[0]-S[0])*f,S[1]+(Hh[1]-S[1])*f];
   const a=pt(.36), b=pt(.5), c=pt(.12);
   d+=`<path ${L} d="M${fx(c[0]-k*ar*.45)} ${fx(c[1]-2)}Q${fx(a[0]-k*ar*.1)} ${fx(a[1]-ar*.15)} ${fx(a[0]+k*ar*.42)} ${fx(a[1]-1)}"/>`;  // naramienny
   d+=`<path ${L} d="M${fx(a[0]+k*ar*.15)} ${fx(a[1]+1)}Q${fx(b[0]+k*ar*.3)} ${fx(b[1])} ${fx(b[0]+k*ar*.05)} ${fx(b[1]+ar*.6)}"/>`;  // biceps
   d+=`<path ${L} d="M${fx(CX+k*(xL+legX+tW*.55))} ${fx(m.yC+3)}Q${fx(CX+k*(xL+legX+tW*.1))} ${fx(lerp(m.yC,m.yK,.5))} ${fx(CX+k*(xK+legX-kn*.35))} ${fx(m.yK-3)}"/>`;  // udo
   d+=`<path ${L} d="M${fx(CX+k*(xA+legX+cf*.75))} ${fx(m.yK+3)}Q${fx(CX+k*(xA+legX+cf*.85))} ${fx(m.yCf)} ${fx(CX+k*(xA+legX+cf*.4))} ${fx(m.yCf+6)}"/>`;  // łydka
   if(!bust||m.B.bsz<.3) d+=`<path ${L} d="M${fx(CX+k*1.5)} ${fx(m.yA+8)}Q${fx(CX+k*ch*.5)} ${fx(m.yA+11)} ${fx(CX+k*ch*.82)} ${fx(m.yA+2)}"/>`;}  // piersiowe
  const aT=bust&&m.G?m.G.y0+m.G.sides[1].rr+3:m.yA+12;
  d+=`<path ${L} d="M${CX} ${fx(aT)}V${fx(nY-3)}"/>`+[.3,.62].map(f=>{const y=lerp(aT,nY-3,f);return `<path ${L} d="M${fx(CX-wa*.42)} ${fx(y+1)}Q${fx(CX-wa*.2)} ${fx(y-1)} ${CX} ${fx(y)}Q${fx(CX+wa*.2)} ${fx(y-1)} ${fx(CX+wa*.42)} ${fx(y+1)}"/>`}).join('');}  // brzuch
 const bc=U?U.bustCol:skin;
 s+=(U?'':d)+(bust?bust2(m.B,CX,ct,m.bh,bc,'fill')+bust2(m.B,CX,ct,m.bh,bc,'lines'):'');  // piersi nad liniami mięśni: mięśnie nie prześwitują przez biust
 // piersi leżą na rękach: tam, gdzie zachodzą na ramię, cienki obrys całego brzegu (wycięty do kształtu rąk)
 if(bust&&m.G){const id=nid();let e='';
  for(const S of m.G.sides){let q='';for(let i=0;i<=48;i++){const [x,y]=S.P((-180+360*i/48)*Math.PI/180);q+=(i?'L':'M')+fx(x)+' '+fx(y)}e+=q+'Z';}
  s+=`<defs><clipPath id="${id}">${arm.map(a=>`<path d="${a}"/>`).join('')}</clipPath></defs><path clip-path="url(#${id})" fill="none" stroke="${INK}" stroke-width="1.8" stroke-opacity=".85" stroke-linejoin="round" ${NS} d="${e}"/>`;}
 if(U) s+=U.over;
 const wpn=U&&eq.weapon&&eq.weapon!=='none', two=eq.weapon==='great'||eq.weapon==='maul', lft=!two&&U&&eq.left&&eq.left!=='none', P=C.pose||{}, wS=1+(sh*1.6-50)/120;
 if(wpn) s+=`<g transform="translate(${fx(A.rH[0])} ${fx(A.rH[1])}) rotate(${(two?-28:-8)+(P.wR||0)}) scale(${fx(wS*(P.wS??1))})">${Chars39.weapon(eq.weapon)}</g>`;
 s+=hand(A.rH[0],A.rH[1],m.fr,skin,1,wpn||eq.fist?'fist':'open')+hand(A.lH[0],A.lH[1],m.fr,skin,-1,lft||eq.fist?'fist':'open');
 if(lft) s+=`<g transform="translate(${fx(A.lH[0]+3+(P.iX||0))} ${fx(A.lH[1]-4+(P.iY||0))}) rotate(${P.iR||0}) scale(${P.iS??1}) scale(${fx(1+(sh*1.6-50)/100)})">${Chars39.shield(eq.left,C.look)}</g>`;
 s+=H.front;
 if(eq._guides) s+=guides(m,46,154);
 return wrap(m,fixPat(s,pId),(C.name||'Postać')+' z przodu');
}

// ---------- głowa z profilu (rysowana od nowa: czaszka, twarz, oko na wprost, usta, włosy) ----------
function headSide(F,Lk,eq,P){
 const hw=Math.max(F.hw,F.hh*.9), hh=F.hh, ex=F.extras||[], X=v=>fx(100+v), Y=v=>fx(52+v), fem=!!F.fem;
 const tf=k=>(F.tf&&F.tf[k])||{};
 const NP=NOSEP[F.nose]||NOSEP.straight, J=JAWP[F.jawShape]||JAWP.oval, ts=tf('nos'), tu=tf('usta');
 const nL=3.8*NP.l*(P.nos??1)*(ts.s||1)*(ts.sx||1)*(fem?.88:1.08), hump=NP.h*(fem?.8:1)+(P.garb||0), droop=NP.d+(P.czubek||0), tipR=NP.r, nY=(ts.y||0)*.5;
 const chS=(F.chin??.45), br=(P.broda||0)*.8+(chS-.45)*3+J.cf, jaw=F.jaw||0, jW=(F.jawW||1);
 const f0=hw*(.86+J.fh*.06);  // linia twarzy (czoło, policzek)
 const lipP=(fem?1.5:.9)*(P.usta??1)*(tu.sy||1)*(/lips/.test(F.mouth||'')||fem?1:.7), lipH=hh*.06*(tu.sy||1);
 // obrys: kark -> tył czaszki -> czubek -> czoło -> nos -> usta -> broda -> żuchwa
 const skull=[[-hw*.55,hh*.55],[-hw*1.02,hh*.05],[-hw*.92,-hh*.62],[-hw*.25,-hh*1.02],[hw*.5,-hh*(.86+J.fh*.04)],[f0+J.fh*.6,-hh*.36],[f0+.3,-hh*.1+nY]];
 const nose=[[f0+.6+nL*.42+hump,hh*.06+nY],[f0+nL*(1-tipR*.15),hh*(.2+droop*.04)+nY-tipR*.6],[f0+nL,hh*(.24+droop*.06)+nY],[f0+nL*(.78-tipR*.1),hh*(.3+droop*.03)+nY+tipR*.4],[f0+.8,hh*.33+nY]];
 const mY=hh*.47+(tu.y||0)*.5, chY=hh*(.78+(J.by-1)*.5);
 const mouth=[[f0+lipP,mY-lipH*1.2],[f0+.6,mY],[f0+lipP*.9,mY+lipH*1.1],[f0+.1,mY+lipH*2.4]];
 const chin=[[f0+1.2+br,chY-hh*.03],[f0-.6+br*.7,chY+hh*.09],[hw*(.3+J.cw*.25),chY+hh*.13],[-hw*(.02+(J.jw-.7)*.35)*jW-jaw*.3,hh*(J.jy+.12+(P.zuchwa||0)*.06)],[-hw*.25,hh*.5]];
 const T=p=>[100+p[0],52+p[1]];
 const all=[...skull,...nose].map(T);  // nos w jednym obrysie z czołem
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
 // oko z boku według rodzaju oczu z przodu (EYEP): otwarcie, dolna powieka, skos, tęczówka, fałd, kreska
 const eyX=hw*.55+(tf('oczy').x||0)*.3, eyY=-hh*.12+(tf('oczy').y||0)*.6, mr=F.eyes==='mruz'?(F.mruz??.7):0, ew=hw*.34, eh=hh*.12*(1-mr*.35);
 const EP=EYEP[F.eyes]||EYEP.migdal, mz=F.eyes==='mruz'?(F.mruz??.7):0, op=EP.o*(1-mz*.5), eid='he'+(Math.random()*1e6|0), eCol=F.eyeCol||'#4a3626';
 const bk=[eyX-ew*.55,eyY-(EP.t||0)*eh*.38], fr=[eyX+ew*.55,eyY+eh*.05], uA=eyY-eh*1.6*op, lA=eyY+eh*1.1*(EP.lo??1)*Math.max(.5,op);
 const eyeD=`M${X(bk[0])} ${Y(bk[1])}Q${X(eyX+ew*.05)} ${Y(uA)} ${X(fr[0])} ${Y(fr[1])}Q${X(eyX+ew*.05)} ${Y(lA)} ${X(bk[0])} ${Y(bk[1])}Z`;
 const lidD=`M${X(bk[0]-ew*.08)} ${Y(bk[1]+.1)}Q${X(eyX+ew*.05)} ${Y(uA)} ${X(fr[0])} ${Y(fr[1])}`;
 if(EP.m==='line') s+=`<path ${ln(INK,.95,1.8)} d="M${X(bk[0])} ${Y(eyY)}Q${X(eyX)} ${Y(eyY+eh*.35)} ${X(fr[0])} ${Y(eyY+eh*.1)}"/>`;
 else if(EP.m==='happy') s+=`<path ${ln(INK,.95,1.9)} d="M${X(bk[0])} ${Y(eyY+eh*.5)}Q${X(eyX)} ${Y(eyY-eh*1.3)} ${X(fr[0])} ${Y(eyY+eh*.4)}"/>`;
 else if(EP.m==='patch') s+=`<path fill="${INK}" d="M${X(eyX-ew*.6)} ${Y(eyY-eh*1.4)}Q${X(eyX+ew*.75)} ${Y(eyY-eh*1.8)} ${X(eyX+ew*.7)} ${Y(eyY+eh*.2)}Q${X(eyX+ew*.4)} ${Y(eyY+eh*1.6)} ${X(eyX-ew*.55)} ${Y(eyY+eh*1.1)}Z"/><path ${ln(INK,1,1.3)} d="M${X(eyX-ew*.6)} ${Y(eyY-eh*1)}L${X(-hw*.6)} ${Y(-hh*.5)}"/>`;
 else{
  const iR=eh*1.05*(EP.ir||1)*(EP.lo>1.2?1.1:1), iX=eyX+ew*(EP.cross?.36:.22), iY=eyY+eh*(.05+(EP.dy||0));
  s+=`<clipPath id="${eid}"><path d="${eyeD}"/></clipPath><path fill="#fff" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round" ${NS} d="${eyeD}"/>`;
  s+=`<g clip-path="url(#${eid})"><circle fill="${EP.dark?INK:eCol}" cx="${X(iX)}" cy="${Y(iY)}" r="${fx(iR)}"/><circle fill="${INK}" cx="${X(iX+ew*.07)}" cy="${Y(iY)}" r="${fx(iR*(EP.dark?.6:.48))}"/>`;
  if(EP.dark&&F.eyeCol) s+=`<circle fill="${eCol}" cx="${X(iX)}" cy="${Y(iY+iR*.15)}" r="${fx(iR*.72)}"/><circle fill="${INK}" cx="${X(iX+ew*.06)}" cy="${Y(iY+iR*.15)}" r="${fx(iR*.38)}"/>`;
  s+=`<circle fill="#fff" cx="${X(iX-iR*.35)}" cy="${Y(iY-iR*.45)}" r="${fx(iR*.3)}"/>`+(EP.hl?`<circle fill="#fff" cx="${X(iX+iR*.3)}" cy="${Y(iY+iR*.4)}" r="${fx(iR*.15)}"/>`:'');
  if(EP.lid) s+=`<path fill="${Lk.skin}" d="M${X(bk[0]-1)} ${Y(uA-eh)}L${X(fr[0]+1)} ${Y(uA-eh)}L${X(fr[0]+1)} ${Y(fr[1]-.2)}Q${X(eyX)} ${Y(lerp(uA,lA,EP.lid))} ${X(bk[0]-1)} ${Y(lerp(bk[1],lA,EP.lid*.5))}Z"/><path ${ln(INK,.8,1.2)} d="M${X(bk[0])} ${Y(lerp(bk[1],lA,EP.lid*.5))}Q${X(eyX)} ${Y(lerp(uA,lA,EP.lid))} ${X(fr[0])} ${Y(fr[1]-.2)}"/>`;
  s+=`</g><path fill="none" stroke="${INK}" stroke-width="${fx((fem?2:1.6)*(EP.lw||1))}" stroke-linecap="round" ${NS} d="${lidD}"/>`;
  if(EP.fold) s+=`<path ${ln(INK,.45,1)} d="M${X(bk[0]+ew*.05)} ${Y(bk[1]-eh*.75)}Q${X(eyX+ew*.05)} ${Y(uA-eh*EP.fold*1.6)} ${X(fr[0]-ew*.15)} ${Y(fr[1]-eh*.9)}"/>`;
  if(EP.wing) s+=`<path ${ln(INK,.95,1.5)} d="M${X(bk[0])} ${Y(bk[1])}l${fx(-ew*.32)} ${fx(-eh*.75)}"/>`;
 }
 if(fem&&!['line','happy','patch'].includes(EP.m)) s+=`<path ${ln(INK,.9,1.1)} d="M${X(bk[0]-ew*.05)} ${Y(bk[1]-eh*.35)}l${fx(-ew*.28)} ${fx(-eh*.5)}M${X(bk[0]+ew*.17)} ${Y(bk[1]-eh*.9*op)}l${fx(-ew*.2)} ${fx(-eh*.65)}"/>`;
 const bY=eyY-hh*.22+(tf('brwi').y||0)*.5-(F.browUp||0)*.4;
 s+=`<path ${ln(shadeH(hair),1,Math.max(1.3,(F.browW||1.8)*.85))} d="M${X(eyX-ew*.75)} ${Y(bY+.8)}Q${X(eyX)} ${Y(bY-1.6)} ${X(eyX+ew*.65)} ${Y(bY+.3+(F.brow||0)*1.2)}"/>`;
 // usta: wypełnione wargi
 const lc=F.lipCol||(fem?'#b0574c':'#a8705e');
 const cid='hs'+(Math.random()*1e6|0);
 if(fem||/lips/.test(F.mouth||'')){  // wargi: soczewki przy obrysie, wewnętrzny brzeg zaokrąglony (nie prostokąt)
  const a=X(f0+lipP+3), ux=f0-.9*(tu.sx||1), lx=f0-.7*(tu.sx||1);
  s+=`<clipPath id="${cid}"><path d="${d}"/></clipPath><g clip-path="url(#${cid})"><path fill="${lc}" d="M${a} ${Y(mY-lipH*1.45)}Q${X(ux)} ${Y(mY-lipH*1.6)} ${X(ux-.5)} ${Y(mY-lipH*.2)}L${a} ${Y(mY-lipH*.1)}Z"/><path fill="${lc}" d="M${a} ${Y(mY+lipH*.1)}L${X(lx-.6)} ${Y(mY+lipH*.15)}Q${X(lx)} ${Y(mY+lipH*1.9)} ${a} ${Y(mY+lipH*1.75)}Z"/><path fill="#fff" opacity=".18" d="M${a} ${Y(mY+lipH*.5)}Q${X(f0)} ${Y(mY+lipH*.6)} ${X(f0+.2)} ${Y(mY+lipH*1.1)}L${a} ${Y(mY+lipH*1.2)}Z"/></g>`;
 } else s+=`<path ${ln(INK,.6,1.3)} d="M${X(f0-1.6)} ${Y(mY)}L${X(f0+.8)} ${Y(mY)}"/>`;
 s+=`<path ${ln(INK,.55,1.1)} d="M${X(f0-1.9)} ${Y(mY+.25)}Q${X(f0-.6)} ${Y(mY-.15)} ${X(f0+.6)} ${Y(mY)}"/><path fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" ${NS} d="${d}"/>`;
 // nozdrze, rumieniec, piegi, zmarszczki
 s+=`<path ${ln(INK,.4,1)} d="M${X(f0+nL*.45)} ${Y(hh*.27+nY)}q${fx(nL*.2)} ${fx(hh*.05)} ${fx(nL*.45)} ${fx(hh*.03)}"/>`;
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
 if(eq.helm==='ribbon') top+=`<path fill="none" stroke="#b8433a" stroke-width="2.6" stroke-linecap="round" ${NS} d="M${X(hw*.32)} ${Y(-hh*.95)}Q${X(-hw*.08)} ${Y(-hh*.68)} ${X(-hw*.35)} ${Y(-hh*.25)}"/><path ${O('#b8433a')} d="M${X(-hw*.42)} ${Y(-hh*.25)}l-3 5l3-1l2 2z"/>`;
 if(eq.helm==='wreath'){top+=`<path fill="none" stroke="#5d7a3a" stroke-width="2.2" stroke-linecap="round" ${NS} d="M${X(hw*.62)} ${Y(-hh*.62)}Q${X(0)} ${Y(-hh*1.08)} ${X(-hw*.95)} ${Y(-hh*.52)}"/>`;
  for(const [c,u,v] of [['#c9433a',.48,-.72],['#f2ead6',.15,-.92],['#4a74b8',-.28,-.96],['#f2c94c',-.7,-.78]])top+=`<circle fill="${c}" stroke="${INK}" stroke-width=".9" ${NS} cx="${X(hw*u)}" cy="${Y(hh*v)}" r="2.6"/><circle fill="#f2c94c" cx="${X(hw*u)}" cy="${Y(hh*v)}" r=".8"/>`;}
 if(helm){const H=profHead(F,Lk,eq,P,false);return {back:H.back,head:H.head};}  // hełmy: na razie stary rysunek
 return {back,head:s+top,face:s,top};
}
const shadeH=c=>c&&c.startsWith('#')?K.shade(c,.75):c;

// ---------- profil ----------
function side(C,eq={}){
 C=prepC(C); const m=model(C), Pf=m.Pf, D=m.D, skin=C.look.skin, A=arms(m,C), {NW,ct,hs,headCY,bh,G}=m;
 const kr=Pf.krok, piv=[CX,m.yH+4], dn=(GRD-piv[1])*(1-Math.cos(kr*.5*Math.PI/180));
 const rot=(a)=>p=>{const r=a*Math.PI/180,c=Math.cos(r),q=Math.sin(r),x=p[0]-piv[0],y=p[1]-piv[1];return [piv[0]+x*c-y*q,piv[1]+x*q+y*c]};
 const NB=NW*1.1, NF=NW*1.0;  // szyja z boku: ta sama grubość co z przodu (NW, suwak szyi), lekko w przód
 // biust z boku: ta sama wysokość i wielkość co z przodu; ciężki: prosty stok od obojczyka, okrągły dół
 const HW2=Math.max(m.F.hw,m.F.hh*.9)*hs, HH=m.F.hh*hs;
 // ---- tułów i nogi z szablonu wzoru ----
 const Sk=m.Sk, aw=D.aw, fl=D.fl, lyd=m.B.lyd??1, {TF,TB,KF,KB,BP}=D, yW=m.yW, yBel=m.yBel, yC=m.yC, yK=m.yK, yCf=m.yCf;
 const YM=[[130,ct],[208,yW],[288,yC],[323,yK],[333,yCf],[356,ANK]], ym=yr=>tab(YM,yr);
 const R=refD(), fac=(L,yr)=>tab(L,yr)*SW;
 // punkty ciała: [y wzoru, stosunek do ciała wzoru]
 const LB=[[170,D.Bc/R.Bc],[210,D.Bw/R.Bw],[254,D.Bh/R.Bh],[292,TB/R.TB],[323,KB/R.KB*(1+.06*(lyd-1))],[356,aw/R.aw]];
 const LF=[[170,D.Fc/R.Fc],[210,D.Fw/R.Fw],[254,D.Fh/R.Fh],[292,TF/R.TF],[323,KF/R.KF],[356,aw/R.aw]];
 const pA=.575+(Sk.posY-.575), pSh=(Sk.posY-.575)*80+Sk.posOp*6, bA=(Sk.brzY-.43)*80+Sk.brzOp*6, apB=254+pSh, apF=242+bA;
 const st=(y,ap,o)=>y>ap?ap+(y-ap)/(1+o*.6):y;  // opadanie: dolna połowa wypukłości dłuższa
 const bulB=y=>{const yy=st(y-pSh,254,Sk.posOp);return Math.max(0,tab(PRF,yy,1)-tab(PRB,yy))}, bulF=y=>{const yy=st(y-bA,242,Sk.brzOp);return Math.max(0,tab(PRF,yy,2)-tab(PRFB,yy))};
 const kB=(BP-D.Bh)/(R.BP-R.Bh), kF=D.tum/R.tum;
 const backAt=yr=>{const base=yr>=200&&yr<=290?tab(PRB,yr):tab(PRF,yr,1);return base*fac(LB,yr)+bulB(yr)*kB*SW*Math.sqrt(fac(LB,yr)/fac(LB,254))-(Sk.ledz-.35)*5*bump(yr,214,20)};
 const frontAt=yr=>{const base=yr>=200&&yr<=290?tab(PRFB,yr):tab(PRF,yr,2);return base*fac(LF,yr)+bulF(yr)*kF*SW+Sk.pec*D.Fc*.24*(b=>b*b*(3-2*b))(Math.min(1,bump(yr,lerp(146,176,Sk.pecY),30)*1.6))};  // klatka (mięśnie piersiowe): wysunięcie i wysokość
 const ROWS=PRF.map(r=>r[0]);
 const torsoB=ROWS.filter(y=>y<=286).map(y=>[-backAt(y),ym(y)]), legBr=ROWS.filter(y=>y>286).map(y=>[-backAt(y),ym(y)]);
 const nb=[-NB*1.2,ct-3], nk0=[-NB*.95,headCY+HH*.98]; gladz([nk0,nb,...torsoB,...legBr],8);
 // kark i górne plecy aż do talii: jeden łagodny łuk (bez garbu pod karkiem i wcięcia pod łopatkami); garb tylko wybrzusza łuk
 {const up=[nk0,nb,...torsoB.filter(p=>p[1]<=yW)], n=up.length-1;
  if(n>2){for(let k=0;k<40;k++){const Q=up.map(p=>p[0]);for(let i=1;i<n;i++)up[i][0]=(Q[i-1]+Q[i+1])/2;}
   const y0=up[0][1], y1=up[n][1];for(let i=1;i<n;i++){const t=(up[i][1]-y0)/(y1-y0||1);up[i][0]-=(1.2+D.hunch*.45)*Math.sin(Math.PI*Math.min(1,t*1.15));}}}
 gladz([nk0,nb,...torsoB,...legBr],6);  // jeszcze raz całe plecy: łagodne przejście łuku karku w lędźwie  // plecy, pośladek i tył nogi jedną gładką linią
 const legB=[...legBr,[-aw*1.05,257],[-aw*1.3,265],[-aw*.6,GRD]];
 const legF=[[aw+fl-.4,GRD],[aw+fl,265.5],[aw+fl*.55,261.5],[aw*1.1,255],...ROWS.filter(y=>y>286).reverse().map(y=>[frontAt(y),ym(y)])];
 const X=p=>[CX+p[0],p[1]];
 const nearB=legB.map(X).map(rot(kr*.5)); let nearF;
 const back=[[-HW2*.3,headCY+HH*.5],[-NB*.95,headCY+HH*.98],nb,...torsoB].map(X);
 let bustD='', bAnc=null, crease='', bBot=ct+bh*.38, chestY=ct+bh*.22;
 if(G&&Pf.biust>0){const S=G.sides[1], T0=PBUST[m.B.btpl]||PBUST.kule, bsy=m.B.bsy??1, rr=S.rr;
  const apex=clamp(T0.apex+(Pf.bSzczyt||0),.2,.9), uf=clamp(T0.uf+(Pf.bGora||0),0,1.3), lf=clamp(T0.lf+(Pf.bDol||0),.1,1.4), droop=Math.max(0,T0.droop+(Pf.bOpad||0));
  const dep=rr*(m.B.bsx??1)*1.1*T0.d*Pf.biust, y0=G.y0+(m.B.bdy||0)/2, wall=CX+frontAt(tab(YM.map(([r,o])=>[o,r]),G.y0))*.97;
  const yTop=Math.max(ct+5,y0-rr*bsy*1.25), yBot=y0+rr*bsy*(.95+droop*.55), yA=lerp(yTop,yBot,apex), yF=y0+rr*bsy*.75;
  const Tp=yTop-2<ct+bh*.1?[CX+NF*1.15,ct]:[CX+D.Fc*.8,ct+bh*.1], A=[wall+dep,yA], Bt=[wall+dep*(.5-droop*.1),yBot], Fp=[wall-5,yF];
  bBot=Math.max(yF,yBot-rr*.3); chestY=yTop+2;
  // obrys biustu: punkty kształtu przez gładką krzywą (okrągło, bez kantów); pełność góry i dołu przesuwa punkty pośrednie
  const P1=[lerp(Tp[0],A[0],.42+.38*uf),lerp(Tp[1],yA,.55)], P2=[A[0],yA], P3=[A[0]-dep*(.16-.14*Math.min(1,lf)),lerp(yA,yBot,.55)], P4=[lerp(Bt[0],A[0],.25),yBot], P5=[lerp(wall,Bt[0],.35),yBot-(yBot-yF)*.2];
  const BP0=gladz([Tp,P1,P2,P3,P4,P5,Fp].map(q=>q.slice()),2); bustD=M(Tp)+run(BP0,[1,1.4],[-1,-.6],0)+'Z';  // bez wyostrzania: zaokrąglony czubek
  bAnc={w:wall-CX,pts:[P2,P3,P4].map(q=>[q[0]-CX,q[1]])};
  crease=`<path ${ln(INK,.3,2)} d="M${fx(wall-1)} ${fx(yF-1)}Q${fx(lerp(wall,Bt[0],.6))} ${fx(yBot-rr*.12)} ${fx(lerp(Bt[0],A[0],.6))} ${fx(lerp(yBot,yA,.35))}"/>`;}
 const torsoF=ROWS.filter(y=>y<=286).reverse().map(y=>[frontAt(y),ym(y)]).filter(p=>(!bustD||p[1]>bBot-2||p[1]<chestY)&&p[1]>ct+bh*.1);  // przy szyi bez punktów wzoru: szyja przechodzi w klatkę jednym łukiem (bez guzka na gardle)
 // przód od biustu (talii) do połowy uda: zachowaj kobiece wcięcie w talii przy płaskim brzuchu, wygładzaj dopiero od talii do uda
 {const P0=[...torsoF,...legF], bm0=bAnc?Math.max(0,...P0.filter(q=>q[1]>=bBot-2&&q[1]<yC).map(q=>q[0])):0, ap0=bAnc?bAnc.pts[0][0]:1, k=bAnc?clamp((bm0-bAnc.w)/Math.max(1,ap0-bAnc.w),0,1)**.6:0;
  const y0=bustD?(k>.1?bBot-2:lerp(yW,yBel,.45)):ct+bh*.18, y1=lerp(yC,yK,.8), P=P0.filter(p=>p[1]>=y0-.01&&p[1]<=y1+.01).sort((a,b)=>a[1]-b[1]), H=[];
  // brzuch blisko biustu: łuk zaczyna się od dołu piersi (bez wcięcia); płaski brzuch: zostaje wcięcie w talii
  if(bAnc&&k>.1&&P.length){const an=bAnc.pts.slice(1).map(q=>[lerp(bAnc.w,q[0]-1.2,k),q[1]]).filter(q=>q[1]<P[0][1]-1);P.unshift(...an);P.sort((a,b)=>a[1]-b[1]);
   torsoF.push(...an);torsoF.sort((a,b)=>b[1]-a[1]);}  // obrys ciała idzie pod spodem piersi do linii brzucha
  for(const q of P){while(H.length>1){const a=H[H.length-2],b=H[H.length-1];if((b[1]-a[1])*(q[0]-a[0])-(b[0]-a[0])*(q[1]-a[1])>=0)H.pop();else break;}H.push(q);}  // otoczka wypukła od strony brzucha
  if(H.length>1) for(const q of P){const x=ixy(H.map(h=>[h[0],h[1]]),q[1]);if(x>q[0])q[0]=x;}}
 nearF=legF.map(X).map(rot(kr*.5));
 const frontT=[...torsoF,[NF*1.15,ct],[NF,lerp(headCY+HH*.86,ct,.4)],[HW2*.3,headCY+HH*.86]].map(X);
 const A1=[...back,...nearB], A2=[...nearF,...frontT];
 const body=M(A1[0])+run(A1,[-.25,1],[1,0])+`L${fx(A2[0][0])} ${fx(A2[0][1])}`+run(A2,[.5,-1],[-.2,-1])+`L${CX} ${fx(headCY)}Z`;
 const tuck=kF>.25, yBL=ym(278+bA*.5), bel=frontAt(apF), SB=backAt(330);
 // tylna noga (krok): ciemniejsza, za ciałem
 let farLeg='', far=null;
 const un=Pf.unies||0;
 if(kr>.5||un>.01){const h=un*80, b=un*95, kp=[CX,m.yK], kq=rot(-kr*.5-h)(kp);  // przednia noga: udo w przód o h°, podudzie zgięte w kolanie o b°
  const lift=p=>{const q=rot(-kr*.5-h)(p);if(p[1]<=m.yK-5)return q;const r=b*Math.PI/180,c=Math.cos(r),sn=Math.sin(r),x=q[0]-kq[0],y=q[1]-kq[1],w=Math.min(1,(p[1]-(m.yK-5))/12);const R=[kq[0]+x*c-y*sn,kq[1]+x*sn+y*c];return [lerp(q[0],R[0],w),lerp(q[1],R[1],w)]};
  const fB=legB.filter(p=>un<.2||Math.abs(p[1]-m.yK)>7).map(X).map(lift), fF=legF.map(X).map(lift), top=[[CX+TF*.8,m.yC-6],[CX-TB*.8,m.yC-6]];
  const d=M(top[1])+`L${fx(fB[0][0])} ${fx(fB[0][1])}`+run(fB,[0,1],[1,0])+`L${fx(fF[0][0])} ${fx(fF[0][1])}`+run(fF,[.5,-1],[0,-1])+`L${fx(top[0][0])} ${fx(top[0][1])}Z`;
  farLeg=`<path ${o(K.shade(skin,.84))} d="${d}"/>`; far={d,un,yK:kq[1],T1:`rotate(${fx(-kr*.5-h)} ${fx(piv[0])} ${fx(piv[1])})`,T2:`rotate(${fx(b)} ${fx(kq[0])} ${fx(kq[1])}) rotate(${fx(-kr*.5-h)} ${fx(piv[0])} ${fx(piv[1])})`};}
 // ręka: z barku przy plecach, prosto w dół, dłoń przy biodrze; ta sama długość co z przodu
 const aT=m.arm*.85, SH=[CX-D.Bc*.42,ct+9], LA=A.len, ang=Pf.reka*Math.PI/180, Hn=[SH[0]+Math.sin(ang)*LA,SH[1]+Math.cos(ang)*LA];
 const armD=limb(SH,[Hn[0],Hn[1]-m.fr*.4],aT,3,1);
 const dk=K.shade(skin,.84), H=headSide(m.F,C.look,eq,Pf), P=C.pose||{}, gs=P.gs??1;
 const HT=`translate(${fx(CX-100*hs+Pf.glowaX)} ${fx(headCY-52*hs+(P.gy||0))}) scale(${hs})`, HS=`translate(100 52) scale(${gs}) translate(-100 -52)`;
 const id=nid(), pId=nid(), nearT=`rotate(${fx(kr*.5)} ${fx(piv[0])} ${fx(piv[1])})`;
 const BPt=[...torsoB,...legBr].slice().sort((a,b)=>a[1]-b[1]), FP=[...torsoF,...legF.filter(p=>p[1]<ANK)].filter(p=>p[1]>=ym(200)).sort((a,b)=>a[1]-b[1]);  // ubranie po rzeczywistym (wygładzonym) obrysie
 const yinv=y=>tab(YM.map(([r,q])=>[q,r]),y), U=ubrany(eq)?ubiorS(m,eq,{body,bustD,bBot,armD,SH,Hn,aT,skin,far,near:nearT,fA:y=>FP.length?ixy(FP,y):frontAt(yinv(y)),bA:y=>-ixy(BPt,y)}):null;
 let s=(U?`<defs>${pats(pId)}</defs>`:'')+`<defs><clipPath id="${id}a"><rect x="0" y="${fx(SH[1]+aT*.9)}" width="200" height="300"/></clipPath></defs>`;
 s+=`<ellipse fill="#000" opacity=".25" cx="${fx(100+fl*.3)}" cy="272" rx="${fx(Math.max(28,fl+m.lw+kr*.6))}" ry="6"/>`;
 s+=`<g transform="translate(0 ${fx(dn)}) rotate(${Pf.pochyl} 100 268)">`;
 s+=farLeg+(U?U.far:'')+`<g transform="${HT}"><g transform="${HS}">${H.back}</g></g>`;
 // jeden obrys: ciało, biust i ręka; potem wypełnienia i linie ręki na ciele
 s+=`<g fill="${INK}" stroke="${INK}" stroke-width="${OW(m)}" stroke-linejoin="round" ${NS}><path d="${body}"/>${bustD?`<path d="${bustD}"/>`:''}<path d="${armD}"/>${U?U.ink.map(q=>`<path d="${q}"/>`).join(''):''}</g>`;
 s+=`<path fill="${skin}" d="${body}"/>`+(U?U.under:'')+(bustD?`<path fill="${U?U.bustCol:skin}" d="${bustD}"/>`:'')+crease+(U?U.overBust:'')+(U?U.arm:`<path fill="${skin}" d="${armD}"/>`);
 const sl=(op,w=1.4)=>`fill="none" stroke="${INK}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round" ${NS}`;
 let d='';
 if(tuck) d+=`<path ${sl(Math.min(.38,.12+m.tum*.035),1.8)} d="M${fx(CX+frontAt(278+bA*.5)-1.5)} ${fx(yBL+1)}Q${fx(CX+TF*.8)} ${fx(yC+1.5)} ${fx(CX+TF*.35)} ${fx(yC+3.5)}"/>`;  // fałd pod brzuchem ku pachwinie
 d+=`<path ${sl(.3,1.8)} d="M${fx(CX-TB*.3)} ${fx(yC+3.5)}Q${fx(CX-TB*.9)} ${fx(yC+5.5)} ${fx(CX-backAt(282)+1)} ${fx(ym(282))}"/>`;  // fałd pod pośladkiem
 if((m.B.mies||0)>.02){const op=.12+.4*m.B.mies; d+=`<path ${sl(op,1.3)} d="M${fx(CX-KB*.45)} ${fx(m.yK+3)}Q${fx(CX-SB*.75)} ${fx(yCv-1)} ${fx(CX-SB*.35)} ${fx(yCv+7)}"/><path ${sl(op,1.3)} d="M${fx(CX+TF*.6)} ${fx(yC+6)}Q${fx(CX+TF*.5)} ${fx(lerp(yC+6,m.yK,.5))} ${fx(CX+KF*.4)} ${fx(m.yK-3)}"/>`;}
 if(!U) s+=d;
 s+=`<g clip-path="url(#${id}a)"><path fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" ${NS} d="${armD}"/></g>`;  // ręka: linie na ciele, góra zlana z barkiem
 s+=`<path ${sl(.75,2.2)} d="M${fx(SH[0]-aT*.55)} ${fx(SH[1]+aT*.9)}Q${fx(SH[0])} ${fx(SH[1]-aT*.15)} ${fx(SH[0]+aT*.6)} ${fx(SH[1]+aT*.75)}"/>`;  // bark (mięsień naramienny)
 if(U&&U.over) s+=U.over;
 const wpn=U&&eq.weapon&&eq.weapon!=='none', two=eq.weapon==='great'||eq.weapon==='maul', wS=1+(m.sh*1.6-50)/120;
 if(wpn) s+=`<g transform="translate(${fx(Hn[0])} ${fx(Hn[1])}) rotate(${fx((two?-18:-4)+(P.wR||0)-Pf.reka)}) scale(${fx(wS*(P.wS??1))})">${Chars39.weapon(eq.weapon)}</g>`;
 s+=`<circle ${o(skin)} cx="${fx(Hn[0])}" cy="${fx(Hn[1])}" r="${m.fr}"/>`;
 if(!U||U.S.BT.bare||U.S.BT.open) s+=`<path transform="${nearT}" ${sl(.3,1.2)} d="M${fx(CX+aw*.05)} ${fx(ANK+2)}q1 2 0 3.5"/>`;  // kostka
 if(H.face){const hw2=Math.max(m.F.hw,m.F.hh*.9), hh=m.F.hh, Q=(x,y)=>fx(100+x)+' '+fx(52+y), bot=(ct-headCY-(P.gy||0))/(hs*(P.gs??1)), dcm=doubleChinMode(m.F);
  // szyja zakrywa dół żuchwy: łata w układzie głowy (idzie razem z przesunięciem, obrotem i wielkością głowy), przycięta do ciała
  const nk=[[-hw2*.62,hh*.4],[-hw2*.1,hh*.5],[hw2*.26,hh*.84],[hw2*.3,bot],[-hw2*.9,bot]];
  s+=`<defs><clipPath id="${id}b"><path d="${body}"/></clipPath></defs><g class="glowa-p" transform="${HT}"><g transform="${HS}"><g class="glowa">${H.face}</g></g></g>`;
  s+=`<g clip-path="url(#${id}b)"><g transform="${HT}"><g transform="${HS}"><path fill="${skin}" d="M${nk.map(p=>Q(p[0],p[1])).join('L')}Z"/>`;
  if(dcm){const dk={soft:.65,round:1,heavy:1.45}[dcm], cw=hw2*(.74+.06*dk), cd=hh*(.86+.12*dk);
   s+=`<path fill="${skin}" stroke="${INK}" stroke-width="${fx(1.5/hs)}" stroke-linecap="round" stroke-linejoin="round" ${NS} d="M${Q(cw,hh*.84)}Q${Q(hw2*.55,cd+.6)} ${Q(hw2*.2,cd)}Q${Q(hw2*.05,cd-.6)} ${Q(hw2*.02,hh*.82)}"/>`;
   s+=`<path fill="#000" opacity=".09" d="M${Q(cw*.95,hh*.84)}Q${Q(hw2*.48,hh*.98)} ${Q(hw2*.15,hh*.84)}Q${Q(hw2*.45,hh*.9)} ${Q(cw*.95,hh*.84)}Z"/>`;}
  s+=`<path fill="none" stroke="${INK}" stroke-opacity=".45" stroke-width="${fx(1.4/hs)}" stroke-linecap="round" ${NS} d="M${Q(hw2*.3,hh*.86)}Q${Q(hw2*.05,hh*.84)} ${Q(-hw2*.12,hh*.66)}"/></g></g></g>`;  // linia żuchwy
  s+=`<g transform="${HT}"><g transform="${HS}"><g class="glowa-nak">${H.top}</g></g></g>`;}
 else s+=`<g class="glowa-p" transform="${HT}"><g transform="${HS}"><g class="glowa">${H.head}</g></g></g>`;
 s+='</g>';
 if(eq._guides) s+=guides(m,46,170);
 return wrap(m,fixPat(s,pId),(C.name||'Postać')+' z profilu',Pf.lewo);
}

// wspólne przekroje sylwetki z przodu (w) i z boku (f, b, nogi) — wykorzystywane też przez stawy.js
function ksztalt(m){
 const {NW,ct,hs,headCY,sh,ch,wa,hp,tum,g,tW,xL,kn,cf,an,xK,xA,legX,bh,Pf,D}=m;
 const yCv=m.yCf, SD=(sh-NW)*.36+2;
 const Lr=fland(m), Rr=refF(), YM=[[130,ct],[208,m.yW],[290,m.yC],[322,m.yK],[334,yCv],[356,ANK]], ym=yr=>tab(YM,yr);
 const r=(k)=>Rr[k]>.05?Lr[k]/Rr[k]:1, FO=[[156,r('A')],[208,r('W')],[236,r('B')],[262,r('H')],[296,r('T')],[322,r('K')],[334,r('C')],[356,r('N')]], FI=[[292,1],[322,r('iK')],[334,r('iC')],[356,r('iN')]];
 const outer=FRO.map(([y,v])=>[v*SW*tab(FO,y)+(y>=262?legX:0),ym(y)]), inn=FRI.map(([y,v])=>[Math.max(.3,v*SW*tab(FI,y)+(y<300?Lr.iT-Rr.iT:0)+(y>=292?legX:0)),ym(y)]);
 outer[outer.length-1]=[xA+an+legX,ANK]; inn[inn.length-1]=[xA-an+legX,ANK];
 const ySh=Math.min(m.yA-3.5,ct-3+SD*1.55);
 const sideF=[[NW*.98,headCY+12*hs],[NW,ct-3],[lerp(NW,sh,.5),ct-3+SD*.5],[lerp(NW,sh,.88),ct-3+SD],[sh,ySh],[ch,m.yA],...outer.filter(p=>p[1]>m.yA+4)];
 const Sk=m.Sk, aw=D.aw, lyd=m.B.lyd??1, {TF,TB,KF,KB,BP}=D, yW=m.yW, yBel=m.yBel, yC=m.yC, yK=m.yK;
 const YMs=[[130,ct],[208,yW],[288,yC],[323,yK],[333,yCv],[356,ANK]], yms=yr=>tab(YMs,yr);
 const R=refD(), fac=(L,yr)=>tab(L,yr)*SW;
 const LB=[[170,D.Bc/R.Bc],[210,D.Bw/R.Bw],[254,D.Bh/R.Bh],[292,TB/R.TB],[323,KB/R.KB*(1+.06*(lyd-1))],[356,aw/R.aw]];
 const LF=[[170,D.Fc/R.Fc],[210,D.Fw/R.Fw],[254,D.Fh/R.Fh],[292,TF/R.TF],[323,KF/R.KF],[356,aw/R.aw]];
 const pSh=(Sk.posY-.575)*80+Sk.posOp*6, bA=(Sk.brzY-.43)*80+Sk.brzOp*6;
 const st=(y,ap,o)=>y>ap?ap+(y-ap)/(1+o*.6):y;
 const bulB=y=>{const yy=st(y-pSh,254,Sk.posOp);return Math.max(0,tab(PRF,yy,1)-tab(PRB,yy))}, bulF=y=>{const yy=st(y-bA,242,Sk.brzOp);return Math.max(0,tab(PRF,yy,2)-tab(PRFB,yy))};
 const kB=(BP-D.Bh)/(R.BP-R.Bh), kF=D.tum/R.tum;
 const backAt=yr=>{const base=yr>=200&&yr<=290?tab(PRB,yr):tab(PRF,yr,1);return base*fac(LB,yr)+bulB(yr)*kB*SW*Math.sqrt(fac(LB,yr)/fac(LB,254))-(Sk.ledz-.35)*5*bump(yr,214,20)};
 const frontAt=yr=>{const base=yr>=200&&yr<=290?tab(PRFB,yr):tab(PRF,yr,2);return base*fac(LF,yr)+bulF(yr)*kF*SW+Sk.pec*D.Fc*.24*(b=>b*b*(3-2*b))(Math.min(1,bump(yr,lerp(146,176,Sk.pecY),30)*1.6))};
 const ROWS=PRF.map(r=>r[0]), NB=NW*1.1, NF=NW*1.0, HH=m.F.hh*hs;
 const torsoB=ROWS.filter(y=>y<=286).map(y=>[-backAt(y),yms(y)]), legBr=ROWS.filter(y=>y>286).map(y=>[-backAt(y),yms(y)]);
 const nb=[-NB*1.2,ct-3], nk0=[-NB*.95,headCY+HH*.98]; gladz([nk0,nb,...torsoB,...legBr],8);
 {const up=[nk0,nb,...torsoB.filter(p=>p[1]<=yW)], n=up.length-1;
  if(n>2){for(let k=0;k<40;k++){const Q=up.map(p=>p[0]);for(let i=1;i<n;i++)up[i][0]=(Q[i-1]+Q[i+1])/2;}
   const y0=up[0][1], y1=up[n][1];for(let i=1;i<n;i++){const t=(up[i][1]-y0)/(y1-y0||1);up[i][0]-=(1.2+D.hunch*.45)*Math.sin(Math.PI*Math.min(1,t*1.15));}}}
 gladz([nk0,nb,...torsoB,...legBr],6);
 const torsoW=ROWS.filter(y=>y<=286).reverse().map(y=>[frontAt(y),yms(y)]).filter(p=>p[1]>ct+bh*.1);
 const legFr=ROWS.filter(y=>y>286).reverse().map(y=>[frontAt(y),yms(y)]);
 {const P0=[...torsoW,...legFr], y0=lerp(yW,yBel,.45), y1=lerp(yC,yK,.8), P=P0.filter(p=>p[1]>=y0-.01&&p[1]<=y1+.01).sort((a,b)=>a[1]-b[1]), H=[];
  for(const q of P){while(H.length>1){const a=H[H.length-2],b=H[H.length-1];if((b[1]-a[1])*(q[0]-a[0])-(b[0]-a[0])*(q[1]-a[1])>=0)H.pop();else break;}H.push(q);}
  if(H.length>1) for(const q of P){const x=ixy(H.map(h=>[h[0],h[1]]),q[1]);if(x>q[0])q[0]=x;}}
 const profB=[...torsoB,...legBr].sort((a,b)=>a[1]-b[1]);
 const profF=[...torsoW,[NF*1.15,ct]].sort((a,b)=>a[1]-b[1]);
 const profLF=legFr.slice().sort((a,b)=>a[1]-b[1]);
 return {sideF,outer,inn,profB,profF,profLF,w:y=>ixy(sideF,y),f:y=>ixy(profF,y),b:y=>-ixy(profB,y),legF:y=>ixy(profLF,y),legB:y=>-ixy(profB,y),outX:y=>ixy(outer,y),innX:y=>ixy(inn,y)};
}

// 12 wzorców kobiecej sylwetki (Propozycja 1 – Propozycja 12)
const SYLWETKI_K=[
 {n:'1. Bardzo szczupła',body:{ct:100,hy:178,wy:.45,sh:24.5,ch:23.5,wa:16.5,hp:26.5,tum:0,brzY:.48,brzOp:0,pos:.85,posY:.575,posOp:0,lw:11,udo:.84,udoP:.88,kol:.9,lyd:.9,kost:.88,lgap:1.2,arm:10,fr:8,nw:.88,nk:5.5,bsz:.25,btpl:'drobne',blift:0,klG:.9},profil:{biust:.85,bOpad:-.1,tulow:.92},dc:'none'},
 {n:'2. Szczupła klepsydra',body:{ct:100,hy:178,wy:.44,sh:26.5,ch:25.5,wa:17.5,hp:30.5,tum:.8,brzY:.54,brzOp:.08,pos:1.05,posY:.575,posOp:.02,lw:12.4,udo:.94,udoP:.96,kol:.95,lyd:.96,kost:.92,lgap:.6,arm:11.5,fr:8.4,nw:.94,nk:5.2,bsz:.42,btpl:'lezki',blift:.3,klG:.95},profil:{biust:.95,bOpad:0,tulow:.96},dc:'none'},
 {n:'3. Miękka, średnia',body:{ct:100,hy:177,wy:.44,sh:28,ch:28,wa:20.5,hp:33.5,tum:2.0,brzY:.52,brzOp:.18,pos:1.15,posY:.575,posOp:.05,lw:13.5,udo:1.0,udoP:1.02,kol:1.0,lyd:1.0,kost:.96,lgap:.2,arm:13,fr:8.8,nw:1.0,nk:5.0,bsz:.58,btpl:'kule',blift:.8,klG:1.0},profil:{biust:1.0,bOpad:.05,tulow:1.0},dc:'none'},
 {n:'4. Pełniejsza z brzuszkiem',body:{ct:99,hy:176,wy:.44,sh:29.5,ch:30.5,wa:23,hp:35.5,tum:3.6,brzY:.5,brzOp:.28,pos:1.3,posY:.575,posOp:.1,lw:14.6,udo:1.06,udoP:1.08,kol:1.05,lyd:1.05,kost:1.0,lgap:0,arm:14.6,fr:9.2,nw:1.06,nk:4.6,bsz:.72,btpl:'lezki',blift:1.4,klG:1.05},profil:{biust:1.08,bOpad:.15,tulow:1.04},dc:'soft'},
 {n:'5. Krągła, wysoki biust',body:{ct:99,hy:176,wy:.43,sh:30.5,ch:32,wa:25,hp:37,tum:4.8,brzY:.46,brzOp:.36,pos:1.5,posY:.565,posOp:.14,lw:15.4,udo:1.1,udoP:1.12,kol:1.08,lyd:1.08,kost:1.04,lgap:0,arm:15.8,fr:9.4,nw:1.1,nk:4.4,bsz:.82,btpl:'kule',blift:1.0,klG:1.08},profil:{biust:1.12,bOpad:.18,tulow:1.08},dc:'soft'},
 {n:'6. Pełna gruszka',body:{ct:99,hy:175,wy:.45,sh:30,ch:31.5,wa:24.5,hp:39,tum:5.4,brzY:.56,brzOp:.52,pos:1.68,posY:.595,posOp:.24,lw:16.2,udo:1.16,udoP:1.18,kol:1.12,lyd:1.12,kost:1.08,lgap:0,arm:15.8,fr:9.5,nw:1.1,nk:4.4,bsz:.9,btpl:'smukle',blift:2.2,klG:1.08},profil:{biust:1.16,bOpad:.32,tulow:1.1},dc:'round'},
 {n:'7. Puszysta, pełny brzuch',body:{ct:98,hy:175,wy:.44,sh:31.5,ch:33.5,wa:27,hp:38,tum:5.8,brzY:.52,brzOp:.44,pos:1.42,posY:.575,posOp:.18,lw:16.2,udo:1.14,udoP:1.16,kol:1.12,lyd:1.12,kost:1.08,lgap:0,arm:16.8,fr:9.8,nw:1.16,nk:4.2,bsz:.78,btpl:'rozchylone',blift:1.8,klG:1.1},profil:{biust:1.1,bOpad:.22,tulow:1.12},dc:'round'},
 {n:'8. Szerokie biodra i uda',body:{ct:98,hy:174,wy:.45,sh:32.5,ch:35,wa:28.5,hp:42,tum:6.8,brzY:.55,brzOp:.6,pos:1.92,posY:.595,posOp:.28,lw:17.5,udo:1.22,udoP:1.25,kol:1.18,lyd:1.18,kost:1.14,lgap:0,arm:18,fr:10,nw:1.2,nk:4.0,bsz:.92,btpl:'lezki',blift:2.4,klG:1.14},profil:{biust:1.18,bOpad:.3,tulow:1.16},dc:'round'},
 {n:'9. Duża, ciężki biust',body:{ct:98,hy:174,wy:.44,sh:33.5,ch:36,wa:30,hp:41.5,tum:7.4,brzY:.5,brzOp:.58,pos:1.78,posY:.585,posOp:.24,lw:17.8,udo:1.22,udoP:1.24,kol:1.18,lyd:1.18,kost:1.14,lgap:0,arm:18.6,fr:10.2,nw:1.24,nk:3.8,bsz:.98,btpl:'smukle',blift:2.6,klG:1.16},profil:{biust:1.24,bOpad:.36,tulow:1.18},dc:'heavy'},
 {n:'10. Bardzo pełna',body:{ct:97,hy:173,wy:.45,sh:34,ch:36.5,wa:31.5,hp:43,tum:8.4,brzY:.52,brzOp:.68,pos:1.9,posY:.59,posOp:.28,lw:18.5,udo:1.26,udoP:1.28,kol:1.22,lyd:1.22,kost:1.18,lgap:0,arm:19.4,fr:10.4,nw:1.28,nk:3.6,bsz:.96,btpl:'rozchylone',blift:2.5,klG:1.18},profil:{biust:1.22,bOpad:.34,tulow:1.22},dc:'heavy'},
 {n:'11. Tęga, masywna góra',body:{ct:97,hy:173,wy:.44,sh:35.5,ch:38.5,wa:33.5,hp:44.5,tum:9.4,brzY:.48,brzOp:.74,pos:2.0,posY:.585,posOp:.3,lw:19.4,udo:1.3,udoP:1.32,kol:1.24,lyd:1.25,kost:1.22,lgap:0,arm:20.8,fr:10.8,nw:1.34,nk:3.3,bsz:1.05,btpl:'kule',blift:2.2,klG:1.22},profil:{biust:1.26,bOpad:.3,tulow:1.26},dc:'heavy'},
 {n:'12. Najpełniejsza',body:{ct:96,hy:172,wy:.45,sh:36.5,ch:39.5,wa:35,hp:46.5,tum:10.6,brzY:.54,brzOp:.85,pos:2.15,posY:.6,posOp:.36,lw:20.6,udo:1.34,udoP:1.38,kol:1.28,lyd:1.3,kost:1.26,lgap:0,arm:22.2,fr:11,nw:1.4,nk:3.0,bsz:1.1,btpl:'smukle',blift:2.8,klG:1.24},profil:{biust:1.3,bOpad:.4,tulow:1.3},dc:'heavy'}
];

window.Cialo={model,front,side,headSide,ksztalt,PBUST,SYLWETKI_K,PROF,WZOR1};
})();
