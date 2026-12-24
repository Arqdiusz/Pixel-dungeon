/* ── trzy rodzaje koni: kadłub, nogi i kolor czapraka ── */
const NOWA={
 kasztan:{a:'#a5643a',c:'#c98a57',b:'#7c4526',h:'#6a3a1e',t:'#6a3a1e',o:OL,n:'#5d3722',k:'#2f1d14'},
 bulany:{a:'#cda45f',c:'#e6c78a',b:'#9c7840',h:'#33241a',t:'#33241a',o:OL,n:'#6b4d33',k:'#241812'}};
Object.assign(COAT,NOWA);
const TYP={
 zwykly:{masc:'kasztan',gb:6,nogi:[2,4,11,13],L:5,cz:'#8a6a48',lam:'#6a4c30',
  m:["................h...","...............haa..","..............hhaoa.",".............hhaaaaa","............hhaaa.nn","...........hhaaa....",".taccccccccaaaa.....","ttaaaaaaaaaaaaa.....","t.aaaaaaaaaaaaa.....","t.aaaaaaaaaaaab.....","t..bbbbbbbbbaa......"],og:[17,2]},
 wytrwaly:{masc:'bulany',gb:7,nogi:[2,4,11,13],L:6,cz:'#4f7a3a',lam:'#dcd08a',czarneNogi:1,juki:1,
  m:["...............h....","..............haa...",".............hhaca..","............hhaaoaa.","...........hhaaaaaca","..........hhhaaa.nn.","..........hhaaa.....",".ttccccccccaaaa.....","tthaaaaaaaaaaaa.....","tt.aaaaaaaaaaaa.....","tt.aaabbbbbaaab.....","t..aa......baa......"],og:[16,3]},
 bojowy:{masc:'chaber',gb:7,nogi:[3,5,13,15],L:5,gruba:1,cz:'#2f4f8f',lam:'#d8a830',pas:1,
  m:["................h.h...","...............haaa...",".............hhhaaca..","............hhhaaaoaa.","...........hhhaaaaaaca","..........hhhhaaaa.ann","..........hhhaaaaa..n.","..tccccccchhaaaaa.....",".ttaaaaaaaaaaaaaac....","tthaaaaaaaaaaaaaac....","tt.aaaaaaaaaaaaaac....","tt.aaaaaaaaaaaaaa.....","t..aabbbbbbbaaab......"],og:[18,3]}};
function konTyp(typ,f,o={}){
 const T=TYP[typ],g=grid(),r=g.r,p=COAT[o.masc||T.masc],x0=CX-10,bob=f%2&&!o.stoi?-1:0,y0=BASE-T.L-T.m.length+bob,zero=[0,0,0,0,0];
 const leg=(ax,q,near)=>{const col=near?p.a:p.b;if(bob)r(x0+ax,BASE-T.L-1,2,1,col);
  const d=T.L>5?[0,...q]:q,n=d.length;
  d.forEach((v,i)=>{if(v===null)return;const e=n-1-i;r(x0+ax+v,BASE-n+i,i<n-3||(T.gruba&&e!==1)?2:1,1,e===0?p.k:T.czarneNogi&&e<3?p.h:e===1&&near?p.c:col)})};
 const pz=o.stoi?[zero,zero,zero,zero]:POZY[f],[tb,td,pd,pb]=T.nogi;
 leg(td,pz[1],0);leg(pd,pz[3],0);g.m(x0,y0,T.m,p);leg(tb,pz[0],1);leg(pb,pz[2],1);
 const y=y0+T.gb,[ox,oy]=T.og;
 r(x0+6,y,5,4,T.cz);r(x0+6,y+3,5,1,T.lam);r(x0+6,y-1,5,1,K('rzemien'));r(x0+6,y-2,1,1,K('siodlo'));r(x0+10,y-2,1,1,K('siodlo'));
 r(x0+ox,y0+oy,1,3,K('rzemien'));
 if(T.juki){r(x0+3,y,3,4,K('juki'));r(x0+3,y,3,1,K('juki-jasne'));r(x0+3,y-2,3,2,K('derka'));r(x0+4,y-2,1,2,K('derka-rzemien'))}
 if(T.pas){r(x0+11,y+2,6,1,K('rzemien'));r(x0+14,y+2,1,1,T.lam);r(x0+6,y-3,1,1,K('siodlo'))}
 if(!o.jezdziec)r(x0+8,y+4,1,2,ST);
 else{const c=o.jezdziec,q=y-7;person(c,'side',0,{g,cx:x0+9,base:q+6,rider:1,bezBroni:1});
  r(x0+8,q+6,2,1,c.legs);r(x0+9,q+7,2,3,c.legs);r(x0+9,q+10,1,2,c.legs);r(x0+9,q+12,2,1,OL);r(x0+11,q+4,3,1,K('siodlo'))}
 return g}
function konTypFB(typ,dir,f,o={}){
 const T=TYP[typ],g=horseFB(o.masc||T.masc,dir,f,o),r=g.r,p=COAT[o.masc||T.masc],x=CX-2,y=BASE-13+(f%2?-1:0);
 if(T.gruba){r(x-1,y+4,1,4,p.b);r(x+5,y+4,1,4,p.b)}
 r(x-1,y+4,1,3,T.cz);r(x+5,y+4,1,3,T.cz);r(x-1,y+6,1,1,T.lam);r(x+5,y+6,1,1,T.lam);
 return g}
