'use strict';
/* ludziki-v63.js — ludziki, konie i zwierzęta na mapie (styl A, projekt: design/ludziki/, wybór Arka 23.12.2026).
 * Piksel grafiki = 2×2 piksele świata, jak w budynkach. Człowiek ma 11 pikseli wysokości, chód ma 4 klatki.
 * Każda klatka rysuje się raz do małego płótna (pamięć podręczna), potem tylko drawImage.
 * Kolory: zmienne --lu-* w theme.css. Nadpisuje little() i horseDraw() z render-1.js.
 * Ludziki.postac(c, x, stopy, a, faza): postać z gry (bohater, NPC, wróg) z cieniem;
 * Ludziki.zwierz(c, x, stopy, nazwa, klatka albo null, wLewo, skala), poswiata(), znacznik(). */
(() => {
let R0 = null;
const dane = () => R0 || (R0 = buduj(n => Kolor('--lu-' + n)));
function buduj(K) {
const SK=K('skora'),OL=K('obrys'),ST=K('stal'),STD=K('stal2'),WOOD=K('drewno');
const W=52,H=42,CX=24,BASE=38;
const dk=(c,k=.72)=>'#'+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(c.substr(i,2),16)*k)).toString(16).padStart(2,'0')).join('');
function grid(){const g=Array.from({length:H},()=>Array(W).fill(null));
 g.r=(x,y,w,h,c)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(g[j]&&i>=0&&i<W)g[j][i]=c};
 g.m=(x,y,m,p)=>m.forEach((s,j)=>[...s].forEach((c,i)=>{if(p[c])g.r(x+i,y+j,1,1,p[c])}));return g}
/* ── ludzie ── */
const L={
 giermek:{top:K('giermek-top'),legs:K('giermek-legs'),hair:K('giermek-hair')},
 dobromir:{top:K('dobromir-top'),legs:K('dobromir-legs'),hair:K('dobromir-hair'),helm:1,beard:K('dobromir-beard'),shield:1,w:'miecz',trim:K('dobromir-trim')},
 kupiec:{top:K('kupiec-top'),legs:K('kupiec-legs'),hair:K('kupiec-hair'),beard:K('kupiec-beard'),robe:1,collar:K('kupiec-collar'),pouch:1},
 jagna:{top:K('jagna-top'),legs:K('jagna-legs'),hair:K('jagna-hair'),dress:1,fryz:'luzne',trim:K('jagna-trim')},
 brunon:{top:K('brunon-top'),legs:K('brunon-legs'),hair:SK,bald:1,bare:1,big:1,w:'mlot',belt:K('brunon-belt')},
 ksiadz:{top:K('ksiadz-top'),legs:K('ksiadz-legs'),hair:K('ksiadz-hair'),robe:1,collar:K('ksiadz-collar')},
 marta:{top:K('marta-top'),legs:K('marta-legs'),hair:K('marta-hair'),dress:1,fryz:'chusta',chusta:K('kura-y'),fart:K('len'),niesie:'kosz',trim:K('marta-trim')},
 marysia:{top:K('marysia-top'),legs:K('marysia-legs'),hair:K('marysia-hair'),dress:1,fryz:'warkocz',wstazka:K('kupiec-top'),niesie:'kosz',trim:K('marysia-trim')},
 hanka:{top:K('hanka-top'),legs:K('hanka-legs'),hair:K('hanka-hair'),dress:1,fryz:'warkocz',wstazka:K('kura-y'),fart:K('bogna-hair'),trim:K('hanka-trim')},
 zosia:{top:K('zosia-top'),legs:K('zosia-legs'),hair:K('zosia-hair'),dress:1,fryz:'wianek',kwiat:K('kupiec-top'),trim:K('zosia-trim')},
 anna:{top:K('anna-top'),legs:K('anna-legs'),hair:K('anna-hair'),dress:1,fryz:'kok',trim:K('anna-trim')},
 bogna:{top:K('bogna-top'),legs:K('bogna-legs'),hair:K('bogna-hair'),dress:1,fryz:'chusta',chusta:K('bogna-hair'),fart:K('len'),kragla:1,trim:K('bogna-trim')},
 dorota:{top:K('dorota-top'),legs:K('dorota-legs'),hair:K('dorota-hair'),dress:1,fryz:'chusta',chusta:K('hanka-top'),fart:K('len'),kragla:1,niesie:'cebrzyk',trim:K('dorota-trim')},
 agata:{top:K('agata-top'),legs:K('agata-legs'),hair:K('agata-hair'),dress:1,fryz:'kok',niesie:'recznik',trim:K('agata-trim')},
 kasia:{top:K('kasia-top'),legs:K('kasia-legs'),hair:K('kasia-hair'),dress:1,fryz:'luzne',trim:K('kasia-trim')},
 ewa:{top:K('ewa-top'),legs:K('ewa-legs'),hair:K('ewa-hair'),dress:1,fryz:'warkocz',niesie:'cebrzyk',trim:K('ewa-trim')},
 mira:{top:K('roch-legs'),legs:K('ewa-legs'),hair:K('bogdan-hair'),dress:1,fryz:'chusta',chusta:K('mieszczanin-top'),trim:K('mieszczanin-top')},
 gniewosz:{top:K('gniewosz-top'),legs:K('gniewosz-legs'),hair:K('gniewosz-hair'),beard:K('gniewosz-beard'),sleeve:K('gniewosz-sleeve'),apron:1},
 bartosz:{top:K('bartosz-top'),legs:K('bartosz-legs'),hair:K('bartosz-hair'),cap:K('bartosz-cap'),beard:K('bartosz-beard'),sleeve:K('bartosz-sleeve')},
 stach:{top:K('stach-top'),legs:K('stach-legs'),hair:K('stach-hair'),cap:K('stach-cap'),beard:K('stach-beard')},
 olek:{top:K('olek-top'),legs:K('olek-legs'),hair:K('olek-hair')},
 jakub:{top:K('jakub-top'),legs:K('jakub-legs'),hair:K('jakub-hair'),beard:K('jakub-beard'),sleeve:K('jakub-sleeve'),apron:1},
 bogdan:{top:K('bogdan-top'),legs:K('bogdan-legs'),hair:K('bogdan-hair'),beard:K('bogdan-beard'),vest:K('bogdan-vest')},
 roch:{top:K('roch-top'),legs:K('roch-legs'),hair:K('roch-hair'),cap:K('roch-cap'),beard:K('roch-beard')},
 janek:{top:K('janek-top'),legs:K('janek-legs'),hair:K('janek-hair'),long:1},
 wojtek:{top:K('wojtek-top'),legs:K('wojtek-legs'),hair:K('wojtek-hair')},
 pasterz:{top:K('pasterz-top'),legs:K('pasterz-legs'),hair:K('pasterz-hair'),cap:K('pasterz-cap'),beard:K('pasterz-beard'),long:1,w:'kij'},
 straznik:{top:K('straznik-top'),legs:K('straznik-legs'),hair:K('straznik-hair'),helm:1,trim:K('straznik-trim'),w:'wlocznia'},
 chlop:{top:K('chlop-top'),legs:K('chlop-legs'),hair:K('chlop-hair')},
 mieszczanin:{top:K('mieszczanin-top'),legs:K('mieszczanin-legs'),hair:K('mieszczanin-hair'),cap:K('mieszczanin-cap')},
 kolek:{top:K('kolek-top'),legs:K('kolek-legs'),hair:K('kolek-hair'),beard:K('kolek-beard'),sleeve:K('kolek-sleeve'),vest:K('kolek-vest'),w:'palka'},
 pniak:{top:K('pniak-top'),legs:K('pniak-legs'),hair:SK,bald:1,beard:K('pniak-beard'),sleeve:K('pniak-sleeve'),apron:1,w:'siekiera'},
 szczurek:{top:K('szczurek-top'),legs:K('szczurek-legs'),hair:K('szczurek-hair'),cap:K('szczurek-cap'),sleeve:K('szczurek-sleeve'),w:'kord'},
 dlugi:{top:K('dlugi-top'),legs:K('dlugi-legs'),hair:K('dlugi-hair'),cap:K('dlugi-cap'),sleeve:K('dlugi-sleeve'),long:1,w:'wlocznia'},
 koscielny:{top:K('koscielny-top'),legs:K('koscielny-legs'),hair:K('koscielny-hair'),hood:K('koscielny-hood'),robe:1,sleeve:K('koscielny-sleeve'),rope:1,w:'buzdygan'},
 /* Zbóje z Kruczego Jaru (bandy-v66.js, wzór: design/wrogowie/banda-lesna/): czarna chusta (collar, hood) = znak bandy */
 jar_wyrostek:{top:K('jar-szary'),legs:K('jar-spodnie'),hair:SK,bald:1,collar:K('jar-chusta'),rope:1,w:'noz'},
 jar_przybleda:{top:K('jar-braz'),legs:K('jar-spodnie'),hair:K('jar-siwy'),beard:K('jar-siwy'),hood:K('jar-chusta'),long:1,rope:1,w:'kij'},
 jar_procarz:{top:K('jar-zielen'),legs:K('jar-spodnie'),hair:K('jar-ciemny'),beard:K('jar-chusta'),hood:K('jar-kaptur'),collar:K('jar-chusta'),w:'proca'},
 jar_zlodziejka:{top:K('jar-skora'),legs:K('jar-spodnie'),hair:K('jar-ciemny'),collar:K('jar-chusta'),sleeve:K('jar-szary2'),pouch:1,w:'kord'},
 jar_drwal:{top:K('jar-szary2'),legs:K('jar-spodnie'),hair:K('jar-rudy'),beard:K('jar-rudy'),vest:K('jar-skora'),opaska:K('jar-chusta'),w:'siekiera'},
 jar_mlocarz:{top:K('jar-szary'),legs:K('jar-spodnie'),hair:K('jar-szatyn'),collar:K('jar-chusta'),vest:K('jar-skora'),rope:1,w:'cep'},
 jar_osilek:{top:K('jar-skora'),legs:K('jar-spodnie'),hair:SK,bald:1,bare:1,big:1,blacha:K('jar-chusta'),belt:K('jar-pas'),tarcza:K('jar-deska'),w:'palka'},
 jar_klusownik:{top:K('jar-zielen'),legs:K('jar-spodnie'),hair:K('jar-ciemny'),beard:K('jar-ciemny'),hood:K('jar-chusta'),collar:K('jar-futro'),w:'wlocznia'},
 jar_dezerter:{top:K('jar-granat'),legs:K('jar-spodnie'),hair:K('jar-ciemny'),collar:K('jar-chusta'),tarcza:K('jar-deska'),w:'miecz'},
 jar_herszt:{top:K('jar-plaszcz'),legs:K('jar-spodnie'),hair:K('jar-siwy'),beard:K('jar-siwy'),collar:K('jar-chusta'),opaska:K('jar-chusta'),long:1,w:'topor'}};
