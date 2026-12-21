/* edytor.js — edytor postaci: suwaki do parametrów silnika chars-edytor.js (ciało, poza, części twarzy, strój), postać na mapie, 3 propozycje, eksport. */
{
const {K,POSTACIE,sprite,ground}=window.W2, C39=window.Chars39, H=C39.HEROES;
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>o===undefined?undefined:JSON.parse(JSON.stringify(o));
const get=(o,p)=>p.split('.').reduce((a,k)=>a==null?undefined:a[k],o);
const set=(o,p,v)=>{const ks=p.split('.');let a=o;for(const k of ks.slice(0,-1)){if(a[k]==null||typeof a[k]!=='object')a[k]={};a=a[k]}if(v===undefined)delete a[ks.at(-1)];else a[ks.at(-1)]=v};
const toHex=v=>{if(!v)return '#000000';if(v.startsWith('--'))v=K(v);if(/^#[0-9a-f]{3}$/i.test(v))v='#'+[...v.slice(1)].map(c=>c+c).join('');return v.slice(0,7).toLowerCase()};

// ---------- postać na mapie: parametry edytora → parametry sprite() ----------
function mapFromOld(m){const c=v=>v?toHex(v):undefined;return {plec:m.f?'k':'m',syl:m.f?(m.wide?'pelna':'smukla'):({thin:'chudy',belly:'brzuch'}[m.build]||'barczysty'),
 nakrycie:m.kerch?'chusta':m.hat==='straw'?'kapelusz':m.hat==='cap'?'czapka':'brak',wl:m.bald?'lyse':m.braid?'warkocz':m.longhair?'dlugie':'krotkie',
 fartuch:!!m.apron,klucze:!!m.keys,rekawy:!!m.rolled,mruz:!!m.squint,zarost:m.beard||'brak',narzedzie:({fork:'widly'}[m.tool]||m.tool||'brak'),
 skin:c(m.skin),hair:c(m.hair),dress:c(m.dress||m.cloth),bodice:c(m.bodice||m.dress),skirt:c(m.skirt||m.dress||m.cloth),sash:c(m.sash||m.dress),apron:c(m.apron)||toHex('--pg-len'),kerch:c(m.kerch)||toHex('--pg-len'),cloth:c(m.cloth||m.dress)}}
function mapFromC(C){const L=C.look,E=C.eq,fem=!!C.body.fem;return {plec:fem?'k':'m',syl:fem?((C.body.hp||30)>33?'pelna':'smukla'):((C.body.belly||0)>12?'brzuch':(C.body.sw||40)<34?'chudy':'barczysty'),
 nakrycie:E.helm==='kerchief'?'chusta':E.helm==='straw'?'kapelusz':['cap','chaperon','hood','coif'].includes(E.helm)?'czapka':'brak',
 wl:L.style==='bald'?'lyse':L.style==='braid'?'warkocz':['long','part','wavy','fringe'].includes(L.style)?'dlugie':'krotkie',
 fartuch:!!E.apron||E.armor==='farmer',klucze:!!E.keys,rekawy:!!E.rolled,mruz:C.face.eyes==='mruz'||C.face.eyes==='narrow',zarost:['full','moustache','stubble'].includes(L.beard)?L.beard:'brak',
 narzedzie:({pitchfork:'widly',spear:'spear',hammer:'hammer',hatchet:'hatchet'}[E.weapon])||'brak',
 skin:toHex(L.skin),hair:toHex(L.hair),dress:toHex(E.col||'#c8b88f'),bodice:toHex(E.bodice||E.col||'#c8b88f'),skirt:toHex(E.skirt||E.col||'#c8b88f'),sash:toHex(E.sash||E.col||'#c8b88f'),apron:toHex(E.apronCol||'--pg-len'),kerch:toHex(E.kerch||'--pg-len'),cloth:toHex(E.col||'#c8b88f')}}
function spriteParams(M){const k=M.plec==='k';return {f:k,wide:k&&M.syl==='pelna',build:{chudy:'thin',brzuch:'belly'}[M.syl]||'broad',skin:M.skin,hair:M.hair,
 dress:k?M.dress:undefined,bodice:k?M.bodice:undefined,skirt:k?M.skirt:undefined,sash:k?M.sash:undefined,cloth:M.cloth,
 apron:M.fartuch?(k?M.apron:M.apron):undefined,kerch:k&&M.nakrycie==='chusta'?M.kerch:undefined,hat:!k&&M.nakrycie==='kapelusz'?'straw':!k&&M.nakrycie!=='brak'?'cap':undefined,
 keys:M.klucze,rolled:M.rekawy,squint:M.mruz,braid:M.wl==='warkocz',longhair:M.wl==='dlugie',bald:M.wl==='lyse',beard:M.zarost==='brak'?null:M.zarost,tool:({widly:'fork'}[M.narzedzie])||(M.narzedzie==='brak'?null:M.narzedzie)}}

// ---------- postacie startowe ----------
const BASES=[];
for(const p of POSTACIE)for(const v of p.w)BASES.push({id:p.id,name:p.name,v:v.k,t:v.t,make:()=>{const C=clone(v.C());C.pose=C.pose||{};return {C,M:mapFromOld(v.m)}}});
const GAME=[['giermek','Giermek'],['bogna','Bogna, gospodyni łaźni'],['jagna48','Jagna, córka Bogny'],['stach','Stach, rolnik'],['olek','Olek'],['jakub','Jakub Bednarz'],['dobromir','Dobromir'],['brunon','Brunon'],['mateusz','Ksiądz Mateusz'],['kupiec','Kupiec'],['rolnik','Rolnik'],['jagna','Jagna (stara)'],['zosia','Zosia'],['marysia','Marysia'],['hanka','Hanka'],['dorota','Dorota'],['agata','Agata'],['kasia','Kasia'],['ewa','Ewa']];
for(const [k,n] of GAME)if(H[k])BASES.push({id:'gra-'+k,name:n,v:'',t:'z gry',make:()=>{const C=clone(H[k]);C.pose=C.pose||{};C.face.extras=C.face.extras||[];return {C,M:mapFromC(C)}}});
BASES.push({id:'wzor1',name:'Wzór: Propozycja 1',v:'',t:'kukła ze wzoru',make:()=>{const b=BASES.find(x=>x.id==='bogna').make();b.C.body={...b.C.body,...Cialo.WZOR1};b.C.name='Propozycja 1';return b}});  // ciało dokładnie jak wzór, punkt wyjścia do zmian
const CHARS=[...new Map(BASES.map(b=>[b.id,b.name])).entries()];

// ---------- opisy kontrolek ----------
const FEM=s=>!!s.C.body.v2, MALE=s=>!s.C.body.v2;
const opt=a=>a.map(x=>Array.isArray(x)?x:[x,x]);
const R=(p,l,min,max,st,def,iff)=>({t:'r',p,l,min,max,st,def,iff});
const S=(p,l,opts,def,iff)=>({t:'s',p,l,o:opt(opts),def,iff});
const Cc=(p,l,iff,def)=>({t:'c',p,l,iff,def});
const B=(p,l,iff,def)=>({t:'b',p,l,iff,def});
function applyWzorK(C,val){
 const W=Cialo.SYLWETKI_K, x=Math.max(1,Math.min(W.length,val))-1, i=Math.floor(x), j=Math.min(W.length-1,i+1), t=x-i;
 const A=W[i], B0=W[j], lerp=(a,b)=>a+(b-a)*t;
 C.body.tusza=0;C.body._wzor=+val.toFixed(1);
 for(const k of Object.keys(A.body)){const va=A.body[k],vb=B0.body[k];C.body[k]=typeof va==='number'?+lerp(va,vb).toFixed(3):(t<.5?va:vb);}
 for(const k of Object.keys(A.profil)){C.profil[k]=+lerp(A.profil[k],B0.profil[k]).toFixed(3);}
 C.face.doubleChin=t<.5?A.dc:B0.dc;
}
function TFC(part,pair,sub){const b=`C.face.tf.${part}${sub||''}`;return pair?[
  R(b+'.d','Rozstaw (od środka twarzy)',-8,8,.1,0),R(b+'.y','Przesunięcie w pionie (+ w dół)',-10,10,.1,0),R(b+'.s','Wielkość',.4,2,.01,1),
  R(b+'.sx','Szerokość',.4,2,.01,1),R(b+'.sy','Wysokość kształtu',.4,2,.01,1),R(b+'.r','Obrót wokół własnej osi (°)',-60,60,1,0),R(b+'.o','Obrót wokół środka twarzy (°)',-40,40,1,0)]
 :[R(b+'.x','Przesunięcie w poziomie',-12,12,.1,0),R(b+'.y','Przesunięcie w pionie (+ w dół)',-12,12,.1,0),R(b+'.s','Wielkość',.4,2,.01,1),
  R(b+'.sx','Szerokość',.4,2,.01,1),R(b+'.sy','Wysokość kształtu',.4,2,.01,1),R(b+'.r','Obrót wokół własnej osi (°)',-60,60,1,0),R(b+'.o','Obrót wokół środka twarzy (°)',-40,40,1,0)]}
const EYES=[['migdal','rysowane: migdałowe'],['duze','rysowane: duże, łagodne'],['kocie','rysowane: kocie'],['opadajace','rysowane: opadające'],['bystre','rysowane: bystre'],['spokojne','rysowane: półprzymknięte'],['mruz','zmrużone (rodzinne)'],['doe','sarnie'],['round','okrągłe'],['bright','błyszczące'],['hero','spod powiek'],['narrow','kreski'],['sleepy','senne'],['happy','roześmiane'],['wide','wytrzeszczone'],['angry','gniewne'],['cross','zez'],['patch','opaska']];
const MOUTHS=[['lips','usta pełne'],['lipsSmile','usta w uśmiechu'],['laugh','śmiech'],['smile','uśmiech'],['halfsmile','półuśmiech'],['smirk','krzywy uśmiech'],['flat','prosta linia'],['frown','smutne'],['grin','szeroki uśmiech'],['chad','zęby'],['tooth','jeden ząb'],['gape','rozdziawione'],['snarl','warczenie']];
const NOSES=[['n_greek','grecki'],['straight','prosty'],['small','mały'],['n_button','guzik'],['n_snub','zadarty'],['n_long','długi'],['n_round','okrągły'],['n_broad','szeroki'],['n_strong','mocny'],['n_roman','rzymski'],['n_hookish','haczykowaty'],['n_broken','złamany'],['n_wings','skrzydełka'],['n_tri','trójkąt'],['n_dots','dziurki'],['n_shadow','cień'],['big','duży'],['hook','orli'],['bulb','kartofel']];
const HAIRS=[['bun','kok'],['braid','warkocz'],['part','przedziałek, długie'],['wavy','falowane'],['long','długie'],['fringe','grzywka'],['short','krótkie'],['swept','zaczesane'],['messy','zmierzwione'],['tousled','rozczochrane'],['quiff','czub'],['slick','gładkie'],['tonsure','tonsura'],['bald','łysy']];
const HELMS=[['none','brak'],['kerchief','chusta'],['ribbon','wstążka'],['wreath','wianek'],['straw','słomkowy kapelusz'],['cap','czapka'],['chaperon','kaptur z ogonem'],['hood','kaptur'],['coif','czepiec kolczy'],['nasal','hełm z nosalem'],['kettle','kapalin'],['great','hełm garnczkowy']];
const ARMORS=[['dress','suknia z gorsetem'],['shift','koszula i spódnica'],['farmer','koszula z fartuchem'],['shirt','koszula'],['tunic','kaftan'],['robe','suknia kupiecka'],['cassock','sutanna'],['gambeson','przeszywanica'],['leather','skórznia'],['mail','kolczuga'],['plate','płyty']];
const WEAPONS=[['none','nic'],['pitchfork','widły'],['spear','oszczep'],['hammer','młotek'],['hatchet','toporek'],['axe','topór'],['club','pałka'],['staff','kij'],['dagger','sztylet'],['short','krótki miecz'],['sword','miecz'],['mace','buzdygan'],['great','miecz dwuręczny'],['maul','młot dwuręczny'],['flower','kwiat'],['besom','wiecheć']];
const LEFTS=[['none','nic'],['towel','ręcznik'],['bucket','cebrzyk'],['basket','koszyk'],['purse','sakiewka'],['book','księga'],['round','tarcza okrągła'],['buckler','puklerz'],['heater','tarcza'],['kite','tarcza migdałowa']];
const EXTRAS=[['freckles','piegi'],['nosefreckles','piegi na nosie'],['blush','rumieńce'],['dimples','dołeczki'],['mole','pieprzyk'],['cheekbones','kości policzkowe'],['kurze','kurze łapki'],['wrinkles','zmarszczki'],['cleft','dołek w brodzie'],['scar','blizna'],['doublechin','podwójny podbródek'],['unibrow','zrośnięte brwi']];

const GROUPS=[
 {n:'Sylwetka',open:1,k:'cialo',c:[{t:'hint',h:'Ciało w trybie Bez ubrania rysuje się z jednego modelu: każdy suwak zmienia przód i profil naraz.'},
  {t:'sub',h:'Wzorce sylwetki kobiecej (1–12)',iff:FEM},{t:'wzorK',iff:FEM},R('C.body._wzor','Typ sylwetki (przejście 1 → 12)',1,12,.1,3,FEM),
  {t:'sub',h:'Ogólne wymiary'},R('C.body.tusza','Tusza całej sylwetki (− szczuplej, + grubiej)',-1,1,.01,0),R('C.body.h','Wzrost',.7,1.25,.01,1),R('C.body.hs','Wielkość głowy',.75,1.2,.01,.95),R('C.body.nk','Długość szyi',0,10,.1,5),R('C.body.nw','Szerokość szyi',.6,1.6,.01,1),
  R('C.body.ct','Wysokość barków',84,108,.5,s=>s.C.body.v2?100:96),R('C.body.mies','Mięśnie (zarys)',0,1,.01,0),R('C.body.obrys','Grubość obrysu ciała (bez ubrania)',1,5,.1,s=>s.C.body.v2||s.C.body.fem?2.6:3.6)]},
 {n:'Tułów',open:1,k:'tulow',c:[{t:'sub',h:'Z przodu'},R('C.body.sh','Barki',18,44,.5,30,FEM),R('C.body.ch','Klatka piersiowa',16,44,.5,28,FEM),R('C.body.wa','Talia',11,38,.5,18,FEM),R('C.body.hp','Biodra',18,50,.5,32,FEM),R('C.body.wy','Wysokość talii',.36,.58,.005,.44,FEM),
  R('C.body.sw','Barki',24,68,.5,46,MALE),R('C.body.w','Biodra i pas',12,40,.5,26,MALE),R('C.pose.barkX','Barki: rozstaw',-8,10,.1,0),R('C.pose.barkY','Barki: wysokość (+ w dół)',-8,10,.1,0),
  {t:'sub',h:'Z boku'},R('C.profil.tulow','Głębokość tułowia',.6,1.6,.01,1),R('C.body.klG','Głębokość klatki',.6,1.5,.01,1),R('C.body.pec','Klatka: wysunięcie (mięśnie piersiowe)',0,2.5,.01,1),R('C.body.pecY','Klatka: wysokość (0 wyżej, 1 niżej)',0,1,.01,.45),R('C.profil.plecy','Zaokrąglenie pleców (garb)',-1,3,.01,0),R('C.body.ledz','Wcięcie lędźwi',0,1.2,.01,.35)]},
 {n:'Brzuch',open:1,k:'brzuch',c:[R('C.body.tum','Wielkość brzucha',0,14,.1,0,FEM),R('C.body.belly','Wielkość brzucha',0,26,.5,6,MALE),R('C.body.brzY','Wysokość (+ niżej)',.15,.75,.01,.43),R('C.body.brzOp','Opadanie (fałd nad udami)',0,1,.01,0)]},
 {n:'Pośladki',open:1,k:'posladki',c:[R('C.body.pos','Wielkość',0,2.5,.01,1),R('C.body.posY','Wysokość (+ niżej)',.3,.8,.01,.575),R('C.body.posOp','Opadanie',0,1,.01,0)]},
 {n:'Ręce',k:'rece',c:[R('C.body.arm','Grubość rąk',8,34,.5,14),R('C.body.fr','Wielkość dłoni',5,16,.1,9),R('C.profil.reka','Ręka z boku: kąt (°, + do przodu)',-60,120,1,0)]},
 {n:'Nogi',open:1,k:'nogi',c:[{t:'hint',h:'Nogi zmieniają przód i profil naraz (w trybie Bez ubrania).'},
  {t:'sub',h:'Krok'},R('C.body.hy','Wysokość kroku (+ niżej, krótsze nogi)',172,206,.5,s=>s.C.body.v2?186:196),R('C.body.lgap','Prześwit między udami',0,8,.1,0,FEM),R('C.pose.legX','Rozstaw nóg z przodu',-6,10,.1,0),R('C.profil.krok','Krok z boku (rozstaw, °)',0,50,1,0),R('C.profil.unies','Krok z boku: uniesienie nogi (zgięcie kolana)',0,1,.01,0),
  {t:'sub',h:'Uda'},R('C.body.lw','Grubość nóg (całe nogi)',8,26,.5,14),R('C.body.udo','Grubość ud z przodu',.3,1.6,.01,1,FEM),R('C.body.udoP','Grubość ud z boku',.5,1.6,.01,1),
  {t:'sub',h:'Kolana'},R('C.body.kol','Szerokość kolan',.6,1.5,.01,1),R('C.body.kolX','Rozstaw kolan',-6,8,.1,0,FEM),
  {t:'sub',h:'Łydki'},R('C.body.lyd','Pełność łydek',.6,1.7,.01,1),R('C.body.lydY','Wysokość łydki (+ niżej)',.15,.55,.01,.3),
  {t:'sub',h:'Stopy'},R('C.body.kost','Grubość kostek i stóp',.6,1.6,.01,1),R('C.profil.stopa','Długość stopy (z boku)',.6,1.6,.01,1)]},
 {n:'Profil: twarz i postawa',open:1,k:'profil',c:[{t:'hint',h:'Rzeczy widoczne tylko z boku. Kształt ciała z boku ustawiasz w grupach Tułów, Brzuch, Pośladki, Biust i Nogi.'},
  R('C.profil.nos','Długość nosa',.4,2.2,.01,1),R('C.profil.garb','Garb nosa (− wklęsły)',-1.5,2.5,.05,0),R('C.profil.czubek','Czubek nosa (− zadarty, + opadły)',-2,2.5,.05,0),R('C.profil.usta','Wydatność ust z boku',.3,2,.01,1),R('C.profil.broda','Broda (− cofnięta, + wysunięta)',-4,4,.1,0),R('C.profil.zuchwa','Kąt żuchwy (− wyżej, + niżej)',-2,2,.05,0),R('C.profil.glowaX','Głowa w przód',-10,10,.1,0),R('C.profil.pochyl','Pochylenie całej postaci (°)',-20,20,1,0),
  B('C.profil.lewo','Patrzy w lewo')]},
 {n:'Wiek',open:1,k:'wiek',c:[S('C.face.age','Wiek',[['mlody','młoda dorosła'],['dojrzaly','dojrzała dorosła'],['stary','staruszka']],s=>C39.ageDefault(s.C.face),FEM),
  S('C.face.age','Wiek',[['mlody','młody dorosły'],['dojrzaly','dojrzały dorosły'],['stary','staruszek']],s=>C39.ageDefault(s.C.face),MALE),
  R('C.look.siwy','Siwizna włosów',0,1,.01,s=>({stary:.75,dojrzaly:.12}[s.C.face.age??C39.ageDefault(s.C.face)]||0)),
  {t:'hint',h:'Wiek zmienia twarz sam: zmarszczki, worki pod oczami, siwiznę i postawę. Kształt oczu, nosa, ust i fryzura zostają.'}]},
 {n:'Biust',k:'biust',iff:FEM,c:[S('C.body.btpl','Kształt',[['kule','kule'],['zlaczone','złączone'],['lezki','łezki'],['drobne','drobne'],['rozchylone','rozchylone'],['boczne','boczne'],['smukle','smukłe'],['plytkie','płytkie'],['plaskie','płaskie']],'kule'),R('C.body.bsz','Wielkość',.05,1.2,.01,.5),
  R('C.body.bgap','Rozstaw na klatce (+ szerzej)',-6,12,.1,s=>(BUST3[s.C.body.btpl]||{}).gap??.6),R('C.body.btilt','Obrót każdej piersi (°, + na boki)',-45,45,1,s=>(BUST3[s.C.body.btpl]||{}).tilt||0),
  R('C.body.blift','Wysokość na klatce (+ w dół)',-10,10,.1,0),R('C.body.bdx','Przesunięcie w poziomie',-8,8,.1,0),R('C.body.bobr','Obrót pary wokół środka klatki (°)',-30,30,1,0),
  R('C.body.bsx','Szerokość kształtu',.5,1.6,.01,1),R('C.body.bsy','Wysokość kształtu',.5,1.6,.01,1),
  R('C.body.basz','Asymetria wielkości (+ lewa większa)',-.4,.4,.01,0),R('C.body.bdy','Asymetria wysokości (+ prawa niżej)',-6,6,.1,0),
  {t:'sub',h:'Z boku'},R('C.profil.biust','Wysunięcie',0,2,.01,1),R('C.profil.bOpad','Opadanie',-.5,1.2,.01,0),R('C.profil.bSzczyt','Wysokość szczytu (+ niżej)',-.3,.3,.01,0),R('C.profil.bGora','Pełność góry',-1,.8,.01,0),R('C.profil.bDol','Pełność dołu',-.8,.6,.01,0)]},
 {n:'Stawy: kukła',open:1,k:'stawy',c:[{t:'hint',h:'Widok „Kukła” pod podglądem. Kukła z tych samych wymiarów co ciało, stawy na zawiasach. Wybierz pozę bazową i odchylaj części suwakami. Prawa i lewa strona to strony postaci (prawa na obrazku po lewej).'},{t:'pozy'},
  {t:'sub',h:'Widok'},R('C.staw.widok','Obrót widoku wokół postaci (°, 90 = z boku)',-180,180,1,0),R('C.staw.widokP','Widok z góry (°)',-60,90,1,0),B('C.staw.lawa','Ława pod siedzącą postacią'),
  {t:'sub',h:'Całe ciało'},R('C.staw.cp','Pochylenie w przód (°, − w tył, ±90 leży)',-180,180,1,0),R('C.staw.cb','Przechył w bok (°, ±90 leży na boku)',-180,180,1,0),R('C.staw.co','Obrót wokół pionu (°)',-180,180,1,0),
  {t:'sub',h:'Talia (tułów nad biodrami)'},R('C.staw.tp','Skłon w przód (°, − w tył)',-60,90,1,0),R('C.staw.tb','Przechył w bok (°)',-45,45,1,0),R('C.staw.to','Skręt (°)',-60,60,1,0),B('C.staw.zwis','Ręce zwisają przy skłonie (grawitacja)',null,true),
  {t:'sub',h:'Głowa'},R('C.staw.gp','Kiwnięcie w dół (°, − w górę)',-50,60,1,0),R('C.staw.gb','Przechył w bok (°)',-40,40,1,0),R('C.staw.go','Obrót w bok (°)',-80,80,1,0),
  {t:'sub',h:'Prawa ręka'},R('C.staw.rP.p','Bark: w przód (°, − w tył)',-60,180,1,0),R('C.staw.rP.b','Bark: w bok, od ciała (°)',-20,180,1,0),R('C.staw.rP.o','Bark: skręt ręki (°)',-90,90,1,0),R('C.staw.rP.l','Łokieć: zgięcie (°)',0,150,1,0),
  {t:'sub',h:'Lewa ręka'},R('C.staw.rL.p','Bark: w przód (°, − w tył)',-60,180,1,0),R('C.staw.rL.b','Bark: w bok, od ciała (°)',-20,180,1,0),R('C.staw.rL.o','Bark: skręt ręki (°)',-90,90,1,0),R('C.staw.rL.l','Łokieć: zgięcie (°)',0,150,1,0),
  {t:'sub',h:'Prawa noga'},R('C.staw.nP.p','Biodro: udo w przód (°, − w tył)',-45,140,1,0),R('C.staw.nP.b','Biodro: udo w bok (°)',-30,90,1,0),R('C.staw.nP.o','Biodro: skręt nogi (°)',-60,60,1,0),R('C.staw.nP.k','Kolano: zgięcie (°)',0,160,1,0),R('C.staw.nP.s','Stopa: palce w dół (°, − w górę)',-30,60,1,0),
  {t:'sub',h:'Lewa noga'},R('C.staw.nL.p','Biodro: udo w przód (°, − w tył)',-45,140,1,0),R('C.staw.nL.b','Biodro: udo w bok (°)',-30,90,1,0),R('C.staw.nL.o','Biodro: skręt nogi (°)',-60,60,1,0),R('C.staw.nL.k','Kolano: zgięcie (°)',0,160,1,0),R('C.staw.nL.s','Stopa: palce w dół (°, − w górę)',-30,60,1,0)]},
 {n:'Poza: ręce i głowa',k:'poza',c:[R('C.pose.rA','Prawa ręka: kąt od ciała (°)',-40,130,1,0),R('C.pose.rL','Prawa ręka: długość',.6,1.4,.01,1),R('C.pose.lA','Lewa ręka: kąt od ciała (°)',-40,130,1,0),R('C.pose.lL','Lewa ręka: długość',.6,1.4,.01,1),
  
  R('C.pose.gx','Głowa: przesunięcie w poziomie',-12,12,.1,0),R('C.pose.gy','Głowa: przesunięcie w pionie',-14,14,.1,0),R('C.pose.gr','Głowa: przechylenie (°)',-30,30,1,0),R('C.pose.gs','Głowa: wielkość',.7,1.4,.01,1)]},
 {n:'Głowa i twarz',k:'glowa',c:[R('C.face.hw','Szerokość twarzy',12,22,.1,16),R('C.face.hh','Wysokość twarzy',16,25,.1,20.5),R('C.face.jaw','Szczęka',0,7,.1,0),S('C.face.jawShape','Kształt twarzy',[['','owalna (z gry)'],['square','kanciasta (z gry)'],['oval','owal łagodny'],['round','okrągła'],['heart','serce'],['triangle','trójkąt (gruszka)'],['diamond','romb'],['rectangle','prostokąt'],['long','pociągła']],''),R('C.face.chin','Szerokość brody',.2,.8,.01,.45,s=>!!s.C.face.jawShape),R('C.face.jawW','Szerokość żuchwy',.6,1.2,.01,1,s=>!!s.C.face.jawShape),B('C.face.fem','Rysy kobiece (rzęsy, usta)'),Cc('C.look.skin','Skóra')]},
 {n:'Oczy',open:1,k:'oczy',c:[S('C.face.eyes','Rodzaj',EYES,'mruz'),R('C.face.mruz','Siła zmrużenia',0,1,.01,.7,s=>s.C.face.eyes==='mruz'),Cc('C.face.eyeCol','Kolor tęczówki',s=>['mruz','doe','migdal','duze','kocie','opadajace','bystre','spokojne'].includes(s.C.face.eyes),'#5a3a22'),{t:'pair',part:'oczy'},...TFC('oczy',1)]},
 {n:'Brwi',k:'brwi',c:[S('C.face.browShape','Kształt',[['','proste'],['arch','łuk']],''),R('C.face.brow','Nachylenie (− gniewne, + zmartwione)',-1.2,1.2,.01,0),R('C.face.browW','Grubość',.8,3.4,.05,1.6),R('C.face.browUp','Uniesienie',-3,5,.1,0),R('C.face.browArch','Uniesiona prawa brew',0,4,.1,0),{t:'pair',part:'brwi'},...TFC('brwi',1)]},
 {n:'Nos',k:'nos',c:[S('C.face.nose','Rodzaj',NOSES,'n_greek'),...TFC('nos',0)]},
 {n:'Usta',k:'usta',c:[S('C.face.mouth','Rodzaj',MOUTHS,'lips'),Cc('C.face.lipCol','Kolor ust',null,'#c0605a'),...TFC('usta',0)]},
 {n:'Uszy',k:'uszy',c:[R('C.face.ears','Wielkość uszu',.5,1.5,.01,1),{t:'pair',part:'uszy'},...TFC('uszy',1)]},
 {n:'Policzki i znaki',k:'policzki',c:[S('C.face.doubleChin','Podwójny podbródek',[['','z cechy lub tuszy'],['none','brak'],['soft','lekki fałd'],['round','pełny, miękki'],['heavy','ciężki']],''),{t:'x'},{t:'pair',part:'policzki'},...TFC('policzki',1)]},
 {n:'Włosy',open:1,k:'wlosy',c:[S('C.look.style','Fryzura',HAIRS,'bun'),Cc('C.look.hair','Kolor włosów'),...TFC('wlosy',0)]},
 {n:'Zarost',k:'zarost',c:[S('C.look.beard','Rodzaj',[['','brak'],['stubble','zarost'],['shadow','cień zarostu'],['jawline','wzdłuż żuchwy'],['moustache','wąs'],['full','pełna broda'],['long','długa broda']],''),...TFC('zarost',0)]},
 {n:'Nakrycie głowy',k:'nakrycie',c:[S('C.eq.helm','Rodzaj',HELMS,'none'),Cc('C.eq.kerch','Kolor chusty',s=>s.C.eq.helm==='kerchief','#efe7d2'),...TFC('nakrycie',0)]},
 {n:'Strój',open:1,k:'stroj',c:[S('C.eq.armor','Strój',ARMORS,'dress'),Cc('C.eq.col','Kolor stroju',null,s=>C39._k.SLEEVE[s.C.eq.armor]||'#c8b88f'),Cc('C.eq.bodice','Gorset',s=>s.C.eq.armor==='dress','#2e3b52'),Cc('C.eq.skirt','Spódnica',s=>['dress','shift'].includes(s.C.eq.armor),s=>s.C.eq.col||C39._k.SLEEVE[s.C.eq.armor]||'#c8b88f'),Cc('C.eq.sash','Pas',s=>['dress','shift'].includes(s.C.eq.armor),'#b8433a'),
  B('C.eq.rolled','Podwinięte rękawy'),B('C.eq.apron','Fartuch',FEM),Cc('C.eq.apronCol','Kolor fartucha',s=>s.C.eq.apron||s.C.eq.armor==='farmer',s=>s.C.eq.armor==='farmer'?'#b9ab84':'#efe7d2'),{t:'keys'},
  S('C.eq.pants','Spodnie',[['worn','zużyte'],['linen','lniane'],['leather','skórzane'],['quilt','pikowane'],['chausses','nogawice kolcze'],['plate','płytowe']],'worn',MALE),
  S('C.eq.boots','Buty',[['bose','boso'],['sandaly','sandały'],['lapcie','łapcie z onucami'],['drewniaki','drewniaki'],['shoes','trzewiki'],['cizmy','ciżmy'],['sznurowane','buty sznurowane'],['boots','buty'],['fur','buty z futrem'],['riding','jeździeckie z ostrogą'],['steel','stalowe'],['gonca','trzewiki gońca']],'shoes'),
  Cc('C.look.herald','Barwa herbowa 1',s=>['tunic','gambeson'].includes(s.C.eq.armor)||['heater','kite','round'].includes(s.C.eq.left)),Cc('C.look.herald2','Barwa herbowa 2',s=>['heater','kite'].includes(s.C.eq.left))]},
 {n:'Przedmioty w dłoniach',k:'przedmioty',c:[S('C.eq.weapon','Prawa dłoń',WEAPONS,'none'),R('C.pose.wR','Prawa: obrót (°)',-90,90,1,0),R('C.pose.wS','Prawa: wielkość',.5,1.6,.01,1),
  S('C.eq.left','Lewa dłoń',LEFTS,'none'),R('C.pose.iX','Lewa: przesunięcie w poziomie',-20,20,.5,0),R('C.pose.iY','Lewa: przesunięcie w pionie',-20,20,.5,0),R('C.pose.iR','Lewa: obrót (°)',-90,90,1,0),R('C.pose.iS','Lewa: wielkość',.5,1.6,.01,1)]},
 {n:'Postać na mapie',open:1,k:'mapa',c:[{t:'mapcol'},S('M.plec','Sylwetka: płeć',[['k','kobieta'],['m','mężczyzna']],'k'),S('M.syl','Sylwetka',[['pelna','pełna'],['smukla','smukła'],['barczysty','barczysty'],['chudy','chudy'],['brzuch','z brzuchem']],'smukla'),
  S('M.nakrycie','Nakrycie',[['brak','brak'],['chusta','chusta'],['kapelusz','kapelusz'],['czapka','czapka']],'brak'),S('M.wl','Włosy',[['krotkie','krótkie'],['dlugie','długie'],['warkocz','warkocz'],['lyse','łysy']],'krotkie'),
  S('M.zarost','Zarost',[['brak','brak'],['stubble','zarost'],['moustache','wąs'],['full','broda']],'brak',s=>s.M.plec==='m'),S('M.narzedzie','Narzędzie',[['brak','brak'],['widly','widły'],['spear','oszczep'],['hammer','młotek'],['hatchet','toporek']],'brak',s=>s.M.plec==='m'),
  B('M.fartuch','Fartuch'),B('M.klucze','Klucze',s=>s.M.plec==='k'),B('M.rekawy','Podwinięte rękawy',s=>s.M.plec==='k'),B('M.mruz','Zmrużone oczy',s=>s.M.plec==='k'),
  Cc('M.skin','Skóra'),Cc('M.hair','Włosy'),Cc('M.dress','Góra stroju',s=>s.M.plec==='k'),Cc('M.bodice','Gorset',s=>s.M.plec==='k'),Cc('M.skirt','Spódnica',s=>s.M.plec==='k'),Cc('M.sash','Pas',s=>s.M.plec==='k'),Cc('M.cloth','Odzienie',s=>s.M.plec==='m'),Cc('M.apron','Fartuch',s=>s.M.fartuch),Cc('M.kerch','Chusta',s=>s.M.nakrycie==='chusta'&&s.M.plec==='k')]}
];
const ALLR=GROUPS.flatMap(g=>g.c.filter(c=>c.t==='r').map(c=>({...c,g:g.k})));

// ---------- stan, cofanie, zapis ----------
let st=null, hist=[], fut=[], cur={id:'bogna',v:'A'}, pend=null;
const snap=()=>JSON.stringify({cur,st});
const KEY='edytor-postaci:';
const save=()=>{try{localStorage.setItem(KEY+cur.id,JSON.stringify({v:cur.v,st,r:1}));localStorage.setItem(KEY+'ostatnia',cur.id)}catch(e){}};
function commit(s0){if(!st)return;const now=snap();if(s0===now)return;hist.push(s0);if(hist.length>80)hist.shift();fut=[];undoBtns()}
function push(){pend=null;if(!st)return;hist.push(snap());if(hist.length>80)hist.shift();fut=[];undoBtns()}
function undoBtns(){$('cofnij').disabled=!hist.length;$('ponow').disabled=!fut.length}
function applySnap(raw){
 const prevId=cur.id, o=JSON.parse(raw);
 cur=o.cur;st=o.st;
 if(cur.id!==prevId){props=[];$('props').innerHTML='';}
 $('postac').value=cur.id;undoBtns();buildVariants();buildControls();draw();
}
function load(id,v,fresh){
 if(st)push();
 let saved=null;if(!fresh){try{saved=JSON.parse(localStorage.getItem(KEY+id)||'null')}catch(e){}}
 if(saved&&(saved.r||0)<1&&(id==='bogna'||id==='gra-giermek'))saved=null;  // 10.12: Bogna i Giermek wrócili do ustawień domyślnych, stare zapisy pomijane raz
 const base=BASES.find(b=>b.id===id&&(v==null||b.v===v))||BASES.find(b=>b.id===id);
 cur={id,v:saved&&!fresh?saved.v:base.v};st=saved&&!fresh?saved.st:base.make();
 st.C.face.tf=st.C.face.tf||{};st.C.face.extras=st.C.face.extras||[];st.C.pose=st.C.pose||{};st.C.profil=st.C.profil||{};
 props=[];$('props').innerHTML='';
 $('postac').value=id;buildVariants();buildControls();draw();save();
}
function buildVariants(){
 const bs=BASES.filter(b=>b.id===cur.id);
 $('warianty').innerHTML=bs.map(b=>`<button type="button" class="vb" data-v="${esc(b.v)}" aria-pressed="${b.v===cur.v}">${b.v?esc(b.v)+'. ':''}${esc(b.t)}</button>`).join('');
}

// ---------- rysowanie ----------
const sized=(svg,vb)=>{let s=svg.replace('<svg','<svg width="100%" height="100%" preserveAspectRatio="xMidYMid meet"');if(vb)s=s.replace(/viewBox="[^"]*"/,`viewBox="${vb}"`);return s};
// kukła: widok bez ubrań (strój w ustawieniach zostaje, zmienia się tylko rysunek)
const KK='edytor-postaci-kukla';let TRYB=0;try{TRYB=+(localStorage.getItem(KK)||0)||0}catch(e){}
let KUK=TRYB>0, KAT34=35;  // widok trzy czwarte (prototyp 21.12): kąt obrotu w stopniach
const eqView=C=>KUK?{...C.eq,armor:'kukla',pants:'kukla',boots:'kukla',helm:'none',weapon:'none',left:'none',apron:false,keys:undefined,rolled:false,col:undefined,skirt:undefined,_guides:true}:C.eq;
const noHands=C=>({...eqView(C),weapon:'none',left:'none',_guides:false});
// kadr na głowie: środek twarzy (z uwzględnieniem nakrycia) mierzony z rysunku, więc przesunięcie, obrót i wielkość głowy z suwaków nie wypychają jej z ramki
function centerHead(el,face){const svg=el.querySelector('svg'),g=svg&&svg.querySelector('.glowa');if(!g)return;
 let b;try{b=g.getBBox()}catch(e){return}if(!b.width)return;
 const c0=svg.getScreenCTM(),c1=g.getScreenCTM();if(!c0||!c1)return;
 const box=el2=>{const bb=el2.getBBox();if(!bb.width&&!bb.height)return null;const cm=svg.getScreenCTM().inverse().multiply(el2.getScreenCTM());
  const pts=[[bb.x,bb.y],[bb.x+bb.width,bb.y],[bb.x,bb.y+bb.height],[bb.x+bb.width,bb.y+bb.height]].map(([x,y])=>[cm.a*x+cm.c*y+cm.e,cm.b*x+cm.d*y+cm.f]);
  return {xs:pts.map(p=>p[0]),ys:pts.map(p=>p[1])}};
 const r0=box(g);if(!r0)return;
 const x0=Math.min(...r0.xs),x1=Math.max(...r0.xs);let y0=Math.min(...r0.ys);
 const y1=Math.min(Math.max(...r0.ys),y0+(x1-x0)*1.25), nak=svg.querySelector('.glowa-nak');
 if(nak){try{const rn=box(nak);if(rn)y0=Math.min(y0,...rn.ys);}catch(_){}}
 const cxh=(x0+x1)/2,cyh=(y0+y1)/2;  // długi warkocz nie powiększa kadru głowy
 const v=svg.getAttribute('viewBox').split(' ').map(Number);
 if(face){const S=Math.max(x1-x0,y1-y0)*1.32*(face>1?face/1.32:1);svg.setAttribute('viewBox',`${(cxh-S/2).toFixed(1)} ${(cyh-S*(face>1?.36:.46)).toFixed(1)} ${S.toFixed(1)} ${S.toFixed(1)}`);}
 else svg.setAttribute('viewBox',`${(cxh-v[2]/2).toFixed(1)} ${Math.min(v[1],y0-v[3]*.05).toFixed(1)} ${v[2]} ${v[3]}`);}
let raf=0;function draw(){cancelAnimationFrame(raf);raf=requestAnimationFrame(draw0)}
function draw0(){
 const C=st.C;
 // kukła i ubranie: wspólny model ciała (cialo.js); ubranie rysowane na ciele kukły
 if(TRYB===2){$('pCal').innerHTML=sized(Stawy.rysuj(C,{label:'Kukła'}));$('pProf').innerHTML=sized(Stawy.rysuj(C,{obrot:90,label:'Kukła, widok obrócony o 90°'}));}
 else if(TRYB===3){$('pCal').innerHTML=sized(Cialo.front(C,eqView(C)));$('pProf').innerHTML=sized(Cialo34.rysuj(C,eqView(C),{kat:KAT34,label:'Bez ubrania, trzy czwarte'}));}
 else{$('pCal').innerHTML=sized(Cialo.front(C,eqView(C)));
 $('pProf').innerHTML=sized(Cialo.side(C,eqView(C)));}
 const nh={...noHands(C),_guides:false};
 $('pPor').innerHTML=sized(Cialo.front(C,nh));
 $('pTw').innerHTML=sized(Cialo.front(C,nh));
 $('pTwP').innerHTML=sized(TRYB===3?Cialo34.rysuj(C,nh,{kat:KAT34,label:'Twarz trzy czwarte'}):Cialo.side(C,nh));
 centerHead($('pTwP'),1);centerHead($('pPor'),1.75);centerHead($('pTw'),1);
 drawMap();
 $('eksport').value=exportText();save();
}
function cnv(el,w,h){el.width=w;el.height=h;const g=el.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,w,h);return g}
function drawMap(){
 const m=spriteParams(st.M);
 let g=cnv($('mapa1'),96,30);[['down',0],['right',0],['up',0],['down',Math.PI/2]].forEach(([d,p],i)=>sprite(g,12+i*24,16,m,d,p));
 g=cnv($('mapa2'),64,32);ground(g,2,1,-1);g.fillStyle=K('--pg-cien');g.fillRect(9,26,14,3);g.fillRect(41,26,14,3);sprite(g,16,17,m,'down',0);sprite(g,48,17,m,'right',0);
}

// ---------- kontrolki ----------
const BUST3=C39.BUST3||{kule:{gap:.4},zlaczone:{gap:0},lezki:{gap:.6},drobne:{gap:.8},rozchylone:{gap:4,tilt:-18},boczne:{gap:3},smukle:{gap:.8},plytkie:{gap:1.2},plaskie:{gap:1}};
const DV=(c,s)=>typeof c.def==='function'?c.def(s):c.def;
// skrajne zakresy: suwaki sięgają daleko poza zwykłe wartości
const SK='edytor-postaci-skrajne';let SKR=false;try{SKR=localStorage.getItem(SK)==='1'}catch(e){}  // 21.12: skrajne zakresy domyślnie wyłączone (rysunek nie jest na nie przygotowany)
function lim(c){if(!SKR)return [c.min,c.max];const span=c.max-c.min,ang=/°/.test(c.l)||/\.(r|o|gr|rA|lA|wR|iR)$/.test(c.p);
 if(ang)return [Math.min(c.min,-180),Math.max(c.max,180)];
 const mn=c.min>=0?(c.min>0?+(c.min*.1).toFixed(3):0):c.min-span*1.5;return [mn,+(c.max+span*1.5).toFixed(3)]}
const poza=(c,v)=>v<c.min-1e-9||v>c.max+1e-9;
const fmt=(v,st0)=>{const d=st0>=1?0:st0>=.1?1:2;return Number(v).toFixed(d)};
function ctlHTML(c,i){
 const id='k'+i, v=get(st,c.p);
 if(c.t==='r'){const val=v??DV(c,st),[mn,mx]=lim(c);return `<div class="row${poza(c,val)?' poza':''}" data-i="${i}"><label for="${id}">${esc(c.l)}</label><input type="range" id="${id}" min="${mn}" max="${mx}" step="${c.st}" value="${val}"><input type="number" class="num" aria-label="${esc(c.l)}, wartość" min="${mn}" max="${mx}" step="${c.st}" value="${fmt(val,c.st)}"><button type="button" class="rs" title="Domyślnie" aria-label="${esc(c.l)}: wartość domyślna">↺</button></div>`}
 if(c.t==='s'){const val=v??DV(c,st)??'';return `<div class="row sel" data-i="${i}"><label for="${id}">${esc(c.l)}</label><select id="${id}">${c.o.map(([a,b])=>`<option value="${esc(a)}"${String(val)===String(a)?' selected':''}>${esc(b)}</option>`).join('')}</select></div>`}
 if(c.t==='c'){const dv=DV(c,st),hex=toHex(v||dv||'#c8b88f');return `<div class="row col" data-i="${i}"><label for="${id}">${esc(c.l)}</label><input type="color" id="${id}" value="${hex}"><span class="hex">${hex}</span><button type="button" class="rs" title="Domyślnie" aria-label="${esc(c.l)}: wartość domyślna">↺</button></div>`}
 if(c.t==='b'){const chk=v??c.def;return `<div class="row chk" data-i="${i}"><label><input type="checkbox" id="${id}"${chk?' checked':''}> ${esc(c.l)}</label></div>`}
 return '';
}
let CTL=[];
function buildControls(){
 CTL=[];const openState={};for(const d of document.querySelectorAll('#grupy details'))openState[d.dataset.k]=d.open;
 const h=GROUPS.map(g=>{if(g.iff&&!g.iff(st))return '';
  const rows=g.c.map(c=>{
   if(c.iff&&!c.iff(st))return '';
   if(c.t==='pair'){const on=!!st.C.face.tf[c.part+'P'];let x=`<div class="row chk"><label><input type="checkbox" class="split" data-part="${c.part}"${on?' checked':''}> Lewe i prawe osobno</label></div>`;
    if(on){x+=`<p class="sub">Lewe (na obrazku po lewej):</p>`;}return x}
   if(c.t==='x')return `<div class="extras">${EXTRAS.map(([k,l])=>`<label><input type="checkbox" class="ex" value="${k}"${(st.C.face.extras||[]).includes(k)?' checked':''}> ${esc(l)}</label>`).join('')}</div>`;
   if(c.t==='keys'){const i=st.C.body.v2&&st.C.eq.keys?CTL.push(Cc('C.eq.keys','Kolor kluczy',null,toHex('--pg-zelazo')))-1:-1;return st.C.body.v2?`<div class="row chk"><label><input type="checkbox" class="keys"${st.C.eq.keys?' checked':''}> Pęk kluczy przy pasie</label></div>`+(i>=0?ctlHTML(CTL[i],i):''):''}
   if(c.t==='pozy'){const cur0=(st.C.staw||{}).poza;return `<div class="pozy" role="group" aria-label="Pozy bazowe">${Object.entries(Stawy.POZY).map(([k,v])=>`<button type="button" class="btn small poz" data-poza="${k}" aria-pressed="${cur0===k}">${esc(v.t)}</button>`).join('')}</div>`}
   if(c.t==='wzorK'){const w=st.C.body._wzor;return `<div class="wzorK" role="group" aria-label="Wzorce sylwetki 1–12">${Cialo.SYLWETKI_K.map((o,idx)=>`<button type="button" class="btn small wz" data-wzor="${idx+1}" title="${esc(o.n)}" aria-pressed="${w===idx+1}">${idx+1}</button>`).join('')}</div>`}
   if(c.t==='hint')return `<p class="hint">${esc(c.h)}</p>`;
   if(c.t==='sub')return `<h4 class="podsek">${esc(c.h)}</h4>`;
   if(c.t==='mapcol')return `<div class="row chk"><button type="button" class="btn" id="mapZPortretu">Weź kolory i sylwetkę z portretu</button></div>`;
   const i=CTL.push(c)-1;return ctlHTML(c,i)}).join('');
  // dla par rozdzielonych: zestaw dla prawej strony
  const pr=g.c.find(c=>c.t==='pair');let extra='';
  if(pr&&st.C.face.tf[pr.part+'P']){extra=`<p class="sub">Prawe:</p>`+TFC(pr.part,1,'P').map(c=>ctlHTML(c,CTL.push(c)-1)).join('')}
  const open=openState[g.k]??!!g.open;
  return `<details data-k="${g.k}"${open?' open':''}><summary>${esc(g.n)}</summary><div class="gbody">${rows}${extra}<div class="gfoot"><button type="button" class="btn small zeruj" data-k="${g.k}">Przywróć grupę z wariantu</button></div></div></details>`}).join('');
 $('grupy').innerHTML=h;sekcje();filtr();
}
function onCtl(e){
 const el=e.target,row=el.closest('[data-i]');
 if(e.type==='input'&&(el.type==='checkbox'||el.tagName==='SELECT'))return;
 if(el.classList.contains('split')){push();const p=el.dataset.part,tf=st.C.face.tf;if(el.checked)tf[p+'P']=clone(tf[p]||{});else delete tf[p+'P'];buildControls();draw();return}
 if(el.classList.contains('ex')){if(e.type==='input')return;push();const ex=new Set(st.C.face.extras||[]);el.checked?ex.add(el.value):ex.delete(el.value);st.C.face.extras=[...ex];draw();return}
 if(el.classList.contains('keys')){push();st.C.eq.keys=el.checked?(st.C.eq.keys||toHex('--pg-zelazo')):undefined;buildControls();draw();return}
 if(!row)return;const c=CTL[+row.dataset.i];
 if(c.t==='r'){if(el.value==='')return;let v=+el.value;if(isNaN(v))return;const [mn,mx]=lim(c);v=Math.min(mx,Math.max(mn,v));if(pend){commit(pend);pend=null;}set(st,c.p,v);row.classList.toggle('poza',poza(c,v));
  if(c.p==='C.body._wzor'){applyWzorK(st.C,v);if(e.type==='change')buildControls();}
  if(el.type==='range')row.querySelector('.num').value=fmt(v,c.st);else{row.querySelector('input[type=range]').value=v;if(e.type==='change')el.value=fmt(v,c.st);}}
 else if(c.t==='s'){set(st,c.p,el.value===''&&!['C.face.jawShape','C.face.doubleChin'].includes(c.p)?null:el.value||undefined);if(c.p==='C.look.beard'&&!el.value)st.C.look.beard=null;if(c.p==='C.eq.armor'&&['mail','gambeson','plate','kukla'].includes(el.value))delete st.C.eq.col;buildControls()}
 else if(c.t==='c'){if(pend){commit(pend);pend=null;}set(st,c.p,el.value);row.querySelector('.hex').textContent=el.value}
 else if(c.t==='b'){set(st,c.p,c.def===true?(el.checked?undefined:false):(el.checked||undefined));buildControls()}
 draw();
}
$('grupy').addEventListener('pointerdown',e=>{if(e.target.matches('input[type=range]'))pend=snap()});
$('grupy').addEventListener('keydown',e=>{if(e.target.matches('input[type=range]')&&!e.repeat)pend=snap()});
$('grupy').addEventListener('focusin',e=>{if(e.target.matches('.num,input[type=color]'))pend=snap()});
$('grupy').addEventListener('focusout',e=>{pend=null});
$('grupy').addEventListener('input',onCtl);
$('grupy').addEventListener('change',e=>{if(e.target.matches('select,input[type=checkbox]:not(.split):not(.keys):not(.ex)'))push();onCtl(e)});
$('grupy').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.classList.contains('rs')){push();const c=CTL[+b.closest('[data-i]').dataset.i];
  if(['C.look.skin','C.look.hair'].includes(c.p)){const base=(BASES.find(x=>x.id===cur.id&&x.v===cur.v)||BASES.find(x=>x.id===cur.id)).make();set(st,c.p,clone(get(base,c.p)));}
  else set(st,c.p,undefined);
  buildControls();draw()}
 if(b.classList.contains('zeruj')){push();const k=b.dataset.k,base=(BASES.find(x=>x.id===cur.id&&x.v===cur.v)||BASES.find(x=>x.id===cur.id)).make();
  const g=GROUPS.find(g=>g.k===k);
  for(const c of g.c){if(c.p)set(st,c.p,clone(get(base,c.p)))}
  if(['oczy','brwi','nos','usta','uszy','policzki','wlosy','zarost','nakrycie'].includes(k)){delete st.C.face.tf[k];delete st.C.face.tf[k+'P']}
  if(k==='policzki')st.C.face.extras=clone(base.C.face.extras||[]);
  if(k==='stroj')st.C.eq.keys=base.C.eq.keys;
  if(k==='stawy')st.C.staw=clone(base.C.staw);
  if(k==='mapa')st.M=base.M;
  buildControls();draw()}
 if(b.classList.contains('poz')){push();st.C.staw=Stawy.poza(b.dataset.poza);if(TRYB!==2){ustawTryb(2);FILTR='stawy';try{localStorage.setItem(FK,FILTR)}catch(e){}}buildControls();draw()}
 if(b.classList.contains('wz')){push();applyWzorK(st.C,+b.dataset.wzor);buildControls();draw()}
 if(b.id==='mapZPortretu'){push();st.M=mapFromC(st.C);buildControls();draw()}
});
// filtr trybu: pokazuje tylko suwaki wybranego trybu (podgląd bez zmian)
const TRYBY=[['','Wszystko'],['front','Front'],['profil','Profil'],['cialo','Bez ubrania (ciało)'],['stawy','Kukła (stawy)'],['twarz','Twarz'],['stroj','Strój i mapa']];
const G_CIALO=['cialo','tulow','brzuch','posladki','rece','nogi','biust'], G_TWARZ=['wiek','glowa','oczy','brwi','nos','usta','uszy','policzki','wlosy','zarost','nakrycie'];
const TYLKO_BOK=/^C\.profil\.|^C\.body\.(klG|pec|pecY|ledz|brzY|brzOp|posY|posOp|udoP)$/;
const FK='edytor-postaci-filtr';let FILTR='';try{FILTR=localStorage.getItem(FK)||''}catch(e){}
function grupaOK(k){const f=FILTR;if(!f)return true;
 if(f==='cialo')return G_CIALO.includes(k);if(f==='stawy')return k==='stawy';if(f==='twarz')return G_TWARZ.includes(k);if(f==='stroj')return ['stroj','przedmioty','mapa'].includes(k);
 if(f==='front')return [...G_CIALO,...G_TWARZ,'poza'].includes(k);if(f==='profil')return [...G_CIALO,'profil'].includes(k);return true}
