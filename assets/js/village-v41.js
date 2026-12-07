'use strict';
/* v41: wieś Brzeziny — budynki z generatora, stopa i okap, życie w tle. Źródło: projekt „Brzeziny — projekt wsi”. */
(function(){
// Prosta pixeloza: projektujemy w jednostkach 32 px (T), ale rysujemy w skali K=.5,
// czyli 1 kafel = 16 logicznych pikseli. Wszystko ostre, bez wygładzania.
const T=32, K=1, L=T*K, INK='#221c16';
function hsh(x,y,s=0){let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,2147483647))>>>0;h=Math.imul(h^(h>>>13),1274126177)>>>0;return (h^(h>>>16))>>>0}
const r01=(x,y,s)=>hsh(x,y,s)/4294967296;
function mk(w,h){const c=document.createElement('canvas');c.width=Math.ceil(w*K);c.height=Math.ceil(h*K);const g=c.getContext('2d');g.imageSmoothingEnabled=false;return [c,g]}
const R=(g,x,y,w,h,col)=>{const x0=Math.round(x*K),y0=Math.round(y*K),x1=Math.round((x+w)*K),y1=Math.round((y+h)*K);g.fillStyle=col;g.fillRect(x0,y0,Math.max(w>0?1:0,x1-x0),Math.max(h>0?1:0,y1-y0))};
function shade(hex,k){const n=parseInt(hex.slice(1),16),c=[n>>16,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*k))));return '#'+c.map(v=>v.toString(16).padStart(2,'0')).join('')}
function outline(g,x,y,w,h,col=INK){const x0=Math.round(x*K),y0=Math.round(y*K),x1=Math.max(x0+2,Math.round((x+w)*K)),y1=Math.max(y0+2,Math.round((y+h)*K));g.fillStyle=col;g.fillRect(x0,y0,x1-x0,1);g.fillRect(x0,y1-1,x1-x0,1);g.fillRect(x0,y0,1,y1-y0);g.fillRect(x1-1,y0,1,y1-y0)}
function px1(g,x,y,c){g.fillStyle=c;g.fillRect(x,y,1,1)}
function line(g,x1,y1,x2,y2,col){let a=Math.round(x1*K),b=Math.round(y1*K);const c=Math.round(x2*K),d=Math.round(y2*K),dx=Math.abs(c-a),dy=-Math.abs(d-b),sx=a<c?1:-1,sy=b<d?1:-1;let e=dx+dy;g.fillStyle=col;for(let n=0;n<400;n++){g.fillRect(a,b,1,1);if(a===c&&b===d)break;const e2=2*e;if(e2>=dy){e+=dy;a+=sx}if(e2<=dx){e+=dx;b+=sy}}}
function fillPoly(g,pts,col){const P=pts.map(([x,y])=>[x*K,y*K]);let y0=Infinity,y1=-Infinity;P.forEach(p=>{y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});g.fillStyle=col;
 for(let y=Math.floor(y0);y<=Math.ceil(y1);y++){const sy=y+.5,xs=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if((a[1]<=sy&&b[1]>sy)||(b[1]<=sy&&a[1]>sy))xs.push(a[0]+(sy-a[1])/(b[1]-a[1])*(b[0]-a[0]))}
  xs.sort((m,n)=>m-n);for(let i=0;i+1<xs.length;i+=2){const xa=Math.round(xs[i]),xb=Math.round(xs[i+1]);if(xb>xa)g.fillRect(xa,y,xb-xa,1)}}}
function poly(g,pts,fill,stroke){if(fill)fillPoly(g,pts,fill);if(stroke)for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];line(g,a[0],a[1],b[0],b[1],stroke)}}
function ell(g,cx,cy,rx,ry,col,o={}){const X=cx*K,Y=cy*K,a=rx*K,b=ry*K;for(let j=Math.floor(Y-b);j<=Math.ceil(Y+b);j++)for(let i=Math.floor(X-a);i<=Math.ceil(X+a);i++){const dx=(i+.5-X)/a,dy=(j+.5-Y)/b;if(dx*dx+dy*dy<=1){if(o.up&&dy>0)continue;let c=col;if(o.noise){const h=hsh(i,j,o.noise)%7;if(h===0)c=shade(col,1.14);else if(h===1)c=shade(col,.86)}px1(g,i,j,c)}}}
const disc=(g,cx,cy,r,col,o)=>ell(g,cx,cy,r,r,col,o);
function blob(g,cx,cy,r,col,o={}){disc(g,cx,cy,r+2,o.ink||'#14281a',{up:o.up});disc(g,cx,cy,r,col,{noise:o.noise||5,up:o.up})}
function archFill(g,x,y,w,h,col){R(g,x,y+w/2,w,h-w/2,col);disc(g,x+w/2,y+w/2,w/2,col)}

function bands(g,x,W,y,rh,col,kind){ // dach schodkowy z trzech pasów
 const bh=Math.round(rh/3),ins=[W*.30,W*.15,0],cs=[shade(col,1.14),col,shade(col,.88)];
 for(let k=0;k<3;k++){const bx=x+Math.round(ins[k]),bw=Math.round(W-2*ins[k]),by=y+k*bh;R(g,bx,by,bw,bh,cs[k]);
  if(kind==='tile'){for(let xx=bx+4;xx<bx+bw-2;xx+=8)R(g,xx,by,1,bh-2,shade(cs[k],.82))}
  else if(kind==='shingle'){for(let yy=by+3;yy<by+bh;yy+=4)R(g,bx,yy,bw,1,shade(cs[k],.8))}
  else if(kind==='thatch'){for(let i=0;i<bw/3;i++){const a=hsh(bx+i,by,3);R(g,bx+a%bw,by+(a>>8)%bh,3,1,a%2?shade(cs[k],.82):shade(cs[k],1.15))}}
  else if(kind==='turf'){for(let i=0;i<bw/3;i++){const a=hsh(bx+i,by,6);R(g,bx+a%bw,by+(a>>8)%bh,2,2,a%2?shade(cs[k],1.2):shade(cs[k],.8))}}}
 R(g,x+Math.round(ins[0]),y,Math.round(W-2*ins[0]),2,shade(col,1.35));R(g,x,y+3*bh-3,W,3,shade(col,.6));
}
function chim(g,x,y,w=10,h=22,col='#7d7c70'){R(g,x,y,w,h,col);R(g,x,y,2,h,shade(col,1.15));R(g,x+w-2,y,2,h,shade(col,.8));R(g,x-2,y,w+4,4,shade(col,.8))}
function winG(g,x,y,lit,shut,box){const gl=lit?'#e8c868':'#3a4a52';if(shut){R(g,x-5,y,4,12,shut);R(g,x+12,y,4,12,shut)}R(g,x-1,y-1,12,12,'#8a7e5a');R(g,x,y,10,10,gl);R(g,x+4,y,1,10,'#8a7e5a');R(g,x,y+4,10,1,'#8a7e5a');if(!lit)R(g,x+1,y+1,3,3,'#5b6e78');if(box){R(g,x-2,y+11,14,3,'#6b4a2e');for(let i=0;i<4;i++)R(g,x+i*3,y+9,2,2,['#d9534a','#e8c87c','#e88aa0','#d9534a'][i])}}
function doorG(g,x,y,w,h,col='#463e30'){R(g,x-2,y-2,w+4,h+2,'#2c261e');R(g,x,y,w,h,col);R(g,x+2,y+2,w-4,h-2,shade(col,1.12));R(g,x+w-5,y+h*.55,2,2,'#d2b25c');R(g,x,y,w,2,shade(col,.8))}

