/* proj.js — warianty do oceny: portrety (silnik chars-proj.js), postacie na mapie (prostokąty jak little()), grób, ikony.
 * Każdy kolor czytany ze zmiennej CSS przez K('--nazwa'), jak Kolor() w grze. */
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
   C:()=>({body:BOGNA_B,face:bognaFace({}),look:{skin:K('--pg-bogna-skora'),hair:K('--pg-bogna-wlosy'),style:'bun',beard:null},eq:{...NONE,helm:'kerchief',kerch:K('--pg-len'),armor:'dress',col:K('--pg-bogna-a-suknia'),bodice:K('--pg-bogna-a-gorset'),sash:K('--pg-bogna-a-pas'),apron:true,apronCol:K('--pg-len'),keys:K('--pg-zelazo')}}),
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

const svgSized=s=>s.replace('<svg','<svg width="100%" height="100%" preserveAspectRatio="xMidYMid meet"');
const portret=C=>svgSized(C39.figure(C,{...C.eq,weapon:'none',left:'none'},'portrait'));
const calosc=C=>svgSized(C39.figure(C,C.eq));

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
function cnv(w,h,scale,cls){const c=document.createElement('canvas');c.width=w;c.height=h;c.style.width=w*scale+'px';c.style.height=h*scale+'px';if(cls)c.className=cls;const g=c.getContext('2d');g.imageSmoothingEnabled=false;return [c,g]}
function mapaKarta(m){
 const box=document.createElement('div');box.className='mapa';
 const [c1,g1]=cnv(96,30,3,'pix');
 [['down',0],['right',0],['up',0],['down',Math.PI/2]].forEach(([d,p],i)=>sprite(g1,12+i*24,16,m,d,p));
 const [c2,g2]=cnv(64,32,3,'pix');ground(g2,2,1,-1);g2.fillStyle=K('--pg-cien');g2.fillRect(9,26,14,3);sprite(g2,16,17,m,'down',0);g2.fillRect(41,26,14,3);sprite(g2,48,17,m,'right',0);
 const l1=document.createElement('p');l1.className='cap';l1.textContent='Przód, bok, tył, krok (powiększenie ×3)';
 const l2=document.createElement('p');l2.className='cap';l2.textContent='Na kaflach 32 px, jak w oknie gry';
 box.append(c1,l1,c2,l2);return box;
}

// ---------- grób Dobromira: kopiec pod starym dębem przy trakcie (2 rzędy trawy + trakt) ----------
const GROBY=[
 {k:'A',t:'Kopiec z krzyżem',d:'Ziemny kopiec porośnięty trawą, prosty drewniany krzyż. Dąb szeroki i stary, z korzeniami na wierzchu.'},
 {k:'B',t:'Kopiec z kamieniem',d:'Kopiec obłożony polnymi kamieniami, u wezgłowia płaski kamień z wyrytą kreską. Dąb z suchym konarem.'},
 {k:'C',t:'Kopiec z deską herbową',d:'Na słupku deska w barwach Dobromira (błękit i złoto), na kopcu polne kwiaty. Dąb z dziuplą.'}];
