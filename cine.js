/* Direction of a match: how a character goes down, the last look at who did it, the final kill, the turns of a match
   (last ten, last duel, taking the lead), multi kills, coming back at the base, and the heartbeat when health is low.
   Nothing here decides anything: it only delays the result screen by up to two seconds, which a tap skips. */
CINE=(()=>{
 if(!T)return null;
 const st=document.createElement('style');st.textContent=`
#cine{position:fixed;inset:0;z-index:14;pointer-events:none;overflow:hidden;color:#fff;font-family:"IBM Plex Sans KR",system-ui,sans-serif}
#cine .bar{position:absolute;left:0;right:0;height:11%;background:#07090d;transform:scaleY(0);transition:transform .32s cubic-bezier(.3,.9,.3,1)}#cine .bar{top:0;transform-origin:top}#cine .bar+.bar{top:auto;bottom:0;transform-origin:bottom}#cine.wide .bar{transform:none}
#cine .who{position:absolute;left:max(6vw,env(safe-area-inset-left,0px));bottom:16%;opacity:0;transform:translateX(-40px);transition:opacity .25s .35s,transform .35s .35s cubic-bezier(.15,.9,.3,1)}#cine.who_ .who{opacity:1;transform:none}
#cine .who small{display:block;width:max-content;padding:4px 13px;background:#c6292e;font-weight:700;font-size:clamp(12px,1.5vw,17px);line-height:1.4;clip-path:polygon(0 0,100% 0,calc(100% - 9px) 100%,0 100%)}
#cine .who b{display:block;margin:10px 0 8px;font:400 clamp(32px,6.4vw,78px)/1.05 "Black Han Sans",system-ui,sans-serif;transform:skewX(-8deg);text-shadow:3px 3px 0 #c6292e,0 0 30px #0009;white-space:nowrap}
#cine .who span{font-weight:700;font-size:clamp(13px,1.7vw,20px);text-shadow:0 1px 5px #000}
#cban{position:absolute;left:50%;top:25%;transform:translate(-50%,-50%);text-align:center;opacity:0;white-space:nowrap}#cban::before{content:"";position:absolute;left:50%;top:50%;width:min(92vw,760px);height:118%;transform:translate(-50%,-50%) scaleX(0);background:linear-gradient(90deg,#0b0e1400,#0b0e14e0 26%,#0b0e14e0 74%,#0b0e1400);border-block:2px solid var(--c,#ffc21a);border-image:linear-gradient(90deg,#0000,var(--c,#ffc21a) 30% 70%,#0000) 1}
#cban b{position:relative;display:block;padding:8px 0 2px;font:400 clamp(26px,4.4vw,50px)/1.1 "Black Han Sans",system-ui,sans-serif;color:var(--c,#ffc21a);transform:skewX(-7deg)}#cban span{position:relative;display:block;padding-bottom:9px;font-weight:700;font-size:clamp(12px,1.5vw,17px)}
#cban.go{animation:cbO 2.3s both}#cban.go::before{animation:cbL .35s .02s cubic-bezier(.2,.9,.3,1) both}#cban.go b{animation:cbT .32s .1s cubic-bezier(.15,1.2,.3,1) both}#cban.go span{animation:cbS .3s .24s both}
@keyframes cbO{0%{opacity:0}5%,84%{opacity:1}100%{opacity:0}}@keyframes cbL{to{transform:translate(-50%,-50%) scaleX(1)}}@keyframes cbT{from{transform:skewX(-7deg) scale(1.7);opacity:0;filter:blur(6px)}}@keyframes cbS{from{transform:translateY(10px);opacity:0}}
#cine .spd{position:absolute;inset:-20%;opacity:0;background:repeating-conic-gradient(from 0deg at 50% 50%,#fff0 0 5deg,var(--c,#ffc21a) 5.6deg 6deg,#fff0 6.6deg 11deg);-webkit-mask:radial-gradient(closest-side,#0000 52%,#000 86%);mask:radial-gradient(closest-side,#0000 52%,#000 86%)}#cine .spd.go{animation:cbP .5s ease-out both}@keyframes cbP{0%{opacity:.75;transform:scale(1.25)}100%{opacity:0;transform:scale(.96)}}
#cine .fl{position:absolute;inset:0;background:#fff;opacity:0}#cine .fl.go{animation:cbF .5s ease-out both}@keyframes cbF{from{opacity:.8}}
body.cine .hud,body.cine .act,body.cine #fun,body.cine #cbtn,body.cine #ebtn,body.cine #vtalk,body.cine #gbtn,body.cine #mbtn,body.cine #fire{visibility:hidden!important}
#kb{font-family:"Black Han Sans",system-ui,sans-serif;font-weight:400;text-shadow:3px 3px 0 #0b0e14,0 0 22px currentColor;paint-order:stroke;letter-spacing:.01em}
@media(prefers-reduced-motion:reduce){#cine *,#cine *::before{animation-duration:.01s!important;transition:none!important}#cban.go{animation:cbO 2.3s steps(1) both!important}#cine .spd,#cine .fl{display:none}}`;document.head.append(st);
 const mk=(t,c)=>{const e=document.createElement(t);if(c)e.className=c;return e},box=mk('div'),who_=mk('div','who'),small=mk('small'),big=mk('b'),line=mk('span'),ban=mk('div'),bt=mk('b'),bs=mk('span'),spd=mk('div','spd'),fl=mk('div','fl');
 box.id='cine';ban.id='cban';ban.setAttribute('role','status');who_.append(small,big,line);ban.append(bt,bs);box.append(spd,fl,mk('div','bar'),mk('div','bar'),who_,ban);document.body.append(box);
 const re=(e,c='go')=>{e.classList.remove(c);void e.offsetWidth;e.classList.add(c)};
 let kc=false,mode='',t=0,args=null,body=null,by=null,from=null,pass=false,left=99,q=[],freeAt=0,seenT=null,lead_=-1,drop=0,beat=0,slow=0,was=1,at=0,winT=0,cam0=null;
 const P=new T.Vector3(),Q=new T.Vector3(),A=new T.Vector3(),q1=new T.Quaternion(),ax=new T.Vector3(),sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 /* The player's own body is built when the match starts and waits under the map, drawn for the first few frames:
    building it at the moment of going down would make that frame stutter. */
 let mine=null,warm=0;
 function make(){const g=charModel(save.fit||'basic',save.hat,'p'),v=new T.Group();g.scale.setScalar(1/.34);g.position.y=11/.34;v.add(g);v.position.set(me.x,-900,me.y);scene.add(v);v.traverse(m=>{m.frustumCulled=false});mine={v,m:g,w:'p',u:g.userData.gun&&g.userData.gun.g};warm=6}
 function arm(w){const o=mine.u;if(!o||mine.w===w)return;mine.w=w;o.visible=w!=='k';if(w==='k')return;const u=gunModel(skin(w)),n=u.g;for(const x of u.hand||[])x.visible=false;if(u.flash)u.flash.visible=false;n.scale.copy(o.scale);n.rotation.copy(o.rotation);n.position.copy(o.position);o.parent.add(n);o.parent.remove(o);mine.u=n}
 function clear(){if(KCAM)KCAM.stop();kc=false;if(body){body.g.visible=false;body=null}}
 function free(){body=null;if(mine){if(mine.v.parent)mine.v.parent.remove(mine.v);freeBaked(mine.v);mine=null}}
 function start(){reset();if(!CALM&&!training)try{make()}catch(e){mine=null}}
 function reset(){if(KCAM)KCAM.reset();kc=false;free();mode='';t=0;args=null;by=null;left=99;q=[];freeAt=0;seenT=null;lead_=-1;drop=0;beat=0;slow=0;was=1;winT=0;box.className='';ban.className='';ban.id='cban';document.body.classList.remove('cine')}
 const stop=reset;
 /* ---------- captions: one after another, and never over a caption of the abilities ---------- */
 function say(a,b,c='#ffc21a',snd='drum'){q.push([a,b,c,snd]);if(q.length>3)q.shift()}
 function next(now){if(!q.length||now<freeAt||INTRO&&INTRO.on)return;const o=document.getElementById('ban');if(o&&o.className.includes('go'))return;const[a,b,c,s]=q.shift();freeAt=now+2400;bt.textContent=a;bs.textContent=b;ban.style.setProperty('--c',c);re(ban);
  if(s&&SND&&SND.ok&&!mute){SND.play('boomf',{v:.5,rate:1.3});SND.ui('snare',{v:.32,d:.08})}}
 /* ---------- falling: thrown away from the shot ---------- */
 const POW={s:62,n:70,b:80,g:85,r:34,m:24,p:26,k:22};
 function fall(c,o){const k=o.last,b=k&&k.by,a=b&&b!==o&&Number.isFinite(b.x)?Math.atan2(o.y-b.y,o.x-b.x):Math.random()*6.283;c.d=[Math.cos(a),Math.sin(a)];c.p=(k?POW[k.w]||30:60)*(k&&k.head?1.15:1);c.q=c.v.quaternion.clone();c.x=c.v.position.x;c.z=c.v.position.z;c.l=0}
 function lie(c,dt){const f=Math.min(1,c.t/.42),e=1-(1-f)*(1-f),w=c.p*e,X=c.x+c.d[0]*w,Z=c.z+c.d[1]*w;if(!c.st&&X>15&&Z>15&&X<M-15&&Z<M-15&&!blocked(X,Z,10,c.y+4)){c.v.position.x=X;c.v.position.z=Z}else c.st=true;
  const g=floorAt(c.v.position.x,c.v.position.z,c.y+4,8);c.l+=(g-c.y-c.l)*Math.min(1,dt*10);ax.set(c.d[1],0,-c.d[0]);const a=1.52*Math.min(1,f*f*1.15)+(f>=1?Math.sin(Math.min(1,(c.t-.42)/.22)*Math.PI)*-.07:0);c.v.quaternion.copy(q1.setFromAxisAngle(ax,a)).multiply(c.q);
  c.v.position.y=c.y+c.l+4*f+Math.sin(f*Math.PI)*c.p*.2-Math.max(0,c.t-1.9)*26;if(!c.th&&f>=1){c.th=true;for(let i=0;i<7;i++)smoke.put(c.v.position.x+rs(26),c.y+c.l+2,c.v.position.z+rs(26),rs(70),8,rs(70),6,26,.5,TH.dirt[1],.35,0,3)}}
 /* ---------- the player goes down ---------- */
 function die(){const k=me.last;by=k&&k.by&&k.by!==me?k.by:null;from=[me.x,me.y,me.z+36];cam0=null;t=0;at=performance.now();clear();
  if(!mine)make();arm(me.w||'p');warm=0;const v=mine.v,g=mine.m;v.visible=true;v.position.set(me.x,me.z,me.y);v.rotation.set(0,Math.PI/2-me.a,0);v.updateMatrixWorld(true);body={g:v,m:g,c:{v,t:0,y:me.z,s:1}};fall(body.c,me);
  small.textContent=by?(k.head?'헤드샷':k.w==='k'?'발리송':(W[k.w]&&W[k.w].n||'처치')):'탈락';big.textContent=by?who(by):'쓰러졌습니다';const d=by&&Number.isFinite(by.x)?Math.round(D(by.x-me.x,by.y-me.y)/10):0;line.textContent=by?`${d}m 거리 · 남은 체력 ${Math.max(1,Math.ceil(by.hp||0))}`:'';slow=.5;kc=!!KCAM&&KCAM.arm(k)}
 // furthest free point from a to b, so the camera never ends up inside a wall
 function clip(a,b){let k=0;for(let i=1;i<=16;i++){const x=a.x+(b.x-a.x)*i/16,y=a.z+(b.z-a.z)*i/16,z=a.y+(b.y-a.y)*i/16;if(x<8||y<8||x>M-8||y>M-8||blocked(x,y,7,z-6,12)||z<ground(x,y)+8)break;k=i/16}b.lerpVectors(a,b.clone(),Math.max(.08,k-.04))}
 /* called instead of the result screen; true while the scene is still running */
 function hold(a,b){if(pass||CALM||!on||training||TEAM.on)return false;if(mode)return true;const win=/우승|승리/.test(a);if(win&&FUN.on)return false;if(!win&&me.hp>0)return false;args=[a,b];mode=win?'win':'die';t=0;at=performance.now();
  setScope(false);mouse.down=false;fireT=null;box.classList.add('wide');document.body.classList.add('cine');if(win){say('마지막 처치','이 길 끝엔 단 한 명','#ffd34d');freeAt=0;re(spd);slow=.9}else{if(!body)die();setTimeout(()=>{if(mode=='die')box.classList.add('who_')},120)}return true}
 function done(){const a=args;mode='';args=null;pass=true;clear();document.body.classList.remove('cine');box.className='';try{end(...a)}finally{pass=false}}
 const skip=()=>{if(mode&&performance.now()-at>550)t=9};addEventListener('pointerdown',skip,true);addEventListener('keydown',e=>{if(!e.repeat)skip()},true);
 /* ---------- every frame, after the normal camera has been placed ---------- */
 function frame(dt){if(!on)return;if(warm>0&&!--warm&&mine&&!body)mine.v.visible=false;const now=performance.now();next(now);if(count>0||training){return}
  if(slow>0)slow-=dt;watch(now);
  if(me.hp<=0&&!body&&!CALM&&(TEAM.on||mode=='die'))die();
  if(body&&me.hp>0){clear();mode||(box.className='');if(TEAM.on){drop=.6;re(fl);pillar(me)}}
  if(body&&KCAM&&KCAM.on){if(KCAM.frame(dt,body.g))return;if(mode=='die')return done()}
  if(body){t+=dt;if(kc&&t>(TEAM.gun?.6:1)){kc=false;if(!TEAM.hide&&KCAM.begin(TEAM.on?me.back-TEAM.t-.12:2.7))return}const c=body.c;c.t=Math.min(1.85,c.t+dt*(t<.5?.55:1));lie(c,dt);lively(body.m,now/1000);
   const e=sm(t/.7);A.set(...from);const B=c.v.position,a=body.c.d;P.set(B.x-a[0]*38-a[1]*46,B.y+58,B.z-a[1]*38+a[0]*46);clip(A,P);P.lerpVectors(A,P.clone(),e);Q.set(B.x,B.y+9,B.z);
   if(by&&by.hp>0&&Number.isFinite(by.x)){const k=sm((t-1.15)/.5);ax.set(by.x,(by.z||0)+34,by.y);const L=Math.min(260,Q.distanceTo(ax));ax.sub(P).normalize().multiplyScalar(Math.max(90,L)).add(P);Q.lerp(ax,k*.86)}
   cam.position.copy(P);cam.up.set(0,1,0);cam.lookAt(Q);for(const m of cam.children)m.visible=false;if(mode=='die'&&t>(by?2.7:1.7))done()}
  else if(mode=='win'){t+=dt;if(t>1.7)done()}
  else if(drop>0){drop-=dt;const k=Math.pow(Math.max(0,drop/.6),2);cam.position.y+=k*Math.min(150,Math.max(0,ceilAt(me.x,me.y,me.z)-me.z-52));for(const m of cam.children)m.visible=drop<.12}
  if(mode=='win'||winT>0){const k=1-.24*sm(Math.min(1,(mode=='win'?t:winT)/.5));cam.fov=fovC*k;cam.updateProjectionMatrix();fovC_=true}else if(fovC_){fovC_=false;cam.fov=fovC;cam.updateProjectionMatrix()}
  if(me.hp>0&&me.hp<30&&!mode){if((beat-=dt)<0){beat=.62+me.hp*.012;if(SND&&SND.ok&&!mute){SND.play('flesh',{v:.42,rate:.42,lp:240});SND.play('flesh',{v:.3,rate:.36,lp:220,d:.17})}}}else beat=0}
 let fovC_=false;
 /* ---------- turns of the match ---------- */
 function watch(now){if(TEAM.on){spawns();const s=TEAM.score;if(!TEAM.gun&&!TEAM.hide&&s&&TEAM.over===null&&s[0]!==s[1]&&s[0]+s[1]>=(TEAM.cap?30:5)){const l=s[0]>s[1]?0:1;if(lead_>=0&&lead_!==l){const o=l===me.team;say(o?'역전!':'역전당했습니다',`${s[0]} : ${s[1]}`,o?'#7df08c':'#ff6a5a');if(o)re(spd)}lead_=l}return}
  if(HORDE.on)return;const n=all.length;if(me.hp<=0)return;if(multi&&!met)return;
  if(n<left){const L=left;left=n;if(L<99){if(n==2){const o=all.find(e=>e!==me);say('마지막 대결',`${multi?myNick():'나'}  VS  ${o?who(o):'상대'}`,'#ff5a4a')}else if(n<=3&&L>3)say('최후의 3인','한 명만 더 넘으면 결승입니다','#ff8a3a');else if(n<=5&&L>5)say('최후의 5인','이제부터 한 발이 승부입니다');else if(n<=10&&L>10)say('최후의 10인','절반이 쓰러졌습니다')}}else if(n>left)left=n;
  if(FUN.on&&n==1&&me.hp>0){if(!winT){box.classList.add('wide');re(spd)}winT+=.016}}
 function spawns(){const now=new Set(all);if(seenT)for(const e of all)if(!seenT.has(e)&&e!==me&&D(e.x-me.x,e.y-me.y)<900)pillar(e);seenT=now}
 function pillar(e){const c=TEAM.color?TEAM.color(e):0x9fd8ff,z=e.z||0;for(let i=0;i<26;i++){const a=i*2.4,r=8+i%5*3;glow.put(e.x+Math.cos(a)*r,z+4+i*5,e.y+Math.sin(a)*r,Math.cos(a)*14,90+Math.random()*120,Math.sin(a)*14,11,2,.55+Math.random()*.4,c,.75)}
  const r=add(scene,'tor',new T.MeshBasicMaterial({color:c,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false}),1,1,1,e.x,z+4,e.y);r.rotation.x=Math.PI/2;rings.push({m:r,t:0,R:62})}
 /* several kills in a row */
 function kill(n){if(CALM)return;spd.style.setProperty('--c',n>=4?'#ff5a4a':n==3?'#ff8a1a':'#ffc21a');if(n>=2)re(spd);if(n>=3)slow=Math.max(slow,.3)}
 const scale=dt=>multi||CALM||TEAM.on&&TEAM.over!==null?dt:slow>0?dt*(mode?.3:.45):dt;
 return{start,stop,hold,frame,fall,lie,kill,scale,say,get busy(){return !!mode},get dbg(){return{mode,t,body,left,q}}}})();
