/* The four battlefields: terrain height, hand-planned structures, their looks, and path finding for the bots.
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
   strew(16,()=>R()<.4?{w:26,h:26,t:58,m:'vend'}:R()<.4?{w:90,h:22,t:30,m:'barrier'}:crate())}}];
 function make(i){const d=DEF[i]||DEF[0];cur=i;walls=[];pads=d.pads||[];waters=[];loot=[];id=0;keep=[[d.start[0],d.start[1],120],[d.start[0]+40,d.start[1]+130,90]];HF=new Float32Array((N+1)*(N+1));const full=pads.flatMap(p=>[p,[M-p[0]-p[2],M-p[1]-p[3],p[2],p[3],p[4]]]);
  for(let j=0;j<=N;j++)for(let k=0;k<=N;k++){const x=k*20,y=j*20;let z=d.h(x-C,y-C);for(const p of full){const q=D(Math.max(p[0]-x,0,x-p[0]-p[2]),Math.max(p[1]-y,0,y-p[1]-p[3]));z=p[4]+(z-p[4])*ss(16,120,q)}for(const b of BASES)z*=ss(180,330,D(x-b[0],y-b[1]));z*=ss(10,120,Math.min(x,y,M-x,M-y));HF[j*(N+1)+k]=Math.round(z*4)/4}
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
 const LOOK={
  conc(b,w){band(0x9d988f,b,b.z,b.Z,0);if(w.s)band(0xf2b21b,b,b.Z-5,b.Z+.4,.5);for(let z=b.z+38;z<b.Z-10;z+=38)band(0x7f7a72,b,z,z+1.6,.3)},
  floor(b,w){band(0xa8a39a,b,b.z,b.Z,0);band(0xf2b21b,b,b.z+3,b.z+7,.6)},
  col(b,w){band(0xb3aea5,b,b.z,b.Z,0);if(w.lo===undefined)band(0x7f7a72,b,b.z,ground(b.cx,b.cy)+8,2)},
  brick(b,w){band(0x9a5238,b,b.z,b.Z,0);if(PBR&&PBR.ok)return;for(let z=b.z+9;z<b.Z-2;z+=10)band(0x7a3f2b,b,z,z+1.2,.4)},
  barrier(b){const l=b.X-b.x>b.Y-b.y;band(0xd9d4ca,b,b.z,b.Z,0);band(0xbdb8ae,b,b.z,b.z+14,3);for(let i=0,p=l?b.x:b.y,e=l?b.X:b.Y;p+14<e;p+=28,i++)l?q(0xd8262c,p,b.y-.5,b.Z-13,p+14,b.Y+.5,b.Z-4):q(0xd8262c,b.x-.5,p,b.Z-13,b.X+.5,p+14,b.Z-4)},
  pipe(b){const l=b.X-b.x>b.Y-b.y,r=Math.min(b.X-b.x,b.Y-b.y)/2,h=(b.Z-Math.max(b.z,ground(b.cx,b.cy)))/2,m=add(scene,'disc',0xa9a49b,r,l?b.X-b.x:b.Y-b.y,Math.max(h,10),b.cx,b.Z-h,b.cy);l?(m.rotation.z=Math.PI/2,m.scale.set(h,b.X-b.x,r)):(m.rotation.x=Math.PI/2,m.scale.set(r,b.Y-b.y,h));for(const e of[.02,.5,.98]){const p=m.clone();p.material=mat(0x7f7a72);l?(p.scale.set(h*1.04,6,r*1.04),p.position.x=b.x+(b.X-b.x)*e):(p.scale.set(r*1.04,6,h*1.04),p.position.z=b.y+(b.Y-b.y)*e);scene.add(p)}},
  steel(b){band(0xc4452c,b,b.z,b.Z,0);band(0x8a2c1a,b,b.Z-4,b.Z+.3,1.5)},
  rail(b){const l=b.X-b.x>b.Y-b.y,c=cur==1?0x7a5a3a:0xf2b21b;band(c,b,b.Z-4,b.Z,0);band(c,b,b.z+(b.Z-b.z)*.45,b.z+(b.Z-b.z)*.45+3,-1);for(let p=l?b.x:b.y,e=l?b.X:b.Y;p<e;p+=30)l?q(c,p,b.y,b.z,p+4,b.Y,b.Z):q(c,b.x,p,b.z,b.X,p+4,b.Z)},
  deck(b,w){const l=b.X-b.x>b.Y-b.y,wood=cur==1;band(wood?0x6b4c30:0x5c6470,b,b.z,b.Z-2,0);for(let p=l?b.x:b.y,e=l?b.X:b.Y,i=0;p<e-2;p+=wood?13:26,i++){const c=wood?[0xa57b4e,0x946c43,0xb58a5b][i%3]:[0x8b939c,0x7c848d][i%2],s=wood?11.6:24.5;l?q(c,p,b.y-1,b.Z-2.5,Math.min(e,p+s),b.Y+1,b.Z):q(c,b.x-1,p,b.Z-2.5,b.X+1,Math.min(e,p+s),b.Z)}if(!wood)for(const y of[b.y,b.Y-6])q(0xc4452c,b.x,y,b.z-9,b.X,y+6,b.z)},
  step(b,w){const c=[0xa8a39a,0x8d99a6,0xd3ab74,0x4a4860][cur];band(c,b,b.z,b.Z,0);band(hex(c,1.16),b,b.Z-3,b.Z+.2,.8)},
  wstep(b){band(0x7a5a3a,b,b.z,b.Z,0);band(0xeaf1f8,b,b.Z-3,b.Z+.3,.8)},
  con(b,w){const c=TH.cont[(w.c||0)%3],flat=w.lo!==undefined;const one=(z,Z,c)=>{q(c,b.x,b.y,z,b.X,b.Y,Z);if(flat)return;for(const[a,d]of[[z,z+4],[Z-4,Z]])band(0x2c3036,b,a,d,1);const l=b.X-b.x>=b.Y-b.y;for(let p=(l?b.x:b.y)+9,e=l?b.X:b.Y;p<e-4;p+=13)l?q(hex(c,.72),p,b.y-1,z+4,p+4,b.Y+1,Z-4):q(hex(c,.72),b.x-1,p,z+4,b.X+1,p+4,Z-4)};
   if(w.st){const m=(ground(b.cx,b.cy)+b.Z)/2;one(b.z,m,c);one(m,b.Z,TH.cont[(w.c+1)%3])}else one(b.z,b.Z,c);if(w.snow)band(0xf4f8fc,b,b.Z-1,b.Z+3,1.5)},
  crate(b,w){const g=w.b??ground(b.cx,b.cy),big=b.X-b.x>50,c=big?0x6f7780:0xb9833f,d=big?0x4a5159:0x7a5528;band(c,b,Math.min(g-3,w.lo===undefined?b.z:g),b.Z,0);band(big?0xffc21a:d,b,b.Z-4,b.Z+.3,.7);band(d,b,g,g+4,.7);for(const x of[b.x,b.X-5])for(const y of[b.y,b.Y-5])q(d,x-.7,y-.7,g,x+5.7,y+5.7,b.Z);for(const f of[.36,.68])band(hex(c,.8),b,g+(b.Z-g)*f,g+(b.Z-g)*f+1.4,.3)},
  tin(b){const l=b.X-b.x>b.Y-b.y;band(0x7f98a8,b,b.z,b.Z,0);for(let p=(l?b.x:b.y)+5,e=l?b.X:b.Y;p<e-2;p+=11)l?q(0x68808f,p,b.y-.7,b.z,p+3,b.Y+.7,b.Z):q(0x68808f,b.x-.7,p,b.z,b.X+.7,p+3,b.Z)},
  tinroof(b){band(0xb5452f,b,b.z,b.Z,2);for(let p=b.x+8;p<b.X;p+=20)q(0x94361f,p,b.y-3,b.Z-1,p+4,b.Y+3,b.Z+1.2)},
  silo(b){const r=(b.X-b.x)/2;cyl(0xc3c8cc,b.cx,b.cy,b.z,b.Z,r);for(let z=ground(b.cx,b.cy)+30;z<b.Z;z+=36)cyl(0x9aa1a7,b.cx,b.cy,z,z+3,r+1.5);add(scene,'cone4',0xf2b21b,r*2.1,40,r*2.1,b.cx,b.Z+20,b.cy)},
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
  vend(b,w){const g=ground(b.cx,b.cy),c=NEON[w.k%4];band([0xc4305a,0x1f6a8a,0xb8902a,0x5a3aa0][w.k%4],b,g-3,b.Z,0);for(const y of[b.y-.6,b.Y-.4])q(glowing(0xd8f4ff),b.x+4,y,g+24,b.X-4,y+1,b.Z-7);for(let i=0;i<3;i++)for(const y of[b.y-1,b.Y])q([0xff5a4a,0x3fae5a,0xffc21a][i],b.x+5.5+i*5.5,y,g+28,b.x+9.5+i*5.5,y+1,g+38)}};
 // street front of the market blocks: shutters, windows, a sign band
 function front(b,w){const c=NEON[(w.c+1)%4];for(let p=b.x+14,i=w.k;p+44<=b.X;p+=56,i++)for(const y of[b.y-1,b.Y-.2]){q(i%3?glowing([0xffd9a0,0xa8e6ff][i%2]):0x6c6a80,p,y,12,p+42,y+1.2,48);q(0x14121e,p+19,y-.2,12,p+22,y+1.4,48);q(glowing(NEON[i%4]),p,y,52,p+42,y+1.4,57)}for(let p=b.y+14,i=w.k+1;p+44<=b.Y;p+=56,i++)for(const x of[b.x-1,b.X-.2]){q(i%3?glowing([0xffd9a0,0xa8e6ff][i%2]):0x6c6a80,x,p,12,x+1.2,p+42,48);q(glowing(NEON[i%4]),x,p,52,x+1.4,p+42,57)}}
 function rocks(b,cs,cap,mesa){const w=b.X-b.x,h=b.Y-b.y,n=mesa?Math.max(2,Math.round((b.Z-b.z)/34)):3;for(let i=0;i<n;i++){const z=b.z+(b.Z-b.z)*i/n,Z=b.z+(b.Z-b.z)*(i+1)/n,k=mesa?1.05-.04*i-(i%2)*.04:1.12-.13*i,m=q(cs[i%3],b.cx-w*k/2,b.cy-h*k/2,z,b.cx+w*k/2,b.cy+h*k/2,Z+(i<n-1?3:0));m.rotation.y=(b.r()-.5)*(mesa?.06:.22)}
  for(let i=0;i<4;i++){const s=.3+b.r()*.3,x=i%2?b.x:b.X,y=i>1?b.y:b.Y,m=add(scene,'ball_',cs[i%3],w*s*.6+8,(b.Z-b.z)*(.2+b.r()*.25)+4,h*s*.6+8,x,ground(x,y),y);m.rotation.y=b.r()*3}if(cap)q(cap,b.cx-w*.42,b.cy-h*.42,b.Z-1,b.cx+w*.42,b.cy+h*.42,b.Z+4)}
 const wall=w=>LOOK[w.m](box3(w),w);
 /* border and far scenery */
 function around(){const r=seeded(31+MAPS.indexOf(TH)),i=MAPS.indexOf(TH),ring=(n,f)=>{for(let k=0;k<n;k++){const a=k/n*6.283;f(C+Math.cos(a)*1900,C+Math.sin(a)*1900,k)}},edge=(s,f)=>{for(let p=0;p<M;p+=s)for(const[x,y,w,h]of[[p,-10,s,10],[p,M,s,10],[-10,p,10,s],[M,p,10,s]])f(x,y,w,h,p/s|0)};
  if(i==0){edge(80,(x,y,w,h,k)=>q(k%2?0x3f6f9f:0xf2b21b,x+1,y+1,0,x+w-1,y+h-1,74));crane(500,-90,-1);crane(M+90,900,3);crane(1400,M+90,1.6);crane(-90,1500,.3);ring(40,(x,y,k)=>{const h=200+r()*350;add(scene,'box',[0x8a7288,0x74657e,0x9a8290][k%3],90+r()*80,h,90,x,h/2,y).userData.win=true});for(let k=0;k<44;k++){const x=60+r()*(M-120),y=60+r()*(M-120);if(blocked(x,y,14))continue;const g=ground(x,y);add(scene,'cone4',0xff6a13,9,19,9,x,g+10,y);q(0x222222,x-7,y-7,g-1,x+7,y+7,g+1.6);add(scene,'disc',0xffffff,3.1,4,3.1,x,g+10,y)}}
  if(i==1){edge(60,(x,y,w,h)=>{const s=30+r()*46;q([0x8794a3,0x97a4b2,0x77848f][r()*3|0],x-8,y-8,-5,x+w+8,y+h+8,s+34);q(0xf3f8fd,x-6,y-6,s+34,x+w+6,y+h+6,s+42)});ring(26,(x,y,k)=>{const h=380+r()*420,w=560+r()*300;add(scene,'cone',0x8ea3b8,w,h,w,x,h/2-10,y);add(scene,'cone',0xf6fafd,w*.52,h*.52,w*.52,x,h*.745-10,y)});crane(M+90,520,3);crane(-90,1880,.2)}
  if(i==2){edge(100,(x,y,w,h)=>{const s=54+r()*46;q(hex(TH.stone,.88+r()*.2),x-6,y-6,-5,x+w+6,y+h+6,s);if(r()<.4)q(hex(TH.stone,1.08),x+w*.2-6,y+h*.2-6,s,x+w*.7,y+h*.7,s+18)});ring(18,(x,y,k)=>{const h=150+r()*170;add(scene,'ball',[0xdcb673,0xcfa560][k%2],420,h,330,x,-20,y)});for(const[x,y]of[[-500,500],[M+650,1600],[900,-760]]){add(scene,'cone4',0xc99a5a,900,520,900,x,250,y)}}
  if(i==3){edge(100,(x,y,w,h,k)=>{q(0x1c1a2a,x,y,-2,x+w,y+h,96);q(glowing(NEON[k%4]),x+(w>20?4:-.8),y+(h>20?4:-.8),78,x+w-(w>20?4:-.8),y+h-(h>20?4:-.8),81)});ring(44,(x,y,k)=>{const h=320+r()*620;add(scene,'box',[0x2c2444,0x232a48,0x36264a][k%3],100+r()*90,h,110,x,h/2,y).userData.win=true})}
  if(HF)for(const[x,y,R_,z]of waters){const m=new T.Mesh(new T.CircleGeometry(R_,40),PBR&&PBR.ok?PBR.water():new T.MeshPhongMaterial({color:0x2f9fb0,transparent:true,opacity:.78,shininess:60,specular:0x556677}));m.userData.water=true;m.rotation.x=-Math.PI/2;m.position.set(x,z,y);m.userData.baked=true;scene.add(m);for(let k=0;k<26;k++){const a=r()*6.283,d=88+r()*24,X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d;add(scene,'cone4',k%2?0x5f9a3a:0x4a8030,5,22+r()*18,5,X,ground(X,Y)+11,Y)}}}
 /* ground texture: roads, ice, paving */
 function paint(x){const i=MAPS.indexOf(TH);x.setLineDash([]);if(!HF)return;
  if(i==0){x.fillStyle='#5a4028a0';x.beginPath();x.ellipse(C,C,390,280,0,0,7);x.fill();x.fillStyle='#9a958c';for(const[a,b,w,h]of[[980,310,520,340],[900,1750,520,340],[180,230,340,240],[1880,1930,340,240]])x.fillRect(a,b,w,h);x.strokeStyle='#6f6a62';x.lineWidth=2;for(const[a,b]of[[980,310],[900,1750]])for(let k=0;k<=520;k+=65){x.beginPath();x.moveTo(a+k,b);x.lineTo(a+k,b+340);x.stroke()}}
  if(i==1){for(const[w,c]of[[330,'#c4d6e6'],[262,'#a9cbe4'],[226,'#8fbfe0']]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();for(let y=0;y<=M;y+=30)x.lineTo(river(y),y);x.stroke()}const r=seeded(4);for(let k=0;k<150;k++){const y=r()*M,a=river(y)+(r()-.5)*200,l=20+r()*70;x.strokeStyle=k%3?'#ffffffb0':'#5f97c090';x.lineWidth=1+r()*2.5;x.beginPath();x.moveTo(a,y);x.lineTo(a+(r()-.5)*l,y+(r()-.5)*l);x.lineTo(a+(r()-.5)*l*2,y+(r()-.5)*l*2);x.stroke()}
   x.strokeStyle='#b9a88c70';x.lineWidth=46;x.lineCap='round';for(const s of[1,-1]){const p=(a,b)=>[C+s*a,C+s*b];x.beginPath();x.moveTo(...p(-680,0));x.lineTo(...p(-300,-20));x.stroke();x.beginPath();x.moveTo(...p(-660,-60));x.quadraticCurveTo(...p(-700,-560),...p(-330,-700));x.stroke()}}
  if(i==2){const pave=(a,b,w,h,s)=>{for(let p=0;p<w;p+=s)for(let k=0;k<h;k+=s){x.fillStyle=['#c9a06a','#bd9460','#d6ae78'][(p/s*7+k/s*3)%3|0];x.fillRect(a+p+1,b+k+1,s-2,s-2)}};x.fillStyle='#a47d4c';x.fillRect(680,1140,1040,120);x.fillRect(C-60,560,120,1280);pave(680,1140,1040,120,40);pave(C-60,560,120,1280,40);pave(900,900,600,600,50);for(const s of[1,-1]){const g=x.createRadialGradient(C-560*s,C+640*s,60,C-560*s,C+640*s,210);g.addColorStop(0,'#5f8a3a');g.addColorStop(.6,'#7f9a48d0');g.addColorStop(1,'#7f9a4800');x.fillStyle=g;x.fillRect(C-560*s-210,C+640*s-210,420,420)}}
  if(i==3){x.fillStyle='#2b2a38';x.fillRect(0,0,M,M);for(let a=0;a<M;a+=60)for(let b=0;b<M;b+=60){x.fillStyle=(a+b)/60%2?'#33313f':'#2e2c3b';x.fillRect(a+1,b+1,58,58)}x.fillStyle='#1d1c28';const road=(a,b,w,h)=>{x.fillStyle='#1b1a25';x.fillRect(a,b,w,h);x.fillStyle='#ffd23e';if(w>h)for(let p=a+10;p<a+w;p+=70)x.fillRect(p,b+h/2-2,36,4);else for(let p=b+10;p<b+h;p+=70)x.fillRect(a+w/2-2,p,4,36)};road(60,425,M-120,100);road(60,M-525,M-120,100);road(60,1130,M-120,140);road(390,60,64,M-120);road(M-454,60,64,M-120);
   for(let k=0;k<10;k++)for(let j=0;j<10;j++){x.fillStyle=(k+j)%2?'#4a3a78':'#33407a';x.fillRect(C-150+k*30,C-150+j*30,28,28)}const r=seeded(8);for(let k=0;k<40;k++){const a=r()*M,b=r()*M,g=x.createRadialGradient(a,b,0,a,b,46);g.addColorStop(0,['#ff3ea550','#2ff3e048','#ffd23e40'][k%3]);g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(a-46,b-46,92,92)}}}
 /* terrain mesh */
 function land(){const g=new T.PlaneGeometry(M,M,N,N);if(HF){const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)p.setZ(i,HF[i]);g.computeVertexNormals();const n=g.attributes.normal,rock=MAPS.indexOf(TH)==1?[.62,.67,.74]:[.72,.64,.58];for(let i=0;i<p.count;i++){const s=ss(.09,.3,1-n.getZ(i)),h=Math.max(-.12,Math.min(.06,HF[i]/900));for(let k=0;k<3;k++)c[i*3+k]=(1-s*(1-rock[k]))*(1+h)}g.setAttribute('color',new T.BufferAttribute(c,3))}return g}
 /* minimap: relief, then structures, brighter when higher */
 function mini(){const e=document.createElement('canvas');e.width=e.height=240;const x=e.getContext('2d'),k=.1,t=[[126,98,70],[196,212,226],[206,172,112],[52,48,72]][cur],m=x.createImageData(240,240);for(let j=0;j<240;j++)for(let i=0;i<240;i++){const a=i*10+5,b=j*10+5,h=ground(a,b),s=1+(ground(a-14,b-14)-ground(a+14,b+14))*-.016+h/500,o=(j*240+i)*4,ice=cur==1&&h<-40;for(let c=0;c<3;c++)m.data[o+c]=(ice?[120,178,216][c]:t[c])*s;m.data[o+3]=235}x.putImageData(m,0,0);for(const[X,Y,R_]of waters){x.fillStyle='#2f9fb0';x.beginPath();x.arc(X*k,Y*k,R_*k*.7,0,7);x.fill()}
  for(const w of[...walls].sort((a,b)=>a.top-b.top)){if(w.m=='pine'||w.m=='palm'){x.fillStyle='#2f6a48';x.beginPath();x.arc((w.x+7)*k,(w.y+7)*k,2.4,0,7);x.fill();continue}const h=w.top-ground(w.x+w.w/2,w.y+w.h/2),v=Math.round(Math.min(232,96+h*.62));x.fillStyle=w.lo!==undefined?`rgba(${v+14},${v+8},${v-6},.72)`:`rgb(${v},${v-4},${v-12})`;x.fillRect(w.x*k,w.y*k,Math.max(1,w.w*k),Math.max(1,w.h*k))}return e}
 return{make,place,way,grip,wall,around,paint,land,mini,start:i=>DEF[i].start,dbg:{nav:()=>NAV||nav(),field:g=>field(g),node,sim,get cur(){return cur}}}})();
if(lobMap>=0){lobMap=-1;lobKey=''}