function grob(v){
 const oy=28,W=128,H=96+oy,[cv,c]=cnv(W,H,3,'pix');
 const r=(a,b,w,h,n)=>{c.fillStyle=K(n);c.fillRect(a,b+oy,w,h)};
 ground(c,4,4,3,oy-32);
 // dąb: pień na polu (0,1), korona nad dwoma polami
 r(4,58,48,5,'--pg-cien');
 r(20,4,15,56,'--pg-dab-pien');r(20,4,4,56,'--pg-dab-pien2');r(12,6,9,3,'--pg-dab-pien');r(34,8,10,3,'--pg-dab-pien');r(12,8,9,1,'--pg-dab-pien2');r(14,56,27,4,'--pg-dab-pien');r(11,58,7,2,'--pg-dab-pien2');r(38,58,8,2,'--pg-dab-pien2');
 if(v==='C'){r(26,36,4,7,'--pg-dziupla');r(26,35,4,1,'--pg-dab-pien2')}
 if(v==='B'){r(46,4,16,2,'--pg-dab-pien');r(58,1,2,4,'--pg-dab-pien');r(44,6,4,3,'--pg-dab-pien2')}
 // korona: schodkowa kopuła (B przekrzywiona, z suchym konarem)
 const crown=v==='B'?[[8,-27,30,3],[2,-24,42,4],[-3,-20,50,20],[0,0,44,6],[6,6,32,4]]:[[10,-29,36,3],[3,-26,50,4],[-2,-22,60,22],[0,0,56,6],[6,6,44,4],[14,10,28,2]];
 for(const [a,b,w,h] of crown)r(a,b,w,h,'--pg-dab2');
 const L=crown[2];
 for(const [a,b,w,h] of crown.slice(3))r(a,b+h-3,w,3,'--pg-dab1');
 r(L[0],L[1]+L[3]-4,L[2],4,'--pg-dab1');
 for(let i=0;i<16;i++){const h=hash(i,7,v.charCodeAt(0)),x=L[0]+3+h%(L[2]-12),y=crown[1][1]+(h>>>8)%(L[3]-2),left=x<L[0]+L[2]*.6;r(x,y,6+h%5,4,left&&y<-8?'--pg-dab4':'--pg-dab3')}
 for(let i=0;i<12;i++){const h=hash(i,9,v.charCodeAt(0));r(L[0]+2+h%(L[2]-6),-18+(h>>>8)%26,3,2,'--pg-dab1')}
 // kopiec na polu (2,1)
 const gx=66,gy=34;
 r(gx,gy+22,30,4,'--pg-cien');
 r(gx+2,gy+13,26,10,'--pg-ziemia');r(gx+5,gy+9,20,5,'--pg-ziemia2');r(gx+9,gy+7,12,3,'--pg-ziemia2');r(gx+7,gy+10,6,1,'--pg-ziemia-j');r(gx+4,gy+14,5,1,'--pg-ziemia-j');
 for(const [a,b] of [[4,16],[10,12],[19,15],[24,18],[14,20],[8,19]])r(gx+a,gy+b,2,1,'--pg-trawa-j');
 if(v==='A'){r(gx+14,gy-8,3,18,'--pg-drewno');r(gx+9,gy-4,13,3,'--pg-drewno');r(gx+16,gy-8,1,18,'--pg-drewno3');r(gx+9,gy-2,13,1,'--pg-drewno3')}
 if(v==='B'){for(const [a,b] of [[0,19],[5,22],[12,23],[20,22],[26,19],[28,15]])r(gx+a,gy+b,4,3,'--pg-kamien');for(const [a,b] of [[1,19],[13,23],[27,15]])r(gx+a,gy+b,2,1,'--pg-kamien2');
  r(gx+10,gy-4,10,14,'--pg-kamien2');r(gx+11,gy-5,8,1,'--pg-kamien2');r(gx+17,gy-4,3,14,'--pg-kamien');r(gx+13,gy+1,4,1,'--pg-kamien-c');r(gx+14,gy-1,2,5,'--pg-kamien-c')}
 if(v==='C'){r(gx+14,gy-6,2,17,'--pg-drewno2');r(gx+8,gy-13,14,10,'--pg-herb1');r(gx+8,gy-13,14,1,'--pg-drewno3');for(let i=0;i<9;i++)r(gx+9+i,gy-12+i*.9|0,3,2,'--pg-herb2');
  for(const [a,b,n] of [[6,12,'--pg-kwiat1'],[11,9,'--pg-kwiat2'],[19,11,'--pg-kwiat3'],[23,15,'--pg-kwiat1'],[8,17,'--pg-kwiat3']])r(gx+a,gy+b,2,2,n)}
 return cv;
}