function wierszOK(c){if(!c||!c.p)return true;if(FILTR==='front')return !TYLKO_BOK.test(c.p);if(FILTR==='profil')return TYLKO_BOK.test(c.p);return true}
function filtr(){const q=$('szukaj').value.trim().toLowerCase();for(const d of document.querySelectorAll('#grupy details')){let any=false;const gk=d.dataset.k,gOK=grupaOK(gk);
 for(const r of d.querySelectorAll('.row,.extras label,.sub,.pozy,.wzorK')){const c=r.dataset.i!=null?CTL[+r.dataset.i]:null;
  const ok=gOK&&(c?wierszOK(c):!(FILTR==='profil'&&gk!=='profil'));
  const hit=ok&&(!q||r.textContent.toLowerCase().includes(q)||d.querySelector('summary').textContent.toLowerCase().includes(q));r.hidden=!hit;if(hit&&(c||r.matches('.extras label,.pozy,.wzorK')))any=true;else if(hit&&!r.matches('.sub'))any=any}
 // nagłówki podsekcji i podpowiedzi bez widocznych suwaków pod nimi: ukryte
 for(const h of d.querySelectorAll('.podsek,.hint')){if(FILTR||q){let n=h.nextElementSibling,vis=false;while(n&&!n.matches('.podsek')){if(n.matches('.row,.extras,.pozy,.wzorK')&&!n.hidden&&(!n.matches('.extras')||[...n.querySelectorAll('label')].some(l=>!l.hidden))){vis=true;break}n=n.nextElementSibling}h.hidden=!vis}else h.hidden=false}
 const sec=$('sekcja').value;d.hidden=!any||(!!sec&&d.dataset.k!==sec);if((q||sec||FILTR)&&!d.hidden)d.open=true}
 for(const b of document.querySelectorAll('#filtrTryb button'))b.setAttribute('aria-pressed',String(b.dataset.f===FILTR))}
