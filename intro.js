/* The opening of a match. During the first two seconds of the countdown the camera flies over the map and lands behind the
   player's own character while the name of the map and the goal are shown. The countdown itself is not made longer, so
   players in the same room stay in step. The training range has its own: from behind the targets, around the player, to
   the firing line. A tap, click or key skips it. */
INTRO=(()=>{
 if(!T)return null;
 const LEN=2.3,st=document.createElement('style');st.textContent=`
#mintro{position:fixed;inset:0;z-index:15;pointer-events:none;overflow:hidden;color:#fff;font-family:"IBM Plex Sans KR",system-ui,sans-serif}#mintro[hidden]{display:none}
#mintro::before,#mintro::after{content:"";position:absolute;left:0;right:0;height:11%;background:#07090d;transition:transform .35s cubic-bezier(.6,0,.9,.4)}#mintro::before{top:0;animation:miT .25s both}#mintro::after{bottom:0;animation:miB .25s both}
#mintro.out::before{transform:translateY(-101%);animation:none}#mintro.out::after{transform:translateY(101%);animation:none}
#mintro div{position:absolute;left:max(6vw,env(safe-area-inset-left,0px));bottom:17%;transition:opacity .25s,transform .25s}#mintro.out div{opacity:0;transform:translateX(-30px)}
#mintro b{display:block;width:max-content;font:400 clamp(40px,8.4vw,104px)/1 "Black Han Sans",system-ui,sans-serif;transform:skewX(-8deg);text-shadow:4px 4px 0 #c6292e,0 0 40px #0009;animation:miN .38s .12s cubic-bezier(.15,.9,.3,1) both}
#mintro i{display:block;width:max-content;margin:0 0 10px;padding:4px 14px;background:#ffc21a;color:#171b22;font:700 clamp(13px,1.7vw,20px)/1.4 "IBM Plex Sans KR",system-ui,sans-serif;clip-path:polygon(0 0,100% 0,calc(100% - 9px) 100%,0 100%);animation:miN .3s .3s cubic-bezier(.15,.9,.3,1) both}
#mintro p{margin:14px 0 0;font-size:clamp(14px,1.9vw,22px);font-weight:700;text-shadow:0 1px 6px #000,0 0 2px #000;animation:miN .3s .45s cubic-bezier(.15,.9,.3,1) both}
@keyframes miN{from{transform:translateX(-60px) skewX(-8deg);opacity:0}}@keyframes miT{from{transform:translateY(-101%)}}@keyframes miB{from{transform:translateY(101%)}}
body.mintro .hud{visibility:hidden}body.mintro #cbtn,body.mintro #ebtn,body.mintro #vtalk,body.mintro #gbtn,body.mintro #mbtn,body.mintro #fire,body.mintro #train,body.mintro .act{visibility:hidden!important}@media(prefers-reduced-motion:reduce){#mintro *,#mintro::before,#mintro::after{animation:none!important}}`;document.head.append(st);
 const box=document.createElement('div');box.id='mintro';box.hidden=true;box.setAttribute('role','status');const in_=document.createElement('div'),tag=document.createElement('i'),nm=document.createElement('b'),goal=document.createElement('p');in_.append(tag,nm,goal);box.append(in_);document.body.append(box);
 let t=-1,at=0,drill=false,ch=null,tm=0;const P=new T.Vector3(),Q=new T.Vector3(),A=new T.Vector3(),B=new T.Vector3(),E_=new T.Vector3(),F=new T.Vector3();
 const sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
 function clear(){if(ch){if(ch.parent)ch.parent.remove(ch);freeBaked(ch);ch=null}}
 function start(){stop();if(plain||!me||!scene)return;drill=training;t=0;at=performance.now();clearTimeout(tm);
  tag.textContent=TEAM.race&&TEAM.on?'레이스':TEAM.gun&&TEAM.on?'무기 레벨업':TEAM.duel&&TEAM.on?'1:1 대결'+(FUN.on?' · 능력':''):TEAM.on?(TEAM.cap?'점령전 5:5':TEAM.hide?'숨바꼭질':TEAM.ride?'탈것전 5:5':'팀전 5:5')+(FUN.on?' · 능력':''):HORDE.raid?'보스전':HORDE.on?'좀비 막기':FUN.on?'능력 모드':'일반 모드';nm.textContent=TH.n;goal.textContent=drill?'':HORDE.raid?'「고철 거신」을 쓰러뜨리세요. 약점은 가슴의 노심입니다':HORDE.on?(HORDE.coop?'동료와 함께 ':'')+'몰려오는 좀비를 10웨이브 동안 막으세요':TEAM.on&&TEAM.race?'여섯 구간을 지나 결승선에 먼저 도착하세요':TEAM.on&&TEAM.gun?'총마다 3킬! 마지막은 발리송으로 마무리하세요':TEAM.on&&TEAM.duel?'먼저 5라운드를 이기는 쪽이 승리합니다':TEAM.on?(TEAM.cap?`A · B · C를 점령해 ${TEAM.GOAL}점을 먼저 채우세요`:TEAM.hide?(me.team?'20초 뒤 출발! 물건으로 변신한 사람을 모두 찾으세요':'20초 안에 물건으로 변신해 숨고, 끝까지 버티세요'):TEAM.ride?'탈것을 타고 30킬을 먼저 채우세요':'20킬을 먼저 채운 팀이 이깁니다'):multi?'마지막 한 명이 되세요':`${all.length}명 중 마지막 한 명이 되세요`;if(drill){tag.textContent='자유 연습';nm.textContent='사격 훈련장';goal.textContent=RANGE&&RANGE.on?'과녁을 노려 10점을 맞혀 보세요':`표적 ${dummies.length}개 · 총과 수류탄을 마음껏 써 보세요`}box.className='';box.hidden=false;document.body.classList.add('mintro');
  ch=charModel(save.fit||'basic',save.hat,me.w||'p');ch.scale.setScalar(1/.34);scene.add(ch);
  if(audio()&&!mute&&SND&&SND.ok){SND.play('boomf',{v:.55,rate:1.15});SND.ui('whoosh',{d:.05});SND.ui('snare',{d:.1,v:.4})}else if(audio()&&!mute){const n=ac.currentTime;tone(sfx,'sine',70,n,.9,.35,38);tone(sfx,'triangle',196,n+.12,.5,.12);tone(sfx,'triangle',294,n+.3,.6,.12)}}
 function done(){if(t<0)return;t=-1;clear();document.body.classList.remove('mintro');box.classList.add('out');tm=setTimeout(()=>box.hidden=true,380)}
 function stop(){t=-1;clear();clearTimeout(tm);box.hidden=true;document.body.classList.remove('mintro')}
 // called after the normal camera has been placed; moves it while the flight lasts
 function frame(dt){if(t<0)return false;if(!on||me.hp<=0||count<=0&&!drill||drill&&!training){done();return false}t+=dt;if(t>=LEN){done();return false}if(CALM){if(ch)ch.visible=false;return true}
  const fx=Math.cos(me.a),fz=Math.sin(me.a),ez=me.z+40;
  ch.position.set(me.x,me.z+11/.34,me.y);ch.rotation.y=Math.PI/2-me.a;lively(ch,performance.now()/1000);
  // high above the map -> behind the shoulder -> the player's eyes
  const roof=ceilAt(me.x,me.y,me.z),top=Math.min(24,Math.max(0,roof-ez-8));A.set(me.x+fx*330-fz*330,me.z+430,me.y+fz*330+fx*330);B.set(me.x-fx*92+fz*34,ez+top,me.y-fz*92-fx*34);E_.set(me.x,ez,me.y);
  const a=sm(t/1.65),b=sm((t-1.75)/(LEN-1.75));P.lerpVectors(A,B,a);P.y=A.y+(B.y-A.y)*Math.pow(a,.85);P.lerp(E_,b);const g=ground(Math.max(1,Math.min(M-1,P.x)),Math.max(1,Math.min(M-1,P.z)))+14;if(P.y<g)P.y=g;
  Q.set(M/2,30,M/2);F.set(me.x+fx*160,ez,me.y+fz*160);Q.lerp(F,sm(t/1.5));if(drill){const o=Math.PI*sm((t-.45)/1.3),r=98+660*(1-sm(t/1.45)),h=ez+top*b+12+70*(1-sm(t/1.5)),c=Math.cos(o),s=Math.sin(o);P.set(me.x+(fx*c-fz*s)*r,h,me.y+(fz*c+fx*s)*r);P.lerp(E_,b);Q.set(me.x,ez-6,me.y).lerp(F,sm((t-1.15)/.6))}
  cam.position.copy(P);cam.lookAt(Q);ch.visible=P.distanceTo(E_)>46;
  for(const m of cam.children)m.visible=false;return true}
 const skip=()=>{if(t>=0&&performance.now()-at>250)done()};addEventListener('pointerdown',skip,true);addEventListener('keydown',e=>{if(!e.repeat)skip()},true);
 return{start,stop,frame,get on(){return t>=0},LEN}})();
