'use strict';
const MW=48,MH=48,$=id=>document.getElementById(id);
const zone=Array.from({length:MH},()=>Array(MW).fill('')),occ=Array.from({length:MH},()=>Array(MW).fill(false));
const fz=(x1,y1,x2,y2,z)=>{for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++)if(x>=0&&y>=0&&x<MW&&y<MH)zone[y][x]=z};
const mo=(x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>=0&&j>=0&&i<MW&&j<MH)occ[j][i]=true};
const isRoad=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH&&['road','cob','bridge'].includes(zone[y][x]);

// ---------- układ: mała wieś, jedna ulica ----------
const stX=y=>42+Math.round(Math.sin(y*.3));
fz(0,23,47,24,'road');            // trakt wschód-zachód
fz(22,12,23,22,'road');           // ścieżka do kościoła
fz(9,0,10,22,'road');             // trakt na północ
fz(22,25,23,47,'road');           // trakt na południe
fz(4,30,40,30,'road');            // uliczka za domami
fz(15,15,15,18,'road');
fz(24,25,25,26,'cob');fz(24,21,24,22,'cob');   // kamienna płyta wokół studni
for(let y=0;y<MH;y++)fz(stX(y)-1,y,stX(y)+1,y,'water');
fz(41,23,45,24,'bridge');
fz(3,15,8,16,'herb');fz(13,10,18,14,'pen');fz(3,32,8,35,'pen');fz(10,32,14,35,'pen');fz(16,32,20,35,'garden');
fz(3,40,19,46,'pasture');fz(26,31,34,36,'pen');fz(35,32,40,40,'field');fz(26,39,33,45,'orchard');fz(28,8,35,13,'cem');
const FENCES=[[13,10,18,14,[[15,15]]],[3,32,8,35,[[6,31]]],[10,32,14,35,[[12,31]]],[16,32,20,35,[[18,31]]],[3,40,19,46,[[17,39]]],[26,31,34,36,[[28,30]]],[28,8,35,13,[[28,14]]]];
// budynki: klucz, lewy górny róg stopy (x,y). Rozmiar bierzemy ze sprite'a (bays x rows)
const B=[['chata',3,19],['tkaczka',12,19],['inn',17,19],['kupiec',24,19],['smithy',29,19],['wojt',35,19],
 ['church',20,9],['zielarka',3,12],
 ['rolnik',4,27],['gospodyni',10,27],['gankiem',15,27],['stable',28,27],['bath',33,27],
 ['coop',3,31],['sty',10,31],['barn',12,37]];
const BX={};
// ---------- budynki: stopa (zablokowana) + okap (przejście za budynkiem) ----------
const BL=[],noT=Array.from({length:MH},()=>Array(MW).fill(false));
B.forEach(([k,x,y])=>{const s=building(k),w=s.bays,h=s.rows;mo(x,y,w,h);const px=x*T,py=(y+h)*T-s.h,roofRows=Math.ceil((s.h-s.fh)/T);
 for(let j=Math.max(0,y-roofRows);j<y;j++)for(let i=x-1;i<=x+w;i++)if(i>=0&&i<MW)noT[j][i]=true;
 const b={k,x,y,w,h,s,px,py,bottom:(y+h)*T,roofRows};BX[k]=b;BL.push(b)});
BX.church.s.rows=BX.church.h;

// ---------- malowanie terenu: płaskie kolory i pojedyncze pikselowe kropki jak w grze ----------
// ---------- malowanie terenu: płaskie kolory i pojedyncze pikselowe kropki jak w grze ----------
const GRC=['#487233','#466d30','#527939'],RDC=['#9c8c5c','#958655','#a09364'];
function speck(g,x,y,n,seed,c1,c2){for(let j=0;j<n;j++){const v=hsh(x,y,seed+j);R(g,x*T+v%30,y*T+(v>>>8)%30,1+v%3,1,v%2?c1:c2)}}
function grassTile(g,x,y){R(g,x*T,y*T,T,T,GRC[hsh(x,y)%3]);speck(g,x,y,5,0,'#648d47','#375f2c')}
function dirtTile(g,x,y){R(g,x*T,y*T,T,T,RDC[hsh(x,y)%3]);speck(g,x,y,5,30,'#bbab79','#85764a')}
function fringe(){}
function cobTile(g,x,y){const X=x*T,Y=y*T;R(g,X,Y,T,T,'#8f8c7e');for(let j=0;j<4;j++){R(g,X,Y+j*8+7,T,1,'#77746a');for(let i=0;i<4;i++){const o=(j%2)*4;R(g,X+i*8+o+7,Y+j*8,1,7,'#77746a');if(hsh(x*4+i,y*4+j,11)%4===0)R(g,X+i*8+o+1,Y+j*8+1,5,5,'#a09d8f')}}}
function waterTile(g,x,y){const X=x*T,Y=y*T;R(g,X,Y,T,T,'#3b6f8f');R(g,X,Y,T,12,'#427a9a');for(let k=0;k<3;k++){const a=hsh(x*5+k,y,13);R(g,X+a%20,Y+(a>>4)%30,9,1,'#5a97b5')}
 const w=(dx)=>zone[y]&&(zone[y][x+dx]==='water'||zone[y][x+dx]==='bridge');if(!w(-1)){R(g,X,Y,6,T,'#5b8f94');R(g,X,Y,3,T,'#cdbd88')}if(!w(1)){R(g,X+T-6,Y,6,T,'#5b8f94');R(g,X+T-3,Y,3,T,'#cdbd88')}}