function ustawFiltr(f){FILTR=f;try{localStorage.setItem(FK,f)}catch(e){};$('sekcja').value='';filtr();const g=$('grupy');if(g.getBoundingClientRect().top<0)window.scrollBy({top:g.getBoundingClientRect().top-120,behavior:'instant'})}
$('filtrTryb').innerHTML=TRYBY.map(([f,t])=>`<button type="button" class="vb" data-f="${f}" aria-pressed="${f===FILTR}">${esc(t)}</button>`).join('');
$('filtrTryb').addEventListener('click',e=>{const b=e.target.closest('button');if(b)ustawFiltr(b.dataset.f)});
$('szukaj').addEventListener('input',filtr);
// menu sekcji: lista grup z bieżącej postaci; wybór pokazuje tylko tę sekcję (z polem szukaj obok)
function sekcje(){const sel=$('sekcja'),v=sel.value,ds=[...document.querySelectorAll('#grupy details')];
 sel.innerHTML='<option value="">Wszystkie sekcje</option>'+ds.map(d=>`<option value="${esc(d.dataset.k)}">${esc(d.querySelector('summary').textContent)}</option>`).join('');
 sel.value=ds.some(d=>d.dataset.k===v)?v:''}
$('sekcja').addEventListener('change',()=>{filtr();const bar=document.querySelector('.szuk'),d=document.querySelector('#grupy details:not([hidden])');if(!d)return;
 const off=Math.max(0,...[bar,document.querySelector('.pod')].filter(e=>getComputedStyle(e).position==='sticky').map(e=>e.getBoundingClientRect().bottom));window.scrollBy({top:d.getBoundingClientRect().top-off-8,behavior:'instant'})});