function weapon(r,k,x,y,side){ /* x,y = dłoń */
 if(k==='miecz'){r(x,y-1,1,1,K('zloto'));for(let i=0;i<5;i++)r(x+(side?i>>1:0),y+i,1,1,K('klinga'))}
 if(k==='kord'){r(x,y,1,1,WOOD);r(x+1,y-1,1,1,K('klinga'));r(x+2,y-2,1,1,K('klinga'));r(x+2,y-3,1,1,K('klinga-jasna'))}
 if(k==='kij')r(x,y-6,1,10,WOOD);
 if(k==='palka'){r(x,y,1,1,WOOD);r(x,y-1,1,1,WOOD);r(x,y-4,2,3,K('palka'));r(x,y-3,2,1,STD)}
 if(k==='siekiera'){r(x,y-5,1,7,WOOD);r(x+1,y-5,2,2,ST);r(x+2,y-3,1,1,ST)}
 if(k==='wlocznia'){r(x,y-9,1,13,WOOD);r(x,y-11,1,2,K('grot'))}
 if(k==='noz'){r(x,y,1,1,WOOD);r(x+1,y,1,1,K('klinga'));r(x+2,y-(side?0:1),1,1,K('klinga-jasna'))}
 if(k==='proca'){r(x,y,1,3,WOOD);r(x+1,y+1,1,2,WOOD);r(x,y+3,2,1,ST)}
 if(k==='cep'){r(x,y-6,1,9,WOOD);r(x+1,y-6,1,1,STD);r(x+2,y-5,1,4,K('palka'))}
 if(k==='topor'){r(x,y-7,1,10,WOOD);r(x+1,y-7,2,3,ST);r(x+3,y-8,1,5,K('klinga-jasna'))}
 if(k==='buzdygan'){r(x,y-3,1,4,WOOD);r(x-1,y-5,3,2,STD);r(x,y-6,1,1,ST);r(x,y-4,1,1,ST)}
}
/* Młot Brunona (v84.1): trzymany oburącz skosem przed ciałem, jak na karcie; nasada przy prawej ręce, obuch nad lewym barkiem */
function mlot(r,dir,cx,y){
 const Y=y,haft=(x,y,n)=>{for(let i=0;i<n;i++){r(cx+x+i,Y+y-i+1,1,1,WOOD);r(cx+x+i,Y+y-i,1,1,K('sznur'))}},obuch=(a,b)=>{r(cx+a,y+b,4,3,STD);r(cx+a,y+b,4,1,ST)};
 if(dir==='up'){r(cx-4,y-1,1,2,WOOD);r(cx-5,y-2,1,2,WOOD);obuch(-7,-5);r(cx+3,y+3,1,1,SK);r(cx+4,y+4,1,1,WOOD);return}
 if(dir==='side'){haft(-2,5,8);obuch(4,-5);r(cx,y+3,1,1,SK);r(cx+3,y,1,1,SK);return}
 haft(-4,4,3);haft(-1,2,2);haft(1,1,4);obuch(3,-5);r(cx-3,y+3,1,1,SK);r(cx+2,y,1,1,SK);
}
/* Kobiety (v84.1, wybór Arka 24.12.2026): koszula, gorset, rozszerzana spódnica, własna fryzura i rzecz w dłoni.
 * fryz: luzne | warkocz | kok | chusta | wianek; niesie: kosz | cebrzyk | recznik; kragla = szersza sylwetka. */