function bridgeTile(g,x,y){const X=x*T,Y=y*T;R(g,X,Y,T,T,'#3b6f8f');for(let i=0;i<T;i+=8){R(g,X+i,Y,7,T,['#a8734f','#9c6b43','#b07d56'][(i/8+y)%3|0]);R(g,X+i+7,Y,1,T,'#4a3322')}}
function fieldTile(g,x,y){const X=x*T,Y=y*T;R(g,X,Y,T,T,'#6b5232');for(let i=0;i<4;i++){const rx=X+2+i*8;R(g,rx,Y,6,T,'#574026');for(let j=0;j<T;j+=6){const a=hsh(x*7+i,y*9+j,13);R(g,rx,Y+j,6,4,a%2?'#d4b24a':'#c29e3c');R(g,rx+2,Y+j-2,1,3,'#e8cf72')}}}
function gardenTile(g,x,y,herb){const X=x*T,Y=y*T,crop=hsh(x/3|0,y/3|0,14)%3;R(g,X,Y,T,T,'#4a3626');for(const by of [3,18]){R(g,X,Y+by,T,11,'#5b4630');for(let i=0;i<T;i+=8){const cx=X+i+2,cy=Y+by+2,a=hsh(x*6+i,y+by,15)%4;
  if(herb){const cols=['#7a9a5c','#9a7bb5','#b5a35a','#6aa84a'];R(g,cx,cy,6,6,cols[a]);R(g,cx,cy,6,2,shade(cols[a],1.2));if(a===1||a===2)R(g,cx+2,cy-3,2,3,a===1?'#c9a8ee':'#e8c87c')}
  else{const gc=['#8fc46a','#6aa84a','#5b9a3a'][crop];R(g,cx,cy,6,6,gc);R(g,cx,cy,6,2,shade(gc,1.2));if(crop===1)R(g,cx+2,cy+5,2,4,'#e88a30');if(crop===2){R(g,cx+2,cy-6,1,8,'#6b4a2e');R(g,cx+1,cy-6,3,2,'#d9534a')}}}}}
const herbTile=(g,x,y)=>gardenTile(g,x,y,true);
function penTile(g,x,y,z){const X=x*T,Y=y*T;R(g,X,Y,T,T,z==='pasture'?'#3f7a38':z==='pen'?'#6e5a3a':'#4a7a3c');if(z==='pen'){speck(g,x,y,7,16,'#8a7448','#5a4a30');if(hsh(x,y,17)%4===0)R(g,X+6+hsh(x,y,2)%12,Y+14,8,2,'#d4b24a')}else speck(g,x,y,7,16,'#4a8a3e','#2f5a2e')}
function cemTile(g,x,y){R(g,x*T,y*T,T,T,'#2a4a2a');speck(g,x,y,6,18,'#35603a','#21401f')}
function orchTile(g,x,y){R(g,x*T,y*T,T,T,'#3b6a30');speck(g,x,y,6,19,'#4a7d3c','#2e5a2c');if(hsh(x,y,20)%7===0)R(g,x*T+10,y*T+20,2,2,'#c9302c')}


// ---------- obiekty sortowane ----------
const ents=[];
const addEnt=(y,fn)=>ents.push({y,fn});
function fenceEnt(x1,y1,x2,y2,gaps){const isGap=(x,y)=>gaps.some(([a,b])=>a===x&&b===y);
 for(let x=x1;x<=x2;x++){for(const [y,top] of [[y1,true],[y2,false]]){if(isGap(x,y+(top?-1:1)))continue;
  const yy=top?y*T+6:(y+1)*T-4;addEnt(top?y*T+8:(y+1)*T,g=>{R(g,x*T,yy-12,T,3,'#8a5f3a');R(g,x*T,yy-6,T,3,'#6b4a2e');for(const px of [x*T+2,x*T+T-5]){R(g,px,yy-16,3,18,'#4a3322')}})}}
 for(let y=y1;y<=y2;y++){for(const x of [x1,x2]){const xx=x===x1?x*T+1:(x+1)*T-4;addEnt((y+1)*T,g=>{R(g,xx,y*T,3,T,'#6b4a2e');R(g,xx-1,y*T+2,5,3,'#4a3322');R(g,xx-1,y*T+T-5,5,3,'#4a3322')})}}}