// ============ generator budynków (styl gry: płaskie prostokąty) ============
const RISE=22;
function shell(o){
 const w=o.bays*T,fh=o.rows*T,fl=o.floors||1,H=fh+(o.rise??RISE)+(fl-1)*26,RH=o.rh||(fl>1?34:30),wt=RH-8,wh=H-wt,wall=o.wall||'#c3b88d',[c,g]=mk(w,H),smoke=[];
 R(g,4,wt,w-8,wh,wall);R(g,4,wt,3,wh,shade(wall,1.1));R(g,w-7,wt,3,wh,shade(wall,.85));
 const tex=o.tex||'plaster';
 if(tex==='plaster'){for(let i=0;i<w/2;i++){const a=hsh(i,o.seed||1,2);R(g,8+a%(w-18),wt+8+(a>>8)%Math.max(4,wh-22),2,1,shade(wall,.9))}}
 else if(tex==='planks'){for(let yy=wt+8;yy<H-8;yy+=7)R(g,4,yy,w-8,1,shade(wall,.8))}
 else if(tex==='vplanks'){for(let xx=10;xx<w-8;xx+=6)R(g,xx,wt+4,1,wh-10,shade(wall,.78))}
 else if(tex==='logs'){for(let yy=wt+4;yy<H-6;yy+=8){R(g,4,yy,w-8,1,shade(wall,.75));R(g,4,yy+1,w-8,1,shade(wall,1.12));R(g,4+(hsh(yy,3,1)%Math.max(8,w-16)),yy+3,4,2,shade(wall,.85))}}
 else if(tex==='stone'){for(let yy=wt+4;yy<H-6;yy+=8){R(g,4,yy+7,w-8,1,shade(wall,.78));for(let xx=((yy/8|0)%2)*6+8;xx<w-8;xx+=12)R(g,xx,yy,1,7,shade(wall,.78))}}
 R(g,4,H-6,w-8,6,'#8b8a7e');R(g,4,H-6,w-8,1,'#a7a699');for(let xx=8;xx<w-8;xx+=11)R(g,xx,H-5,1,5,'#6e6d63');
 const bx=i=>4+Math.round((i+.5)*(w-8)/o.bays),split=H-fh+6;
 if(o.beams){for(let i=0;i<=o.bays;i++)R(g,4+Math.round(i*(w-10)/o.bays),wt,3,wh-6,'#5a4330');R(g,4,wt+Math.round(wh*.45),w-8,3,'#5a4330')}
 if(fl>1){R(g,0,split-3,w,6,'#6b4a2e');R(g,0,split-3,w,2,'#8a5f3a')}
 bands(g,0,w,0,RH,o.roof||'#87523c',o.kind||'shingle');
 if(o.chim!==undefined){const cx=Math.round(o.chim*w)-5;chim(g,cx,0,10,RH-2);smoke.push([cx+5,-2,'smoke'])}
 if(o.dormer){const dx=Math.round(w/2)-9;R(g,dx,RH-22,18,14,wall);R(g,dx-3,RH-28,24,6,shade(o.roof||'#87523c',.8));R(g,dx,RH-32,18,5,shade(o.roof||'#87523c',1.1));winG(g,dx+4,RH-18,o.lit)}
 return {c,g,w,H,fh,fl,RH,wt,wh,bx,split,smoke,glow:[],wall,o}}
function winsRow(S,y,skip,lit,shut,box){for(let i=0;i<S.o.bays;i++){if(i===skip)continue;const x=S.bx(i)-5;winG(S.g,x,y,lit,shut,box&&i===0);if(lit)S.glow.push({x,y,w:10,h:10})}}
function fin(S,extra={}){const g=S.g;g.save();g.globalCompositeOperation='source-atop';R(g,0,S.H-S.fh,S.w,S.fh,'rgba(30,18,6,.12)');g.restore();return {c:S.c,smoke:S.smoke,w:S.w,h:S.H,fh:S.fh,bays:S.o.bays,rows:S.o.rows,glow:S.glow,door:S.door||{x:S.w/2,y:S.H},...extra}}
function buildHouse(o){
 const S=shell(o),{g}=S,db=o.doorBay??0,dcx=S.bx(db),dh=28;
 if(o.floors>1){winsRow(S,S.wt+8,-1,o.lit,o.shut,o.box);winsRow(S,S.split+10,db,o.lit,o.shut,o.box)}else winsRow(S,S.wt+Math.round((S.wh-6)/2)-4,db,o.lit,o.shut,o.box);
 if(o.porch){R(g,dcx-14,S.H-6-dh-6,28,4,'#6b4a2e');R(g,dcx-12,S.H-6-dh-6,3,dh+6,'#6b4a2e');R(g,dcx+9,S.H-6-dh-6,3,dh+6,'#6b4a2e');R(g,dcx-16,S.H-8,32,3,'#7d7160')}
 doorG(g,dcx-7,S.H-6-dh,14,dh,o.door);S.door={x:dcx,y:S.H};
 if(o.loaf){R(g,S.bx(1)-8,S.wt+22,16,10,'#e8c87c');R(g,S.bx(1)-5,S.wt+25,10,3,'#c9783a')}
 if(o.cross){R(g,Math.round(S.w/2)-1,2,3,16,'#2a1f16');R(g,Math.round(S.w/2)-5,6,11,3,'#2a1f16')}
 if(o.flag){R(g,S.w-22,-8,2,34,'#4a3322');R(g,S.w-20,-8,16,10,'#2f5d8a');R(g,S.w-20,-3,16,2,'#efe7d2')}
 if(o.awning){const ax=S.bx(o.awningBay??1)-26;for(let i=0;i<8;i++)R(g,ax+i*7,S.H-50,7,8,i%2?'#efe7d2':'#7d2f2b');R(g,ax,S.H-42,56,2,'rgba(0,0,0,.25)')}
 if(o.herbs)for(let i=0;i<5;i++){R(g,S.bx(1)-18+i*8,S.wt+14,2,14,'#5c7a45');R(g,S.bx(1)-20+i*8,S.wt+26,6,5,['#9a7bb5','#b5a35a','#7a9a5c'][i%3])}
 if(o.sign){R(g,S.w-8,S.wt+14,16,3,'#2a1f16');R(g,S.w+4,S.wt+14,3,18,'#2a1f16')}
 if(o.barrels){for(const bx of [S.w-34,S.w-18]){R(g,bx,S.H-20,14,18,'#8a5f3a');R(g,bx,S.H-15,14,2,'#3a2a1c');R(g,bx,S.H-7,14,2,'#3a2a1c')}}
 return fin(S,{sign:o.signHang?{x:S.w-10,y:S.wt+26}:null})}
function buildSmith(o){
 const S=shell({...o,tex:'stone',wall:'#8b8a7e',roof:'#5b3d28',kind:'shingle',bays:4,rows:2}),{g,H}=S;
 R(g,10,S.wt+18,60,H-S.wt-24,'#2a1f16');R(g,10,S.wt+18,60,4,'#4a3322');R(g,18,H-34,44,28,'#6e6d63');R(g,18,H-34,44,3,'#8b8a7e');R(g,24,H-26,32,14,'#c9501e');R(g,30,H-22,20,8,'#f0c868');
 chim(g,Math.round(S.w*.12),-14,16,40,'#7d7160');S.smoke.push([Math.round(S.w*.12)+8,-16,'dark']);
 for(let i=0;i<4;i++)R(g,Math.round(S.w*.62)+i*8,S.wt+10,2,14+i%2*6,'#b9c2c6');
 doorG(g,S.bx(3)-8,H-6-28,16,28);R(g,S.bx(2)-8,H-14,14,5,'#3b3b3f');R(g,S.bx(2)-5,H-9,8,9,'#5a4a3a');
 S.glow.push({x:18,y:H-34,w:44,h:28,col:'255,120,30'});S.door={x:S.bx(3),y:H};
 return fin(S,{forge:{x:24,y:H-26,w:32,h:14}})}
function buildStable(o){
 const barn=o.kind==='barn',S=shell({bays:barn?4:5,rows:2,tex:'vplanks',wall:barn?'#8a3b2e':'#9c6b43',roof:barn?'#4a3a30':'#6b4a2e',kind:'shingle',rh:32,seed:5}),{g,H,w}=S,heads=[];
 R(g,Math.round(w*.5),-12,2,16,'#2a1f16');R(g,Math.round(w*.5)-8,-10,18,6,'#d2b25c');
 R(g,Math.round(w/2)-12,S.RH-4,24,14,'#2a1f16');for(let i=0;i<8;i++)R(g,Math.round(w/2)-12+i*3,S.RH-6+(i%3),2,9,'#d4b24a');
 const stalls=barn?[]:[1,3];
 if(barn){const dw=56,dx=Math.round(w/2)-dw/2,dy=H-6-44;R(g,dx-2,dy-2,dw+4,46,'#2c261e');R(g,dx,dy,dw,44,'#5b3d28');for(let k=7;k<dw;k+=7)R(g,dx+k,dy+2,1,40,'#3f2a1a');line(g,dx+3,dy+3,dx+dw-3,dy+41,'#d8c9a0');line(g,dx+dw-3,dy+3,dx+3,dy+41,'#d8c9a0');S.door={x:w/2,y:H}}
 else{stalls.forEach(i=>{const dw=30,dx=S.bx(i)-dw/2,dy=H-6-42;R(g,dx-2,dy-2,dw+4,44,'#2c261e');R(g,dx,dy,dw,42,'#5b3d28');R(g,dx,dy+20,dw,2,'#2a1f16');for(let k=6;k<dw;k+=6)R(g,dx+k,dy+2,1,16,'#3f2a1a');heads.push({x:dx+4,y:dy+4})});doorG(g,S.bx(0)-7,H-6-28,14,28);S.door={x:S.bx(0),y:H}}
 return fin(S,{stableHeads:heads.length?heads:null})}