function kobieta(c,dir,f){
 const g=grid(),r=g.r,cx=CX,krok=f%2,bob=krok?-1:0,tyl=dir==='up',bok=dir==='side',G=c.kragla?1:0;
 const by=BASE-8+bob,hy=by-3,hx=cx-1,L=hx-1,P=hx+3,kosz=K('jagna-trim'),gors=dk(c.top,.62),sp=c.top,sp2=dk(sp,.78),h=c.hair,h2=dk(h,.8),buja=f===1?1:f===3?-1:0;
 // spódnica: cztery rzędy, dół faluje przy kroku
 const sz=bok?[3,3,4,5]:[3+G*2,5,5+G*2,7],lewo=bok?[1,1,2,2]:sz.map(n=>n>>1);
 r(cx-1+(buja>0?1:0),BASE-1,1,1,OL);r(cx+1-(buja<0?1:0),BASE-1,1,1,OL);
 for(let i=0;i<4;i++){const y=by+3+i-(i===3?bob:0),x=cx-lewo[i]+(i===3?buja:0);
  if(i===3&&bob)r(cx-lewo[2],y-1,sz[2],1,sp);
  r(x,y,sz[i],1,sp);r(x,y,1,1,sp2);
  if(i===3)for(let k=0;k<sz[i];k+=2)r(x+k,y,1,1,sp2)}
 if(c.fart){if(tyl){r(cx-1,by+2,3,1,c.fart);r(cx,by+3,1,2,c.fart)}else r(bok?cx+1:cx-1,by+3,bok?1:3,3,c.fart)}
 // góra: ramiona, gorset, talia
 if(bok){r(cx-1,by,2,3,gors);r(cx-1,by,2,1,kosz);r(cx,by+1,1,1,kosz);r(cx+1,by+2,1,1,SK);if(G)r(cx-2,by+1,1,2,gors)}
 else{r(cx-1-G,by,3+G*2,3,gors);r(cx-2-G,by,5+G*2,1,kosz);r(cx-2-G,by+1,1,1,kosz);r(cx+2+G,by+1,1,1,kosz);if(!tyl){r(cx,by,1,1,SK);r(cx,by+2,1,1,SK)}}
 // głowa i włosy
 const wl=c.fryz==='chusta'?c.chusta:h,wl2=dk(wl,.82);
 r(hx,hy,3,3,tyl?wl:SK);r(hx,hy,3,1,wl);
 if(bok){r(hx,hy,1,3,wl);r(hx+2,hy+1,1,1,OL)}else if(!tyl){r(hx,hy+1,1,1,OL);r(hx+2,hy+1,1,1,OL)}
 r(hx,hy-1,bok&&c.fryz!=='chusta'?2:3,1,wl);
 if(c.fryz==='chusta'){r(L,hy,1,3,wl);if(!bok)r(P,hy,1,3,wl);r(hx+1,by,1,1,tyl?wl:wl2);if(tyl)r(hx,hy+2,3,1,wl2)}
 if(c.fryz==='luzne'){if(tyl){r(hx,by,3,2,h);r(L,hy+1,1,3,h);r(P,hy+1,1,3,h);r(cx,hy+2,1,3,h2)}
  else{r(L,hy,1,5,h);r(L,hy+4,1,1,h2);if(bok)r(hx,by,1,2,h);else{r(P,hy,1,5,h);r(P,hy+4,1,1,h2)}}}
 if(c.fryz==='warkocz'){const x=tyl?cx:bok?L:P,q=bok&&krok?1:0;if(!tyl)r(L,hy+1,1,bok?1:2,h);
  for(let i=0;i<4;i++)r(x-(i>1?q:0),hy+2+i,1,1,i%2?h2:h);r(x-q,hy+6,1,1,c.wstazka||kosz)}
 if(c.fryz==='kok')bok?r(L,hy-1,2,2,h2):r(cx,hy-2,1,1,h2);
 if(c.fryz==='wianek'){if(tyl)r(hx,by,3,1,h);else{r(L,hy+1,1,3,h);if(!bok)r(P,hy+1,1,3,h)}
  for(let i=0;i<3;i++)r(hx+i,hy-1,1,1,i%2?K('sojka-k'):c.kwiat);r(L,hy,1,1,c.kwiat);if(!bok)r(P,hy,1,1,c.kwiat)}
 const nx=bok?cx+2:cx+3+G,ny=by+2;
 if(c.niesie==='kosz'&&!tyl){r(nx,ny,1,1,WOOD);r(nx-1,ny+1,3,2,K('juki'));r(nx-1,ny+1,3,1,K('marysia-top'))}
 if(c.niesie==='cebrzyk'&&!tyl){r(nx-1,ny+1,3,3,WOOD);r(nx-1,ny+1,3,1,K('sojka-b'));r(nx-1,ny+3,3,1,STD)}
 if(c.niesie==='recznik')r(bok?cx-1:cx-2,by,1,3,kosz);
 return g}