FENCES.forEach(f=>fenceEnt(...f));
BL.forEach(b=>addEnt(b.bottom,g=>g.drawImage(b.s.c,Math.round(b.px*K),Math.round(b.py*K))));
function addTree(tx,ty,kind,k=1){occ[ty][tx]=true;const x=tx*T+16+(hsh(tx,ty,21)%9-4),y=ty*T+T-3;addEnt(y,g=>kind==='birch'?birch(g,x,y,k):kind==='oak'?oak(g,x,y,k):kind==='apple'?appleTree(g,x,y):pine(g,x,y,k))}
function prop(tx,ty,fn,ox=0,oy=0){const x=tx*T+16+ox,y=(ty+1)*T-2+oy;occ[ty][tx]=true;addEnt(y,g=>fn(g,x,y))}
// plac przy studni: tylko studnia, lipa, tablica i jeden kramik kupca
prop(24,25,well);prop(27,25,linden,16,0);occ[25][28]=true;prop(21,22,board);
prop(27,22,(g,x,y)=>stall(g,x-16,y,['#d9534a','#efe7d2'],['#d9534a','#e8c87c','#8fc46a','#d9534a']));occ[22][28]=true;
prop(23,20,barrel);prop(27,20,crate);prop(28,21,barrel);prop(33,21,woodpile);prop(14,22,cart);
prop(2,22,(g,x,y)=>signpost(g,x,y,'Młyn',-1));prop(46,22,(g,x,y)=>signpost(g,x,y,'Las',1));prop(21,46,(g,x,y)=>signpost(g,x,y,'Łąki',-1));prop(8,1,(g,x,y)=>signpost(g,x,y,'Stolica',-1));
[[2,14],[2,16],[1,15]].forEach(([x,y])=>prop(x,y,hive));
prop(2,29,doghouse);prop(37,41,scarecrow);prop(16,31,hay);prop(2,43,hay);
// pranie przy łaźni i przy domu gospodyni
const LINES=[{x:33*T+10,y:29*T+24,w:96},{x:10*T,y:29*T+22,w:70}];
LINES.forEach(l=>{addEnt(l.y+6,g=>laundry(g,l.x,l.y+6,l.w))});
for(let i=0;i<MH;i++){if(i%5===1&&i>2){const sx=stX(i);prop(sx-2,i,reedBank)}if(i%7===3)prop(stX(i)+2,i,(g,x,y)=>rock(g,x,y,1))}
// cmentarz
for(let y=0;y<3;y++)for(let x=0;x<3;x++){const tx=29+x*2,ty=9+y*2;prop(tx,ty,(g,px,py)=>grave(g,px,py,x+y*3))}
// sad
for(let y=40;y<=45;y+=2)for(let x=27;x<=33;x+=2)addTree(x,y,'apple');
// drzewa
const nearExit=(x,y)=>[[0,24],[47,24],[23,47],[9,0],[10,0]].some(([a,b])=>Math.abs(a-x)<=3&&Math.abs(b-y)<=3);
for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){if(zone[y][x]||occ[y][x]||noT[y][x]||nearExit(x,y))continue;
 const edge=Math.min(x,y,MW-1-x,MH-1-y),r=r01(x,y,22);let p=0;
 if(edge<=1)p=.8;else if(edge<=3)p=.45;else if(x<8&&y<10)p=.4;else if(x>=12&&x<=19&&y<=8)p=.3;else if(x>=36&&y<=10)p=.5;else if(x>=45)p=.45;else if(x<=1)p=.4;else p=.025;
 if(isRoad(x,y+1)&&edge>1)p=0;
 if(r<p){const k=r01(x,y,23);const kind=(x<26&&y<20)||(x<14)?(k<.7?'birch':'oak'):(k<.45?'pine':k<.7?'oak':'birch');addTree(x,y,kind,.9+k*.25)}}

// ---------- render statyczny ----------
const SC=mk(MW*T,MH*T);const sg=SC[1];
(function(){for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){grassTile(sg,x,y);const z=zone[y][x];
 if(z==='road')dirtTile(sg,x,y);else if(z==='cob')cobTile(sg,x,y);else if(z==='water')waterTile(sg,x,y);else if(z==='bridge')bridgeTile(sg,x,y);
 else if(z==='field')fieldTile(sg,x,y);else if(z==='garden')gardenTile(sg,x,y);else if(z==='herb')herbTile(sg,x,y);else if(z==='pen'||z==='pasture')penTile(sg,x,y,z);else if(z==='cem')cemTile(sg,x,y);else if(z==='orchard')orchTile(sg,x,y)}
 addEnt(23*T+4,g=>{R(g,41*T,23*T-6,5*T,4,'#6b4a2e');for(let x=41*T;x<=46*T;x+=24)R(g,x,23*T-12,4,14,'#4a3322')});
 addEnt(25*T,g=>{R(g,41*T,25*T-8,5*T,4,'#6b4a2e');for(let x=41*T;x<=46*T;x+=24)R(g,x,25*T-14,4,14,'#4a3322')});
 ents.sort((a,b)=>a.y-b.y);ents.forEach(e=>e.fn(sg));
 // przejścia: kafle zablokowane
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){}
})();
const blocked=(x,y)=>occ[y][x]||zone[y][x]==='water';