function buildShed(o){const S=shell({bays:o.bays,rows:1,tex:'vplanks',wall:o.wall,roof:o.roof,kind:'shingle',rh:24,rise:16,seed:o.seed||1}),g=S.g;doorG(g,S.bx(0)-7,S.H-6-22,14,22);S.door={x:S.bx(0),y:S.H};return fin(S)}
function buildChurch(){
 const w=5*T,fh=3*T,H=fh+RISE+46,[c,g]=mk(w,H),glow=[];
 const nw=108,nx=w-nw-2;
 R(g,nx,H-fh-2+0,nw,fh+2,'#d3cdb0');R(g,nx,H-fh,4,fh,'#e2dcc2');R(g,nx+nw-4,H-fh,4,fh,'#b4ae94');
 bands(g,nx-4,nw+8,H-fh-22,28,'#6e7367','shingle');
 R(g,4,H-fh-26-10,46,fh+36,'#c4bea2');R(g,4,H-fh-36,4,fh+36,'#d6d0b6');R(g,46,H-fh-36,4,fh+36,'#a29c82');
 const tt=H-fh-36;R(g,0,tt-2,54,6,'#6e7367');R(g,6,tt-12,42,12,'#7d8276');R(g,14,tt-24,26,12,'#6e7367');R(g,22,tt-34,10,10,'#5e6358');R(g,26,tt-44,3,12,'#4e5348');
 R(g,26,tt-52,3,18,'#d0be81');R(g,22,tt-47,11,3,'#d0be81');
 R(g,20,tt+6,14,12,'#3a3c34');R(g,22,tt+8,10,8,'#5c6a78');
 R(g,6,H-6,w-12,6,'#8b8a7e');
 [[nx+24,'#3f6fa8'],[nx+72,'#b5483e']].forEach(([x,col])=>{const y=H-fh+18;R(g,x-2,y-2,16,32,'#4a4a42');R(g,x,y,12,28,col);R(g,x+5,y,2,28,'#2a1f16');R(g,x,y+12,12,2,'#2a1f16');R(g,x+2,y+2,3,5,'rgba(255,255,255,.3)');glow.push({x,y,w:12,h:28,col:col==='#3f6fa8'?'110,150,255':'255,120,100'})});
 const dx=18;R(g,dx-3,H-6-34,22,34,'#2c261e');R(g,dx,H-6-31,16,31,'#4a3322');R(g,dx+2,H-6-29,12,29,'#5a432c');R(g,dx+7,H-6-29,2,29,'#2c261e');R(g,dx+11,H-6-14,2,2,'#d2b25c');R(g,dx-5,H-4,26,4,'#7d7160');
 g.save();g.globalCompositeOperation='source-atop';R(g,0,H-fh,w,fh,'rgba(30,18,6,.12)');g.restore();
 return {c,smoke:[],w,h:H,fh,bays:5,rows:3,glow,door:{x:dx+8,y:H}}}
function buildBath(){
 // łaźnia: murowana chata z białym dachem, dwa namioty z drewnianymi balijami, pranie na sznurkach
 const w=7*T,rows=2,fh=rows*T,H=fh+RISE,[c,g]=mk(w,H),smoke=[],glow=[],tubs=[];
 const hw=3*T;
 R(g,4,24,hw-8,H-24,'#d9d2bd');R(g,4,24,3,H-24,'#e8e2cf');R(g,hw-7,24,3,H-24,'#b5ae98');
 for(let yy=30;yy<H-8;yy+=8)R(g,4,yy,hw-8,1,'#c4bda6');
 R(g,4,H-6,hw-8,6,'#8b8a7e');R(g,4,H-6,hw-8,1,'#a7a699');
 bands(g,0,hw,0,30,'#ece9de','shingle'); // biały dach
 R(g,0,26,hw,3,'#b8b3a2');
 R(g,hw-30,-6,12,14,'#8a5f3a');R(g,hw-32,-8,16,4,'#6b4a2e');smoke.push([hw-24,-10,'steam']);
 doorG(g,18,H-6-28,16,28,'#7a5a3a');R(g,52,40,12,12,'#f0c868');R(g,52,40,12,1,'#8a7e5a');R(g,57,40,1,12,'#8a7e5a');glow.push({x:52,y:40,w:12,h:12,col:'255,210,120'});
 // namioty
 [[hw+8,0],[hw+8+68,1]].forEach(([tx,k])=>{const tw=64;
  R(g,tx,H-48,3,46,'#6b4a2e');R(g,tx+tw-3,H-48,3,46,'#6b4a2e');
  R(g,tx-4,H-56,tw+8,10,'#efe9da');R(g,tx+4,H-66,tw-8,10,'#f4efe3');R(g,tx+14,H-74,tw-28,8,'#efe9da');
  for(let i=0;i<tw+8;i+=8)R(g,tx-4+i,H-56,4,10,k?'#c9d6e0':'#e8d0c8');
  R(g,tx-4,H-47,tw+8,2,'rgba(0,0,0,.2)');
  R(g,tx+14,H-24,36,20,'#8a5f3a');R(g,tx+14,H-24,36,3,'#a07448');R(g,tx+17,H-21,30,8,'#5aa0c0');R(g,tx+20,H-20,10,2,'#8fc9de');R(g,tx+14,H-16,36,2,'#3a2a1c');R(g,tx+14,H-8,36,2,'#3a2a1c');
  tubs.push({x:tx+32,y:H-26});
 });
 // ławka i wiaderko
 R(g,hw-2,H-14,20,4,'#6b4a2e');R(g,hw,H-10,3,10,'#4a3322');R(g,hw+13,H-10,3,10,'#4a3322');
 g.save();g.globalCompositeOperation='source-atop';R(g,0,H-fh,hw,fh,'rgba(30,18,6,.12)');g.restore();
 return {c,smoke,w,h:H,fh,bays:7,rows:2,glow,door:{x:34,y:H},tubs}}
const BSPR={};
function building(key){if(BSPR[key])return BSPR[key];let s;const o=BUILD[key];
 if(key==='church')s=buildChurch();else if(key==='smithy')s=buildSmith({seed:3});else if(key==='stable')s=buildStable({kind:'stable'});else if(key==='barn')s=buildStable({kind:'barn'});else if(key==='bath')s=buildBath();
 else if(key==='sty')s=buildShed({bays:3,wall:'#a0764a',roof:'#5b3d28',seed:2});else if(key==='coop')s=buildShed({bays:2,wall:'#b08a5a',roof:'#7a4733',seed:3});
 else s=buildHouse(o);
 return BSPR[key]=s}