/* dir: down/up/side, f 0..3, rider: bez nóg; g i (cx,base) można podać z zewnątrz */
function person(c,dir,f,o={}){
 if(c.dress&&!o.rider)return kobieta(c,dir,f);
 const g=o.g||grid(),r=g.r,cx=o.cx??CX,base=o.base??BASE,rider=o.rider,step=f%2,bob=step&&!rider?-1:0,side=dir==='side',back=dir==='up';
 const BW=c.big?5:3,bh=c.big?5:4,lh=rider?0:4,bw=side?(c.big?5:2):BW,bx=cx-(bw>>1),ly=base-lh,by=ly-bh+bob,hx=cx-1,hy=by-3,sl=c.bare?SK:c.sleeve||(c.helm?STD:dk(c.top,.82));
 const swing=f===1?1:f===3?-1:0;
 if(!rider){
  const l2=dk(c.legs,.7);
  if(side&&c.big){const q=step?2:0;r(cx-1-q,ly+bob,2,4-bob,l2);r(cx-1-q,ly+3,2,1,OL);r(cx+(step?1:0),ly+bob,2,4-bob,c.legs);r(cx+(step?1:0),ly+3,3,1,OL);if(step)r(cx-1,ly+bob,2,1,c.legs)}
  else if(side){if(step){r(cx-1,ly+bob,1,3,l2);r(cx-2,ly+2,1,1,l2);r(cx-2,ly+3,1,1,OL);r(cx,ly+bob,1,3,c.legs);r(cx+1,ly+2,1,1,c.legs);r(cx+1,ly+3,1,1,OL)}
   else{r(cx-1,ly,1,4,l2);r(cx,ly,1,4,c.legs);r(cx,ly+3,1,1,OL)}}
  else{const a=bx,b=bx+bw-1,w=c.big?2:1;r(a,ly+bob,w,4-bob-(f===1?1:0),c.legs);r(b-w+1,ly+bob,w,4-bob-(f===3?1:0),c.legs);r(a,ly+3-(f===1?1:0),w,1,OL);r(b-w+1,ly+3-(f===3?1:0),w,1,OL)}}
 r(bx,by,bw,bh,c.top);
 if(!rider&&(c.dress||c.robe||c.long)){const n=c.long?1:3;r(bx,by+bh,bw,n,c.top);if(c.dress||c.robe)r(bx-(side?0:c.dress?1:0),by+bh+1,bw+(side?1:c.dress?2:0),2,c.dress?c.top:dk(c.top,.88))}
 if(c.trim){if(c.dress){if(!back)r(cx,by+1,1,3,c.trim)}else{r(bx,by+bh-1,bw,1,c.trim);if(!back)r(cx,by+1,1,1,c.trim)}}
 else if(c.rope)r(bx,by+bh-1,bw,1,K('sznur'));
 else if(!c.dress&&!c.robe)r(bx,by+bh-1,bw,1,c.belt||dk(c.top,.55));
 if(c.collar)r(bx,by,bw,1,c.collar);
 if(c.vest&&!back)r(side?cx:cx,by,1,bh-1,c.vest);
 if(c.apron&&!back&&!rider){r(cx-(side?0:1),by,1,1,K('len'));if(!side)r(cx+1,by,1,1,K('len'));r(bx,by+bh,bw,2,c.top)}
 if(c.big&&!back){r(bx,by+(c.blacha?0:1),bw,1,c.blacha||ST);r(bx,by+bh-1,bw,1,c.belt)}
 /* ręce */
 let hxr,hyr=by+bh-1;
 if(side&&c.big){r(cx-2,by,4,1,K('skora-ciemna'));r(cx-1,by+1,2,3,SK);if(c.w!=='mlot')r(cx+1,by+1,1,2,OL);r(cx-1+swing,by+3,2,2,SK);r(cx-1,by+1,1,1,K('skora-jasna'));hxr=cx+3;hyr=by+3;r(cx+1,by+3,2,1,SK)}
 else if(side){const ax=cx+(rider?0:0);hxr=ax+1+(rider?1:swing>0?1:0);r(ax,by+1,1,2,sl);if(rider){r(ax+1,by+2,1,1,sl);r(ax+2,by+2,1,1,SK);hxr=ax+2;hyr=by+2}else r(ax+swing,by+3,1,1,SK)}
 else{r(bx-1,by,1,bh-1,sl);r(bx+bw,by,1,bh-1,sl);r(bx-1,by+bh-1-(swing>0?1:0),1,1,SK);r(bx+bw,by+bh-1-(swing<0?1:0),1,1,SK);if(c.big){r(bx-1,by,1,1,SK);r(bx+bw,by,1,1,SK)}hxr=bx+bw+(c.w==='wlocznia'||c.w==='siekiera'||c.w==='cep'||c.w==='topor'?1:0)}
 /* głowa */
 r(hx,hy,3,3,back&&!c.bald?c.hair:SK);
 if(!c.bald)r(hx,hy,3,1,c.hair);else r(hx+(side?1:1),hy,1,1,K('skora-jasna'));
 if(c.dress){r(hx,hy,1,4,c.hair);if(!side)r(hx+2,hy,1,4,c.hair)}else if(side&&!c.bald)r(hx,hy,1,2,c.hair);
 if(!back){if(side)r(hx+2,hy+1,1,1,OL);else{r(hx,hy+1,1,1,OL);r(hx+2,hy+1,1,1,OL)}}
 if(c.beard&&!back){r(hx+(side?1:0),hy+2,side?2:3,1,c.beard);if(c.helm)r(hx+1,hy+3,side?2:1,1,c.beard)}
 if(c.helm){r(hx,hy,3,1,STD);r(hx,hy-1,3,1,ST);r(hx+1,hy-2,1,1,ST);r(hx+(side?1:0),hy-1,1,1,K('blask'));if(back)r(hx,hy+1,3,2,STD);else if(side)r(hx,hy+1,1,2,STD)}
 if(c.opaska)r(hx,hy+(back?1:0),3,1,c.opaska);
 if(c.opaska&&!back)r(hx,hy-1,3,1,c.hair);
 if(c.cap){r(hx,hy-1,3,1,c.cap);r(hx,hy,3,1,dk(c.cap,.85));if(back)r(hx,hy+1,3,1,c.cap)}
 if(c.hood){r(hx,hy-1,3,1,c.hood);r(hx,hy,3,1,c.hood);if(back)r(hx,hy,3,3,c.hood);else{r(hx-(side?0:1),hy,1,3,c.hood);if(!side)r(hx+3,hy,1,3,c.hood)}}
 if(c.w==='mlot'&&!o.bezBroni)mlot(r,dir,cx,by);
 else if(c.w&&!o.bezBroni)weapon(r,c.w,hxr,hyr,side);
 if(c.shield){if(back){r(cx-2,by,5,4,K('granat'));r(cx-2,by+1,5,2,K('zloto'));r(cx-1,by+1,3,2,K('granat'));r(cx,by+1,1,2,K('krzyz'))}
  else{const x=side?bx-2:bx-4,y=by+(rider?1:1);r(x+1,y,2,4,K('granat'));r(x,y+1,4,2,K('granat'));r(x+1,y+1,2,2,K('zloto'));r(x+1,y+1,1,1,K('guz'))}}
 if(c.tarcza&&!back){const x=side?bx-1:bx-3,y=by+1;r(x,y,3,4,c.tarcza);r(x,y,3,1,STD);r(x+1,y+2,1,1,STD)}
 if(c.pouch&&!back)r(bx+(side?1:0),by+3,1,2,K('sakiewka'));
 return g}
/* ── koń ── */
const POZY=[[[0,-1,-1,-2,-2],[0,0,1,1,1],[0,1,1,1,2],[0,0,0,-1,-1]],
 [[0,-1,0,-1,null],[0,0,0,0,0],[0,0,0,0,0],[0,1,1,0,null]],
 [[0,0,1,1,1],[0,-1,-1,-2,-2],[0,0,0,-1,-1],[0,1,1,1,2]],
 [[0,0,0,0,0],[0,-1,0,-1,null],[0,1,1,0,null],[0,0,0,0,0]]];
