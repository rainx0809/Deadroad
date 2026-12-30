/* Zombie defence (save.mode "zombie", alone or two to four friends in a room): ten waves on top of the perk rules in fun.js,
   a boss on waves 4, 7 and 10. Zombies are entries of `all` with zb set; index.html hands their thinking to brain() here.
   With friends one device (the first of the match order still playing) runs the zombies and sends them to the others, where they
   are puppets (pup). Everybody works out their own hits and reports the damage as running totals, so a lost message costs nothing;
   everybody decides their own health. If the running device leaves or its app goes to the background, the next one
   takes over with a higher term (zh) and the zombies it already shows; the old one steps back when it sees that. */
HORDE=(()=>{
 const LAST=10,REST=6,mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
 const S={on:false,coop:false,raid:false,LAST,wave:0,won:false,bosses:0,MUL:{easy:1,norm:1.4,hard:2}};
 const bar=mk('div','hud');bar.id='hw';bar.hidden=true;bar.innerHTML='<small></small><b class="num"></b>';const dead=mk('div','hud');dead.id='hdead';dead.hidden=true;dead.append(mk('b','','쓰러졌어요'),mk('span','','동료가 이번 웨이브를 막으면 되살아나요'));document.body.append(bar,dead);
 // sp speed, d bite, big size, c skin colour, from: first wave it appears, w: how often
 const KIND={walk:{n:'좀비',hp:44,sp:92,d:11,c:[.58,.86,.44],from:1,w:10},run:{n:'질주 좀비',hp:28,sp:188,d:8,c:[.9,.86,.22],from:2,w:5},spit:{n:'독침 좀비',hp:40,sp:88,d:9,c:[.76,.52,.95],from:3,w:3},boom:{n:'폭탄 좀비',hp:34,sp:150,d:0,c:[1,.42,.32],from:5,w:3},tank:{n:'덩치 좀비',hp:190,sp:70,d:22,big:1.35,c:[.4,.74,.78],from:6,w:2}};
 const NEW={2:'빠른 질주 좀비가 섞여 있어요',3:'독침을 옆으로 피하세요',5:'폭탄 좀비는 멀리서 터뜨리세요',6:'덩치 좀비는 튼튼해요'};
 const BOSS={4:{k:'rhino',n:'돌진왕 「코뿔소」',tip:'빨간 길에서 비키고, 벽에 박으면 공격하세요',hp:900,sp:112,d:20,big:1.6,c:[.9,.5,.35],fit:'knight',hat:'horn',sx:'m'},7:{k:'queen',n:'포자 여왕 「버섯비」',tip:'빨간 원 밖으로 피하세요',hp:1500,sp:96,d:16,big:1.55,c:[.8,.5,.98],fit:'gold',hat:'crown',sx:'f'},10:{k:'giant',n:'도로의 파괴자 「대지진」',tip:'땅을 내려찍는 순간 점프하세요',hp:2700,sp:84,d:26,big:2.05,c:[.42,.78,.72],fit:'vest',hat:'horn',sx:'m'}};
 const DF={easy:{hp:.75,hit:.55,n:.8},norm:{hp:1.15,hit:1.15,n:1.05},hard:{hp:1.5,hit:1.6,n:1.3}},df=()=>DF[S.coop?S.diff:save.diff]||DF.easy,CAP=()=>(qual>1?9:COARSE?13:18)+(S.coop?3:0);
 const IDS=['walk','run','spit','boom','tank','b4','b7','b10','titan','gen'],FITS_=['basic','vest','army','suit'];
 let downT=0,st,t,queue,spawnT,tele,booms,id,boss,quiet,moan,PL=[],hosting=true,order=[],mine='',leadT=0,sent=0,evs=[],en=0,seenEv=0,zn=0,lastZ=0,qn=0,dmg=new Map(),gone=new Map(),dmgSent=0,dirty=false,lostT=0,size=1,term=0,chief='',heard=0;
 const rnd=n=>Math.random()*n,zs=()=>all.filter(e=>e.zb),peerId=()=>{const p=room&&room.peers().find(p=>p.sameTab);return p&&p.peer};
 // everybody still standing
 const players=()=>{const l=me.hp>0?[me]:[];if(S.coop)for(const o of others.values())if(o.hp>0&&all.includes(o))l.push(o);return l};
 const near1=(x,y)=>{let b=null,d=1e9;for(const u of PL)if(u.hp>0){const q=D(u.x-x,u.y-y);if(q<d){d=q;b=u}}return b};
 const ev=(...a)=>{if(S.coop&&hosting){evs.push([++en,...a]);if(evs.length>40)evs.shift()}};
 function start(info){const rd=S.raid;stop();if(plain||(multi?!S.coop:save.mode!=(rd?'boss':'zombie'))||!FUN.on)return;S.raid=rd;S.LAST=rd?3:LAST;S.on=true;downT=0;S.bosses=0;S.diff=info&&LEVELS[info.df]?info.df:'easy';hosting=true;order=[];evs=[];en=seenEv=zn=lastZ=qn=0;dmg=new Map();gone=new Map();dirty=false;leadT=sent=lostT=dmgSent=heard=S.t=0;term=0;chief='';PL=[me];size=1;S.bt=-9;S.wave=0;S.won=false;st='rest';t=3;queue=[];tele=[];booms=[];spawnT=0;id=0;boss=null;quiet=0;moan=2;all=[me];zone={x:M/2,y:M/2,r:M*.74};
  // the player starts in the open middle part of the map
  for(let i=0;i<80;i++){const p=spot();if(D(p.x-M/2,p.y-M/2)<520&&!pocket(p.x,p.y,p.z)){Object.assign(me,p);break}}
  if(rd){RAID.start();const[x,y]=WORLD.start(mapIx());Object.assign(me,{x,y,z:ground(x,y)});t=2.2}
  if(S.coop){order=info.gp;mine=peerId();size=order.length;chief=order[0];hosting=chief===mine;term=hosting?1:0;const k=Math.max(0,order.indexOf(mine)),a=k*1.571;me.x+=Math.cos(a)*34;me.y+=Math.sin(a)*34;me.z=ground(me.x,me.y);if(blocked(me.x,me.y,15,me.z))unstick(me);room.presence({zs:null,zw:null,ze:null,zd:null,zh:term})}
  me.a=Math.atan2(M/2-me.y,M/2-me.x);me.nade.g=2;nadeHud();document.body.classList.add('horde');bar.hidden=false;hud()}
 function stop(){if(S.raid)RAID.stop();S.raid=false;if(S.on&&S.coop&&room)room.presence({zs:null,ze:null,zd:null,zh:0});S.on=false;tele=[];bar.hidden=true;dead.hidden=true;document.body.classList.remove('horde')}
 /* ---------- spawning ---------- */
 function place(e,near){const l=PL.filter(u=>u.hp>0),c=l[Math.random()*l.length|0]||me;for(let i=0;i<60;i++){const a=rnd(6.283),r=(near||400)+rnd(near?120:260),x=c.x+Math.cos(a)*r,y=c.y+Math.sin(a)*r;if(x<40||y<40||x>M-40||y>M-40||blocked(x,y,24)||ground(x,y)<-60&&S.raid||TH.r&&D(x-M/2,y-M/2)>TH.r-40||pocket(x,y,ground(x,y)))continue;const p={x,y,z:ground(x,y)};if(i<40&&l.some(u=>D(u.x-x,u.y-y)<240||seen({x:u.x,y:u.y,z:(u.z||0)+30},{...p,c:false})))continue;return Object.assign(e,p,{vz:0,wp:null,ox_:x,oy_:y})}
  return Object.assign(e,spot(),{vz:0,wp:null})}
 // the look follows from the number, so every device builds the same zombie
 function mk_(zi,ki,hp,mhp){if(ki>7)return RAID.make(zi,ki,hp,mhp);const b=ki>4?BOSS[[4,7,10][ki-5]]:null,k=IDS[ki],q=b||KIND[k];return{zb:b?'boss':k,zi,ki,bot:true,name:q.n,tag:'z'+zi,hp,mhp,lhp:hp,ar:0,w:'zb',ammo:1e6,rl:0,cd:9,a:0,z:0,vz:0,t:0,c:false,big:q.big||1,fit:b?b.fit:FITS_[zi%4],hat:b?b.hat:zi%5?'none':'white',sx:b?b.sx:zi*7%11<5?'f':'m',hr:b?'#1c1a2a':'#23291f',zc:q.c,sp:b?b.sp:q.sp*(.9+(zi*13%20)/100),at:b?1:rnd(1),wind:0,...(b?{kind:b.k,boss:true,bd:b.d,skill:3,sum:9}:{})}}
 function add_(k){const ki=IDS.indexOf(k),hp=Math.round(KIND[k].hp*df().hp*(1+.055*(S.wave-1))*(1+.45*(size-1))),e=place(mk_(++id,ki,hp,hp));all.push(e);puff(e);return e}
 const puff=e=>{for(let i=0;i<7;i++)smoke.put(e.x+rs(20),(e.z||0)+4,e.y+rs(20),rs(60),40,rs(60),8,34,.8,0x6a8a4a,.5,0,2)};
 function fillQ(n){const w=S.wave,L=Object.entries(KIND).filter(([,q])=>q.from<=w),sum=L.reduce((a,[,q])=>a+q.w,0),l=[];for(let i=0;i<n;i++){let r=rnd(sum),k='walk';for(const[a,q]of L)if((r-=q.w)<0){k=a;break}l.push(k)}return l}
 // told to every player when a wave starts
 function announce(w,n){if(S.raid){RAID.announce(w);return}const b=BOSS[w];if(b){FUN.ban(b.n,b.tip,'bad');shake(.4)}else FUN.ban('웨이브 '+w,NEW[w]||`좀비 ${n}마리가 몰려옵니다`,NEW[w]?'bad':'r1');sound('go')}
 function wave(){S.wave++;st='fight';quiet=0;if(S.raid){const hp=RAID.hp(S.coop?S.diff:save.diff,size),e=mk_(++id,8,hp,hp);boss=e;all.push(e);FUN.setBoss(e);announce(1);hud();return}const w=S.wave,b=BOSS[w],n=Math.round((5+w*2.6)*df().n*(b?.55:1)*(1+.45*(size-1)));queue=fillQ(n);if(NEW[w]){const k=Object.keys(KIND).find(k=>KIND[k].from===w);if(k)queue[0]=queue[1]=k}spawnT=.3;
  if(b){const hp=Math.round(b.hp*df().hp*(1+.75*(size-1))),e=place(mk_(++id,5+[4,7,10].indexOf(w),hp,hp),330);boss=e;all.push(e);puff(e);FUN.setBoss(e)}announce(w,n);hud()}
 function clearTele(){tele.forEach(q=>scene.remove(q.m));tele=[]}
 // every player gets the break: health, supplies next to them, and whoever was down stands up again
 function relief(w){boss=null;clearTele();if(w>=S.LAST){S.won=true;st='won';if(me.hp<=0)rise();return}st='rest';supply(30);
  FUN.ban(`웨이브 ${w} 돌파!`,'체력 +30 · 주변에 보급품이 떨어졌어요','r2');uiSound('up');if(w%3==0)setTimeout(()=>{if(on&&S.on)FUN.drop()},2200)}
 function supply(n){if(me.hp<=0)rise();me.hp=Math.min(100,me.hp+n);me.hq=me.hp;for(const k of['h','h','g','f']){for(let i=0;i<30;i++){const a=rnd(6.283),r=90+rnd(170),x=me.x+Math.cos(a)*r,y=me.y+Math.sin(a)*r;if(x>50&&y>50&&x<M-50&&y<M-50&&!blocked(x,y,20)&&!(S.raid&&ground(x,y)<-60)&&!(TH.r&&D(x-M/2,y-M/2)>TH.r-30)){items.push({x,y,z:ground(x,y),k,id:myTag+ ++zn});break}}}}
 function cleared(){t=REST;relief(S.wave)}
 function rise(){const u=players()[0]||me;Object.assign(me,{x:u.x+30,y:u.y,z:u.z||0,hp:55,vz:0,mx:0,my:0,last:null,rl:0,cd:.4,blind:0});if(blocked(me.x,me.y,15,me.z)&&!unstick(me))Object.assign(me,{x:u.x,y:u.y,z:u.z||0});if(!all.includes(me))all.push(me);lastHp=me.hp;me.hq=me.hp;dead.hidden=true;downT=0;FUN.god=3;gun();sound('go')}
 /* ---------- damage ---------- */
 const live=()=>me.hp>0;
 // true when a hit from `by` must not count here: zombies are hurt only by this device's player, players only by zombies and themselves
 const skip=(h,by)=>S.on&&!!by&&(h.zb?by!==me:by!==h&&!by.zb);
 const hit=(e,u,d,push)=>{if(u===me){bite(e,d);if(push)push_(e,push)}else if(u)ev('b',e.zi,u.tag,d,push||0)};
 function bite(e,d){if(!live())return;let c=1;if(S.raid){const n=S.t-(S.bt||0);c=n>=0&&n<.45?.35:1;if(c==1)S.bt=S.t}// boss battle: hits landing together do not stack up
  const k=FUN.take(me,d*c*(S.raid?RAID.hit():df().hit),e);if(me.hp>0&&k>0)me.last={by:e,w:'zb',head:false};me.hp-=k;shake(Math.min(.5,.12+d/90));sound('hit',e.x,e.y)}
 const push_=(e,v)=>{const a=Math.atan2(me.y-e.y,me.x-e.x);me.mx=Math.cos(a)*v;me.my=Math.sin(a)*v;if(me.vz==0)me.vz=150};
 /* a red mark on the ground that turns into an attack after T seconds */
 let MR,MF,GR,GP;
 function warn(q){if(!MR){MF=new T.MeshBasicMaterial({color:0xff3b30,transparent:true,opacity:.3,depthWrite:false,side:T.DoubleSide,fog:false});MR=new T.MeshBasicMaterial({color:0xff6a50,transparent:true,opacity:.9,depthWrite:false,side:T.DoubleSide,fog:false});GR=new T.RingGeometry(.94,1,48);GP=new T.CircleGeometry(1,48)}
  if(S.raid){const g=RAID.mark(q);if(g){q.gz=0;put_(q,g);return}}if(q.act=='r'){q.len=520;q.wd=64}const g=new T.Group(),hi=(...l)=>Math.max(...l.map(([x,y])=>ground(Math.max(1,Math.min(M-1,x)),Math.max(1,Math.min(M-1,y)))));let z;
  if(q.r){const f=q.f_=new T.Mesh(GP,MF),r=new T.Mesh(GR,MR);f.rotation.x=r.rotation.x=-Math.PI/2;f.position.y=.4;r.scale.set(q.r,q.r,1);g.add(f,r);z=hi([q.x,q.y],[q.x+q.r,q.y],[q.x-q.r,q.y],[q.x,q.y+q.r],[q.x,q.y-q.r])}
  else{const f=q.f_=new T.Mesh(geo.box,MF),l=q.len;f.scale.set(1,1,q.wd);g.add(f);g.rotation.y=-q.a;z=hi([q.x,q.y],[q.x+Math.cos(q.a)*l/2,q.y+Math.sin(q.a)*l/2],[q.x+Math.cos(q.a)*l,q.y+Math.sin(q.a)*l])}
  g.traverse(m=>{if(m.isMesh){m.userData.keep=m.userData.baked=true;m.renderOrder=2}});g.position.set(q.x,z+2,q.y);q.gz=z;put_(q,g)}
 function put_(q,g){ev('w',q.act,Math.round(q.x),Math.round(q.y),q.r||0,+(q.a||0).toFixed(3),+q.T.toFixed(2),q.zi);q.m=g;q.t=q.T;scene.add(g);tele.push(q);grow(q)}
 function grow(q){const k=Math.max(.02,1-q.t/q.T);if(!q.f_){if(q.grow)q.grow(k);return}if(q.r)q.f_.scale.set(q.r*k,q.r*k,1);else{q.f_.scale.x=q.len*k;q.f_.position.x=q.len*k/2}}
 function burst(x,y,r,c){const z=ground(x,y);for(let i=0;i<14;i++){const a=i/14*6.283;glow.put(x,z+8,y,Math.cos(a)*r*2.2,40,Math.sin(a)*r*2.2,30,8,.4,c,.8);smoke.put(x+Math.cos(a)*r*.5,z+4,y+Math.sin(a)*r*.5,Math.cos(a)*r,40,Math.sin(a)*r,14,50,.8,TH.dirt[1],.5,0,2)}}
 /* ---------- thinking ---------- */
 function walk(e,x,y,sp,dt){const a=Math.atan2(y-e.y,x-e.x)+(e.side>0?(e.sd||1)*1.25:0);e.side=(e.side||0)-dt;let vx=Math.cos(a)*sp,vy=Math.sin(a)*sp;for(const o of all)if(o!==e&&o.zb){const q=D(e.x-o.x,e.y-o.y),m=13*(e.big+o.big);if(q<m&&q>.01){vx+=(e.x-o.x)/q*(m-q)*5;vy+=(e.y-o.y)/q*(m-q)*5}}
  const ox=e.x,oy=e.y;move(e,vx*dt,vy*dt);if(e.vz==0&&D(e.x-ox,e.y-oy)<sp*.35*dt){if(rnd(1)<.4)e.vz=275;else{e.side=.55;e.sd=rnd(1)<.5?-1:1}}}
 const turn=(e,a,k)=>{e.a+=Math.atan2(Math.sin(a-e.a),Math.cos(a-e.a))*Math.min(1,k)};
 function brain(e,dt){if(e.pup){puppet(e,dt);return}if(e.zb=='titan'||e.zb=='gen'){RAID.brain(e,dt);return}gravity(e,dt);const u=near1(e.x,e.y);if(!u)return;const uz=u.z||0,dx=u.x-e.x,dy=u.y-e.y,d=D(dx,dy),dz=uz-(e.z||0),q=e.boss?null:KIND[e.zb],P=FUN.pace(e),face=Math.atan2(dy,dx),reach=26+10*e.big;e.at-=dt;e.p=0;e.dist=d;e.tz=uz;
  if((e.blind=Math.max(0,(e.blind||0)-dt))>0){e.wind=0;return}
  if((e.lk=(e.lk||0)-dt)<0){e.lk=.2+rnd(.15);e.vis=seen({x:e.x,y:e.y,z:(e.z||0)+25},{x:u.x,y:u.y,z:uz,c:u.c})}
  if(e.boss&&special(e,d,dt,P,face,u))return;
  // bite: a short wind-up that can be dodged by stepping back
  if(e.wind>0){turn(e,face,dt*6);if((e.wind-=dt*(P<.6?.4:1))<=0){e.ammo--;if(d<reach+10&&Math.abs(dz)<46*e.big)hit(e,u,e.boss?e.bd:q.d)}return}
  if(e.fuse>0){if((e.fuse-=dt)<=0){e.hp=0;e.last={by:e,w:'zb'};booms.push({x:e.x,y:e.y,z:e.z,by:e})}return}
  if(e.zb=='boom'){if(d<62&&Math.abs(dz)<60){e.fuse=.5;if(SND)SND.beep(1200,0,.4,.4);return}}
  else if(d<reach&&Math.abs(dz)<44*e.big&&e.at<=0){e.wind=e.zb=='run'?.25:.4;e.at=1.15;return}
  if(e.zb=='spit'&&e.vis&&d<430&&d>70){turn(e,face,dt*7);if(e.at<=0){e.at=2.4+rnd(1);e.ammo--;const L=Math.hypot(dx,dy,dz+22-34)||1,v=330;spit(e,e.x,e.y,(e.z||0)+34,dx/L*v,dy/L*v,(dz+22-34)/L*v)}if(d<300)return}
  // someone standing on a crate or roof is reached with a leap
  if(dz>36&&dz<230&&d<170&&e.vz==0&&e.at<.8&&(e.lp=(e.lp||0)-dt)<0){e.lp=2.2;e.vz=Math.sqrt(1300*(dz+26))}
  if(e.vz!=0&&dz>0&&dz<230&&d<200){turn(e,face,dt*8);move(e,Math.cos(face)*170*dt,Math.sin(face)*170*dt);return}
  let x=u.x,y=u.y;if(WORLD&&(!e.vis||d>170||Math.abs(dz)>30)){const w=WORLD.way(e,u.x,u.y,uz,dt);if(w){x=w.x;y=w.y}}turn(e,Math.atan2(y-e.y,x-e.x),dt*7);const sp=e.sp*P*(d>650?1.7:1);if(d>reach-6)walk(e,x,y,sp,dt);
  // left behind far away or caught somewhere: comes back out of the ground nearby
  e.far=(e.far||0)+dt;if(d<330||D(e.x-(e.ox_??e.x),e.y-(e.oy_??e.y))>90){if(d<330||d<700)e.far=0;e.ox_=e.x;e.oy_=e.y}if(e.far>7){e.far=0;place(e);puff(e)}}
 function spit(e,x,y,z,vx,vy,vz){ev('s',e.zi,...[x,y,z,vx,vy,vz].map(Math.round));shots.push({x,y,z,vx,vy,vz,d:KIND.spit.d*df().hit/fair(me,e)*1.4,o:e,w:'zb',sk:'toxic',l:1.7});sound('toss',x,y)}
 /* boss moves; true while one is running */
 function special(e,d,dt,P,face,u){const fast=e.hp<e.mhp*.5?.72:1;
  if(e.stun>0){e.stun-=dt;if(rnd(1)<dt*8)glow.put(e.x+rs(30),e.z+70*e.big,e.y+rs(30),0,20,0,10,4,.5,0xffe36b,1);return true}
  if(e.dash>0){e.dash-=dt;const ox=e.x,oy=e.y;for(let i=0;i<3;i++)move(e,Math.cos(e.da)*600*dt/3,Math.sin(e.da)*600*dt/3);smoke.put(e.x,e.z+6,e.y,rs(40),20,rs(40),16,60,.7,TH.dirt[1],.5,0,2);for(const o of PL)if(o.hp>0&&!e.hitme.includes(o)&&D(o.x-e.x,o.y-e.y)<44&&Math.abs((o.z||0)-e.z)<60){e.hitme.push(o);hit(e,o,34,420)}
   if(D(e.x-ox,e.y-oy)<600*dt*.3){e.dash=0;e.stun=2.2;shake(.5);sound('land',e.x,e.y);FUN.ban('기절!','지금 공격하세요','r1')}return true}
  if(e.fly){turn(e,face,dt*4);e.fl+=dt;const k=Math.min(1,e.fl/e.fT);e.x=e.fx+(e.tx-e.fx)*k;e.y=e.fy+(e.ty-e.fy)*k;const g0=ground(e.fx,e.fy),g=ground(e.tx,e.ty);e.vz=0;e.z=g0+(g-g0)*k+Math.sin(Math.PI*k)*190;if(k>=1){e.fly=false;e.z=g;if(blocked(e.x,e.y,15,e.z))unstick(e)}return true}
  if(e.cast>0){e.cast-=dt;turn(e,face,dt*5);return true}
  e.skill-=dt;
  if(e.kind=='rhino'&&e.skill<=0&&d<620&&e.vis){e.skill=4.6*fast;e.cast=.95*fast;const a=Math.atan2(u.y+(u.my||0)*.3-e.y,u.x+(u.mx||0)*.3-e.x);e.a=a;warn({act:'r',x:e.x,y:e.y,a,T:.95*fast,zi:e.zi});return true}
  if(e.kind=='queen'){if((e.sum-=dt)<0){e.sum=11*fast;if(all.length<CAP()+3)for(let i=0;i<3;i++)add_(i?'walk':'run');FUN.ban('좀비 소환!','','bad');cry(e)}
   if(e.skill<=0&&d<700){e.skill=4.4*fast;e.cast=.7;e.ammo--;cry(e);const l=PL.filter(o=>o.hp>0);for(let i=0,n=5+l.length;i<n;i++){const o=l[i%l.length]||u,f=i<l.length,g=i>=l.length&&i<l.length*2,a=rnd(6.283),r=f?0:80+rnd(210);warn({act:'q',x:o.x+(g?(o.mx||0)*.9:Math.cos(a)*r),y:o.y+(g?(o.my||0)*.9:Math.sin(a)*r),r:78,T:1.25+i*.12,zi:e.zi})}return true}}
  if(e.kind=='giant'){if((e.sum-=dt)<0){e.sum=14*fast;if(all.length<CAP())for(let i=0;i<2;i++)add_(i?'boom':'run')}
   if(e.skill<=0&&d<560){e.skill=4.8*fast;const L=Math.min(1,Math.max(0,d-30)/d);let x=e.x+(u.x-e.x)*L,y=e.y+(u.y-e.y)*L;if(blocked(x,y,20)){x=u.x;y=u.y}Object.assign(e,{fly:true,fl:0,fT:1.15*fast,fx:e.x,fy:e.y,tx:x,ty:y});cry(e);sound('jump');
    warn({act:'g',x,y,r:190,T:1.15*fast,zi:e.zi});return true}}
  return false}
 /* what happens when a mark runs out; every device looks after its own player */
 const byId=zi=>all.find(e=>e.zi===zi)||boss||mk_(0,5,1,1);
 const ACT={r(q){const e=all.find(e=>e.zi===q.zi);if(e&&!e.pup){e.dash=.86;e.da=q.a;e.hitme=[];e.ammo--}if(e){sound('slide');cry(e)}},
  q(q){burst(q.x,q.y,q.r,0xc07aff);sound('hit',q.x,q.y);if(live()&&D(me.x-q.x,me.y-q.y)<q.r&&me.z-q.gz<70)bite(byId(q.zi),24)},
  g(q){const e=byId(q.zi),d=D(me.x-q.x,me.y-q.y);shake(d<700?1:.3);burst(q.x,q.y,q.r,0xffa04a);sound('land',q.x,q.y);sound('g',q.x,q.y);if(!live()||d>=q.r)return;if(me.z-floorAt(me.x,me.y,me.z)<9&&Math.abs(me.z-q.gz)<70){bite({...e,x:q.x,y:q.y},38);push_({x:q.x,y:q.y},300)}else FUN.ban('점프 성공!','','r1')}};
 for(const k of['st','sl','ms','ch','lz','er','rg','lt','cn','dv','ld','tl','tw','gs','ov'])ACT[k]=q=>S.raid&&RAID.ACT[k]&&RAID.ACT[k](q);
 const cry=e=>{if(SND&&SND.ok)SND.play('ow_M',{x:e.x,y:e.y,z:e.z||0,r:1100,v:1,rate:.45,var:.1})};
 /* index.html reports everyone who falls */
 function died(e,k){if(e===me){if(S.coop){dead.hidden=false;dead.lastChild.textContent=S.raid?'잠시 뒤 다시 일어납니다. 동료가 버텨야 해요':'동료가 이번 웨이브를 막으면 되살아나요';downT=0;setScope(false);aim=null;mouse.down=false;fireT=null;duck=false}return}if(!e.zb)return;if(e.zb=='gen')RAID.broke(e);if(e.zb=='titan'){if(!S.bosses)RAID.dead(e);S.bosses=1;boss=null}if(e.pup){if(!e.lost){count_(e);gone.set(e.zi,S.t)}}
  const own=!!k&&k.by===me;if(S.coop&&hosting&&k&&k.by&&!k.by.zb&&!e.lost)ev('k',e.zi,own?myTag:k.by.tag||'');if(e.zb=='boom'&&!(e.fuse<=0))booms.push({x:e.x,y:e.y,z:e.z,by:own?me:e.fz?e:S.coop?null:e});if(e.boss&&!S.raid){S.bosses=Math.max(S.bosses,[4,7,10].filter(w=>w<=S.wave).length);boss=null;shake(1);burst(e.x,e.y,150,0xffd34d);if(hosting)for(const o of all)if(o.zb&&!o.boss&&o!==e&&o.hp>0)o.blind=2}}
 function tick(dt){S.t=(S.t||0)+dt;if(S.coop)net(dt);PL=players();
  for(const b of booms.splice(0))explode({type:'g',x:b.x,y:b.y,z:(b.z||0)+14,by:b.by||{name:'동료'},m:new T.Object3D(),k:b.by===me?.7:(S.raid?.42*RAID.hit():.95*df().hit)/Math.max(.2,fair(me,b.by||me)),r:.6});
  if(S.raid)RAID.tick(dt);
  tele=tele.filter(q=>{q.t-=dt;if(q.t<=0){scene.remove(q.m);ACT[q.act](q);return false}grow(q);return true});
  if(me.hp<=0){if(!S.coop){end('탈락','');return}
   // everybody down: over. Otherwise watch a friend until the wave is held
   if(!PL.length&&st!='won'){if((lostT+=dt)>1.5){end('탈락','');return}}else{lostT=0;if(S.raid&&u_()&&(downT+=dt)>18){rise();me.hp=me.hq=70}const u=PL[0];if(u){const x=u.x-Math.cos(me.a)*95,y=u.y-Math.sin(me.a)*95,k=Math.min(1,dt*7);me.x+=(x-me.x)*k;me.y+=(y-me.y)*k;me.z+=(Math.max(u.z||0,ground(Math.max(1,Math.min(M-1,x)),Math.max(1,Math.min(M-1,y))))+34-me.z)*k;me.vz=0}}}
  if((moan-=dt)<0){moan=1.4+rnd(2.4);const l=zs().filter(e=>D(e.x-me.x,e.y-me.y)<520),e=l[l.length*Math.random()|0];if(e&&SND&&SND.ok)SND.play(e.sx=='f'?'ow_F':'ow_M',{x:e.x,y:e.y,z:e.z||0,r:560,v:.5,rate:.42+rnd(.16)})}
  if(st=='won'){if(S.raid&&!RAID.done){hud();return}if(FUN.win(dt)){if(S.raid&&RAID.win)RAID.win();end('우승','')}return}
  if(!hosting){if(st=='rest')t-=dt;hud();return}
  if(S.raid&&st=='fight'){if(!boss){for(const e of all)if(e.zb)e.hp=0,e.last=null;all=all.filter(e=>!e.zb);relief(S.LAST)}else if(RAID.step(boss,S.wave)){S.wave++;clearTele();boss.cast=boss.dash=boss.stun=0;boss.go=boss.sweep=false;boss.next=2.2;boss.seq=0;S.rt=0;RAID.gens(size,S.coop?S.diff:save.diff,S.wave,()=>++id);announce(S.wave);for(let i=0;i<Math.min(6,({easy:1,norm:2,hard:3}[S.coop?S.diff:save.diff]||1)+size);i++)add_(i%3==2?'boom':'run')}else if(S.wave>1&&(S.rt=(S.rt||0)+dt)>({norm:24,hard:17}[S.coop?S.diff:save.diff]||34)){// reinforcements
   S.rt=0;if(zs().filter(e=>e.zb!='gen'&&e.zb!='titan').length<3+size)for(let i=0;i<1+size;i++)add_(i%3==1?'boom':'run')}hud();return}
  const n=zs().length;
  if(st=='rest'){if((t-=dt)<=0)wave();hud();return}
  if(queue.length&&(spawnT-=dt)<0&&n<CAP()){spawnT=n<4?.25:Math.max(.35,1.15-S.wave*.07)/(1+.3*(size-1));add_(queue.shift())}
  if(!queue.length&&!n)cleared();
  // the last few come to the players instead of being searched for
  if(!queue.length&&n<=3&&n&&!boss){if((quiet+=dt)>9){quiet=0;for(const e of zs()){const u=near1(e.x,e.y);if(u&&D(e.x-u.x,e.y-u.y)>420){place(e,260);puff(e)}}}}else quiet=0;hud()}
 /* ---------- playing together ---------- */
 function count_(e){const d=e.lhp-e.hp;if(d>.01){const v=(dmg.get(e.zi)||0)+d;dmg.delete(e.zi);dmg.set(e.zi,v);dirty=true}e.lhp=e.hp}
 function net(dt){const in_=room.peers().filter(p=>p.sameTab||p.presence.m===match&&!p.presence.ready).map(p=>[p.peer,p.sameTab?term:+p.presence.zh||0]).sort((a,b)=>b[1]-a[1]||order.indexOf(a[0])-order.indexOf(b[0])),top=in_[0]||[mine,0],was=chief;
  chief=top[1]>0?top[0]:'';if(chief!==was)heard=S.t;
  if(hosting){leadT=chief===mine?0:leadT+dt}else if(chief?S.t-heard>(lastZ?4:9):S.t>(lastZ?0:8))leadT+=dt;else leadT=0;
  if(hosting&&leadT>.3){hosting=false;term=0;leadT=0;heard=S.t;room.presence({zh:0,zs:null,ze:null,zw:null});for(const e of zs())Object.assign(e,{pup:true,nx:e.x,ny:e.y,nz:e.z,na:e.a,lhp:e.hp})}
  if(!hosting&&leadT>1+1.5*Math.max(0,order.filter(q=>q!==chief&&in_.some(p=>p[0]===q)).indexOf(mine))){hosting=true;leadT=0;term=top[1]+1;chief=mine;room.presence({zh:term});en=Math.max(en,seenEv)+50;evs=[];id=Math.max(id,0,...zs().map(e=>e.zi),...gone.keys())+20;queue=fillQ(qn);spawnT=1;zn+=1000;if(st=='rest')t=Math.max(t,1);for(const e of zs())Object.assign(e,{pup:false,vz:0,at:1,wind:0,stun:0,fuse:0,fly:false,dash:0,cast:0,wp:null})}
  if(hosting){if(S.t-sent>.07){sent=S.t;room.presence({zw:[S.wave,st=='rest'?0:st=='fight'?1:2,+Math.max(0,t).toFixed(1),queue.length,Math.round(S.t*100)],ze:evs,zs:zs().map(e=>[e.zi,e.ki,Math.round(e.x),Math.round(e.y),Math.round(e.z||0),+e.a.toFixed(2),Math.ceil(e.hp),e.mhp,(e.stun>0?1:0)|(e.fuse>0?2:0)|(e.blind>0?4:0),1e6-e.ammo])})}}
  else if(dirty&&S.t-dmgSent>.07){dmgSent=S.t;dirty=false;room.presence({zd:[...dmg].slice(-40).map(([a,b])=>[a,Math.round(b*10)/10])})}
  for(const[k,v]of gone)if(S.t-v>6){gone.delete(k);dmg.delete(k)}}
 /* state of a friend: damage they dealt and, from the leading device, the zombies */
 function peer(pid,q,o){if(!o.zt)o.zt=new Map();if(Array.isArray(q.zd))for(const a of q.zd){if(!Array.isArray(a)||!a.every(Number.isFinite))continue;const was=o.zt.get(a[0])||0,d=a[1]-was;if(d<=0)continue;o.zt.set(a[0],a[1]);if(!hosting)continue;const e=all.find(e=>e.zi===a[0]);if(e&&e.hp>0){e.hp-=Math.min(5000,d);e.last={by:o,w:'r',head:false}}}
  if(!hosting&&pid===chief)read(q,o)}
 function read(q,o){const w=q.zw;if(!Array.isArray(w)||!w.every(Number.isFinite)||w[4]===lastZ)return;heard=S.t;
  // a late start: what already happened is not played again
  if(!lastZ&&Array.isArray(q.ze)&&w[0]>1)for(const v of q.ze)if(Array.isArray(v)&&v[0]>seenEv)seenEv=v[0];lastZ=w[4];
  if(w[0]>S.wave&&w[1]===1){S.wave=w[0];st='fight';announce(w[0],w[3]+(Array.isArray(q.zs)?q.zs.length:0))}else if(w[1]!==1&&st=='fight'&&w[0]===S.wave)relief(w[0]);else if(w[0]>S.wave)S.wave=Math.min(S.LAST,w[0]);if(w[1]===0)t=w[2];if(w[1]===2&&!S.won){S.won=true;st='won';if(me.hp<=0)rise()}qn=Math.max(0,Math.min(200,w[3]));
  const here=new Set();if(Array.isArray(q.zs))for(const a of q.zs.slice(0,40)){if(!Array.isArray(a)||a.length<10||!a.every(Number.isFinite)||!IDS[a[1]])continue;const[zi,ki,x,y,z,an,hp,mhp,f,am]=a;here.add(zi);if(gone.has(zi)&&S.t-gone.get(zi)<2)continue;let e=all.find(e=>e.zi===zi);
   if(!e){gone.delete(zi);e=Object.assign(mk_(zi,ki,hp,Math.max(1,mhp)),{x,y,z,a:an,pup:true});all.push(e);puff(e);if(e.boss){boss=e;FUN.setBoss(e)}}
   e.nx=x;e.ny=y;e.nz=z;e.na=an;e.ammo=1e6-am;if((f&1)&&!e.fs)FUN.ban('기절!','지금 공격하세요','r1');e.fs=f&1;e.fz=f&2;
   // own hits show at once; the word of the leading device wins when it is lower, or after it has had time to hear about them
   count_(e);if(hp<e.hp||S.t-(e.ht||0)>.7){e.hp=e.lhp=hp;e.ht=S.t}}
  const kb=new Map(Array.isArray(q.ze)?q.ze.filter(v=>Array.isArray(v)&&v[1]=='k').map(v=>[v[2],v[3]]):[]);
  for(const e of zs())if(e.pup&&!here.has(e.zi)&&e.hp>0){const t=kb.get(e.zi),by=t===myTag?me:byTag(t);e.lost=true;e.hp=0;e.last={by:by||o,w:'r',head:false,nofx:!by}}
  if(Array.isArray(q.ze))for(const v of q.ze){if(!Array.isArray(v)||!(v[0]>seenEv))continue;seenEv=v[0];const n=v.slice(3).every(Number.isFinite);
   if(v[1]=='w'&&ACT.hasOwnProperty(v[2])&&n){const[, , act,x,y,r,a,T_,zi]=v;warn({act,x,y,r:act=='r'?0:Math.min(S.raid?700:260,r),a,T:Math.max(.2,Math.min(S.raid?4:3,T_)),zi})}
   else if(v[1]=='s'&&n)spit(byId(v[2]),...v.slice(3,9));else if(v[1]=='b'&&v[3]===myTag&&Number.isFinite(v[4])&&live()){const e=byId(v[2]);bite(e,Math.min(60,v[4]));if(v[5]>0)push_(e,Math.min(500,v[5]))}}}
 function puppet(e,dt){if(S.raid)RAID.guard(e);const h=e.hp;count_(e);if(h<(e.oh??h))e.ht=S.t;e.oh=e.hp;const k=D(e.nx-e.x,e.ny-e.y)>200?1:Math.min(1,dt*13);e.x+=((e.nx??e.x)-e.x)*k;e.y+=((e.ny??e.y)-e.y)*k;e.z+=((e.nz??e.z)-e.z)*k;turn(e,e.na||0,dt*10);if(e.fs&&rnd(1)<dt*8)glow.put(e.x+rs(30),e.z+70*e.big,e.y+rs(30),0,20,0,10,4,.5,0xffe36b,1);if(e.fz&&!e.bz_){e.bz_=1;if(SND)SND.beep(1200,0,.4,.4)}}
 let shown='';
 function hud(){if(S.raid){const a=S.wave?`${S.wave}단계 / 3`:'보스전',b=RAID.clock(RAID.sec);if(a+b!==shown){shown=a+b;bar.firstChild.textContent=a;bar.lastChild.textContent=b;bar.classList.remove('rest')}return}const rest=st=='rest',a=rest?(S.wave?'다음 웨이브':'시작까지'):`웨이브 ${S.wave} / ${S.LAST}`,b=rest?Math.max(1,Math.ceil(t))+'초':String((hosting?queue.length:qn)+zs().length);if(a+b===shown)return;shown=a+b;bar.firstChild.textContent=a;bar.lastChild.textContent=b;bar.classList.toggle('rest',rest)}
 function map(d){if(!S.on)return;for(const q of tele)if(q.r>0&&q.f_)d.area(q.x,q.y,q.r,'#ff3b3044','#ff3b30');for(const e of all)if(e.zb&&!e.boss)d.dot(e.x,e.y,e.zb=='gen'?5.5:3.6,e.zb=='gen'?'#5ac8ff':'#8be05a',{edge:e.zb=='gen',lw:1});for(const e of all)if(e.boss&&e.hp>0){d.dot(e.x,e.y,8,'#ff3b30',{edge:1,line:'#fff',lw:1.8})}if(S.coop)for(const u of PL)if(u!==me)d.arrow(u.x,u.y,u.a||0,5,u.hp>0?'#4db4ff':'#8a93a3',{edge:1})}
 const u_=()=>PL.length>0;const cast=()=>S.raid?FITS_.map(fit=>({fit,sx:'m',bot:true})):[0,1].flatMap(s=>FITS_.map(fit=>({fit,sx:s?'f':'m',bot:true}))).concat(Object.values(BOSS));
 Object.defineProperty(S,'st',{get:()=>st});
 return Object.assign(S,{api:{bite,push_,hit,warn,burst,supply,players,tele:()=>tele},cast,start,stop,skip,peer,brain,died,tick,map,dbg:{get st(){return st},get tele(){return tele},get queue(){return queue},add:add_,jump(w){S.wave=w-1;all=all.filter(e=>!e.zb);queue=[];tele.forEach(q=>scene.remove(q.m));tele=[];st='rest';t=.1},get boss(){return boss},get hosting(){return hosting},get st_(){return[st,t,qn]},dmg:()=>dmg}})})();
