/* Solo "perk" mode (save.mode; "classic" turns it off): level-ups, perks, bot classes, boss, supply drops, barrels, jump pads and events.
   Shares globals with index.html. Multiplayer never turns this on, so both sides keep identical rules. */
FUN=(()=>{
 const E=id=>document.getElementById(id),mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
 const box=mk('div');box.id='fun';box.innerHTML='<div id="xp"><b class="num" id="lv">1</b><div><i id="xpf"></i></div></div><div id="pk"></div><div id="ban"></div><div id="boss" hidden><span></span><div><i></i></div></div><div id="arm"><i></i></div>';document.body.append(box);
 const pick3=mk('div');pick3.id='pick3';pick3.hidden=true;pick3.setAttribute('role','dialog');pick3.setAttribute('aria-label','능력 선택');document.body.append(pick3);
 // id, icon, name, text, rarity, max stacks
 const PERKS=[
  ['rate','⚡','속사','발사 속도 +18%, 장전도 빨라짐',0,4],['dmg','🔩','강철탄','피해량 +15%',0,4],['mag','📦','대용량 탄창','탄창 +50%',0,3],['rel','🔄','신속 장전','장전 시간 -35%',0,2],['spd','👟','질주 본능','이동 속도 +10%',0,3],['arm','🛡️','방탄복','보호막 +40, 최대치도 증가',0,3],['reg','💚','재생','초당 체력 1.5 회복',0,3],['mgn','🧲','자석','보석을 멀리서 끌어당김',0,2],
  ['vamp','🩸','흡혈','준 피해의 8%만큼 회복',1,3],['jmp','🪽','더블 점프','공중에서 한 번 더 점프',1,2],['boom','💥','폭발탄','탄환이 맞으면 주변까지 폭발',1,3],['ric','🎱','도탄','벽에 튕긴 탄환이 적을 쫓고 피해 +50%',1,2],['nade','🧨','수류탄 벨트','9초마다 수류탄 보충, 피해 +20%',1,2],['eye','👁️','사냥꾼의 눈','모든 적이 지도에 표시',1,1],['crit','🎯','급소 조준','헤드샷 +40%, 몸통도 15% 확률로 2배',1,2],['fire_','🔥','화염탄','맞은 적이 3초 동안 불탐',1,3],
  ['bolt','🌩️','연쇄 번개','맞힌 적 주변 2명에게 번개',2,2],['dron','🛸','수호 드론','드론이 가까운 적을 자동 공격',2,3],['phx','🐦‍🔥','불사조','쓰러져도 한 번 되살아남',2,1],['mult','🔱','멀티샷','탄환 +1발, 한 발의 피해는 감소',2,2],['ghost','⏳','시간 왜곡','처치하면 1.5초 동안 적이 느려짐',2,1]];
 const RAR=['일반','희귀','전설'],P=id=>PERKS.find(p=>p[0]==id);
 const NAMES='철근브레이커 삽질의신 야간작업반 크레인위의새 안전제일주의 콘크리트러너 전설의용접공 헬멧쓴고양이 못박기장인 새벽의지게차 흙먼지속으로 도시락요정 낙하산병김씨 분노의드릴 조용한망치 레미콘질주 비계의지배자 빨간벽돌단 마지막퇴근 양중의달인 포크레인맨 먼지폭풍 오함마소녀 각목마스터'.split(' ');
 const CLS={n:{},rush:{t:'돌격병',w:'s',sp:1.28,fit:'ninja',cd:1,d:.75,keep:95},snip:{t:'저격수',w:'n',sp:.8,fit:'army',sight:760,keep:460,cd:1.5,d:1.05},tank:{t:'방패병',w:'r',sp:.78,ar:90,fit:'knight',cd:1.15},bomb:{t:'폭탄마',w:'p',sp:1,fit:'vest',bomb:1}};
 let lv,xp,need,own,queue,gems,barrels,pads,drops,strikes,fires,t,ev,evN,slowT,phoenix,drone,droneCd,nadeCd,air,airAt,finale,boss,bossDone,maxAr,burnFx,hintT,looks,streakKills,banT,gemM,g0,built;
 const S={on:false,open:false,rockets:0};
 const has=id=>S.on&&own&&own[id]||0;
 function ban(a,b,c){const e=E('ban');e.replaceChildren(mk('b','',a),mk('span','',b||''));e.className='';void e.offsetWidth;e.className='go '+(c||'');clearTimeout(banT);banT=setTimeout(()=>e.className='',3200)}
 const beep=(f,l=.12,ty='triangle',v=.16,d=0)=>{if(typeof ac!='undefined'&&ac&&!mute)try{tone(sfx,ty,f,ac.currentTime+d,l,v)}catch(_){}}
 function inZone(m=.7){for(let i=0;i<60;i++){const a=Math.random()*6.283,r=Math.sqrt(Math.random())*Math.max(80,zone.r*m),x=zone.x+Math.cos(a)*r,y=zone.y+Math.sin(a)*r;if(x>60&&y>60&&x<M-60&&y<M-60&&!blocked(x,y,32))return{x,y}}return{x:zone.x,y:zone.y}}
 const need_=l=>16+l*11;
 const wk=s=>({n:2,s:.35}[s.w]||1)*[1,.72,.58][has('mult')]; // splash per bullet, scaled to the weapon
 /* setup runs right after index.html placed walls, players and items */
 function start(){S.on=!multi&&!training&&save.mode!='classic'&&save.mode!='team';S.open=false;pick3.hidden=true;box.hidden=!S.on;S.rockets=0;E('ban').className='';E('boss').hidden=true;document.querySelector('#guns [data-w=b]').hidden=true;
  // nobody starts on top of the player
  if(!multi)for(const e of all)if(e.bot&&D(e.x-me.x,e.y-me.y)<330)for(let i=0;i<30;i++){const p=spot();if(D(p.x-me.x,p.y-me.y)>450){Object.assign(e,p);break}}
  if(!S.on){if(!multi){const f=['basic','suit','hero','cyber','gold','vest','army','ninja','knight'].sort(()=>Math.random()-.5).slice(0,4),nm=[...NAMES].sort(()=>Math.random()-.5);all.forEach((e,i)=>{if(e.bot){e.fit=f[i%4];e.sx=Math.random()<.5?'f':'m';e.hat=HATS[Math.floor(Math.random()*HATS.length)][0];e.name=nm[i%nm.length]}})}return}
  lv=1;xp=0;need=need_(1);own={};queue=0;gems=[];barrels=[];pads=[];drops=[];strikes=[];fires=[];t=0;evN=0;ev=null;me.w='r';me.ammo=MAG.r;slowT=0;phoenix=false;drone=null;droneCd=0;nadeCd=0;air=0;airAt=0;finale=0;boss=null;bossDone=false;maxAr=50;hintT=save.games>2?0:1;me.ar=50;S.first=false;S.tier=0;S.hurtT=0;S.god=0;built=null;
  const df=Math.max(-2,Math.min({hard:5,norm:3}[save.diff]||1,save.dda||0)),names=[...NAMES].sort(()=>Math.random()-.5),fits=['basic','suit','hero','cyber','gold'].sort(()=>Math.random()-.5).slice(0,2);S.df=df;
  const kinds=['rush','rush','snip','snip','tank','tank','bomb','bomb'];
  all.forEach((e,i)=>{e.ar=0;if(!e.bot)return;const k=i<=kinds.length?kinds[i-1]:'n',c=CLS[k];e.cls=k;e.name=names[i%names.length];e.sx=Math.random()<.5?'f':'m';e.fit=c.fit||fits[i%2];e.hat=HATS[Math.floor(Math.random()*HATS.length)][0];if(c.w){e.w=c.w;e.ammo=MAG[c.w]}if(c.ar)e.ar=c.ar;e.bt=3+Math.random()*4});
  const free=()=>{for(let i=0;i<50;i++){const p=spot();if(!blocked(p.x,p.y,26)&&D(p.x-me.x,p.y-me.y)>70)return p}return spot()};
  for(let i=0;i<34;i++)barrels.push({...free(),hp:16});for(let i=0;i<12;i++)pads.push(free());for(let i=0;i<70;i++)gems.push({...free(),v:4,z:0,b:Math.random()*6});ui();icons()}
 const rk=()=>{const b=document.querySelector('#guns [data-w=b]');b.hidden=S.rockets<=0;b.textContent=(document.body.classList.contains('touch')?'로켓 ':'5 로켓 ')+S.rockets};
 function mats(){return g0||(g0={gem:new T.MeshBasicMaterial({color:0x5be1ff}),gem2:new T.MeshBasicMaterial({color:0xffd34d}),beam:new T.MeshBasicMaterial({color:0xffb92e,transparent:true,opacity:.28,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}),red:new T.MeshBasicMaterial({color:0xff3b30,transparent:true,opacity:.32,depthWrite:false}),pad:new T.MeshBasicMaterial({color:0x3df5d0}),pad2:new T.MeshBasicMaterial({map:tex('soft'),color:0x3df5d0,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false}),bolt:new T.LineBasicMaterial({color:0xbfe6ff,transparent:true,opacity:.95,blending:T.AdditiveBlending,fog:false})})}
 function build(){built=scene;const m=mats();gemM=new T.InstancedMesh(geo.gem,new T.MeshBasicMaterial({color:0xffffff}),220);gemM.frustumCulled=false;gemM.userData.keep=true;gemM.setColorAt(0,new T.Color(1,1,1));scene.add(gemM);
  const K=new T.Group(),k=kit(K,1);k.G('disc',0xd8322a,7,20,7,0,10,0);k.G('disc',0xf2f2f2,7.15,3.600,7.15,0,10,0);for(const y of[1,19.500])k.G('tor',0x7a1511,7,7,3,0,y,0,Math.PI/2);k.G('disc',0x3a0d0a,2,1,2,3,20.400,0);bake(K,'char');
  for(const b of barrels){b.m=K.clone();b.m.position.set(b.x,0,b.y);scene.add(b.m)}
  for(const p of pads){const g=new T.Group();add(g,'disc',0x23272e,15,2.500,15,0,1.200,0);add(g,'disc',m.pad,10,.6,10,0,2.700,0);const q=new T.Mesh(geo.pad,m.pad2);q.rotation.x=-Math.PI/2;q.position.y=3.200;q.scale.set(64,64,1);g.add(q);const c=add(g,'cone',m.pad,9,9,9,0,12,0);p.c=c;g.position.set(p.x,0,p.y);scene.add(g)}
  drone=null}
 function gem(x,y,v,n=1){for(let i=0;i<n;i++)gems.push({x:x+rs(34),y:y+rs(34),v,z:14,b:Math.random()*6});if(gems.length>210)gems.splice(0,gems.length-210)}
 function gain(v){if(ev&&ev.k=='gold')v*=2;xp+=v;let up=false;while(xp>=need){xp-=need;lv++;need=need_(lv);queue++;up=true}if(up){beep(523);beep(659,.12,'triangle',.16,.08);beep(784,.25,'triangle',.18,.16);if(!S.open)setTimeout(()=>offer(),260)}ui()}
 function ui(){E('lv').textContent=lv;E('xpf').style.width=Math.min(100,xp/need*100)+'%';const a=E('arm');a.hidden=!(me.ar>0);a.firstChild.style.width=Math.min(100,(me.ar||0)/maxAr*100)+'%'}
 function icons(){E('pk').replaceChildren(...PERKS.filter(p=>own[p[0]]).map(p=>{const e=mk('span','r'+p[4],p[1]);if(own[p[0]]>1)e.append(mk('i','',own[p[0]]));e.title=p[2];return e}))}
 function offer(min=0){if(!S.on||!on||S.open||queue<=0&&!min||finale)return;const pool_=PERKS.filter(p=>(own[p[0]]||0)<p[5]&&p[4]>=min),out=[];while(out.length<3&&pool_.length){const w=pool_.map(p=>[10,5,2][p[4]]*(own[p[0]]?1.35:1)*(p[4]==2&&lv>4?1.6:1));let r=Math.random()*w.reduce((a,b)=>a+b),i=0;while((r-=w[i])>0&&i<w.length-1)i++;out.push(pool_.splice(i,1)[0])}
  if(!out.length){queue=0;return}S.open=true;S.free=min>0;setScope(false);mouse.down=false;fireT=null;touch={};keys={};pick3.replaceChildren(mk('h2','',min?'보급 상자!':t<.1?'시작 능력':`레벨 ${lv-queue+1}!`),mk('p','','능력을 하나 고르세요'));const row=mk('div','row3');
  S.cards=out.map((p,i)=>{const b=mk('button','r'+p[4]);b.append(mk('em','',RAR[p[4]]),mk('span','ic',p[1]),mk('b','',p[2]),mk('small','',p[3]),mk('kbd','',own[p[0]]?`${i+1}  ·  ${own[p[0]]}→${own[p[0]]+1}단계`:String(i+1)));b.style.setProperty('--i',i);b.onclick=()=>choose(i);row.append(b);return p});
  pick3.append(row);S.at=performance.now();pick3.hidden=false;S.lock=!!document.pointerLockElement;if(S.lock)document.exitPointerLock()}
 function choose(i){const p=S.cards[i];if(!S.open||!p||performance.now()-S.at<280)return;const id=p[0];own[id]=(own[id]||0)+1;if(!S.free)queue--;S.open=false;pick3.hidden=true;last=performance.now();if(S.lock)try{const l=document.getElementById('c').requestPointerLock();l&&l.catch&&l.catch(()=>{})}catch(_){}if(S.lock)try{const l=document.getElementById('c').requestPointerLock();l&&l.catch&&l.catch(()=>{})}catch(_){}beep(880,.1);beep(1175,.2,'triangle',.16,.07);
  if(id=='arm'){maxAr+=40;me.ar=Math.min(maxAr,(me.ar||0)+40)}if(id=='mag')me.ammo=mag(me);if(id=='phx')phoenix=true;if(id=='nade')nadeCd=0;ban(p[1]+' '+p[2],p[3],'r'+p[4]);icons();ui();glow.put(me.x,me.z+20,me.y,0,0,0,90,10,.4,[0xbfe6ff,0x8a7bff,0xffc23a][p[4]],.7);if(queue>0)setTimeout(()=>offer(),350)}
 addEventListener('keydown',e=>{if(!S.open)return;const i=['Digit1','Digit2','Digit3'].indexOf(e.code);if(i>=0){choose(i)}e.stopImmediatePropagation();if(i>=0)e.preventDefault()},true);
 /* combat hooks */
 const base_=(e)=>e.bot&&!multi;
 function dmg(e){if(!S.on)return base_(e)?.7:1;if(e===me)return(1+.15*has('dmg'))*[1,.72,.58][e.w=='b'?0:has('mult')]*({p:1.35,s:1.2}[e.w]||1);return(.44+.05*(S.df||0))*(1+.05*S.tier)*(e.boss?1.15:CLS[e.cls]&&CLS[e.cls].d||1)}
 function cd(e){if(!S.on)return base_(e)?2.2:1;if(e===me)return Math.pow(.847,has('rate'));return(2.5-.16*(S.df||0))*(e.boss?.7:CLS[e.cls]&&CLS[e.cls].cd||1)*(slowT>0?2.500:1)}
 const mag=e=>e===me&&e.w=='b'?S.rockets:e===me&&S.on?Math.round(MAG[e.w]*(1+.5*has('mag'))):MAG[e.w];
 const rel=()=>S.on?Math.pow(.65,has('rel'))*Math.pow(.88,has('rate')):1;
 const spd=()=>S.on?1+.1*has('spd'):1;
 function take(h,d,by){if(!S.on)return d;if(h===me){if(S.god>0)return 0;S.hurtT=0}if(h.bot&&by&&by.bot)d*=.55;if(h.ar>0){const a=Math.min(h.ar,d*.75);h.ar-=a;d-=a;if(h.ar<=0){sound('hit',h.x,h.y);for(let i=0;i<12;i++)chips.put(h.x,(h.z||0)+26,h.y,rs(170),60+Math.random()*80,rs(170),2.600,.5,.6,0x7fd0ff,1,260);if(h===me)ban('보호막 파괴!','','bad')}if(h===me)ui()}return d}
 function hurt(h,d,w,color){if(h.hp<=0||h.remote)return;const was=h.hp;h.hp-=take(h,d,me);h.last={by:me,w,head:false};dmgNum(h,d,false);if(was>0&&h.hp<=0)tally.kills++}
 function onHit(h,s,d,head){if(!S.on||s.o!==me||h===me)return d;if(head)d*=1+.4*has('crit');else if(Math.random()<.15*has('crit')){d*=2;glow.put(s.x,s.z,s.y,0,0,0,26,6,.12,0xffe36b,1)}if(s.bn)d*=1.5;if(has('vamp'))me.hp=Math.min(100,me.hp+d*.08*has('vamp'));
  if(has('fire_'))h.burn=3;if(has('boom')&&!s.sub)pop(s.x,s.y,s.z,58+8*has('boom'),(6+5*has('boom'))*wk(s),h);
  if(has('bolt')&&!s.sub&&(h.bz||0)<t){h.bz=t+.25;let f=h;const done=new Set([h]);for(let i=0;i<1+has('bolt');i++){let n=null,b=260;for(const e of all)if(e.bot&&!done.has(e)&&e.hp>0){const q=D(e.x-f.x,e.y-f.y);if(q<b){b=q;n=e}}if(!n)break;done.add(n);bolt(f,n);hurt(n,(10+4*has('bolt'))*(s.w=='n'?1.6:1),'z');f=n}if(done.size>1)beep(1900,.07,'sawtooth',.06)}
  gain(d*.05);return d}
 function bolt(a,b){const p=[],n=7;for(let i=0;i<=n;i++){const f=i/n;p.push(V(a.x+(b.x-a.x)*f+(i%n?rs(16):0),(a.z||0)+28+((b.z||0)-(a.z||0))*f+(i%n?rs(16):0),a.y+(b.y-a.y)*f+(i%n?rs(16):0)))}const l=new T.Line(new T.BufferGeometry().setFromPoints(p),mats().bolt);scene.add(l);fires.push({m:l,t:.13});glow.put(b.x,(b.z||0)+28,b.y,0,0,0,50,10,.15,0x9fd8ff,.9)}
 function pop(x,y,z,r,d,skip){glow.put(x,z,y,0,0,0,r*1.500,10,.16,0xffb35a,.8);for(let i=0;i<5;i++)chips.put(x,z,y,rs(210),40+Math.random()*90,rs(210),2.400,.5,.35,0xffa03a,1,260);for(const e of all)if(e.bot&&e!==skip&&D(e.x-x,e.y-y,(e.z||0)+20-z)<r)hurt(e,d,'g');for(const b of barrels)if(b.hp>0&&D(b.x-x,b.y-y)<r)b.hp=0}
 /* a bullet step: true when it was consumed */
 function shot(s){if(!S.on)return false;for(const b of barrels)if(b.hp>0&&s.z<22&&D(b.x-s.x,b.y-s.y)<9){b.hp-=s.d;b.by=s.o;impact(s);if(s.w=='b')rocket(s);return true}return false}
 function wall(s){if(!S.on)return false;if(s.w=='b'){rocket(s);return true}if(s.o===me&&has('boom')&&!s.sub)pop(s.x,s.y,Math.max(3,s.z),58+8*has('boom'),(6+5*has('boom'))*wk(s));
  if(s.o===me&&(s.bn||0)<has('ric')*2){s.bn=(s.bn||0)+1;if(s.z<0){s.z=.5;s.vz=Math.abs(s.vz)}else{const v=Math.hypot(s.vx,s.vy)||1,k=6/v,x=s.x-s.vx*k*2,y=s.y-s.vy*k*2,bx=blocked(s.x,y,3,s.z-15),by=blocked(x,s.y,3,s.z-15);if(bx||!by)s.vx*=-1;if(by||!bx)s.vy*=-1;s.x=x;s.y=y;
     // steer the rebound toward someone close to its new path
     let n=null,b=.5;const a=Math.atan2(s.vy,s.vx);for(const e of all)if(e.bot&&D(e.x-x,e.y-y)<420){let q=Math.atan2(e.y-y,e.x-x)-a;q=Math.abs(Math.atan2(Math.sin(q),Math.cos(q)));if(q<b){b=q;n=e}}if(n){const h=Math.hypot(s.vx,s.vy),q=Math.atan2(n.y-y,n.x-x);s.vx=Math.cos(q)*h;s.vy=Math.sin(q)*h;s.vz=((n.z||0)+24-s.z)/Math.max(.05,D(n.x-x,n.y-y)/h)}}s.l=Math.max(s.l,.4);glow.put(s.x,s.z,s.y,0,0,0,14,4,.1,0xffe08a,.9);return 'bounce'}return false}
 function rocket(s){explode({type:'g',x:s.x,y:s.y,z:Math.max(2,s.z),by:s.o,m:new T.Object3D(),k:.95,r:.8})}
 function boomBarrel(b){b.hp=-1;b.dead=true;scene.remove(b.m);explode({type:'g',x:b.x,y:b.y,z:6,by:b.by||me,m:new T.Object3D(),k:.6,r:.62})}
 function blastNear(n){if(!S.on)return;const r=FRAG_R*(n.r||1)*.75;for(const b of barrels)if(!b.dead&&D(b.x-n.x,b.y-n.y)<r&&b.hp>0){b.by=n.by;b.fuse=.08+Math.random()*.2;b.hp=0}}
 function kill(e,k){if(!S.on||e===me)return;const mine=k&&k.by===me,n=e.boss?14:mine?5:2;gem(e.x,e.y,e.boss?9:5,n);if(Math.random()<.3||e.cls=='tank')drops.push({x:e.x,y:e.y,k:'ar',z:0});
  if(mine){stop_=.055;gain(12+(e.boss?40:0));if(has('ghost'))slowT=1.500;if(e.boss)reward()}else if(e.boss){boss=null}if(e.boss){E('boss').hidden=true;boss=null}}
 function reward(){ban('현상수배범 처치!','전설 능력 획득 · 코인 +150','r2');apply(v=>{v.coin+=150});S.bossKill=true;setTimeout(()=>offer(2),900)}
 let stop_=0;
 /* time control: hit-stop, final kill slow motion, card screen */
 function scale(dt){if(!S.on)return dt;if(S.open)return 0;if(stop_>0){stop_-=dt;return dt*.12}if(finale>0)return dt*.28;return dt}
 function revive(){if(!S.on||me.hp>0||!phoenix)return false;phoenix=false;own.phx=0;me.hp=60;me.ar=Math.max(me.ar||0,50);S.god=2;icons();ui();ban('🐦‍🔥 불사조','다시 일어섰습니다!','r2');shake(1);for(let i=0;i<40;i++)glow.put(me.x+rs(20),me.z+10+Math.random()*30,me.y+rs(20),rs(320),60+Math.random()*150,rs(320),40,8,.7,[0xffb02e,0xff5a1a][i%2],.8);for(const e of all)if(e.bot&&D(e.x-me.x,e.y-me.y)<200)hurt(e,45,'g');return true}
 function win(dt){if(!S.on)return true;if(!finale){finale=1.8;S.open=false;pick3.hidden=true;ban('우승!','마지막까지 살아남았습니다','r2');shake(.5);beep(523,.2);beep(659,.2,'triangle',.16,.15);beep(784,.2,'triangle',.16,.3);beep(1046,.6,'triangle',.2,.45);return false}finale=Math.max(.01,finale-dt/.28);return finale<=.01}
 function jump(){const n=performance.now(),fresh=n-airAt>90;airAt=n;if(!S.on||!fresh||me.vz==0||me.c||air>=has('jmp'))return;air++;me.vz=275;sound('jump');for(let i=0;i<8;i++)smoke.put(me.x+rs(16),me.z+2,me.y+rs(16),rs(90),-20,rs(90),6,22,.4,0xdff4ff,.5,0,3)}
 /* bots */
 function brain(e,dt,foe,best){const c=CLS[e.cls]||{};if(e.boss){e.bt-=dt;if(e.bt<0&&foe&&best<520){e.bt=6;for(let i=-1;i<2;i++)lob(e,foe,i*.35)}}if(c.bomb&&foe&&best>120&&best<430&&(e.bt-=dt)<0){e.bt=7+Math.random()*3;lob(e,foe,0)}}
 function lob(e,f,o){const d=D(f.x-e.x,f.y-e.y),a=Math.atan2(f.y-e.y,f.x-e.x)+o;spawnNade('g',e.x,e.y,(e.z||0)+36,a,.6,e);const n=nades[nades.length-1],q=1.150;n.vx=Math.cos(a)*d/q*.86;n.vy=Math.sin(a)*d/q*.86;n.vz=600*q/2;n.t=1.900;n.k=.3;n.r=.72;sound('toss',e.x,e.y)}
 const sight=e=>S.on&&CLS[e.cls]&&CLS[e.cls].sight||(e.boss?620:420),pace=e=>S.on?(e.boss?.85:CLS[e.cls]&&CLS[e.cls].sp||1)*(slowT>0?.35:1)*(1+.03*(S.df||0)):1,keep=e=>S.on&&CLS[e.cls]&&CLS[e.cls].keep||220;
 function spawnBoss(){bossDone=true;const p=inZone(.6);boss={...p,z:260,vz:-10,hp:320+22*lv,mhp:320+22*lv,ar:0,w:'r',ammo:MAG.r,rl:0,cd:2,a:0,bot:true,boss:true,cls:'boss',name:'현상수배범 「불도저」',fit:'knight',hat:'horn',sx:'m',t:0,bt:4,big:1.550};all.push(boss);ban('현상수배범 등장!','「불도저」를 쓰러뜨리면 전설 능력','bad');E('boss').hidden=false;E('boss').firstChild.textContent=boss.name;sound('go')}
 /* events */
 function drop(){const p=inZone(.65);drops.push({...p,k:'box',z:620});ban('보급품 투하!','노란 기둥을 찾아가세요','r2');beep(300,.3,'square',.06);beep(400,.3,'square',.06,.3)}
 const EV=[['gold','골드 러시','20초 동안 경험치 2배',20],['moon','저중력','20초 동안 높이 뛰어오르세요',20],['strike','폭격 경보','붉은 구역에서 벗어나세요!',7]];
 function event(){let q=EV[Math.floor(Math.random()*EV.length)];if(q[0]==S.lastEv)q=EV[(EV.indexOf(q)+1)%EV.length];S.lastEv=q[0];ev={k:q[0],t:q[3]};ban(q[1],q[2],q[0]=='strike'?'bad':'r1');sound('go');if(q[0]=='strike'){const c=Math.random()<.6?{x:me.x+rs(160),y:me.y+rs(160)}:inZone(.6);for(let i=0;i<9;i++){const a=Math.random()*6.283,r=Math.random()*230;strikes.push({x:c.x+Math.cos(a)*r,y:c.y+Math.sin(a)*r,t:2.600+i*.38})}}}
 const grav=()=>S.on&&ev&&ev.k=='moon'?.42:1;
 const o3=T?new T.Object3D():null,cA=T?new T.Color(0x5be1ff):null,cB=T?new T.Color(0xffd34d):null;
 function tick(dt){if(!S.on)return;t+=dt;xp+=dt*.8;if(xp>=need)gain(0);S.wait=queue>0&&!S.open?(S.wait||0)+dt:0;if(S.wait>.8)offer();if(Math.floor(t/22)>S.tier&&S.tier<({hard:6,norm:4}[save.diff]||0)){S.tier++;for(const e of all)if(e.bot&&!e.boss)e.ar=Math.min(110,(e.ar||0)+9)}slowT=Math.max(0,slowT-dt);S.god=Math.max(0,(S.god||0)-dt);if(me.vz==0)air=0;S.hurtT=(S.hurtT||0)+dt;if(!S.first){S.first=true;S.god=6;queue++;offer()}if(has('reg'))me.hp=Math.min(100,me.hp+1.5*has('reg')*dt);
  if(hintT&&t>1.500){hintT=0;ban('파란 보석을 모으세요','레벨이 오르면 능력을 고를 수 있어요','r0')}
  if(has('nade')&&(nadeCd-=dt)<=0){nadeCd=9/has('nade');if(me.nade.g<3){me.nade.g++;nadeHud()}}
  if(ev&&(ev.t-=dt)<=0)ev=null;const sched=[[18,drop],[34,event],[46,()=>!bossDone&&all.length>3&&spawnBoss()],[58,drop],[72,event],[92,drop],[106,event],[126,event],[140,drop]];while(evN<sched.length&&t>=sched[evN][0])sched[evN++][1]();
  // gems
  const mr=34+has('mgn')*110;let got=0;gems=gems.filter(g=>{const d=D(g.x-me.x,g.y-me.y);if(d<mr+30&&me.z<90){const k=Math.min(1,dt*(d<60?14:6));g.x+=(me.x-g.x)*k;g.y+=(me.y-g.y)*k;g.z+=(me.z+16-g.z)*k}else g.z+=(8-g.z)*Math.min(1,dt*4);if(d<20){got+=g.v;return false}return true});if(got){gain(got);S.pt=(S.pt||0)+1;beep(900+Math.min(9,S.pt%10)*70,.06,'sine',.1)}
  // barrels
  for(const b of barrels){if(b.dead)continue;if(b.hp<=0){b.fuse=(b.fuse===undefined?.02:b.fuse)-dt;if(b.fuse<=0)boomBarrel(b);continue}for(const e of[me])if((e.z||0)<16){const d=D(e.x-b.x,e.y-b.y);if(d<20&&d>.1){const nx=b.x+(e.x-b.x)/d*20,ny=b.y+(e.y-b.y)/d*20;if(!blocked(nx,ny,15,e.z)){e.x=nx;e.y=ny}}}}
  for(const p of pads)for(const e of all)if((e.z||0)<4&&e.vz==0&&D(e.x-p.x,e.y-p.y)<17){e.vz=520;if(e===me){sound('jump');beep(500,.18,'sine',.14);shake(.12)}glow.put(p.x,8,p.y,0,120,0,60,10,.35,0x3df5d0,.8)}
  // fire
  for(const e of all)if(e.burn>0){e.burn-=dt;e.bk=(e.bk||0)+dt;if(e.bk>.5){e.bk=0;hurt(e,2+2*has('fire_'),'f_');for(let i=0;i<4;i++)glow.put(e.x+rs(14),(e.z||0)+10+Math.random()*30,e.y+rs(14),rs(20),50,rs(20),16,3,.5,0xff8a2a,.8)}}
  // drone
  if(has('dron')){droneCd-=dt;const a=t*1.700,dx=me.x+Math.cos(a)*48,dy=me.y+Math.sin(a)*48,dz=me.z+76;S.dr=[dx,dz,dy];if(droneCd<=0){let n=null,b=380;for(const e of all)if(e.bot&&e.hp>0){const q=D(e.x-me.x,e.y-me.y);if(q<b&&seen({x:dx,y:dy,z:dz},e)){b=q;n=e}}if(n){droneCd=[1,1,.66,.5][has('dron')];const h=1100,q=Math.atan2(n.y-dy,n.x-dx),L=D(n.x-dx,n.y-dy);shots.push({x:dx,y:dy,z:dz,vx:Math.cos(q)*h,vy:Math.sin(q)*h,vz:((n.z||0)+22-dz)/(L/h),d:9,o:me,w:'d_',sk:'plasma',l:.6,sub:1});beep(1300,.05,'square',.04)}else droneCd=.2}}
  // drops
  drops=drops.filter(d=>{if(d.z>0){d.z=Math.max(0,d.z-(d.k=='box'?95:60)*dt);if(d.z==0&&d.k=='box'){shake(.2);sound('land',d.x,d.y)}}if(d.k=='box'&&d.z>0)return true;if(me.z<30&&D(d.x-me.x,d.y-me.y)<(d.k=='box'?34:26)){d.m&&scene.remove(d.m);if(d.k=='ar'){if(me.ar>=maxAr){d.m&&scene.add(d.m);return true}me.ar=Math.min(maxAr,(me.ar||0)+25);beep(700,.12);ui()}else{me.ar=maxAr;S.rockets+=3;delete me.mags.b;if(me.w=='b'){me.ammo=S.rockets;me.rl=0}rk();ui();sound('go');ban('로켓포 획득!','보호막 충전 · 로켓 3발','r2');setTimeout(()=>offer(1),900)}return false}return true});
  // air strike
  strikes=strikes.filter(s=>{s.t-=dt;if(s.t<=0){s.m&&scene.remove(s.m);explode({type:'g',x:s.x,y:s.y,z:3,by:{name:'폭격',bot:true},m:new T.Object3D(),k:.42,r:.6});return false}return true});
  if(boss){E('boss').querySelector('i').style.width=Math.max(0,boss.hp/boss.mhp*100)+'%'}}
 function draw(dt,now){if(!S.on||!scene)return;if(built!==scene)build();const s=now;
  let i=0;for(const g of gems){if(D(g.x-me.x,g.y-me.y)>1000||i>=220)continue;o3.position.set(g.x,g.z+Math.sin(s*3+g.b)*2+4,g.y);o3.rotation.set(0,s*2+g.b,0);o3.scale.set(3.200+(g.v>4?.8:0),5+(g.v>4?1.200:0),3.200+(g.v>4?.8:0));o3.updateMatrix();gemM.setMatrixAt(i,o3.matrix);gemM.setColorAt(i,g.v>4?cB:cA);i++}gemM.count=i;gemM.instanceMatrix.needsUpdate=true;gemM.instanceColor.needsUpdate=true;
  for(const p of pads)p.c&&(p.c.position.y=12+Math.sin(s*4+p.x)*4);const m=mats();
  for(const d of drops){if(!d.m){d.m=new T.Group();if(d.k=='ar'){add(d.m,'ball',m.gem,7,8,4,0,14,0);add(d.m,'box',0xffffff,2,8,8.500,0,14,0)}else{const K=kit(d.m,1);K.B(0xd98a2b,30,22,30,3,0,11,0);K.B(0x4a3a24,31,3,31,1,0,11,0);K.B(0xffd23e,8,10,31.500,1.500,0,12,0);add(d.m,'tube',m.beam,13,900,13,0,450,0);d.c=new T.Group();add(d.c,'dome',0xe8483a,34,26,34,0,62,0);for(const[a,b]of[[-24,-24],[24,-24],[24,24],[-24,24]]){const l=K.L(0xf4f4f4,[a*.5,22,b*.5],[a*1.200,62,b*1.200],.4,.4)}d.m.add(d.c)}scene.add(d.m)}d.m.position.set(d.x,d.z,d.y);if(d.k=='ar')d.m.rotation.y=s*2;else d.c.visible=d.z>0}
  for(const q of strikes){if(!q.m){q.m=new T.Mesh(geo.pad,m.red);q.m.rotation.x=-Math.PI/2;q.m.position.set(q.x,1.500,q.y);scene.add(q.m)}const k=150*(1+.08*Math.sin(s*18));q.m.scale.set(k,k,1);if(q.t<.8&&!q.b){q.b=add(scene,'cone',0x33363c,14,46,14,q.x,600,q.y);q.b.rotation.x=Math.PI}if(q.b){q.b.position.y=Math.max(0,q.t*760);if(q.t<.05)scene.remove(q.b)}}
  fires=fires.filter(f=>{f.t-=dt;if(f.t<=0){scene.remove(f.m);f.m.geometry.dispose();return false}return true});
  if(has('dron')&&S.dr){if(!drone||drone.parent!==scene){drone=new T.Group();const K=kit(drone,1);K.O(shiny(0xe8ecf6),6,3.600,6,0,0,0);K.G('tor',lite(0x35e8ff),6.500,6.500,3,0,0,0,Math.PI/2);K.O(lite(0xff4fb8),2,2,2,4.500,0,0);bake(drone,'char');scene.add(drone)}drone.position.set(S.dr[0],S.dr[1]+Math.sin(s*5)*2,S.dr[2]);drone.rotation.y=-s*1.700}}
 function launcher(u){for(const x of u.g.children)if(x!==u.flash)x.visible=false;const G=new T.Group(),K=kit(G,1),z=(c,r0,r1,l,y,at)=>{const m=new T.Mesh(new T.CylinderGeometry(r0,r1,l,20),mat(c));m.rotation.x=-Math.PI/2;m.position.set(0,y,at);G.add(m)};
  z(0x4d5b34,1.700,1.700,17,.6,-3);z(0x2c3420,2.300,1.800,2.600,.6,-12);z(0x2c3420,1.800,2.500,3,.6,6);z(0xffc21a,1.780,1.780,.9,.6,-8);z(0xffc21a,1.780,1.780,.9,.6,1.500);z(0x101010,1.900,1.900,.2,.6,-13.350);z(0xc8322a,.3,1.250,2.400,.6,-13.700);
  K.B(0x1b1f25,1,3.400,1.500,.3,0,-2.300,-2.500,.2);K.B(0x1b1f25,1,2.600,1.300,.3,0,-2,-7);K.B(0x23282f,.9,1.500,3.400,.3,-1.500,2.500,-4);K.O(lite(0xff5a3c),.4,.4,.2,-1.500,2.600,-5.750);u.g.add(G)}
 function map(g,k){if(!S.on)return;for(const d of drops)if(d.k=='box'){g.fillStyle='#ffc21a';g.fillRect(d.x*k-5,d.y*k-5,10,10)}for(const s of strikes){g.fillStyle='#ff3b3088';g.beginPath();g.arc(s.x*k,s.y*k,7,0,7);g.fill()}if(boss){g.fillStyle='#ff3b30';g.beginPath();g.arc(boss.x*k,boss.y*k,7,0,7);g.fill()}if(has('eye')){g.fillStyle='#ff6a5e';for(const e of all)if(e.bot&&!e.boss){g.beginPath();g.arc(e.x*k,e.y*k,4,0,7);g.fill()}}}
 function fired(e){if(e===me&&e.w=='b'){S.rockets--;rk();if(S.rockets<=0){setTimeout(()=>{if(on&&me.w=='b')pick('r')},250)}}}
 function over(won,place){box.hidden=true;pick3.hidden=true;S.open=false;if(!S.on)return'';S.on=false;apply(v=>{v.dda=Math.max(-2,Math.min(5,(v.dda||0)+(won?1:place<=5?0:place>12?-1:0)))});const l=PERKS.filter(p=>own[p[0]]);return{lv,perks:l.map(p=>p[1]+(own[p[0]]>1?own[p[0]]:'')).join(' ')}}
 return Object.assign(S,{NAMES,start,tick,draw,scale,dmg,cd,mag,rel,spd,take,onHit,shot,wall,blastNear,kill,revive,win,jump,brain,sight,pace,keep,grav,map,fired,over,launcher,offer,choose,has,gain,extra:()=>has('mult'),dbg:{get own(){return own},set own(v){own=v;icons()},drop,event,spawnBoss,get st(){return{lv,xp,need,gems:gems.length,drops:drops.length,barrels:barrels.filter(b=>!b.dead).length,strikes:strikes.length,boss:!!boss,t}},setT(v){t=v},barrels:()=>barrels,pads:()=>pads,drops:()=>drops}})
})();