const BUILD={
 chata:{bays:4,rows:2,wall:'#d8cfa6',roof:'#b59a4e',kind:'thatch',chim:.8,doorBay:0,shut:'#4d5b3a',box:true,seed:2},
 gankiem:{bays:5,rows:2,wall:'#b08a5a',tex:'planks',roof:'#6b4a3a',kind:'shingle',chim:.85,porch:true,doorBay:2,shut:'#4d5b3a',box:true,seed:4},
 rolnik:{bays:4,rows:2,wall:'#c4b389',tex:'planks',roof:'#c2a15a',kind:'thatch',chim:.8,doorBay:2,shut:'#4d5b3a',seed:11},
 gospodyni:{bays:3,rows:2,wall:'#d3c59b',roof:'#6b4a3a',kind:'shingle',chim:.2,doorBay:2,shut:'#5a4a62',box:true,seed:12},
 tkaczka:{bays:4,rows:2,wall:'#d9cca0',roof:'#bf9f55',kind:'thatch',chim:.2,doorBay:2,shut:'#7a3f5e',box:true,beams:true,seed:8},
 zielarka:{bays:4,rows:2,wall:'#cfc59a',roof:'#b59a4e',kind:'thatch',chim:.85,doorBay:0,shut:'#5c7a45',box:true,herbs:true,seed:10},
 wojt:{bays:5,rows:2,wall:'#c9bd92',roof:'#8a3b2e',kind:'tile',chim:.15,dormer:true,porch:true,doorBay:2,lit:true,shut:'#2f5d8a',beams:true,flag:true,seed:7},
 inn:{bays:5,rows:2,floors:1,wall:'#d6cba0',roof:'#87523c',kind:'shingle',chim:.2,beams:true,doorBay:2,lit:true,shut:'#3e4f5e',box:true,barrels:true,signHang:true,dormer:true,seed:1,tavern:true},
 kupiec:{bays:3,rows:2,wall:'#c9bd92',roof:'#5f4a38',kind:'shingle',doorBay:1,lit:true,shut:'#7d2f2b',beams:true,awning:true,awningBay:0,seed:9}};
// ---------- generator: losowe budynki do powtarzania w wioskach i miastach ----------
function rngf(seed){let s=seed*2654435761>>>0;return ()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296}}
const PAL_V={walls:['#d8cfa6','#cfc59a','#c4b389','#d3c59b','#b08a5a','#a8814f','#d9cca0'],roofs:[['#b59a4e','thatch'],['#c2a15a','thatch'],['#bf9f55','thatch'],['#6b4a3a','shingle'],['#5f4a38','shingle'],['#87523c','shingle']],shut:['#4d5b3a','#5c7a45','#7a3f5e','#5a4a62','#6b3a2e'],tex:['plaster','plaster','planks','logs']};
const PAL_T={walls:['#cdbf93','#d6cba0','#dcd0a8','#c9bd92','#e0d8bc','#b8ad88'],roofs:[['#a8472f','tile'],['#8a3b2e','tile'],['#6e5a46','tile'],['#5f6a72','shingle'],['#87523c','shingle']],shut:['#2f5d8a','#7d2f2b','#3f5e7a','#4d5b3a','#6b3a2e'],tex:['plaster','plaster','stone']};
function genSpec(seed,style='village',kind='house'){
 const r=rngf(seed),P=style==='town'?PAL_T:PAL_V,pk2=a=>a[Math.floor(r()*a.length)],rf=pk2(P.roofs),big=kind==='inn'||kind==='hall';
 const o={seed:seed%97+1,wall:pk2(P.walls),roof:rf[0],kind:rf[1],tex:pk2(P.tex),shut:pk2(P.shut),rows:2,doorBay:0,floors:1};
 if(style==='town'){o.floors=big?2:(r()<.7?2:1);o.bays=big?5+Math.floor(r()*2):3+Math.floor(r()*3);o.beams=r()<.65;o.dormer=o.floors>1&&r()<.5;o.chim=r()<.8?[.15,.85][Math.floor(r()*2)]:undefined;o.lit=r()<.4;if(o.tex==='stone')o.beams=false}
 else{o.floors=big?2:1;o.bays=big?5:3+Math.floor(r()*3);o.beams=o.tex==='plaster'&&r()<.3;o.dormer=false;o.chim=r()<.85?[.2,.8][Math.floor(r()*2)]:undefined;o.lit=false}
 o.doorBay=Math.floor(r()*o.bays);o.box=r()<.4;o.porch=r()<(style==='town'?.1:.25)&&o.bays>=4;
 if(kind==='shop'){o.awning=true;o.awningBay=(o.doorBay+1)%o.bays;o.lit=true;o.wall=pk2(PAL_T.walls)}
 if(kind==='inn'){o.barrels=true;o.signHang=true;o.lit=true;o.tavern=true;o.floors=style==='town'?2:1;o.dormer=true;o.beams=true}
 if(kind==='hall'){o.flag=true;o.floors=2;o.dormer=true;o.porch=true;o.lit=true}
 return o}
const GENC={};
function genBuilding(seed,style,kind){const k=seed+style+kind;return GENC[k]||(GENC[k]=buildHouse(genSpec(seed,style,kind)))}

// ---------- drzewa jak w grze (płaty prostokątów), różne gatunki ----------
function treeK(g,x,y,k,pal){const X=Math.round(x-16*k),Y=Math.round(y-30*k),q=(a,b,w,h,col)=>R(g,X+a*k,Y+b*k,w*k,h*k,col);
 q(13,18,7,14,pal.trunk);if(pal.dots)for(let i=0;i<4;i++)q(13,19+i*3,i%2?3:4,1,'#2a2520');q(2,27,29,5,pal.base);q(4,6,25,20,pal.a);q(1,11,31,12,pal.b);q(8,2,18,23,pal.c);q(9,4,13,6,pal.d)}
const PAL={oak:{trunk:'#67482b',base:'#314d25',a:'#1e4828',b:'#24552b',c:'#326933',d:'#477d39'},birch:{trunk:'#ebe6d6',dots:true,base:'#3a5a2c',a:'#3a7030',b:'#468038',c:'#5f9a4a',d:'#78b85a'},lime:{trunk:'#5b3d28',base:'#2f4d24',a:'#2c5f2e',b:'#357238',c:'#4a8a3e',d:'#62a54e'}};
const birch=(g,x,y,k=1)=>treeK(g,x,y,k*.9,PAL.birch);
const oak=(g,x,y,k=1)=>treeK(g,x,y,k*.95,PAL.oak);
function pine(g,x,y,k=1){R(g,x-2,y-10*k,4,10*k,'#4a3322');for(let i=0;i<4;i++){const ww=Math.round((22-i*5)*k),yy=Math.round(y-8*k-i*10*k);R(g,x-ww,yy-10*k,ww*2,10*k,i%2?'#24552b':'#1e4828');R(g,x-ww+4,yy-10*k,ww*2-8,3,'#2f6a3a')}}
function appleTree(g,x,y){oak(g,x,y,.85);for(const [dx,dy] of [[-8,-30],[5,-40],[10,-22],[-3,-26],[-12,-22]])R(g,x+dx*.8,y+dy*.8,3,3,'#c9302c')}
function linden(g,x,y){R(g,x-26,y-2,52,6,'rgba(0,0,0,.22)');treeK(g,x,y+2,1.9,PAL.lime);R(g,x-18,y-6,36,5,'#6b4a2e')}
// ---------- rekwizyty ----------
function well(g,x,y){R(g,x-14,y-2,28,4,'rgba(0,0,0,.22)');R(g,x-12,y-14,24,14,'#8b8a7e');R(g,x-12,y-14,24,2,'#a7a699');for(let i=0;i<24;i+=8)R(g,x-12+i,y-12,1,12,'#6e6d63');R(g,x-8,y-12,16,3,'#2a3a44');R(g,x-12,y-34,3,22,'#6b4a2e');R(g,x+9,y-34,3,22,'#6b4a2e');R(g,x-16,y-38,32,6,'#87523c');R(g,x-10,y-44,20,6,'#a0634a');R(g,x-1,y-32,2,12,'#2a1f16');R(g,x-3,y-22,6,5,'#8a5f3a')}
function stall(g,x,y,cols,goods){R(g,x,y-30,3,30,'#6b4a2e');R(g,x+53,y-30,3,30,'#6b4a2e');R(g,x+2,y-12,52,12,'#a8734f');R(g,x+2,y-12,52,2,'#c08a62');
 for(let i=0;i<7;i++)R(g,x+i*8,y-36,8,12,cols[i%2]);R(g,x,y-26,56,3,'rgba(0,0,0,.22)');goods.forEach((c,i)=>R(g,x+6+i*10,y-17,6,6,c))}