const COAT={
 chaber:{a:K('chaber-a'),c:K('chaber-c'),b:K('chaber-b'),h:K('chaber-h'),t:K('chaber-t'),o:OL,n:K('chaber-n'),k:K('chaber-k')},
 kary:{a:K('kary-a'),c:K('kary-c'),b:K('kary-b'),h:K('kary-h'),t:K('kary-t'),o:K('kary-o'),n:K('kary-n'),k:K('kary-k')},
 gniady:{a:K('gniady-a'),c:K('gniady-c'),b:K('gniady-b'),h:K('gniady-h'),t:K('gniady-t'),o:OL,n:K('gniady-n'),k:K('gniady-k')},
 siwy:{a:K('siwy-a'),c:K('siwy-c'),b:K('siwy-b'),h:K('siwy-h'),t:K('siwy-t'),o:OL,n:K('siwy-n'),k:K('siwy-k')},
 kasztan:{a:K('kasztan-a'),c:K('kasztan-c'),b:K('kasztan-b'),h:K('kasztan-h'),t:K('kasztan-t'),o:OL,n:K('kasztan-n'),k:K('kasztan-k')},
 bulany:{a:K('bulany-a'),c:K('bulany-c'),b:K('bulany-b'),h:K('bulany-h'),t:K('bulany-t'),o:OL,n:K('bulany-n'),k:K('bulany-k')}};
function horseFB(coat,dir,f,o={}){
 const g=grid(),r=g.r,p=COAT[coat],x=CX-2,y=BASE-13,b=f%2?-1:0,up=dir==='up',c=o.jezdziec;
 const l=(X,lift,col)=>{r(X,BASE-5+b,1,5-lift-b,col);r(X,BASE-1-lift,1,1,p.k)};
 const nogi=()=>{if(!c)return;for(const X of [x,x+4]){r(X,y+3+b,1,3,c.legs);r(X,y+6+b,1,1,OL)}};
 if(!up){
  l(x,f===3?1:0,p.b);l(x+4,f===1?1:0,p.b);
  if(c)person(c,'down',0,{g,cx:x+2,base:y+3+b,rider:1,bezBroni:1});
  r(x,y+3+b,5,6,p.b);r(x+1,y+7+b,3,2,p.a);nogi();
  if(o.tobol){r(x-1,y+4+b,1,5,K('juki'));r(x+5,y+4+b,1,5,K('juki'))}
  l(x+1,f===1?1:0,p.a);l(x+3,f===3?1:0,p.a);
  const hy=y+(c?1:-2)+b;r(x+1,hy+1,3,6,p.a);r(x+1,hy,1,1,p.a);r(x+3,hy,1,1,p.a);r(x+2,hy,1,2,p.h);r(x+2,hy+2,1,3,p.c);r(x+1,hy+2,1,1,OL);r(x+3,hy+2,1,1,OL);r(x+1,hy+5,3,2,p.n);r(x+1,hy+4,1,1,K('rzemien'));r(x+3,hy+4,1,1,K('rzemien'))
 }else{
  l(x+1,f===1?1:0,p.b);l(x+3,f===3?1:0,p.b);
  if(!c){r(x+1,y-2+b,3,5,p.a);r(x+1,y-3+b,1,1,p.a);r(x+3,y-3+b,1,1,p.a);r(x+2,y-2+b,1,5,p.h)}
  r(x,y+3+b,5,6,p.a);r(x+1,y+2+b,3,1,K('rzemien'));r(x,y+3+b,5,1,p.c);
  if(c)person(c,'up',0,{g,cx:x+2,base:y+3+b,rider:1,bezBroni:1});nogi();
  if(o.tobol){r(x-1,y+4+b,2,5,K('juki'));r(x+4,y+4+b,2,5,K('juki'));r(x-1,y+4+b,2,1,K('derka'));r(x+4,y+4+b,2,1,K('derka'))}
  l(x,f===3?1:0,p.a);l(x+4,f===1?1:0,p.a);
  r(x+2,y+4+b,1,2,p.t);r(x+1+(f===1?1:0),y+6+b,2,4,p.t);r(x+2,y+10+b,1,1,p.t)
 }
 return g}
/* ── v81: trzy rodzaje koni (design/konie/): kadłub, nogi, czaprak. nogi: [tył bliższa, tył dalsza, przód dalsza, przód bliższa] ── */
const TYP={
 zwykly:{masc:'kasztan',gb:6,nogi:[2,4,11,13],L:5,cz:K('czaprak-zwykly'),lam:K('lamowka-zwykly'),
  m:["................h...","...............haa..","..............hhaoa.",".............hhaaaaa","............hhaaa.nn","...........hhaaa....",".taccccccccaaaa.....","ttaaaaaaaaaaaaa.....","t.aaaaaaaaaaaaa.....","t.aaaaaaaaaaaab.....","t..bbbbbbbbbaa......"],og:[17,2]},
 wytrwaly:{masc:'bulany',gb:7,nogi:[2,4,11,13],L:6,cz:K('czaprak-wytrwaly'),lam:K('lamowka-wytrwaly'),czarneNogi:1,juki:1,
  m:["...............h....","..............haa...",".............hhaca..","............hhaaoaa.","...........hhaaaaaca","..........hhhaaa.nn.","..........hhaaa.....",".ttccccccccaaaa.....","tthaaaaaaaaaaaa.....","tt.aaaaaaaaaaaa.....","tt.aaabbbbbaaab.....","t..aa......baa......"],og:[16,3]},
 bojowy:{masc:'chaber',gb:7,nogi:[3,5,13,15],L:5,gruba:1,cz:K('czaprak-bojowy'),lam:K('lamowka-bojowy'),pas:1,
  m:["................h.h...","...............haaa...",".............hhhaaca..","............hhhaaaoaa.","...........hhhaaaaaaca","..........hhhhaaaa.ann","..........hhhaaaaa..n.","..tccccccchhaaaaa.....",".ttaaaaaaaaaaaaaac....","tthaaaaaaaaaaaaaac....","tt.aaaaaaaaaaaaaac....","tt.aaaaaaaaaaaaaa.....","t..aabbbbbbbaaab......"],og:[18,3]}};
function konTyp(typ,f,o={}){
 const T=TYP[typ],g=grid(),r=g.r,p=COAT[o.masc||T.masc],x0=CX-10,bob=f%2&&!o.stoi?-1:0,y0=BASE-T.L-T.m.length+bob,zero=[0,0,0,0,0];
 const leg=(ax,q,near)=>{const col=near?p.a:p.b;if(bob)r(x0+ax,BASE-T.L-1,2,1,col);
  const d=T.L>5?[0,...q]:q,n=d.length;
  d.forEach((v,i)=>{if(v===null)return;const e=n-1-i;r(x0+ax+v,BASE-n+i,i<n-3||(T.gruba&&e!==1)?2:1,1,e===0?p.k:T.czarneNogi&&e<3?p.h:e===1&&near?p.c:col)})};
 const pz=o.stoi?[zero,zero,zero,zero]:POZY[f],[tb,td,pd,pb]=T.nogi;
 leg(td,pz[1],0);leg(pd,pz[3],0);g.m(x0,y0,T.m,p);leg(tb,pz[0],1);leg(pb,pz[2],1);
 if(o.siodlo===false)return g;
 const y=y0+T.gb,[ox,oy]=T.og;
 r(x0+6,y,5,4,T.cz);r(x0+6,y+3,5,1,T.lam);r(x0+6,y-1,5,1,K('rzemien'));r(x0+6,y-2,1,1,K('siodlo'));r(x0+10,y-2,1,1,K('siodlo'));
 r(x0+ox,y0+oy,1,3,K('rzemien'));
 if(T.juki){r(x0+3,y,3,4,K('juki'));r(x0+3,y,3,1,K('juki-jasne'));r(x0+3,y-2,3,2,K('derka'));r(x0+4,y-2,1,2,K('derka-rzemien'))}
 if(o.tobol){r(x0+1,y-2,4,6,K('juki'));r(x0+1,y-2,4,1,K('juki-jasne'));r(x0+1,y-4,4,2,K('derka'));r(x0+2,y-4,1,8,K('derka-rzemien'))}
 if(T.pas){r(x0+11,y+2,6,1,K('rzemien'));r(x0+14,y+2,1,1,T.lam);r(x0+6,y-3,1,1,K('siodlo'))}
 if(!o.jezdziec)r(x0+8,y+4,1,2,ST);
 else{const c=o.jezdziec,q=y-7;person(c,'side',0,{g,cx:x0+9,base:q+6,rider:1,bezBroni:1});
  r(x0+8,q+6,2,1,c.legs);r(x0+9,q+7,2,3,c.legs);r(x0+9,q+10,1,2,c.legs);r(x0+9,q+12,2,1,OL);r(x0+11,q+4,3,1,K('siodlo'))}
 return g}