// ---------- życie ----------
const rnd=(a,b)=>a+Math.random()*(b-a);
const pens={ch:[3*T+8,32*T+14,8*T,35*T-4],pig:[10*T+8,32*T+16,14*T,35*T],cow:[3*T+10,40*T+22,19*T-10,47*T-6],hor:[26*T+14,31*T+30,34*T-10,37*T-8],shp:[13*T+8,10*T+22,18*T-8,15*T-6],dog:[2*T,29*T-4,4*T,30*T+20]};
const animals=[];
const mkA=(type,pen,o={})=>{const p=pens[pen];animals.push({type,pen:p,x:rnd(p[0],p[2]),y:rnd(p[1],p[3]),dir:Math.random()<.5?1:-1,state:'idle',timer:rnd(.5,4),ph:Math.random()*9,moving:false,tx:0,ty:0,speed:o.speed||18,...o})};
for(let i=0;i<5;i++)mkA('chicken','ch',{speed:26,col:i===2?'#c9783a':'#f2ecde',col2:i===2?'#a8602c':'#d8d0bc'});
for(let i=0;i<3;i++)mkA('pig','pig',{speed:14});
mkA('cow','cow',{speed:10,patch:[[-9,-20,8,6],[2,-16,7,6],[-2,-12,5,4]]});mkA('cow','cow',{speed:10,col:'#8a5a38',patch:[[-4,-20,10,6]]});mkA('cow','cow',{speed:10,patch:[[3,-20,8,6],[-11,-15,6,6]]});
mkA('horse','hor',{speed:16});mkA('horse','hor',{speed:16});
for(let i=0;i<4;i++)mkA('sheep','shp',{speed:10});
mkA('dog','dog',{speed:20});
[[9*T+10,29*T+4,'#c9783a'],[26*T+6,21*T-4,'#6b6b6b'],[30*T+2,8*T+6,'#2f2a26']].forEach(([x,y,col],i)=>animals.push({type:'cat',x,y,dir:i?-1:1,col,ph:i*2,state:'idle',timer:5,moving:false,static:true}));
const walkers=[
 {path:[[1,23.6],[46,24.3]],col:'#5c7a45',hat:'#c9b27a',load:true,i:0,ph:0,speed:22},
 {path:[[19.5,22.4],[26.5,22.4],[26.5,24.4],[19.5,24.4]],col:'#8a3b2e',i:0,ph:1,speed:18},
 {path:[[5,29.7],[21,29.7]],col:'#4f6f9a',i:0,ph:3,speed:16},
 {path:[[11,18.85],[33,18.85]],col:'#2e2b33',i:0,ph:2,speed:17},
 {path:[[22.4,12.6],[22.6,21.6]],col:'#7a3f5e',i:0,ph:5,speed:15}];
walkers.forEach(w=>{w.x=w.path[0][0]*T;w.y=w.path[0][1]*T;w.dir=1;w.d4='right'});
let night=false;
function stepAnimals(dt,t){
 for(const a of animals){if(a.static||night){a.moving=false;continue}
  a.timer-=dt;
  if(a.state==='go'){const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy);if(d<2){a.state='idle';a.moving=false;a.timer=rnd(1.5,6)}else{a.x+=dx/d*a.speed*dt;a.y+=dy/d*a.speed*dt;a.dir=dx>=0?1:-1;a.moving=true}}
  else if(a.timer<=0){if(Math.random()<.35&&a.type==='chicken'){a.state='peck';a.timer=rnd(1,2.2);a.moving=false}else if(Math.random()<.6){a.state='go';a.tx=rnd(a.pen[0],a.pen[2]);a.ty=rnd(a.pen[1],a.pen[3]);if(Math.hypot(a.tx-a.x,a.ty-a.y)>80){a.tx=a.x+(a.tx-a.x)*.4;a.ty=a.y+(a.ty-a.y)*.4}}else{a.state='idle';a.timer=rnd(1.5,5);a.moving=false}}
  else if(a.state==='peck'&&a.timer<=0){a.state='idle'}}
 walkers.forEach((w,k)=>{if(night&&k>0){w.hide=true;return}w.hide=false;const p=w.path,tg=p[(w.i+1)%p.length],tx=tg[0]*T,ty=tg[1]*T,dx=tx-w.x,dy=ty-w.y,d=Math.hypot(dx,dy);if(d<3){w.i=(w.i+1)%p.length}else{w.x+=dx/d*w.speed*dt;w.y+=dy/d*w.speed*dt;if(Math.abs(dx)>1)w.dir=dx>0?1:-1;w.d4=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up')}});
}
function puffs(g,x,y,kind,t,seed){for(let i=0;i<6;i++){const ph=(t*.42+i/6+seed)%1,rise=ph*(kind==='steam'?46:56),dr=Math.sin(ph*5+i+seed*9)*7+ph*10,sz=4+Math.floor(ph*3)*2;
  if(ph>.62&&(i+Math.floor(t*6))%2)continue;
  const col=kind==='dark'?(ph<.4?'#4a4642':'#6a6560'):kind==='steam'?(ph<.5?'#f2f7f7':'#cfdede'):(ph<.4?'#e4e4e0':'#bdbdb8');R(g,x+dr-sz/2,y-rise-sz/2,sz,sz,col)}}
function glowAt(g,x,y,w,h,col,t,k=1){const cx=x+w/2,cy=y+h/2,r=Math.max(w,h)*(1.5+Math.sin(t*5+x)*.06)*k;[1,.72,.45].forEach((f,i)=>disc(g,cx,cy,r*f,`rgba(${col},${[.12,.16,.22][i]})`))}
function glowAt(g,x,y,w,h,col,t,k=1){const cx=x+w/2,cy=y+h/2,r=Math.max(w,h)*(1.5+Math.sin(t*5+x)*.06)*k;[1,.72,.45].forEach((f,i)=>disc(g,cx,cy,r*f,`rgba(${col},${[.12,.16,.22][i]})`))}
// ---------- zasłanianie: postać za dachem jest przykryta i widać tylko jej jasny zarys ----------
const WK=mk(96,96),SL=mk(96,96);
function drawSorted(g,e,t){
 e.d(g);
 const x=Math.round(e.x),y=Math.round(e.y);
 for(const b of BL){
  if(!(y<b.bottom-1&&y>b.py+6&&x>b.px-14&&x<b.px+b.s.w+14))continue;
  const ox=x-48,oy=y-70,wg=WK[1],sg2=SL[1];
  wg.setTransform(1,0,0,1,0,0);wg.clearRect(0,0,96,96);wg.setTransform(1,0,0,1,-ox,-oy);e.d(wg);wg.setTransform(1,0,0,1,0,0);
  g.save();g.beginPath();g.rect(x-26,y-46,52,50);g.clip();g.drawImage(b.s.c,b.px,b.py);g.restore();
  sg2.setTransform(1,0,0,1,0,0);sg2.clearRect(0,0,96,96);sg2.globalCompositeOperation='source-over';
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])sg2.drawImage(WK[0],dx,dy);
  sg2.globalCompositeOperation='source-in';sg2.fillStyle='#f6edc8';sg2.fillRect(0,0,96,96);
  sg2.globalCompositeOperation='destination-out';sg2.drawImage(WK[0],0,0);
  sg2.globalCompositeOperation='destination-in';sg2.drawImage(b.s.c,b.px-ox,b.py-oy);
  sg2.globalCompositeOperation='source-over';
  g.drawImage(SL[0],ox,oy);
 }}