// ---------- ikony przedmiotów: styl MISC z gry (viewBox 2 2 44 44, obrys 2, płaskie wypełnienia) ----------
const F=n=>K(n);
const ICONY=[
 {id:'wpis',name:'Przepisany wpis',sub:'Odpis wpisu z księgi Mateusza o matce Jagny (krok 4).',w:[
  {k:'A',t:'Zwój z pieczęcią',s:()=>`<path d="M13 11h22v27H13z" fill="${F('--pg-perg')}"/><rect x="10" y="7" width="28" height="6" rx="3" fill="${F('--pg-perg2')}"/><rect x="10" y="36" width="28" height="6" rx="3" fill="${F('--pg-perg2')}"/><path d="M17 18h14M17 22h12M17 26h14M17 30h8" stroke="${F('--pg-atrament')}" stroke-opacity=".6" stroke-width="1.6"/><path d="M30 34l-2 9 4-3 3 3-1-9" fill="${F('--pg-pieczec')}"/><circle cx="31.5" cy="33" r="4.5" fill="${F('--pg-pieczec')}"/>`},
  {k:'B',t:'Karta z wstążką',s:()=>`<path d="M11 7h20l7 7v28H11z" fill="${F('--pg-perg')}"/><path d="M31 7v7h7" fill="${F('--pg-perg2')}"/><path d="M24 11v6M21 13.5h6" stroke="${F('--pg-pieczec')}" stroke-width="1.8"/><path d="M15 22h19M15 26h16M15 30h19M15 34h11" stroke="${F('--pg-atrament')}" stroke-opacity=".6" stroke-width="1.6"/><path d="M8 36l10-6 3 4-10 6z" fill="${F('--pg-herb1')}"/>`},
  {k:'C',t:'Wyrwana karta',s:()=>`<path d="M14 7h24v34H14l2-3-2-3 2-3-2-3 2-3-2-3 2-3-2-3 2-3-2-3 2-3z" fill="${F('--pg-perg')}"/><rect x="19" y="11" width="7" height="8" fill="${F('--pg-pieczec')}"/><path d="M21 13v4h3" stroke="${F('--pg-perg')}" stroke-width="1.4"/><path d="M29 13h6M29 17h6M19 23h16M19 27h14M19 31h16M19 35h9" stroke="${F('--pg-atrament')}" stroke-opacity=".6" stroke-width="1.6"/>`}]},
 {id:'napiersnik',name:'Napierśnik dopasowany',sub:'Napierśnik Dobromira przekuty przez Gniewosza (krok 5).',w:[
  {k:'A',t:'Lamówka w barwach',s:()=>`<path d="M12 9l7 3q5 4 10 0l7-3 4 6-2 17q-14 12-28 0L8 15z" fill="${F('--pg-stal')}"/><path d="M19 12q5 6 10 0" stroke="${F('--pg-herb2')}" stroke-width="2.6"/><path d="M24 17v18" stroke="${F('--pg-stal-j')}" stroke-width="2"/><path d="M11 33q13 9 26 0l-1 4q-12 8-24 0z" fill="${F('--pg-herb1')}"/>`},
  {k:'B',t:'Nowe pasy',s:()=>`<path d="M12 10l7 3q5 4 10 0l7-3 4 6-2 17q-14 12-28 0L8 16z" fill="${F('--pg-stal')}"/><path d="M24 18v17" stroke="${F('--pg-stal-j')}" stroke-width="2"/><path d="M12 10l-2-4h6l3 7zM36 10l2-4h-6l-3 7z" fill="${F('--pg-skora-braz')}"/><path d="M9 24h7v5H9zM32 24h7v5h-7z" fill="${F('--pg-skora-braz')}"/><rect x="13" y="24.5" width="3" height="4" fill="${F('--pg-zloto')}" stroke-width="1.2"/><rect x="32" y="24.5" width="3" height="4" fill="${F('--pg-zloto')}" stroke-width="1.2"/><g fill="${F('--pg-stal-d')}" stroke="none"><circle cx="15" cy="17" r="1.2"/><circle cx="33" cy="17" r="1.2"/><circle cx="18" cy="33" r="1.2"/><circle cx="30" cy="33" r="1.2"/></g>`},
  {k:'C',t:'Żebrowany, złoty brzeg',s:()=>`<path d="M12 9l7 3q5 4 10 0l7-3 4 6-2 17q-14 12-28 0L8 15z" fill="${F('--pg-stal')}"/><path d="M13 12l6 2.6q5 4 10 0l6-2.6 2.6 4-1.8 15q-12.6 10-25.6 0L10.4 16z" stroke="${F('--pg-zloto')}" stroke-width="1.6" fill="none"/><path d="M24 17v19M19 18l-1 15M29 18l1 15" stroke="${F('--pg-stal-d')}" stroke-width="1.4"/><path d="M24 17v19" stroke="${F('--pg-stal-j')}" stroke-width="1.2"/>`}]},
 {id:'trzewiki',name:'Trzewiki Gońca',sub:'Nagroda za eskortę Kupca (zadanie C). W grze już są, ikona jest rysowana z postaci.',ref:1,w:[
  {k:'A',t:'Ze skrzydełkiem',s:()=>`<path d="M15 7h12v20l9 4c4 2 5 5 4 9H13z" fill="${F('--pg-but-czerwien')}"/><path d="M13 7h16v5H13z" fill="${F('--pg-zloto')}"/><path d="M13 40h27v3H13z" fill="${F('--pg-skora-braz')}"/><path d="M13 18c-5-1-8-4-8-7 3 1 5 1 8 0-3-1-5-3-5-5 3 1 5 2 5 4" fill="${F('--pg-len')}"/>`},
  {k:'B',t:'Sznurowane',s:()=>`<path d="M15 7h12v20l9 4c4 2 5 5 4 9H13z" fill="${F('--pg-skora-jasna')}"/><path d="M18 11l6 3M24 11l-6 3M18 16l6 3M24 16l-6 3M18 21l6 3M24 21l-6 3" stroke="${F('--pg-rzemien')}" stroke-width="1.4"/><path d="M13 7h16v4H13z" fill="${F('--pg-but-czerwien')}"/><path d="M13 40h27v3H13z" fill="${F('--pg-skora-braz')}"/>`},
  {k:'C',t:'Para, złoty mankiet',s:()=>`<path d="M20 5h10v17l8 4c3 1 4 4 3 7H18z" fill="${F('--pg-but-czerwien')}" opacity=".85"/><path d="M10 12h11v18l8 4c3 2 4 4 3 8H8z" fill="${F('--pg-but-czerwien')}"/><path d="M8 12h15v4H8zM18 5h14v4H18z" fill="${F('--pg-zloto')}"/><path d="M8 41h24v3H8z" fill="${F('--pg-skora-braz')}"/>`}]},
 {id:'skora',name:'Skóra Alfy',sub:'Skóra wilka alfy (zadanie F): oddać Bartoszowi albo sprzedać.',w:[
  {k:'A',t:'Rozpięta, z łbem',s:()=>`<path d="M17 12l-2-7 5 4h8l5-4-2 7c5 1 9 4 9 9-2 4-1 8 0 13-4 1-6 3-6 6h-4l-2-4h-6l-2 4h-4c0-3-2-5-6-6 1-5 2-9 0-13 0-5 4-8 9-9z" fill="${F('--pg-wilk')}"/><path d="M19 22q5 4 10 0v12q-5 3-10 0z" fill="${F('--pg-wilk-j')}" stroke="none"/><path d="M20 9l2 3M28 9l-2 3" stroke-width="1.4"/><path d="M24 40v5" stroke-width="2.4"/>`},
  {k:'B',t:'Zwinięta',s:()=>`<path d="M9 17h26a7 9 0 0 1 0 18H9z" fill="${F('--pg-wilk')}"/><ellipse cx="9" cy="26" rx="5" ry="9" fill="${F('--pg-wilk-d')}"/><ellipse cx="9" cy="26" rx="2" ry="4" fill="${F('--pg-wilk')}"/><path d="M18 17v18M27 17v18" stroke="${F('--pg-rzemien')}" stroke-width="3"/><path d="M14 20l2-3M22 20l2-3M31 20l2-3" stroke="${F('--pg-wilk-j')}" stroke-width="1.4"/>`},
  {k:'C',t:'Z białą blizną',s:()=>`<path d="M10 12c4 2 8 0 14 0s10 2 14 0c-2 6 0 10 0 14s-2 8 0 14c-4-2-8 0-14 0s-10-2-14 0c2-6 0-10 0-14s2-8 0-14z" fill="${F('--pg-wilk')}"/><path d="M22 13v26q2 1 4 0V13z" fill="${F('--pg-wilk-d')}" stroke="none"/><path d="M14 30l10-10M17 33l10-10M20 36l10-10" stroke="${F('--pg-blizna')}" stroke-width="2"/>`}]},
 {id:'kaftan',name:'Kaftan z Alfy',sub:'Kaftan szyty ze skóry alfy.',w:[
  {k:'A',t:'Futrzany kołnierz',s:()=>`<path d="M15 11l-7 5 2 12 5-2v16h18V26l5 2 2-12-7-5z" fill="${F('--pg-skora-braz')}"/><path d="M14 9q10 8 20 0l2 4q-12 9-24 0z" fill="${F('--pg-wilk')}"/><path d="M16 12l1 3M20 14l1 3M28 14l-1 3M32 12l-1 3" stroke="${F('--pg-wilk-j')}" stroke-width="1.2"/><path d="M15 33h18v3H15z" fill="${F('--pg-rzemien')}"/><path d="M24 17v24" stroke-opacity=".35"/>`},
  {k:'B',t:'Futrem na zewnątrz',s:()=>`<path d="M16 8l-5 4 1 29h24l1-29-5-4-4 5h-8z" fill="${F('--pg-wilk')}"/><path d="M20 13q4 3 8 0l-1 28h-6z" fill="${F('--pg-wilk-j')}" stroke="none"/><path d="M22 18l4 3M26 18l-4 3M22 25l4 3M26 25l-4 3M22 32l4 3M26 32l-4 3" stroke="${F('--pg-rzemien')}" stroke-width="1.4"/><path d="M13 16l2 2M13 24l2 2M33 16l2 2M33 24l2 2" stroke="${F('--pg-wilk-d')}" stroke-width="1.4"/>`},
  {k:'C',t:'Z kapturem z łba',s:()=>`<path d="M14 21l-6 4 2 12 5-2v8h18v-8l5 2 2-12-6-4z" fill="${F('--pg-skora-braz')}"/><path d="M15 22l-1-11-2-7 6 4h12l6-4-2 7-1 11q-9 6-18 0z" fill="${F('--pg-wilk')}"/><path d="M18 15h3M27 15h3" stroke-width="1.6"/><path d="M20 21q4 3 8 0l-1 4h-6z" fill="${F('--pg-wilk-j')}"/><path d="M24 27v16" stroke-opacity=".35"/>`}]}
];
const icon=inner=>`<svg viewBox="2 2 44 44" aria-hidden="true"><g fill="none" stroke="${K('--pg-tusz')}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`;

