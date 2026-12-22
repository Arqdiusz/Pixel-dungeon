// ---------- STYL B (skopiowane z /mnt/project-files/swiat-wies/stylB.js, szkic wsi E0) ----------
const P4=4,N4=T/P4;
const B_r=(u,v,s)=>hsh(u,v,s)/4294967296;
function B_vn(u,v,sc,s){const fx=u/sc,fy=v/sc,x0=Math.floor(fx),y0=Math.floor(fy),tx=fx-x0,ty=fy-y0,sm=t=>t*t*(3-2*t),a=B_r(x0,y0,s),b=B_r(x0+1,y0,s),c=B_r(x0,y0+1,s),d=B_r(x0+1,y0+1,s),X=sm(tx),Y=sm(ty);return a+(b-a)*X+(c-a)*Y+(a-b-c+d)*X*Y}
const B_pick=(arr,n)=>arr[Math.max(0,Math.min(arr.length-1,Math.floor(n*arr.length)))];
const B_GR=['#5b962c','#679f31','#73ad38','#80b93f','#8dc447','#9bce52'];
const B_PAS=['#4f8a2a','#5a962f','#66a236','#73ae3d'];
const B_CEM=['#3d6a2a','#467530','#508036','#5a8b3d'];
const B_PEN=['#8a7448','#957e50','#a08958','#7e6a40'];
const B_DIRT=['#b3955c','#bea064','#c9ab6f','#d3b77c','#dcc188'];
const B_WAT=['#33719a','#3a7ca6','#4387b0','#4f93bb'];
function B_noise(u,v,s){return B_vn(u,v,9,s)*.7+B_vn(u,v,2.5,s+1)*.2+B_r(u,v,s+2)*.16-.04}
function B_cells(g,x,y,fn){for(let j=0;j<N4;j++)for(let i=0;i<N4;i++){const c=fn(x*N4+i,y*N4+j,i,j);if(c)R(g,x*T+i*P4,y*T+j*P4,P4,P4,c)}}
const B_land=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH&&zone[y][x]!=='void';
function grassTile(g,x,y){B_cells(g,x,y,(u,v)=>B_pick(B_GR,B_noise(u,v,1)));
 for(let k=0;k<3;k++){const a=hsh(x,y,70+k);if(a%3)continue;const X=x*T+(a%7)*4,Y=y*T+((a>>>5)%7)*4;R(g,X+1,Y,1,3,'#a9d860');R(g,X+2,Y+1,1,2,'#4d8526')}}
function B_road(g,x,y,inner){const rd=(a,b)=>isRoad(x+a,y+b)||zone[y+b]&&['road','path','cob','bridge'].includes(zone[y+b][x+a]);
 B_cells(g,x,y,(u,v,i,j)=>{let edge=0;const lo=inner?2:0,hi=inner?5:7;
  if(inner){const inX=i>=lo&&i<=hi,inY=j>=lo&&j<=hi;const on=(inX&&inY)||(inY&&i<lo&&rd(-1,0))||(inY&&i>hi&&rd(1,0))||(inX&&j<lo&&rd(0,-1))||(inX&&j>hi&&rd(0,1));if(!on)return null;
   if((i===lo&&!rd(-1,0))||(i===hi&&!rd(1,0))||(j===lo&&!rd(0,-1))||(j===hi&&!rd(0,1)))edge=1}
  else{if((i===0&&!rd(-1,0))||(i===7&&!rd(1,0))||(j===0&&!rd(0,-1))||(j===7&&!rd(0,1)))edge=1}
  if(edge&&B_r(u,v,80)<.5)return null;
  return B_pick(B_DIRT,B_noise(u,v,9)*.9+.08)})}
function dirtTile(g,x,y){B_road(g,x,y,false)}
function pathTile(g,x,y){B_road(g,x,y,true)}
function waterTile(g,x,y){const w=(a)=>zone[y]&&(zone[y][x+a]==='water'||zone[y][x+a]==='bridge');
 B_cells(g,x,y,(u,v,i)=>{if((i===0&&!w(-1))||(i===7&&!w(1)))return B_r(u,v,81)<.55?'#d9c48a':'#5f9a8a';const t=B_vn(u,v*.35,3,12);if(t>.78&&B_r(u,v,83)<.6)return '#8cc3dd';return B_pick(B_WAT,B_vn(u,v,4,11)*.8+B_r(u,v,82)*.25)})}