function konTypFB(typ,dir,f,o={}){
 const T=TYP[typ],g=horseFB(o.masc||T.masc,dir,f,o),r=g.r,p=COAT[o.masc||T.masc],x=CX-2,y=BASE-13+(f%2?-1:0);
 if(T.gruba){r(x-1,y+4,1,4,p.b);r(x+5,y+4,1,4,p.b)}
 if(o.siodlo===false)return g;
 if(!o.tobol){r(x-1,y+4,1,3,T.cz);r(x+5,y+4,1,3,T.cz);r(x-1,y+6,1,1,T.lam);r(x+5,y+6,1,1,T.lam)}
 return g}
/* ── zwierzęta: kadłub + cztery nogi [x, bliższa?], długość nogi, grubość ── */
const Z={
 wilk:{m:["............h.h...","............haa...","...........hhaoaan","..........hhaacccc","...hhhhhhhhaac....","..haaaaaaaaaac....","hhaaaaaaaacc......","h..aac..caaa......"],p:{a:K('wilk-a'),h:K('wilk-h'),c:K('wilk-c'),o:K('wilk-o'),n:K('wilk-n')},n:[[3,1],[5,0],[9,0],[11,1]],l:3},
 wadera:{m:["............h.h...","............aaa...","...........aaaoaan","..........aaaacccc","...aaaaaaaaaac....","..haaaaaaaaaac....","hhaaaaaaaacc......","h..aac..caaa......"],p:{a:K('wadera-a'),h:K('wadera-h'),c:K('wadera-c'),o:K('wadera-o'),n:K('wadera-n')},n:[[3,1],[5,0],[9,0],[11,1]],l:3},
 basior:{m:[".............h..h...",".............hhaa...","............hhaoaa..","..........hhhhaaaaan",".........hhhhhaacwr.","...hhhhhhhhhhhac....","..haaaaahhhhhha.....","hhhaaaaaaahhhhc.....","hh.aaahhhaahhh......","h..aaa....aaaa......"],p:{a:K('basior-a'),h:K('basior-h'),c:K('basior-c'),o:K('basior-o'),n:K('basior-n'),r:K('basior-r'),w:K('basior-w')},n:[[3,1],[6,0],[9,0],[12,1]],l:3,g:2},
 pies:{m:["b........hh.","b.......haoa","bb.....aaacn",".aaaaaaaacc.",".aaaaaaaa...",".aacccaaa..."],p:{a:K('pies-a'),h:K('pies-h'),b:K('pies-b'),c:K('pies-c'),o:OL,n:K('pies-n')},n:[[1,1],[3,0],[6,0],[8,1]],l:3},
 dzik:{m:[".....hhhhh....","...hhhhhhhhh..","t.haaaahhhhah.",".thaaaaahhaaoa.","..aaaaaaaaaaaan","..aaaaaaaaaaawn","..aabbbbbaaaa..","...ab....aab..."],p:{a:K('dzik-a'),h:K('dzik-h'),t:K('dzik-t'),b:K('dzik-b'),o:K('dzik-o'),n:K('dzik-n'),w:K('dzik-w')},n:[[3,1],[5,0],[9,0],[11,1]],l:2},
 jelen:{m:["..........r..r.r.","..........r.rr.r.","..........rrr.rr.","............rrr..","............aar..","...........aaaoa.","............aaaan","...........aaac..","..........aaaa...",".aaaaaaaaaaaaa...","ccaaaaaaaaaaaa...",".aaaaaaaaaaaaa...","..aaaaaaaaaac....","..aabccccccaa...."],p:{a:K('jelen-a'),b:K('jelen-b'),c:K('jelen-c'),r:K('jelen-r'),o:OL,n:K('jelen-n')},n:[[2,1],[4,0],[10,0],[12,1]],l:6},
 lania:{m:["..........a.a..","..........aaa..","..........aaoa.","..........aaaan","..........aac..",".........aaa...",".aaaaaaaaaaa...","ccaaaaaaaaaa...","..aaaaaaaaaa...","..aaccccccaa..."],p:{a:K('lania-a'),c:K('lania-c'),o:OL,n:K('lania-n')},n:[[2,1],[4,0],[9,0],[11,1]],l:5},
 niedzwiedz:{m:["..............h..h","........hhhhhaaaa.","....hhhhaaaaaaaoa.","..hhaaaaaaaaaaaccn",".haaaaaaaaaaaaacc.",".aaaaaaaaaaaaaa...",".aaaaaaaaaaaaaa...",".aaaabbbbbbaaaa...",".aaabb...bbaaab..."],p:{a:K('niedzwiedz-a'),h:K('niedzwiedz-h'),b:K('niedzwiedz-b'),c:K('niedzwiedz-c'),o:K('niedzwiedz-o'),n:K('niedzwiedz-n')},n:[[1,1],[5,0],[9,0],[12,1]],l:3,g:3,pazur:K('niedzwiedz-pazur')},
 krowa:{m:["............r..r..","............raar..",".............aaoa.","t.aaawwwwaaaaaaaa.","taaaawwwwwaaaaapp.","taaaaawwwaaaaa....","t.aaaaaaaaawwa....","t.aawwaaaawwwa....","..aawwaaaaawaa....","..aabppbbbbaa....."],p:{a:K('krowa-a'),b:K('krowa-b'),w:K('krowa-w'),t:K('krowa-t'),r:K('krowa-r'),p:K('krowa-p'),o:OL},n:[[2,1],[4,0],[10,0],[12,1]],l:4},
 krowa2:{m:["............r..r..","............raar..",".............aaoa.","t.aaawwwwaaaaaaaa.","taaaawwwwwaaaaapp.","taaaaawwwaaaaa....","t.aaaaaaaaawwa....","t.aawwaaaawwwa....","..aawwaaaaawaa....","..aabppbbbbaa....."],p:{a:K('krowa2-a'),b:K('krowa2-b'),w:K('krowa2-w'),t:K('krowa2-t'),r:K('krowa2-r'),p:K('krowa2-p'),o:OL},n:[[2,1],[4,0],[10,0],[12,1]],l:4},
 lis:{m:["...........h.h.","...........aaa.","..........aaoaa","..........accccn",".waa..aaaaaac...","waaaaaaaaaac....",".aaa.aaccaaa...."],p:{a:K('lis-a'),h:K('lis-h'),c:K('lis-c'),w:K('lis-w'),o:OL,n:K('lis-n')},n:[[6,1],[7,0],[10,0],[11,1]],l:2,k:K('lis-k')},
 wiewiorka:{m:[".tt.....","tttt..a.","ttht.aaa","tth..aoa",".tt.aaan",".ttaacc.","..aaacc.","..aaaa.."],p:{a:K('wiewiorka-a'),t:K('wiewiorka-t'),h:K('wiewiorka-h'),c:K('wiewiorka-c'),o:OL,n:K('wiewiorka-n')},n:[[2,1],[5,1]],l:1},
 sojka:{m:["......aa..",".....aaoan","t.wbbaaa..","ttbbbbaa..","..tcccc..."],p:{a:K('sojka-a'),b:K('sojka-b'),w:K('sojka-w'),t:K('sojka-t'),c:K('sojka-c'),o:OL,n:K('sojka-n')},n:[[4,1],[5,0]],l:1,k:K('sojka-k')},
 kot:{m:["......a.a","t.....aaa","t.....aoa",".aaaaaaan",".aaaaaa..",".aaccaa.."],p:{a:K('kot-a'),t:K('kot-t'),c:K('kot-c'),o:K('kot-o'),n:K('kot-n')},n:[[1,1],[2,0],[5,0],[6,1]],l:1},
 owca:{m:["...wwwww.....","..wwwwwwww.k.",".wwwwwwwwwkkk","wwwwwwwwwwkok",".wwvwwvwwwkk.",".vwwwwwwww...","..vvvvvvv...."],p:{w:K('owca-w'),v:K('owca-v'),k:K('owca-k'),o:K('owca-o')},n:[[2,1],[4,0],[7,0],[8,1]],l:2,k:K('owca-k')},
 swinia:{m:["..........h.",".aaaaaaaaaa.","taaaaaaaaaoa",".aaaaaaaaaan",".aaaaaaaaaa.",".aabbbbbaa.."],p:{a:K('swinia-a'),b:K('swinia-b'),h:K('swinia-h'),t:K('swinia-t'),o:OL,n:K('swinia-n')},n:[[1,1],[3,0],[7,0],[9,1]],l:2},
 zajac:{m:["....h.h.","....a.a.","....aaa.","..aaaaoa",".aaaaaan","waaaac.."],p:{a:K('zajac-a'),h:K('zajac-h'),c:K('zajac-c'),w:K('zajac-w'),o:OL,n:K('zajac-n')},n:[[1,1],[2,0],[5,0],[5,1]],l:1,hop:1},
 kura:{m:["....r.","t..wwo","tw.wwy","wwwwr.",".wwww."],p:{w:K('kura-w'),t:K('kura-t'),r:K('kura-r'),o:OL,y:K('kura-y')},n:[[2,1],[3,0]],l:1,k:K('kura-k')}};