// przyklejony nagłówek: jego wysokość dla przyklejonego podglądu i paska szukania
const hh=()=>{const t=document.querySelector('.top');document.documentElement.style.setProperty('--hh',(getComputedStyle(t).position==='sticky'?t.offsetHeight:0)+'px')};hh();addEventListener('resize',hh);
$('skrajne').checked=SKR;$('skrajne').addEventListener('change',e=>{SKR=e.target.checked;try{localStorage.setItem(SK,SKR?'1':'0')}catch(_){};
 if(!SKR){let ch=false;const cl=c=>{const v=get(st,c.p);if(typeof v==='number'&&poza(c,v)){if(!ch){push();ch=true}set(st,c.p,Math.min(c.max,Math.max(c.min,v)))}};
  for(const c of ALLR){cl(c);const m=c.p.match(/^C\.face\.tf\.(oczy|brwi|uszy|policzki)\.(.+)$/);if(m)cl({...c,p:`C.face.tf.${m[1]}P.${m[2]}`});}
  if(ch)draw()}
 buildControls()});

// ---------- 3 propozycje ----------
const ZAKRES={twarz:['glowa','oczy','brwi','nos','usta','uszy','policzki','wlosy','zarost','nakrycie'],cialo:['cialo','tulow','brzuch','posladki','nogi','rece','biust','poza'],stroj:['stroj','przedmioty'],wszystko:null};
let props=[];
function rnd(a,b){return a+(b-a)*Math.random()}
function hsl(hex,dh,dl){let [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,s=0,l=(mx+mn)/2;
 if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h/=6}
 h=(h+dh+1)%1;l=Math.min(.92,Math.max(.08,l+dl));const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q,f=t=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};
 return '#'+[h+1/3,h,h-1/3].map(t=>Math.round((s?f(t):l)*255).toString(16).padStart(2,'0')).join('')}