// ---------- wybór (zapamiętany w przeglądarce) ----------
const KEY='grafiki2-wybor';let wybor={};try{wybor=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){}
const SEKCJE=[...POSTACIE.map(p=>[p.id,p.name]),['grob','Grób'],...ICONY.map(i=>[i.id,i.name])];
function podsumuj(){const t=SEKCJE.map(([id,n])=>n+': '+(wybor[id]||'—')).join('; ');$('wyborTxt').textContent=t;try{localStorage.setItem(KEY,JSON.stringify(wybor))}catch(e){}}
function radio(sek,k,label){const id='w-'+sek+'-'+k;return `<label class="pick" for="${id}"><input type="radio" name="w-${sek}" id="${id}" value="${k}"${wybor[sek]===k?' checked':''}> ${label}</label>`}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function rysuj(){
 // postacie
 $('postacie').innerHTML=POSTACIE.map(p=>`<section class="sek" id="${p.id}"><header class="sh"><h2>${esc(p.name)}</h2><p>${esc(p.sub)}</p></header>
  ${p.id==='jagna'?`<div class="uwaga"><div class="ref" id="jagnaRef"></div><div><h3>Czy obecny portret Jagny pasuje?</h3><p>Nie w całości. Obecna Jagna (<code>HEROES.jagna</code>) to wzór „postaci walczącej”: przeszywanica, krótki miecz, okrągła tarcza, sylwetka klepsydry w odmianie szczupłej. Córka szefowej łaźni w tym stroju nie przejdzie. Twarz pasuje: piegi i rudy warkocz zachowuje wariant A, ale bez zmrużonych oczu nie widać podobieństwa do Bogny, więc we wszystkich wariantach dałem jej oczy matki (słabiej zmrużone) i ten sam nos.</p></div></div>`:''}
  <div class="grid3">${p.w.map(v=>`<article class="karta"><h3>${v.k}. ${esc(v.t)}</h3><p class="opis">${esc(v.d)}</p>
   <div class="figs"><div class="por" data-p="${p.id}${v.k}"></div><div class="cal" data-c="${p.id}${v.k}"></div></div>
   <div class="mp" data-m="${p.id}${v.k}"></div>${radio(p.id,v.k,'Wybieram '+v.k)}</article>`).join('')}</div>
  ${p.id==='jagna'?`<div class="para"><h3>Matka i córka obok siebie</h3><div class="paraRow" id="para"></div><p class="cap">Bogna i Jagna w tym samym wariancie, w skali gry. Sylwetki mają się różnić już z daleka.</p></div>`:''}
 </section>`).join('');
 for(const p of POSTACIE)for(const v of p.w){const C=v.C();document.querySelector(`[data-p="${p.id}${v.k}"]`).innerHTML=portret(C);document.querySelector(`[data-c="${p.id}${v.k}"]`).innerHTML=calosc(C);document.querySelector(`[data-m="${p.id}${v.k}"]`).append(mapaKarta(v.m))}
 const J=C39.HEROES.jagna;$('jagnaRef').innerHTML=svgSized(C39.figure(J,J.eq));
 const pr=$('para');['A','B','C'].forEach(k=>{const [cv,g]=cnv(64,40,3,'pix');ground(g,2,2,-1);const bm=POSTACIE[0].w.find(v=>v.k===k).m,jm=POSTACIE[1].w.find(v=>v.k===k).m;g.fillStyle=K('--pg-cien');g.fillRect(9,33,14,3);g.fillRect(41,33,14,3);sprite(g,16,24,bm);sprite(g,48,24,jm);const f=document.createElement('figure');f.append(cv);const fc=document.createElement('figcaption');fc.textContent='Bogna '+k+' · Jagna '+k;f.append(fc);pr.append(f)});
 // grób
 $('grobGrid').innerHTML=GROBY.map(g=>`<article class="karta"><h3>${g.k}. ${esc(g.t)}</h3><p class="opis">${esc(g.d)}</p><div class="gr" data-g="${g.k}"></div>${radio('grob',g.k,'Wybieram '+g.k)}</article>`).join('');
 for(const g of GROBY)document.querySelector(`[data-g="${g.k}"]`).append(grob(g.k));
 // ikony
 $('ikony').innerHTML=ICONY.map(i=>`<div class="irow" id="ik-${i.id}"><div class="ihead"><h3>${esc(i.name)}</h3><p>${esc(i.sub)}</p></div><div class="ivars">
  ${i.ref?`<div class="ic ref2"><div class="slot">${C39.itemSVG({slot:'boots',base:'gonca'})}</div><p>Obecna w grze</p></div>`:''}
  ${i.w.map(v=>`<div class="ic"><div class="slot">${icon(v.s())}</div><div class="slot sm">${icon(v.s())}</div><p>${v.k}. ${esc(v.t)}</p>${radio(i.id,v.k,v.k)}</div>`).join('')}</div></div>`).join('');
 podsumuj();
}