function board(g,x,y){R(g,x-12,y-2,24,3,'rgba(0,0,0,.22)');R(g,x-10,y-34,3,34,'#4a3322');R(g,x+7,y-34,3,34,'#4a3322');R(g,x-14,y-38,28,20,'#a8734f');R(g,x-14,y-38,28,2,'#c08a62');for(let i=0;i<3;i++){R(g,x-11+i*8,y-34,6,9,'#efe7d2');R(g,x-10+i*8,y-31,4,1,'#6b4a2e')}}
function barrel(g,x,y){R(g,x-7,y-14,14,16,'#8a5f3a');R(g,x-7,y-14,2,16,'#a07448');R(g,x-7,y-11,14,2,'#3a2a1c');R(g,x-7,y-4,14,2,'#3a2a1c')}
function crate(g,x,y){R(g,x-8,y-12,16,14,'#a8734f');R(g,x-8,y-6,16,1,'#6b4a2e');R(g,x-1,y-12,2,14,'#6b4a2e');R(g,x-8,y-12,16,2,'#c08a62')}
function hay(g,x,y,k=1){R(g,x-15*k,y-1,30*k,4,'rgba(0,0,0,.22)');R(g,x-15*k,y-8*k,30*k,8*k,'#d4b24a');R(g,x-11*k,y-15*k,22*k,8*k,'#dcbc54');R(g,x-6*k,y-20*k,12*k,6*k,'#e4c862');for(let i=-12;i<13;i+=4)R(g,x+i*k,y-6*k,1,5*k,'#b8962f')}
function woodpile(g,x,y){for(let i=0;i<3;i++)for(let j=0;j<=2-i;j++){const lx=x-14+j*10+i*5,ly=y-8-i*8;R(g,lx,ly,10,8,'#9c6b43');R(g,lx+3,ly+3,3,2,'#d9b98a')}}
function hive(g,x,y){R(g,x-7,y-2,14,3,'rgba(0,0,0,.22)');R(g,x-6,y-12,12,10,'#d4b24a');R(g,x-6,y-8,12,1,'#8a6a1e');R(g,x-7,y-15,14,4,'#a8734f');R(g,x-1,y-5,3,2,'#2a1f16');R(g,x-5,y,2,3,'#6b4a2e');R(g,x+3,y,2,3,'#6b4a2e')}
function signpost(g,x,y,txt,dir){R(g,x-2,y-34,4,34,'#4a3322');const w=34,x0=dir>0?x-4:x-w;R(g,x0,y-32,w+4,12,'#a8734f');R(g,x0,y-32,w+4,2,'#c08a62');R(g,dir>0?x0+w+4:x0-6,y-29,6,6,'#a8734f');R(g,x0+6,y-28,w-10,2,'#2a1f16');R(g,x0+10,y-24,w-18,2,'#2a1f16')}
function doghouse(g,x,y){R(g,x-12,y-2,24,3,'rgba(0,0,0,.22)');R(g,x-10,y-14,20,14,'#9c6b43');R(g,x-13,y-20,26,6,'#6b4a2e');R(g,x-8,y-26,16,6,'#87523c');R(g,x-4,y-9,8,9,'#1c140d')}
function scarecrow(g,x,y){R(g,x-1,y-30,3,30,'#5b3d28');R(g,x-14,y-24,28,3,'#5b3d28');R(g,x-6,y-30,12,10,'#c9a24a');R(g,x-5,y-40,10,9,'#d9b98a');R(g,x-8,y-44,16,4,'#6b4528');R(g,x-5,y-48,10,5,'#6b4528');R(g,x-13,y-22,5,9,'#8a3b2e');R(g,x+8,y-22,5,9,'#8a3b2e')}
function grave(g,x,y,k){R(g,x-6,y-1,12,3,'rgba(0,0,0,.25)');if(k%3===0){R(g,x-1,y-16,3,16,'#6b4a2e');R(g,x-6,y-12,13,3,'#6b4a2e')}else{R(g,x-6,y-12,12,12,'#9a998c');R(g,x-4,y-16,8,4,'#9a998c');R(g,x-6,y-12,2,12,'#b0afa2');R(g,x-2,y-10,4,1,'#6a695e')}R(g,x-7,y,14,3,'#4a6a3a')}
function reedBank(g,x,y){for(let i=0;i<6;i++){R(g,x-8+i*3,y-10-hsh(i,x,3)%8,1,12,'#6a8a3a');R(g,x-8+i*3-1,y-14-hsh(i,x,3)%8,3,5,'#5b3d28')}}
function rock(g,x,y,k=1){R(g,x-12*k,y-1,24*k,4,'rgba(0,0,0,.22)');R(g,x-12*k,y-17*k,24*k,17*k,'#69765f');R(g,x-8*k,y-22*k,15*k,10*k,'#9b9f82')}
function laundry(g,x,y,w){R(g,x,y-34,3,34,'#4a3322');R(g,x+w,y-34,3,34,'#4a3322');R(g,x+2,y-32,w,1,'#3a2a1c')}
function cart(g,x,y){R(g,x-26,y-2,56,3,'rgba(0,0,0,.22)');R(g,x-22,y-20,44,14,'#9c6b43');R(g,x-22,y-20,44,2,'#b7845a');for(let i=0;i<4;i++)R(g,x-22+i*11,y-18,1,12,'#6b4a2e');for(const wx of [x-12,x+12]){R(g,wx-7,y-13,14,14,'#3a2a1c');R(g,wx-5,y-11,10,10,'#6b4a2e');R(g,wx-1,y-7,3,3,'#3a2a1c')}R(g,x+22,y-12,16,3,'#6b4a2e');for(let i=0;i<4;i++)R(g,x-14+i*9,y-26,8,7,['#d4b24a','#c9a24a','#d9c36a','#bfa040'][i])}
// ---------- zwierzęta: małe, płaskie, zwrócone w prawo ----------
function drawAnimal(g,a,t){
 g.save();g.translate(Math.round(a.x),Math.round(a.y));g.scale(a.dir||1,1);
 const wk=a.moving?Math.floor(t*6+a.ph)%2:0;
 R(g,-10,-1,22,3,'rgba(0,0,0,.2)');
 switch(a.type){
 case 'chicken':{const peck=a.state==='peck'&&Math.floor(t*6+a.ph)%2,c1=a.col||'#f2ecde',c2=a.col2||'#d8d0bc';R(g,-5,-10,3,4,c2);R(g,-4,-8,8,6,c1);R(g,-2,-6,4,3,c2);const hy=peck?-5:-12;R(g,2,hy,4,5,c1);R(g,3,hy-2,2,2,'#c9302c');R(g,6,hy+1,2,1,'#e0a030');R(g,4,hy+1,1,1,INK);R(g,-1,-2,1,2+wk,'#d08a30');R(g,2,-2,1,2+(1-wk),'#d08a30');break}
 case 'pig':R(g,-8,-10,16,8,'#d9a89a');R(g,-8,-4,16,2,'#c48a7e');R(g,7,-10,6,7,'#d9a89a');R(g,12,-7,2,4,'#d98b86');R(g,8,-12,3,3,'#d98b86');R(g,9,-8,1,1,INK);R(g,-6,-2,3,2+wk,'#d98b86');R(g,-1,-2,3,2+(1-wk),'#d98b86');R(g,3,-2,3,2+wk,'#d98b86');R(g,6,-2,3,2+(1-wk),'#d98b86');R(g,-10,-9,2,2,'#d98b86');break;
 case 'cow':{const cl=a.col||'#ddd5c0';R(g,-11,-19,22,11,cl);for(const [px,py,pw,ph] of (a.patch||[[-9,-19,8,6],[2,-15,7,6],[-2,-11,5,4]]))R(g,px,py,pw,ph,'#2b2622');R(g,10,-22,9,9,cl);R(g,17,-17,3,5,'#e8a9a3');R(g,10,-25,2,3,'#d9cfae');R(g,17,-25,2,3,'#d9cfae');R(g,15,-19,1,1,INK);R(g,10,-16,5,3,'#2b2622');R(g,-10,-8,3,8+wk,'#3a3430');R(g,-5,-8,3,8+(1-wk),'#3a3430');R(g,4,-8,3,8+wk,'#3a3430');R(g,8,-8,3,8+(1-wk),'#3a3430');R(g,-3,-8,5,3,'#e8a9a3');R(g,-13,-18,2,9,'#2b2622');break}
 case 'horse':g.restore();horseDraw(g,Math.round(a.x),Math.round(a.y)-14,1,(a.dir||1)>0?'right':'left',a.moving?t*8+a.ph:0);return;
 case 'sheep':R(g,-8,-12,16,9,'#ddd5c0');R(g,-5,-14,10,3,'#e8e2d0');R(g,7,-12,6,6,'#3b3330');R(g,11,-10,1,1,'#f2ecde');R(g,-6,-3,2,3+wk,'#3b3330');R(g,4,-3,2,3+(1-wk),'#3b3330');R(g,-2,-9,3,2,'#d9d2c0');break;
 case 'cat':{const tail=Math.round(Math.sin(t*3+a.ph)*2);R(g,-5,-7,9,7,a.col||'#c9783a');R(g,-5,-4,9,2,shade(a.col||'#c9783a',.8));R(g,2,-12,6,6,a.col||'#c9783a');R(g,2,-14,2,3,a.col||'#c9783a');R(g,6,-14,2,3,a.col||'#c9783a');R(g,3,-10,1,1,'#7ab55a');R(g,6,-10,1,1,'#7ab55a');R(g,-8,-9+tail,3,2,a.col||'#c9783a');R(g,-7,-8,2,6,a.col||'#c9783a');break}
 case 'dog':{const tw=Math.round(Math.sin(t*10+a.ph)*2),dc=a.col||'#8a5a35';R(g,-8,-10,16,7,dc);R(g,7,-15,7,7,dc);R(g,12,-12,4,3,shade(dc,.7));R(g,8,-18,2,5,shade(dc,.6));R(g,10,-13,1,1,INK);R(g,-10,-13+tw,3,2,dc);R(g,-8,-3,3,3+wk,'#6b4528');R(g,5,-3,3,3+(1-wk),'#6b4528');break}
 }
 g.restore()}
