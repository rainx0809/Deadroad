/* The seven battlefields: terrain height, hand-planned structures, their looks, and path finding for the bots.
   Every map is point-symmetric around the centre, so both team bases are equal. A wall is a box; "lo" is its underside, which
   makes bridges, roofs, doorways and tunnels possible. Only R() may decide anything that collides: players of one match share its seed. */
WORLD=(()=>{
 const C=M/2,N=120,ss=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)},bump=(u,v,r)=>1-ss(0,r,D(u,v));
 const BASES=[[520,1200],[1880,1200]];
 let mir=false,pads=[],keep=[],waters=[],loot=[],id=0;
 /* placing. Everything inside twice() also appears rotated by half a turn */
 const twice=f=>{mir=false;f();mir=true;f();mir=false};
 const fx=(x,w=0)=>mir?M-x-w:x;
 function B(x,y,w,h,top,m,o={}){const q={x:fx(x,w),y:fx(y,h),w,h,top,m,k:id++,...o};if(q.lo===undefined)delete q.lo;walls.push(q);return q}
 const prize=(...l)=>{for(const[x,y,z]of l)loot.push([fx(x),fx(y),z])};
 const G=(x,y)=>ground(fx(x),fx(y));
 // steps up from z0 to z1. dir: side of the high end
 function stairs(x,y,w,h,dir,z0,z1,m='step',o={}){const n=Math.ceil((z1-z0)/14),ew=dir=='e'||dir=='w',l=(ew?w:h)/n;for(let i=0;i<n;i++){const t=z0+(z1-z0)*(i+1)/n,j=dir=='e'||dir=='s'?i:n-1-i;ew?B(x+j*l,y,l,h,t,m,o):B(x,y+j*l,w,l,t,m,o)}}
 // wall line with openings [from,to,'door'|'win'|'gap']; ax 'x' or 'y', t thickness
 function run(ax,a,b,c,t,z,top,m,holes=[],o={}){const P=(p,q,tp,lo)=>q-p>1&&(ax=='x'?B(p,c,q-p,t,tp,m,{...o,lo}):B(c,p,t,q-p,tp,m,{...o,lo}));let p=a;for(const[f,g,k]of holes.sort((i,j)=>i[0]-j[0])){P(p,f,top);if(k=='door'&&top-z>66)P(f,g,top,z+60);if(k=='win'){P(f,g,z+27);if(top-z>68)P(f,g,top,z+62)}p=g}P(p,b,top)}
 /* a house you can walk into. doors: letters of the sides */
 function house(x,y,w,h,{z=0,H=70,m='sand',doors='ns',roof='roof',t=14,o={}}={}){const top=z+H,s=(a,l,c)=>{const q=[],mid=a+l/2;if(doors.includes(c)){q.push([mid-42,mid+42,'door']);if(l>230){q.push([a+34,a+74,'win'],[a+l-74,a+l-34,'win'])}}else if(l>150)q.push([mid-60,mid-18,'win'],[mid+18,mid+60,'win']);else q.push([mid-22,mid+22,'win']);return q};
  run('x',x,x+w,y,t,z,top,m,s(x,w,'n'),o);run('x',x,x+w,y+h-t,t,z,top,m,s(x,w,'s'),o);run('y',y+t,y+h-t,x,t,z,top,m,s(y,h,'w'),o);run('y',y+t,y+h-t,x+w-t,t,z,top,m,s(y,h,'e'),o);
  if(roof)B(x-6,y-6,w+12,h+12,top+14,roof,{lo:top,...o})}
 const hit=(x,y,w,h,g)=>x<50||y<50||x+w>M-50||y+h>M-50||walls.some(o=>x<o.x+o.w+g&&x+w+g>o.x&&y<o.y+o.h+g&&y+h+g>o.y)||BASES.some(b=>D(x+w/2-b[0],y+h/2-b[1])<200)||keep.some(k=>D(x+w/2-k[0],y+h/2-k[1])<k[2]);
 // scattered cover, always in mirrored pairs and never closer than 46 to anything, so no passage gets plugged
 function strew(n,f,ok=()=>true){for(let i=0,t=0;i<n&&t<n*30;t++){const x=80+R()*(M-160),y=80+R()*(M-160),q=f(i);if(hit(x,y,q.w,q.h,46)||hit(M-x-q.w,M-y-q.h,q.w,q.h,46)||D(x+q.w/2-C,y+q.h/2-C)<110||!ok(x,y))continue;const g=ground(x+q.w/2,y+q.h/2);twice(()=>B(x,y,q.w,q.h,g+q.t,q.m,{b:g,...q.o}));i++}}
 const crate=()=>{const t=R()<.3?48:32;return{w:40,h:40,t,m:'crate'}};
 /* ---------- the maps ---------- */
 // the coaster track all around the fairground, t 0..1; the same height on opposite sides
 const coast=t=>{t=(t%1+1)%1;const H=1085,q=330,L=(H-q)*2,A=Math.PI/2*q,S=L+A,k=Math.floor(t*4),d=(t*4-k)*S;let x,y;if(d<L){x=-H+q+d;y=-H}else{const a=(d-L)/q;x=H-q+Math.sin(a)*q;y=-H+q-Math.cos(a)*q}for(let i=0;i<k;i++)[x,y]=[-y,x];return[C+x,C+y,212+52*Math.sin(12.566*t+1)+34*Math.sin(37.7*t)]};
 // a light wall that shots break
 const brk=(x,y,w,h,t,s)=>B(x,y,w,h,t,'panel',{hp:s?40:75,s});
 const river=y=>C+120*Math.sin((y-C)/420);
 const DEF=[
 {// construction site: a deep pit with a bridge, two concrete skeletons, container yards, spoil heaps
  start:[1150,1590],pads:[[180,230,330,240,0]],
  h(u,v){const d=D(Math.max(Math.abs(u)-250,0),Math.max(Math.abs(v)-140,0));return-80*(1-ss(0,165,d))+72*(bump(u+600,v+540,230)+bump(u-600,v-540,230))+46*(bump(u-620,v+420,170)+bump(u+620,v-420,170))},
  make(){
   B(780,1160,840,80,8,'deck',{lo:-6});for(const x of[985,1395])B(x,1188,20,24,-6,'steel',{});
   twice(()=>{for(const[a,b]of[[860,1040],[1110,1290],[1360,1540]])B(a,1160,b-a,6,34,'rail',{lo:8});
    // foundations and pipes on the pit floor
    B(985,1070,120,56,-44,'conc');B(1105,1070,56,56,-26,'conc',{s:1});B(1290,1080,34,34,30,'col');B(1395,1085,110,40,-50,'pipe');
    // skeleton building: two storeys and a roof deck
    const X=1000,Y=330,Wd=400,Hd=300;B(X,Y,Wd,Hd,84,'floor',{lo:72});B(X,Y,Wd,Hd,168,'floor',{lo:156});
    for(const cx of[X,X+127,X+254,X+382])for(const cy of[Y,Y+141,Y+282]){B(cx,cy,18,18,72,'col');B(cx,cy,18,18,156,'col',{lo:84})}
    run('x',X+18,X+127,Y+2,14,0,72,'brick');run('x',X+272,X+382,Y+2,14,0,72,'brick',[[X+300,X+345,'win']]);run('y',Y+159,Y+282,X+129,14,0,72,'brick',[[Y+180,Y+262,'door']]);run('x',X+145,X+254,Y+143,14,0,72,'brick');
    run('x',X+18,X+382,Y+2,12,84,112,'brick',[[X+160,X+250,'gap']],{lo:84});run('x',X+18,X+382,Y+286,12,84,112,'brick',[[X+130,X+250,'gap']],{lo:84});B(X+145,Y+143,109,14,156,'brick',{lo:84});B(X+60,Y+60,40,40,200,'crate',{lo:168,b:168});B(X+290,Y+180,40,40,200,'crate',{lo:168,b:168});B(X+300,Y+70,40,40,116,'crate',{lo:84,b:84});
    stairs(X-76,Y+140,76,140,'n',0,84);B(X-76,Y+60,76,80,84,'conc');B(X+Wd,Y+6,72,58,84,'conc');stairs(X+Wd,Y+64,72,150,'s',84,168);B(X+Wd,Y+214,72,70,168,'conc');prize([X+200,Y+90,168],[X+70,Y+220,84]);
    // container yard: staggered lanes, some stacked, some open tunnels
    for(let r=0;r<4;r++)for(let c=0;c<3;c++){const x=170+c*215+r%2*70,y=1690+r*140,k=(r*3+c)%5;if(k==2){B(x,y,160,7,64,'con',{c:r});B(x,y+77,160,7,64,'con',{c:r});B(x,y,160,84,71,'con',{lo:64,c:r})}else B(x,y,160,64,k==4?124:62,'con',{c:r+c,st:k==4})}
    // batching plant
    house(200,250,300,200,{m:'tin',doors:'se',roof:'tinroof'});B(560,230,90,90,230,'silo');B(690,250,70,70,170,'silo');B(505,262,190,34,150,'steel',{lo:128});
    // cover between a base and the pit
    B(730,1000,24,130,40,'barrier');B(690,1290,130,24,40,'barrier');B(740,1090,24,60,72,'conc',{s:1});B(330,1010,150,30,46,'pipe');B(330,1390,150,30,46,'pipe');B(1560,980,120,50,52,'pipe')});
   strew(22,()=>R()<.35?{w:90,h:22,t:30,m:'barrier'}:R()<.2?{w:55,h:55,t:70,m:'crate'}:crate())}},
 {// frozen harbour: icy river with a stranded ship, log cabins, snowy hills with watchtowers, pine woods
  start:[1290,1640],
  h(u,v){const d=Math.abs(u+C-river(v+C));return Math.max(-48,-48*(1-ss(100,225,d))+(118*(bump(u+560,v+720,360)+bump(u-560,v-720,360))+84*(bump(u-540,v+640,300)+bump(u+540,v-640,300)))*ss(120,300,d))},
  pads:[[330,760,210,160,0],[700,830,190,170,0],[720,1440,210,170,0],[330,1540,190,190,14]],
  make(){const z=-48;
   B(1135,970,130,460,28,'hull');twice(()=>{run('y',970,1430,1135,8,28,54,'hullrail',[[1160,1240,'gap']],{lo:28});B(1143,970,114,8,54,'hullrail',{lo:28});B(970,1165,165,70,14,'deck',{lo:3})});
   run('x',1147,1253,1000,10,28,94,'cabin',[[1175,1225,'win']],{lo:28});run('y',1010,1100,1147,10,28,94,'cabin',[],{lo:28});run('y',1010,1100,1243,10,28,94,'cabin',[],{lo:28});B(1141,994,118,112,106,'snowroof',{lo:94});B(1175,1020,50,50,160,'cabin',{lo:106});
   B(1160,1325,16,16,250,'mast',{lo:28});B(1150,1375,40,34,60,'crate',{lo:28,b:28});B(1212,1242,40,40,60,'crate',{lo:28,b:28});prize([1200,1060,28],[1226,1400,28]);
   twice(()=>{// timber bridges
    const r=Math.round(river(500));B(r-270,455,140,90,-1+13,'deck',{lo:0});B(r-130,455,260,90,24,'deck',{lo:12});B(r+130,455,140,90,12,'deck',{lo:0});for(const y of[455,539])B(r-130,y,260,6,50,'rail',{lo:24});for(const x of[r-130,r+116])for(const y of[457,529])B(x,y,14,14,12,'post');
    house(330,760,210,160,{m:'log',doors:'se',roof:'snowroof'});house(700,830,190,170,{m:'log',doors:'we',roof:'snowroof'});house(720,1440,210,170,{m:'log',doors:'nw',roof:'snowroof'});house(330,1540,190,190,{z:14,m:'log',doors:'ne',roof:'snowroof'});
    // watchtower on the big hill
    const g=G(640,480);for(const[a,b]of[[590,430],[676,430],[590,516],[676,516]])B(a,b,14,14,g+28,'post');B(584,424,112,112,g+40,'deck',{lo:g+28});run('x',584,696,424,8,g+40,g+68,'log',[],{lo:g+40});run('y',432,536,584,8,g+40,g+68,'log',[],{lo:g+40});run('y',432,470,688,8,g+40,g+68,'log',[],{lo:g+40});for(const[a,b]of[[590,430],[676,516]])B(a,b,10,10,g+108,'post',{lo:g+40});B(576,416,128,128,g+118,'snowroof',{lo:g+108});for(let n=1,x=696;n<16;n++,x+=17){const z=g+40-14*n;B(x,470,17,66,z,'wstep');if(z-G(x+26,503)<14)break}prize([640,480,g+40]);
    // quay with containers
    for(const[a,b,c,t]of[[1420,170,0,62],[1420,290,1,124],[1620,170,2,62],[790,120,3,62]])B(a,b,160,64,t,'con',{c,st:t>99,snow:1});
    B(960,900,70,54,34,'rock',{b:-20});B(1420,930,60,80,46,'rock',{b:-10});B(690,1070,30,90,44,'logs');B(690,1290,30,90,44,'logs')});
   const dry=(x,y)=>Math.abs(x-river(y))>190;strew(34,()=>({w:14,h:14,t:110,m:'pine',o:{s:.8+R()*.5}}),dry);strew(9,()=>({w:60+R()*50,h:50+R()*50,t:46+R()*34,m:'rock'}),dry);strew(9,crate,dry)}},
 {// desert ruins: a pyramid with a tunnel through it, colonnades, sphinxes, dunes and two oases
  start:[1110,1620],pads:[[250,760,240,180,0],[700,460,240,170,0],[230,1480,230,180,0],[1000,130,420,240,0]],
  h(u,v){const e=ss(330,560,D(u,v)),a=ss(60,210,Math.abs(u))*ss(60,210,Math.abs(v));return(30*Math.cos(u/165)*Math.cos(v/140)+16*Math.cos((u+v)/105))*e*a+88*(bump(u+700,v+720,300)+bump(u-700,v-720,300))-62*(bump(u+560,v-640,240)+bump(u-560,v+640,240))},
  make(){twice(()=>{// each half of the pyramid leaves a trench along x, roofed from the third tier on, with a chamber in the middle
     for(const[r,t]of[[270,28],[225,56],[180,84]]){B(C-r,C-r,r-80,r-45,t,'sand',{t:1});B(C+80,C-r,r-80,r-45,t,'sand',{t:1});B(C-80,C-r,160,r-110,t,'sand',{t:1})}
     for(let i=0;i<10;i++){const a=C-360+i*27,b=C-(i<8?112:90);B(C-45,a,90,b-a,14*(i+1),'step',i<8?{}:{lo:80})}
     B(C-180,C-45,360,45,84,'sand',{lo:66});B(C-80,C-110,160,65,84,'sand',{lo:66})});
    B(C-135,C-135,270,270,112,'sand',{lo:84,t:1});B(C-90,C-90,180,180,140,'sand',{lo:112,t:1});
    for(const a of[-68,52])for(const b of[-68,52])B(C+a,C+b,16,16,206,'colu',{lo:140});B(C-84,C-84,168,168,222,'sand',{lo:206,t:1});B(C-13,C-13,26,26,162,'fire',{lo:140,b:140});prize([C-40,C,140],[C+40,C,140],[C,C-75,0],[C,C+75,0]);
    twice(()=>{// processional colonnade
     for(let i=0;i<9;i++){const x=690+i*125;if(i==4)continue;const t=[128,128,46,128,0,128,128,70,128][i];B(x,690,28,28,t,'colu',{br:t<100});const s=[128,30,128,128,0,128,58,128,128][i];B(x,590,28,28,s,'colu',{br:s<100})}
     for(const x of[690,1315])B(x,684,153,40,146,'sand',{lo:128,t:1});B(940,584,153,40,146,'sand',{lo:128,t:1});
     // sphinx guarding the trench
     B(800,1040,140,56,34,'sand',{t:1});B(815,1048,95,40,66,'sphinx');B(905,1046,36,44,96,'sphead',{});
     // ruined houses, a roofed shrine with stairs, obelisks
     const broken=(x,y,w,h,t)=>{run('x',x,x+w*.36,y,16,0,t,'sand');run('x',x+w*.36+84,x+w,y,16,0,t*.55,'sand');run('y',y+16,y+h,x,16,0,t*.8,'sand',[[y+50,y+92,'win']]);run('y',y+16,y+h*.45,x+w-16,16,0,t,'sand');run('x',x+16,x+w*.5,y+h-16,16,0,t*.6,'sand')};
     broken(250,760,240,180,84);broken(700,460,240,130,76);house(230,1480,230,180,{m:'sand',doors:'ne',roof:'sandroof'});stairs(460,1520,140,70,'w',0,84);prize([330,1570,84]);
     B(700,900,30,30,210,'obel');B(1660,900,30,30,210,'obel');B(700,1060,26,100,54,'sand',{t:1});B(700,1270,120,26,40,'sand',{t:1});
     // rock mesas
     B(1000,140,150,110,150,'mesa');B(1230,130,190,90,120,'mesa');B(1180,290,110,70,64,'mesa');B(1050,320,70,54,44,'mesa');B(1500,150,120,130,170,'mesa');B(120,500,90,150,140,'mesa');B(130,1130,60,140,76,'mesa');
     waters.push([fx(640),fx(1840),150,-44])});
    strew(14,()=>({w:12,h:12,t:104,m:R()<.6?'palm':'cact'}),(x,y)=>D(x-640,y-1840)>105&&D(x-1760,y-560)>105);strew(10,()=>({w:50+R()*50,h:40+R()*40,t:34+R()*36,m:'mesa'}));strew(16,()=>R()<.5?crate():{w:34,h:34,t:40,m:'jar'})}},
 {// night market: tall blocks and alleys, shop roofs linked by sky bridges, an elevated walkway, a sunken plaza
  start:[1010,1455],
  h(u,v){return-42*(1-ss(0,120,D(Math.max(Math.abs(u)-150,0),Math.max(Math.abs(v)-140,0))))},
  make(){const T_=(x,y,w,h,t,c)=>B(x,y,w,h,t,'tower',{c}),L=(x,y,w,h,c)=>{B(x,y,w,h,84,'shop',{c})},ac=(x,y)=>B(x,y,44,36,114,'ac',{lo:84,b:84});
   B(C-84,C-84,168,168,-28,'step');B(C-60,C-60,120,120,-14,'stage');for(const[a,b]of[[-60,-60],[46,-60],[-60,46],[46,46]])B(C+a,C+b,14,14,70,'truss',{lo:-14});B(C-66,C-66,132,132,80,'trusstop',{lo:70});
   twice(()=>{T_(170,170,200,210,300,0);L(540,170,260,200,1);T_(920,170,170,230,340,2);L(1200,170,250,200,3);T_(1570,170,210,220,260,1);L(1910,170,280,200,0);
    L(190,560,230,180,2);house(560,560,260,190,{m:'shopw',doors:'nsew',roof:'shoproof',o:{c:3}});T_(945,560,180,180,280,0);L(1230,550,260,190,1);T_(1620,560,190,190,320,3);house(1940,560,240,190,{m:'shopw',doors:'nsw',roof:'shoproof',o:{c:0}});
    T_(170,870,180,170,240,1);L(740,890,170,150,2);T_(1530,890,160,150,220,0);T_(2060,870,170,170,280,2);
    // elevated walkway along the market street with stairs at both ends
    B(620,780,1160,70,98,'walk',{lo:86});for(const x of[700,900,1100,1300,1500,1690])B(x,806,18,18,86,'truss');for(const[a,b]of[[640,790],[860,1100],[1160,1300],[1420,1600]])B(a,844,b-a,6,122,'nrail',{lo:98});stairs(466,780,154,70,'e',0,98);stairs(1780,780,154,70,'w',0,98);
    B(1320,740,74,40,84,'walk',{lo:74});B(790,850,74,40,84,'walk',{lo:74});B(650,756,74,24,84,'walk',{lo:74});
    // bridges between roofs
    B(1290,370,74,180,84,'walk',{lo:74});B(640,370,74,184,84,'walk',{lo:74});B(2030,370,74,184,84,'walk',{lo:74});stairs(466,240,74,130,'n',0,84);B(466,170,74,70,84,'conc');stairs(1870,620,64,130,'n',0,84);B(1870,560,64,60,84,'conc');
    ac(570,200);ac(730,300);ac(1230,200);ac(1390,310);ac(1250,580);ac(1420,680);ac(760,980);ac(1950,210);ac(2120,310);ac(580,590);prize([680,240,84],[1360,640,84],[2060,280,84]);
    // market stalls, vans
    for(const[x,y,c]of[[960,1085,0],[960,1290,1],[1095,960,2],[1240,960,3],[720,1100,1],[830,1100,2],[470,960,3],[600,960,0],[1130,430,1],[840,460,2],[1480,470,3],[440,470,0]]){const g=G(x+45,y+20);B(x,y+14,90,20,g+31,'stall',{c,b:g});B(x-4,y-8,98,58,g+76,'awn',{lo:g+68,c,b:g})}
    B(430,620,54,120,58,'van',{c:0});B(1500,760,20,20,84,'truss');B(1130,880,120,52,58,'van',{c:1});B(1820,420,120,52,58,'van',{c:2});B(840,190,50,110,58,'van',{c:3});B(700,1270,24,110,38,'barrier');B(730,1030,24,24,60,'vend');B(380,480,24,24,60,'vend')});
   strew(16,()=>R()<.4?{w:26,h:26,t:58,m:'vend'}:R()<.4?{w:90,h:22,t:30,m:'barrier'}:crate())}},
 {// train station: tracks north to south, platforms with parked trains, a hall whose upper floor leads onto a footbridge, an underpass
  start:[800,1450],points:[[C,C-600,0],[C,C,0]],
  h(u,v){return-80*(1-ss(0,44,Math.max(Math.abs(v)-58,0)))*(1-ss(376,500,Math.abs(u)))+46*(bump(u+400,v-900,150)+bump(u-400,v+900,150))},
  make(){const b=(u,v,w,h,t,m,o)=>B(C+u,C+v,w,h,t,m,o),st=(u,v,w,h,d,a,z,m='step',o)=>stairs(C+u,C+v,w,h,d,a,z,m,o);
   // a wall standing on z with doors and windows [from,to,'d'|'w'|'g']; ax 'u' or 'v'
   const wl=(ax,p,q,c,t,z,top,m,H=[],o={})=>{const P=(f,g,lo,Z)=>{if(g-f>1&&Z-lo>1)ax=='u'?b(f,c,g-f,t,Z,m,{...o,lo}):b(c,f,t,g-f,Z,m,{...o,lo})};for(const[f,g,k]of H){P(p,f,z,top);if(k=='d')P(f,g,z+62,top);if(k=='w'){P(f,g,z,z+25);P(f,g,z+58,top)}p=g}P(p,q,z,top)};
   b(-372,-104,744,208,0,'slab',{lo:-10});
   twice(()=>{
    // underpass: walls, ramp rails, cover inside
    for(const v of[-104,56]){b(-500,v,500,48,0,'tile');b(-496,v<0?-104:98,120,6,34,'prail',{lo:0})}
    b(-300,-52,34,34,-34,'crate',{lo:-80,b:-80});b(-150,14,26,40,-22,'vend',{lo:-80});
    // platforms with steps at every end; the gaps between them cross all tracks on the level
    for(const[a,e]of[[-640,-330],[-200,200],[330,640]])for(const[u,w]of[[-186,114],[-364,92]]){b(u,a,w,e-a,36,'plat',{lo:a==-200?-10:0});st(u,a-36,w,36,'s',0,36,'pstep');st(u,e,w,36,'n',0,36,'pstep')}
    for(const v of[-440,-196,120,540])st(-406,v,42,76,'e',0,36,'pstep');
    // canopies
    for(const v of[-160,-56,48,148])b(-135,v,12,12,126,'ppost',{lo:36});b(-190,-196,122,392,134,'canopy',{lo:126});
    for(const v of[-160,148])b(-352,v,12,12,126,'ppost',{lo:36});b(-376,-196,104,392,134,'canopy',{lo:126});
    b(-149,-112,40,48,100,'kiosk',{lo:36});b(-139,64,20,70,53,'bench',{lo:36});b(-139,-36,20,60,53,'bench',{lo:36});b(-352,30,18,70,53,'bench',{lo:36});b(-354,-70,24,24,96,'vend',{lo:36});b(-139,560,20,60,53,'bench',{lo:36});b(-150,-610,40,40,68,'crate',{lo:36,b:36});b(-352,380,18,70,53,'bench',{lo:36});b(-340,-620,40,40,68,'crate',{lo:36,b:36});
    // carriages one can walk through
    const car=(v,l)=>{const u=-262,c={c:1},d=v+l/2;b(u,v,66,l,36,'chassis',{lo:10});for(const x of[u,u+60])wl('v',v,v+l,x,6,36,102,'car',[[v+16,v+56,'w'],[d-27,d+27,'d'],[v+l-56,v+l-16,'w']],c);for(const y of[v,v+l-6])wl('u',u+6,u+60,y,6,36,102,'carend',[[u+15,u+51,'d']],c);b(u-1,v,68,l,110,'carroof',{lo:102});b(u+6,v+12,13,l/2-46,52,'seat',{lo:36});b(u+47,d+34,13,l/2-46,52,'seat',{lo:36})};
    car(-198,190);car(8,190);car(346,190);b(-262,552,66,120,104,'loco');
    // goods wagons on the other end of the same track
    b(-262,-660,66,150,30,'chassis',{lo:10});b(-259,-650,60,130,92,'con',{lo:36,c:0});b(-262,-496,66,150,30,'chassis',{lo:10});for(const u of[-259,-206])b(u,-486,7,130,92,'con',{lo:36,c:2});b(-259,-486,60,130,99,'con',{lo:92,c:2});
    // footbridge, reached from the hall's upper floor on one side and from open stairs on the other
    b(-440,-526,836,60,140,'bridge',{lo:128});st(396,-526,160,60,'w',0,140,'pstep');st(-154,-466,50,116,'n',36,140,'pstep');st(104,-466,50,116,'n',36,140,'pstep');
    for(const[a,e]of[[-440,-266],[-194,194],[266,396]])b(a,-526,e-a,6,168,'prail',{lo:140});for(const[a,e]of[[-440,-154],[-104,104],[154,396]])b(a,-472,e-a,6,168,'prail',{lo:140});for(const u of[-135,-318,123,306])b(u,-502,12,12,128,'ppost',{lo:u==-318||u==-135||u==123||u==306?36:0});b(-24,-520,20,22,166,'barrier',{lo:140});b(4,-494,20,22,166,'barrier',{lo:140});
    // station hall
    const m='stn',X=-1000,E=-440,N_=-640,S_=-320;
    wl('u',X,E,S_-14,14,0,236,m,[[-930,-880,'w'],[-820,-740,'d'],[-690,-640,'w'],[-560,-480,'d']]);wl('u',X,E,N_,14,0,236,m,[[-940,-860,'d'],[-800,-750,'w'],[-700,-650,'w']]);
    wl('v',N_+14,S_-14,X,14,0,236,m,[[-590,-540,'w'],[-510,-430,'d'],[-400,-350,'w']]);wl('v',N_+14,S_-14,E-14,14,0,128,m,[[-610,-540,'d'],[-440,-360,'d']]);
    wl('v',N_+14,-526,E-14,14,128,236,m,[[-596,-552,'w']]);b(E-14,-526,14,60,236,m,{lo:206});wl('v',-466,S_-14,E-14,14,128,236,m,[[-420,-370,'w']]);b(X-8,N_-8,576,336,250,'hallroof',{lo:236});
    b(-606,N_+14,152,292,140,'gallery',{lo:128});st(-784,N_+14,178,70,'e',0,140,'pstep');b(-606,-556,6,222,168,'prail',{lo:140});b(-784,-556,150,6,30,'prail',{lo:0});for(const v of[-540,-400])b(-600,v,16,16,128,'hcol');
    for(const v of[-520,-460,-400])b(-660,v,44,12,32,'gate');b(-560,-600,70,30,40,'desk');b(-900,-470,20,80,20,'bench');b(-860,-470,20,80,20,'bench');b(-740,-470,56,56,64,'kiosk');b(-960,-390,40,40,32,'crate');b(-560,-400,34,34,172,'crate',{lo:140,b:140});
    b(-1086,-520,76,76,330,'clock');
    // station square: shops, a bus shelter, parked cars, planters
    house(C-1060,C-980,230,170,{m:'stn',doors:'se',roof:'hallroof'});house(C-640,C-1000,220,170,{m:'stn',doors:'sw',roof:'hallroof'});b(-780,-1090,90,90,150,'stn');
    b(-800,-820,150,8,74,'shelter');b(-808,-850,166,46,82,'canopy',{lo:74});b(-1060,-740,120,52,58,'van',{c:0});b(-880,-740,120,52,58,'van',{c:3});b(-560,-770,120,40,24,'planter');b(-400,-900,50,150,24,'planter');b(-420,-1060,52,120,58,'van',{c:1});
    // goods yard: shed, siding with wagons, water tower, old engine
    house(C-1060,C+330,280,220,{m:'tin',doors:'ne',roof:'tinroof',H:92});b(-770,360,100,60,36,'plat');st(-770,420,100,36,'n',0,36,'pstep');b(-750,370,40,40,68,'crate',{lo:36,b:36});
    b(-600,620,66,150,30,'chassis',{lo:10});b(-597,630,60,130,92,'con',{lo:36,c:1});b(-600,860,66,160,104,'loco',{old:1});b(-600,784,66,60,58,'coal');
    for(const[u,v,c,s]of[[-960,680,0,0],[-960,780,2,1],[-760,680,1,0],[-760,860,0,1],[-960,960,1,0]])b(u,v,150,62,s?124:62,'con',{c,st:!!s});b(-480,640,70,70,170,'silo');b(-420,560,60,24,34,'sleepers');b(-470,980,30,90,34,'sleepers');
    // signal cabin
    b(-186,800,96,120,84,'brick');st(-166,920,60,104,'n',0,84,'pstep');for(const[p]of[[-186],[-96]])wl('v',800,920,p,6,84,150,'log2',[[812,908,'w']]);wl('u',-180,-96,800,6,84,150,'log2',[[-168,-108,'w']]);wl('u',-180,-96,914,6,84,150,'log2',[[-166,-106,'d']]);b(-196,790,116,140,160,'tinroof',{lo:150});
    b(-262,-1010,66,150,30,'chassis',{lo:10});b(-259,-1000,60,130,92,'con',{lo:36,c:0});b(-262,900,66,150,30,'chassis',{lo:10});b(-259,910,60,130,56,'crate',{lo:36,b:30});
    b(-60,-820,24,70,36,'sleepers');b(30,-960,24,70,36,'sleepers');b(-120,-760,60,24,34,'sleepers');b(-150,-980,30,30,46,'relay');b(80,-880,30,30,46,'relay');b(-420,240,24,90,38,'barrier');b(-430,-250,90,24,38,'barrier');
    prize([C-520,C-500,140],[C-129,C+100,134],[C-138,C+860,84],[C-229,C+440,36],[C-60,C,-80])});
   strew(14,()=>R()<.3?{w:60,h:24,t:34,m:'sleepers'}:R()<.4?{w:90,h:22,t:30,m:'barrier'}:crate(),x=>Math.abs(x+20-C)>100)}},
 {// broken highway: a road from edge to edge under a flyover you can walk on, two sinkholes, parking decks, a bus yard, a filling station
  start:[1330,1440],points:[[C-280,C-560,0],[C,C,0]],
  h(u,v){const s=(a,b)=>bump(u-a,v-b,185);return-66*ss(0,.55,s(235,-330))-66*ss(0,.55,s(-235,330))+52*(bump(u+700,v+840,250)+bump(u-700,v-840,250))+34*(bump(u-40,v+900,170)+bump(u+40,v-900,170))},
  make(){const Z=104;
   // the flyover, whole over the road, reached by long stairs at its ends and short ones at the road
   B(1140,640,120,1120,Z,'deck',{lo:Z-14});
   twice(()=>{stairs(1140,450,120,190,'s',ground(1200,450),Z);B(1140,640,8,390,Z+28,'rail',{lo:Z});B(1252,640,8,560,Z+28,'rail',{lo:Z});B(1140,1112,8,88,Z+28,'rail',{lo:Z});stairs(956,1032,184,76,'e',0,Z);
    for(const y of[700,860,1020]){B(1150,y,24,30,Z-14,'col');B(1226,y,24,30,Z-14,'col')}
    // wrecks on top
    B(1156,760,46,84,Z+34,'auto',{lo:Z,c:0});B(1204,930,42,80,Z+34,'auto',{lo:Z,c:2});B(1152,1122,36,36,Z+32,'crate',{lo:Z,b:Z});
    // dead traffic on the road
    B(640,1114,84,42,36,'auto',{c:1});B(770,1210,84,42,36,'auto',{c:3});B(872,1120,46,84,36,'auto',{c:0});B(700,1262,160,60,62,'con',{c:0});B(1020,1216,84,42,36,'auto',{c:2});B(900,1262,90,22,34,'barrier');B(330,1110,90,22,34,'barrier');B(300,1290,84,42,36,'auto',{c:2});
    // tank and rubble in the sinkhole
    B(1370,850,130,46,-14,'pipe');B(1500,900,50,40,-30,'conc');B(1420,770,40,40,-34,'crate');
    // parking deck: two storeys and an open roof
    const X=1540,Y=330,W=420,H=290;B(X,Y,W,H,84,'floor',{lo:72});B(X,Y,W,H,168,'floor',{lo:156});
    for(const cx of[X,X+134,X+268,X+402])for(const cy of[Y,Y+136,Y+272]){B(cx,cy,18,18,72,'col');B(cx,cy,18,18,156,'col',{lo:84})}
    for(const z of[84,168]){B(X,Y,W,7,z+28,'conc',{lo:z});B(X,Y+H-7,W,7,z+28,'conc',{lo:z})}run('y',Y+60,Y+230,X+206,14,0,72,'conc',[[Y+110,Y+180,'door']]);run('x',X+152,X+268,Y+140,14,84,156,'conc',[],{lo:84});
    stairs(X-76,Y+150,76,150,'n',0,84);B(X-76,Y+70,76,80,84,'conc');B(X+W,Y+6,72,58,84,'conc');stairs(X+W,Y+64,72,150,'s',84,168);B(X+W,Y+214,72,70,168,'conc');
    B(X+50,Y+30,46,84,36,'auto',{c:3});B(X+310,Y+180,46,84,36,'auto',{c:1});B(X+226,Y+186,46,84,120,'auto',{lo:84,c:2});B(X+330,Y+186,46,84,120,'auto',{lo:84,c:0});B(X+190,Y+40,46,84,204,'auto',{lo:168,c:1});B(X+70,Y+190,40,40,200,'crate',{lo:168,b:168});prize([X+240,Y+200,168],[X+230,Y+60,84]);
    // bus yard: long lanes, one gutted bus to run through, one double-decker
    for(let r=0;r<4;r++)for(let c=0;c<2;c++){const x=760+c*186+r%2*36-(c?0:0),y=300+r*128,k=r*2+c;if(y>600&&c==1)continue;if(k==2||k==5){B(x,y,160,7,64,'con',{c:r});B(x,y+77,160,7,64,'con',{c:r});B(x,y,160,84,71,'con',{lo:64,c:r})}else B(x,y,160,60,k==3?124:62,'con',{c:k,st:k==3})}
    // filling station: canopy, pumps, shop, tanks
    B(330,650,230,170,104,'canopy5',{lo:90});for(const x of[346,528])for(const y of[666,788])B(x,y,16,16,90,'col');for(const x of[400,470])for(const y of[690,750])B(x,y,20,34,46,'pump');
    house(120,620,160,210,{m:'tin',doors:'es',roof:'tinroof'});B(120,470,76,76,120,'silo');B(216,470,76,76,120,'silo');B(470,560,46,84,36,'auto',{c:3});B(600,900,24,120,40,'barrier');B(600,1330,24,110,40,'barrier');B(250,900,110,40,46,'pipe')});
   prize([1200,1200,Z],[1200,1210,0]);
   strew(20,()=>R()<.4?{w:90,h:22,t:32,m:'barrier'}:R()<.2?{w:55,h:55,t:70,m:'crate'}:crate())}},
 {// closed fairground: a carousel, two slide towers joined by a zip line, big tops, mirror mazes with walls that break, jump pads, a dry flume
  start:[C+20,C+470],points:[[C,C-640,0],[C,C,14]],keepers:[[C-480,C-535,60],[C-605,C+500,60],[C-700,C-690,50],[C,C-165,60],[C-375,C-535,90],[C-375,C-420,95],[C-375,C-190,110]],
  // zip lines (x,y,z of the feet at both ends) and jump pads (x,y,speed): used by park.js. Each also exists turned by half a turn
  zips:[[C-375,C-535,186,C+375,C+535,186,1],[C-385,C-500,186,C-430,C+500,136]],jumps:[[C-480,C-535,540],[C-605,C+500,480],[C-700,C-690,440],[C,C-165,450]],
  h:(u,v)=>44*(bump(u+940,v+940,290)+bump(u-940,v-940,290))+34*(bump(u-960,v+960,230)+bump(u+960,v-960,230))-66*Math.max(ss(0,.62,1-Math.abs(v+330)/100),ss(0,.62,1-Math.abs(v-330)/100))*ss(345,250,Math.abs(u)),
  make(){// carousel
   for(const[z,Z,o,m]of[[undefined,14,0,'caro'],[98,110,8,'carotop']])for(const[a,b]of[[104,62],[62,104],[86,86]])B(C-a-o,C-b-o,(a+o)*2,(b+o)*2,Z,m,{lo:z,k_:a});B(C-22,C-22,44,44,98,'drum',{lo:14});
   for(let k=0;k<8;k++){const a=k*.7854+.39;B(C+Math.cos(a)*68-10,C+Math.sin(a)*68-10,20,20,46,'horse',{lo:14,a,c:k})}
   for(let k=0;k<32;k++){const[x,y,z]=coast(k/32);B(x-9,y-9,18,18,z-5,'csup')}
   twice(()=>{// slide tower
    B(C-440,C-600,130,130,186,'pdeck',{lo:172});B(C-436,C-596,122,122,172,'keep');B(C-440,C-600,130,7,214,'prail2',{lo:186});B(C-317,C-600,7,44,214,'prail2',{lo:186});
    stairs(C-405,C-470,60,236,'n',0,186,'slide');for(const x of[C-413,C-345])for(let k=0;k<4;k++)B(x,C-470+k*59,8,59,212-k*46,'slidew');
    // big top with a stage and torn canvas
    const X=C-570,Y=C+380;run('x',X,X+280,Y,12,0,96,'tent',[[X+98,X+182,'door']]);run('x',X,X+280,Y+228,12,0,96,'tent',[[X+98,X+182,'door']]);
    for(const x of[X,X+268]){run('y',Y+12,Y+228,x,12,0,96,'tent',[[Y+76,Y+164,'gap']]);for(const y of[Y+76,Y+120])brk(x+2,y,8,44,96)}
    B(X-8,Y-8,296,256,110,'tentroof',{lo:96,c:0});B(X+42,Y+42,196,156,123,'tentroof',{lo:110,c:1});B(X+90,Y+84,100,72,136,'tentroof',{lo:123,c:0});
    B(X+95,Y+85,90,70,14,'ringb');B(X+30,Y+28,40,40,32,'crate');B(X+200,Y+170,40,40,48,'crate');B(X+206,Y+34,46,30,30,'drumb');B(X+30,Y+178,30,46,30,'drumb');
    // mirror maze: four rooms, the partitions break
    const F=C-1010,G=C-760;house(F,G,280,260,{m:'fun',H:84,doors:'es',roof:'funroof'});for(const y of[G+14,G+67,G+120])brk(F+136,y,8,53,84);for(const x of[F+66])brk(x,G+126,70,8,84);for(const x of[F+144])brk(x,G+126,60,8,84);B(F+86,G+20,40,40,32,'crate');B(F+190,G+50,34,34,60,'mirror');B(F+18,G+208,34,34,60,'mirror');
    // bumper cars
    B(C-1010,C+470,270,290,8,'bfloor');for(const x of[C-1010,C-756])for(const y of[C+470,C+744])B(x,y,16,16,108,'pcol');B(C-1018,C+462,286,306,122,'broof',{lo:108});
    run('x',C-994,C-756,C+472,8,8,32,'bumpr',[[C-920,C-830,'gap']],{lo:8});run('x',C-994,C-756,C+750,8,8,32,'bumpr',[[C-920,C-830,'gap']],{lo:8});run('y',C+486,C+744,C-1008,8,8,32,'bumpr',[],{lo:8});run('y',C+486,C+744,C-750,8,8,32,'bumpr',[[C+570,C+660,'gap']],{lo:8});
    [[-960,520,0],[-860,560,1],[-930,640,1],[-820,690,0],[-970,700,1]].forEach(([u,v,l],i)=>B(C+u,C+v,l?48:34,l?34:48,36,'bcar',{lo:8,c:i}));
    // midway: two rows of booths facing each other, light fences between them
    for(let k=0;k<4;k++){const y=C-960+k*128;for(const s of[-1,1]){const x=s<0?C-214:C+156;B(x,y,58,94,56,'booth',{c:k*2+(s>0?1:0),s});B(s<0?x+58:x-34,y,34,94,68,'pawn',{lo:61,c:k*2+(s>0?1:0)});if(k<3)brk(x+(s<0?40:10),y+94,8,34,46,'fence')}}
    B(C-26,C-900,52,52,22,'plant');B(C-20,C-770,40,40,34,'cart',{c:0});B(C-62,C-560,34,34,34,'cart',{c:1});B(C+30,C-690,24,60,20,'pbench');
    B(C-48,C-436,96,212,4,'pdeck',{lo:-8});
    // drop tower, tea cups
    B(C-600,C-900,110,110,14,'dropb');B(C-567,C-867,44,44,330,'drop',{lo:14});for(const[a,b]of[[-420,-930],[-380,-800],[-660,-1010]])B(C+a,C+b,40,40,32,'crate');B(C-440,C-760,96,30,26,'plant');
    for(const[a,b]of[[380,-930],[500,-880],[400,-790],[530,-760]])B(C+a,C+b,54,54,30,'cup',{c:(a+b)&3});B(C+462,C-840,34,34,64,'pot');
    // between a base and the carousel
    B(C-560,C-170,64,64,74,'ticket');B(C-430,C+60,120,32,26,'plant');B(C-300,C-150,32,100,26,'plant');for(const y of[-30,24])brk(C-300,C+y,8,54,46,'fence');B(C-236,C+120,40,40,34,'cart',{c:2});B(C-520,C-330,40,40,48,'crate');B(C-520,C-288,40,40,32,'crate');B(C-250,C+200,60,24,20,'pbench');B(C-1090+40,C-300,46,46,50,'plant');B(C-900,C-330,96,30,26,'plant');B(C-820,C+300,40,40,48,'crate');B(C-780,C+300,40,40,32,'crate');
    prize([C-350,C-560,186],[C-430,C+440,110],[C-870,C-700,98],[C-430,C+500,14])});prize([C+70,C-40,110],[C,C+330,-60]);
   strew(16,()=>R()<.3?{w:96,h:30,t:26,m:'plant'}:R()<.25?{w:34,h:34,t:34,m:'cart',o:{c:id%3}}:crate())}},
 {// the boss arena, a round steel floor in a lake of molten iron. Eight pillars stop the beam, eight raised spots are safe
  // when the floor glows, and the middle stays free for the boss
  start:[C+215,C+545],flat:true,h:(u,v)=>-95*ss(684,726,D(u,v)),
  make(){twice(()=>{for(const[u,v]of[[370,153],[153,370],[-153,370],[-370,153]])B(C+u-32,C+v-32,64,64,150,'pylon');
    B(C+475,C-85,120,170,48,'dais');stairs(C+495,C-145,80,60,'s',0,48);stairs(C+495,C+85,80,60,'n',0,48);B(C-85,C+475,170,120,48,'dais');stairs(C-145,C+495,60,80,'e',0,48);stairs(C+85,C+495,60,80,'w',0,48);
    for(const s of[-1,1]){B(C+s*335-38,C+335-38,76,76,44,'dais');B(C+s*335-38+(s>0?-38:76),C+335-24,38,48,24,'dais',{s:1})}})}},
 {// the sky fortress: a hub, four islands and a ring joined like a wheel, nothing but clouds in between. Two islands lie higher
  start:[C+30,C+170],flat:true,h:(u,v)=>{const r=D(u,v),a=Math.abs(u),b=Math.abs(v),hi=60*(v*v/(r*r||1)),is=Math.min(D(a-510,b),D(a,b-510));if(is<135)return b>a?60:0;if(r<250)return 0;if(D(a-361,b-361)<92||Math.abs(r-510)<34)return hi;if(Math.min(a,b)<48&&r<520)return b>a?60*ss(250,385,r):0;return-190},
  make(){twice(()=>{for(const s of[-1,1])B(C+s*165-22,C+165-22,44,44,150,'rod');B(C+575-22,C-22,44,44,150,'rod');B(C-22,C+575-22,44,44,210,'rod');
    for(const s of[-1,1]){B(C+s*361-26,C+361-26,52,52,74,'shell');B(C+s*88-20,C+500-20,40,40,104,'shell');B(C+500-20,C+s*88-20,40,40,44,'shell')}})}}];
 function make(i){const d=DEF[i]||DEF[0];cur=i;walls=[];pads=d.pads||[];waters=[];loot=[];id=0;keep=[[d.start[0],d.start[1],120],[d.start[0]+40,d.start[1]+130,90],...(d.keepers||[]).flatMap(k=>[k,[M-k[0],M-k[1],k[2]]])];HF=new Float32Array((N+1)*(N+1));const full=pads.flatMap(p=>[p,[M-p[0]-p[2],M-p[1]-p[3],p[2],p[3],p[4]]]);
  for(let j=0;j<=N;j++)for(let k=0;k<=N;k++){const x=k*20,y=j*20;let z=d.h(x-C,y-C);for(const p of full){const q=D(Math.max(p[0]-x,0,x-p[0]-p[2]),Math.max(p[1]-y,0,y-p[1]-p[3]));z=p[4]+(z-p[4])*ss(16,120,q)}if(!d.flat)for(const b of BASES)z*=ss(180,330,D(x-b[0],y-b[1]));if(!d.flat)z*=ss(10,120,Math.min(x,y,M-x,M-y));HF[j*(N+1)+k]=Math.round(z*4)/4}
  d.make();NAV=null}
 let cur=0,NAV=null;
 /* put the last pickups on the special places of the map */
 function place(items){loot.forEach(([x,y,z],i)=>{const o=items[items.length-1-i];if(o)Object.assign(o,{x,y,z:floorAt(x,y,z+4)})})}
 /* ---------- path finding: nodes on a 40-unit grid, several per cell where one can stand on different levels ---------- */
 const Q=60;
 function sim(x,y,z,X,Y){const d=D(X-x,Y-y),n=Math.max(1,Math.ceil(d/9));for(let i=1;i<=n;i++){const p=x+(X-x)*i/n,q=y+(Y-y)*i/n;if(!fits(p,q,z))return NaN;z=floorAt(p,q,z)}return z}
 function nav(){const x=[],y=[],z=[],cell=Array.from({length:Q*Q},()=>[]),out=[],inn=[],put=(c,X,Y,Z)=>{for(const i of cell[c])if(Math.abs(z[i]-Z)<9)return i;const i=x.length;x.push(X);y.push(Y);z.push(Z);out.push([]);inn.push([]);cell[c].push(i);return i};
  for(let c=0;c<Q*Q;c++){const X=(c%Q)*40+20,Y=(c/Q|0)*40+20,g=ground(X,Y);if(fits(X,Y,g))put(c,X,Y,floorAt(X,Y,g))}
  for(let i=0;i<x.length&&i<9000;i++){const a=x[i]/40|0,b=y[i]/40|0;for(const[p,q]of[[1,0],[-1,0],[0,1],[0,-1]]){const A=a+p,B_=b+q;if(A<0||B_<0||A>=Q||B_>=Q)continue;const X=A*40+20,Y=B_*40+20,Z=sim(x[i],y[i],z[i],X,Y);if(Z!==Z)continue;const j=put(B_*Q+A,X,Y,Z);out[i].push(j);inn[j].push(i)}}
  return NAV={x,y,z,cell,out,inn,f:new Map()}}
 // a wall is gone: walkable places and steps around it are added to the finished network
 function open(w){if(!NAV)return;const{x,y,z,cell,out,inn}=NAV,a=Math.max(0,(w.x-50)/40|0),b=Math.min(Q-1,(w.x+w.w+50)/40|0),c=Math.max(0,(w.y-50)/40|0),d=Math.min(Q-1,(w.y+w.h+50)/40|0),near=[];
  const put=(k,X,Y,Z)=>{for(const i of cell[k])if(Math.abs(z[i]-Z)<9)return i;const i=x.length;x.push(X);y.push(Y);z.push(Z);out.push([]);inn.push([]);cell[k].push(i);return i};
  for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const X=i*40+20,Y=j*40+20,k=j*Q+i;for(const g of new Set([ground(X,Y),w.lo??ground(X,Y)]))if(fits(X,Y,g))put(k,X,Y,floorAt(X,Y,g));near.push(...cell[k])}
  for(const i of near){const a=x[i]/40|0,b=y[i]/40|0;for(const[p,q]of[[1,0],[-1,0],[0,1],[0,-1]]){const A=a+p,B_=b+q;if(A<0||B_<0||A>=Q||B_>=Q)continue;const X=A*40+20,Y=B_*40+20,Z=sim(x[i],y[i],z[i],X,Y);if(Z!==Z)continue;const j=put(B_*Q+A,X,Y,Z);if(!out[i].includes(j)){out[i].push(j);inn[j].push(i)}}}NAV.f.clear()}
 function node(X,Y,Z){const a=X/40|0,b=Y/40|0;let n=-1,s=1e9;for(let j=b-1;j<=b+1;j++)for(let i=a-1;i<=a+1;i++){if(i<0||j<0||i>=Q||j>=Q)continue;for(const k of NAV.cell[j*Q+i]){const v=D(NAV.x[k]-X,NAV.y[k]-Y)+Math.abs(NAV.z[k]-Z)*2.5;if(v<s&&NAV.out[k].length){s=v;n=k}}}return n}
 function field(g){let f=NAV.f.get(g);if(f)return f;f=new Uint16Array(NAV.x.length).fill(65535);const q=[g];f[g]=0;for(let h=0;h<q.length;h++)for(const p of NAV.inn[q[h]])if(f[p]==65535){f[p]=f[q[h]]+1;q.push(p)}if(NAV.f.size>24)NAV.f.delete(NAV.f.keys().next().value);NAV.f.set(g,f);return f}
 /* where bot e should walk next to reach (X,Y,Z); null when it can only try the straight way */
 function way(e,X,Y,Z,dt){if(!HF)return null;if((e.wt=(e.wt||0)-dt)>0&&e.wp)return e.wp;e.wt=.14+Math.random()*.1;if(!NAV)nav();e.wp=null;const a=node(e.x,e.y,e.z||0),g=node(X,Y,Z);if(a<0||g<0||a==g)return null;const f=field(g);if(f[a]==65535)return null;let c=a,best=null;
  for(let i=0;i<5&&c!=g;i++){let n=-1,s=1e9;for(const k of NAV.out[c]){const v=f[k]*1e4+D(NAV.x[k]-X,NAV.y[k]-Y);if(v<s){s=v;n=k}}if(n<0||f[n]>=f[c])break;c=n;const v=sim(e.x,e.y,e.z||0,NAV.x[c],NAV.y[c]);if(i&&!(Math.abs(v-NAV.z[c])<=9))break;best=c}
  if(best===null)return null;return e.wp={x:NAV.x[best],y:NAV.y[best]}}
 /* slippery river ice: how quickly the player gains or loses speed */
 const grip=(x,y,z)=>cur==1&&HF&&z<-34&&z-ground(x,y)<2?.16:1;
 /* ---------- looks ---------- */
 const hex=(c,f)=>{const q=v=>Math.max(0,Math.min(255,Math.round(v*f)));return q(c>>16)<<16|q(c>>8&255)<<8|q(c&255)};
 const q=(c,x0,y0,z0,x1,y1,z1)=>add(scene,'box',c,x1-x0,z1-z0,y1-y0,(x0+x1)/2,(z0+z1)/2,(y0+y1)/2);
 const lit={},glowing=c=>lit[c]||(lit[c]=new T.MeshBasicMaterial({color:c})),NEON=[0xff3ea5,0x2ff3e0,0xffd23e,0x8a6bff];
 const signs={};function sign(t,c){const k=t+c;if(signs[k])return signs[k];const e=document.createElement('canvas'),v=t.length,w=e.width=96,h=e.height=96*v;const x=e.getContext('2d');x.fillStyle='#0c0a18';x.fillRect(0,0,w,h);x.strokeStyle=c;x.lineWidth=6;x.strokeRect(6,6,w-12,h-12);x.font='66px "Black Han Sans",system-ui';x.textAlign='center';x.textBaseline='middle';x.shadowColor=c;x.shadowBlur=16;x.fillStyle='#fff';[...t].forEach((q,i)=>x.fillText(q,w/2,96*i+51));return signs[k]=new T.MeshBasicMaterial({map:new T.CanvasTexture(e)})}
 function board(t,ci,x,y,z,ry,s=1){const c=['#ff3ea5','#2ff3e0','#ffd23e','#8a6bff'][ci%4],m=new T.Mesh(new T.BoxGeometry(24*s,24*s*t.length,5),[0,1,2,3].map(()=>glowing(0x14101f)).concat(sign(t,c),sign(t,c)));m.position.set(x,z,y);m.rotation.y=ry;m.userData.keep=true;scene.add(m)}
 const WORDS=['라면','오락실','노래방','야시장','꼬치','전당포','호텔','약국','만화방','포차'];
 function box3(w,c,f=.86){const z=w.lo??Math.min(ground(w.x,w.y),ground(w.x+w.w,w.y),ground(w.x,w.y+w.h),ground(w.x+w.w,w.y+w.h),w.b??1e9)-5;return{x:w.x,y:w.y,X:w.x+w.w,Y:w.y+w.h,z,Z:w.top,cx:w.x+w.w/2,cy:w.y+w.h/2,r:seeded(w.k*77+5)}}
 const band=(c,b,z,Z,o)=>q(c,b.x-o,b.y-o,z,b.X+o,b.Y+o,Z);
 const cone=(c,x,y,z,r,h)=>add(scene,'cone',c,r*2,h,r*2,x,z+h/2,y),cyl=(c,x,y,z,Z,r)=>add(scene,'disc',c,r,Z-z,r,x,(z+Z)/2,y);
 // the dead traffic of the broken highway: a bus, a double-decker, or a gutted shell you can walk through
 function bus(b,w){const c=TH.cont[(w.c||0)%3],g=w.lo===undefined?Math.max(b.z,ground(b.cx,b.cy)):b.z,L=b.X-b.x,glass=0x1d2731;
  if(w.lo!==undefined){band(0xd9d5cb,b,b.z,b.Z,1);for(let p=b.x+24;p<b.X-20;p+=44)q(0x8d9298,p,b.y+20,b.Z-1,p+18,b.Y-20,b.Z+3);return}
  if(b.Y-b.y<10){band(c,b,b.z,g+27,0);band(0xd9d5cb,b,g+22,g+26,.5);band(c,b,g+52,b.Z,0);for(let p=b.x;p<b.X-3;p+=39)q(c,p,b.y,g+27,p+4,b.Y,g+52);band(0x2f3a44,b,g+27,g+52,-2.4);return}
  const two=w.st,rows=two?[[28,54],[78,106]]:[[28,52]];band(0x23272d,b,b.z,g+9,-3);band(c,b,g+7,b.Z-4,0);band(0xd9d5cb,b,b.Z-4,b.Z,-1.5);band(0xd9d5cb,b,g+20,g+24,.4);
  for(const[a,e]of rows){for(let p=b.x+8;p+18<b.X-4;p+=24)for(const y of[b.y-.6,b.Y-.6])q(b.r()<.08?0x5b6a76:glass,p,y,g+a,p+20,y+1.2,g+e);for(const x of[b.x-.6,b.X-.6])q(glass,x,b.y+6,g+a-(x<b.x?4:0),x+1.2,b.Y-6,g+e)}
  if(two)band(hex(c,.75),b,g+62,g+66,.5);
  for(const x of[b.x+30,b.X-34])for(const y of[b.y+2,b.Y-2]){const m=add(scene,'disc',0x15171b,10,5,10,x,g+9,y);m.rotation.x=Math.PI/2;const n=add(scene,'disc',0x8d9298,4.5,5.6,4.5,x,g+9,y);n.rotation.x=Math.PI/2}
  for(const y of[b.y+7,b.Y-15]){q(0xf6ecc8,b.x-1,y,g+13,b.x+1,y+8,g+18);q(0xc22a22,b.X-1,y,g+13,b.X+1,y+8,g+18)}}
 // --- fairground
 const PK=[0xd23a3a,0x1f8a8c,0xe0a83a,0x5a5fc0],CREAM=0xf4ead4,NAVY=0x24345c,bulb=(x,y,z,k)=>q(glowing([0xffe0a8,0xff5a78,0x4fe6d6,0xffc83a][k&3]),x-1.5,y-1.5,z-1.5,x+1.5,y+1.5,z+1.5);
 // light bulbs in a row around a box
 const chain=(b,z,s,o=1.6)=>{let k=0;for(let p=b.x+s/2;p<b.X;p+=s,k++)for(const y of[b.y-o,b.Y+o])bulb(p,y,z,k);for(let p=b.y+s/2;p<b.Y;p+=s,k++)for(const x of[b.x-o,b.X+o])bulb(x,p,z,k)};
 // upright stripes on all four sides
 const stripes=(b,z,Z,s,c,o=.7)=>{for(let p=b.x,i=0;p<b.X-1;p+=s,i++)if(i%2)for(const y of[b.y-o,b.Y])q(c,p,y,z,Math.min(b.X,p+s),y+o,Z);for(let p=b.y,i=0;p<b.Y-1;p+=s,i++)if(i%2)for(const x of[b.x-o,b.X])q(c,x,p,z,x+o,Math.min(b.Y,p+s),Z)};
 const tops=(b,s,c)=>{for(let p=b.x+s;p<b.X-1;p+=s*2)q(c,p,b.y-.3,b.Z-1,Math.min(b.X,p+s),b.Y+.3,b.Z+.25)};
 const LOOK={
  panel(){},
  caro(b,w){band(NAVY,b,b.z,b.Z-3,0);band(0xe0a83a,b,b.Z-4,b.Z-1.5,1);band(w.k_==86?0xb98a5a:0xc79a68,b,b.Z-1.5,b.Z+(w.k_==86?.15:0),0);if(w.k_!=86)chain(b,7,15)},
  carotop(b,w){band(PK[0],b,b.z,b.Z,0);band(0xe0a83a,b,b.z,b.z+3,1);stripes(b,b.z+3,b.Z,14,CREAM);tops(b,17.3,CREAM);if(w.k_!=86)chain(b,b.z-1.5,12)},
  drum(b){band(CREAM,b,b.z,b.Z,0);for(const z of[b.z+4,b.z+38,b.Z-10])band(0xe0a83a,b,z,z+4,1.2);for(let k=0;k<4;k++){const a=k*Math.PI/2;flat(plate('mir',64,128,(c,w,h)=>{const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#bfe6f2');g.addColorStop(.5,'#6f9fc0');g.addColorStop(1,'#e8f6fb');c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='#e0a83a';c.lineWidth=8;c.strokeRect(4,4,w-8,h-8)}),b.cx+Math.sin(a)*22.6,b.cy+Math.cos(a)*22.6,b.z+22,a,30,30)}},
  horse(b,w){const c=[CREAM,0x8a5a3a,0x30343f][w.c%3],s=PK[w.c%4],z=b.z+(w.c%2)*3,t=w.a+Math.PI/2,co=Math.cos(t),si=Math.sin(t),P=(g,k,u,v,h,sx,sy,sz,r=0)=>{const m=add(scene,g,k,sx,sz,sy,b.cx+co*u-si*v,z+h,b.cy+si*u+co*v);m.rotation.y=-t;if(r)m.rotateZ(r);return m};cyl(0xe0a83a,b.cx,b.cy,b.z,98,1.2);P('ball_',c,0,0,20,15,6.5,7.5);P('ball_',c,13,0,30,5,4,10,-.5);P('ball_',c,19,0,37,7,3.4,3.6,-.35);P('box',s,-1,0,26,10,13.500,4);P('ball_',s,-16,0,22,6,2.4,2.4,.6);P('box',s,9,0,33,2.500,2,13,-.5);for(const u of[-10,10])for(const v of[-3.500,3.500])P('box',c,u+(u>0?3:-2),v,9,2.800,2.800,14,u>0?.35:-.25)},
  csup(b){cyl(CREAM,b.cx,b.cy,b.z,b.Z,5);cyl(0x9d988f,b.cx,b.cy,b.z,ground(b.cx,b.cy)+7,10);for(let z=ground(b.cx,b.cy)+60;z<b.Z-10;z+=60)cyl(PK[0],b.cx,b.cy,z,z+5,6.4)},
  pcol(b){cyl(CREAM,b.cx,b.cy,b.z,b.Z,6.500);for(let z=ground(b.cx,b.cy)+10;z<b.Z-12;z+=30)cyl(PK[0],b.cx,b.cy,z,z+12,7);band(NAVY,b,b.z,ground(b.cx,b.cy)+8,0)},
  pdeck(b){band(PK[1],b,b.z,b.Z-2,0);for(let p=b.y,i=0;p<b.Y-1;p+=13,i++)q([0xb98a5a,0xa87a4c][i%2],b.x-1,p,b.Z-2,b.X+1,Math.min(b.Y,p+12.300),b.Z);if(b.z>50)chain(b,b.Z-7,16)},
  keep(b){band(CREAM,b,b.z,b.Z,0);band(PK[1],b,b.z,ground(b.cx,b.cy)+12,2);for(const z of[62,118])band(PK[0],b,z,z+5,1.5);for(const x of[b.x,b.X])for(const y of[b.y,b.Y])cyl(PK[0],x,y,b.z,b.Z,7);for(const[z,c]of[[28,0xffe2b0],[82,0xffb0c8],[134,0xffe2b0]])for(const o of[-32,0,32]){for(const y of[b.y-.8,b.Y])q(NAVY,b.cx+o-10,y-.4,z-2,b.cx+o+10,y+1.2,z+24),q(glowing(c),b.cx+o-7,y-.8,z,b.cx+o+7,y+1.6,z+21);for(const x of[b.x-.8,b.X])q(NAVY,x-.4,b.cy+o-10,z-2,x+1.2,b.cy+o+10,z+24),q(glowing(c),x-.8,b.cy+o-7,z,x+1.6,b.cy+o+7,z+21)}},
  prail2(b){band(PK[2],b,b.Z-4,b.Z,0);const l=b.X-b.x>b.Y-b.y;for(let p=l?b.x:b.y,e=l?b.X:b.Y;p<e-2;p+=14)l?q(CREAM,p,b.y+1,b.z,p+4,b.Y-1,b.Z-3):q(CREAM,b.x+1,p,b.z,b.X-1,p+4,b.Z-3)},
  slide(b){const k=Math.round(b.Z/13)%4;band(PK[k],b,b.z,b.Z,0);band(CREAM,b,b.Z-2.500,b.Z+.2,.6)},
  slidew(b){band(CREAM,b,b.z,b.Z,0);band(PK[0],b,b.Z-7,b.Z,1);q(PK[1],b.x-.6,b.y,20,b.X+.6,b.Y,32)},
  tent(b){band(CREAM,b,b.z,b.Z,0);stripes(b,b.z,b.Z,18,PK[0]);if(b.z<5)band(NAVY,b,b.z,ground(b.cx,b.cy)+7,1.2)},
  tentroof(b,w){band(w.c?CREAM:PK[0],b,b.z,b.Z,0);stripes(b,b.z+3,b.Z,18,w.c?PK[0]:CREAM);band(0xe0a83a,b,b.z,b.z+3,1);tops(b,18,w.c?PK[0]:CREAM);if(b.z<100)chain(b,b.z-1,17)},
  ringb(b){band(PK[0],b,b.z,b.Z,0);band(CREAM,b,b.Z-4,b.Z,1);for(let i=0;i<6;i++)add(scene,'gem',PK[2],6,1,6,b.x+15+i%3*30,b.Z+.1,b.y+18+(i/3|0)*34)},
  drumb(b,w){const r=Math.min(b.X-b.x,b.Y-b.y)/2,l=b.X-b.x>b.Y-b.y;for(const k of[-1,1]){const x=b.cx+(l?k*(b.X-b.x)/4:0),y=b.cy+(l?0:k*(b.Y-b.y)/4),e=k>0?0:4;cyl(PK[(w.k+(k>0))%4],x,y,b.z,b.Z-e,r*.78);for(const z of[ground(x,y)+3,b.Z-e-4])cyl(CREAM,x,y,z,z+4,r*.82)}},
  fun(b){band(0x5a3f8a,b,b.z,b.Z,0);if(b.z<5)band(NAVY,b,b.z,10,1);for(let p=b.x+12,i=0;p+16<b.X;p+=30,i++)for(const y of[b.y-.6,b.Y])if(b.Z-Math.max(b.z,0)>50)q([0xff7fb0,0x4fd6c8,0xffc83a][i%3],p,y,34,p+16,y+.6,50);for(let p=b.y+12,i=0;p+16<b.Y;p+=30,i++)for(const x of[b.x-.6,b.X])if(b.Z-Math.max(b.z,0)>50)q([0x4fd6c8,0xffc83a,0xff7fb0][i%3],x,p,34,x+.6,p+16,50)},
  funroof(b){band(0x3a2a62,b,b.z,b.Z,0);band(0xff7fb0,b,b.z,b.z+3,1);chain(b,b.z+5,18);for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)q(0x4a377a,b.x+8+i*68,b.y+8+j*63,b.Z-.6,b.x+76+i*68,b.y+71+j*63,b.Z+.2)},
  mirror(b){band(0xe0a83a,b,b.z,b.Z,0);band(0x9fd0e4,b,ground(b.cx,b.cy)+7,b.Z-5,.6)},
  bfloor(b){band(0x2a3040,b,b.z,b.Z,0);for(let i=0;i<9;i++)for(let j=0;j<10;j++)if((i+j)%2)q(0x3b4358,b.x+i*30,b.y+j*29,b.Z-.6,b.x+i*30+30,b.y+j*29+29,b.Z+.15);band(PK[2],b,2,5,1)},
  broof(b){band(NAVY,b,b.z,b.Z,0);band(PK[2],b,b.z,b.z+4,1);tops(b,28,0x2f4270);chain(b,b.z-1,16);for(const y of[b.cy-70,b.cy,b.cy+70])q(glowing(0xffe6bc),b.x+30,y-3,b.z-1.5,b.X-30,y+3,b.z)},
  bumpr(b){band(0x23272d,b,b.z,b.Z-6,-1);band(PK[0],b,b.Z-8,b.Z,0);band(CREAM,b,b.z+7,b.z+10,.4)},
  bcar(b,w){const l=b.X-b.x>b.Y-b.y,c=PK[w.c%4],z=b.z;band(0x1c2027,b,z+2,z+10,0);band(c,b,z+9,z+18,-3);l?(q(c,b.x+4,b.y+4,z+18,b.x+15,b.Y-4,b.Z),q(0x15181d,b.x+15,b.y+6,z+17,b.X-16,b.Y-6,z+19),q(CREAM,b.X-14,b.y+4,z+18,b.X-4,b.Y-4,b.Z-4)):(q(c,b.x+4,b.y+4,z+18,b.X-4,b.y+15,b.Z),q(0x15181d,b.x+6,b.y+15,z+17,b.X-6,b.Y-16,z+19),q(CREAM,b.x+4,b.Y-14,z+18,b.X-4,b.Y-4,b.Z-4));cyl(0x9aa3ad,l?b.x+5:b.cx,l?b.cy:b.y+5,b.Z,b.Z+58,.8)},
  booth(b,w){const c=PK[w.c%4],f=w.s<0?b.X:b.x,s=b.cx<C?1:-1,F=s>0?b.X:b.x;band(c,b,b.z,30,0);band(CREAM,b,30,33,1.5);band(NAVY,b,33,b.Z-3,-3);band(c,b,b.Z-3,b.Z,1.500);for(let y=b.y+10;y<b.Y-6;y+=12)for(const z of[37,46])add(scene,'ball_',PK[(y+z+w.c|0)%4],3.6,3.6,3.6,F-s*1.5,z,y);for(let y=b.y+5;y<b.Y;y+=17)q(CREAM,F-.8,y,3,F+.8,y+8,28)},
  pawn(b,w){const c=PK[(w.c+1)%4],n=8,s=(b.Y-b.y)/n;for(let i=0;i<n;i++)q(i%2?CREAM:c,b.x,b.y+i*s,b.z,b.X,b.y+(i+1)*s,b.Z);const F=b.cx<C?b.X:b.x;for(let i=0;i<n;i++){q(i%2?CREAM:c,F-.6,b.y+i*s,b.z-6,F+.6,b.y+(i+1)*s,b.z);bulb(F,b.y+(i+.5)*s,b.z-7.500,i)}for(const y of[b.y+1,b.Y-4])q(CREAM,F-1.500,y,0,F+1.500,y+3,b.z)},
  plant(b,w){const g=w.b??ground(b.cx,b.cy);band(CREAM,b,g-5,b.Z-6,0);band(PK[1],b,b.Z-9,b.Z-5,1.2);for(let i=0,n=Math.max(5,(b.X-b.x)*(b.Y-b.y)/170|0);i<n;i++)add(scene,'ball_',[0x4f8a55,0x3f7548,0xff7fb0,0xffc83a][i%4],6+b.r()*4,5+b.r()*4,6+b.r()*4,b.x+6+b.r()*(b.X-b.x-12),b.Z-4,b.y+6+b.r()*(b.Y-b.y-12))},
  cart(b,w){const g=w.b??ground(b.cx,b.cy),c=PK[(w.c||0)%4];band(c,b,g+7,b.Z-3,-1);band(CREAM,b,b.Z-4,b.Z,1);for(const x of[b.x+1,b.X-1]){const m=cyl(0x23272d,x,b.cy,0,3,9);m.position.y=g+9;m.rotation.z=Math.PI/2}for(const[x,y]of[[b.x+2,b.y+2],[b.X-3,b.Y-3]])cyl(0xe0a83a,x,y,b.Z,b.Z+40,.9);const n=8;for(let i=0;i<n;i++)q(i%2?CREAM:c,b.x-6+i*(b.X-b.x+12)/n,b.y-6,b.Z+40,b.x-6+(i+1)*(b.X-b.x+12)/n,b.Y+6,b.Z+44)},
  pbench(b){const l=b.X-b.x>b.Y-b.y;for(let i=0;i<3;i++){const o=i/3;l?q(0xb98a5a,b.x,b.y+(b.Y-b.y)*o,b.Z-3,b.X,b.y+(b.Y-b.y)*(o+.28),b.Z):q(0xb98a5a,b.x+(b.X-b.x)*o,b.y,b.Z-3,b.x+(b.X-b.x)*(o+.28),b.Y,b.Z)}for(const f of[.1,.86])l?q(NAVY,b.x+(b.X-b.x)*f,b.y+1,0,b.x+(b.X-b.x)*f+3,b.Y-1,b.Z-3):q(NAVY,b.x+1,b.y+(b.Y-b.y)*f,0,b.X-1,b.y+(b.Y-b.y)*f+3,b.Z-3)},
  dropb(b){band(NAVY,b,b.z,b.Z,0);band(PK[2],b,b.Z-3,b.Z,1);chain(b,8,14)},
  drop(b){for(const x of[b.x,b.X-6])for(const y of[b.y,b.Y-6])q(CREAM,x,y,b.z,x+6,y+6,b.Z);band(NAVY,b,b.z,b.Z-4,-7);for(let z=b.z+30;z<b.Z-10;z+=36){band(PK[0],b,z,z+4,0);for(const s of[-1,1])bulb(b.cx+s*23,b.cy,z+20,z/36|0),bulb(b.cx,b.cy+s*23,z+20,z/36|0)}band(PK[2],b,190,214,16);chain({x:b.x-16,y:b.y-16,X:b.X+16,Y:b.Y+16},202,12);add(scene,'cone4',PK[0],70,44,70,b.cx,b.Z+20,b.cy);q(glowing(0xff5a78),b.cx-2,b.cy-2,b.Z+40,b.cx+2,b.cy+2,b.Z+56)},
  cup(b,w){const c=PK[(w.c+4)%4],g=ground(b.cx,b.cy);cyl(0x9aa3ad,b.cx,b.cy,b.z,g+3,34);for(let i=0;i<5;i++)cyl(i==3?CREAM:c,b.cx,b.cy,g+3+i*5.4,g+3+(i+1)*5.4,20+i*1.700);cyl(0x2a2430,b.cx,b.cy,b.Z-1.500,b.Z+.2,24);const m=add(scene,'tor',c,9,9,7,b.cx+31,g+17,b.cy);m.rotation.y=0},
  pot(b){const g=ground(b.cx,b.cy);cyl(PK[2],b.cx,b.cy,b.z,g+8,15);add(scene,'ball_',CREAM,20,19,20,b.cx,g+27,b.cy);cyl(PK[0],b.cx,b.cy,g+42,g+48,13);add(scene,'ball_',PK[2],6,6,6,b.cx,g+54,b.cy);const m=add(scene,'box',CREAM,24,6,6,b.cx+22,g+34,b.cy);m.rotation.z=.6;add(scene,'tor',CREAM,11,11,9,b.cx-22,g+28,b.cy)},
  ticket(b){band(PK[0],b,b.z,b.Z-8,0);stripes(b,0,b.Z-8,10,CREAM);band(PK[2],b,b.Z-10,b.Z-6,2);band(NAVY,b,b.Z-6,b.Z,4);for(const y of[b.y-.8,b.Y])q(glowing(0xffe2b0),b.x+14,y,30,b.X-14,y+.8,52);chain(b,b.Z-3,13,5);add(scene,'cone4',PK[0],84,34,84,b.cx,b.Z+17,b.cy)},
  // a wrecked car standing along its longer side
  auto(b,w){const l=b.X-b.x>b.Y-b.y,g=w.lo===undefined?ground(b.cx,b.cy):w.lo,c=[0xa83a2a,0x2f5f86,0xcfc9bc,0x5a6068][(w.c||0)%4],S=l?b.X-b.x:b.Y-b.y,W=l?b.Y-b.y:b.X-b.x,h=b.Z-g,o=l?b.x:b.y,p=l?b.y:b.x,f=(c,a,A,s,S_,z,Z)=>l?q(c,o+a,p+s,g+z,o+A,p+S_,g+Z):q(c,p+s,o+a,g+z,p+S_,o+A,g+Z);
   f(c,0,S,1,W-1,6,h*.6);f(0x1b222b,S*.2,S*.84,4,W-4,h*.6,h*.94);f(c,S*.27,S*.78,4.5,W-4.500,h*.9,h);for(const a of[S*.2,S*.5,S*.82])f(c,a,a+2.500,3.500,W-3.500,h*.6,h*.94);f(0x23272d,-1.500,1,3,W-3,7,12);f(0x23272d,S-1,S+1.500,3,W-3,7,12);
   for(const s of[5,W-13]){f(0xf0ead0,-.8,.6,s,s+8,h*.38,h*.52);f(0xb3261e,S-.6,S+.8,s,s+8,h*.38,h*.52)}
   for(const a of[S*.2,S*.8])for(const s of[1.500,W-1.500])for(const[c_,r,t]of[[0x15171b,8,5],[0x8d9298,3.600,5.800]]){const m=l?add(scene,'disc',c_,r,t,r,o+a,g+8,p+s):add(scene,'disc',c_,r,t,r,p+s,g+8,o+a);l?m.rotation.x=Math.PI/2:m.rotation.z=Math.PI/2}},
  canopy5(b){band(0xe4e0d6,b,b.z,b.Z,0);band(0xb23a2c,b,b.z+3,b.Z-3,1);for(let x=b.x+30;x<b.X-20;x+=60)for(const y of[b.y+40,b.Y-50])q(glowing(0xfff0cc),x,y,b.z-1,x+24,y+10,b.z+1)},
  pump(b){band(0xb23a2c,b,b.z,b.Z,0);band(0xe4e0d6,b,b.Z-20,b.Z-3,.6);q(0x1b222b,b.x-1,b.y+8,b.Z-17,b.X+1,b.Y-8,b.Z-7);band(0x8f8b84,b,b.z,ground(b.cx,b.cy)+5,5)},
  pylon(b){band(0x4c545f,b,b.z,b.Z,0);band(0x2b3038,b,b.z,b.z+22,4);band(0x2b3038,b,b.Z-14,b.Z+3,5);band(0xf2b21b,b,b.Z-22,b.Z-14,.8);for(const x of[b.x,b.X-10])for(const y of[b.y,b.Y-10])q(0x363c46,x-2,y-2,b.z,x+12,y+12,b.Z);band(glowing(0xff6a1a),b,62,66,.7);band(glowing(0xff6a1a),b,92,96,.7);q(0x7a3a1c,b.x+14,b.y-1.5,24,b.X-14,b.Y+1.500,54);q(0x7a3a1c,b.x-1.500,b.y+14,24,b.X+1.500,b.Y-14,54)},
  rod(b){const x=(b.x+b.X)/2,y=(b.y+b.Y)/2;band(0xdfe6f2,b,b.z,b.z+20,5);band(0x28345a,b,b.z+20,b.z+26,3);band(0xc4cede,b,b.z+26,b.Z-26,-4);for(const X of[b.x,b.X-9])for(const Y of[b.y,b.Y-9])q(0x28345a,X-1,Y-1,b.z,X+10,Y+10,b.Z-10);for(let z=b.z+44;z<b.Z-34;z+=30)band(glowing(0x5fe0ff),b,z,z+4,-2.5);band(0x28345a,b,b.Z-26,b.Z-18,4);band(0xe6b84a,b,b.Z-18,b.Z-12,2);band(0xdfe6f2,b,b.Z-12,b.Z,0);q(0xe6b84a,x-4,y-4,b.Z,x+4,y+4,b.Z+46);q(glowing(0x9af0ff),x-9,y-9,b.Z+46,x+9,y+9,b.Z+62)},
  shell(b){band(0x28345a,b,b.z-4,b.z+8,3);band(0xdfe6f2,b,b.z+8,b.Z-8,0);band(0xe6b84a,b,b.Z-8,b.Z-5,1.2);band(0xb8c3d8,b,b.Z-5,b.Z,0);band(glowing(0x5fe0ff),b,b.z+14,b.z+17,.7)},
  dais(b,w){band(0x59616d,b,b.z,b.Z-3,0);band(0x737d8a,b,b.Z-3,b.Z,1.500);band(glowing(0x35f0c0),b,b.Z-9,b.Z-6,.6);if(!w.s)for(let x=b.x+12;x<b.X-6;x+=24)for(let y=b.y+12;y<b.Y-6;y+=24)q(0x656e7a,x-9,y-9,b.Z-1,x+9,y+9,b.Z+.5)},
  conc(b,w){band(0x9d988f,b,b.z,b.Z,0);if(w.s)band(cur!=5?0xf2b21b:0xd9d5cb,b,b.Z-5,b.Z+.4,.5);for(let z=b.z+38;z<b.Z-10;z+=38)band(0x7f7a72,b,z,z+1.6,.3)},
  floor(b,w){band(0xa8a39a,b,b.z,b.Z,0);band(cur!=5?0xf2b21b:0x3f86b8,b,b.z+3,b.z+7,.6)},
  col(b,w){band(0xb3aea5,b,b.z,b.Z,0);if(w.lo===undefined)band(0x7f7a72,b,b.z,ground(b.cx,b.cy)+8,2)},
  brick(b,w){band(0x9a5238,b,b.z,b.Z,0);if(PBR&&PBR.ok)return;for(let z=b.z+9;z<b.Z-2;z+=10)band(0x7a3f2b,b,z,z+1.2,.4)},
  barrier(b){const l=b.X-b.x>b.Y-b.y;band(0xd9d4ca,b,b.z,b.Z,0);band(0xbdb8ae,b,b.z,b.z+14,3);for(let i=0,p=l?b.x:b.y,e=l?b.X:b.Y;p+14<e;p+=28,i++){const c=cur!=5?0xd8262c:0xf2b21b,h=cur!=5?13:9;l?q(c,p,b.y-.5,b.Z-h,p+14,b.Y+.5,b.Z-4):q(c,b.x-.5,p,b.Z-h,b.X+.5,p+14,b.Z-4)}},
  pipe(b){const l=b.X-b.x>b.Y-b.y,r=Math.min(b.X-b.x,b.Y-b.y)/2,h=(b.Z-Math.max(b.z,ground(b.cx,b.cy)))/2,m=add(scene,'disc',cur!=5?0xa9a49b:0xc9cdd0,r,l?b.X-b.x:b.Y-b.y,Math.max(h,10),b.cx,b.Z-h,b.cy);l?(m.rotation.z=Math.PI/2,m.scale.set(h,b.X-b.x,r)):(m.rotation.x=Math.PI/2,m.scale.set(r,b.Y-b.y,h));for(const e of[.02,.5,.98]){const p=m.clone();p.material=mat(cur!=5?0x7f7a72:0xb23a2c);l?(p.scale.set(h*1.04,6,r*1.04),p.position.x=b.x+(b.X-b.x)*e):(p.scale.set(r*1.04,6,h*1.04),p.position.z=b.y+(b.Y-b.y)*e);scene.add(p)}},
  steel(b){band(cur!=5?0xc4452c:0x6a7683,b,b.z,b.Z,0);band(cur!=5?0x8a2c1a:0x47515c,b,b.Z-4,b.Z+.3,1.5)},
  rail(b){const l=b.X-b.x>b.Y-b.y,c=cur==1?0x7a5a3a:cur!=5?0xf2b21b:0xb9c1c8;band(c,b,b.Z-4,b.Z,0);band(c,b,b.z+(b.Z-b.z)*.45,b.z+(b.Z-b.z)*.45+3,-1);for(let p=l?b.x:b.y,e=l?b.X:b.Y;p<e;p+=30)l?q(c,p,b.y,b.z,p+4,b.Y,b.Z):q(c,b.x,p,b.z,b.X,p+4,b.Z)},
  deck(b,w){const l=b.X-b.x>b.Y-b.y,wood=cur==1;band(wood?0x6b4c30:0x5c6470,b,b.z,b.Z-2,0);for(let p=l?b.x:b.y,e=l?b.X:b.Y,i=0;p<e-2;p+=wood?13:26,i++){const c=wood?[0xa57b4e,0x946c43,0xb58a5b][i%3]:cur!=5?[0x8b939c,0x7c848d][i%2]:[0x4b4f57,0x454950][i%2],s=wood?11.6:24.5;l?q(c,p,b.y-1,b.Z-2.5,Math.min(e,p+s),b.Y+1,b.Z):q(c,b.x-1,p,b.Z-2.5,b.X+1,Math.min(e,p+s),b.Z)}if(!wood)for(const y of[b.y,b.Y-6])q(cur!=5?0xc4452c:0x8f8b84,b.x,y,b.z-9,b.X,y+6,b.z);if(cur==5){for(let p=b.x+8;p<b.X-20;p+=52)q(0xf2b21b,p,b.cy-1.6,b.Z-1,Math.min(b.X,p+28),b.cy+1.6,b.Z+.3);for(const y of[b.y+9,b.Y-11])q(0xe8e4d8,b.x,y,b.Z-1,b.X,y+2,b.Z+.3)}},
  step(b,w){const c=[0xa8a39a,0x8d99a6,0xd3ab74,0x4a4860,0xa9a59b,0xa8a39a,0xd8cdb8,0x5a626e,0x5a626e][cur];band(c,b,b.z,b.Z,0);band(hex(c,1.16),b,b.Z-3,b.Z+.2,.8)},
  wstep(b){band(0x7a5a3a,b,b.z,b.Z,0);band(0xeaf1f8,b,b.Z-3,b.Z+.3,.8)},
  con(b,w){if(cur==5)return bus(b,w);const c=TH.cont[(w.c||0)%3],flat=w.lo!==undefined;const one=(z,Z,c)=>{q(c,b.x,b.y,z,b.X,b.Y,Z);if(flat)return;for(const[a,d]of[[z,z+4],[Z-4,Z+.4]])band(0x2c3036,b,a,d,1);const l=b.X-b.x>=b.Y-b.y;for(let p=(l?b.x:b.y)+9,e=l?b.X:b.Y;p<e-4;p+=13)l?q(hex(c,.72),p,b.y-1,z+4,p+4,b.Y+1,Z-4):q(hex(c,.72),b.x-1,p,z+4,b.X+1,p+4,Z-4)};
   if(w.st){const m=(ground(b.cx,b.cy)+b.Z)/2;one(b.z,m,c);one(m,b.Z,TH.cont[(w.c+1)%3])}else one(b.z,b.Z,c);if(w.snow)band(0xf4f8fc,b,b.Z-1,b.Z+3,1.5)},
  crate(b,w){const g=w.b??ground(b.cx,b.cy),big=b.X-b.x>50,c=big?0x6f7780:0xb9833f,d=big?0x4a5159:0x7a5528;band(c,b,Math.min(g-3,w.lo===undefined?b.z:g),b.Z,0);band(big?0xffc21a:d,b,b.Z-4,b.Z+.3,.7);band(d,b,g,g+4,.7);for(const x of[b.x,b.X-5])for(const y of[b.y,b.Y-5])q(d,x-.7,y-.7,g,x+5.7,y+5.7,b.Z);for(const f of[.36,.68])band(hex(c,.8),b,g+(b.Z-g)*f,g+(b.Z-g)*f+1.4,.3)},
  tin(b){const l=b.X-b.x>b.Y-b.y;band(0x7f98a8,b,b.z,b.Z,0);for(let p=(l?b.x:b.y)+5,e=l?b.X:b.Y;p<e-2;p+=11)l?q(0x68808f,p,b.y-.7,b.z,p+3,b.Y+.7,b.Z):q(0x68808f,b.x-.7,p,b.z,b.X+.7,p+3,b.Z)},
  tinroof(b){band(0xb5452f,b,b.z,b.Z,2);for(let p=b.x+8;p<b.X;p+=20)q(0x94361f,p,b.y-3,b.Z-1,p+4,b.Y+3,b.Z+1.2)},
  silo(b){const r=(b.X-b.x)/2;cyl(0xc3c8cc,b.cx,b.cy,b.z,b.Z,r);for(let z=ground(b.cx,b.cy)+30;z<b.Z;z+=36)cyl(0x9aa1a7,b.cx,b.cy,z,z+3,r+1.5);cur!=5||cyl(0xb23a2c,b.cx,b.cy,b.Z-46,b.Z-22,r+1);add(scene,'cone4',cur!=5?0xf2b21b:0x8f979e,r*2.1,cur!=5?40:20,r*2.1,b.cx,b.Z+(cur!=5?20:10),b.cy)},
  hull(b){q(0x8a2a22,b.x+6,b.y+4,b.z,b.X-6,b.Y-4,-14);band(0x1e2a3a,b,-14,b.Z-6,0);band(0xf0f0ea,b,b.Z-6,b.Z-1,1);for(let y=b.y+2,i=0;y<b.Y-3;y+=12,i++)q(i%2?0x9a7a52:0x8a6b45,b.x+2,y,b.Z-1,b.X-2,y+11,b.Z);for(const s of[-1,1]){const y=s<0?b.y:b.Y;for(let i=1;i<5;i++){const k=(b.X-b.x)/2*(1-i/5);q(i%2?0x1e2a3a:0x243246,b.cx-k,s<0?y-i*17:y+(i-1)*17,-40+i*9,b.cx+k,s<0?y-(i-1)*17:y+i*17,b.Z+i*4)}}for(let y=b.y+50;y<b.Y-30;y+=56)for(const x of[b.x-.6,b.X-1.4])q(0xffd98a,x,y,2,x+2,y+10,12)},
  hullrail(b){band(0xf0f0ea,b,b.Z-5,b.Z,1);band(0x1e2a3a,b,b.z,b.Z-5,0)},
  cabin(b){band(0xf0ede4,b,b.z,b.Z,0);band(0xc8322a,b,b.Z-9,b.Z-3,.6)},
  mast(b){cyl(0x8a6b45,b.cx,b.cy,b.z,b.Z,5);q(0x8a6b45,b.cx-52,b.cy-2,b.z+130,b.cx+52,b.cy+2,b.z+135);q(0xe8e2d2,b.cx-44,b.cy-1,b.z+70,b.cx+44,b.cy+1,b.z+130);q(0xc8322a,b.cx,b.cy-1,b.Z-16,b.cx+30,b.cy+1,b.Z)},
  log(b,w){for(let z=b.z,i=0;z<b.Z-1;z+=12,i++){const o=i%2?1.2:0;q([0x7d5736,0x6d4a2c,0x87603c][i%3],b.x-o,b.y-o,z,b.X+o,b.Y+o,Math.min(b.Z,z+11.4))}},
  snowroof(b){band(0x5a3d25,b,b.z,b.z+5,3);band(0xf3f8fd,b,b.z+5,b.Z,6);const w=b.X-b.x,h=b.Y-b.y;if(w>140)for(const[x,y]of[[b.x+w*.22,b.y+h*.25]])q(0x6b5a50,x,y,b.Z,x+18,y+18,b.Z+30),q(0xf3f8fd,x-2,y-2,b.Z+30,x+20,y+20,b.Z+34);for(let p=b.x+10;p<b.X-6;p+=23)for(const y of[b.y-6,b.Y+6]){const m=add(scene,'cone',0xcfe6f8,4,8+b.r()*10,4,p,b.z+1,y);m.rotation.x=Math.PI}},
  post(b){band(0x6b4c30,b,b.z,b.Z,0)},
  logs(b){const l=b.Y-b.y;for(const[o,z,c]of[[-9,9,0],[9,9,1],[0,25,2],[-1,38,0]]){const m=cyl([0x7d5736,0x87603c,0x6d4a2c][c],b.cx+o,b.cy,0,l,z>30?6:9);m.position.y=ground(b.cx,b.cy)+z;m.rotation.x=Math.PI/2}},
  pine(b,w){const g=b.z+5,s=w.s;cyl(0x5c4326,b.cx,b.cy,b.z,g+34,6);for(let k=0;k<4;k++){cone([0x2a5540,0x2f5d46,0x376a50,0x3f7659][k],b.cx,b.cy,g+(24+k*21)*s,(33-k*7)*s,38*s);cone(0xf4f9fd,b.cx,b.cy,g+(41+k*21)*s,(19-k*4)*s,22*s)}},
  rock(b,w){rocks(b,[0x8794a3,0x77848f,0x97a4b2],cur==1?0xf3f8fd:0)},
  mesa(b){rocks(b,[0xb5774a,0xc68a58,0xa4683e],0,1)},
  sand(b,w){const c=hex(TH.stone,.94+b.r()*.1);band(c,b,b.z,b.Z,0);if(!(PBR&&PBR.ok))for(let z=Math.max(b.z,-5)+20;z<b.Z-9;z+=21)band(hex(c,.78),b,z,z+1.6,.35);if(w.t)band(hex(c,1.12),b,b.Z-5,b.Z+.2,1.5)},
  sandroof(b){band(hex(TH.stone,.9),b,b.z,b.Z-4,0);band(hex(TH.stone,1.1),b,b.Z-4,b.Z,3)},
  colu(b,w){const r=(b.X-b.x)/2,g=w.lo??ground(b.cx,b.cy);cyl(0xd9b684,b.cx,b.cy,g-4,b.Z,r*.86);q(0xc49e68,b.x-3,b.y-3,g-4,b.X+3,b.Y+3,g+7);if(!w.br)q(0xe2c293,b.x-4,b.y-4,b.Z-9,b.X+4,b.Y+4,b.Z);for(const f of[.33,.66])cyl(0xb58e5a,b.cx,b.cy,g+(b.Z-g)*f,g+(b.Z-g)*f+2,r*.9)},
  sphinx(b){q(0xcfa36a,b.x,b.y,b.z,b.X,b.Y,b.Z-8);q(0xd9b07a,b.x+4,b.y+4,b.Z-8,b.X-4,b.Y-4,b.Z)},
  sphead(b){q(0xcfa36a,b.x+5,b.y+6,b.z,b.X-3,b.Y-6,b.Z);q(0x3f6fae,b.x+1,b.y+1,b.Z-32,b.X-11,b.Y-1,b.Z+3);q(0xe8b923,b.x,b.y,b.Z-8,b.X-9,b.Y,b.Z-3);for(const y of[b.cy-8,b.cy+4])for(const x of[b.x+3,b.X-4])q(0x231812,x,y,b.Z-17,x+2,y+5,b.Z-12)},
  obel(b){for(let i=0;i<5;i++){const k=i*1.7,z=b.z+(b.Z-20-b.z)*i/5;q(i%2?0xd3ab74:0xc99f66,b.x+k,b.y+k,z,b.X-k,b.Y-k,z+(b.Z-20-b.z)/5)}add(scene,'cone4',0xf0c23a,24,24,24,b.cx,b.Z-8,b.cy);q(0xb58e5a,b.x-8,b.y-8,b.z,b.X+8,b.Y+8,b.z+15)},
  fire(b){cyl(0x5a4030,b.cx,b.cy,b.z,b.Z-4,11);cyl(0x3a2a20,b.cx,b.cy,b.Z-6,b.Z,15);for(const[r,h,c]of[[11,34,0xff6a1a],[7,24,0xffc23a]])add(scene,'cone4',glowing(c),r*2,h,r*2,b.cx,b.Z+h/2-2,b.cy)},
  palm(b){const g=b.z+5,a=b.r()*6;for(let i=0;i<6;i++)cyl(i%2?0x8a6238:0x9a7044,b.cx+Math.sin(a)*i*i*.35,b.cy+Math.cos(a)*i*i*.35,g+i*16-5,g+i*16+13,6.5-i*.5);const x=b.cx+Math.sin(a)*9,y=b.cy+Math.cos(a)*9;for(let i=0;i<8;i++){const t=i*.785;for(let k=0;k<3;k++){const m=add(scene,'box',k%2?0x4f8a3a:0x3f7a32,25,2.4,10-k*2,x+Math.cos(t)*(9+k*17),g+96-k*k*5+(k?0:2),y-Math.sin(t)*(9+k*17));m.rotation.set(0,t,-.15-k*.32)}}for(let i=0;i<3;i++)add(scene,'ball_',0x6a4526,4,4,4,x+Math.cos(i*2)*6,g+90,y+Math.sin(i*2)*6)},
  cact(b){const g=b.z+5;cyl(0x3f7a3a,b.cx,b.cy,b.z,g+64,7);add(scene,'dome_',0x4a8a44,7,7,7,b.cx,g+64,b.cy);for(const s of[-1,1]){q(0x3f7a3a,b.cx-4,b.cy+(s>0?0:-20),g+26+s*5,b.cx+4,b.cy+(s>0?20:0),g+34+s*5);cyl(0x4a8a44,b.cx,b.cy+s*18,g+26+s*5,g+50+s*5,4.5)}},
  jar(b){const g=b.z+5;for(const[z,r]of[[0,10],[8,15],[20,16],[30,11],[35,8]])cyl([0xb5673a,0xc4753f,0xa85c32][(z/8|0)%3],b.cx,b.cy,g+z-3,g+Math.min(40,z+10),r)},
  tower(b,w){const c=[0x221c3a,0x1c2740,0x2c1c38,0x1b2a38][w.c%4],n=NEON[w.c%4],W_=b.X-b.x,H_=b.Y-b.y;band(c,b,b.z,b.Z,0);band(hex(c,1.7),b,0,14,3);band(hex(c,1.5),b,b.Z-8,b.Z,3);band(glowing(n),b,b.Z-14,b.Z-11,1.2);band(glowing(n),b,86,88,1);
   for(let z=108;z<b.Z-34;z+=34){for(let p=b.x+16;p+16<b.X;p+=34)for(const y of[b.y-.7,b.Y-.3])q(b.r()<.5?glowing([0xffd58a,0x9fd8ff,0xff9ad0][b.r()*3|0]):hex(c,.55),p,y,z,p+16,y+1,z+18);for(let p=b.y+16;p+16<b.Y;p+=34)for(const x of[b.x-.7,b.X-.3])q(b.r()<.5?glowing([0xffd58a,0x9fd8ff,0xff9ad0][b.r()*3|0]):hex(c,.55),x,p,z,x+1,p+16,z+18)}
   front(b,w);const t=WORDS[(w.k*3+w.c)%10];board(t,w.c+1,b.X+14,b.y+20,150,0,1.25);board(WORDS[(w.k*7+4)%10],w.c+2,b.x+20,b.Y+14,150,Math.PI/2,1.25);glows.push([b.cx,b.Y+30,n])},
  shop(b,w){const c=[0x3a2a52,0x24405a,0x4a2a4a,0x2a4a4e][w.c%4],n=NEON[w.c%4];band(c,b,b.z,b.Z,0);band(hex(c,1.6),b,b.Z-7,b.Z+.2,2);band(glowing(n),b,62,64.5,1);front(b,w);glows.push([b.cx,b.Y+20,n]);for(const[x,y]of[[b.x-3,b.y],[b.X-5,b.y],[b.x-3,b.Y-8],[b.X-5,b.Y-8]])q(hex(c,1.6),x,y,b.Z,x+8,y+8,b.Z+10)},
  shopw(b,w){const c=[0x3a2a52,0x24405a,0x4a2a4a,0x2a4a4e][w.c%4];band(c,b,b.z,b.Z,0);if(b.Z>50)band(glowing(NEON[w.c%4]),b,b.Z-7,b.Z-5,.8)},
  shoproof(b,w){band(0x4a4660,b,b.z,b.Z,0);band(glowing(NEON[(w.c+1)%4]),b,b.z+3,b.z+6,1);glows.push([b.cx,b.cy,NEON[(w.c+1)%4]]);q(glowing(0xffe2b0),b.cx-30,b.cy-4,b.z-1.5,b.cx+30,b.cy+4,b.z)},
  walk(b){band(0x3f3d56,b,b.z,b.Z,0);const l=b.X-b.x>b.Y-b.y;if(l)for(const y of[b.y-1,b.Y-1])q(glowing(0x2ff3e0),b.x,y,b.z+3,b.X,y+2,b.z+5);else for(const x of[b.x-1,b.X-1])q(glowing(0xff3ea5),x,b.y,b.z+3,x+2,b.Y,b.z+5);for(let p=(l?b.x:b.y)+20,e=l?b.X:b.Y;p<e;p+=40)l?q(0x57546f,p,b.y+3,b.Z-1,p+3,b.Y-3,b.Z+.2):q(0x57546f,b.x+3,p,b.Z-1,b.X-3,p+3,b.Z+.2)},
  nrail(b){band(glowing(0x2ff3e0),b,b.Z-3,b.Z,-1);for(let p=b.x;p<b.X;p+=34)q(0x6b6880,p,b.y,b.z,p+4,b.Y,b.Z);band(0x4a4764,b,b.z+4,b.z+13,-1.5)},
  truss(b){band(0x6b6880,b,b.z,b.Z,-2);for(let z=b.z+6;z<b.Z-6;z+=22)band(0x4a4764,b,z,z+5,0)},
  trusstop(b){for(const[x,y,X,Y]of[[b.x,b.y,b.X,b.y+10],[b.x,b.Y-10,b.X,b.Y],[b.x,b.y,b.x+10,b.Y],[b.X-10,b.y,b.X,b.Y]])q(0x57546f,x,y,b.z,X,Y,b.Z);band(0x2a2840,b,b.Z-3,b.Z,-4);for(let i=0;i<4;i++)q(glowing(NEON[i]),b.x+18+i*28,b.y-1,b.z+2,b.x+36+i*28,b.y+1,b.z+7),q(glowing(NEON[i]),b.x+18+i*28,b.Y-1,b.z+2,b.x+36+i*28,b.Y+1,b.z+7);for(let i=0;i<4;i++)board('데드로드'[i],i,b.cx-39+i*26,b.cy,b.Z+17,0,1)},
  stage(b){band(0x2a2840,b,b.z,b.Z,0);band(glowing(0xff3ea5),b,b.Z-6,b.Z-3,1);for(let i=0;i<4;i++)for(let j=0;j<4;j++)q((i+j)%2?0x4a4764:0x6a5aa0,b.x+i*30+1,b.y+j*30+1,b.Z-1,b.x+i*30+29,b.y+j*30+29,b.Z+.2);glows.push([b.cx,b.cy,0xff3ea5])},
  ac(b){band(0x8a8c9c,b,b.z,b.Z,0);cyl(0x34343f,b.cx,b.cy,b.Z-1,b.Z+1,13);for(let z=b.z+6;z<b.Z-6;z+=6)band(0x6c6e7e,b,z,z+2,.4)},
  stall(b,w){const c=[0xc4452c,0x2a7a8a,0xd9a53a,0x6a4aa0][w.c%4],g=w.b;band(0x7a5a3a,b,g-6,b.Z-3,-1);band(c,b,g+6,b.Z-8,0);band(0xe2c79a,b,b.Z-3,b.Z,2);for(let i=0;i<5;i++)add(scene,'ball_',[0xff7a3a,0xffd23e,0x7ad04a,0xff4a5a][(i+w.c)%4],4.5,4.5,4.5,b.x+12+i*16,b.Z+3,b.cy);for(const x of[b.x-1,b.X-3])for(const y of[b.y-18,b.Y+8])q(0x57546f,x,y,g-5,x+4,y+4,g+68)},
  awn(b,w){const c=[0xe4574c,0x2ab0b8,0xf2b21b,0x8a5cd8][w.c%4];for(let i=0;i<7;i++){const s=(b.X-b.x)/7;q(i%2?0xf4efe4:c,b.x+i*s,b.y,b.z,b.x+(i+1)*s,b.Y,b.Z);q(i%2?0xf4efe4:c,b.x+i*s,b.Y-1,b.z-7,b.x+(i+1)*s,b.Y+1,b.z)}for(let i=0;i<3;i++)add(scene,'ball_',glowing(0xffb04a),4.5,5.5,4.5,b.x+18+i*31,b.z-7,b.cy+18);glows.push([b.cx,b.cy,0xffa040])},
  van(b,w){const c=[0xd8d2c4,0x2a7a8a,0xc4452c,0xd9a53a][w.c%4],g=ground(b.cx,b.cy),l=b.X-b.x>b.Y-b.y;q(c,b.x,b.y,g+9,b.X,b.Y,b.Z);band(hex(c,.7),b,g+9,g+16,1);l?(q(0x1d2a3a,b.x-.6,b.y+5,g+32,b.x+24,b.Y-5,b.Z-5),q(0x1d2a3a,b.x+6,b.y-.6,g+34,b.x+30,b.Y+.6,b.Z-6),q(glowing(0xffe2a0),b.x-1,b.y+5,g+20,b.x+1,b.y+14,g+26),q(glowing(0xffe2a0),b.x-1,b.Y-14,g+20,b.x+1,b.Y-5,g+26)):(q(0x1d2a3a,b.x+5,b.y-.6,g+32,b.X-5,b.y+24,b.Z-5),q(0x1d2a3a,b.x-.6,b.y+6,g+34,b.X+.6,b.y+30,b.Z-6),q(glowing(0xffe2a0),b.x+5,b.y-1,g+20,b.x+14,b.y+1,g+26),q(glowing(0xffe2a0),b.X-14,b.y-1,g+20,b.X-5,b.y+1,g+26));for(const f of[.2,.8])for(const s of[0,1]){const m=l?cyl(0x16161c,b.x+(b.X-b.x)*f,s?b.Y-3:b.y+3,0,8,10):cyl(0x16161c,s?b.X-3:b.x+3,b.y+(b.Y-b.y)*f,0,8,10);m.position.y=g+10;l?m.rotation.x=Math.PI/2:m.rotation.z=Math.PI/2}},
  // --- train station
  slab(b){band(0x8f8d88,b,b.z,b.Z,0);for(let x=b.x+93;x<b.X-20;x+=124)q(glowing(0xeaf6ff),x-16,b.cy-3,b.z-1.4,x+16,b.cy+3,b.z)},
  tile(b){const s=b.y<C?b.Y:b.y;band(0x9a958c,b,b.z,b.Z,0);q(0xe6ebe6,b.x,s-.8,b.z,b.X,s+.8,b.Z-8);q(0x2f7f78,b.x,s-1.2,b.z+44,b.X,s+1.2,b.z+50)},
  plat(b,w){band(0xb9b4aa,b,b.z,b.Z-4,0);band(0xd2cdc2,b,b.Z-4,b.Z,1.2);if(b.Y-b.y<100)return;const l=b.cx<C;for(const x of b.X-b.x>100?[b.x+9,b.X-13]:[l?b.X-13:b.x+9])q(0xf2c21b,x,b.y+2,b.Z,x+4,b.Y-2,b.Z+.5);for(let y=b.y+40;y<b.Y;y+=40)q(0xa8a399,b.x+1,y,b.Z,b.X-1,y+1.2,b.Z+.25)},
  pstep(b){band(0xa9a59b,b,b.z,b.Z,0);band(0xd8d3c8,b,b.Z-3,b.Z+.2,.7);const l=b.X-b.x>b.Y-b.y;l?q(0xf2c21b,b.x+3,b.y+1,b.Z,b.X-3,b.y+3,b.Z+.5):q(0xf2c21b,b.x+1,b.y+3,b.Z,b.x+3,b.Y-3,b.Z+.5)},
  prail(b){const l=b.X-b.x>b.Y-b.y,c=0x2f5f5a;band(c,b,b.Z-3.5,b.Z,0);band(c,b,b.z+6,b.z+8,-1.5);for(let p=l?b.x:b.y,e=l?b.X:b.Y;p<e;p+=9)l?q(c,p,b.cy-.9,b.z,p+1.8,b.cy+.9,b.Z-2):q(c,b.cx-.9,p,b.z,b.cx+.9,p+1.8,b.Z-2);for(let p=l?b.x:b.y,e=l?b.X:b.Y;p<e;p+=54)l?q(c,p,b.y,b.z,p+4,b.Y,b.Z+3):q(c,b.x,p,b.z,b.X,p+4,b.Z+3)},
  ppost(b){cyl(0x2f5f5a,b.cx,b.cy,b.z,b.Z,3.6);q(0x24504c,b.x,b.y,b.z,b.X,b.Y,b.z+9);cyl(0xc9a24a,b.cx,b.cy,b.z+9,b.z+11,5);cyl(0xc9a24a,b.cx,b.cy,b.Z-13,b.Z-11,5);for(const s of[-1,1]){const m=add(scene,'box',0x2f5f5a,3,26,3,b.cx+s*10,b.Z-10,b.cy);m.rotation.z=s*-.85}},
  canopy(b){const l=b.Y-b.y>b.X-b.x;band(0x3f6f69,b,b.z+2,b.Z-2,0);band(0x2f5f5a,b,b.z,b.z+3,2);band(0xe9e4d6,b,b.Z-2,b.Z,-3);for(let p=(l?b.y:b.x)+14,e=l?b.Y:b.X;p<e;p+=28)l?q(0x35615c,b.x+2,p,b.z-2.5,b.X-2,p+3,b.z):q(0x35615c,p,b.y+2,b.z-2.5,p+3,b.Y-2,b.z);if(l)for(const x of[b.x+22,b.X-26])for(let y=b.y+24;y<b.Y-40;y+=76)q(glowing(0xfff0cc),x,y,b.z-2,x+4,y+44,b.z-.5);if(l)for(const y of[b.y+90,b.Y-90])hang(b.cx,y,b.z,b.cx<C?'1':'2')},
  bridge(b){band(0x35615c,b,b.z,b.Z-3,0);band(0x9c978c,b,b.Z-3,b.Z,1);for(let x=b.x+30;x<b.X;x+=60)q(0x86827a,x,b.y+2,b.Z,x+1.4,b.Y-2,b.Z+.25);for(let x=b.x+20;x<b.X-20;x+=88)q(glowing(0xffe2b0),x,b.cy-2,b.z-1.4,x+30,b.cy+2,b.z);for(const y of[b.y-1.4,b.Y-.6])q(0xc9a24a,b.x,y,b.z+3,b.X,y+2,b.z+5)},
  gallery(b){band(0xcfc6b2,b,b.z,b.Z-3,0);band(0x8a5a3a,b,b.Z-3,b.Z,1);const x=b.cx<C?b.x-1.2:b.X;q(0x7a4a30,x,b.y+62,b.z-26,x+1.2,b.Y-4,b.z-2);departures(x+(b.cx<C?-.8:2),(b.y+b.Y)/2+30,b.z-14,b.cx<C)},
  hcol(b){cyl(0xe6dcc4,b.cx,b.cy,b.z,b.Z,7);q(0xb79a5a,b.x,b.y,b.z,b.X,b.Y,b.z+10);q(0xb79a5a,b.x,b.y,b.Z-8,b.X,b.Y,b.Z)},
  stn(b,w){band(0xa8573f,b,b.z,b.Z,0);if(b.z<5&&b.Z>30)band(0x8f8a80,b,b.z,14,1.2);const H=b.Z-b.z;if(b.Z>200){band(0xe6dcc4,b,b.Z-14,b.Z,2.5);band(0xe6dcc4,b,132,138,1.6);const l=b.X-b.x>b.Y-b.y;if(b.z<100&&(l?b.X-b.x:b.Y-b.y)>48){const a=l?b.x:b.y,L=(l?b.X:b.Y)-a,n=Math.max(1,L/62|0);for(let i=0;i<n;i++){const p=a+(i+.5)*L/n;for(const s of[0,1]){const f=l?(s?b.Y-.4:b.y-.8):(s?b.X-.4:b.x-.8),g=(c,p0,p1,z0,z1,d)=>l?q(c,p0,f-d,z0,p1,f+1.2+d,z1):q(c,f-d,p0,z0,f+1.2+d,p1,z1);g(0xe6dcc4,p-17,p+17,148,212,.2);g(glowing(0xffdf9e),p-13,p+13,152,204,.5);g(0x5a4632,p-1,p+1,152,204,.9);g(0x5a4632,p-13,p+13,176,178,.9)}}}}else if(H>40)band(0xe6dcc4,b,b.Z-6,b.Z,1.6)},
  hallroof(b){band(0x3c5550,b,b.z,b.Z,0);band(0xe6dcc4,b,b.z,b.z+4,3);const big=b.X-b.x>400;if(!big)return;for(let i=1;i<6;i++)q(i%2?0x46635d:0x3c5550,b.x+i*14,b.y+i*22,b.Z+(i-1)*11,b.X-i*14,b.Y-i*22,b.Z+i*11);q(glowing(0xffe9bd),b.x+90,b.cy-18,b.Z+55,b.X-90,b.cy+18,b.Z+63);for(let x=b.x+80;x<b.X-60;x+=90)q(glowing(0xffe4b0),x,b.cy-5,b.z-3,x+50,b.cy+5,b.z-1)
   ;const s=b.cx<C?1:-1,y=s>0?b.Y+1:b.y-1;name('데드로드역',b.cx,y+s*3,b.Z+22,s>0?0:Math.PI,3.2)},
  clock(b){band(0xa8573f,b,b.z,b.Z-70,0);band(0x8f8a80,b,b.z,16,2);for(const z of[110,190,b.Z-74])band(0xe6dcc4,b,z,z+7,3);band(0xe6dcc4,b,b.Z-67,b.Z-6,1);band(0x3c5550,b,b.Z-6,b.Z,6);add(scene,'cone4',0x46635d,112,70,112,b.cx,b.Z+34,b.cy);add(scene,'ball_',0xf0c23a,5,5,5,b.cx,b.Z+72,b.cy);for(let k=0;k<4;k++){const a=k*Math.PI/2;face(b.cx+Math.sin(a)*40.2,b.cy+Math.cos(a)*40.2,b.Z-36,a,48)}},
  gate(b){band(0xd6d9da,b,b.z,b.Z-4,0);band(0x2f5f5a,b,b.Z-4,b.Z,1);for(const x of[b.x-.6,b.X-.6])q(glowing(0x6cf0a0),x,b.y+3,b.Z-13,x+1.2,b.Y-3,b.Z-8)},
  desk(b){band(0x7a4a30,b,b.z,b.Z-4,0);band(0xd8c39a,b,b.Z-4,b.Z,2)},
  bench(b){const l=b.X-b.x>b.Y-b.y,g=b.z<0?0:b.z;for(let i=0;i<4;i++){const o=(i+.5)/4;l?q(0xa8683c,b.x,b.y+(b.Y-b.y)*o-1.8,b.Z-3,b.X,b.y+(b.Y-b.y)*o+1.8,b.Z):q(0xa8683c,b.x+(b.X-b.x)*o-1.8,b.y,b.Z-3,b.x+(b.X-b.x)*o+1.8,b.Y,b.Z)}for(const f of[.12,.88])l?q(0x24302f,b.x+(b.X-b.x)*f-1.5,b.y+1,g,b.x+(b.X-b.x)*f+1.5,b.Y-1,b.Z-3):q(0x24302f,b.x+1,b.y+(b.Y-b.y)*f-1.5,g,b.X-1,b.y+(b.Y-b.y)*f+1.5,b.Z-3)},
  kiosk(b){band(0x2f5f5a,b,b.z,b.Z,0);band(0xe9e4d6,b,b.Z-9,b.Z-1,1.6);const g=Math.max(b.z,0);for(const y of[b.y-.7,b.Y-.5])q(glowing(0xffdca0),b.x+4,y,g+24,b.X-4,y+1.2,b.Z-12);for(const x of[b.x-.7,b.X-.5])q(glowing(0xffdca0),x,b.y+4,g+24,x+1.2,b.Y-4,b.Z-12)},
  chassis(b){band(0x2c3136,b,b.z+8,b.Z,0);q(0x1c2024,b.x+8,b.y+6,b.z+1,b.X-8,b.Y-6,b.z+9);const L=b.Y-b.y;for(const f of[.14,.26,.74,.86])for(const x of[b.x+7,b.X-7]){const m=cyl(0x565c62,x,b.y+L*f,0,5,8.5);m.position.y=8.5;m.rotation.z=Math.PI/2}for(const y of[b.y-7,b.Y])q(0x1c2024,b.cx-3,y,14,b.cx+3,y+7,20)},
  car(b){const c=0xe8e2d2,d=0x23665f;for(const[z,Z,k]of[[36,60,d],[60,63,0xf0b93a],[63,102,c]]){const a=Math.max(z,b.z),e=Math.min(Z,b.Z);if(e>a)band(k,b,a,e,z==60?.5:0)}},
  carend(b){band(0x23665f,b,b.z,b.Z,0)},
  carroof(b){band(0x8b9498,b,b.z,b.Z,0);band(0x6f787c,b,b.z,b.z+3,1.2);for(let y=b.y+20;y<b.Y-14;y+=34)q(0x7c858a,b.x+4,y,b.Z,b.X-4,y+2,b.Z+.8);for(const y of[b.y+34,b.Y-60])q(0x9aa3a7,b.cx-14,y,b.Z-2,b.cx+14,y+26,b.Z+.6);q(glowing(0xfff2d0),b.cx-2,b.y+14,b.z-1.2,b.cx+2,b.Y-14,b.z)},
  seat(b){band(0x2f5f8a,b,b.z+7,b.Z,0);band(0x24302f,b,b.z,b.z+7,-1)},
  loco(b,w){const o=w.old,c=o?0x22262b:0xc4452c,W_=b.X-b.x;q(0x1c2024,b.x+6,b.y,6,b.X-6,b.Y,22);for(let i=0,n=o?5:4;i<n;i++)for(const x of[b.x+4,b.X-4]){const m=cyl(o?0xb5342a:0x565c62,x,b.y+16+(b.Y-b.y-32)*i/(n-1),0,5,o?13:9);m.position.y=o?13:9;m.rotation.z=Math.PI/2}
   if(o){const m=cyl(c,b.cx,b.cy,0,(b.Y-b.y)*.68,25);m.position.set(b.cx,58,b.y+(b.Y-b.y)*.34);m.rotation.x=Math.PI/2;for(const f of[.05,.25,.45,.62]){const r=cyl(0xc9a24a,b.cx,b.cy,0,2.4,25.8);r.position.set(b.cx,58,b.y+(b.Y-b.y)*f);r.rotation.x=Math.PI/2}q(c,b.x,b.Y-52,22,b.X,b.Y,b.Z-6);q(0x3a4046,b.x-3,b.Y-56,b.Z-6,b.X+3,b.Y+2,b.Z);cyl(c,b.cx,b.y+20,80,b.Z+22,8);cyl(0xc9a24a,b.cx,b.y+20,b.Z+18,b.Z+24,10);add(scene,'ball_',0xc9a24a,10,9,10,b.cx,84,b.y+62);q(glowing(0xffe9b0),b.cx-6,b.y-3,76,b.cx+6,b.y-1,88)}
   else{band(c,b,22,b.Z-8,0);band(0xf0e8d6,b,46,54,.6);band(0x8b9498,b,b.Z-8,b.Z,-3);for(const y of[b.y-.8,b.Y-.4]){q(0x1b2a36,b.x+7,y,64,b.X-7,y+1.2,88);for(const x of[b.x+8,b.X-18])q(glowing(0xfff0c8),x,y-.4,34,x+10,y+1.6,42)}for(const x of[b.x-.6,b.X-.6])for(let y=b.y+12;y<b.Y-20;y+=30)q(0x1b2a36,x,y,64,x+1.2,y+18,84)}},
  coal(b){band(0x22262b,b,14,b.Z-8,0);for(let i=0;i<14;i++)add(scene,'ball_',0x15171a,8+b.r()*6,6,8+b.r()*6,b.x+8+b.r()*50,b.Z-6,b.y+8+b.r()*44)},
  sleepers(b){const l=b.X-b.x>b.Y-b.y,g=ground(b.cx,b.cy);for(let k=0,z=g-3;z<b.Z-2;k++,z+=11)for(let i=0;i<3;i++){const o=(b.r()-.5)*4,t=(l?b.Y-b.y:b.X-b.x)/3;l?q([0x5b4634,0x6a5240][(i+k)%2],b.x+o,b.y+i*t+.6,z,b.X+o,b.y+(i+1)*t-.6,Math.min(b.Z,z+10)):q([0x5b4634,0x6a5240][(i+k)%2],b.x+i*t+.6,b.y+o,z,b.x+(i+1)*t-.6,b.Y+o,Math.min(b.Z,z+10))}},
  relay(b){band(0xaeb4b2,b,b.z,b.Z,0);band(0x8a908e,b,b.Z-4,b.Z,2);q(0xf2c21b,b.cx-5,b.y-.6,20,b.cx+5,b.y,30)},
  log2(b){band(0xe9e4d6,b,b.z,b.Z,0);if(b.Z<115)band(0x2f5f5a,b,b.z,b.Z-3,.6)},
  shelter(b){for(let x=b.x;x<b.X;x+=36)q(0x2f5f5a,x,b.y,b.z,x+4,b.Y,b.Z);band(0x9cc0c8,b,12,b.Z-8,-2)},
  planter(b){band(0x9d988f,b,b.z,b.Z-4,0);band(0x5a4632,b,b.Z-4,b.Z,-3);for(let i=0;i<16;i++)add(scene,'ball_',[0x4f7f45,0x5f9150,0x3f6f3c,0xd8686a][i%4],9+b.r()*6,8+b.r()*7,9+b.r()*6,b.x+8+b.r()*(b.X-b.x-16),b.Z+4,b.y+8+b.r()*(b.Y-b.y-16))},
  vend(b,w){const g=w.lo??ground(b.cx,b.cy),c=NEON[w.k%4];band([0xc4305a,0x1f6a8a,0xb8902a,0x5a3aa0][w.k%4],b,g-3,b.Z,0);for(const y of[b.y-.6,b.Y-.4])q(glowing(0xd8f4ff),b.x+4,y,g+24,b.X-4,y+1,b.Z-7);for(let i=0;i<3;i++)for(const y of[b.y-1,b.Y])q([0xff5a4a,0x3fae5a,0xffc21a][i],b.x+5.5+i*5.5,y,g+28,b.x+9.5+i*5.5,y+1,g+38)}};
 // street front of the market blocks: shutters, windows, a sign band
 function front(b,w){const c=NEON[(w.c+1)%4];for(let p=b.x+14,i=w.k;p+44<=b.X;p+=56,i++)for(const y of[b.y-1,b.Y-.2]){q(i%3?glowing([0xffd9a0,0xa8e6ff][i%2]):0x6c6a80,p,y,12,p+42,y+1.2,48);q(0x14121e,p+19,y-.2,12,p+22,y+1.4,48);q(glowing(NEON[i%4]),p,y,52,p+42,y+1.4,57)}for(let p=b.y+14,i=w.k+1;p+44<=b.Y;p+=56,i++)for(const x of[b.x-1,b.X-.2]){q(i%3?glowing([0xffd9a0,0xa8e6ff][i%2]):0x6c6a80,x,p,12,x+1.2,p+42,48);q(glowing(NEON[i%4]),x,p,52,x+1.4,p+42,57)}}
 function rocks(b,cs,cap,mesa){const w=b.X-b.x,h=b.Y-b.y,n=mesa?Math.max(2,Math.round((b.Z-b.z)/34)):3;for(let i=0;i<n;i++){const z=b.z+(b.Z-b.z)*i/n,Z=b.z+(b.Z-b.z)*(i+1)/n,k=mesa?1.05-.04*i-(i%2)*.04:1.12-.13*i,m=q(cs[i%3],b.cx-w*k/2,b.cy-h*k/2,z,b.cx+w*k/2,b.cy+h*k/2,Z+(i<n-1?3:0));m.rotation.y=(b.r()-.5)*(mesa?.06:.22)}
  for(let i=0;i<4;i++){const s=.3+b.r()*.3,x=i%2?b.x:b.X,y=i>1?b.y:b.Y,m=add(scene,'ball_',cs[i%3],w*s*.6+8,(b.Z-b.z)*(.2+b.r()*.25)+4,h*s*.6+8,x,ground(x,y),y);m.rotation.y=b.r()*3}if(cap)q(cap,b.cx-w*.42,b.cy-h*.42,b.Z-1,b.cx+w*.42,b.cy+h*.42,b.Z+4)}
 /* signs of the station */
 const pic_={};function plate(k,w,h,f){if(!pic_[k]){const e=document.createElement('canvas');e.width=w;e.height=h;f(e.getContext('2d'),w,h);const t=new T.CanvasTexture(e);t.anisotropy=4;pic_[k]=new T.MeshBasicMaterial({map:t,side:T.DoubleSide})}return pic_[k]}
 const F_='"Black Han Sans",system-ui';
 function flat(mt,x,y,z,ry,w,h){const m=new T.Mesh(new T.PlaneGeometry(w,h),mt);m.position.set(x,z,y);m.rotation.y=ry;m.userData.keep=true;scene.add(m)}
 function hang(x,y,z,n){const m=plate('h'+n,256,72,(c,w,h)=>{c.fillStyle='#123f3a';c.fillRect(0,0,w,h);c.fillStyle='#f2c21b';c.fillRect(0,0,64,h);c.textBaseline='middle';c.textAlign='center';c.font='54px '+F_;c.fillStyle='#123f3a';c.fillText(n,32,h/2+3);c.fillStyle='#fff';c.font='34px '+F_;c.fillText(n=='1'?'도심 방면':'항구 방면',160,h/2+2)});for(const s of[0,Math.PI])flat(m,x,y+(s?-1:1)*1.2,z-13,s,62,17.4);for(const o of[-24,24])q(0x24302f,x+o-.7,y-.7,z-6,x+o+.7,y+.7,z);q(0x0e2f2b,x-31.500,y-1,z-22,x+31.500,y+1,z-4)}
 function name(t,x,y,z,ry,s){const m=plate('n'+t,640,128,(c,w,h)=>{c.fillStyle='#0f3733';c.fillRect(0,0,w,h);c.strokeStyle='#d9b45a';c.lineWidth=8;c.strokeRect(6,6,w-12,h-12);c.textAlign='center';c.textBaseline='middle';c.font='88px '+F_;c.fillStyle='#fff6dc';c.shadowColor='#ffcf70';c.shadowBlur=18;c.fillText(t,w/2,h/2+5)});flat(m,x,y,z,ry,60*s,12*s);q(0x24302f,x-30*s,y-(ry?-.6:2.6),z-6*s,x+30*s,y+(ry?2.6:-.6),z+6*s)}
 function departures(x,y,z,left){const m=plate('d',512,150,(c,w,h)=>{c.fillStyle='#0b1110';c.fillRect(0,0,w,h);c.font='25px '+F_;c.textBaseline='middle';[['06:10','서울','3','#ffb52e'],['06:24','부산','2','#ffb52e'],['06:31','끝없는 길','1','#ff5a3c'],['06:45','돌아오는 열차 없음','-','#7f8a86']].forEach((r,i)=>{c.fillStyle=r[3];const Y=22+i*35.500;c.fillText(r[0],16,Y);c.fillText(r[1],130,Y);c.fillText(r[2],470,Y)})});flat(m,x,y,z,left?-Math.PI/2:Math.PI/2,170,24)}
 function face(x,y,z,ry,s){const m=plate('c',256,256,(c,w)=>{c.fillStyle='#fff3d0';c.beginPath();c.arc(128,128,124,0,7);c.fill();c.lineWidth=12;c.strokeStyle='#3a2a18';c.stroke();for(let i=0;i<12;i++){c.save();c.translate(128,128);c.rotate(i*Math.PI/6);c.fillStyle='#2a2018';c.fillRect(-4,-110,8,i%3?14:26);c.restore()}for(const[a,l,t]of[[Math.PI*2*(6.2/12),58,13],[Math.PI*2*.17,90,8]]){c.save();c.translate(128,128);c.rotate(a);c.fillStyle='#1c1612';c.fillRect(-t/2,-l,t,l+14);c.restore()}c.globalCompositeOperation='destination-in';c.beginPath();c.arc(128,128,126,0,7);c.fill()});m.transparent=true;flat(m,x,y,z,ry,s,s)}
 // rails, sleepers, overhead line, signals: nothing here collides
 function tracks(){const T_=[[-229,0,M],[-33,0,M],[33,0,M],[229,0,M]],one=(u,a,e)=>{for(const o of[-15,15]){q(0x6d5a50,C+u+o-1.6,a,.6,C+u+o+1.6,e,3.4);q(0xc9ced2,C+u+o-1,a,3.4,C+u+o+1,e,4.2)}for(let y=a+6;y<e;y+=20)q([0x6b655d,0x746e65][(y/20|0)%2],C+u-24,y,-1,C+u+24,y+8,1.6)};for(const t of T_)one(...t);one(-567,C+560,C+1090);one(567,C-1090,C-560);
  for(const v of[-1120,-880,-700,-265,265,700,880,1120])for(const s of[-1,1]){const x=C+s*105;q(0x7d8a8a,x-3,C+v-3,-2,x+3,C+v+3,196);q(0x7d8a8a,s>0?C-2:x,C+v-2,184,s>0?x:C+2,C+v+2,188);q(0x7d8a8a,Math.min(x,C+s*250),C+v-1.500,176,Math.max(x,C+s*250),C+v+1.500,179)}for(const u of[-229,-33,33,229])for(const[z,t]of[[170,.7],[184,.5]])q(0x2a2f33,C+u-t,0,z,C+u+t,M,z+t);
  for(const s of[-1,1])for(const v of[-745,745]){const x=C+s*82,y=C+v*1;q(0x24302f,x-2,y-2,-2,x+2,y+2,70);q(0x15191a,x-7,y-4,52,x+7,y+4,82)}}
 const wall=w=>LOOK[w.m](box3(w),w);
 // a map that lives in a file of its own
 const more=(i,f)=>{const o=f({B,stairs,run,ss,band,q,cyl,glowing});DEF[i]=o.def;Object.assign(LOOK,o.look)};
 /* border and far scenery */
 function around(){if(TH===TRACK){RACE.scenery(q,glowing);return}if(TH===ARENA){(training&&RANGE?RANGE:RAID).scenery(q,glowing);return}const r=seeded(31+mapIx()),i=mapIx(),ring=(n,f)=>{for(let k=0;k<n;k++){const a=k/n*6.283;f(C+Math.cos(a)*1900,C+Math.sin(a)*1900,k)}},edge=(s,f)=>{for(let p=0;p<M;p+=s)for(const[x,y,w,h]of[[p,-10,s,10],[p,M,s,10],[-10,p,10,s],[M,p,10,s]])f(x,y,w,h,p/s|0)};
  if(i==0){edge(80,(x,y,w,h,k)=>q(k%2?0x3f6f9f:0xf2b21b,x+1,y+1,0,x+w-1,y+h-1,74));crane(500,-90,-1);crane(M+90,900,3);crane(1400,M+90,1.6);crane(-90,1500,.3);ring(40,(x,y,k)=>{const h=200+r()*350;add(scene,'box',[0x8a7288,0x74657e,0x9a8290][k%3],90+r()*80,h,90,x,h/2,y).userData.win=true});for(let k=0;k<44;k++){const x=60+r()*(M-120),y=60+r()*(M-120);if(blocked(x,y,14))continue;const g=ground(x,y);add(scene,'cone4',0xff6a13,9,19,9,x,g+10,y);q(0x222222,x-7,y-7,g-1,x+7,y+7,g+1.6);add(scene,'disc',0xffffff,3.1,4,3.1,x,g+10,y)}}
  if(i==1){edge(60,(x,y,w,h)=>{const s=30+r()*46;q([0x8794a3,0x97a4b2,0x77848f][r()*3|0],x-8,y-8,-5,x+w+8,y+h+8,s+34);q(0xf3f8fd,x-6,y-6,s+34,x+w+6,y+h+6,s+42)});ring(26,(x,y,k)=>{const h=380+r()*420,w=560+r()*300;add(scene,'cone',0x8ea3b8,w,h,w,x,h/2-10,y);add(scene,'cone',0xf6fafd,w*.52,h*.52,w*.52,x,h*.745-10,y)});crane(M+90,520,3);crane(-90,1880,.2)}
  if(i==2){edge(100,(x,y,w,h)=>{const s=54+r()*46;q(hex(TH.stone,.88+r()*.2),x-6,y-6,-5,x+w+6,y+h+6,s);if(r()<.4)q(hex(TH.stone,1.08),x+w*.2-6,y+h*.2-6,s,x+w*.7,y+h*.7,s+18)});ring(18,(x,y,k)=>{const h=150+r()*170;add(scene,'ball',[0xdcb673,0xcfa560][k%2],420,h,330,x,-20,y)});for(const[x,y]of[[-500,500],[M+650,1600],[900,-760]]){add(scene,'cone4',0xc99a5a,900,520,900,x,250,y)}}
  if(i==3){edge(100,(x,y,w,h,k)=>{q(0x1c1a2a,x,y,-2,x+w,y+h,96);q(glowing(NEON[k%4]),x+(w>20?4:-.8),y+(h>20?4:-.8),78,x+w-(w>20?4:-.8),y+h-(h>20?4:-.8),81)});ring(44,(x,y,k)=>{const h=320+r()*620;add(scene,'box',[0x2c2444,0x232a48,0x36264a][k%3],100+r()*90,h,110,x,h/2,y).userData.win=true})}
  if(i==4){tracks();edge(100,(x,y,w,h,k)=>{const tr=w>20&&x>C-300&&x<C+280;if(tr)return;q(0x9a5a44,x,y,-2,x+w,y+h,70);q(0xe6dcc4,x-1,y-1,70,x+w+1,y+h+1,76)});
   for(const s of[-1,1]){const y=s<0?-8:M+8,Y=s<0?-70:M+70,a=Math.min(y,Y),e=Math.max(y,Y);q(0x8f8a80,C-300,a,-2,C-262,e,190);q(0x8f8a80,C+262,a,-2,C+300,e,190);q(0x8f8a80,C-196,a,-2,C-66,e,190);q(0x8f8a80,C+66,a,-2,C+196,e,190);q(0x8f8a80,C-300,a,128,C+300,e,240);q(0xb8b2a4,C-310,a-4,240,C+310,e+4,252);q(0x070a0c,C-262,s<0?Y:Y-2,-2,C+262,s<0?Y+2:Y,130);add(scene,'ball',0x6d7f62,1700,520,800,C,-10,s<0?-760:M+760)}
   ring(34,(x,y,k)=>{if(Math.abs(x-C)<520)return;const h=130+r()*330;add(scene,'box',[0x7d8f96,0x8c9a9c,0x9c9a92][k%3],100+r()*110,h,120,x,h/2,y).userData.win=true});crane(M+90,1900,2.6);crane(-90,480,.2)}
  if(i==5){edge(80,(x,y,w,h,k)=>{q(k%2?0x77808a:0x6d7680,x,y,-2,x+w,y+h,70);q(0x9fc3d4,x+(w>20?3:3),y+(h>20?3:3),70,x+w-3,y+h-3,92);if(k%4==0)q(0x4a525b,x-2,y-2,-2,x+(w>20?6:12),y+(h>20?6:12),98)});
   // the flyovers that still stand, their lamps, and the green signs over the road
   const lamp=(x,y,z,s)=>{cyl(0x59616b,x,y,z,z+120,2);add(scene,'box',0x59616b,30,2.5,3,x+s*14,z+119,y);add(scene,'box',glowing(0xffc070),13,2,5,x+s*24,z+117,y)};
   for(const s of[-1,1]){const y=s<0?-330:M+330;q(0x8f8b84,-1500,y-70,176,M+1500,y+70,200);q(0x4b4f57,-1500,y-62,200,M+1500,y+62,202);for(const e of[-70,62])q(0xaaa59c,-1500,y+e,200,M+1500,y+e+8,222);for(let x=-1300;x<M+1400;x+=290){q(0x9d988f,x-18,y-34,-20,x+18,y+34,176);q(0x9d988f,x-26,y-62,158,x+26,y+62,176);lamp(x,y+s*60,200,1)}
    for(let k=0;k<9;k++){const x=-900+r()*(M+1800),z=y-40+r()*50,c=[0xb5452f,0x2f6f8f,0xd9d5cb,0x4f7a4a][r()*4|0];q(c,x,z,206,x+74,z+30,222);q(0x1d2731,x+16,z+2,222,x+56,z+28,236)}}
   for(const s of[-1,1]){const x=s<0?-40:M+40;for(const y of[C-150,C+150])q(0x59616b,x-5,y-5,0,x+5,y+5,190);q(0x59616b,x-5,C-150,176,x+5,C+150,186);for(const d of[-72,72])q(0x1f7a4d,x-7,C+d-60,140,x+7,C+d+60,212),q(0xe8e4d8,x-7.600,C+d-46,190,x+7.600,C+d+18,197),q(0xe8e4d8,x-7.600,C+d-46,170,x+7.600,C+d+40,176),q(0xe8e4d8,x-7.600,C+d+30,152,x+7.600,C+d+46,164)}
   ring(40,(x,y,k)=>{const h=200+r()*350;add(scene,'box',[0x8a7288,0x74657e,0x9a8290][k%3],90+r()*80,h,90,x,h/2,y).userData.win=true});for(let k=0;k<30;k++){const x=60+r()*(M-120),y=60+r()*(M-120);if(blocked(x,y,14))continue;const g=ground(x,y),n=1+r()*3|0;for(let j=0;j<n;j++){add(scene,'disc',0x1a1c20,9,5,9,x,g+2.5+j*5.200,y);add(scene,'disc',0x3a3e45,4.5,5.2,4.5,x,g+2.5+j*5.200,y)}}}
  if(i==6){edge(80,(x,y,w,h,k)=>{q([PK[0],CREAM][k%2],x,y,-2,x+w,y+h,66);q(NAVY,x-1,y-1,66,x+w+1,y+h+1,71);if(k%2)bulb(x+w/2,y+h/2,76,k>>1)});
   ring(38,(x,y,k)=>{const h=140+r()*300;add(scene,'box',[0x2c3f5e,0x344a6a,0x283852][k%3],90+r()*100,h,100,x,h/2,y).userData.win=true});
   // coaster: rails, ties and bulbs along the curve
   {const n=220,A=new T.Vector3(),E_=new T.Vector3(),at=(t,o,z,v)=>{const[x,y]=coast(t),p=coast(t+.0005),d=D(p[0]-x,p[1]-y);return v.set(x-(p[1]-y)/d*o,coast(t)[2]+z,y+(p[0]-x)/d*o)};for(let k=0;k<n;k++){for(const o of[-9,9])beam(scene,PK[0],at(k/n,o,0,A).clone(),at((k+1)/n,o,0,E_).clone(),3);beam(scene,NAVY,at(k/n,0,-7,A).clone(),at((k+1)/n,0,-7,E_).clone(),5);beam(scene,CREAM,at(k/n,-11,-1,A).clone(),at(k/n,11,-1,E_).clone(),2);if(k%3==0){at(k/n,-13,2,A);bulb(A.x,A.z,A.y,k/3|0)}}}
   // light chains over the midway and around the carousel
   const line=(x0,y0,z0,x1,y1,z1,n,sag)=>{let p=null;for(let k=0;k<=n;k++){const t=k/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t,z=z0+(z1-z0)*t-sag*4*t*(1-t),v=new T.Vector3(x,z,y);if(p)beam(scene,NAVY,p,v,.7);p=v;if(k&&k<n)bulb(x,y,z-2.500,k)}};
   for(const s of[-1,1]){for(let k=0;k<4;k++){const y=C+s*(913-k*128);line(C-124,y,96,C+124,y,96,12,16)}for(const x of[-124,124]){for(let k=0;k<4;k++){const y=C+s*(913-k*128);cyl(NAVY,C+x,y,60,98,1.600)}line(C+x,C+s*529,96,C+Math.sign(x)*70,C+s*78,112,18,22)}}
   for(let k=0;k<4;k++){const a=.785+k*1.571,x=C+Math.cos(a)*330,y=C+Math.sin(a)*190;if(!blocked(x,y,8)){cyl(NAVY,x,y,-60,132,2.500);line(x,y,130,C+Math.cos(a)*82,C+Math.sin(a)*82,112,14,14)}}}
  if(HF)for(const[x,y,R_,z]of waters){const m=new T.Mesh(new T.CircleGeometry(R_,40),PBR&&PBR.ok?PBR.water():new T.MeshPhongMaterial({color:0x2f9fb0,transparent:true,opacity:.78,shininess:60,specular:0x556677}));m.userData.water=true;m.rotation.x=-Math.PI/2;m.position.set(x,z,y);m.userData.baked=true;scene.add(m);for(let k=0;k<26;k++){const a=r()*6.283,d=88+r()*24,X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d;add(scene,'cone4',k%2?0x5f9a3a:0x4a8030,5,22+r()*18,5,X,ground(X,Y)+11,Y)}}}
 /* ground texture: roads, ice, paving */
 function paint(x){const i=mapIx();x.setLineDash([]);if(training&&RANGE&&RANGE.on){RANGE.floor(x);return}if(!HF)return;if(TH===TRACK){RACE.floor(x);return}if(TH===ARENA){RAID.floor(x);return}
  if(i==0){x.fillStyle='#5a4028a0';x.beginPath();x.ellipse(C,C,390,280,0,0,7);x.fill();x.fillStyle='#9a958c';for(const[a,b,w,h]of[[980,310,520,340],[900,1750,520,340],[180,230,340,240],[1880,1930,340,240]])x.fillRect(a,b,w,h);x.strokeStyle='#6f6a62';x.lineWidth=2;for(const[a,b]of[[980,310],[900,1750]])for(let k=0;k<=520;k+=65){x.beginPath();x.moveTo(a+k,b);x.lineTo(a+k,b+340);x.stroke()}}
  if(i==5){   const rd=(a,b,w,h,n)=>{const v=h>w;x.fillStyle='#8f887c';x.fillRect(a-(v?9:0),b-(v?0:9),w+(v?18:0),h+(v?0:18));x.fillStyle='#46474c';x.fillRect(a,b,w,h);const L=(o,c,t,d)=>{x.fillStyle=c;for(let p=0;p<(v?h:w);p+=d?74:1e5)v?x.fillRect(a+o-t/2,b+p,t,d||h):x.fillRect(a+p,b+o-t/2,d||w,t)},s=v?w:h;L(7,'#e8e4d8',3);L(s-7,'#e8e4d8',3);if(n>2){L(s/2-4,'#f2b21b',3);L(s/2+4,'#f2b21b',3);L(s/4,'#e8e4d8',3,40);L(s*.75,'#e8e4d8',3,40)}else L(s/2,'#f2b21b',4,40)};
   rd(C-46,0,92,C-560,2);rd(C-46,C+560,92,C-560,2);rd(640,640,64,C-640,2);rd(M-704,C,64,560,2);rd(0,C-105,M,210,4);
   for(const s of[1,-1])for(const o of[545,400])for(let k=0;k<6;k++){x.fillStyle='#e8e4d8';x.fillRect(C-s*o-23,C-98+k*34,46,20)}
   {const r=seeded(12);x.strokeStyle='#26272b';for(let k=0;k<150;k++){const h=r()<.6;let a=h?r()*M:C-46+r()*92,b=h?C-100+r()*200:r()*M;x.lineWidth=1+r()*2;x.beginPath();x.moveTo(a,b);for(let j=0;j<5;j++)x.lineTo(a+=(r()-.5)*46,b+=(r()-.5)*46);x.stroke()}for(let k=0;k<34;k++){x.fillStyle=k%2?'#33343880':'#5d5e6390';x.fillRect(r()*M,C-95+r()*150,20+r()*60,14+r()*26)}}
   for(const s of[1,-1]){x.fillStyle='#4a3a2ce8';x.beginPath();for(let k=0;k<50;k++){const a=k/50*6.283,j=150*(1+.09*Math.sin(k*2.7)+.05*Math.sin(k*5.1));x.lineTo(C+s*235+Math.cos(a)*j,C-s*330+Math.sin(a)*j)}x.fill();
    const lot=(a,b,w,h,g)=>{const X=s>0?a:M-a-w,Y=s>0?b:M-b-h;x.fillStyle='#6d6b67';x.fillRect(X,Y,w,h);x.fillStyle='#e8e4d8';if(g)for(let p=0;p<=w;p+=g)x.fillRect(X+p-1.500,Y+6,3,h-12)};lot(1530,300,440,340,58);lot(740,280,380,540,0);lot(300,620,300,230,0);lot(100,440,220,410,0)}}
  if(i==6){x.fillStyle='#8d8478';x.fillRect(0,0,M,M);const tile=(a,b,w,h,s,c)=>{for(let p=0;p<w;p+=s)for(let k=0;k<h;k+=s){x.fillStyle=c[((p/s|0)+(k/s|0))%c.length];x.fillRect(a+p+.8,b+k+.8,Math.min(s,w-p)-1.600,Math.min(s,h-k)-1.600)}};tile(0,0,M,M,40,['#a79c8b','#9c9181','#a2978a']);
   for(const s of[1,-1]){const R_=(u,v,w,h)=>s>0?[C+u,C+v,w,h]:[C-u-w,C-v-h,w,h];tile(...R_(-150,-980,300,520),30,['#d9c3a2','#b9706a']);tile(...R_(-560,-70,430,140),30,['#d9c3a2','#5f9a98']);tile(...R_(-590,360,320,280),40,['#7a4a3a','#8a5644']);tile(...R_(330,-960,280,280),35,['#c9a24a','#d9c3a2']);tile(...R_(-1030,-780,320,300),40,['#5a4a80','#6a5a92']);tile(...R_(-330,-425,660,190),24,['#4f9fc0','#62b0cf','#58a8c8']);
    for(const[u,v,r]of[[-480,-535,44],[-605,500,44],[-700,-690,44],[0,-165,44]]){x.fillStyle='#24345c';x.beginPath();x.arc(C+s*u,C+s*v,r,0,7);x.fill()}}
   for(const[r,c]of[[196,'#24345c'],[186,'#e0a83a'],[176,'#d9c3a2'],[140,'#c25a50'],[122,'#d9c3a2']]){x.fillStyle=c;x.beginPath();x.arc(C,C,r,0,7);x.fill()}const r=seeded(19);for(let k=0;k<2600;k++){x.fillStyle=['#d23a3a90','#1f8a8c90','#e0a83a90','#f4ead490','#5a5fc090'][r()*5|0];x.save();x.translate(r()*M,r()*M);x.rotate(r()*6);x.fillRect(0,0,3+r()*4,2+r()*3);x.restore()}for(let k=0;k<60;k++){const a=r()*M,b=r()*M,g=x.createRadialGradient(a,b,0,a,b,60);g.addColorStop(0,'#2a241c40');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(a-60,b-60,120,120)}}
  if(i==1){for(const[w,c]of[[330,'#c4d6e6'],[262,'#a9cbe4'],[226,'#8fbfe0']]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();for(let y=0;y<=M;y+=30)x.lineTo(river(y),y);x.stroke()}const r=seeded(4);for(let k=0;k<150;k++){const y=r()*M,a=river(y)+(r()-.5)*200,l=20+r()*70;x.strokeStyle=k%3?'#ffffffb0':'#5f97c090';x.lineWidth=1+r()*2.5;x.beginPath();x.moveTo(a,y);x.lineTo(a+(r()-.5)*l,y+(r()-.5)*l);x.lineTo(a+(r()-.5)*l*2,y+(r()-.5)*l*2);x.stroke()}
   x.strokeStyle='#b9a88c70';x.lineWidth=46;x.lineCap='round';for(const s of[1,-1]){const p=(a,b)=>[C+s*a,C+s*b];x.beginPath();x.moveTo(...p(-680,0));x.lineTo(...p(-300,-20));x.stroke();x.beginPath();x.moveTo(...p(-660,-60));x.quadraticCurveTo(...p(-700,-560),...p(-330,-700));x.stroke()}}
  if(i==2){const pave=(a,b,w,h,s)=>{for(let p=0;p<w;p+=s)for(let k=0;k<h;k+=s){x.fillStyle=['#c9a06a','#bd9460','#d6ae78'][(p/s*7+k/s*3)%3|0];x.fillRect(a+p+1,b+k+1,s-2,s-2)}};x.fillStyle='#a47d4c';x.fillRect(680,1140,1040,120);x.fillRect(C-60,560,120,1280);pave(680,1140,1040,120,40);pave(C-60,560,120,1280,40);pave(900,900,600,600,50);for(const s of[1,-1]){const g=x.createRadialGradient(C-560*s,C+640*s,60,C-560*s,C+640*s,210);g.addColorStop(0,'#5f8a3a');g.addColorStop(.6,'#7f9a48d0');g.addColorStop(1,'#7f9a4800');x.fillStyle=g;x.fillRect(C-560*s-210,C+640*s-210,420,420)}}
  if(i==3){x.fillStyle='#2b2a38';x.fillRect(0,0,M,M);for(let a=0;a<M;a+=60)for(let b=0;b<M;b+=60){x.fillStyle=(a+b)/60%2?'#33313f':'#2e2c3b';x.fillRect(a+1,b+1,58,58)}x.fillStyle='#1d1c28';const road=(a,b,w,h)=>{x.fillStyle='#1b1a25';x.fillRect(a,b,w,h);x.fillStyle='#ffd23e';if(w>h)for(let p=a+10;p<a+w;p+=70)x.fillRect(p,b+h/2-2,36,4);else for(let p=b+10;p<b+h;p+=70)x.fillRect(a+w/2-2,p,4,36)};road(60,425,M-120,100);road(60,M-525,M-120,100);road(60,1130,M-120,140);road(390,60,64,M-120);road(M-454,60,64,M-120);
   for(let k=0;k<10;k++)for(let j=0;j<10;j++){x.fillStyle=(k+j)%2?'#4a3a78':'#33407a';x.fillRect(C-150+k*30,C-150+j*30,28,28)}const r=seeded(8);for(let k=0;k<40;k++){const a=r()*M,b=r()*M,g=x.createRadialGradient(a,b,0,a,b,46);g.addColorStop(0,['#ff3ea550','#2ff3e048','#ffd23e40'][k%3]);g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(a-46,b-46,92,92)}}
  if(i==4){x.fillStyle='#8b877f';x.fillRect(0,0,M,M);const r=seeded(6);x.fillStyle='#6f6a62';for(const[u,w]of[[-105,210],[-268,78],[190,78]])x.fillRect(C+u,0,w,M);for(let k=0;k<9000;k++){const a=[-105+r()*210,-268+r()*78,190+r()*78][k%3];x.fillStyle=['#57524b','#8a847a','#a09a8e','#4a463f'][r()*4|0];x.fillRect(C+a,r()*M,2+r()*3,2+r()*3)}
   for(const s of[1,-1]){const R_=(u,v,w,h)=>s>0?[C+u,C+v,w,h]:[C-u-w,C-v-h,w,h],pv=(u,v,w,h,g,c)=>{for(let p=0;p<w;p+=g)for(let k=0;k<h;k+=g){x.fillStyle=c[(p/g+k/g)%c.length|0];x.fillRect(...R_(u+p+.8,v+k+.8,g-1.6,g-1.6))}};pv(-1110,-660,740,480,30,['#b3a48c','#a8997f','#bbad96']);pv(-1110,-1120,720,300,40,['#a39c90','#989185']);x.fillStyle='#4d4f52';x.fillRect(...R_(-1130,-820,1030,140));x.fillStyle='#e8e4d8';for(let p=0;p<1000;p+=70)x.fillRect(...R_(-1120+p,-753,38,5));x.fillStyle='#c9b27a';x.fillRect(...R_(-105,-820,210,140));x.fillStyle='#e8e4d8';for(let p=0;p<7;p++)x.fillRect(...R_(-440+p*0,-812+p*19,44,11));
    x.fillStyle='#7a6f60';x.fillRect(...R_(-1110,240,710,880));for(let k=0;k<900;k++){x.fillStyle=['#8a7e6c','#6a604f','#94886f'][r()*3|0];x.fillRect(...R_(-1110+r()*700,240+r()*870,3+r()*5,3+r()*5))}x.fillStyle='#625c53';x.fillRect(...R_(-606,540,78,570))}}}
 /* terrain mesh */
 function land(){const g=new T.PlaneGeometry(M,M,N,N);if(HF){const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)p.setZ(i,HF[i]);g.computeVertexNormals();const n=g.attributes.normal,rock=mapIx()==1?[.62,.67,.74]:[.72,.64,.58];for(let i=0;i<p.count;i++){const s=ss(.09,.3,1-n.getZ(i)),h=Math.max(-.12,Math.min(.06,HF[i]/900));for(let k=0;k<3;k++)c[i*3+k]=(1-s*(1-rock[k]))*(1+h)}g.setAttribute('color',new T.BufferAttribute(c,3))}return g}
 /* minimap: relief, then structures, brighter when higher */
 return{add:more,make,coast,open,get extra(){const d=HF&&DEF[cur]||{};return{zips:d.zips||[],jumps:d.jumps||[]}},points:()=>DEF[cur].points,place,way,grip,wall,around,paint,land,get waters(){return waters},start:i=>DEF[i].start,dbg:{nav:()=>NAV||nav(),field:g=>field(g),node,sim,get cur(){return cur}}}})();
if(lobMap>=0){lobMap=-1;lobKey=''}