function mutate(src,scope,str){
 const s=clone(src),gs=ZAKRES[scope];
 for(const c of ALLR){if(gs&&!gs.includes(c.g))continue;if(c.p==='C.body._wzor'||c.p.includes('tf.')&&c.p.match(/P\./))continue;if(c.p.startsWith('C.staw'))continue;if(c.iff&&!c.iff(s))continue;
  if(Math.random()>.55)continue;const v=Math.min(c.max,Math.max(c.min,get(s,c.p)??DV(c,s)));let nv=v+(Math.random()*2-1)*str*(c.max-c.min)*.18;
  if(/\.(r|o)$/.test(c.p)||c.p.includes('pose.'))nv=v+(Math.random()*2-1)*str*(c.max-c.min)*.08;
  nv=Math.min(c.max,Math.max(c.min,Math.round(nv/c.st)*c.st));set(s,c.p,+nv.toFixed(3))}
 const sw=(p,list,g)=>{if((!gs||gs.includes(g))&&Math.random()<str*.3)set(s,p,list[Math.floor(Math.random()*list.length)][0])};
 sw('C.face.eyes',EYES.filter(e=>!['patch','cross','angry','wide'].includes(e[0])||!s.C.body.v2),'oczy');sw('C.face.mouth',MOUTHS.slice(0,10),'usta');sw('C.face.nose',NOSES.slice(0,12),'nos');sw('C.look.style',HAIRS.slice(0,12),'wlosy');
 if(s.C.body.v2)sw('C.body.btpl',[['kule'],['zlaczone'],['lezki'],['drobne'],['rozchylone']],'biust');
 if(!gs||gs.includes('stroj')){for(const p of ['C.eq.col','C.eq.bodice','C.eq.skirt','C.eq.sash','C.eq.kerch','C.eq.apronCol','C.look.hair']){const v=get(s,p);if(v&&v.startsWith('#')&&Math.random()<.6)set(s,p,hsl(toHex(v),rnd(-.08,.08)*str,rnd(-.12,.12)*str))}}
 return s;
}
function propozycje(){
 const sc=$('zakres').value,str=+$('sila').value;props=[0,1,2].map(()=>mutate(st,sc,str));
 $('props').innerHTML=props.map((p,i)=>`<figure class="prop"><div class="pf">${sized(Cialo.front(p.C,eqView(p.C)))}</div><div class="pt">${sized(Cialo.front(p.C,noHands(p.C)))}</div><figcaption><button type="button" class="btn small" data-p="${i}">Weź propozycję ${i+1}</button></figcaption></figure>`).join('');
 for(const pt of document.querySelectorAll('#props .pt'))centerHead(pt,1);
}
$('generuj').addEventListener('click',propozycje);
$('props').addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;push();st=props[+b.dataset.p];props=[];$('props').innerHTML='<p class="hint">Wzięte. Możesz wygenerować kolejne trzy od tej wersji.</p>';buildControls();draw()});