const WALKTYPE={'#5c7a45':7,'#8a3b2e':9,'#4f6f9a':6,'#2e2b33':8};
function drawWalker(g,w,t){const x=Math.round(w.x),y=Math.round(w.y);R(g,x-8,y-1,16,3,'rgba(0,0,0,.2)');little(g,x,y-10,WALKTYPE[w.col]??7,false,w.d4||'right',t*7+w.ph)}

const MW=48,MH=48;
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

const rnd0=0;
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


function puffs(g,x,y,kind,t,seed){for(let i=0;i<6;i++){const ph=(t*.42+i/6+seed)%1,rise=ph*(kind==='steam'?46:56),dr=Math.sin(ph*5+i+seed*9)*7+ph*10,sz=4+Math.floor(ph*3)*2;
  if(ph>.62&&(i+Math.floor(t*6))%2)continue;
  const col=kind==='dark'?(ph<.4?'#4a4642':'#6a6560'):kind==='steam'?(ph<.5?'#f2f7f7':'#cfdede'):(ph<.4?'#e4e4e0':'#bdbdb8');R(g,x+dr-sz/2,y-rise-sz/2,sz,sz,col)}}
function glowAt(g,x,y,w,h,col,t,k=1){const cx=x+w/2,cy=y+h/2,r=Math.max(w,h)*(1.5+Math.sin(t*5+x)*.06)*k;[1,.72,.45].forEach((f,i)=>disc(g,cx,cy,r*f,`rgba(${col},${[.12,.16,.22][i]})`))}


// ================= logika wsi w grze =================
const NAMEPOS=null;
const BL=[],noT=Array.from({length:MH},()=>Array(MW).fill(false)),roofG=Array.from({length:MH},()=>Array(MW).fill(false));
const OBS=[],obsSeen=new Set();
const addObs=(x,y,type,extra)=>{const k=x+','+y+type;if(x<0||y<0||x>=MW||y>=MH)return;if(!extra){if(obsSeen.has(x+','+y))return;obsSeen.add(x+','+y)}OBS.push({x,y,type,...(extra||{})})};
B.forEach(([k,x,y])=>{const s=building(k),w=s.bays,h=s.rows,px=x*T,py=(y+h)*T-s.h,roofRows=Math.ceil((s.h-s.fh)/T);
 for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)obsSeen.add(i+','+j);
 OBS.push({x,y,w,h,type:'v41b',key:k});
 for(let j=Math.max(0,y-roofRows);j<y;j++){for(let i=x-1;i<=x+w;i++)if(i>=0&&i<MW)noT[j][i]=true;for(let i=x;i<x+w;i++)roofG[j][i]=true}
 BL.push({k,x,y,w,h,s,px,py,bottom:(y+h)*T,roofRows})});
const BX={};BL.forEach(b=>BX[b.k]=b);
const ents=[];const addEnt=(y,fn)=>ents.push({y,fn});
function fenceEnt(x1,y1,x2,y2,gaps){const isGap=(x,y)=>gaps.some(([a,b])=>a===x&&b===y);
 for(let x=x1;x<=x2;x++){for(const [y,top] of [[y1,true],[y2,false]]){if(isGap(x,y+(top?-1:1)))continue;addObs(x,y,'v41p');
  const yy=top?y*T+6:(y+1)*T-4;addEnt(top?y*T+8:(y+1)*T,g=>{R(g,x*T,yy-12,T,3,'#8a5f3a');R(g,x*T,yy-6,T,3,'#6b4a2e');for(const px of [x*T+2,x*T+T-5]){R(g,px,yy-16,3,18,'#4a3322')}})}}
 for(let y=y1;y<=y2;y++){for(const x of [x1,x2]){addObs(x,y,'v41p');const xx=x===x1?x*T+1:(x+1)*T-4;addEnt((y+1)*T,g=>{R(g,xx,y*T,3,T,'#6b4a2e');R(g,xx-1,y*T+2,5,3,'#4a3322');R(g,xx-1,y*T+T-5,5,3,'#4a3322')})}}}
FENCES.forEach(f=>fenceEnt(...f));
for(let y=0;y<MH;y++)for(let x=0;x<MW;x++)if(zone[y][x]==='water')addObs(x,y,'v41w');
function addTree(tx,ty,kind,k=1){occ[ty][tx]=true;addObs(tx,ty,'v41t');const x=tx*T+16+(hsh(tx,ty,21)%9-4),y=ty*T+T-3;addEnt(y,g=>kind==='birch'?birch(g,x,y,k):kind==='oak'?oak(g,x,y,k):kind==='apple'?appleTree(g,x,y):pine(g,x,y,k))}
function prop(tx,ty,fn,ox=0,oy=0,solid=true){const x=tx*T+16+ox,y=(ty+1)*T-2+oy;occ[ty][tx]=true;if(solid)addObs(tx,ty,'v41p');addEnt(y,g=>fn(g,x,y))}
const blk=(x,y)=>{occ[y][x]=true;addObs(x,y,'v41p')};
prop(24,25,well);prop(27,25,linden,16,0);blk(28,25);prop(21,22,board);
prop(27,22,(g,x,y)=>stall(g,x-16,y,['#d9534a','#efe7d2'],['#d9534a','#e8c87c','#8fc46a','#d9534a']));blk(28,22);
prop(23,20,barrel);prop(27,20,crate);prop(28,21,barrel);prop(33,21,woodpile);prop(14,22,cart);
prop(2,22,(g,x,y)=>signpost(g,x,y,'Młyn',-1));prop(46,22,(g,x,y)=>signpost(g,x,y,'Las',1));prop(21,46,(g,x,y)=>signpost(g,x,y,'Łąki',-1));prop(8,1,(g,x,y)=>signpost(g,x,y,'Stolica',-1));
[[2,14],[2,16],[1,15]].forEach(([x,y])=>prop(x,y,hive));
prop(2,29,doghouse);prop(37,41,scarecrow);prop(16,31,hay);prop(2,43,hay);
const LINES=[{x:33*T+10,y:29*T+24,w:96},{x:10*T,y:29*T+22,w:70}];
LINES.forEach(l=>addEnt(l.y+6,g=>laundry(g,l.x,l.y+6,l.w)));
for(let i=0;i<MH;i++){if(i%5===1&&i>2){const sx=stX(i);prop(sx-2,i,reedBank,0,0,false)}if(i%7===3)prop(stX(i)+2,i,(g,x,y)=>rock(g,x,y,1),0,0,false)}
for(let y=0;y<3;y++)for(let x=0;x<3;x++){const tx=29+x*2,ty=9+y*2;prop(tx,ty,(g,px,py)=>grave(g,px,py,x+y*3))}
for(let y=40;y<=45;y+=2)for(let x=27;x<=33;x+=2)addTree(x,y,'apple');
const nearExit=(x,y)=>[[0,23],[0,24],[47,23],[47,24],[23,47],[22,47],[9,0],[10,0]].some(([a,b])=>Math.abs(a-x)<=3&&Math.abs(b-y)<=3);
for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){
 const edge=Math.min(x,y,MW-1-x,MH-1-y);
 if(edge===0){if(!nearExit(x,y))addEnt(y*T+T-3,g=>oak(g,x*T+16,y*T+T-3,.95));continue}
 if(zone[y][x]||occ[y][x]||noT[y][x]||nearExit(x,y)||obsSeen.has(x+','+y))continue;
 const r=r01(x,y,22);let p=0;
 if(edge<=1)p=.8;else if(edge<=3)p=.45;else if(x<8&&y<10)p=.4;else if(x>=12&&x<=19&&y<=8)p=.3;else if(x>=36&&y<=10)p=.5;else if(x>=45)p=.45;else if(x<=1)p=.4;else p=.025;
 if(isRoad(x,y+1)&&edge>1)p=0;
 if(r<p){const k=r01(x,y,23);const kind=(x<26&&y<20)||(x<14)?(k<.7?'birch':'oak'):(k<.45?'pine':k<.7?'oak':'birch');addTree(x,y,kind,.9+k*.25)}}
