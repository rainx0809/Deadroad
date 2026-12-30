/* Boss battle (save.mode "boss", alone or up to four friends): one giant machine in an arena of its own (map 6 in world.js).
   Runs on top of horde.js, which brings the co-op messages, the red marks, supplies and revival; this file adds the machine:
   its model, its thinking (only on the device that runs the match), its attacks (every device judges its own player), the
   shield between the stages and the look of the arena. Three stages; stages 2 and 3 start with a shield fed by four generators. */
RAID=(()=>{
 if(!T||!HORDE.api)return null;
 const H=HORDE.api,C=M/2,BIG=4.6,TA=Math.PI*2,ENT=1.25,mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
 const NAME='고철 거신',st=document.createElement('style');st.textContent=`
#rtitle{position:fixed;left:0;right:0;top:24%;z-index:14;text-align:center;pointer-events:none;color:#fff}#rtitle[hidden]{display:none}@media(max-height:500px){#rtitle{top:33%!important}#rtitle b{font-size:36px!important}}#rtitle b{display:inline-block;font:400 clamp(38px,8vw,92px)/1.05 "Black Han Sans",system-ui,sans-serif;letter-spacing:.04em;text-shadow:0 0 34px #ff5a14,0 3px 0 #5a1404;animation:rtA 3s both cubic-bezier(.15,.9,.3,1)}#rtitle i{display:block;margin:0 auto 8px;width:max-content;padding:3px 16px;background:#c6292e;font:700 clamp(12px,1.6vw,17px)/1.5 "IBM Plex Sans KR",system-ui,sans-serif;animation:rtB 3s both}#rtitle s{display:block;height:2px;width:min(70vw,640px);margin:8px auto 0;background:linear-gradient(90deg,#0000,#ff8a3a,#0000);animation:rtB 3s both}
@keyframes rtA{0%{opacity:0;transform:scale(1.9)}9%{opacity:1;transform:none}84%{opacity:1}100%{opacity:0;transform:scale(1.04)}}@keyframes rtB{0%,8%{opacity:0}18%,84%{opacity:1}100%{opacity:0}}
body.raidsh #boss i{background:linear-gradient(90deg,#2a7ad8,#8fe0ff)!important}body.raid #boss>div{position:relative}body.raid #boss>div::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#0000 33%,#fff 33% 33.6%,#0000 33.6% 66.4%,#fff 66.4% 67%,#0000 67%)}
@media(prefers-reduced-motion:reduce){#rtitle b,#rtitle i,#rtitle s{animation:none}}`;document.head.append(st);
 const title=mk('div');title.id='rtitle';title.hidden=true;title.append(mk('i','','보스 출현'),mk('b','',NAME),mk('s'));document.body.append(title);
 const HP={titan:13000,gen:330},DFH={easy:.8,norm:1.15,hard:1.5},df=()=>HORDE.coop?HORDE.diff:save.diff||'easy',of=o=>o[df()]??o.easy;
 // easy, norm, hard. HIT: damage to players, REST: recovery out of combat, PACE: length of the warnings, WAIT: breath between attacks, DOWN: how long it stays stunned
 const HIT={easy:.9,norm:1.35,hard:1.75},REST={easy:{rest:3.5,heal:6,cap:75},norm:{rest:5,heal:4,cap:50},hard:{rest:6,heal:3,cap:35}},PACE={easy:1.15,norm:1,hard:.88},WAIT={easy:1,norm:.75,hard:.6},DOWN={easy:1,norm:.8,hard:.65};
 let shocks=[],beams=[],hot=null,wreck=null,landed=false,lastHp=0,xp=0,sec=0,titleT=0,said='',lava=null,crack=null,streams=[],cur=null,meT=0,pushT=0,raged=false;
 const G=()=>all.filter(e=>e.zb=='gen'&&e.hp>0),boss=()=>all.find(e=>e.zb=='titan'&&e.hp>0),turn=(e,a,k)=>{e.a+=Math.atan2(Math.sin(a-e.a),Math.cos(a-e.a))*Math.min(1,k)},rnd=n=>Math.random()*n;
 const shield=()=>G().length>0,coreZ=h=>h.stun>0||h.fs?128:182;
 /* ---------- hits ---------- */
 // damage factor: nothing gets through the shield, more while it is down
 function mul(h){return h.zb!='titan'?1:shield()||h.age_<ENT?0:h.stun>0||h.fs?1.5:1}
 // the glowing core in the chest is open to the front only
 function core(h,s){const l=Math.hypot(s.vx,s.vy)||1,dx=s.vx/l,dy=s.vy/l;if(dx*Math.cos(h.a)+dy*Math.sin(h.a)>-.35)return false;const x=h.x+Math.cos(h.a)*52-s.x,y=h.y+Math.sin(h.a)*52-s.y,k=x*dx+y*dy;return k>-30&&Math.abs(x*dy-y*dx)<27&&Math.abs(s.z+s.vz/l*k-(h.z||0)-coreZ(h))<27}
 const make=(zi,ki,hp,mhp)=>{const t=ki==8;return{zb:t?'titan':'gen',zi,ki,bot:true,name:t?NAME:'축전기',tag:'z'+zi,hp,mhp,lhp:hp,ar:0,w:'zb',ammo:1e6,rl:0,cd:9,a:0,x:C,y:C,z:0,vz:0,t:0,c:false,big:t?BIG:1.5,sp:78,at:1,wind:0,age_:0,seq:0,next:1.6,dash:0,cast:0,stun:0,boss:t,bd:26,fit:'basic',hat:'none'}};
 /* ---------- thinking, on the running device only ---------- */
 const PLAN={1:['sl','ms','ch','rg','sl','ms','st'],2:['lz','sl','rg','ms','er','ch','ms'],3:['er','sl','lz','rg','ch','ms','lz','sl']};
 // what follows at once, without a breath in between: [stage 1, 2, 3], one step further on hard
 const COMBO={sl:[[],['sl'],['sl','sl'],['sl','sl','ms']],ch:[[],['st'],['ch','st'],['ch','ch','st']],ms:[[],[],['sl'],['sl','sl']],st:[[],['ms'],['rg'],['rg','sl']]};
 const rage=e=>HORDE.wave>2&&!shield()&&e.hp<e.mhp/6;
 function brain(e,dt){e.vz=0;if(e.zb=='gen')return;e.age_+=dt;const w=Math.min(3,HORDE.wave)||1;
  if(e.age_<ENT){const k=e.age_/ENT;e.z=900*(1-k*k);if(e.age_+dt>=ENT)e.z=0;return}e.z=0;
  const l=H.players();let u=null,b=1e9;for(const p of l){const d=D(p.x-e.x,p.y-e.y);if(d<b){b=d;u=p}}if(!u)return;const face=Math.atan2(u.y-e.y,u.x-e.x);
  if(e.stun>0){e.stun-=dt;return}
  if(e.dash>0){e.dash-=dt;const v=640*dt,x=e.x+Math.cos(e.a)*v,y=e.y+Math.sin(e.a)*v;for(const p of l)if(!e.hitme.includes(p)&&D(p.x-x,p.y-y)<84&&(p.z||0)<120){e.hitme.push(p);H.hit(e,p,38,460)}
   if(walls.some(q=>q.m=='pylon'&&x>q.x-46&&x<q.x+q.w+46&&y>q.y-46&&y<q.y+q.h+46)){e.dash=0;e.stun=4.2*of(DOWN);e.next=1;e.chain=[];ban_('기둥에 충돌!','지금입니다. 가슴의 노심을 쏘세요','r2');shake(.8);sound('g',e.x,e.y);return}
   if(D(x-C,y-C)>455){e.dash=0;e.next=e.chain&&e.chain.length?.15:1.2*of(WAIT);return}e.x=x;e.y=y;return}
  if(e.cast>0){e.cast-=dt;if(e.sweep){const s=beams[beams.length-1];if(s&&s.zi===e.zi)turn(e,s.a,dt*9)}else if(e.track)turn(e,face,dt*3);if(e.cast<=0){e.sweep=false;if(e.go){e.go=false;e.dash=1.3;e.hitme=[]}}return}
  // back toward the middle, and toward whoever is nearest, never among the pillars
  turn(e,face,dt*2.6);const R0=D(e.x-C,e.y-C);let tx=u.x,ty=u.y;if(R0>300){tx=C;ty=C}if(b>170||R0>300){const a=Math.atan2(ty-e.y,tx-e.x),v=(e.sp+w*12)*dt*(FUN.pace?Math.max(.5,FUN.pace(e)):1),x=e.x+Math.cos(a)*v,y=e.y+Math.sin(a)*v;if(R0>300||D(x-C,y-C)<296){e.x=x;e.y=y}}
  if((e.next-=dt)>0)return;const L=PLAN[w];let k;if(e.chain&&e.chain.length)k=e.chain.shift();else{k=L[e.seq++%L.length];if(shield()&&(k=='ch'||k=='er'))k='ms';if(b<150&&k!='er'&&rnd(1)<.6)k='st';e.chain=shield()?[]:[...((COMBO[k]||[])[w-1+(df()=='hard'?1:0)]||[])]}attack(e,k,u,l,w);if(e.chain.length)e.next=.12}
 function attack(e,k,u,l,w){const F=[1,1,.92,.84][w]*of(PACE)*(rage(e)?.85:1),W=q=>H.warn({zi:e.zi,...q});e.act_=k;e.next=[0,1.7,1.4,1][w]*of(WAIT)*(rage(e)?.5:1);e.track=false;
  if(k=='st'){e.cast=.95*F;W({act:'st',x:e.x,y:e.y,r:165,T:.95*F})}
  if(k=='sl'){// aims where the player is heading, except on easy
   const T_=1.2*F,v=of({easy:0,norm:.35,hard:.45}),X=u.x+Math.max(-150,Math.min(150,(u.mx||0)*v)),Y=u.y+Math.max(-150,Math.min(150,(u.my||0)*v)),d=D(X-e.x,Y-e.y),q=Math.min(d,430)/(d||1);e.cast=T_+.4;W({act:'sl',x:e.x+(X-e.x)*q,y:e.y+(Y-e.y)*q,r:140,T:T_})}
  if(k=='rg'){e.cast=1*F+2.1;W({act:'rg',x:e.x,y:e.y,r:150,T:1*F})}
  if(k=='ms'){e.cast=1.1;e.track=true;const n=of({easy:3,norm:5,hard:7})+w*2+l.length;for(let i=0;i<n;i++){const o=l[i%l.length],f=i<l.length,g=i<l.length*2&&!f,a=rnd(TA),r=f?0:90+rnd(230);let x=o.x+(g?(o.mx||0)*.9:Math.cos(a)*r),y=o.y+(g?(o.my||0)*.9:Math.sin(a)*r);const D_=D(x-C,y-C);if(D_>620){x=C+(x-C)*620/D_;y=C+(y-C)*620/D_}W({act:'ms',x,y,r:76,T:Math.max(.95,1.3*F)+i*.12})}}
  if(k=='ch'){e.cast=1.3*F;e.go=true;const a=Math.atan2(u.y-e.y,u.x-e.x);e.a=a;W({act:'ch',x:e.x,y:e.y,a,T:1.3*F})}
  if(k=='lz'){const s=rnd(1)<.5?-1:1,a=Math.atan2(u.y-e.y,u.x-e.x)-s*1.15;e.cast=1.6+2.7;e.sweep=true;e.a=a;W({act:'lz',x:e.x,y:e.y,a,r:s*(w>2?2:1),T:1.6});
   // hiding behind a pillar is not a rest: missiles come down around everyone
   if(w>2||of({easy:0,norm:0,hard:1}))for(let i=0;i<of({easy:2,norm:4,hard:6});i++){const o=l[i%l.length],t=rnd(TA),r=30+rnd(150);let x=o.x+Math.cos(t)*r,y=o.y+Math.sin(t)*r;const q=D(x-C,y-C);if(q>620){x=C+(x-C)*620/q;y=C+(y-C)*620/q}W({act:'ms',x,y,r:68,T:2+i*.33})}}
  if(k=='er'){e.cast=4.1;W({act:'er',x:C,y:C,T:3.3})}}
 // called once a frame on the running device; true: the next stage begins
 function step(e,w){if(!e)return false;const g=e.mhp*(3-w)/3;if(shield()||e.age_<ENT)e.hp=Math.max(e.hp,e.keep||1);else if(w<3&&e.hp<=g+.5){e.hp=e.keep=g;return true}e.keep=e.hp;return false}
 // the shield went up: four generators at the rim
 function gens(size,df,w,next){for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2,hp=Math.round(HP.gen*(DFH[df]||1)*(1+.5*(size-1))*(w>2?1.25:1)),g=make(next(),9,hp,hp);g.x=C+Math.cos(a)*600;g.y=C+Math.sin(a)*600;all.push(g)}}
 /* ---------- marks on the ground, one kind per attack ---------- */
 const flat=(c,o)=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:T.DoubleSide,fog:false,blending:T.AdditiveBlending});let LM=null;
 function mark(q){const e=all.find(e=>e.zi===q.zi);if(e){if(q.act!='ms'||!e.an||e.an.k!='lz')e.an={k:q.act=='rg'?'st':q.act,t:0,T:q.T,s:q.r};if(q.act!='ms'||!(e.cry>performance.now())){e.cry=performance.now()+1500;roar(e,q.act)}}
  if(q.act=='ch'){q.len=430;q.wd=150;return null}
  if(q.act=='rg'){ban_('연속 충격파!','세 번 이어서 뛰어넘으세요','bad');return null}
  if(q.act=='er'){hot={t:-q.T,T:q.T,hit:false};ban_('바닥이 끓어오른다!','초록빛 발판 위로 올라가세요','bad');return new T.Group()}
  if(q.act=='lz'){ban_('노심 광선!','기둥 뒤로 숨으세요','bad');const s=Math.sign(q.r)||1,g=new T.Group(),w=new T.Mesh(new T.RingGeometry(70,650,40,1,s>0?-2.35:0,2.35),flat(0xff3b20,.13)),b=new T.Mesh(geo.box,flat(0xff5a30,.8));w.rotation.x=-Math.PI/2;b.scale.set(580,1.5,9);b.position.set(360,.6,0);for(const m of[w,b]){m.userData.keep=m.userData.baked=true;g.add(m)}g.position.set(q.x,3,q.y);g.rotation.y=-q.a;q.grow=k=>{b.material.opacity=.35+.6*k*(Math.sin(k*40)*.3+.7);w.material.opacity=.06+.12*k};return g}
  return null}
 const roar=(e,k)=>{if(SND&&SND.ok)SND.play('ow_M',{x:e.x,y:e.y,z:120,r:1500,v:k=='st'?.6:1,rate:.26,var:.05})};
 const ban_=(a,b,c)=>FUN.ban(a,b,c),alive=()=>me.hp>0,by=zi=>all.find(e=>e.zi===zi)||wreckE,wreckE=make(0,8,1,1);
 const on_floor=()=>me.z-ground(me.x,me.y)<9;
 const ACT={
  st(q){const d=D(me.x-q.x,me.y-q.y);fx(q,0xffa04a);shake(d<600?.8:.3);if(alive()&&d<q.r&&me.z<70){H.bite(by(q.zi),26);H.push_({x:q.x,y:q.y},420)}},
  sl(q){const d=D(me.x-q.x,me.y-q.y);fx(q,0xff8a3a);shake(d<700?1:.4);if(alive()&&d<q.r&&me.z-q.gz<70){H.bite(by(q.zi),34);H.push_({x:q.x,y:q.y},380)}ring(q.x,q.y)},
  ms(q){fx(q,0xff6a1a,1);sound('g',q.x,q.y);if(alive()&&D(me.x-q.x,me.y-q.y)<q.r&&me.z-q.gz<70)H.bite(by(q.zi),20)},
  rg(q){ACT.st(q);for(let i=0;i<3;i++)ring(q.x,q.y,i*1.02)},
  ch(q){const e=all.find(e=>e.zi===q.zi);if(e&&e.an)e.an={k:'run',t:0,T:1};sound('slide',q.x,q.y)},
  lz(q){beams.push({zi:q.zi,x:q.x,y:q.y,a:q.a,s:Math.sign(q.r)||1,n:Math.abs(q.r)>1.5?1:0,t:0,T:2.6,hit:0});sound('b',q.x,q.y)},
  er(){if(hot)hot.t=0;shake(.8);sound('g')}};
 function fx(q,c,small){H.burst(q.x,q.y,q.r,c);if(!small){sound('land',q.x,q.y);sound('g',q.x,q.y)}for(let i=0;i<(small?8:18);i++){const a=rnd(TA);chips.put(q.x,ground(q.x,q.y)+6,q.y,Math.cos(a)*rnd(q.r*2),120+rnd(230),Math.sin(a)*rnd(q.r*2),4,.6,.9,i%2?0xff9a4a:0x4a4040,1,420)}}
 function ring(x,y,late=0){const m=new T.Mesh(new T.TorusGeometry(1,.045,6,56),flat(0xffa04a,.95)),w=new T.Mesh(new T.CylinderGeometry(1,1,1,56,1,true),flat(0xff6a1a,.35));m.rotation.x=Math.PI/2;for(const k of[m,w]){k.userData.keep=k.userData.baked=true;scene.add(k)}shocks.push({x,y,r:20-330*late,m,w,hit:false,air:false})}
 /* ---------- every device, every frame ---------- */
 function tick(dt){const e=boss();sec+=HORDE.st=='fight'&&e?dt:0;if(titleT>0&&(titleT-=dt)<=0)title.hidden=true;
  document.body.classList.toggle('raidsh',!!e&&shield());
  if(e){if(e.pup)e.age_=(e.age_||0)+dt;if(!landed&&(e.pup?e.z<14&&e.age_>.3:e.age_>=ENT)){landed=true;e.age_=Math.max(e.age_,ENT);e.next=Math.max(e.next,2.4);shake(1);fx({x:e.x,y:e.y,r:260},0xffa04a);ring(e.x,e.y);titleT=3;title.hidden=false;title.children[1].textContent=NAME;title.replaceChildren(...title.childNodes);roar(e)}
   if(e.an){e.an.t+=dt;if(e.an.t>e.an.T+(e.an.k=='lz'?2.8:e.an.k=='er'?1:.7))e.an=null}
   // experience for the whole team as the machine wears down
   if(lastHp>e.hp){xp+=(lastHp-e.hp)/e.mhp*300;if(xp>4){FUN.gain(xp);xp=0}}lastHp=e.hp;
   if(!raged&&rage(e)){raged=true;ban_('노심 과부하!','공격이 더 빨라집니다. 끝까지 버티세요','bad');roar(e);shake(.8)}
   // nobody stands inside it
   if(alive()&&landed){const d=D(me.x-e.x,me.y-e.y);if(d<62&&me.z<200){const a=Math.atan2(me.y-e.y,me.x-e.x)||0;move(me,Math.cos(a)*Math.min(62-d,340*dt),Math.sin(a)*Math.min(62-d,340*dt))}}}
  // the edge of the floor
  for(const o of all){if(o.remote||o.pup||o.zb=='titan')continue;const d=D(o.x-C,o.y-C);if(d>640){o.x=C+(o.x-C)*640/d;o.y=C+(o.y-C)*640/d}}
  for(const q of H.tele())if(q.act=='ms'&&q.t<.75){const k=q.t/.75;glow.put(q.x+k*90,q.gz+k*620,q.y,0,0,0,34,16,.22,0xff7a24,.95);if(rnd(1)<.5)smoke.put(q.x+k*90,q.gz+k*620,q.y,rs(20),30,rs(20),12,34,.6,0x2a2020,.6,0,2)}
  shocks=shocks.filter(s=>{const r0=s.r;s.r+=330*dt;s.m.visible=s.w.visible=s.r>=20;if(s.r<20)return true;if(r0<20&&r0+330*dt>20.01){sound('land',s.x,s.y);shake(.35)}const k=1-s.r/640,z=2;s.m.position.set(s.x,z+4,s.y);s.m.scale.set(s.r,s.r,s.r*.5+40);s.w.position.set(s.x,z+13,s.y);s.w.scale.set(s.r,26,s.r);s.m.material.opacity=Math.min(1,k*2);s.w.material.opacity=.38*Math.min(1,k*2);
   if(alive()&&!s.hit){const d=D(me.x-s.x,me.y-s.y);if(d>r0-12&&d<s.r+12){if(me.z<22&&on_floor()){s.hit=true;H.bite(by(0),16);H.push_({x:s.x,y:s.y},240)}else if(me.z>=22&&me.vz&&!s.air){s.air=true;ban_('충격파 회피!','','r1')}}}
   if(k<=0){drop_(s.m);drop_(s.w);return false}return true});
  beams=beams.filter(b=>beam_(b,dt));
  if(hot)heat(dt);
  if(wreck)ruin(dt)}
 const drop_=m=>{scene.remove(m);m.geometry.dispose();m.material.dispose()};
 function beam_(b,dt){const e=all.find(e=>e.zi===b.zi);b.t+=dt;if(!e||b.t>b.T){if(b.g){scene.remove(b.g);b.g.traverse(m=>m.isMesh&&(m.geometry!==geo.box&&m.geometry.dispose(),m.material.dispose()))}return false}
  // the double sweep of the last stage comes back
  const v=b.n?Math.sin(b.t/b.T*Math.PI)*2.35:b.t/b.T*2.3;b.a0??=b.a;b.a=b.a0+b.s*v;b.x=e.x;b.y=e.y;const c=Math.cos(b.a),s=Math.sin(b.a);let L=90;while(L<655&&!near_(b.x+c*L,b.y+s*L,2,w=>w.m=='pylon'))L+=8;
  if(!b.g){b.g=new T.Group();const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(9),3));b.fan=new T.Mesh(q,flat(0xff4a1a,.3));b.line=new T.Mesh(new T.CylinderGeometry(7,3,1,10,1,true),flat(0xffd9a0,1));b.halo=new T.Mesh(new T.CylinderGeometry(20,10,1,12,1,true),flat(0xff5a1a,.4));b.foot=new T.Mesh(geo.box,flat(0xffb060,.95));for(const m of[b.fan,b.line,b.halo,b.foot]){m.frustumCulled=false;m.userData.keep=m.userData.baked=true;b.g.add(m)}scene.add(b.g)}
  const A=V(b.x+c*56,182,b.y+s*56),B=V(b.x+c*L,3,b.y+s*L),p=b.fan.geometry.attributes.position;p.setXYZ(0,A.x,A.y,A.z);p.setXYZ(1,B.x,B.y,B.z);p.setXYZ(2,b.x+c*70,3,b.y+s*70);p.needsUpdate=true;
  const d=B.clone().sub(A),l=d.length(),f=.85+.15*Math.sin(b.t*70);for(const m of[b.line,b.halo]){m.position.copy(A).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());m.scale.set(f,l,f)}b.foot.position.set(b.x+c*(L+70)/2,3,b.y+s*(L+70)/2);b.foot.rotation.y=-b.a;b.foot.scale.set(L-70,2,8*f);
  glow.put(B.x,6,B.z,rs(80),90,rs(80),30,8,.3,0xff9a3a,.9);if(rnd(1)<.6)chips.put(B.x,6,B.z,rs(160),100+rnd(120),rs(160),3,.5,.5,0xffc060,1,300);
  if((b.hit-=dt)<=0&&alive()){const dx=me.x-b.x,dy=me.y-b.y,u=dx*c+dy*s,o=Math.abs(-dx*s+dy*c);if(u>40&&u<L+6&&o<17){b.hit=.6;H.bite(e,30)}}return true}
 function heat(dt){hot.t+=dt;const k=hot.t<0?Math.pow(1+hot.t/hot.T,1.4)*.85:hot.t<.9?1:Math.max(0,1-(hot.t-.9)/.5);if(crack){crack.material.uniforms.k.value=k;crack.visible=k>.01}
  if(hot.t<0){if(rnd(1)<dt*14*k)glow.put(C+rs(1100),4,C+rs(1100),0,120+rnd(100),0,16,4,.7,0xff8a2a,.8)}
  else if(hot.t<.9){for(let i=0;i<(COARSE?3:7);i++){const a=rnd(TA),r=Math.sqrt(rnd(1))*620,x=C+Math.cos(a)*r,y=C+Math.sin(a)*r;if(!blocked(x,y,4))glow.put(x,6,y,rs(30),260+rnd(260),rs(30),46,10,.5,i%2?0xff5a14:0xffb040,.9)}
   if(!hot.hit&&alive()&&me.z<26&&on_floor()){hot.hit=true;H.bite(by(0),42);me.vz=230}}
  if(hot.t>1.4){hot=null;if(crack)crack.visible=false}}
 /* ---------- stages ---------- */
 function announce(w){if(w==1){landed=false;sound('go');return}
  // guests get the same help as the running device: back on their feet, health, supplies
  H.supply(of({easy:30,norm:25,hard:15}));ban_(w==2?'2단계 · 보호막 가동':'3단계 · 폭주','푸른 축전기 4개를 부수면 보호막이 꺼집니다','bad');shake(.7);const e=boss();if(e){roar(e);glow.put(e.x,120,e.y,0,0,0,330,60,.6,0x4ab8ff,.9)}}
 function broke(e){// the last generator is gone
  if(e.zb!='gen')return;H.burst(e.x,e.y,110,0x5ac8ff);sound('g',e.x,e.y);const n=G().length;if(n){ban_('축전기 파괴',`${n}개 남았습니다`,'r1');return}
  const b=boss();if(b){if(!b.pup){b.stun=5.5*of(DOWN);b.chain=[];b.cast=b.dash=0;b.go=b.sweep=false;b.next=1.5;b.seq=0}b.an=null;for(let i=0;i<26;i++){const a=rnd(TA);glow.put(b.x+Math.cos(a)*100,110+rs(180),b.y+Math.sin(a)*100,Math.cos(a)*260,rs(200),Math.sin(a)*260,34,6,.6,0x7ad0ff,.9)}ban_('보호막 해제!','거신이 멈췄습니다. 노심을 집중 공격하세요','r2');shake(.7)}}
 function dead(e){clear();wreck={v:view(e),t:0,n:0,x:e.x,y:e.y,a:e.a};wreck.v.position.set(e.x,0,e.y);wreck.v.scale.setScalar(BIG);wreck.v.rotation.y=-e.a;scene.add(wreck.v);lastHp=0;sound('g',e.x,e.y);roar(e)}
 // the record and the set parts wait for the win that the leader confirms: a guest can see the machine fall too early
 let paid=false;function win(){if(paid)return;paid=true;apply(v=>{v.bossw=(v.bossw||0)+1;const k=HORDE.coop?HORDE.diff:save.diff,b=v.bossr||{},s=Math.round(sec);v.bossr={...b,[k]:b[k]?Math.min(b[k],s):s}});if(TITAN)TITAN.won()}
 function ruin(dt){const w=wreck;w.t+=dt;const k=Math.min(1,w.t/2.2),J=w.v.J;J.hip.position.y=88-58*k*k;J.torso.rotation.z=-.75*k*k;J.torso.rotation.x=.22*k;J.armL.rotation.z=.5*k;J.armR.rotation.z=.3*k;J.legL.rotation.z=.9*k;J.legR.rotation.z=.7*k;J.shinL.rotation.z=-1.6*k;J.shinR.rotation.z=-1.3*k;w.v.core.color.setRGB(3.2*(1-k)+.1,.9*(1-k)+.03,.05);
  if(w.t>w.n*.17&&w.n<16){w.n++;const x=w.x+rs(130),y=w.y+rs(130),z=30+rnd(170);glow.put(x,z,y,0,0,0,130,20,.35,0xffa04a,.95);smoke.put(x,z,y,rs(40),60,rs(40),40,150,1.6,0x2a2422,.75,0,2);for(let i=0;i<5;i++)chips.put(x,z,y,rs(420),rnd(300),rs(420),5,1,1.1,i%2?0xff9a4a:0x4a515c,1,420);if(w.n%2)sound('g',w.x,w.y);shake(.35)}}
 function clear(){for(const s of shocks){drop_(s.m);drop_(s.w)}for(const b of beams)if(b.g)scene.remove(b.g);shocks=[];beams=[];hot=null;if(crack)crack.visible=false}
 function start(){raged=paid=false;clear();wreck=null;landed=false;lastHp=xp=sec=titleT=0;title.hidden=true;document.body.classList.add('raid')}
 function stop(){clear();wreck=null;title.hidden=true;document.body.classList.remove('raid','raidsh')}
 /* ---------- the machine ---------- */
 let PARTS=null;
 const met=c=>GFX.metal?GFX.metal(c,{roughness:.5,metalness:.62}):mat(c);
 // many small meshes -> one per material
 function weld(g){g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),by_=new Map();g.traverse(m=>{if(m.isMesh){if(!by_.has(m.material))by_.set(m.material,[]);by_.get(m.material).push(m)}});const out=new T.Group(),v=V(0,0,0),mx=new T.Matrix4(),nm=new T.Matrix3();
  for(const[mt,l]of by_){const P=[],N=[];for(const m of l){const q=m.geometry.index?m.geometry.toNonIndexed():m.geometry,p=q.attributes.position,n=q.attributes.normal;mx.multiplyMatrices(inv,m.matrixWorld);nm.getNormalMatrix(mx);for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(mx);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z)}}const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(P,3));b.setAttribute('normal',new T.Float32BufferAttribute(N,3));const m=new T.Mesh(b,mt);out.add(m)}return out}
 let lit=null,coreM=null,shM=null,genM=null;
 function parts(){if(PARTS)return PARTS;const gun=met(0x4a525e),dark=met(0x23272e),rust=met(0xb04a1c),yel=met(0xe2a520),pale=met(0x8b95a1);lit=new T.MeshBasicMaterial({color:0xff7a1a,fog:false});coreM=new T.MeshBasicMaterial({color:0xffa030,fog:false});
  const P={},part=(n,f)=>{const g=new T.Group(),bx=(m,sx,sy,sz,x,y,z,r=2.5,rz=0,rx=0,ry=0)=>{const q=new T.Mesh(rbox(sx,sy,sz,Math.min(r,sx*.3,sy*.3,sz*.3),1),m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);g.add(q);return q},
   cy=(m,r,h,x,y,z,ax='y',r2=r)=>{const q=new T.Mesh(new T.CylinderGeometry(r2,r,h,20),m);q.position.set(x,y,z);if(ax=='x')q.rotation.z=Math.PI/2;if(ax=='z')q.rotation.x=Math.PI/2;g.add(q);return q},sp=(m,r,x,y,z,k=1)=>{const q=new T.Mesh(new T.SphereGeometry(r,20,14),m);q.position.set(x,y,z);q.scale.y=k;g.add(q);return q},
   tr=(m,r,t,x,y,z,ax='x')=>{const q=new T.Mesh(new T.TorusGeometry(r,t,8,28),m);q.position.set(x,y,z);if(ax=='x')q.rotation.y=Math.PI/2;if(ax=='y')q.rotation.x=Math.PI/2;g.add(q);return q};f({bx,cy,sp,tr});P[n]=weld(g)};
  part('torso',({bx,cy,sp,tr})=>{// origin at the waist
   cy(dark,34,26,0,8,0);cy(pale,38,7,0,20,0);cy(dark,30,16,0,28,0);for(const z of[-24,24]){cy(pale,4.5,44,14,18,z);cy(yel,6.5,20,14,8,z)}
   bx(gun,78,66,124,0,72,0,9);bx(gun,66,34,150,-2,104,0,9);bx(dark,84,12,112,0,42,0,3);
   // breast plates around the open furnace
   for(const s of[-1,1]){bx(rust,20,58,40,38,80,s*45,5,-.10,0,s*.22);bx(yel,21,8,36,42,106,s*45,2,-.1,0,s*.22);bx(dark,8,40,6,49,78,s*36,1.500,-.1,0,s*.22);for(let i=0;i<3;i++)cy(pale,2.4,4,50-i*.4,62+i*15,s*56,'x')}
   tr(dark,27,6.5,42,86,0);tr(pale,21.500,2.400,47,86,0);cy(dark,25,14,34,86,0,'x');for(let i=0;i<8;i++){const a=i/8*TA;bx(yel,8,5,7,46,86+Math.sin(a)*27.500,Math.cos(a)*27.500,1,0,a)}bx(rust,16,18,52,40,46,0,4,.18);for(let i=0;i<4;i++)bx(lit,3,3.4,34,48.500,40+i*4.500-0,0,.8,.18);
   // collar, exhausts and tank on the back
   bx(dark,50,14,70,4,126,0,4);bx(rust,40,22,96,-34,98,0,6);for(const s of[-1,1]){cy(dark,12,78,-44,132,s*30);cy(rust,14,10,-44,170,s*30);cy(lit,9,2,-44,175.500,s*30);cy(pale,13.500,4,-44,120,s*30);cy(yel,8,60,-48,70,s*46)}cy(gun,20,66,-52,84,0,'z');for(const z of[-22,0,22])tr(yel,20.500,2,-52,84,z,'z');
   // head
   cy(dark,11,12,10,136,0);bx(gun,40,25,38,14,151,0,6);bx(rust,34,8,42,12,165,0,3);bx(dark,14,11,34,32,150,0,2);bx(lit,4,4.500,27,38.400,152,0,1.200);bx(pale,18,7,30,30,140,0,2);for(const s of[-1,1]){cy(yel,3,30,4,174,s*20);sp(lit,3.200,4,191,s*20);cy(dark,8,6,14,151,s*21,'z')}
   for(const s of[-1,1]){sp(dark,24,0,100,s*82);}});
  const arm=(n,s)=>part(n,({bx,cy,sp,tr})=>{// origin at the shoulder
   sp(rust,31,0,6,s*6,.86);tr(yel,29,3,0,3,s*6,'y');bx(gun,38,16,38,0,24,s*8,6);for(const q of[-1,1])bx(dark,8,14,8,q*14,34,s*8,2);cy(dark,13,50,0,-30,s*8);cy(pale,5,42,14,-30,s*8);cy(yel,17,16,0,-52,s*8,'z')});
  arm('armL',-1);arm('armR',1);
  part('foreR',({bx,cy,tr})=>{// hammer fist
   cy(gun,17,44,0,-22,0);cy(pale,5,40,17,-20,0);cy(pale,5,40,-17,-20,0);cy(yel,21,8,0,-42,0);cy(dark,33,58,0,-66,0,'z');cy(rust,35,14,0,-66,24,'z');cy(rust,35,14,0,-66,-24,'z');for(let i=0;i<8;i++){const a=i/8*TA;bx(yel,9,9,12,Math.cos(a)*33,-66+Math.sin(a)*33,0,2,a)}tr(lit,24,2,0,-66,31.500,'z');tr(lit,24,2,0,-66,-31.500,'z')});
  part('foreL',({bx,cy,tr})=>{// launcher
   bx(gun,44,58,44,0,-34,0,7);bx(rust,48,14,48,0,-16,0,4);bx(yel,46,6,46,0,-52,0,2);for(const x of[-11,11])for(const z of[-11,11]){cy(dark,9.500,26,x,-70,z);cy(lit,6.500,1.500,x,-83.500,z);tr(pale,9.500,1.800,x,-82,z,'y')}});
  const leg=n=>part(n,({bx,cy,sp})=>{sp(dark,17,0,0,0);bx(gun,34,40,32,0,-20,0,6);bx(rust,14,34,34,15,-20,0,4,-.06);cy(yel,14,38,0,-42,0,'z')});leg('legL');leg('legR');
  const shin=n=>part(n,({bx,cy})=>{cy(pale,5,34,-13,-16,8);cy(pale,5,34,-13,-16,-8);bx(gun,30,34,34,2,-18,0,6);bx(yel,8,10,36,18,-10,0,2);bx(dark,66,14,50,6,-39,0,5);bx(rust,26,12,46,28,-34,0,4,-.2);for(const z of[-14,0,14])bx(pale,14,8,9,42,-41,z,2)});shin('shinL');shin('shinR');
  return PARTS=P}
 const shMat=()=>shM||(shM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{t:{value:0},k:{value:1}},vertexShader:'varying vec3 p,n,e;void main(){p=position;vec4 w=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-w.xyz);gl_Position=projectionMatrix*w;}',fragmentShader:'varying vec3 p,n,e;uniform float t,k;void main(){float f=pow(1.-abs(dot(n,e)),2.);vec2 q=vec2(atan(p.z,p.x)*7.,p.y*9.);q.x+=mod(floor(q.y),2.)*.5;vec2 g=abs(fract(q)-.5);float l=smoothstep(.42,.5,max(g.x,g.y));float s=smoothstep(.12,0.,abs(fract(p.y*.5+.5-t*.35)-.5));gl_FragColor=vec4(vec3(.25,.65,1.)*(f*.9+l*.35+s*.4),k);}'}));
 function view(o){const v=new T.Group(),P=parts();v.raid=true;if(o.zb=='gen'){const g=new T.Group();if(!genM){genM=new T.MeshBasicMaterial({color:0x6ad0ff,fog:false});}const a=(m,g_,sx,sy,sz,y)=>{const q=new T.Mesh(g_,m);q.scale.set(sx,sy,sz);q.position.y=y;g.add(q);return q};a(met(0x2b3038),geo.disc,26,8,26,4);a(met(0xe2a520),geo.disc,22,4,22,10);a(genM,geo.disc,11,44,11,33);for(const y of[18,30,42,54])a(met(0x4a525e),geo.disc,16,4,16,y);a(met(0x23272e),geo.disc,18,8,18,62);a(genM,geo.ball,9,9,9,74);v.ball=g.children[g.children.length-1];g.scale.setScalar(1/1.5);v.add(g);v.bar=new T.Sprite(new T.SpriteMaterial({color:0x7ad0ff}));v.bar.position.y=62;v.add(v.bar);
    const l=v.tie=new T.Mesh(new T.CylinderGeometry(3,3,1,8,1,true),flat(0x5ac0ff,.55));l.userData.baked=true;l.frustumCulled=false;v.add(l);return v}
  const s=new T.Group(),J=v.J={},put=(n,p,x,y,z)=>{const g=J[n]=new T.Group();g.position.set(x,y,z);for(const m of P[n]?P[n].children:[])g.add(new T.Mesh(m.geometry,m.material));p.add(g);return g};s.scale.setScalar(1/BIG);v.add(s);
  const hip=put('hip',s,0,88,0),t=put('torso',hip,0,6,0);v.core=new T.MeshBasicMaterial({color:0xffa030,fog:false});v.orb=new T.Mesh(new T.SphereGeometry(19,20,14),v.core);v.orb.userData.baked=true;v.orb.position.set(38,86,0);t.add(v.orb);v.halo=new T.Mesh(geo.pad,new T.MeshBasicMaterial({map:tex('soft'),color:0xff7a24,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));v.halo.rotation.y=Math.PI/2;v.halo.position.set(56,86,0);t.add(v.halo);
  put('foreL',put('armL',t,0,100,-90),0,-54,-8);put('foreR',put('armR',t,0,100,90),0,-54,8);put('shinL',put('legL',hip,0,0,-36),0,-42,0);put('shinR',put('legR',hip,0,0,36),0,-42,0);
  shMat();
  v.sh=new T.Mesh(new T.SphereGeometry(1,36,24),shM);v.sh.userData.baked=true;v.sh.scale.set(150,150,150);v.sh.position.y=118;s.add(v.sh);v.sh.visible=false;
  const b=new T.Mesh(geo.pad,new T.MeshBasicMaterial({map:tex('soft'),color:0,transparent:true,opacity:.75,depthWrite:false}));b.rotation.x=-Math.PI/2;b.scale.set(330,330,1);b.position.y=2;s.add(b);v.blob=b;v.p={};return v}
 function pose(o,v){const now=performance.now()/1000,dt=Math.max(.001,Math.min(.1,now-(v.ot||now)));v.ot=now;
  if(o.zb=='gen'){v.bar.scale.set(Math.max(1,o.hp/o.mhp*60),3,1);v.ball.scale.setScalar(9+Math.sin(now*9+o.zi)*1.500);const b=boss();v.tie.visible=!!b;if(b){const A=V(0,74/1.5,0),B=V((b.x-o.x)/1.5,(b.z+118)/1.5,(b.y-o.y)/1.5),d=B.clone().sub(A);v.tie.position.copy(A).addScaledVector(d,.5);v.tie.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());const w=1+.5*Math.sin(now*24+o.zi);v.tie.scale.set(w,d.length(),w)}return}
  v.rotation.y=-o.a;const J=v.J,dx=o.x-(v.ox??o.x),dy=o.y-(v.oy??o.y),d=D(dx,dy);v.ox=o.x;v.oy=o.y;v.sw=(v.sw||0)+(Math.min(1,d/dt/70)-(v.sw||0))*Math.min(1,dt*6);const ph0=v.ph||0;v.ph=ph0+Math.min(d,30)*.032;const sw=Math.sin(v.ph),n=o.an,k=n?n.k:'',u=n?Math.min(1,n.t/n.T):0,hitT=n?n.t-n.T:0,stun=o.stun>0||!!o.fs,ease=x=>x*x*(3-2*x);
  if(v.sw>.4&&Math.sign(Math.cos(v.ph))!==Math.sign(Math.cos(ph0))){shake(D(me.x-o.x,me.y-o.y)<420?.16:.05);sound('land',o.x,o.y);for(let i=0;i<4;i++)smoke.put(o.x+rs(80),3,o.y+rs(80),rs(60),16,rs(60),14,50,.7,TH.dirt[1],.4,0,2)}
  // targets of every joint; the machine eases toward them, faster when it strikes
  const q={hy:88+Math.abs(sw)*-3*v.sw,tz:-.04+Math.sin(now*1.4)*.015,tx:sw*.05*v.sw,ty:0,aL:.12-sw*.35*v.sw,aR:.12+sw*.35*v.sw,fL:.35,fR:.3,lL:sw*.5*v.sw,lR:-sw*.5*v.sw,sL:-Math.max(0,Math.cos(v.ph))*.6*v.sw,sR:-Math.max(0,-Math.cos(v.ph))*.6*v.sw,oL:-.12,oR:.12};let sp=7;
  if(o.z>20){q.lL=q.lR=.5;q.sL=q.sR=-1;q.aL=q.aR=1.2;q.oL=-.8;q.oR=.8}
  if(k=='sl'){if(hitT<0){q.aR=3*ease(u);q.fR=.2;q.tz=.18*u;q.ty=-.25*u}else{q.aR=.75;q.fR=.1;q.tz=-.42;q.ty=.2;q.hy=78;sp=26}}
  if(k=='st'){if(hitT<0){q.lR=1.05*ease(u);q.sR=-1.1*u;q.tz=.12;q.oL=-.7;q.oR=.7}else{q.lR=.1;q.tz=-.16;q.hy=80;sp=26}}
  if(k=='ms'){q.aL=2.75;q.fL=.15;q.tz=.14;q.ty=.2;sp=8;if(rnd(1)<dt*16){const a=o.a,x=o.x+Math.cos(a)*26+Math.sin(a)*100,y=o.y+Math.sin(a)*26-Math.cos(a)*100;glow.put(x,250,y,rs(30),320,rs(30),44,14,.35,0xff9a3a,.95);smoke.put(x,250,y,rs(30),110,rs(30),20,70,.9,0x4a4040,.6,0,2);sound('toss',o.x,o.y)}}
  if(k=='ch'){q.tz=-.36*u;q.aL=q.aR=-.75*u;q.hy=88-10*u;q.fL=q.fR=1}
  if(k=='run'){q.tz=-.5;q.aL=q.aR=.9;q.fL=q.fR=1.200;q.hy=82}
  if(k=='lz'){q.oL=-.55-.3*u;q.oR=.55+.3*u;q.aL=q.aR=-.3;q.tz=hitT<0?.12*u:-.1;q.hy=84}
  if(k=='er'){if(hitT<0){q.aL=q.aR=3*ease(Math.min(1,u*1.6));q.oL=-.3;q.oR=.3;q.tz=.15}else{q.aL=q.aR=.7;q.tz=-.5;q.hy=72;sp=26}}
  if(stun){q.hy=50;q.tz=-.3+Math.sin(now*3)*.02;q.aL=.5;q.aR=.35;q.fL=q.fR=.1;q.lL=1.150;q.sL=-1.850;q.lR=-.15;q.sR=-1.2;sp=5;if(rnd(1)<dt*18)glow.put(o.x+rs(120),60+rnd(150),o.y+rs(120),rs(60),40,rs(60),18,4,.4,0xffe36b,1)}
  const p=v.p,e=Math.min(1,dt*sp);for(const i in q)p[i]=(p[i]??q[i])+(q[i]-(p[i]??q[i]))*e;
  J.hip.position.y=p.hy;J.torso.rotation.set(p.tx,p.ty,p.tz);J.armL.rotation.set(p.oL,0,p.aL);J.armR.rotation.set(p.oR,0,p.aR);J.foreL.rotation.z=p.fL;J.foreR.rotation.z=p.fR;J.legL.rotation.z=p.lL;J.legR.rotation.z=p.lR;J.shinL.rotation.z=p.sL;J.shinR.rotation.z=p.sR;
  const hot_=k=='lz'?1+2*u:stun?2.2:1,f=(.8+.2*Math.sin(now*(stun?14:5)))*hot_,sh=shield();if(sh)v.core.color.setRGB(.25,.6,1);else v.core.color.setRGB(Math.min(2.2,1.1*f),Math.min(1.6,.5*f),.12*hot_);v.halo.scale.setScalar(sh?70:95*Math.min(1.9,.8+f*.4));v.halo.material.color.setHex(sh?0x3a9aff:0xff7a24);
  v.sh.visible=sh;if(sh){shM.uniforms.t.value=now%100;shM.uniforms.k.value=.75}
  if(rnd(1)<dt*(HORDE.wave>2?16:7)&&!stun){const a=o.a,s=rnd(1)<.5?-30:30,x=o.x-Math.cos(a)*44-Math.sin(a)*s,y=o.y-Math.sin(a)*44+Math.cos(a)*s;smoke.put(x,(o.z||0)+272,y,rs(16),60,rs(16),14,60,1.5,0x2a2422,.55,0,2);if(HORDE.wave>2)glow.put(x,(o.z||0)+276,y,rs(20),130,rs(20),26,6,.4,0xff7a24,.9)}}
 /* ---------- the arena ---------- */
 const NZ='float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}';
 function scenery(q,glowing){const r=seeded(77),hang=(m,k=1)=>{m.userData.keep=m.userData.baked=true;scene.add(m);return m},sf=m=>{m.userData.sf=2;return m};
  lava=hang(new T.Mesh(new T.RingGeometry(660,3300,64,1),new T.ShaderMaterial({uniforms:{t:{value:0},f:{value:new T.Color(TH.fog)}},vertexShader:'varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:`varying vec3 p;uniform float t;uniform vec3 f;${NZ}void main(){vec2 u=p.xz*.0085;vec2 w=vec2(n1(u*1.3+t*.05),n1(u*1.3+9.-t*.04));float a=n1(u*1.6+w*1.6+t*.03),b=n1(u*5.+w*2.-t*.05);float c=smoothstep(.40,.62,a*.72+b*.28);float v=1.-smoothstep(0.,.10,abs(a*.72+b*.28-.47));vec3 k=mix(vec3(.98,.34,.05),vec3(.13,.03,.02),c);k+=vec3(1.,.55,.12)*v*.75;k*=.85+.25*n1(u*14.+t*.2);float d=length(p-cameraPosition);k=mix(k,f*1.3,smoothstep(700.,2900.,d)*.75);gl_FragColor=vec4(k,1.);}`})));lava.rotation.x=-Math.PI/2;lava.position.set(C,-46,C);lava.onBeforeRender=()=>{lava.material.uniforms.t.value=performance.now()/1000%5000};
  // glowing cracks in the floor, only seen while it heats up
  crack=hang(new T.Mesh(new T.CircleGeometry(676,64),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:lava.material.uniforms.t,k:{value:0}},vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 p;uniform float t,k;${NZ}void main(){vec2 u=p*.021;u+=vec2(n1(u*2.),n1(u*2.+7.))*.8;float a=abs(n1(u)-.5),b=abs(n1(u*2.3+3.)-.5);float c=1.-smoothstep(0.,.03+.12*k,min(a,b*1.3));float g=k*k*(.45+.25*n1(p*.02+t*.6));float s=clamp(c*k+g,0.,1.);gl_FragColor=vec4(mix(vec3(1.,.22,.03),vec3(1.,.75,.3),c*k),s*.92);}`})));crack.rotation.x=-Math.PI/2;crack.position.set(C,2.2,C);crack.renderOrder=1;crack.visible=false;
  // the rim: a steel drum standing in the melt, hazard band, posts with lamps and a rail
  const B_=(c,sx,sy,sz,x,y,z,ry=0,rz=0,rx=0)=>{const m=add(scene,'box',c,sx,sy,sz,x,y,z);m.rotation.set(rx,ry,rz);return sf(m)};
  const n=72;for(let i=0;i<n;i++){const a=i/n*TA,x=C+Math.cos(a)*678,y=C+Math.sin(a)*678,w=TA*678/n+1;B_(0x343a44,22,70,w,x,-33,y,-a);B_(i%2?0xf2b21b:0x1c1f25,24,7,w,x,2,y,-a);if(i%3==0){B_(0x4a515c,8,46,8,x,26,y,-a);add(scene,'box',glowing(0xff8a30),6,5,6,x,51,y)}B_(0x6f7884,3,3,w,x,44,y,-a);B_(0x6f7884,3,3,w,x,26,y,-a)}
  // walkways out to the walls
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4,c=Math.cos(a),s=Math.sin(a);B_(0x3a414b,560,14,74,C+c*970,0,C+s*970,-a);for(const o of[-36,36]){B_(0x6f7884,560,4,4,C+c*970-s*o,36,C+s*970+c*o,-a);for(let k=0;k<8;k++)B_(0x4a515c,4,36,4,C+c*(710+k*74)-s*o,20,C+s*(710+k*74)+c*o,-a)}for(const d of[830,1080])B_(0x2b3038,30,120,56,C+c*d,-60,C+s*d,-a);
   const gx=C+c*1262,gy=C+s*1262;B_(0x2b3038,40,250,250,gx,110,gy,-a);B_(0x14161a,46,150,120,gx-c*3,75,gy-s*3,-a);for(const o of[-66,66])B_(0xf2b21b,50,156,10,gx-s*o,78,gy+c*o,-a);const g=add(scene,'box',glowing(0xffa040),50,8,142,gx,160,gy);g.rotation.y=-a}
  // the hall: columns, furnace mouths, pipes and gantries
  for(let i=0;i<40;i++){const a=(i+.5)/40*TA,R_=1290+r()*50,x=C+Math.cos(a)*R_,y=C+Math.sin(a)*R_,h=520+r()*280;B_([0x2e2a30,0x37313a,0x292d35][i%3],110,h,206,x,h/2-60,y,-a);B_(0x454c57,26,h+30,26,x-Math.cos(a)*64,h/2-60,y-Math.sin(a)*64,-a);
   if(i%4==1){const fx=x-Math.cos(a)*58,fy=y-Math.sin(a)*58;B_(0x1b1d22,20,150,130,fx,60,fy,-a);for(let k=0;k<4;k++){const m=add(scene,'box',glowing([0xff5a14,0xff8a24,0xffb040,0xff6a1a][k]),24,20,104,fx,14+k*30,fy);m.rotation.y=-a}}
   else for(let k=0;k<5;k++)if(r()<.6){const m=add(scene,'box',glowing(r()<.7?0xd8621a:0x8a3010),4,16,26,x-Math.cos(a)*57-Math.sin(a)*(r()*120-60),130+k*62+r()*20,y-Math.sin(a)*57+Math.cos(a)*(r()*120-60));m.rotation.y=-a}}
  for(const[R_,z,t]of[[1180,470,13],[1215,330,9],[1235,250,7]]){const m=add(scene,'tor',0x5a4a40,R_,R_,t*6,C,z,C);m.geometry=new T.TorusGeometry(1,t/R_,8,96);m.rotation.x=Math.PI/2;m.scale.set(R_,R_,R_);sf(m)}
  // crossing beams with chains and hooks high above
  for(const[a,o]of[[.3,-260],[.3,260],[1.87,-300],[1.87,300]]){const c=Math.cos(a),s=Math.sin(a);B_(0x3a3036,2500,34,26,C-s*o,560,C+c*o,-a);B_(0x2a2328,2500,8,60,C-s*o,582,C+c*o,-a)}
  for(let i=0;i<9;i++){const a=r()*TA,R_=250+r()*520,x=C+Math.cos(a)*R_,y=C+Math.sin(a)*R_,h=130+r()*170;B_(0x1f2329,3,h,3,x,560-h/2,y);sf(add(scene,'tor',0x6a4a24,12,12,24,x,548-h,y))}
  // ladles pouring iron
  for(let i=0;i<6;i++){const a=i/6*TA+.26,R_=940,x=C+Math.cos(a)*R_,y=C+Math.sin(a)*R_,k=add(scene,'disc',0x4a3a34,74,120,74,x,330,y);sf(k);sf(add(scene,'disc',0x6a4a30,80,14,80,x,386,y));sf(add(scene,'disc',0x6a4a30,79,10,79,x,300,y));add(scene,'disc',glowing(0xffb050),68,4,68,x,393,y);for(const o of[-84,84])B_(0x2b3038,14,260,14,x-Math.sin(a)*o,460,y+Math.cos(a)*o,-a);B_(0x3a3036,40,26,210,x,590,y,-a);
   const X=x-Math.cos(a)*84,Y=y-Math.sin(a)*84,m=add(scene,'disc',glowing(0xffa030),9,420,9,X,165,Y);B_(0x4a3a34,40,10,30,x-Math.cos(a)*76,378,y-Math.sin(a)*76,-a);const p=hang(new T.Mesh(geo.pad,new T.MeshBasicMaterial({map:tex('soft'),color:0xffa040,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false,fog:false})));p.rotation.x=-Math.PI/2;p.scale.set(260,260,1);p.position.set(X,-42,Y);const s=hang(new T.Mesh(new T.CylinderGeometry(22,34,430,14,1,true),flat(0xff6a1a,.22)));s.position.set(X,168,Y)}
  // embers of the melt light the underside of the smoke
  const sm=hang(new T.Mesh(geo.pad,new T.MeshBasicMaterial({map:tex('soft'),color:0xff4a14,transparent:true,opacity:.35,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide})));sm.rotation.x=Math.PI/2;sm.scale.set(3000,3000,1);sm.position.set(C,900,C)}
 function floor(x){const r=seeded(12);x.fillStyle='#3a3b41';x.fillRect(0,0,M,M);for(let a=C-700;a<C+700;a+=70)for(let b=C-700;b<C+700;b+=70){const v=52+r()*16|0;x.fillStyle=`rgb(${v+4},${v+3},${v+7})`;x.fillRect(a+1.500,b+1.500,67,67);x.fillStyle='#15161a';for(const[i,j]of[[7,7],[61,7],[7,61],[61,61]])x.fillRect(a+i,b+j,3,3);if(r()<.16){x.fillStyle='#7a3a1c50';x.fillRect(a+r()*30,b+r()*30,20+r()*24,14+r()*20)}}
  const c=(R_,w,s)=>{x.strokeStyle=s;x.lineWidth=w;x.beginPath();x.arc(C,C,R_,0,7);x.stroke()};c(650,34,'#1b1c21');x.setLineDash([30,30]);c(650,26,'#d99a1c');x.setLineDash([]);c(318,9,'#1b1c21');c(318,4,'#ff8a3a');c(120,12,'#1b1c21');c(120,6,'#d99a1c');c(180,3,'#8a5a2a');
  x.save();x.translate(C,C);for(let i=0;i<12;i++){x.rotate(TA/12);x.fillStyle='#d99a1c';x.fillRect(120,-9,26,18)}for(let i=0;i<8;i++){x.rotate(TA/8);x.fillStyle='#1b1c21';x.fillRect(190,-3,120,6);x.fillStyle='#ff6a2090';x.fillRect(190,-1.200,120,2.400)}x.restore();
  x.fillStyle='#35f0c028';for(const[a,b,w,h]of[[475,-145,120,290],[-595,-145,120,290],[-145,475,290,120],[-145,-595,290,120]])x.fillRect(C+a-10,C+b-10,w+20,h+20)}
 const hp=(df,size)=>Math.round(HP.titan*(DFH[df]||1)*(1+.7*(size-1)));
 const clock=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
 return{NAME,key:'bossr',lib:{flat,weld,met,shMat,title(n){titleT=3;title.hidden=false;title.children[1].textContent=n;title.replaceChildren(...title.childNodes)},hideTitle(dt){if(titleT>0&&(titleT-=dt)<=0)title.hidden=true},off(){titleT=0;title.hidden=true}},ACT,hit:()=>of(HIT),rest:()=>of(REST),make,hp,brain,step,gens,mark,mul,core,tick,announce,broke,dead,win,start,stop,view,pose,scenery,floor,clock,guard(e){if(e.zb=='titan'&&(shield()||e.age_<ENT)&&e.lhp>e.hp)e.hp=e.lhp},get sec(){return sec},get done(){return !wreck||wreck.t>3},dbg:{attack:(k,w=1)=>{const e=boss();e.cast=0;attack(e,k,me,[me],w)},boss,G,get hot(){return hot},get beams(){return beams},get shocks(){return shocks},get wreck(){return wreck}}}})();
if(RAID)modeUI();