// ---------- eksport, import ----------
function exportText(){return JSON.stringify({postac:cur.id,wariant:cur.v,C:{body:st.C.body,face:st.C.face,look:st.C.look,eq:st.C.eq,pose:st.C.pose,profil:st.C.profil||{},...(st.C.staw?{staw:st.C.staw}:{})},mapa:st.M})}
$('kopiuj').addEventListener('click',async()=>{const t='Edytor postaci: '+exportText();try{await navigator.clipboard.writeText(t);flash('kopiuj','Skopiowane')}catch(e){$('eksport').select();flash('kopiuj','Zaznaczone, skopiuj ręcznie')}});
$('wczytaj').addEventListener('click',()=>{const t=$('import').value.trim(),j=t.indexOf('{');try{if(j<0)throw 0;const o=JSON.parse(t.slice(j));if(!o.C||!o.C.body||!o.C.face||!o.C.look)throw 0;
 o.C.face.tf=o.C.face.tf||{};o.C.face.extras=o.C.face.extras||[];o.C.pose=o.C.pose||{};o.C.profil=o.C.profil||{};o.C.eq=o.C.eq||{};
 Cialo.front(o.C,{});push();if(o.postac&&CHARS.some(c=>c[0]===o.postac))cur={id:o.postac,v:o.wariant||''};st={C:o.C,M:o.mapa||mapFromC(o.C)};props=[];$('props').innerHTML='';$('postac').value=cur.id;buildVariants();buildControls();draw();$('importMsg').textContent='Wczytane.'}catch(e){$('importMsg').textContent='To nie wygląda na ustawienia z edytora. Wklej cały skopiowany tekst.'}});