function beast(n,f,stoi){const z=Z[n],g=grid(),r=g.r,w=Math.max(...z.m.map(s=>s.length)),x0=CX-(w>>1),L=z.l,th=z.g||1;
 let up=z.hop&&!stoi?(f%2?3:0):0;const y0=BASE-L-z.m.length-up,near=z.k||z.p.a,far=dk(near,.66);
 const P=stoi?[[0,0],[0,0]]:[[-1,1],[0,0],[1,-1],[0,0]].map((q,i)=>q);
 const leg=([ax,nr],idx)=>{const s=stoi?0:(P[f][(idx%2)]*(L>1?1:0)),lift=!stoi&&f%2&&((f===1)===(idx%2===0))&&L>1?1:0,wd=th-(nr?0:th>1?1:0);
  if(!nr)r(x0+ax,BASE-L-2-up,wd,2,far);
  for(let i=0;i<L-lift;i++){const d=L>2?Math.round(s*i/(L-1)*(L>4?2:1)):(i?s:0);r(x0+ax+d,BASE-L+i-up,Math.max(1,wd),1,nr?near:far)}if(z.pazur)r(x0+ax+(L>2?s:0),BASE-lift-1-up,wd+1,1,z.pazur)};
 z.n.forEach((q,i)=>{if(!q[1])leg(q,i)});g.m(x0,y0,z.m,z.p);z.n.forEach((q,i)=>{if(q[1])leg(q,i)});return g}
return { L, Z, person, konTyp, konTypFB, beast, W, H, CX, BASE };
}

// ---------- pamięć klatek ----------
const PAM = new Map();
function klatka(klucz, rysuj, odbij) {
  const k = klucz + (odbij ? '<' : '>');
  let cv = PAM.get(k);
  if (cv) return cv;
  const D = dane(), g = rysuj(D);
  cv = document.createElement('canvas');
  cv.width = D.W * 2; cv.height = D.H * 2;
  const q = cv.getContext('2d');
  for (let j = 0; j < D.H; j++) for (let i = 0; i < D.W; i++) if (g[j][i]) { q.fillStyle = g[j][i]; q.fillRect((odbij ? 2 * D.CX - i : i) * 2, j * 2, 2, 2) }
  PAM.set(k, cv);
  return cv;
}
const poloz = (c, cv, x, y, s = 1) => { const D = dane(); c.drawImage(cv, x - D.CX * 2 * s, y - D.BASE * 2 * s, cv.width * s, cv.height * s) };
const nrKlatki = f => (Math.floor(f / (Math.PI / 2)) % 4 + 4) % 4;
const bok = dir => dir === 'left' || dir === 'right';

function czlowiek(c, x, y, kto, dir = 'down', f = 0, s = 1) {
  const d = bok(dir) ? 'side' : dir;
  poloz(c, klatka('l' + kto + d + f, D => D.person(D.L[kto], d, f), dir === 'left'), x, y, s);
}
// nazwa konia → [rodzaj, maść, toboły zamiast juków]; gniady i kary to konie we wsi i na trakcie
const KONIE = { chaber: ['bojowy', 'chaber'], zwykly: ['zwykly', 'kasztan'], wytrwaly: ['wytrwaly', 'bulany'], bojowy: ['bojowy', 'chaber'], juczny: ['zwykly', 'kasztan', true], gniady: ['zwykly', 'gniady'], kary: ['zwykly', 'kary'] };
// jezdziec: nazwa ludzika albo null; f = null: koń stoi
function kon(c, x, y, masc, dir = 'right', f = null, jezdziec = null, luzem = false, s = 1) {
  const j = D => jezdziec ? D.L[jezdziec] : undefined;
  const [typ, siersc, tobol] = KONIE[masc] || KONIE.zwykly, o = D => ({ masc: siersc, tobol, siodlo: !luzem, jezdziec: j(D), stoi: f === null });
  if (bok(dir)) poloz(c, klatka('k' + masc + f + jezdziec + luzem, D => D.konTyp(typ, f || 0, o(D)), dir === 'left'), x, y, s);
  else poloz(c, klatka('k' + masc + dir + (f || 0) + jezdziec + luzem, D => D.konTypFB(typ, dir, f || 0, o(D))), x, y, s);
}
function zwierz(c, x, y, n, f = null, lewo = false, s = 1) {
  poloz(c, klatka('z' + n + f, D => D.beast(n, f || 0, f === null), lewo), x, y, s);
}