let G=null;
function bake(){if(G)return G;G=mk(MW*T,MH*T);const sg=G[1];
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){grassTile(sg,x,y);const z=zone[y][x];
  if(z==='road')dirtTile(sg,x,y);else if(z==='cob')cobTile(sg,x,y);else if(z==='water')waterTile(sg,x,y);else if(z==='bridge')bridgeTile(sg,x,y);
  else if(z==='field')fieldTile(sg,x,y);else if(z==='garden')gardenTile(sg,x,y);else if(z==='herb')herbTile(sg,x,y);else if(z==='pen'||z==='pasture')penTile(sg,x,y,z);else if(z==='cem')cemTile(sg,x,y);else if(z==='orchard')orchTile(sg,x,y)}
 addEnt(23*T+4,g=>{R(g,41*T,23*T-6,5*T,4,'#6b4a2e');for(let x=41*T;x<=46*T;x+=24)R(g,x,23*T-12,4,14,'#4a3322')});
 addEnt(25*T,g=>{R(g,41*T,25*T-8,5*T,4,'#6b4a2e');for(let x=41*T;x<=46*T;x+=24)R(g,x,25*T-14,4,14,'#4a3322')});
 ents.sort((a,b)=>a.y-b.y).forEach(e=>e.fn(sg));return G}
// ---------- życie w tle ----------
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
 {path:[[2,23.7],[45,24.3]],col:'#5c7a45',i:0,ph:0,speed:22},
 {path:[[19.5,22.4],[26.5,22.4],[26.5,24.4],[19.5,24.4]],col:'#8a3b2e',i:0,ph:1,speed:18},
 {path:[[5,29.7],[21,29.7]],col:'#4f6f9a',i:0,ph:3,speed:16}];