function drawDyn(g,t,o){
 // woda: błyski tylko na kaflach wody, nigdy na moście
 for(let y=Math.max(0,Math.floor(o.y/T));y<Math.min(MH,Math.ceil((o.y+o.h)/T));y++)for(let x=stX(y)-1;x<=stX(y)+1;x++){if(zone[y][x]!=='water')continue;for(let k=0;k<2;k++){const bx=x*T+((k*13+Math.floor(t*10+y*9))%(T-10));R(g,bx,y*T+(k*14+8),8,2,'#8fc0d6')}}
 // pranie
 LINES.forEach((l,li)=>{const n=Math.floor(l.w/16);for(let i=0;i<n;i++){const x=l.x+6+i*16,y=l.y-25,sw=Math.round(Math.sin(t*2+i+li)*1.4)*2;R(g,x,y,10,13+sw,['#f4efe3','#d9534a','#7a9ac0','#efe7d2','#e8d0c8'][(i+li)%5]);R(g,x,y,10,2,'rgba(0,0,0,.12)')}});
 // dym i para
 BL.forEach(b=>{b.s.smoke.forEach(([sx,sy,kind],i)=>puffs(g,b.px+sx,b.py+sy,kind,t,(i*.37+b.px*.001)%1));if(b.s.tubs)b.s.tubs.forEach((tb,i)=>puffs(g,b.px+tb.x,b.py+tb.y,'steam',t,i*.5+.1))});
 const sm=BX.smithy;if(sm&&sm.s.forge){const f=Math.floor((.5+.5*Math.sin(t*9)*Math.sin(t*3.7))*3),F=sm.s.forge;R(g,sm.px+F.x,sm.py+F.y,F.w,F.h,['#c9501e','#e8651e','#f08a2a'][f]);R(g,sm.px+F.x+6,sm.py+F.y+4,F.w-12,6,['#f0b84a','#f8d070','#fff0a0'][f]);for(let i=0;i<3;i++){const ph=(t*1.6+i/3)%1;if(ph<.8)R(g,sm.px+F.x+8+i*10+Math.round(Math.sin(ph*9+i)*3),sm.py+F.y-4-ph*22,2,2,'#ffd878')}}
 const st=BX.stable;if(st&&st.s.stableHeads){st.s.stableHeads.forEach((h,i)=>{const bob=Math.round(Math.sin(t*1.4+i*2))*1,x=st.px+h.x,y=st.py+h.y+bob,bc=i?'#a18562':'#927654';R(g,x+1,y+8,10,26,bc);R(g,x+1,y+6,3,22,'#4e3c2c');R(g,x+8,y+3,13,9,'#a18562');R(g,x+8,y+2,3,2,'#4e3c2c');R(g,x+7,y-2,3,5,'#6b5136');R(g,x+19,y+5,1,1,'#2e2c22');if(i===0)R(g,x+12,y+3,2,6,'#efe9da')})}
 const all=[...animals.filter(a=>a.type!=='horse'||true).map(a=>({y:a.y,x:a.x,d:gg=>drawAnimal(gg,a,t)})),...walkers.filter(w=>!w.hide).map(w=>({y:w.y,x:w.x,d:gg=>drawWalker(gg,w,t)}))];
 all.sort((a,b)=>a.y-b.y).forEach(e=>drawSorted(g,e,t));
 // szyld karczmy
 const inn=BX.inn;if(inn&&inn.s.sign){const {x,y}=inn.s.sign,sw=Math.round(Math.sin(t*1.8)*2.4);R(g,inn.px+x-1,inn.py+y,2,6,'#2a1f16');R(g,inn.px+x-12+sw,inn.py+y+6,24,16,'#a8734f');outline(g,inn.px+x-12+sw,inn.py+y+6,24,16);R(g,inn.px+x-1+sw,inn.py+y+9,2,10,'#ebe6d6');R(g,inn.px+x-5+sw,inn.py+y+10,2,4,'#78b85a');R(g,inn.px+x+3+sw,inn.py+y+9,4,5,'#78b85a')}
 if(o.night){g.fillStyle='rgba(8,14,44,.5)';g.fillRect(Math.round(o.x*K),Math.round(o.y*K),Math.ceil(o.w*K),Math.ceil(o.h*K));g.globalCompositeOperation='lighter';
  BL.forEach(b=>(b.s.glow||[]).forEach(q=>glowAt(g,b.px+q.x,b.py+q.y,q.w,q.h,q.col||'255,200,90',t,.9)));
  g.globalCompositeOperation='source-over'}
}
// ---------- UI ----------
const over=$('over'),og=over.getContext('2d'),vw=$('view'),vg=vw.getContext('2d'),dm=$('dem'),dg=dm.getContext('2d');
const S={grid:false,pass:false,life:true,night:false,names:false};
const NAMES={inn:'Karczma',kupiec:'Kupiec',smithy:'Kuźnia',wojt:'Wójt',church:'Kościół',zielarka:'Zielarka',tkaczka:'Tkaczka',chata:'Chata',rolnik:'Rolnik',gospodyni:'Gospodyni',gankiem:'Dom z gankiem',stable:'Stajnia',bath:'Łaźnia',coop:'Kurnik',sty:'Chlew',barn:'Obora'};
const mapBtns=$('mapBtns');
[['pass','Przejścia'],['names','Nazwy'],['grid','Siatka 32 px'],['life','Życie'],['night','Noc']].forEach(([k,txt])=>{const b=document.createElement('button');b.textContent=txt;b.className=S[k]?'on':'';b.onclick=()=>{S[k]=!S[k];b.className=S[k]?'on':'';night=S.night};mapBtns.appendChild(b)});
const REG=[['Ulica i karczma',12,16],['Studnia i kupiec',19,17],['Kościół i cmentarz',19,5],['Kuźnia i most',31,18],['Łaźnia z praniem',28,23],['Stajnia i wybieg',22,26],['Zagrody',2,28],['Pastwisko i obora',3,36],['Zielarka i owce',2,8],['Pole i sad',26,33]];
let reg=0;const zb=$('zoomBtns');REG.forEach((r,i)=>{const b=document.createElement('button');b.textContent=r[0];b.className=i?'':'on';b.onclick=()=>{reg=i;[...zb.children].forEach((c,j)=>c.className=j===i?'on':'')};zb.appendChild(b)});
function passOverlay(g,sx,sy,sw,sh){
 const x0=Math.max(0,Math.floor(sx/T)),x1=Math.min(MW-1,Math.ceil((sx+sw)/T)),y0=Math.max(0,Math.floor(sy/T)),y1=Math.min(MH-1,Math.ceil((sy+sh)/T));
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){if(blocked(x,y)&&zone[y][x]!=='bridge'){g.fillStyle='rgba(235,60,40,.42)';g.fillRect(x*L,y*L,L,L)}}
 BL.forEach(b=>{g.fillStyle='rgba(90,230,110,.30)';for(let j=b.y-1;j>=b.y-b.roofRows;j--)for(let i=b.x;i<b.x+b.w;i++)if(i>=x0&&i<=x1&&j>=y0&&j<=y1&&!blocked(i,j))g.fillRect(i*L,j*L,L,L)})}
