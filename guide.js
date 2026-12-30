/* The first match explains itself: move, look, shoot, then what this mode is about. It follows what the player really does,
   takes about half a minute and can be skipped. Meanwhile bots leave the player alone and nothing hurts.
   It runs once, in a solo match, for somebody who has not finished a match yet; the help window can start it again. */
GUIDE=(()=>{
 const KEY='deadroad-guide',seen=()=>{try{return localStorage.getItem(KEY)==='1'}catch(_){return true}},E=id=>document.getElementById(id);let done=seen(),want=false;
 const fresh=()=>!done&&!save.games,css=document.createElement('style');css.textContent=`
#gd{position:fixed;z-index:13;left:50%;top:calc(66px + env(safe-area-inset-top,0px));translate:-50% 0;display:flex;align-items:center;gap:14px;width:max-content;max-width:min(520px,calc(100vw - 24px));box-sizing:border-box;padding:10px 12px 14px 16px;border-radius:8px;background:#0b0e14e0;color:#fff;box-shadow:0 6px 24px #0008;overflow:hidden;text-align:left;pointer-events:none;animation:gdin .3s cubic-bezier(.2,1.3,.4,1)}#gd[hidden],#gdh[hidden]{display:none}
#gd b{display:block;font:400 21px/1.2 "Black Han Sans",system-ui;color:var(--y)}#gd p{margin:3px 0 0;font-size:15px;line-height:1.4;word-break:keep-all}#gd button{flex:none;min-height:40px;padding:0 13px;border:0;border-radius:6px;background:#2a3140;color:#dfe5ee;font-size:14px;pointer-events:auto}
#gd i{position:absolute;left:0;bottom:0;height:5px;width:100%;background:var(--y);transform-origin:0 50%;transform:scaleX(0);transition:transform .15s linear}#gd.ok i{background:#62d26f}#gd.ok b{color:#7df08c}
#gdh{position:fixed;z-index:12;width:74px;height:74px;margin:-37px;border-radius:50%;border:4px solid var(--y);box-sizing:border-box;background:#ffc21a33;pointer-events:none}#gdh.move{left:20%;top:66%;animation:gdm 1.5s ease-in-out infinite}#gdh.look{left:60%;top:46%;animation:gdl 1.5s ease-in-out infinite}
body.touch.play.gdf #fire{animation:gdf .8s ease-in-out infinite alternate}
@keyframes gdin{from{opacity:0;transform:translateY(-14px)}}@keyframes gdm{0%{transform:translateY(24px);opacity:0}25%{opacity:1}80%{transform:translateY(-34px);opacity:1}100%{transform:translateY(-34px);opacity:0}}@keyframes gdl{0%{transform:translateX(-50px);opacity:0}25%{opacity:1}80%{transform:translateX(50px);opacity:1}100%{transform:translateX(50px);opacity:0}}@keyframes gdf{to{box-shadow:0 0 0 14px #ffc21a88,0 0 30px #ffc21a}}
#b.first{animation:gdb 1s ease-in-out infinite alternate}@keyframes gdb{to{box-shadow:0 0 0 5px #fff,0 0 34px #ffc21a}}
#hguide{min-height:46px;padding:0 20px;background:var(--y);color:var(--ink)}
@media(max-height:520px){#gd{top:calc(72px + env(safe-area-inset-top,0px));padding:7px 9px 11px 13px;max-width:min(430px,52vw)}#gd b{font-size:17px}#gd p{font-size:13px}#gd button{min-height:36px;padding:0 10px;font-size:13px}}
@media(max-width:560px){#gd{top:calc(150px + env(safe-area-inset-top,0px))}}
@media(prefers-reduced-motion:reduce){#gd,#gdh,#b.first,body.touch.play.gdf #fire{animation:none}#b.first{outline:4px solid #fff}body.touch.play.gdf #fire{outline:5px solid var(--y)}}`;document.head.append(css);
 const box=el('div');box.id='gd';box.hidden=true;box.setAttribute('role','status');const tx=el('div'),h=el('b'),p=el('p'),sk=el('button'),bar=el('i');tx.append(h,p);box.append(tx,sk,bar);const hand=el('div');hand.id='gdh';hand.hidden=true;document.body.append(box,hand);
 const touch_=()=>document.body.classList.contains('touch');let S=null;
 // [title, touch text, keyboard text, progress 0..1, pointer]
 const steps=()=>{const read=s=>q=>q.t/s,l=[
   ['움직이기','왼쪽 화면을 누른 채 끌어 보세요','W A S D 키로 걸어 보세요',q=>q.walk/130,'move'],
   ['둘러보기','오른쪽 화면을 끌면 시점이 돌아가요','마우스를 움직여 둘러보세요',q=>q.turn/1.6,'look'],
   ['쏘기','발사 버튼을 세 번 눌러 보세요','왼쪽 버튼을 눌러 세 발 쏴 보세요',q=>(tally.shots-q.shots)/3,'fire']];
  if(HORDE.raid)l.push(['보스전','빨간 표시에서 벗어나세요. 광선은 기둥 뒤로, 바닥이 달아오르면 초록 발판 위로','',read(5)]);else if(HORDE.on)l.push(['버티기','좀비가 웨이브마다 몰려와요. 머리를 맞히면 더 아파요','',read(4.5)]);
  else if(TEAM.on&&TEAM.race)l.push(['달리기','노란 화살표를 따라 문을 차례로 지나세요. 쓰러지면 그 자리에서 다시 출발해요','',read(4.5)]);
  else if(TEAM.on&&TEAM.gun)l.push(['총 바꾸기','세 명을 잡을 때마다 다음 총을 받아요. 마지막에 발리송으로 한 명을 잡으면 우승!','',read(4.5)]);
  else if(TEAM.on)l.push(TEAM.cap?['점령하기','A · B · C 원 안에 서 있으면 우리 팀 땅이 돼요','',read(4.5)]:TEAM.hide?(me.team?['찾아내기','움직이거나 어색한 물건을 쏘세요. 아무거나 쏘면 체력이 줄어요','',read(4.5)]:['숨기','주변 물건과 똑같이 변신하고 가만히 있으세요. 들키면 술래가 돼요','',read(4.5)]):TEAM.ride?['탈것 타기','탈것 옆에서 점프를 누르면 타고, 한 번 더 누르면 내려요','',read(4.5)]:['함께 싸우기','파란 이름표는 우리 편이에요. 20킬을 먼저 채우면 이겨요','',read(4.5)]);
  else l.push(['구역 안에 머물기','빛나는 벽 밖에서는 체력이 줄어요. 지도에서 원을 확인하세요','',read(4.5)]);
  if(FUN.on)l.push(['강해지기','적을 쓰러뜨리면 레벨이 오르고, 새 능력을 고를 수 있어요','',read(4.5)]);
  l.push(['준비 끝!','이제 적들이 공격해요. 끝까지 살아남으세요','',read(2.4)]);return l};
 function stop(ok){if(!S)return;S=null;A.on=false;box.hidden=hand.hidden=true;document.body.classList.remove('gdf');if(ok){done=true;want=false;try{localStorage.setItem(KEY,'1')}catch(_){}menu()}}
 function put(i){const s=S.l[i];Object.assign(S,{i,t:0,walk:0,turn:0,shots:tally.shots,x:me.x,y:me.y,a:me.a,ok:0});h.textContent=s[0];p.textContent=!touch_()&&s[2]||s[1];sk.textContent=touch_()?'건너뛰기':'건너뛰기 H';box.className='';bar.style.transform='scaleX(0)';box.hidden=true;void box.offsetWidth;
  hand.hidden=!touch_()||!['move','look'].includes(s[4]);hand.className=s[4]||'';document.body.classList.toggle('gdf',s[4]=='fire')}
 let last_=0,held=0;
 function frame(t){requestAnimationFrame(frame);const dt=Math.min(.1,(t-last_)/1000);last_=t;
  if(!on||multi||training||me.hp<=0){if(S)stop(false);return}
  if(!S){if(!A.armed||count>0){held=0;return}if((held+=dt)<.5||FUN.open)return;A.armed=false;S={l:steps()};A.on=true;put(0)}
  if(SET&&SET.shown())return;me.hp=100;me.hq=100;me.last=null;
  // the ability cards explain themselves; the guide waits behind them
  const wait=FUN.open||document.body.classList.contains('mintro');box.hidden=wait;hand.style.visibility=wait?'hidden':'';if(wait)return;
  S.t+=dt;S.walk+=Math.min(40,D(me.x-S.x,me.y-S.y));S.turn+=Math.abs(Math.atan2(Math.sin(me.a-S.a),Math.cos(me.a-S.a)));S.x=me.x;S.y=me.y;S.a=me.a;
  const q=Math.max(0,Math.min(1,S.l[S.i][3](S)));bar.style.transform=`scaleX(${q})`;if(q>=1){if(!S.ok){S.ok=.001;box.className='ok';if(S.i<3&&S.i<S.l.length-1){uiSound('up')||beep(880,.1)}hand.hidden=true;document.body.classList.remove('gdf')}if((S.ok+=dt)>.55){if(S.i+1<S.l.length)put(S.i+1);else stop(true)}}
  // nobody is held here for ever
  else if(S.t>25){if(S.i+1<S.l.length)put(S.i+1);else stop(true)}}
 requestAnimationFrame(frame);
 press(sk,()=>stop(true));addEventListener('keydown',e=>{if(S&&e.code=='KeyH'&&!e.repeat&&e.target.tagName!='INPUT'&&!FUN.open)stop(true)});
 function menu(){E('b').classList.toggle('first',fresh())}
 const hb=el('button','안내를 보면서 시작하기');hb.id='hguide';hb.type='button';hb.onclick=()=>{E('help').hidden=true;want=true;E('b').click()};E('hx').before(hb);if(!T)hb.hidden=true;
 menu();
 const A={on:false,armed:false,begin(){A.armed=!multi&&!plain&&!training&&(want||fresh())},menu,stop,dbg:{get S(){return S}}};return A})();