// motyw strony: Auto (jak przeglądarka / widok) albo wymuszony; html.ciemny jak w grze
const MK='grafiki2-motyw';let tryb='auto';try{tryb=localStorage.getItem(MK)||'auto'}catch(e){}
function motyw(){const vt=document.documentElement.dataset.theme,dark=tryb==='ciemny'||tryb==='auto'&&(vt?vt==='dark':matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('ciemny',dark);for(const b of document.querySelectorAll('#motyw button'))b.setAttribute('aria-pressed',b.dataset.t===tryb)}
document.getElementById('motyw').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tryb=b.dataset.t;try{localStorage.setItem(MK,tryb)}catch(_){};motyw()});
new MutationObserver(motyw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',motyw);
document.addEventListener('change',e=>{const t=e.target;if(t.type==='radio'&&t.name.startsWith('w-')){wybor[t.name.slice(2)]=t.value;podsumuj()}});
$('kopiuj').addEventListener('click',async()=>{try{await navigator.clipboard.writeText('Wybór grafik: '+$('wyborTxt').textContent);$('kopiuj').textContent='Skopiowane'}catch(e){$('kopiuj').textContent='Zaznacz tekst i skopiuj ręcznie'}setTimeout(()=>$('kopiuj').textContent='Kopiuj wybór',2500)});
fetch('proj.css').then(r=>r.text()).then(t=>{$('zmienne').textContent=t}).catch(()=>{$('zmienne').textContent='(nie udało się wczytać proj.css)'});
motyw();rysuj();
}