function frame(g,sx,sy,sw,sh,dw,dh,t,isOver,fl=S){g.imageSmoothingEnabled=false;const ox=Math.round(sx*K),oy=Math.round(sy*K);g.drawImage(SC[0],ox,oy,Math.round(sw*K),Math.round(sh*K),0,0,Math.round(dw*K),Math.round(dh*K));g.save();g.translate(-ox,-oy);
 if(fl.life)drawDyn(g,t,{night:fl.night,x:sx,y:sy,w:sw,h:sh});else if(fl.night){g.fillStyle='rgba(8,14,44,.5)';g.fillRect(ox,oy,Math.ceil(sw*K),Math.ceil(sh*K))}
 if(fl.pass)passOverlay(g,sx,sy,sw,sh);
 if(fl.grid){g.fillStyle='rgba(255,255,255,.18)';for(let x=Math.floor(sx/T);x<=(sx+sw)/T;x++)g.fillRect(x*L,oy,1,Math.ceil(sh*K));for(let y=Math.floor(sy/T);y<=(sy+sh)/T;y++)g.fillRect(ox,y*L,Math.ceil(sw*K),1)}
 if(isOver&&fl.names){g.font='bold 9px system-ui';g.textAlign='center';BL.forEach(b=>{const x=Math.round((b.px+b.s.w/2)*K),y=Math.round((b.py-3)*K);g.fillStyle='rgba(0,0,0,.65)';g.fillText(NAMES[b.k]||b.k,x+1,y+1);g.fillStyle='#f3e6b8';g.fillText(NAMES[b.k]||b.k,x,y)})}
 g.restore()}