function fieldTile(g,x,y){B_cells(g,x,y,(u,v,i,j)=>{const row=j%2===0;const n=B_r(u,v,90);return row?(n<.5?'#e6bf3e':'#efcc52'):(n<.3?'#c99a2c':n<.8?'#d8ab34':'#f4d868')})}
function penTile(g,x,y,z){const pal=z==='pasture'?B_PAS:B_PEN;B_cells(g,x,y,(u,v)=>B_pick(pal,B_noise(u,v,z==='pasture'?14:15)))}
function cemTile(g,x,y){B_cells(g,x,y,(u,v)=>B_pick(B_CEM,B_noise(u,v,16)))}
function orchTile(g,x,y){B_cells(g,x,y,(u,v)=>B_pick(B_PAS,B_noise(u,v,17)*.9+.1))}
const B_VOID='#343849';
function voidTile(g,x,y){const X=x*T,Y=y*T;R(g,X,Y,T,T,B_VOID);
 const up=y>0?zone[y-1][x]:'void',up2=y>1?zone[y-2][x]:'void';
 if(up==='water'||up==='bridge'){B_cells(g,x,y,(u,v,i,j)=>j<6?(B_r(u,v,91)<.3?'#cfe6ef':j<3?'#6fb0d2':'#4f93bb'):j<7?'rgba(20,24,36,.5)':null);return}
 if(up!=='void'){B_cells(g,x,y,(u,v,i,j)=>{if(j===7)return 'rgba(15,18,28,.45)';const c=['#8a7048','#7b6240','#6c5538','#5d4830','#4f3d29','#42331f','#3a2d1c'][j];return B_r(u,v,92)<.2?shade(c,1.12):c})}
 else if(up2!=='void'&&y>1)R(g,X,Y,T,8,'rgba(15,18,28,.35)')}
function rimTile(g,x,y){if(zone[y][x]==='void')return;
 B_cells(g,x,y,(u,v,i,j)=>{const lv=!B_land(x-1,y),rv=!B_land(x+1,y),tv=!B_land(x,y-1);
  if((i===0&&lv)||(i===7&&rv)||(j===0&&tv))return B_r(u,v,93)<.35?B_VOID:null;
  if((i===1&&lv)||(i===6&&rv)||(j===1&&tv))return B_r(u,v,94)<.25?'rgba(20,30,20,.25)':null;return null})}
// ---------- drzewa: kępy z pikseli 4 px, światło z lewej góry, cień rzucony w prawo ----------
const B_TP={oak:['#123d2b','#184c35','#205d40','#2a704b','#3b8756','#55a362'],birch:['#2f6a2a','#3c7d31','#4c913a','#61a646','#7bbb52','#9dd066'],lime:['#1b4a2a','#245c33','#2e6f3c','#3c8546','#519c52','#6ab45e'],pine:['#0f3a2e','#144636','#1b5540','#22654a','#2d7755']};
function B_blob(g,cx,cy,rx,ry,pal,seed){
 const x0=Math.floor((cx-rx)/P4)*P4,x1=Math.ceil((cx+rx)/P4)*P4,y0=Math.floor((cy-ry)/P4)*P4,y1=Math.ceil((cy+ry)/P4)*P4;
 for(let py=y0;py<y1;py+=P4)for(let px=x0;px<x1;px+=P4){const dx=(px+2-cx)/rx,dy=(py+2-cy)/ry,d=dx*dx+dy*dy,n=B_r(px,py,seed);
  if(d>1+(n-.5)*.35)continue;let l=.62-dx*.28-dy*.42+(n-.5)*.35;if(d>.72&&dy>0)l-=.25;R(g,px,py,P4,P4,B_pick(pal,l))}}
function treeK(g,x,y,k,pal){const P=pal===PAL.birch?B_TP.birch:pal===PAL.lime?B_TP.lime:B_TP.oak,r=Math.round(15*k),cy=y-Math.round(22*k);
 R(g,x-r+6,y-6,r*2+4,8,'rgba(16,40,20,.28)');R(g,x-r+10,y-2,r*2-4,4,'rgba(16,40,20,.2)');
 R(g,x-2,y-Math.round(10*k),5,Math.round(10*k),pal===PAL.birch?'#e9e3d0':'#5b3f27');if(pal===PAL.birch)R(g,x-2,y-6,5,2,'#3a3028');
 B_blob(g,x,cy,r,Math.round(r*.92),P,(x*7+y)|0)}
function pine(g,x,y,k=1){const P=B_TP.pine;R(g,x-8,y-6,24,7,'rgba(16,40,20,.28)');R(g,x-2,y-8,4,8,'#4a3322');
 for(let t=0;t<4;t++){const w=Math.round((24-t*5)*k),top=y-Math.round((14+t*9)*k);for(let py=top;py<top+Math.round(12*k);py+=P4){const f=(py-top)/(12*k),ww=Math.round(w*(.45+.55*f)/P4)*P4;for(let px=x-ww/2;px<x+ww/2;px+=P4){const l=.55-(px-x)/w*.6+(f>.7?-.25:0)+(B_r(px|0,py,t)-.5)*.3;R(g,Math.round(px),py,P4,P4,B_pick(P,l))}}}}
