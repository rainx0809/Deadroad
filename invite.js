/* Room invitations between friends. Everyone online shares the lobby connection (base); an invitation is a note there that
   names the friend codes it is for, and it disappears when the sender leaves the room or starts the match. */
INV=(()=>{
 const E=id=>document.getElementById(id),mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
 const css=mk('style');css.textContent=`
#inv{position:fixed;z-index:45;left:50%;top:calc(12px + env(safe-area-inset-top,0px));translate:-50%;display:flex;align-items:center;gap:14px;width:min(520px,calc(100vw - 24px));box-sizing:border-box;padding:12px 12px 12px 18px;background:#0b0e14f5;border-left:6px solid var(--y);border-radius:8px;box-shadow:0 12px 40px #000c;animation:invin .35s cubic-bezier(.2,1.3,.4,1)}#inv[hidden],#invt[hidden],#invp[hidden]{display:none}@keyframes invin{from{opacity:0;transform:translateY(-40px)}}
#inv>div{flex:1;min-width:0;display:grid;gap:2px}#inv b{font:400 20px/1.2 "Black Han Sans",system-ui;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#inv small{font-size:13px;color:#c9d2de}#inv button{height:46px;padding:0 18px;flex:none}#invy{background:var(--y);color:var(--ink);border-color:var(--y);font-size:16px}#invn{background:#2a303c}
#invt{position:fixed;z-index:46;left:50%;bottom:calc(26px + env(safe-area-inset-bottom,0px));translate:-50%;padding:10px 20px;background:#0b0e14f2;border-bottom:3px solid var(--y);font-weight:700;white-space:nowrap;pointer-events:none}
#invp{position:fixed;inset:0;z-index:17;display:flex;flex-direction:column;background:radial-gradient(circle at 50% 0,#34364f,#12151d 70%)}#invp header{display:flex;align-items:center;gap:14px;padding:calc(6px + env(safe-area-inset-top,0px)) 14px 6px;background:#0b0e14}#invp h1{flex:1;margin:0;font-size:24px}#invp header button{height:38px;padding:0 18px;background:#2a303c}#invl{flex:1;overflow:auto;display:grid;align-content:start;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:10px;padding:14px;max-width:1000px;width:100%;margin:0 auto;box-sizing:border-box}
#invl>div{display:flex;align-items:center;gap:12px;padding:10px 12px;background:#1b202b;border-radius:8px}#invl>div>span{flex:1;min-width:0;display:grid;gap:2px}#invl b{font-size:16px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#invl small{color:#b9c2d0;font-size:13px}#invl .live{color:#62d26f}#invl p{grid-column:1/-1;padding:30px 10px;text-align:center;color:#c9d2de}
button[data-inv]{flex:none;min-width:84px;height:40px;padding:0 12px;background:var(--y);color:var(--ink);border-color:var(--y);font-size:14px}button[data-inv]:disabled{opacity:1;background:#2a303c;color:#aab4c2;border-color:transparent}#prof .friend footer button[data-inv]{height:36px;min-width:76px;background:var(--y);color:var(--ink)}#prof .friend footer button[data-inv]:disabled{background:#2a303c;color:#aab4c2}
#play_ #invb{flex:none;width:auto;padding:0 12px;background:#2b86cc}@media(prefers-reduced-motion:reduce){#inv{animation:none}}`;document.head.append(css);
 const card=mk('div');card.id='inv';card.hidden=true;card.setAttribute('role','alertdialog');card.setAttribute('aria-label','방 초대');card.innerHTML='<div><b></b><small></small></div><button id="invn">거절</button><button id="invy">입장</button>';
 const note=mk('div');note.id='invt';note.hidden=true;note.setAttribute('role','status');
 const list=mk('div');list.id='invp';list.hidden=true;list.innerHTML='<header><h1>친구 초대</h1><button id="invx">닫기</button></header><div id="invl"></div>';document.body.append(card,note,list);POPS.push('invp');
 const open=mk('button','','친구 초대');open.id='invb';document.querySelector('#lob .row').append(open);
 let sent={},pub='',st='',now=null,noteT=0,lsig='';const done=new Set(),quiet=new Map(),inRoom=new Set(),title=document.title;
 const hash=s=>[...'r'+s].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261).toString(36);
 const has=()=>lobby&&!!roomCode,say_=t=>{note.textContent=t;note.hidden=false;clearTimeout(noteT);noteT=setTimeout(()=>note.hidden=true,2800)};
 const people=()=>{const m=new Map();for(const p of base?base.peers():[])if(!p.sameTab&&okCode(p.presence.fc)&&p.presence.fc!==myCode())m.set(p.presence.fc,p.presence);return m};
 const nameOf=(c,q)=>String((q&&q.card&&q.card.nick)||(save.fcards[c]&&save.fcards[c].nick)||'생존자-'+c.slice(0,4)).slice(0,14);
 const state=q=>!q?['오프라인','']:has()&&q.rm===hash(roomCode)?['우리 방에 있어요','live']:q.st===2?['게임 중 · 끝나면 초대가 보여요','live']:q.st===1?['다른 방에 있어요','live']:['접속 중','live'];
 /* sending; without a room one is made first */
 async function send(c){if(!base||joining)return;const q=people().get(c);if(!q)return say_('지금 접속해 있지 않아요.');
  let fresh=false;if(!has()){if(lobby)cancel();E('mk').click();fresh=true;for(let i=0;i<40&&(!has()||joining);i++)await new Promise(r=>setTimeout(r,100));if(!has())return say_('방을 만들지 못했어요. 잠시 후 다시 해 주세요.')}
  sent[c]={id:Date.now(),t:performance.now()};click(true);say_(`${nameOf(c,q)}님을 ${fresh?'새 방에 ':''}초대했어요.`);tick()}
 function btn(c){const b=mk('button','','초대');b.dataset.inv=c;b.onclick=e=>{e.stopPropagation();send(c)};label(b,people());return b}
 function label(b,m){const c=b.dataset.inv,q=m.get(c),s=sent[c],no=q&&Array.isArray(q.no)&&s&&q.no[0]===myCode()&&q.no[1]===s.id;let t='초대',off=false;
  if(!q){t='오프라인';off=true}else if(has()&&q.rm===hash(roomCode)){t='참가함';off=true}else if(s&&has()){const age=performance.now()-s.t;if(no){s.no??=performance.now();off=performance.now()-s.no<6000;t=off?'거절함':'다시 초대'}else{off=age<12000;t=off?'초대함':'다시 초대'}}
  if(b.textContent!==t)b.textContent=t;if(b.disabled!==off)b.disabled=off}
 function drawList(m){const L=save.friends.filter(okCode).sort((a,b)=>m.has(b)-m.has(a)),sig=JSON.stringify(L.map(c=>[c,nameOf(c,m.get(c)),state(m.get(c))]));if(sig===lsig)return;lsig=sig;
  E('invl').replaceChildren(...(L.length?L.map(c=>{const q=m.get(c),[t,k]=state(q),d=mk('div'),s=mk('span');s.append(mk('b','',nameOf(c,q)),mk('small',k,t));d.append(s,btn(c));return d}):[mk('p','','아직 친구가 없어요. 메뉴의 친구 창에서 친구 코드로 추가해 주세요.')]))}
 open.onclick=()=>{lsig='';list.hidden=false;drawList(people())};E('invx').onclick=()=>list.hidden=true;
 /* receiving */
 function incoming(m){for(const [fc,q] of m){const v=q.iv;if(!v||typeof v!='object'||!v.to||typeof v.to!='object'||!/^[a-z0-9]{1,12}$/.test(v.c))continue;const id=Object.prototype.hasOwnProperty.call(v.to,myCode())?v.to[myCode()]:0;if(!Number.isFinite(id)||!id)continue;const key=fc+id;
   if(done.has(key)||quiet.get(fc)>performance.now())continue;if(has()&&roomCode===v.c){done.add(key);continue}return{key,fc,id,c:v.c,team:v.gm==='team',cap:v.gm==='cap',gun:v.gm==='gun',rd:v.gm==='ride',hd:v.gm==='hide',rn:v.gm==='race',hz:v.gm==='zombie',bs:v.gm==='boss',n:nameOf(fc,q)}}return null}
 function show(v){if((v&&v.key)===(now&&now.key))return;now=v;card.hidden=!v;document.title=v?'📩 초대 도착 - '+title:title;if(!v)return;
  card.querySelector('b').textContent=`${v.n}님의 초대`;card.querySelector('small').textContent=(v.rn?'레이스':v.hd?'숨바꼭질':v.rd?'탈것전 5:5':v.team?'팀전 5:5':v.cap?'점령전 5:5':v.bs?'보스전':v.hz?'좀비 막기':v.gun?'무기 레벨업':'개인전')+(save.friends.includes(v.fc)?' 방으로 부르고 있어요':' · 내 친구 목록에는 없는 사람이에요');uiSound('ring',{len:1.6})||beep(660,0,.12,.4);beep(880,.13,.18,.4);if(navigator.vibrate)try{navigator.vibrate(120)}catch(_){}}
 E('invn').onclick=()=>{if(!now)return;done.add(now.key);quiet.set(now.fc,performance.now()+15000);base&&base.presence({no:[now.fc,now.id]});show(null)};
 E('invy').onclick=async()=>{const v=now;if(!v||on)return;done.add(v.key);show(null);if(!E('res').hidden)E('home').click();for(const id of POPS)E(id).hidden=true;for(let i=0;i<30&&joining;i++)await new Promise(r=>setTimeout(r,100));if(lobby)cancel();await queue(v.c);E('lob').scrollIntoView&&setTimeout(()=>E('lob').scrollIntoView({block:'end'}),350)};
 function tick(){if(!base){show(null);return}if(!has()||on)sent={};
  const m=people(),s=JSON.stringify([on?2:has()?1:0,has()&&!on||on&&multi&&roomCode?hash(roomCode):null]);if(s!==st){st=s;const[a,b]=JSON.parse(s);base.presence({st:a,rm:b})}
  const k=Object.keys(sent);let iv=null;if(k.length){const h=room.peers().filter(p=>p.presence.ready).sort(rank_)[0];iv={c:roomCode,gm:gmOf(h),to:Object.fromEntries(k.map(c=>[c,sent[c].id]))}}
  const j=JSON.stringify(iv);if(j!==pub){pub=j;base.presence({iv})}
  if(has()&&!on){const r=hash(roomCode);for(const c of k){const q=m.get(c);if(q&&q.rm===r&&!inRoom.has(c+r)){inRoom.add(c+r);say_(`${nameOf(c,q)}님이 들어왔어요!`);click(true)}else if(q&&q.rm!==r)inRoom.delete(c+r)}}else inRoom.clear();
  show(on?null:incoming(m));if(on||!has())list.hidden=true;if(!list.hidden)drawList(m);for(const b of document.querySelectorAll('[data-inv]'))label(b,m)}
 setInterval(tick,400);
 return{btn,send,tick}})();