// ---------- kto jest kim ----------
const NPC = { wrobel73: 'olek', priest: 'ksiadz', merchant: 'kupiec', wojciech60: 'kupiec', c0: 'marta', c1: 'janek', c2: 'wojtek', c3: 'anna', hunter: 'bartosz', guard: 'straznik', miller: 'roch', shepherd: 'pasterz', jagna48: 'jagna', gerard68: 'mieszczanin', tomko68: 'bogdan', mira68: 'mira', brama68: 'straznik' };
const BRON = { club: 'kolek', hatchet: 'pniak', short: 'szczurek', spear: 'dlugi' }; // e.bron, jak na kartach (grafiki-v61.js)
const TYP = { '-1': 'giermek', 0: 'kolek', 1: 'szczurek', 2: 'dlugi', 4: 'koscielny', 5: 'brunon', 6: 'straznik', 7: 'chlop', 8: 'ksiadz', 9: 'mieszczanin', 10: 'dobromir' };
const suma = s => [...String(s)].reduce((a, b) => (a * 31 + b.charCodeAt(0)) >>> 0, 7);
const ZWIERZ = { bear: 'niedzwiedz', boar: 'dzik' }; // TYPES[].beast → ludzik
const wilczy = t => t === 3 || !!(TYPES[t] && TYPES[t].beast === 'wolf');
function kto(a) {
  if (a.controlled || a.id === 'squire') return TYP[a.type] || 'giermek';
  // Typ NPC (6 strażnik, 9 mieszczanin…) to inna numeracja niż TYPES wrogów, a wróg zawsze ma życie.
  if (a.hp === undefined) return NPC[a.id] || (dane().L[a.id] ? a.id : TYP[a.type] || 'chlop');
  if (TYPES[a.type] && ZWIERZ[TYPES[a.type].beast]) return ZWIERZ[TYPES[a.type].beast];
  if (TYPES[a.type] && TYPES[a.type].ludzik) return TYPES[a.type].ludzik;
  if (wilczy(a.type)) return a.type !== 3 ? 'basior' : suma(a.id) % 3 === 0 ? 'wadera' : 'wilk';
  if (a.type >= 0 && a.type <= 5 && a.hp !== undefined) return BRON[a.bron] || TYP[a.type];
  return NPC[a.id] || (dane().L[a.id] ? a.id : TYP[a.type] || 'chlop');
}
function cien(c, x, y, w) { c.save(); c.globalAlpha = .22; c.fillStyle = Kolor('--lu-cien'); c.fillRect(x - w, y - 2, w * 2, 3); c.restore() }

function postac(c, x, y, a, faza = 0) {
  const k = kto(a), f = nrKlatki(faza), dir = a.dir || 'down';
  if (dane().Z[k]) { cien(c, x, y, 12); return zwierz(c, x, y, k, faza ? f : null, dir === 'left' || (!bok(dir) && suma(a.id) % 2 === 1)) }
  if (a.mounted) { cien(c, x, y, bok(dir) ? 16 : 7); return kon(c, x, y, a.kon || Konie.wyglad(), dir, faza ? f : null, k) }
  cien(c, x, y, k === 'brunon' ? 8 : 6);
  czlowiek(c, x, y, k, dir, f);
}

// ---------- poświata bohatera i znaczniki NPC ----------
const GLOW = new Map();
function elipsa(c, x, y, rx, ry) { for (let j = -ry; j < ry; j++) { const w = Math.round(rx * Math.sqrt(1 - ((j + .5) / ry) ** 2)); c.fillRect(x - w * 2, y + j * 2, w * 4, 2) } }
function plama(c, x, y, klucz, warstwy) {
  let cv = GLOW.get(klucz);
  if (!cv) { cv = document.createElement('canvas'); cv.width = 64; cv.height = 24; const q = cv.getContext('2d'); q.fillStyle = Kolor('--lu-poswiata'); for (const [rx, ry, al] of warstwy) { q.globalAlpha = al; elipsa(q, 32, 12, rx, ry) } GLOW.set(klucz, cv) }
  c.drawImage(cv, x - 32, y - 14);
}
const poswiata = (c, x, y, konno) => { const k = konno ? 5 : 0; plama(c, x, y, 'b' + k, [[8 + k, 5, .24], [6 + k, 3, .34], [4 + k, 2, .42]]) };
// stan: 'nowe' (zielony, podskakuje), 'zadanie' (żółty), 'usluga' (szary)
const znakPod = (c, x, y) => plama(c, x, y, 'n', [[6, 3, .34]]);
function znacznik(c, x, y, stan) {
  const yy = y - 34 + (stan === 'nowe' ? Math.floor(performance.now() / 330) % 2 * 2 : 0), w = [7, 7, 5, 3, 1];
  const p = (v, n, col) => { c.fillStyle = col; c.fillRect(x + 1 - (n >> 1), yy + v, n, 1) }, ob = Kolor('--lu-znak-' + stan + '-obrys'), k = Kolor('--lu-znak-' + stan);
  p(0, 9, ob); w.forEach((n, i) => p(i + 1, n + 2, ob)); p(6, 1, ob); w.forEach((n, i) => p(i + 1, n, k));
}

// ---------- stare wejścia z render-1.js (wieś, ekran tytułowy, karta wroga) ----------
horseDraw = function (c, x, y, scale = 1, dir = 'right', phase = 0) { kon(c, x, y + 14 * scale, 'chaber', dir, phase ? nrKlatki(phase) : null, null, false, scale) };
little = function (c, x, y, type = -1, mount = false, dir = 'down', phase = 0) {
  const f = nrKlatki(phase);
  if (TYPES[type] && ZWIERZ[TYPES[type].beast]) return zwierz(c, x, y + 10, ZWIERZ[TYPES[type].beast], phase ? f : null, dir === 'left');
  if (wilczy(type)) return zwierz(c, x, y + 10, type === 3 ? 'wilk' : 'basior', phase ? f : null, dir === 'left');
  const k = TYP[type] || 'chlop';
  if (mount) kon(c, x, y + 10, 'chaber', dir, phase ? f : null, k); else czlowiek(c, x, y + 10, k, dir, f);
};
window.Ludziki = { postac, czlowiek, kon, zwierz, poswiata, znakPod, znacznik, cien, kto, suma, wilczy, jestZwierzem: k => !!dane().Z[k] };
})();