walkers.forEach(w=>{w.x=w.path[0][0]*T;w.y=w.path[0][1]*T;w.d4='right'});
function stepLife(dt){
 for(const a of animals){if(a.static)continue;a.timer-=dt;
  if(a.state==='go'){const dx=a.tx-a.x,dy=a.ty-a.y,d=Math.hypot(dx,dy);if(d<2){a.state='idle';a.moving=false;a.timer=rnd(1.5,6)}else{a.x+=dx/d*a.speed*dt;a.y+=dy/d*a.speed*dt;a.dir=dx>=0?1:-1;a.moving=true}}
  else if(a.timer<=0){if(Math.random()<.35&&a.type==='chicken'){a.state='peck';a.timer=rnd(1,2.2);a.moving=false}else if(Math.random()<.6){a.state='go';a.tx=rnd(a.pen[0],a.pen[2]);a.ty=rnd(a.pen[1],a.pen[3]);if(Math.hypot(a.tx-a.x,a.ty-a.y)>80){a.tx=a.x+(a.tx-a.x)*.4;a.ty=a.y+(a.ty-a.y)*.4}}else{a.state='idle';a.timer=rnd(1.5,5);a.moving=false}}
  else if(a.state==='peck'&&a.timer<=0){a.state='idle'}}
 const night=typeof timePhase==='function'&&timePhase()==='Noc';
 walkers.forEach(w=>{w.hide=night;if(night)return;const p=w.path,tg=p[(w.i+1)%p.length],tx=tg[0]*T,ty=tg[1]*T,dx=tx-w.x,dy=ty-w.y,d=Math.hypot(dx,dy);if(d<3){w.i=(w.i+1)%p.length}else{w.x+=dx/d*w.speed*dt;w.y+=dy/d*w.speed*dt;w.d4=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up')}})}
function glowAt(g,x,y,w,h,col,t,k=1){const cx=x+w/2,cy=y+h/2,r=Math.max(w,h)*(1.5+Math.sin(t*5+x)*.06)*k;[1,.72,.45].forEach((f,i)=>disc(g,cx,cy,r*f,`rgba(${col},${[.12,.16,.22][i]})`))}
const WK=mk(96,96),SL=mk(96,96);
let lastT=0,bi=0,liveT=0;
const sorted=BL.slice().sort((a,b)=>a.bottom-b.bottom);
const V={
 MW,MH,
 ground(c,xmin,ymin,xmax,ymax){const g=bake()[0],x0=Math.max(0,xmin*T),y0=Math.max(0,ymin*T),x1=Math.min(MW*T,(xmax+1)*T),y1=Math.min(MH*T,(ymax+1)*T);if(x1>x0&&y1>y0)c.drawImage(g,x0,y0,x1-x0,y1-y0,x0,y0,x1-x0,y1-y0)},
 ambient(c){const now=performance.now()/1000,dt=Math.min(.1,now-lastT||.016);lastT=now;bi=0;V.hero=null;stepLife(dt);
  const all=[...animals.map(a=>({y:a.y,d:()=>drawAnimal(c,a,now)})),...walkers.filter(w=>!w.hide).map(w=>({y:w.y,d:()=>drawWalker(c,w,now)}))];
  all.sort((a,b)=>a.y-b.y).forEach(e=>e.d())},
 flush(c,row){while(bi<sorted.length&&sorted[bi].bottom/T<=row){const b=sorted[bi++];c.drawImage(b.s.c,b.px,b.py)}},
 over(c){const t=performance.now()/1000;
  LINES.forEach((l,li)=>{const n=Math.floor(l.w/16);for(let i=0;i<n;i++){const x=l.x+6+i*16,y=l.y-25,sw=Math.round(Math.sin(t*2+i+li)*1.4)*2;R(c,x,y,10,13+sw,['#f4efe3','#d9534a','#7a9ac0','#efe7d2','#e8d0c8'][(i+li)%5]);R(c,x,y,10,2,'rgba(0,0,0,.12)')}});
  BL.forEach(b=>{b.s.smoke.forEach(([sx,sy,kind],i)=>puffs(c,b.px+sx,b.py+sy,kind,t,(i*.37+b.px*.001)%1));if(b.s.tubs)b.s.tubs.forEach((tb,i)=>puffs(c,b.px+tb.x,b.py+tb.y,'steam',t,i*.5+.1))});
  const sm=BX.smithy;if(sm&&sm.s.forge){const f=Math.floor((.5+.5*Math.sin(t*9)*Math.sin(t*3.7))*3),F=sm.s.forge;R(c,sm.px+F.x,sm.py+F.y,F.w,F.h,['#c9501e','#e8651e','#f08a2a'][f]);R(c,sm.px+F.x+6,sm.py+F.y+4,F.w-12,6,['#f0b84a','#f8d070','#fff0a0'][f]);for(let i=0;i<3;i++){const ph=(t*1.6+i/3)%1;if(ph<.8)R(c,sm.px+F.x+8+i*10+Math.round(Math.sin(ph*9+i)*3),sm.py+F.y-4-ph*22,2,2,'#ffd878')}}
  const st=BX.stable;if(st&&st.s.stableHeads){st.s.stableHeads.forEach((h,i)=>{const bob=Math.round(Math.sin(t*1.4+i*2))*1,x=st.px+h.x,y=st.py+h.y+bob,bc=i?'#a18562':'#927654';R(c,x+1,y+8,10,26,bc);R(c,x+1,y+6,3,22,'#4e3c2c');R(c,x+8,y+3,13,9,'#a18562');R(c,x+8,y+2,3,2,'#4e3c2c');R(c,x+7,y-2,3,5,'#6b5136');R(c,x+19,y+5,1,1,'#2e2c22');if(i===0)R(c,x+12,y+3,2,6,'#efe9da')})}
  const inn=BX.inn;if(inn&&inn.s.sign){const {x,y}=inn.s.sign,sw=Math.round(Math.sin(t*1.8)*2.4);R(c,inn.px+x-1,inn.py+y,2,6,'#2a1f16');R(c,inn.px+x-12+sw,inn.py+y+6,24,16,'#a8734f');outline(c,inn.px+x-12+sw,inn.py+y+6,24,16);R(c,inn.px+x-1+sw,inn.py+y+9,2,10,'#ebe6d6');R(c,inn.px+x-5+sw,inn.py+y+10,2,4,'#78b85a');R(c,inn.px+x+3+sw,inn.py+y+9,4,5,'#78b85a')}
  const ph=typeof timePhase==='function'?timePhase():'';
  if(ph==='Noc'||ph==='Wieczór'){c.save();c.globalCompositeOperation='lighter';BL.forEach(b=>(b.s.glow||[]).forEach(q=>glowAt(c,b.px+q.x,b.py+q.y,q.w,q.h,q.col||'255,200,90',t,ph==='Noc'?1:.6)));c.restore()}
  // woda: błyski tylko na kaflach wody
  for(let y=0;y<MH;y++)for(let x=stX(y)-1;x<=stX(y)+1;x++){if(zone[y][x]!=='water')continue;for(let k=0;k<2;k++){const bx=x*T+((k*13+Math.floor(t*10+y*9))%(T-10));R(c,bx,y*T+(k*14+8),8,2,'#8fc0d6')}}},
 // gracz za dachem: zostaje jasny zarys
 silhouette(c){const h=V.hero;if(!h)return;const [hx,hy,type,mounted,dir,phase,tx,ty]=h,ix=Math.round(tx),iy=Math.round(ty);
  for(const b of BL){if(!(ix>=b.x-1&&ix<=b.x+b.w&&iy<b.y&&iy>=b.y-b.roofRows-1))continue;
   const ox=Math.round(hx)-48,oy=Math.round(hy)-70,wg=WK[1],sg2=SL[1];
   wg.setTransform(1,0,0,1,0,0);wg.clearRect(0,0,96,96);wg.setTransform(1,0,0,1,-ox,-oy);little(wg,hx,hy,type,mounted,dir,phase);wg.setTransform(1,0,0,1,0,0);
   sg2.setTransform(1,0,0,1,0,0);sg2.clearRect(0,0,96,96);sg2.globalCompositeOperation='source-over';
   for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])sg2.drawImage(WK[0],dx,dy);
   sg2.globalCompositeOperation='source-in';sg2.fillStyle='#f6edc8';sg2.fillRect(0,0,96,96);
   sg2.globalCompositeOperation='destination-out';sg2.drawImage(WK[0],0,0);
   sg2.globalCompositeOperation='destination-in';sg2.drawImage(b.s.c,b.px-ox,b.py-oy);
   sg2.globalCompositeOperation='source-over';
   c.drawImage(SL[0],ox,oy)}},
 live(){const n=performance.now();if(n-liveT>=66){liveT=n;return true}return false},
 roofZone(x,y){return !!(roofG[y]&&roofG[y][x])},
 block(m,x,y){let e=BG.get(m.obstacles);if(!e||e.n!==m.obstacles.length){const g=new Uint8Array(m.w*m.h);for(const o of m.obstacles)for(let j=0;j<(o.h||1);j++)for(let i=0;i<(o.w||1);i++){const X=o.x+i,Y=o.y+j;if(X>=0&&Y>=0&&X<m.w&&Y<m.h)g[Y*m.w+X]=1}e={n:m.obstacles.length,g};BG.set(m.obstacles,e)}return x>=0&&y>=0&&x<m.w&&y<m.h&&e.g[y*m.w+x]===1},
 hero:null,
 // dane NPC: [id, imię, x, y, typ, tekst]
 NPCS:[
  ['priest','Ksiądz Mateusz',21,12,8,null],
  ['merchant','Kupiec Wojciech',26,22,9,null],
  ['c0','Marta, zielarka',5,14,9,'Zioła zbieram w lesie, ule trzymam za chatą. Marysia mi pomaga.'],
  ['c1','Janek, wędrowiec',16,24,9,'Brunon Żelazny wrócił do obozu w lesie. Podobno okradł kościół. Kościół jest na północy, ścieżką od studni.'],
  ['c2','Wojtek, stajenny',31,29,9,'Chaber ma siłę na dwie szarże. Oszczędzaj go i broń się między atakami.'],
  ['c3','Anna, tkaczka',13,21,9,'Wioska jest bezpieczna na obóz.'],
  ['hanka','Hanka, córka karczmarza',19,21,4,'Ojciec nalewa, ja noszę. Jak wrócisz zmęczony, w karczmie czeka ciepły kąt.'],
  ['bogdan','Bogdan, karczmarz',18,22,9,'Karczma „Pod Brzozą” stoi od zawsze. Pokoje są z tyłu.'],
  ['zosia','Zosia, córka młynarza',23,26,4,'Przyszłam po wodę. Do młyna jest daleko, na zachód traktem.'],
  ['marysia','Marysia, uczennica zielarki',7,14,4,'Marta uczy mnie ziół. Szarotka na rany, rumianek na nerwy.'],
  ['gniewosz','Gniewosz, kowal',30,21,9,'Dobra stal kosztuje. Przynieś, co masz do naprawy.'],
  ['dorota','Dorota, łaziebna',34,29,4,'Woda gorąca, ręczniki czyste. Wchodź, jeśli masz monety.'],
  ['agata','Agata, łaziebna',36,29,4,'Pranie schnie przy łaźni. Uważaj, nie zrób plam.'],
  ['kasia','Kasia, łaziebna',38,29,4,'Mówią, że para leczy lepiej niż zioła.'],
  ['ewa','Ewa, łaziebna',35,30,4,'Nad rzeką zawsze chłodniej. Ale u nas ciepło.']
 ],
 apply(m,old){
  m.v41=true;m.w=MW;m.h=MH;m.obstacles=OBS.map(o=>({...o}));m.enemies=[];m.drops=[];
  const ex=Object.fromEntries((m.exits||[]).map(e=>[e.to,e]));
  m.exits=[{...ex.mill,x:1,y:23},{...ex.forest,x:46,y:23},{...ex.meadow,x:23,y:46},{...ex.capital,x:9,y:1}].filter(e=>e.to);
  const byId=Object.fromEntries((m.npcs||[]).map(n=>[n.id,n])),out=[];
  for(const [id,name,x,y,type,text] of V.NPCS){const n=byId[id]||{id,name,type,dir:'down',wander:id!=='priest'&&id!=='merchant'};n.x=x;n.y=y;n.home={x,y};n.name=name;n.type=n.type??type;if(text)n.text=text;if(id==='hanka'||id==='zosia'||id==='marysia'||/łaziebna/.test(name))n.type=4;out.push(n)}
  m.npcs=out}
};
const BG=new WeakMap();
window.V41=V;
// ---------- migracja stanu: przebuduj wieś w zapisach i nowych grach ----------
function upgradeState41(st){if(!st||!st.maps||!st.maps.village)return;const m=st.maps.village;if(m.v41)return;
 V.apply(m);
 if(st.world&&st.world.explored)st.world.explored.village=Array(MW*MH).fill(0);
 const relocate=(o)=>{if(o&&V.block(m,o.x,o.y)||o&&(o.x<1||o.y<1||o.x>MW-2||o.y>MH-2)){o.x=3;o.y=24}};
 if(st.map==='village')relocate(st.p);
 if(st.p&&st.p.horse&&st.p.horse.map==='village'&&V.block(m,st.p.horse.x,st.p.horse.y)){st.p.horse.x=4;st.p.horse.y=24}
 for(const [id,mm] of Object.entries(st.maps))for(const e of mm.exits||[])if(e.to==='village'){if(id==='mill'){e.tx=2;e.ty=23}else if(id==='forest'){e.tx=45;e.ty=23}else if(id==='meadow'){e.tx=23;e.ty=45}}}
const _up=typeof upgradeState33==='function'?upgradeState33:null;
window.upgradeState33=upgradeState33=function(st){if(_up)_up(st);upgradeState41(st)};
})();