// ---------- karty budynków ----------
const BCARDS=[['inn','Karczma','Teraz tylko cztery przęsła i dwa piętra, bez wielkiej bramy. Wysunięte piętro, szyld na wsporniku, beczki, wieczorem świecą okna.'],
 ['church','Kościół','Kamienny cokół, nawa i wieża z iglicą. Pas za kościołem jest przejściem, a stopa budynku to trzy rzędy kafli.'],
 ['smithy','Kuźnia','Otwarte palenisko z pulsującym żarem, komin z ciemnym dymem, kowadło.'],
 ['bath','Łaźnia','Biały dach, wąska chata z parą i dwa płócienne namioty z drewnianymi balijami pełnymi wody. Przed nią sznury z praniem.'],
 ['stable','Stajnia','Dwie półdrzwi, z których wyglądają konie, stryszek z sianem. Wybieg obok.'],
 ['barn','Obora','Wrota z krzyżem, strych z sianem. Za nią pastwisko.'],
 ['wojt','Dom wójta','Największy dom wsi, ale tylko dwa rzędy stopy: czerwona dachówka, chorągiew, ganek.'],
 ['kupiec','Dom kupca','Wąski, z markizą nad wejściem. Obok kramik na placu.'],
 ['gankiem','Dom z gankiem','Deski w poziomie, ganek ze słupkami.'],
 ['chata','Chata','Bielone ściany, strzecha, okiennice.'],
 ['zielarka','Chata zielarki','Pęczki ziół pod okapem, ule i grządki obok.'],
 ['tkaczka','Dom tkaczki','Fioletowe okiennice, belki, strzecha.'],
 ['rolnik','Dom rolnika','Prosty dom z desek.'],['gospodyni','Dom gospodyni','Mały domek, pranie na sznurku obok.']];
const bld=$('bld');BCARDS.forEach(([k,n,d])=>{const s=building(k),card=document.createElement('div');card.className='card';const cv=document.createElement('canvas');cv.width=s.c.width+8;cv.height=s.c.height+8;cv.style.width=cv.width*2+'px';const g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(s.c,4,4);card.innerHTML=`<span class="tag">${s.bays}×${s.rows} pól stopy</span>`;card.appendChild(cv);const h=document.createElement('h3');h.textContent=n;const p=document.createElement('small');p.textContent=d;card.append(h,p);bld.appendChild(card)});
// ---------- generator ----------
const GS={style:'village',kind:'house',base:7};
function drawGen(){const cv=$('gen'),g=cv.getContext('2d');g.imageSmoothingEnabled=false;const list=[];
 for(let i=0;i<8;i++)list.push(genBuilding(GS.base+i*13,GS.style,GS.kind));
 const sc=2,W=cv.width=960,gap=24;let x=gap,y=gap,rowH=0,rows=[];const pos=[];
 list.forEach(s=>{const w=s.c.width*sc;if(x+w>W-gap){x=gap;y+=rowH+gap+8;rowH=0}pos.push([x,y]);x+=w+gap;rowH=Math.max(rowH,s.c.height*sc)});
 cv.height=y+rowH+gap;g.imageSmoothingEnabled=false;
 for(let j=0;j<cv.height/T/sc+1;j++)for(let i=0;i<W/T/sc+1;i++){const a=hsh(i,j,5)%3;g.fillStyle=GRC[a];g.fillRect(i*T*sc,j*T*sc,T*sc,T*sc)}
 list.forEach((s,i)=>{const [px,py]=pos[i];g.fillStyle='rgba(0,0,0,.2)';g.fillRect(px+6,py+s.c.height*sc-6,s.c.width*sc-12,10);g.drawImage(s.c,px,py,s.c.width*sc,s.c.height*sc);g.fillStyle='rgba(243,230,184,.85)';g.font='11px system-ui';g.fillText(`${s.bays}×${s.rows}`+(s.h>s.fh+30?' ·piętro':''),px,py+s.c.height*sc+13)})}
[['style','village','Wioska'],['style','town','Miasto'],['kind','house','Dom'],['kind','shop','Sklep'],['kind','inn','Karczma'],['kind','hall','Ratusz']].forEach(([k,v,txt])=>{const b=document.createElement('button');b.textContent=txt;b.dataset.k=k;b.dataset.v=v;b.onclick=()=>{GS[k]=v;refGen()};$('genBtns').appendChild(b)});
const rb=document.createElement('button');rb.textContent='Losuj nowe';rb.onclick=()=>{GS.base=Math.floor(Math.random()*900)+1;refGen()};$('genBtns').appendChild(rb);
function refGen(){[...$('genBtns').children].forEach(b=>{if(b.dataset.k)b.className=GS[b.dataset.k]===b.dataset.v?'on':''});drawGen()}
refGen();
// ---------- fauna ----------
const FA=[['chicken','Kura','Dziobie w kurzu, kilka ubarwień. Zagroda przy kurniku.'],['pig','Świnia','Wolno człapie po błocie zagrody.'],['cow','Krowa','Pasie się, macha ogonem. Trzy umaszczenia.'],['horse','Koń','Dwa wierzchowce na wybiegu. Chaber ma białą strzałkę.'],['sheep','Owca','Mała gromadka za chatą zielarki.'],['cat','Kot','Siedzi na płocie lub na ławie, tylko ogon się rusza.'],['dog','Pies','Pilnuje budy, merda ogonem.']];
const fa=$('fauna'),faC=[];FA.forEach(([t,n,d])=>{const card=document.createElement('div');card.className='card';const cv=document.createElement('canvas');cv.width=64;cv.height=48;card.appendChild(cv);const h=document.createElement('h3');h.textContent=n;const p=document.createElement('small');p.textContent=d;card.append(h,p);fa.appendChild(card);cv.style.width='128px';faC.push([cv,{type:t,x:32,y:44,dir:1,ph:1,moving:t==='dog'||t==='chicken',state:'idle',col:t==='cow'?undefined:undefined,patch:[[-9,-20,8,6],[2,-16,7,6],[-2,-12,5,4]],blaze:true}])});
const pen=$('pen'),pg=pen.getContext('2d');const penA=[];[['chicken',90,150],['chicken',110,160],['pig',170,150],['pig',210,160],['cow',300,160],['horse',410,155],['sheep',490,150],['sheep',520,165],['cat',590,170],['dog',60,100]].forEach(([t,x,y],i)=>penA.push({type:t,x,y,dir:i%2?1:-1,state:'idle',timer:rnd(.5,3),ph:i,moving:false,speed:16,pen:[Math.max(10,x-70),y-12,Math.min(630,x+70),Math.min(184,y+10)],patch:[[-9,-20,8,6],[2,-16,7,6]],blaze:true,static:t==='cat'}));
function penBG(){const [c,g]=mk(640,190);for(let y=0;y<6;y++)for(let x=0;x<20;x++)grassTile(g,x,y);R(g,0,100,640,90,'#4d8040');for(let i=0;i<60;i++){const a=hsh(i,3,50);R(g,a%640,100+(a>>6)%90,2,1,a%2?'#3d6f3a':'#5a8a48')}R(g,0,110,640,6,'#6b4a2e');for(let x=0;x<640;x+=22)R(g,x,100,4,28,'#4a3322');R(g,0,104,640,3,'#8a5f3a');return c}
const penC=penBG();