function flash(id,t){const b=$(id),o=b.textContent;b.textContent=t;setTimeout(()=>b.textContent=o,2200)}

// ---------- górny pasek ----------
$('postac').innerHTML=`<optgroup label="Nowe postacie">${CHARS.filter(c=>!c[0].startsWith('gra-')).map(([i,n])=>`<option value="${i}">${esc(n)}</option>`).join('')}</optgroup><optgroup label="Postacie z gry">${CHARS.filter(c=>c[0].startsWith('gra-')).map(([i,n])=>`<option value="${i}">${esc(n)}</option>`).join('')}</optgroup>`;
$('postac').addEventListener('change',e=>load(e.target.value,null,false));
$('warianty').addEventListener('click',e=>{const b=e.target.closest('.vb');if(b)load(cur.id,b.dataset.v,true)});
$('cofnij').addEventListener('click',()=>{if(!hist.length)return;fut.push(snap());applySnap(hist.pop())});
$('ponow').addEventListener('click',()=>{if(!fut.length)return;hist.push(snap());applySnap(fut.pop())});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!e.target.matches('input[type=number],input[type=search],textarea')){e.preventDefault();$(e.shiftKey?'ponow':'cofnij').click()}});
// motyw: jak w grze (html.ciemny), Auto = widok / przeglądarka
const MK='edytor-postaci-motyw';let tryb='auto';try{tryb=localStorage.getItem(MK)||'auto'}catch(e){}
function motyw(){const vt=document.documentElement.dataset.theme,dark=tryb==='ciemny'||tryb==='auto'&&(vt?vt==='dark':matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('ciemny',dark);for(const b of document.querySelectorAll('#motyw button'))b.setAttribute('aria-pressed',b.dataset.t===tryb)}
$('motyw').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tryb=b.dataset.t;try{localStorage.setItem(MK,tryb)}catch(_){};motyw()});
new MutationObserver(motyw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',motyw);
motyw();
let start='bogna';try{start=localStorage.getItem(KEY+'ostatnia')||'bogna'}catch(e){}
if(!CHARS.some(c=>c[0]===start))start='bogna';
load(start,null,false);hist=[];undoBtns();
// ---------- przełącznik kukły ----------
const wbs=[...document.querySelectorAll('#widok .vb')];
function ustawTryb(v){TRYB=v;KUK=v>0;try{localStorage.setItem(KK,String(v))}catch(e){};wbs.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.k===TRYB)))}
ustawTryb(TRYB);
wbs.forEach(b=>b.addEventListener('click',()=>{const v=+b.dataset.k;if(v===TRYB)return;ustawTryb(v);ustawFiltr(['','cialo','stawy','cialo'][v]);draw();if(props.length)propozycje()}));
window.EDYTOR={get st(){return st},load,mutate};
}

