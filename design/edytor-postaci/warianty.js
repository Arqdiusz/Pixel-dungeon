/* warianty.js — warianty startowe (A/B/C) i rysowanie postaci na mapie, wspólne z projektem grafik (proj.js). */
{
const K=n=>{const v=getComputedStyle(document.documentElement).getPropertyValue(n).trim();if(!v)console.warn('brak zmiennej',n);return v};
const $=id=>document.getElementById(id);
const C39=window.Chars39;

// ---------- portrety: dane postaci (silnik gry) ----------
const FEMB={ct:100,hy:172,wy:.44,hipHigh:true,lw:13,arm:12.5,fr:8.6,hs:.97,nk:5,h:.95,fem:true,v2:true,sw:30,w:18,belly:0};
const NONE={helm:'none',pants:'leather',weapon:'none',left:'none',boots:'shoes'};
const bognaFace=o=>({hw:16.4,hh:20.6,jaw:.6,eyes:'mruz',mruz:.75,eyeCol:K('--pg-rod-oczy'),brow:-.1,browShape:'arch',browW:1.6,mouth:'lips',lipCol:K('--pg-usta'),nose:'n_greek',ears:.95,extras:['kurze','cheekbones'],fem:true,...o});
const jagnaFace=o=>({hw:15.2,hh:19.6,jaw:0,eyes:'mruz',mruz:.35,eyeCol:K('--pg-rod-oczy'),brow:0,browShape:'arch',browW:1.3,mouth:'lipsSmile',lipCol:K('--pg-usta2'),nose:'n_greek',ears:.9,extras:['blush'],fem:true,...o});
const BOGNA_B={...FEMB,sh:31,ch:33,wa:19,hp:37,bsz:.85,btpl:'kule',lw:15,arm:14,fr:9.6,h:1,hs:.95};
const JAGNA_B={...FEMB,sh:26,ch:25.5,wa:15,hp:28.5,bsz:.55,btpl:'kule',lw:12,arm:11.5,fr:8.2,h:.92,hs:.99};
const STACH_B={sw:48,w:27,belly:8,ct:96,hy:196,lw:18,arm:22,fr:12,hs:.92,nk:3,h:.99};
const OLEK_B={sw:30,w:16,belly:0,ct:100,hy:196,lw:12,arm:13,fr:9,hs:1,nk:5,h:.86};
const JAKUB_B={sw:44,w:25,belly:10,ct:96,hy:196,lw:17,arm:21,fr:12,hs:.93,nk:3,h:1};
const man=(body,face,look,eq)=>({body,face:{ears:1,extras:[],...face},look:{beard:null,herald:'#4d5b3a',herald2:'#d9b55a',...look},eq:{...NONE,pants:'worn',boots:'lapcie',...eq}});

// mapa: m = parametry sprite'a (kolory to nazwy zmiennych)
const POSTACIE=[
 {id:'bogna',name:'Bogna',sub:'Szefowa łaźni, ok. 40 lat. Pełna, okazała sylwetka, fartuch, chustka, pęk kluczy, zmrużone oczy po Dobromirze.',w:[
  {k:'A',t:'Gospodyni',d:'Ceglasta suknia z ciemnym gorsetem, biała chusta i fartuch. Włosy w koku, spokojne usta, mocno zmrużone oczy.',
   // ustawienia z edytora od autora (10.12)
   C:()=>({body:{"ct":100,"hy":186,"wy":0.555,"hipHigh":true,"lw":15,"arm":13,"fr":8.2,"hs":1.03,"nk":8.9,"h":0.93,"fem":true,"v2":true,"sw":30,"w":18,"belly":0,"sh":26,"ch":33,"wa":25,"hp":34,"bsz":1,"btpl":"kule","tum":7.1,"udo":1.04,"lgap":1.5,"kolX":2.2,"nw":0.81,"tusza":0.02,"bgap":4.2,"btilt":-18,"blift":2.7,"basz":-0.01,"bsx":0.97,"bsy":1.17,"bdy":1.4},face:{"hw":14.6,"hh":21.1,"jaw":7,"eyes":"mruz","mruz":0.75,"brow":-0.6,"browShape":"arch","browW":2.73,"mouth":"lips","nose":"n_long","ears":0.74,"extras":["kurze","cheekbones","freckles","blush","dimples","cleft"],"tf":{"oczy":{"d":-0.2,"y":-0.3,"s":1.04,"sx":0.97,"sy":1.07,"r":-17,"o":4},"brwi":{"sx":0.84,"sy":1.45,"r":-3,"o":-8,"d":-0.2,"y":2.2},"nos":{"x":-0.6,"s":0.53,"y":2.6},"usta":{"s":1.02,"sx":0.86,"sy":1.52,"r":-7,"o":-4,"x":-1.2,"y":0.7},"uszy":{"sx":0.73},"policzki":{"d":-3.8,"y":-0.7,"s":0.97},"nakrycie":{"x":-0.4,"sx":0.85,"s":0.85,"y":4.5,"sy":1.06}},"fem":true,"jawShape":"square","chin":0.21,"jawW":0.79,"browArch":0,"browUp":-1.7,eyeCol:K('--pg-rod-oczy'),lipCol:K('--pg-usta')},look:{skin:K('--pg-bogna-skora'),hair:K('--pg-bogna-wlosy'),style:'bun',beard:null,siwy:.11},eq:{...NONE,helm:'kerchief',kerch:K('--pg-len'),armor:'dress',col:K('--pg-bogna-a-suknia'),bodice:K('--pg-bogna-a-gorset'),sash:K('--pg-bogna-a-pas'),apron:true,apronCol:K('--pg-len'),keys:K('--pg-zelazo'),left:'towel',boots:'lapcie'},pose:{"rA":6,"rL":0.97,"lA":11,"lL":1.03,"barkX":2.5,"barkY":0.4,"legX":0.3,"gx":-0.4,"gy":-0.1,"gr":-5,"gs":0.95,"iX":-3.5,"iY":10,"iS":1.49,"iR":-1}}),
   m:{f:1,wide:1,skin:'--pg-bogna-skora',hair:'--pg-bogna-wlosy',dress:'--pg-bogna-a-suknia',bodice:'--pg-bogna-a-gorset',sash:'--pg-bogna-a-pas',apron:'--pg-len',kerch:'--pg-len',keys:1,squint:1}},
  {k:'B',t:'Przy kotłach',d:'Lniana koszula z podwiniętymi rękawami, granatowa spódnica, niebieska chusta, ręcznik w dłoni. Krzywy uśmiech, jakby wiedziała swoje.',
   C:()=>({body:{...BOGNA_B,btpl:'zlaczone',bsz:.9,hp:38,wa:19.5},face:bognaFace({mouth:'smirk'}),look:{skin:K('--pg-bogna-skora'),hair:K('--pg-bogna-wlosy'),style:'bun',beard:null},eq:{...NONE,helm:'kerchief',kerch:K('--pg-bogna-b-chusta'),armor:'shift',col:K('--pg-bogna-b-koszula'),skirt:K('--pg-bogna-b-spodnica'),rolled:true,sash:K('--pg-bogna-b-pas'),apron:true,apronCol:K('--pg-len2'),keys:K('--pg-zelazo'),left:'towel'}}),
   m:{f:1,wide:1,skin:'--pg-bogna-skora',hair:'--pg-bogna-wlosy',dress:'--pg-bogna-b-koszula',skirt:'--pg-bogna-b-spodnica',sash:'--pg-bogna-b-pas',apron:'--pg-len2',kerch:'--pg-bogna-b-chusta',keys:1,squint:1,rolled:1}},
  {k:'C',t:'Twarda pani',d:'Butelkowozielona suknia, brązowa chusta na długich włosach z siwizną, usta w prostej linii, najmocniej zmrużone oczy.',
   C:()=>({body:{...BOGNA_B,btpl:'lezki',bsz:.8,sh:32,hp:36,wa:20},face:bognaFace({mouth:'flat',mruz:.95,browShape:null,brow:-.35,browW:1.8}),look:{skin:K('--pg-bogna-skora'),hair:K('--pg-bogna-wlosy-siwe'),style:'part',beard:null},eq:{...NONE,helm:'kerchief',kerch:K('--pg-bogna-c-chusta'),armor:'dress',col:K('--pg-bogna-c-suknia'),bodice:K('--pg-bogna-c-gorset'),sash:K('--pg-bogna-c-pas'),apron:true,apronCol:K('--pg-len'),keys:K('--pg-zelazo')}}),
   m:{f:1,wide:1,skin:'--pg-bogna-skora',hair:'--pg-bogna-wlosy-siwe',dress:'--pg-bogna-c-suknia',bodice:'--pg-bogna-c-gorset',sash:'--pg-bogna-c-pas',apron:'--pg-len',kerch:'--pg-bogna-c-chusta',keys:1,squint:1,longhair:1}}]},
 {id:'jagna',name:'Jagna',sub:'Córka Bogny, 20 lat. Drobna, smukła, lżejsza od matki. Te same oczy, słabiej zmrużone.',w:[
  {k:'A',t:'Rudy warkocz',d:'Twarz z obecnego portretu Jagny: piegi, rudy warkocz, czerwona wstążka. Błękitna suknia z gorsetem.',
   C:()=>({body:JAGNA_B,face:jagnaFace({extras:['blush','freckles']}),look:{skin:K('--pg-jagna-skora'),hair:K('--pg-jagna-a-wlosy'),style:'braid',beard:null},eq:{...NONE,helm:'ribbon',armor:'dress',col:K('--pg-jagna-a-suknia'),bodice:K('--pg-jagna-a-gorset'),sash:K('--pg-jagna-a-pas')}}),
   m:{f:1,skin:'--pg-jagna-skora',hair:'--pg-jagna-a-wlosy',dress:'--pg-jagna-a-suknia',bodice:'--pg-jagna-a-gorset',sash:'--pg-jagna-a-pas',braid:1}},
  {k:'B',t:'Po matce',d:'Ciemnokasztanowe, falowane włosy jak u Bogny, zielona suknia. Najsilniejsze rodzinne podobieństwo.',
   C:()=>({body:{...JAGNA_B,btpl:'zlaczone'},face:jagnaFace({mruz:.45}),look:{skin:K('--pg-jagna-skora'),hair:K('--pg-jagna-b-wlosy'),style:'wavy',beard:null},eq:{...NONE,armor:'dress',col:K('--pg-jagna-b-suknia'),bodice:K('--pg-jagna-b-gorset'),sash:K('--pg-jagna-b-pas')}}),
   m:{f:1,skin:'--pg-jagna-skora',hair:'--pg-jagna-b-wlosy',dress:'--pg-jagna-b-suknia',bodice:'--pg-jagna-b-gorset',sash:'--pg-jagna-b-pas',longhair:1}},
  {k:'C',t:'Do drogi',d:'Jasna koszula, czerwona spódnica, warkocz ciemny blond, koszyk w ręku. Ta, która chce stąd wyjechać.',
   C:()=>({body:JAGNA_B,face:jagnaFace({}),look:{skin:K('--pg-jagna-skora'),hair:K('--pg-jagna-c-wlosy'),style:'braid',beard:null},eq:{...NONE,armor:'shift',col:K('--pg-jagna-c-koszula'),skirt:K('--pg-jagna-c-spodnica'),rolled:true,sash:K('--pg-jagna-c-pas'),left:'basket'}}),
   m:{f:1,skin:'--pg-jagna-skora',hair:'--pg-jagna-c-wlosy',dress:'--pg-jagna-c-koszula',skirt:'--pg-jagna-c-spodnica',sash:'--pg-jagna-c-pas',braid:1,rolled:1}}]},
 {id:'stach',name:'Stach',sub:'Rolnik, zleca zadanie „Dzik w kapuście”. Wzorzec: rolnik z „Osiłki pół-chibi”.',w:[
  {k:'A',t:'Stary gospodarz',d:'Siwy, z pełną brodą, w słomkowym kapeluszu i lnianym kaftanie. Widły w garści.',
   C:()=>man(STACH_B,{hw:18,hh:21,jaw:3,eyes:'round',brow:-.2,mouth:'flat',nose:'n_broad',ears:1.15,extras:['wrinkles']},{skin:K('--pg-chlop-skora'),hair:K('--pg-stach-a-wlosy'),style:'messy',beard:'full'},{helm:'straw',armor:'farmer',col:K('--pg-stach-a-odzienie'),weapon:'pitchfork'}),
   m:{skin:'--pg-chlop-skora',hair:'--pg-stach-a-wlosy',cloth:'--pg-stach-a-odzienie',beard:'full',hat:'straw',tool:'fork',build:'broad'}},
  {k:'B',t:'Z oszczepem',d:'Ciemny wąs, filcowa czapka, brązowy kaftan. Oszczep na dzika.',
   C:()=>man({...STACH_B,belly:4},{hw:17.5,hh:21,jaw:2,eyes:'narrow',brow:-.4,mouth:'smirk',nose:'n_strong',extras:[]},{skin:K('--pg-chlop-skora'),hair:K('--pg-stach-b-wlosy'),style:'short',beard:'moustache'},{helm:'cap',armor:'tunic',col:K('--pg-stach-b-odzienie'),weapon:'spear'}),
   m:{skin:'--pg-chlop-skora',hair:'--pg-stach-b-wlosy',cloth:'--pg-stach-b-odzienie',beard:'moustache',hat:'cap',tool:'spear',build:'broad'}},
  {k:'C',t:'Krępy',d:'Łysy, z kilkudniowym zarostem i brzuchem. Szara koszula, siekiera w ręku.',
   C:()=>man({...STACH_B,belly:14,sw:52},{hw:18.5,hh:20,jaw:4,eyes:'round',brow:.3,mouth:'frown',nose:'n_round',extras:['wrinkles']},{skin:K('--pg-chlop-skora2'),hair:K('--pg-stach-c-wlosy'),style:'bald',beard:'stubble'},{armor:'shirt',col:K('--pg-stach-c-odzienie'),weapon:'hatchet'}),
   m:{skin:'--pg-chlop-skora2',hair:'--pg-stach-c-wlosy',cloth:'--pg-stach-c-odzienie',beard:'stubble',bald:1,tool:'hatchet',build:'belly'}}]},
 {id:'olek',name:'Olek',sub:'Chudy, głodny chłopak, który rozbija ule (zadanie A).',w:[
  {k:'A',t:'Jasna czupryna',d:'Zmierzwione jasne włosy, za duży kaftan, łapcie. Wystraszone oczy.',
   C:()=>man(OLEK_B,{hw:15,hh:20,jaw:0,eyes:'wide',brow:.6,mouth:'frown',nose:'n_snub',ears:1.15,extras:['freckles','cheekbones']},{skin:K('--pg-olek-skora'),hair:K('--pg-olek-a-wlosy'),style:'messy'},{armor:'tunic',col:K('--pg-olek-a-odzienie')}),
   m:{skin:'--pg-olek-skora',hair:'--pg-olek-a-wlosy',cloth:'--pg-olek-a-odzienie',build:'thin'}},
  {k:'B',t:'Czarny łobuz',d:'Czarne włosy, szara koszula, spojrzenie spode łba. Bardziej łobuz niż ofiara.',
   C:()=>man(OLEK_B,{hw:15,hh:20.5,jaw:0,eyes:'narrow',brow:-.5,mouth:'smirk',nose:'n_long',ears:1.1,extras:['cheekbones']},{skin:K('--pg-olek-skora'),hair:K('--pg-olek-b-wlosy'),style:'tousled'},{armor:'shirt',col:K('--pg-olek-b-odzienie')}),
   m:{skin:'--pg-olek-skora',hair:'--pg-olek-b-wlosy',cloth:'--pg-olek-b-odzienie',build:'thin'}},
  {k:'C',t:'W czapce',d:'Rude włosy pod za dużą czapką, brązowy kaftan. Smutny i zmarznięty.',
   C:()=>man({...OLEK_B,h:.84},{hw:14.6,hh:20,jaw:0,eyes:'sleepy',brow:.7,mouth:'flat',nose:'n_button',ears:1.2,extras:['freckles','cheekbones']},{skin:K('--pg-olek-skora'),hair:K('--pg-olek-c-wlosy'),style:'fringe'},{helm:'cap',armor:'tunic',col:K('--pg-olek-c-odzienie')}),
   m:{skin:'--pg-olek-skora',hair:'--pg-olek-c-wlosy',cloth:'--pg-olek-c-odzienie',hat:'cap',build:'thin'}}]},
 {id:'jakub',name:'Jakub Bednarz',sub:'Bednarz z Brzezin (zadania wioski).',w:[
  {k:'A',t:'Brodacz w fartuchu',d:'Pełna broda, skórzany fartuch, młotek bednarski.',
   C:()=>man(JAKUB_B,{hw:17.5,hh:21,jaw:3,eyes:'round',brow:.1,mouth:'smile',nose:'n_broad',extras:[]},{skin:K('--pg-chlop-skora2'),hair:K('--pg-jakub-a-wlosy'),style:'short',beard:'full'},{armor:'farmer',col:K('--pg-jakub-a-odzienie'),apronCol:K('--pg-skorzany'),weapon:'hammer'}),
   m:{skin:'--pg-chlop-skora2',hair:'--pg-jakub-a-wlosy',cloth:'--pg-jakub-a-odzienie',beard:'full',apron:'--pg-skorzany',tool:'hammer',build:'broad'}},
  {k:'B',t:'Z toporkiem',d:'Łysy, z wąsem, w zielonkawej tunice. Toporek do klepek.',
   C:()=>man({...JAKUB_B,belly:6},{hw:18,hh:21,jaw:3,eyes:'narrow',brow:-.2,mouth:'flat',nose:'n_hookish',extras:['wrinkles']},{skin:K('--pg-chlop-skora'),hair:K('--pg-jakub-b-wlosy'),style:'bald',beard:'moustache'},{armor:'tunic',col:K('--pg-jakub-b-odzienie'),weapon:'hatchet'}),
   m:{skin:'--pg-chlop-skora',hair:'--pg-jakub-b-wlosy',cloth:'--pg-jakub-b-odzienie',beard:'moustache',bald:1,tool:'hatchet',build:'broad'}},
  {k:'C',t:'Młody bednarz',d:'Rude włosy, czapka, jasny kaftan ze skórzanym fartuchem. Młotek.',
   C:()=>man({...JAKUB_B,belly:2,h:.97},{hw:16.5,hh:21,jaw:1,eyes:'bright',brow:0,mouth:'halfsmile',nose:'straight',extras:['freckles']},{skin:K('--pg-olek-skora'),hair:K('--pg-jakub-c-wlosy'),style:'short',beard:'stubble'},{helm:'cap',armor:'farmer',col:K('--pg-jakub-c-odzienie'),apronCol:K('--pg-skorzany'),weapon:'hammer'}),
   m:{skin:'--pg-olek-skora',hair:'--pg-jakub-c-wlosy',cloth:'--pg-jakub-c-odzienie',hat:'cap',apron:'--pg-skorzany',tool:'hammer',build:'broad'}}]}
];

// ---------- postać na mapie: płaskie prostokąty, ok. 14×22 px, środek nóg w (x,y+10) ----------
function sprite(c,x,y,m,dir='down',ph=0){
 c.save();c.translate(x,y);if(dir==='left')c.scale(-1,1);
 const side=dir==='left'||dir==='right',back=dir==='up',sn=Math.sin(ph);
 const r=(a,b,w,h,v)=>{c.fillStyle=v.startsWith('--')?K(v):v;c.fillRect(a,b,w,h)};
 const skin=m.skin,hair=m.hair;
 if(m.f){ // kobieta
  const W=!!m.wide,dr=m.dress,sk=m.skirt||m.dress,bo=m.bodice||m.dress,sa=m.sash||m.dress;
  r(-3,9,2,1+Math.max(0,sn),'--pg-nogi');r(1,9,2,1+Math.max(0,-sn),'--pg-nogi');
  if(!side){
   if(W){r(-6,1,13,4,sk);r(-7,5,15,4,sk)}else{r(-4,1,9,4,sk);r(-5,5,11,4,sk)}
   if(m.apron&&!back)r(-3,1,7,7,m.apron);
   if(W){r(-5,-5,11,4,dr);r(-3,-1,7,1,bo);r(-4,0,9,1,sa)}else{r(-4,-5,9,4,dr);r(-2,-1,5,1,bo);r(-3,0,7,1,sa)}
   if(!back){if(m.bodice)r(W?-2:-1,-4,W?5:3,3,bo);r(W?-2:-1,-5,W?5:3,1,'--pg-len');}
   const ax=W?7:6,aw=2;r(-ax,-5,aw,5,m.rolled?skin:dr);r(ax-1,-5,aw,5,m.rolled?skin:dr);if(m.rolled){r(-ax,-5,aw,2,dr);r(ax-1,-5,aw,2,dr)}
   r(-ax,0,aw,2,skin);r(ax-1,0,aw,2,skin);
   if(m.keys&&!back){r(W?4:3,1,1,3,'--pg-zelazo');r(W?5:4,3,1,1,'--pg-zelazo-d')}
   r(-4,-12,9,8,back?(m.kerch||hair):skin);
   if(m.longhair){r(-5,-12,2,9,hair);r(4,-12,2,9,hair)}
   if(m.kerch){r(-5,-13,11,3,m.kerch);r(-5,-10,1,4,m.kerch);r(5,-10,1,4,m.kerch);if(back)r(-1,-6,3,2,m.kerch);else r(-3,-10,7,1,hair)}
   else{r(-4,-13,9,3,hair);r(-5,-12,1,4,hair);r(5,-12,1,4,hair);if(back)r(-4,-12,9,8,hair)}
   if(m.braid){if(back)r(0,-6,2,8,hair);else{r(5,-9,2,8,hair);r(5,-1,2,1,'--pg-pieczec')}}
   if(!back){if(m.squint){r(-2,-8,2,1,'--pg-oko');r(1,-8,2,1,'--pg-oko')}else{r(-2,-8,1,1,'--pg-oko');r(2,-8,1,1,'--pg-oko')}}
  }else{
   if(W){r(-4,1,9,4,sk);r(-5,5,11,4,sk)}else{r(-3,1,7,4,sk);r(-4,5,9,4,sk)}
   if(m.apron)r(W?4:3,1,2,7,m.apron);
   r(-3,-5,6,4,dr);r(3,-4,W?2:1,2,dr);r(-2,-1,5,1,bo);r(-3,0,W?8:7,1,sa);
   r(-1,-4,2,5,m.rolled?skin:dr);r(-1,1,2,1,skin);
   if(m.keys)r(-3,1,1,3,'--pg-zelazo');
   r(-3,-12,7,8,skin);r(2,-8,m.squint?2:1,1,'--pg-oko');
   if(m.kerch){r(-4,-13,8,3,m.kerch);r(-4,-10,3,5,m.kerch);r(-5,-8,1,2,m.kerch)}else{r(-4,-13,8,3,hair);r(-4,-10,3,4,hair)}
   if(m.longhair)r(-4,-10,3,8,hair);
   if(m.braid)r(-5,-8,2,8,hair);
  }
 }else{ // mężczyzna
  const thin=m.build==='thin',bel=m.build==='belly',cl=m.cloth;
  if(thin)c.translate(0,1);
  if(!side){
   r(thin?-3:-4,4,3,6+sn*2,'--pg-nogi');r(thin?1:2,4,3,6-sn*2,'--pg-nogi');
   if(thin){r(-4,-2,9,7,cl);r(-6,-1,2,5,cl);r(5,-1,2,5,cl);r(-6,3,2,2,skin);r(5,3,2,2,skin)}
   else{r(-5,-2,11,7,cl);if(bel)r(-6,0,13,4,cl);r(-7,0,2,5,cl);r(6,0,2,5,cl);r(-7,4,2,2,skin);r(6,4,2,2,skin)}
   if(m.apron&&!back)r(-3,0,7,6,m.apron);
   r(-4,-9,9,8,back&&!m.bald?hair:skin);
   if(m.bald){r(-4,-7,1,3,hair);r(4,-7,1,3,hair)}else r(-4,-10,9,3,hair);
   if(!back){r(-2,-5,1,1,'--pg-oko');r(2,-5,1,1,'--pg-oko');
    if(m.beard==='full')r(-3,-3,7,2,hair);if(m.beard==='moustache')r(-2,-3,5,1,hair);if(m.beard==='stubble')r(-3,-2,7,1,hair)}
  }else{
   r(-2,4,3,6+sn*2,'--pg-nogi');r(0,4,3,6-sn*2,'--pg-nogi');
   r(thin?-3:-3,-2,thin?6:7,7,cl);if(bel)r(3,0,2,4,cl);if(m.apron)r(3,0,1,6,m.apron);
   r(-1,0,2,5,cl);r(-1,4,2,2,skin);
   r(-3,-9,7,8,skin);if(m.bald)r(-3,-7,1,3,hair);else{r(-3,-10,7,3,hair);r(-3,-8,2,3,hair)}
   r(2,-5,1,1,'--pg-oko');if(m.beard==='full')r(0,-3,4,2,hair);if(m.beard==='moustache')r(2,-3,2,1,hair);if(m.beard==='stubble')r(0,-2,4,1,hair);
  }
  if(m.hat==='straw'){r(-7,-10,15,2,'--pg-slomka');r(-4,-13,9,3,'--pg-slomka');r(-4,-11,9,1,'--pg-pieczec')}
  if(m.hat==='cap'){r(-4,-11,9,3,'--pg-skorzany');r(-5,-9,11,1,'--pg-skorzany')}
  const tx=side?4:8;
  if(m.tool==='fork'){r(tx,-12,1,22,'--pg-drewno');r(tx-1,-15,1,3,'--pg-zelazo');r(tx+1,-15,1,3,'--pg-zelazo');r(tx,-15,1,3,'--pg-zelazo');r(tx-1,-12,3,1,'--pg-zelazo')}
  if(m.tool==='spear'){r(tx,-12,1,22,'--pg-drewno');r(tx-1,-15,3,3,'--pg-zelazo');r(tx,-16,1,1,'--pg-zelazo')}
  if(m.tool==='hammer'){r(tx,-1,1,8,'--pg-drewno');r(tx-1,-3,3,3,'--pg-zelazo-d')}
  if(m.tool==='hatchet'){r(tx,-1,1,8,'--pg-drewno');r(tx+1,-2,3,3,'--pg-zelazo')}
 }
 c.restore();
}
// kafle trawy i traktu, jak w grze (kolory z --pg-…)
function hash(x,y,j=0){let h=(x*374761393+y*668265263+j*2147483647)|0;h=Math.imul(h^h>>>13,1274126177);return (h^h>>>16)>>>0}
function ground(c,cols,rows,roadRow,oy=0){
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const h=hash(x,y),road=y===roadRow,T=32;
  c.fillStyle=K(road?['--pg-droga1','--pg-droga2','--pg-droga3'][h%3]:['--pg-trawa1','--pg-trawa2','--pg-trawa3'][h%3]);c.fillRect(x*T,oy+y*T,T,T);
  for(let j=0;j<5;j++){const v=hash(x,y,j+1);c.fillStyle=K(road?(v%2?'--pg-droga-j':'--pg-droga-c'):(v%2?'--pg-trawa-j':'--pg-trawa-c'));c.fillRect(x*T+v%30,oy+y*T+(v>>>8)%30,1+v%3,1)}}
}
window.W2={K,POSTACIE,sprite,ground,hash,FEMB};
}
