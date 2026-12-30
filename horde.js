/* Zombie defence (save.mode "zombie", solo): ten waves on top of the perk rules in fun.js, a boss on waves 4, 7 and 10.
   Zombies are entries of `all` with zb set; they never shoot guns, so index.html hands their thinking to brain() here. */
HORDE=(()=>{
 const LAST=10,REST=6,mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
 const S={on:false,LAST,wave:0,won:false};
 const bar=mk('div','hud');bar.id='hw';bar.hidden=true;bar.innerHTML='<small></small><b class="num"></b>';document.body.append(bar);
 // sp speed, d bite, big size, c skin colour, from: first wave it appears, w: how often
 const KIND={walk:{n:'좀비',hp:44,sp:92,d:11,c:[.58,.86,.44],from:1,w:10},run:{n:'질주 좀비',hp:28,sp:188,d:8,c:[.9,.86,.22],from:2,w:5},spit:{n:'독침 좀비',hp:40,sp:88,d:9,c:[.76,.52,.95],from:3,w:3},boom:{n:'폭탄 좀비',hp:34,sp:150,d:0,c:[1,.42,.32],from:5,w:3},tank:{n:'덩치 좀비',hp:190,sp:70,d:22,big:1.35,c:[.4,.74,.78],from:6,w:2}};
 const NEW={2:'빠른 질주 좀비가 섞여 있어요',3:'독침을 옆으로 피하세요',5:'폭탄 좀비는 멀리서 터뜨리세요',6:'덩치 좀비는 튼튼해요'};
 const BOSS={4:{k:'rhino',n:'돌진왕 「코뿔소」',tip:'빨간 길에서 비키고, 벽에 박으면 공격하세요',hp:900,sp:112,d:20,big:1.6,c:[.9,.5,.35],fit:'knight',hat:'horn',sx:'m'},7:{k:'queen',n:'포자 여왕 「버섯비」',tip:'빨간 원 밖으로 피하세요',hp:1500,sp:96,d:16,big:1.55,c:[.8,.5,.98],fit:'gold',hat:'crown',sx:'f'},10:{k:'giant',n:'철거왕 「대지진」',tip:'땅을 내려찍는 순간 점프하세요',hp:2700,sp:84,d:26,big:2.05,c:[.42,.78,.72],fit:'vest',hat:'yellow',sx:'m'}};
 const DF={easy:{hp:.75,hit:.55,n:.8},norm:{hp:1.15,hit:1.15,n:1.05},hard:{hp:1.5,hit:1.6,n:1.3}},df=()=>DF[save.diff]||DF.easy,CAP=()=>COARSE?13:18;
 let st,t,queue,spawnT,tele,booms,id,boss,quiet,moan;
 const rnd=n=>Math.random()*n,zs=()=>all.filter(e=>e.zb);
 function start(){stop();if(plain||multi||save.mode!='zombie'||!FUN.on)return;S.on=true;S.wave=0;S.won=false;st='rest';t=3;queue=[];tele=[];booms=[];spawnT=0;id=0;boss=null;quiet=0;moan=2;all=[me];zone={x:M/2,y:M/2,r:M*.74};
  // the player starts in the open middle part of the map
  for(let i=0;i<80;i++){const p=spot();if(D(p.x-M/2,p.y-M/2)<520&&!pocket(p.x,p.y,p.z)){Object.assign(me,p);break}}me.a=Math.atan2(M/2-me.y,M/2-me.x);me.nade.g=2;nadeHud();document.body.classList.add('horde');bar.hidden=false;hud()}
 function stop(){S.on=false;tele=[];bar.hidden=true;document.body.classList.remove('horde')}
 /* ---------- spawning ---------- */
 function place(e,near){for(let i=0;i<60;i++){const a=rnd(6.283),r=(near||400)+rnd(near?120:260),x=me.x+Math.cos(a)*r,y=me.y+Math.sin(a)*r;if(x<40||y<40||x>M-40||y>M-40||blocked(x,y,24)||pocket(x,y,ground(x,y)))continue;const p={x,y,z:ground(x,y)};if(i<40&&seen({x:me.x,y:me.y,z:me.z+30},{...p,c:false}))continue;return Object.assign(e,p,{vz:0,wp:null,ox_:x,oy_:y})}
  return Object.assign(e,spot(),{vz:0,wp:null})}
 function add_(k,o={}){const q=KIND[k],s=df(),grow=1+.055*(S.wave-1),hp=Math.round(q.hp*s.hp*grow),fits=['basic','vest','army','suit'];const e=place({zb:k,bot:true,name:q.n,tag:'z'+ ++id,hp,mhp:hp,ar:0,w:'zb',ammo:1e6,rl:0,cd:9,a:0,t:0,c:false,big:q.big||1,fit:fits[id%4],hat:id%5?'none':'white',sx:rnd(1)<.5?'f':'m',hr:'#23291f',zc:q.c,sp:q.sp*(.9+rnd(.2)),at:rnd(1),wind:0,...o});all.push(e);puff(e);return e}
 const puff=e=>{for(let i=0;i<7;i++)smoke.put(e.x+rs(20),(e.z||0)+4,e.y+rs(20),rs(60),40,rs(60),8,34,.8,0x6a8a4a,.5,0,2)};
 function wave(){S.wave++;st='fight';quiet=0;const w=S.wave,b=BOSS[w],n=Math.round((5+w*2.6)*df().n*(b?.55:1));queue=[];const L=Object.entries(KIND).filter(([,q])=>q.from<=w),sum=L.reduce((a,[,q])=>a+q.w,0);for(let i=0;i<n;i++){let r=rnd(sum),k='walk';for(const[a,q]of L)if((r-=q.w)<0){k=a;break}queue.push(k)}
  if(NEW[w]&&L.length>1){const k=L.find(([,q])=>q.from===w);if(k)queue[0]=queue[1]=k[0]}spawnT=.3;
  if(b){const hp=Math.round(b.hp*df().hp),e=place({zb:'boss',kind:b.k,boss:true,bot:true,name:b.n,tag:'z'+ ++id,hp,mhp:hp,ar:0,w:'zb',ammo:1e6,rl:0,cd:9,a:0,t:0,c:false,big:b.big,fit:b.fit,hat:b.hat,sx:b.sx,hr:'#1c1a2a',zc:b.c,sp:b.sp,bd:b.d,at:1,wind:0,skill:3,sum:9},330);boss=e;all.push(e);puff(e);FUN.setBoss(e);FUN.ban(b.n,b.tip,'bad');sound('go');shake(.4)}
  else{FUN.ban('웨이브 '+w,NEW[w]||`좀비 ${n}마리가 몰려옵니다`,NEW[w]?'bad':'r1');sound('go')}hud()}
 function cleared(){const w=S.wave;boss=null;tele.forEach(q=>scene.remove(q.m));tele=[];if(w>=LAST){S.won=true;st='won';return}st='rest';t=REST;me.hp=Math.min(100,me.hp+30);me.hq=me.hp;for(const k of['h','h','g','f']){for(let i=0;i<30;i++){const a=rnd(6.283),r=90+rnd(170),x=me.x+Math.cos(a)*r,y=me.y+Math.sin(a)*r;if(x>50&&y>50&&x<M-50&&y<M-50&&!blocked(x,y,20)){items.push({x,y,z:ground(x,y),k,id:'w'+ ++id});break}}}
  FUN.ban(`웨이브 ${w} 돌파!`,'체력 +30 · 주변에 보급품이 떨어졌어요','r2');uiSound('up');if(w%3==0)setTimeout(()=>{if(on&&S.on)FUN.drop()},2200)}
 /* ---------- damage ---------- */
 const live=()=>me.hp>0;
 function bite(e,d){if(!live())return;const k=FUN.take(me,d*df().hit,e);if(me.hp>0&&k>0)me.last={by:e,w:'zb',head:false};me.hp-=k;shake(Math.min(.5,.12+d/90));sound('hit',e.x,e.y)}
 const push_=(e,v)=>{const a=Math.atan2(me.y-e.y,me.x-e.x);me.mx=Math.cos(a)*v;me.my=Math.sin(a)*v;if(me.vz==0)me.vz=150};
 /* a red mark on the ground that turns into an attack after T seconds */
 let MR,MF,GR,GP;
 function warn(q){if(!MR){MF=new T.MeshBasicMaterial({color:0xff3b30,transparent:true,opacity:.3,depthWrite:false,side:T.DoubleSide,fog:false});MR=new T.MeshBasicMaterial({color:0xff6a50,transparent:true,opacity:.9,depthWrite:false,side:T.DoubleSide,fog:false});GR=new T.RingGeometry(.94,1,48);GP=new T.CircleGeometry(1,48)}
  const g=new T.Group(),hi=(...l)=>Math.max(...l.map(([x,y])=>ground(Math.max(1,Math.min(M-1,x)),Math.max(1,Math.min(M-1,y)))));let z;
  if(q.r){const f=q.f_=new T.Mesh(GP,MF),r=new T.Mesh(GR,MR);f.rotation.x=r.rotation.x=-Math.PI/2;f.position.y=.4;r.scale.set(q.r,q.r,1);g.add(f,r);z=hi([q.x,q.y],[q.x+q.r,q.y],[q.x-q.r,q.y],[q.x,q.y+q.r],[q.x,q.y-q.r])}
  else{const f=q.f_=new T.Mesh(geo.box,MF),l=q.len;f.scale.set(1,1,q.wd);g.add(f);g.rotation.y=-q.a;z=hi([q.x,q.y],[q.x+Math.cos(q.a)*l/2,q.y+Math.sin(q.a)*l/2],[q.x+Math.cos(q.a)*l,q.y+Math.sin(q.a)*l])}
  g.traverse(m=>{if(m.isMesh){m.userData.keep=m.userData.baked=true;m.renderOrder=2}});g.position.set(q.x,z+2,q.y);q.gz=z;q.m=g;q.t=q.T;scene.add(g);tele.push(q);grow(q)}
 function grow(q){const k=Math.max(.02,1-q.t/q.T);if(q.r)q.f_.scale.set(q.r*k,q.r*k,1);else{q.f_.scale.x=q.len*k;q.f_.position.x=q.len*k/2}}
 function burst(x,y,r,c){const z=ground(x,y);for(let i=0;i<14;i++){const a=i/14*6.283;glow.put(x,z+8,y,Math.cos(a)*r*2.2,40,Math.sin(a)*r*2.2,30,8,.4,c,.8);smoke.put(x+Math.cos(a)*r*.5,z+4,y+Math.sin(a)*r*.5,Math.cos(a)*r,40,Math.sin(a)*r,14,50,.8,TH.dirt[1],.5,0,2)}}
 /* ---------- thinking ---------- */
 function walk(e,x,y,sp,dt){const a=Math.atan2(y-e.y,x-e.x)+(e.side>0?(e.sd||1)*1.25:0);e.side=(e.side||0)-dt;let vx=Math.cos(a)*sp,vy=Math.sin(a)*sp;for(const o of all)if(o!==e&&o.zb){const q=D(e.x-o.x,e.y-o.y),m=13*(e.big+o.big);if(q<m&&q>.01){vx+=(e.x-o.x)/q*(m-q)*5;vy+=(e.y-o.y)/q*(m-q)*5}}
  const ox=e.x,oy=e.y;move(e,vx*dt,vy*dt);if(e.vz==0&&D(e.x-ox,e.y-oy)<sp*.35*dt){if(rnd(1)<.4)e.vz=275;else{e.side=.55;e.sd=rnd(1)<.5?-1:1}}}
 const turn=(e,a,k)=>{e.a+=Math.atan2(Math.sin(a-e.a),Math.cos(a-e.a))*Math.min(1,k)};
 function brain(e,dt){gravity(e,dt);const dx=me.x-e.x,dy=me.y-e.y,d=D(dx,dy),dz=me.z-(e.z||0),q=e.boss?null:KIND[e.zb],P=FUN.pace(e),face=Math.atan2(dy,dx),reach=26+10*e.big;e.at-=dt;e.p=0;e.dist=d;e.tz=me.z;
  if(!live())return;if((e.blind=Math.max(0,(e.blind||0)-dt))>0){e.wind=0;return}
  if((e.lk=(e.lk||0)-dt)<0){e.lk=.2+rnd(.15);e.vis=seen({x:e.x,y:e.y,z:(e.z||0)+25},me)}
  if(e.boss&&special(e,d,dt,P,face))return;
  // bite: a short wind-up that can be dodged by stepping back
  if(e.wind>0){turn(e,face,dt*6);if((e.wind-=dt*(P<.6?.4:1))<=0){e.ammo--;if(d<reach+10&&Math.abs(dz)<46*e.big)bite(e,e.boss?e.bd:q.d)}return}
  if(e.fuse>0){if((e.fuse-=dt)<=0){e.hp=0;e.last={by:e,w:'zb'};booms.push({x:e.x,y:e.y,z:e.z,by:e})}return}
  if(e.zb=='boom'){if(d<62&&Math.abs(dz)<60){e.fuse=.5;if(SND)SND.beep(1200,0,.4,.4);return}}
  else if(d<reach&&Math.abs(dz)<44*e.big&&e.at<=0){e.wind=e.zb=='run'?.25:.4;e.at=1.15;return}
  if(e.zb=='spit'&&e.vis&&d<430&&d>70){turn(e,face,dt*7);if(e.at<=0){e.at=2.4+rnd(1);e.ammo--;const L=Math.hypot(dx,dy,dz+22-34)||1,v=330;shots.push({x:e.x,y:e.y,z:(e.z||0)+34,vx:dx/L*v,vy:dy/L*v,vz:(dz+22-34)/L*v,d:q.d*df().hit/fair(me,e)*1.4,o:e,w:'zb',sk:'toxic',l:1.7});sound('toss',e.x,e.y)}if(d<300)return}
  // someone standing on a crate or roof is reached with a leap
  if(dz>36&&dz<230&&d<170&&e.vz==0&&e.at<.8&&(e.lp=(e.lp||0)-dt)<0){e.lp=2.2;e.vz=Math.sqrt(1300*(dz+26))}
  if(e.vz!=0&&dz>0&&dz<230&&d<200){turn(e,face,dt*8);move(e,Math.cos(face)*170*dt,Math.sin(face)*170*dt);return}
  let x=me.x,y=me.y;if(WORLD&&(!e.vis||d>170||Math.abs(dz)>30)){const w=WORLD.way(e,me.x,me.y,me.z,dt);if(w){x=w.x;y=w.y}}turn(e,Math.atan2(y-e.y,x-e.x),dt*7);const sp=e.sp*P*(d>650?1.7:1);if(d>reach-6)walk(e,x,y,sp,dt);
  // left behind far away or caught somewhere: comes back out of the ground nearby
  e.far=(e.far||0)+dt;if(d<330||D(e.x-(e.ox_??e.x),e.y-(e.oy_??e.y))>90){if(d<330||d<700)e.far=0;e.ox_=e.x;e.oy_=e.y}if(e.far>7){e.far=0;place(e);puff(e)}}
 /* boss moves; true while one is running */
 function special(e,d,dt,P,face){const fast=e.hp<e.mhp*.5?.72:1;
  if(e.stun>0){e.stun-=dt;if(rnd(1)<dt*8)glow.put(e.x+rs(30),e.z+70*e.big,e.y+rs(30),0,20,0,10,4,.5,0xffe36b,1);return true}
  if(e.dash>0){e.dash-=dt;const ox=e.x,oy=e.y;for(let i=0;i<3;i++)move(e,Math.cos(e.da)*600*dt/3,Math.sin(e.da)*600*dt/3);smoke.put(e.x,e.z+6,e.y,rs(40),20,rs(40),16,60,.7,TH.dirt[1],.5,0,2);if(!e.hitme&&D(me.x-e.x,me.y-e.y)<44&&Math.abs(me.z-e.z)<60){e.hitme=true;bite(e,34);push_(e,420)}
   if(D(e.x-ox,e.y-oy)<600*dt*.3){e.dash=0;e.stun=2.2;shake(.5);sound('land',e.x,e.y);FUN.ban('기절!','지금 공격하세요','r1')}return true}
  if(e.fly){turn(e,face,dt*4);e.fl+=dt;const k=Math.min(1,e.fl/e.fT);e.x=e.fx+(e.tx-e.fx)*k;e.y=e.fy+(e.ty-e.fy)*k;const g0=ground(e.fx,e.fy),g=ground(e.tx,e.ty);e.vz=0;e.z=g0+(g-g0)*k+Math.sin(Math.PI*k)*190;if(k>=1){e.fly=false;e.z=g;if(blocked(e.x,e.y,15,e.z))unstick(e)}return true}
  if(e.cast>0){e.cast-=dt;turn(e,face,dt*5);return true}
  e.skill-=dt;
  if(e.kind=='rhino'&&e.skill<=0&&d<620&&e.vis){e.skill=4.6*fast;e.cast=.95*fast;const a=Math.atan2(me.y+(me.my||0)*.3-e.y,me.x+(me.mx||0)*.3-e.x);e.a=a;warn({x:e.x,y:e.y,a,len:520,wd:64,T:.95*fast,go:()=>{if(e.hp>0){e.dash=.86;e.da=a;e.hitme=false;e.ammo--;sound('slide');cry(e)}}});return true}
  if(e.kind=='queen'){if((e.sum-=dt)<0){e.sum=11*fast;if(all.length<CAP()+3)for(let i=0;i<3;i++)add_(i?'walk':'run');FUN.ban('좀비 소환!','','bad');cry(e)}
   if(e.skill<=0&&d<700){e.skill=4.4*fast;e.cast=.7;e.ammo--;cry(e);for(let i=0;i<6;i++){const a=rnd(6.283),r=i?80+rnd(210):0,x=me.x+(i==1?(me.mx||0)*.9:Math.cos(a)*r),y=me.y+(i==1?(me.my||0)*.9:Math.sin(a)*r);warn({x,y,r:78,T:1.25+i*.12,go:q=>{burst(q.x,q.y,78,0xc07aff);sound('hit',q.x,q.y);if(D(me.x-q.x,me.y-q.y)<78&&me.z-q.gz<70)bite(e,24)}})}return true}}
  if(e.kind=='giant'){if((e.sum-=dt)<0){e.sum=14*fast;if(all.length<CAP())for(let i=0;i<2;i++)add_(i?'boom':'run')}
   if(e.skill<=0&&d<560){e.skill=4.8*fast;const L=Math.min(1,Math.max(0,d-30)/d);let x=e.x+(me.x-e.x)*L,y=e.y+(me.y-e.y)*L;if(blocked(x,y,20)){x=me.x;y=me.y}Object.assign(e,{fly:true,fl:0,fT:1.15*fast,fx:e.x,fy:e.y,tx:x,ty:y});cry(e);sound('jump');
    warn({x,y,r:190,T:1.15*fast,go:q=>{shake(1);burst(x,y,190,0xffa04a);sound('land',x,y);sound('g',x,y);if(D(me.x-x,me.y-y)<190&&me.z-floorAt(me.x,me.y,me.z)<9&&Math.abs(me.z-q.gz)<70){bite(e,38);push_(e,300)}else if(D(me.x-x,me.y-y)<190)FUN.ban('점프 성공!','','r1')}});return true}}
  return false}
 const cry=e=>{if(SND&&SND.ok)SND.play('ow_M',{x:e.x,y:e.y,z:e.z||0,r:1100,v:1,rate:.45,var:.1})};
 /* index.html reports everyone who falls */
 function died(e,k){if(!e.zb)return;if(e.zb=='boom'&&!(e.fuse<=0))booms.push({x:e.x,y:e.y,z:e.z,by:k&&k.by===me?me:e});if(e.boss){boss=null;shake(1);burst(e.x,e.y,150,0xffd34d);for(const o of all)if(o.zb&&!o.boss&&o!==e&&o.hp>0){o.blind=2}}}
 function tick(dt){S.t=(S.t||0)+dt;
  for(const b of booms.splice(0))explode({type:'g',x:b.x,y:b.y,z:(b.z||0)+14,by:b.by,m:new T.Object3D(),k:b.by===me?.7:.95*df().hit/Math.max(.2,fair(me,b.by)),r:.6});
  tele=tele.filter(q=>{q.t-=dt;if(q.t<=0){scene.remove(q.m);if(live())q.go(q);return false}grow(q);return true});
  if(me.hp<=0){end('탈락','');return}
  const n=all.length-1;
  if(st=='won'){if(FUN.win(dt))end('우승','');return}
  if(st=='rest'){if((t-=dt)<=0)wave();hud();return}
  if(queue.length&&(spawnT-=dt)<0&&n<CAP()){spawnT=n<4?.25:Math.max(.35,1.15-S.wave*.07);add_(queue.shift())}
  if(!queue.length&&!n)cleared();
  // the last few come to the player instead of being searched for
  if(!queue.length&&n<=3&&n&&!boss){if((quiet+=dt)>9){quiet=0;for(const e of zs())if(D(e.x-me.x,e.y-me.y)>420){place(e,260);puff(e)}}}else quiet=0;
  if((moan-=dt)<0){moan=1.4+rnd(2.4);const l=zs().filter(e=>D(e.x-me.x,e.y-me.y)<520),e=l[l.length*Math.random()|0];if(e&&SND&&SND.ok)SND.play(e.sx=='f'?'ow_F':'ow_M',{x:e.x,y:e.y,z:e.z||0,r:560,v:.5,rate:.42+rnd(.16)})}hud()}
 let shown='';
 function hud(){const rest=st=='rest',a=rest?(S.wave?'다음 웨이브':'시작까지'):`웨이브 ${S.wave} / ${LAST}`,b=rest?Math.max(1,Math.ceil(t))+'초':String(queue.length+all.length-1);if(a+b===shown)return;shown=a+b;bar.firstChild.textContent=a;bar.lastChild.textContent=b;bar.classList.toggle('rest',rest)}
 function map(g,k){if(!S.on)return;for(const e of all)if(e.zb&&!e.boss){g.fillStyle='#8be05a';g.beginPath();g.arc(e.x*k,e.y*k,4.5,0,7);g.fill()}g.strokeStyle='#ff3b30';g.lineWidth=3;for(const q of tele)if(q.r){g.beginPath();g.arc(q.x*k,q.y*k,q.r*k,0,7);g.stroke()}}
 return Object.assign(S,{start,stop,brain,died,tick,map,dbg:{get st(){return st},get tele(){return tele},get queue(){return queue},add:add_,skip(w){S.wave=w-1;all=[me];queue=[];tele.forEach(q=>scene.remove(q.m));tele=[];st='rest';t=.1},get boss(){return boss}}})})();