// ---------- tabele i teksty ----------
$('jobs').querySelector('tbody').innerHTML=[
 ['Karczmarz i córka Hanka','Bogdan, Hanka','Karczma','Nocleg, jedzenie, plotki i wskazówki do zadań.'],
 ['Kowal','Gniewosz','Kuźnia','Broń, tarcze, hełmy, naprawa i ulepszanie sprzętu.'],
 ['Kupiec','Wojciech','Dom kupca i kramik','Mikstury, sakwy, sprzedaż łupów.'],
 ['Zielarka i uczennica','Marta, Marysia','Chata z ulami','Mikstury życia i staminy, zioła do zadań.'],
 ['Tkaczka','Anna','Dom tkaczki','Odzież, pasy i sakwy.'],
 ['Stajenny','Wojtek','Stajnia','Chaber: wsiądź, zsiądź, odpoczynek konia.'],
 ['Ksiądz','Mateusz','Kościół','Błogosławieństwo, zadania, cmentarz.'],
 ['Łaziebne','Dorota, Agata, Kasia, Ewa','Łaźnia','Kąpiel za monety: życie i stamina, plotki.'],
 ['Wójt','do ustalenia','Dom wójta, tablica przy studni','Zlecenia i główna fabuła.']
].map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('');
$('qs').innerHTML=['Czy stopa budynku ma być zawsze 2 rzędy (jak teraz), a kościół i obora 3? Czy któryś dom ma być wyższy, np. karczma?','Czy zasłanianie zarysem (jasny kontur postaci za dachem) czyta się dobrze, czy wolisz, żeby postać po prostu znikała za dachem?','Piekarnię i plebanię usunąłem z wioski. Czy plebania ma być dostawką do kościoła, czy znika całkiem?','Ile miast i wiosek na start? Mogę z generatora zrobić jeden zestaw wioski i jeden miasta pod zamkiem.','Czy łaziebne (cztery dziewczyny) mają być w łaźni od razu, a Hanka w karczmie, Zosia przy studni, Marysia przy zielarce?'].map(q=>`<li>${q}</li>`).join('');
// ---------- pętla ----------
let last=performance.now(),acc=0;
function loop(now){const dt=Math.min(.06,(now-last)/1000);last=now;const t=now/1000;stepAnimals(dt,t);penA.forEach(a=>{if(a.static)return;a.timer-=dt;if(a.state==='go'){const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy);if(d<2){a.state='idle';a.moving=false;a.timer=rnd(1,4)}else{a.x+=dx/d*a.speed*dt;a.y+=dy/d*a.speed*dt;a.dir=dx>=0?1:-1;a.moving=true}}else if(a.timer<=0){a.state='go';a.tx=rnd(a.pen[0],a.pen[2]);a.ty=rnd(a.pen[1],a.pen[3])}});
 acc+=dt;if(acc>.07){acc=0;frame(og,0,0,MW*T,MH*T,MW*T,MH*T,t,true)}
 const r=REG[reg];frame(vg,r[1]*T,r[2]*T,14*T,10*T,14*T,10*T,t,false);
 frame(dg,11*T,14*T,14*T,10*T,14*T,10*T,t,false,{life:true,pass:true,grid:false,night:false});
 pg.drawImage(penC,0,0);[...penA].sort((a,b)=>a.y-b.y).forEach(a=>drawAnimal(pg,a,t));
 faC.forEach(([cv,a])=>{const g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,64,48);g.fillStyle='#487233';g.fillRect(0,0,64,48);drawAnimal(g,a,t)});
 requestAnimationFrame(loop)}
requestAnimationFrame(loop);
window.__village={zone,occ,BX,animals,walkers,S};
