/* The training ground as a real shooting range: a roofed firing line with five lanes, paper targets on rails, steel plates,
   a plate rack, running targets, a grenade pit and an earth backstop, plus a 30 second challenge with pop-up targets.
   There are no characters in it. Targets are not players: bullets are tested against flat faces in hit(), called for every
   step of every bullet. If this file is missing the old training ground of index.html is used. 10 units are 1 metre. */
RANGE=(()=>{
 if(!T||!WORLD)return null;
 const Y0=1760,XL=890,XR=1510,LANE=124,lane=i=>XL+LANE*(i+.5),DIST=[10,25,50,75,100],Q=Math.PI/2,TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),E=i=>document.getElementById(i);
 const theme={k:2,n:'사격 훈련장',sky:['#2f74bd','#8fc4ea','#f6ead2'],fog:0xcfdde6,ground:0x8d8468,dirt:[0x7c7355,0xa2987a],cont:[0x3f5a48,0x55606a,0x8a7a52],stone:0xa9aba6,hemi:.7,walls:0,boxes:0,deco:'range',r:650};
 let live=false,tg=[],pops=[],start_=null,zero=null,run=null,dist=1,last='',pts=0,papers=0,tens=0,shotHit=-1,hitShots=0,rackT=0,rackAt=0,msgT=0;
 const css=document.createElement('style');css.textContent=`body.range #hp{visibility:hidden}#tstat{font-variant-numeric:tabular-nums}body.range.touch #train{top:calc(6px + env(safe-area-inset-top,0px));padding:3px 8px 4px;border-top-width:3px;font-size:12px;line-height:1.35;max-width:50vw}body.range.touch #train>b,body.range.touch #train>strong{display:none}body.range.touch #train button{min-height:32px;padding:2px 8px;margin:3px 2px 0;font-size:11.5px}`;document.head.append(css);
 const snd=(n,o)=>{if(SND&&SND.play)SND.play(n,o)},hang=m=>{m.traverse(q=>{if(q.isMesh)q.userData.keep=q.userData.baked=true});scene.add(m);return m};
 /* ---------- faces, drawn on canvases so that bullet holes stay ---------- */
 const sheet=n=>{const e=document.createElement('canvas');e.width=e.height=n;const t=new T.CanvasTexture(e);t.anisotropy=4;return{e,x:e.getContext('2d'),t,n}};
 function paper(s,hot){const{x,n}=s,c=n/2,u=n/44;x.fillStyle=hot?'#fff3df':'#f1ead6';x.fillRect(0,0,n,n);x.strokeStyle='#b9ae90';x.lineWidth=u*.5;x.strokeRect(u*.4,u*.4,n-u*.8,n-u*.8);
  for(let i=1;i<=10;i++){const r=(22-i*2)*u;if(r<=0){break}x.beginPath();x.arc(c,c,r,0,TAU);x.fillStyle=hot?i<4?'#fff3df':i<8?'#ff7a2a':i<10?'#d42f2f':'#ffe04a':i<6?'#f1ead6':i<10?'#1b1d21':'#c9302c';x.fill();x.lineWidth=u*.22;x.strokeStyle=!hot&&i>=6?'#e9e3d0':'#2a2a2a';x.stroke()}
  x.font=`700 ${u*1.7}px system-ui,sans-serif`;x.textAlign='center';x.textBaseline='middle';if(!hot)for(let i=1;i<9;i++){x.fillStyle=i>=6?'#f1ead6':'#2a2a2a';const r=(22-i*2-1)*u;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])x.fillText(i,c+a*r,c+b*r)}
  s.t.needsUpdate=true}
 function plate(s,c){const{x,n}=s,g=x.createLinearGradient(0,0,n,n);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#d5dade');x.fillStyle=g;x.fillRect(0,0,n,n);x.fillStyle=c;x.beginPath();x.arc(n/2,n/2,n*.2,0,TAU);x.fill();s.t.needsUpdate=true}
 // a hole in paper, a grey splash on steel; u and v from -1 to 1
 function hole(t,u,v){const{x,n,t:tx}=t.s,X=(u+1)/2*n,Y=(1-v)/2*n,k=n/256*(t.r<16?1.5:1);if(t.steel){x.fillStyle='#6d747b';x.beginPath();for(let i=0;i<14;i++){const a=i/14*TAU,r=(i%2?3:7+Math.random()*4)*k;x.lineTo(X+Math.cos(a)*r,Y+Math.sin(a)*r)}x.fill();x.fillStyle='#3c4248';x.beginPath();x.arc(X,Y,3*k,0,TAU);x.fill()}
  else{x.fillStyle='#fffaf0';x.beginPath();for(let i=0;i<11;i++){const a=i/11*TAU,r=(4.200+Math.random()*2.400)*k;x.lineTo(X+Math.cos(a)*r,Y+Math.sin(a)*r)}x.fill();x.fillStyle='#0a0a0a';x.beginPath();x.arc(X,Y,3.400*k,0,TAU);x.fill()}tx.needsUpdate=true}
 const lam=(c,o)=>new T.MeshLambertMaterial({color:c,...o});let mS=null;const steel=()=>mS||(mS=GFX.metal?GFX.metal(0x6d767f,{metalness:.7,roughness:.45}):lam(0x6d767f));
 const box=(g,m,sx,sy,sz,x,y,z)=>{const q=new T.Mesh(geo.box,m);q.scale.set(sx,sy,sz);q.position.set(x,y,z);q.castShadow=true;g.add(q);return q};
 // t: x,y place, z height of the centre, r half size, dir the way the face looks (1 towards the firing line)
 function target(o){const t={dir:1,r:22,sw:0,sv:0,down:0,fall:0,on:true,...o},n=o.steel?128:COARSE?256:512;t.s=sheet(n);t.clean=()=>t.steel?plate(t.s,t.c||'#ff7a2a'):paper(t.s,t.hot);t.clean();
  const g=t.g=new T.Group(),p=t.p=new T.Group();g.add(p);const face=new T.Mesh(t.steel?new T.CircleGeometry(t.r,28):new T.PlaneGeometry(t.r*2,t.r*2),lam(0xffffff,{map:t.s.t,emissive:0xffffff,emissiveMap:t.s.t,emissiveIntensity:.24}));
  // the pivot: papers and gongs hang from the top, plates and pop-ups stand on their foot
  const h=t.foot?1:-1;t.h=h*t.r;face.position.set(0,t.h,2.8);if(t.dir<0)g.rotation.y=Math.PI;p.add(face);
  if(t.steel){const b=new T.Mesh(new T.CylinderGeometry(t.r,t.r,1.8,28),steel());b.rotation.x=Q;b.position.set(0,t.h,.1);b.castShadow=true;p.add(b)}else box(p,lam(0x9b7a4c),t.r*2+1,t.r*2+1,1.2,0,t.h,.3);
  if(!t.foot){const l=t.rope??(t.steel?14:9);for(const s of[-1,1])box(p,steel(),.7,l,.7,s*t.r*.7,l/2-(t.steel?t.r*.3:0),0);if(!t.steel){box(p,lam(0x23272d),t.r*2+2,2.4,2.6,0,1,0);box(g,lam(0xffc21a),9,4,6,0,l+1.500,0)}}
  g.position.set(t.x,t.z-t.h,t.y);hang(g);tg.push(t);return t}
 /* ---------- the buildings ---------- */
 function lay(){const w=(x,y,W,h,top,o)=>walls.push({x,y,w:W,h,top,inv:true,m:'con_',...o});walls=[];HF=new Float32Array(121*121);
  w(XL-22,700,22,1310,150);w(XR,700,22,1310,150);w(XL-22,2000,XR-XL+44,22,150);w(XL-22,640,XR-XL+44,60,190);w(XL,1736,XR-XL,20,24,{m:'post'});for(let i=0;i<=5;i++)w(XL+i*LANE-3,1722,6,76,60,{m:'steel'});for(const y of[1560,1300,1040])w(XL,y,XR-XL,8,196,{lo:158});
  for(const x of[XL+70,XR-150])w(x,1962,80,24,17,{m:'log'})}
 const signs=[];function sign(txt,W,H,x,y,z,o={}){const e=document.createElement('canvas');e.width=512;e.height=Math.round(512*H/W);const c=e.getContext('2d');c.fillStyle=o.bg||'#14345c';c.fillRect(0,0,e.width,e.height);c.strokeStyle=o.fg||'#fff';c.lineWidth=10;c.strokeRect(12,12,e.width-24,e.height-24);c.fillStyle=o.fg||'#fff';c.textAlign='center';c.textBaseline='middle';const l=txt.split('\n');l.forEach((s,i)=>{const q=i?.62:1;c.font=`${e.height*.56/Math.max(1,l.length*.8)*q}px "Black Han Sans",system-ui,sans-serif`;c.fillText(s,e.width/2,e.height*(i+.5+(l.length>1?(i?-.02:.06):.04))/l.length,e.width-60)});
  const m=new T.Mesh(new T.PlaneGeometry(W,H),lam(0xffffff,{map:new T.CanvasTexture(e),emissive:0xffffff,emissiveIntensity:.18}));m.material.emissiveMap=m.material.map;m.position.set(x,z,y);m.rotation.y=o.ry||0;hang(m);return m}
 // called while the world is built; everything here is merged into a few meshes
 function scenery(q,glowing){const r=seeded(77),B=(c,sx,sy,sz,x,y,z,sf=0,rx=0,ry=0,rz=0)=>{const m=add(scene,'box',c,sx,sy,sz,x,y,z);m.rotation.set(rx,ry,rz);m.userData.sf=sf;return m},G=(gm,c,sx,sy,sz,x,y,z,sf=0)=>{const m=add(scene,gm,c,sx,sy,sz,x,y,z);m.userData.sf=sf;return m},C=1200,W=XR-XL;
  const out=G('disc',0x7d8a55,3600,2,3600,C,-4,C,5);
  // side walls with buttresses, the backstop and its earth
  for(const s of[-1,1]){const x=s<0?XL-11:XR+11;B(0xb8bab4,22,150,1310,x,75,1355);B(0x3f5a48,23,16,1310,x,142,1355);B(0xd8a020,23.4,3,1310,x,132,1355);for(let y=760;y<1700;y+=94)B(0x9b9e99,7,150,16,x-s*13,75,y);
   for(let y=720;y<1700;y+=47)B(0x6a4f33,3,44,44,x-s*12.500,24,y,1)}
  B(0x8f938e,W+44,190,60,C,95,670);B(0x3f5a48,W+46,18,62,C,184,670);const E_=[0xa07c50,0x94724a,0xac8757];for(let i=0;i<5;i++)B(E_[i%3],W,34,60,C,14+i*25,734-i*13,5,-.62);for(let i=0;i<70;i++){const h=r()*105;G('ball',E_[i%3],16+r()*22,7+r()*8,12+r()*10,XL+20+r()*(W-40),h+4,752-h*.52,5)}
  for(let i=0;i<9;i++)G('tube',0x20242a,24,8,24,XL+40+i*68,4+(i%2)*0,775+(i%3)*3,10);
  // overhead baffles on posts
  for(const y of[1564,1304,1044]){B(0x6f8a72,W,38,8,C,177,y,6);B(0xffc21a,W,4,9,C,159,y,6);for(const x of[XL+4,XR-4])B(0x39424b,8,158,8,x,79,y,6)}
  // rails for the running targets
  for(const[y,a,b,z]of[[1510,XR-LANE+4,XR-6,86],[1110,XL+8,XR-8,121]]){B(0x39424b,b-a,3,5,(a+b)/2,z,y,6);for(const x of[a,b])B(0x39424b,4,z,4,x,z/2,y,6)}
  for(let i=0;i<2;i++){const x=lane(i);B(0x4b555f,2.500,3,i?290:1010,x,87,i?1610:1250,2);for(let y=Y0-20;y>(i?1480:750);y-=150)B(0x39424b,3,40,3,x,107,y,6);for(let y=Y0-20;y>(i?1480:750);y-=150)B(0x39424b,70,3,3,x,127,y,6),[-1,1].forEach(s=>B(0x39424b,3,128,3,x+s*35,64,y,6))}
  // the firing line: floor, counters, glass and steel between the lanes, roof, lamps
  B(0xb9bdb8,W,2.4,285,C,-.4,1858);B(0xc6292e,W,.6,5,C,1,1772);B(0xffc21a,W,.6,3,C,1,1782);
  B(0xa8794a,W,3,30,C,22.5,1746,1);B(0x8f989e,W,21,14,C,10.5,1746,6);B(0xffc21a,W,1.6,31,C,20.4,1746,6);
  for(let i=0;i<=5;i++){const x=XL+i*LANE;B(0xdfe3e2,5,58,76,x,29,1760,6);B(0x3f5a48,5.4,14,76.4,x,7,1760,6);B(0xffc21a,6,2.4,77,x,59,1760,6);B(0x39424b,7,152,7,x,76,1726,6);B(0x39424b,7,152,7,x,76,1994,6)}
  for(let i=0;i<5;i++){const x=lane(i);B(0x20242a,34,1,18,x,24.4,1746,10);B(0x5f6b40,13,8,9,x+44,28,1745,6);B(glowing(0xfff4d8),64,2.500,7,x,143,1790);B(0x39424b,68,4,11,x,146,1790,6);B(glowing(0xfff4d8),64,2.500,7,x,143,1910);B(0x39424b,68,4,11,x,146,1910,6)}
  B(0xd6dcd6,W+60,4,320,C,152,1850,6);B(0x4c6a58,W+60,4,320,C,156,1850,6);B(0x3f5a48,W+62,22,8,C,152,1688,6);B(0xffc21a,W+62,3,9,C,142,1688,6);for(let x=XL;x<=XR;x+=31)B(0x3d4a45,4,9,318,x,159,1850,6);
  // the rear wall: cladding, gun rack, benches, lockers, sandbags
  B(0xe4e2d8,W,150,20,C,75,2010);B(0x6a4f33,W,46,3,C,23,1998.500,1);B(0xe2d6bc,260,62,4,C,82,1997,1);for(let i=0;i<4;i++)B(0x8a6238,254,1.5,5,C,56+i*16,1996.5,1);
  for(const x of[XL+110,XR-110]){B(0x8a6238,80,4,24,x,16,1974,1);for(const s of[-1,1])B(0x39424b,4,15,20,x+s*32,7.500,1974,6)}
  for(let i=0;i<5;i++){B(0x55707c,24,92,18,XR-22-i*25,46,1990,6);B(0x2c3a42,2,8,1,XR-14-i*25,52,1980.500,6)}
  for(let k=0;k<3;k++)for(let i=0;i<6-k;i++){const m=G('ball',[0xb39a6a,0xa68d5e][i%2],11,5,7,XL+20,5+k*8,1812+i*14+k*7,10);m.rotation.y=Q}
  for(const[x,y,c]of[[XR-24,1830,0x3f5a48],[XR-24,1862,0xc6292e]]){G('disc',c,11,30,11,x,15,y,6);for(const z of[8,22])G('disc',0x22262b,11.500,2,11.500,x,z,y,6)}
  // the grenade pit
  for(let i=0;i<22;i++){const a=i/22*TAU,m=G('ball',[0xb39a6a,0xa68d5e,0x9c8357][i%3],13,7,8,PIT[0]+Math.cos(a)*74,5,PIT[1]+Math.sin(a)*74,10);m.rotation.y=-a+Q}
  // country outside
  for(let i=0;i<90;i++){const a=r()*TAU,d=1000+r()*900,x=C+Math.cos(a)*d*.8,y=1350+Math.sin(a)*d;if(x>XL-90&&x<XR+90&&y>560&&y<2080)continue;const k=1+r()*.9;G('tube',0x5c4326,9*k,50*k,9*k,x,25*k,y,1);for(let j=0;j<3;j++)G('cone',[0x3f6b3a,0x4b7a42,0x35603a][(i+j)%3],(84-j*22)*k,62*k,(84-j*22)*k,x,(58+j*32)*k,y,10)}
  for(let i=0;i<16;i++){const a=i/16*TAU;G('ball',[0x6f8a62,0x7d9670,0x64805e][i%3],520+r()*260,190+r()*170,420,C+Math.cos(a)*2350,-30,C+Math.sin(a)*2350,10)}}
 const PIT=[1262,1430];
 function floor(x){x.fillStyle='#8f8566';x.fillRect(0,0,M,M);const r=seeded(5);for(let i=0;i<900;i++){x.fillStyle=['#a0967433','#6f684c33','#7f8a5233'][i%3];x.beginPath();x.ellipse(r()*M,r()*M,10+r()*50,6+r()*22,r()*3,0,TAU);x.fill()}
  for(let i=0;i<5;i++){x.fillStyle=i%2?'#a1977855':'#7a725655';x.fillRect(XL+i*LANE,700,LANE,1040)}x.fillStyle='#e9e2cc';for(let i=1;i<5;i++)for(let y=720;y<1730;y+=34)x.fillRect(XL+i*LANE-1.500,y,3,20);
  for(const d of DIST){const y=Y0-d*10;x.fillStyle='#f4eedb';x.fillRect(XL,y-2,XR-XL,4);x.font='34px "Black Han Sans",system-ui,sans-serif';x.textAlign='center';for(const X of[lane(0)-44,lane(4)+40])x.fillText(d+'m',X,y-10)}
  x.fillStyle='#6b5a3c';x.beginPath();x.arc(...PIT,68,0,TAU);x.fill();x.strokeStyle='#ffc21a';x.lineWidth=4;for(const R of[24,48]){x.beginPath();x.arc(...PIT,R,0,TAU);x.stroke()}}
 /* ---------- start and stop ---------- */
 const need=()=>Y0-DIST[dist]*10;
 function furnish(){tg=[];pops=[];run=null;
  zero=target({x:lane(0),y:need(),z:46,rope:18,name:'영점'});target({x:lane(1)-28,y:1610,z:46,rope:18});target({x:lane(1)+28,y:1510,z:46,rope:18});target({x:lane(1),y:1260,z:50,rope:14});for(const x of[lane(1)-33,lane(1)+33])post(x,1260,70);bar(lane(1),1260,70,66);
  // steel gongs, further away and higher
  for(const[d,x,z,r,c]of[[30,-34,38,13,'#ff7a2a'],[50,30,42,13,'#ffc21a'],[75,-26,50,16,'#3f9fe0'],[100,24,60,20,'#d42f2f']]){const X=lane(2)+x,y=Y0-d*10+(d==100?14:0);target({steel:1,x:X,y,z,r,c,d_:d});post(X-r-5,y,z+r+10);post(X+r+5,y,z+r+10);bar(X,y,z+r+10,r*2+14)}
  // the plate rack
  bar(lane(3),1410,30,120,5);for(const s of[-1,1])post(lane(3)+s*52,1410,30);for(let i=0;i<6;i++)target({steel:1,foot:1,rack:1,x:lane(3)-45+i*18,y:1410,z:41,r:8.200,c:'#d42f2f'});
  for(let i=0;i<5;i++){const a=i/5*TAU+.3;target({steel:1,foot:1,pit:1,x:PIT[0]+Math.cos(a)*42,y:PIT[1]+Math.sin(a)*42,z:14,r:10,c:'#ffc21a'})}
  target({x:lane(4),y:1510,z:46,r:18,rope:20,hot:1,mv:[lane(4),36,1.1]});target({x:1200,y:1110,z:80,rope:20,hot:1,mv:[1200,270,.42]});
  // for the balisong, on the rear wall
  target({x:XL+38,y:1994,z:42,dir:-1,rope:2,near:1});
  // shoot it to begin the challenge
  start_=target({steel:1,x:lane(3)+48,y:1640,z:96,r:11,c:'#2fbf5a',go:1,rope:52});
  for(let i=0;i<4;i++){const t=target({foot:1,hot:1,pop:1,x:0,y:0,z:0,r:20,on:false});t.g.visible=false;t.life=0;pops.push(t)}
  for(const d of DIST){const k=d<50?1:d/50;for(const s of[-1,1])sign(d+'m',30*k,17*k,s<0?XL+18*k:XR-18*k,Y0-d*10,92+8*k)}
  for(let i=0;i<5;i++)sign(`${i+1}번 사대\n${['거리 조절','종이 과녁','철판','플레이트','이동 과녁'][i]}`,92,34,lane(i),1308.6,178,{bg:'#1b1f26',fg:'#ffc21a'});
  sign('30초 도전\n쏘면 시작',40,20,lane(3)+48,1640.500,70,{bg:'#14532d'});sign('사격장 안전 수칙\n총구는 언제나 과녁 쪽으로',150,34,1200,1995,132,{bg:'#8a1a1a',ry:Math.PI});sign('발리송 연습',36,11,XL+38,1995,74,{bg:'#1b1f26',fg:'#ffc21a',ry:Math.PI});sign('수류탄 표적',44,13,PIT[0],PIT[1]-80,26,{bg:'#5c4a14',fg:'#ffc21a'});
  ['r','s','n','m','p'].forEach((k,i)=>{try{const u=gunModel(skin('base'),k);for(const h of u.hand||[])h.visible=false;if(u.flash)u.flash.visible=false;u.g.rotation.set(0,Q,0);u.g.position.set(1200+[92,92,-92,-92,2][i],[88,66,88,66,100][i],1992);hang(u.g)}catch(e){}})}
 const post=(x,y,h)=>{const g=new T.Group();box(g,steel(),3,h,3,x,h/2,y);hang(g)},bar=(x,y,z,w,h=3)=>{const g=new T.Group();box(g,steel(),w,h,3,x,z,y);hang(g)};
 function reset(){pts=papers=tens=hitShots=0;shotHit=-1;last='';for(const t of tg)if(!t.pop){t.clean();t.down=0}rackT=0}
 function start(){document.body.classList.add('range');Object.assign(ARENA,theme);TH=ARENA;lay();live=true;Object.assign(me,{x:lane(2),y:1784,z:0,a:-Q,p:0,hp:100});all=[me];items=[]}
 function stop(){live=false;run=null;tg=[];pops=[];document.body.classList.remove('range')}
 /* ---------- being hit ---------- */
 function counted(){if(shotHit!==tally.shots){shotHit=tally.shots;hitShots++}}
 function hit(s){if(!live||!training||s.o!==me)return false;const v=Math.hypot(s.vx,s.vy,s.vz)||1,y0=s.ry_??s.y-s.vy/v*5,x0=s.rx_??s.x,z0=s.rz_??s.z;s.ry_=s.y;s.rx_=s.x;s.rz_=s.z;
  for(const t of tg){if(!t.on||t.down>.3)continue;const a=(y0-t.y)*t.dir,b=(s.y-t.y)*t.dir;if(!(a>0&&b<=0))continue;const k=a/(a-b),dx=x0+(s.x-x0)*k-t.x,dz=z0+(s.z-z0)*k-t.z,r=Math.hypot(dx,dz);if(t.steel?r>t.r+.6:Math.max(Math.abs(dx),Math.abs(dz))>t.r+.4)continue;
   struck(t,dx,dz,r,s);if(t.steel)return true}return false}
 function struck(t,dx,dz,r,s){counted();const m=Math.round(Math.abs(t.y-me.y)/10),p={x:t.x,y:t.y,z:t.z,r:1500};hole(t,dx*t.dir/t.r,dz/t.r);t.sv+=(t.steel?-3.400:-1.800)*Math.min(1.500,14/t.r+.4);
  if(t.steel){mark(false);snd('im_met',{...p,v:.75,rate:.7+11/t.r*.5,var:.08});for(let i=0;i<8;i++)chips.put(t.x+dx,t.z+dz,t.y+2,rnd(-90,90),rnd(20,110),rnd(20,120),1.800,.4,.35,i%2?0xffe9b0:0xffb04a,1,260);glow.put(t.x+dx,t.z+dz,t.y+3,0,0,0,18,4,.1,0xffd08a,.9);dmgNum({x:t.x,y:t.y,z:t.z-50+t.r},s.d,false);
   if(t.go){last='';begin();return}if(t.foot){t.down=.01;t.back=0}last=`철판 명중 · ${m}m · 피해 ${Math.round(s.d)}`;if(t.rack){if(!rackT)rackT=performance.now();const l=tg.filter(q=>q.rack);if(l.every(q=>q.down)){const c=(performance.now()-rackT)/1000;rackT=0;rackAt=1.6;last=`플레이트 6개 · ${c.toFixed(1)}초`;FUN.ban('플레이트 완료',c.toFixed(1)+'초');note_()}}return}
  const n=Math.max(0,Math.min(10,10-Math.floor(r/t.r*11))),x=n==10;mark(false);if(x){tens++;sound('head')}snd('st_wood',{...p,v:.45,rate:1.600,var:.1});E('hm').textContent=n?n+'점'+(x?'!':''):'✕';E('hm').style.color=x?'#ffd23a':'#fff';if(n)dmgNum({x:t.x,y:t.y,z:t.z-34},n,x);pts+=n;papers++;last=`${n}점 · ${t.near?'발리송 과녁':m+'m'} · 피해 ${Math.round(s.d)}`;for(let i=0;i<4;i++)chips.put(t.x+dx,t.z+dz,t.y-2,rnd(-30,30),rnd(10,60),rnd(-60,-10),1.600,.8,.7,0xf1ead6,.9,160);
  if(t.pop&&run){run.hits++;run.score+=n*10+(x?50:0)+Math.round(Math.max(0,t.life)*8);t.life=0;t.shot=true}}
 const note_=()=>snd('ring',{v:.35,len:.8});
 function blast(n){if(!live||n.type!='g')return;let c=0;for(const t of tg){if(!t.on||t.pop||t.go)continue;const d=Math.hypot(t.x-n.x,t.y-n.y,(t.z-n.z)*.5);if(d>FRAG_R*.8)continue;c++;t.sv-=5*(1-d/FRAG_R);if(t.foot)t.down=t.down||.01;for(let i=0;i<5;i++)hole(t,rnd(-.85,.85),rnd(-.85,.85))}if(c){mark(false);last=`수류탄 · 과녁 ${c}개`}}
 /* ---------- the challenge ---------- */
 const LEN=30;function begin(){if(!live||run)return;run={t:-3,score:0,hits:0,shown:0,next:0,n:4};me.ammo=FUN.mag(me);me.rl=0;for(const t of tg)if(!t.pop){t.on=false;t.g.visible=false}FUN.ban('30초 도전','튀어나오는 과녁을 맞히세요');ui()}
 function finish(){const r=run,b=save.rng||0,best=r.score>b;run=null;for(const t of pops){t.on=false;t.g.visible=false}for(const t of tg)if(!t.pop){t.on=true;t.g.visible=true}if(best)apply(v=>{v.rng=r.score});last=`도전 ${r.score}점 · ${r.hits}/${r.shown}개`+(best?' · 최고 기록!':'');FUN.ban(r.score+'점',best?'최고 기록!':'최고 '+b+'점',best?'r2':'');snd(best?'win':'ring',{v:.6});ui()}
 function pop(){const t=pops.find(t=>!t.on&&t.fall<=.02);if(!t)return;let x,y,k=0;do{x=rnd(XL+40,XR-40);y=Y0-rnd(110,run.t<10?430:720)}while(++k<20&&pops.some(q=>q.on&&Math.abs(q.x-x)<56));Object.assign(t,{x,y,on:true,shot:false,sv:0,sw:0,down:0,fall:1,life:run.t<10?2.700:run.t<20?2.300:1.900});t.r=20;t.z=t.r+24;t.clean();t.g.position.set(x,24,y);t.g.visible=true;run.shown++;snd('nadehit',{x,y,z:20,r:1200,v:.35,rate:1.500})}
 function tick(dt){if(!live)return;me.hp=100;if(!all.includes(me))all.unshift(me);zone.r=5000;if(me.nade.g<3||me.nade.f<3){me.nade={g:3,f:3};nadeHud()}
  me.y=Math.max(1775,Math.min(1984,me.y));me.x=Math.max(XL+14,Math.min(XR-14,me.x));const now=performance.now()/1000;
  const zy=need();if(Math.abs(zero.y-zy)>.5){zero.y+=Math.sign(zy-zero.y)*Math.min(Math.abs(zy-zero.y),dt*620);zero.g.position.z=zero.y;zero.sv+=Math.sign(zy-zero.y)*dt*4}
  for(const t of tg){if(t.mv&&t.on){t.x=t.mv[0]+Math.sin(now*t.mv[2])*t.mv[1];t.g.position.x=t.x}
   if(t.foot){if(t.pop&&!t.on&&!t.g.visible)continue;if(t.down)t.down=Math.min(1,t.down+dt*5);if(t.pop&&t.on){t.life-=dt;if(t.life<=0)t.on=false}const f=t.pop?(t.on?0:1):t.down;t.fall+=(f-t.fall)*Math.min(1,dt*(f?14:11));if(t.pop&&!t.on&&t.fall>.97){t.g.visible=false;t.fall=0}t.p.rotation.x=-t.fall*1.500+t.sw*.2;if(t.pit&&t.down>=1&&(t.back+=dt)>3)t.down=0}
   else{t.sv+=(-t.sw*46-t.sv*2.600)*dt;t.sw+=t.sv*dt;t.sw=Math.max(-.7,Math.min(.7,t.sw));t.p.rotation.x=-t.sw*.55}}
  if(rackAt>0&&(rackAt-=dt)<=0)for(const t of tg)if(t.rack){t.down=0;t.clean()}
  if(run){const o=run.t;run.t+=dt;if(run.t<0){if(Math.ceil(-run.t)!==Math.ceil(-o)||o==-3)beep(660,0,.1,.3)}else{if(o<0){beep(990,0,.3,.4);tally.shots=tally.shots}if(run.t>=LEN)finish();else if((run.next-=dt)<=0){pop();run.next=run.t<10?1.050:run.t<20?.85:.68}}}ui()}
 let uiKey='';function ui(){const s=run?run.t<0?`준비 ${Math.ceil(-run.t)}`:`남은 시간 ${Math.ceil(LEN-run.t)}초 · ${run.score}점`:`발사 ${tally.shots} · 명중 ${hitShots} (${tally.shots?Math.min(100,Math.round(hitShots/tally.shots*100)):0}%) · 평균 ${papers?(pts/papers).toFixed(1):'0.0'}점 · 10점 ${tens}번`,l=run?`맞힌 과녁 ${run.hits}개`:last||'과녁을 맞혀 보세요',d='1번 과녁 '+DIST[dist]+'m',g=run?'도전 그만하기':'30초 도전'+(save.rng?` (최고 ${save.rng})`:''),k=s+l+d+g;if(k===uiKey&&E('tgo'))return;uiKey=k;E('tstat').textContent=s;E('tlast').textContent=l;E('tdist').textContent=d;E('tgo').textContent=g}
 const move_=()=>{dist=(dist+1)%DIST.length;snd('nadehit',{v:.3});ui()},go=()=>{if(run)finish();else begin()};
 {const r=E('treset'),mk=(id,f,ttl)=>{const b=document.createElement('button');b.id=id;b.type='button';b.title=ttl;b.onclick=e=>{e.currentTarget.blur();if(live)f()};r.before(b);return b};mk('tgo',go,'단축키 X');mk('tdist',move_,'단축키 Y');r.textContent='과녁 새로 달기';r.addEventListener('click',()=>{if(live){reset();ui()}});}
 addEventListener('keydown',e=>{if(!live||!training||!on||e.repeat||/INPUT|TEXTAREA/.test(e.target.tagName)||e.ctrlKey||e.metaKey)return;if(e.code=='KeyX')go();else if(e.code=='KeyY')move_()});
 function map(g,k){if(!live)return;for(const t of tg)if(t.on){g.fillStyle=t.steel?'#5fd0ff':'#ff5a4a';g.beginPath();g.arc(t.x*k,t.y*k,t.steel?1.6:2.4,0,TAU);g.fill()}}
 return{scenery,floor,start,furnish(){furnish();reset();ui();if(views.zone)views.zone.visible=false;views.mini=null},stop,hit,blast,tick,map,get on(){return live},get count(){return tg.filter(t=>!t.pop&&!t.go).length},dbg:{get tg(){return tg},get run(){return run},get pops(){return pops},begin,lane,get last(){return last}}}})();
