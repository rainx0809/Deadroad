/* Chat and emotes: channels (lobby, room, team), a history to scroll, quick phrases, speech bubbles, keys the player can change.
   Messages come from other people's devices, so they are cut to length and only ever shown as text. */
CHAT=(()=>{
 const E=id=>document.getElementById(id),box=E('chat'),log=E('clog'),cb=E('cbox'),cin=E('cin'),pk=E('epick'),touchy=()=>document.body.classList.contains('touch');
 const css=document.createElement('style');css.textContent=`
#chat{gap:0;width:min(360px,74vw)}body.play #chat{width:min(350px,44vw)}#clog{gap:4px;font-size:14px;max-height:190px;overflow:hidden}#clog>div{display:block;max-width:100%;box-sizing:border-box;padding:4px 10px;background:#0b0e14c4;border-left:3px solid var(--ch,#7ab8ff);border-radius:0 6px 6px 0;animation:cin_ .18s}#clog b{color:var(--ch,#7ab8ff)}#clog .me b{color:var(--y)}#clog i{font-style:normal;font-size:12px;font-weight:700;color:var(--ch);margin-right:6px}#clog .sys{color:#c9d2de;font-size:13px}@keyframes cin_{from{transform:translateX(-14px);opacity:0}}
#chat.open{pointer-events:auto;background:#0b0e14e8;border-radius:10px;padding:10px;box-shadow:0 10px 34px #000a}#chat.open #clog{display:flex;flex-direction:column;height:190px;overflow:auto;overscroll-behavior:contain;margin-bottom:8px;user-select:text}#chat.open #clog>div{background:none;animation:none;flex:none}#chat.open #clog .old{display:block}#chat.open #clog b[role]{cursor:pointer}
#cbox{gap:6px}#cbox[hidden]{display:none}#cwho{height:42px;padding:0 12px;flex:none;background:var(--ch);color:#0b0e14;border:0;font-size:14px}#cin{height:42px;box-sizing:border-box;padding:0 12px;font-size:16px;border:2px solid #ffffff30;border-radius:5px;color:#fff}#cin:focus{outline:0;border-color:var(--y)}#csend{height:42px;padding:0 14px;flex:none;background:var(--y);color:var(--ink);border:0}#cnote{flex-basis:100%;font-size:12.5px;color:#b9c2d0;min-height:16px}#cquick{flex-basis:100%;display:flex;gap:5px;overflow-x:auto;padding-bottom:2px}#cquick button{flex:none;height:34px;padding:0 11px;font-size:13px;background:#262d3a;border:0;border-radius:17px}
#epick{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-top:6px;padding:10px;background:#0b0e14e8;border-radius:10px}#epick button{position:relative;display:grid;place-items:center;height:56px;padding:0;border:2px solid transparent;border-radius:8px;background:#262d3a}#epick .sel{border-color:var(--y);background:#3a3f2a}#epick kbd{position:absolute;left:3px;top:3px}#epick .nav{grid-column:1/-1;display:flex;align-items:center;gap:8px}#epick .nav button{flex:none;width:64px;height:38px;font-size:18px}#epick .nav small{flex:1;text-align:center}#epick small{color:#b9c2d0;font-size:12.5px}
kbd{display:inline-block;min-width:16px;padding:1px 4px;box-sizing:border-box;border-radius:4px;background:#f2f5fa;color:#171b22;font:700 11px/14px system-ui;text-align:center}#cbtn>kbd,#ebtn>kbd{position:absolute;left:50%;bottom:-7px;translate:-50%;box-shadow:0 1px 4px #000a;white-space:nowrap;pointer-events:none}body:not(.play) #cbtn>kbd,body:not(.play) #ebtn>kbd,body.touch #cbtn>kbd,body.touch #ebtn>kbd,body.touch #epick kbd{display:none}
#kset{display:grid;gap:7px;width:min(460px,calc(100vw - 48px));margin:4px auto}#kset h2{margin:0;font-size:17px}#kset div{display:flex;align-items:center;gap:10px}#kset span{flex:1;text-align:left}#kset button{min-width:120px;height:40px;padding:0 12px}#kset .wait{background:var(--y);color:var(--ink)}#kset p{margin:0;min-height:18px;font-size:13px;color:#ffd45c}body.touch #kset{display:none!important}
body.touch.play #chat{top:calc(128px + env(safe-area-inset-top,0px));width:min(300px,38vw)}body.touch.play #chat.open,body.touch.play #chat.emos{z-index:21;top:calc(6px + env(safe-area-inset-top,0px));left:50%;translate:-50%;width:min(520px,calc(100vw - 24px))}body.touch #chat.open #clog{height:min(120px,26vh)}#chat.emos{pointer-events:auto}#chat.emos #clog{display:none}
@media(min-width:560px) and (max-height:520px){body:not(.play) #chat.open,body:not(.play) #chat.emos{left:50%;translate:-50%;top:8px;width:min(520px,calc(100vw - 24px));z-index:21}#epick button{height:48px}#epick .nav button{height:36px}#kset{margin:0 auto}}
@media(prefers-reduced-motion:reduce){#clog>div{animation:none}}`;document.head.append(css);
 cin.placeholder='메시지를 입력하세요';cin.autocomplete='off';
 const who=el('button');who.id='cwho';who.type='button';cb.prepend(who);const quick=el('div');quick.id='cquick';const note=el('span');note.id='cnote';note.setAttribute('role','status');cb.append(quick,note);
 /* ---------- keys ---------- */
 const DEF={chat:'Enter',team:'KeyT',emo:'KeyB',mic:'KeyM',set:'KeyP',ping:'KeyZ',map:'KeyN'},NAME={chat:'채팅',team:'팀 채팅',emo:'이모티콘',mic:'마이크',set:'설정',ping:'핑',map:'큰 지도'},TAKEN=/^(Key[WASDQECRFGV]|Digit\d|Arrow\w+|Shift\w+|Space|Escape|Tab|Meta\w+|Alt\w+|Control\w+|F\d+|Backspace|CapsLock|Lang\d|HangulMode|Convert|NonConvert|ContextMenu)$/;
 const saved=k=>{const v=save.kb&&save.kb[k];return typeof v=='string'&&v&&!TAKEN.test(v)?v:''},ALL=Object.keys(DEF);
 /* a key added in a later version steps aside when the player already gave its default to something else */
 const keyOf=k=>{const v=saved(k);if(v)return v;const i=ALL.indexOf(k),used=ALL.map((x,j)=>j<i?keyOf(x):j>i?saved(x):'');return[DEF[k],'KeyN','KeyJ','KeyK','KeyL','KeyO','KeyU'].find(c=>!used.includes(c))};
 const label=c=>({Enter:'Enter',NumpadEnter:'숫자판 Enter',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/'}[c]||c.replace(/^Key/,'').replace('Numpad','숫자판 '));
 const kset=el('div');kset.id='kset';E('hx').before(kset);let wait=null,said='';
 function keysUI(){kset.replaceChildren(el('h2','단축키 바꾸기'),...Object.keys(DEF).map(k=>{const d=el('div'),b=el('button',wait===k?'키를 누르세요':label(keyOf(k)),wait===k?'wait':'');b.dataset.k=k;b.onclick=()=>{wait=wait===k?null:k;said='';keysUI();const n=kset.querySelector(`[data-k=${k}]`);if(n)n.focus()};d.append(el('span',NAME[k]),b);return d}),(()=>{const d=el('div'),b=el('button','단축키 처음으로');b.onclick=()=>{apply(v=>v.kb=null);wait=null;said='처음 설정으로 되돌렸어요.';keysUI()};d.append(el('span',''),b);return d})(),el('p',said));
  for(const tr of document.querySelectorAll('#help tr'))if(/^채팅/.test(tr.firstChild.textContent))tr.children[1].textContent=['chat','team','emo'].map(k=>`${NAME[k]} ${label(keyOf(k))}`).join(' · ');
  for(const tr of document.querySelectorAll('#help tr'))if(/^마이크/.test(tr.firstChild.textContent))tr.children[1].textContent=`${label(keyOf('mic'))} (누르고 있으면 그동안만)`;
  for(const tr of document.querySelectorAll('#help tr'))if(/^큰 지도/.test(tr.firstChild.textContent))tr.children[1].textContent=label(keyOf('map'));
  for(const tr of document.querySelectorAll('#help tr'))if(/^핑/.test(tr.firstChild.textContent))tr.children[1].textContent=`${label(keyOf('ping'))} · 휠 클릭 (빠르게 두 번: 위험)`;
  for(const[id,k]of[['cbtn','chat'],['ebtn','emo'],['mbtn','mic'],['gbtn','set'],['pbtn','ping']])if(E(id)){let q=E(id).querySelector('kbd');if(!q){q=el('kbd');E(id).append(q)}q.textContent=label(keyOf(k));E(id).title=`${NAME[k]} (${label(keyOf(k))})`}}
 function bind(e){e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;const k=wait;if(e.code=='Escape'){wait=null;said='';keysUI();return}
  if(!e.code||TAKEN.test(e.code)){said='이동이나 전투에 쓰는 키라서 고를 수 없어요. 다른 키를 눌러 주세요.';keysUI();return}
  const old=keyOf(k),o=Object.keys(DEF).find(x=>x!==k&&keyOf(x)===e.code);apply(v=>{v.kb={...Object.fromEntries(ALL.map(x=>[x,keyOf(x)])),...(o?{[o]:old}:{}),[k]:e.code}});wait=null;said=o?`${NAME[o]} 키와 서로 바꿨어요.`:`${NAME[k]} 키를 바꿨어요: ${label(e.code)}.`;click(true);keysUI()}
 E('hx').addEventListener('click',()=>{wait=null;said='';keysUI()});
 /* ---------- channels ---------- */
 let chan='all';const COL={lobby:'#b9c2d0',all:'#7ab8ff',team:'#5fe08a'},muted=new Set(),teamOK=()=>on&&multi&&TEAM.on&&!TEAM.gun,inGame=()=>on&&multi;
 const cur=()=>teamOK()&&chan=='team'?'team':(room||base)&&(room!==base||inGame())?'all':'lobby';
 const cname=c=>c=='team'?'팀':c=='lobby'?'로비':inGame()?'전체':'방';
 function chanUI(){const c=cur();cb.style.setProperty('--ch',COL[c]);who.textContent=cname(c);who.disabled=!teamOK();who.title=teamOK()?'눌러서 전체/팀 바꾸기 (Tab)':'';
  note.textContent=!base&&!room?'지금은 연결되지 않아 다른 사람에게 보이지 않아요.':teamOK()&&!touchy()?'Tab: 전체 / 팀 바꾸기 · Esc: 닫기':'이름을 누르면 그 사람의 채팅과 목소리를 숨겨요.';
  quick.replaceChildren(...(c=='team'?['도와줘!','적이 왔어!','모이자!','따라와!','고마워','미안!']:on?['좋은 승부!','고마워','미안!','잘한다!','조심해!']:['안녕하세요!','같이 해요','시작할까요?','잠시만요','고마워요','잘했어요!']).map(t=>{const b=el('button',t);b.type='button';b.onclick=()=>{if(settled())submit(t)};return b}))}
 who.onclick=()=>{if(!teamOK())return;chan=chan=='team'?'all':'team';chanUI();cin.focus()};
 /* ---------- log ---------- */
 function line(name,text,emo,o={}){const d=el('div',undefined,o.me?'me':''),c=o.c||'all';d.style.setProperty('--ch',COL[c]);if(c!='all')d.append(el('i',c=='team'?'팀':'로비'));const b=el('b',name+' ');d.append(b);if(emo)d.append(el('span',emo[1],'emo'));else d.append(text);
  if(o.peer){d.dataset.p=o.peer;b.setAttribute('role','button');b.tabIndex=0;b.title='이 사람의 채팅 숨기기';b.onclick=()=>{if(!box.classList.contains('open'))return;muted.add(o.peer);for(const q of[...log.children])if(q.dataset.p===o.peer)q.remove();system(`${name}님을 숨겼어요. 새로고침하면 풀려요.`)}}
  put(d);if(audio()&&!mute&&!(SND&&SND.beep(emo?1047:784,0,.25,.2)))tone(sfx,'sine',emo?900:700,ac.currentTime,.08,.12,emo?1300:800)}
 function put(d){const end=log.scrollHeight-log.scrollTop-log.clientHeight<40;log.append(d);while(log.children.length>60)log.firstChild.remove();const l=[...log.children].filter(q=>!q.classList.contains('old'));if(l.length>6)l[0].classList.add('old');setTimeout(()=>d.classList.add('old'),9000);if(end)log.scrollTop=1e6}
 function system(t){put(el('div',t,'sys'))}
 /* ---------- sending ---------- */
 let sent=0;
 function send(text,emo){const now=Date.now();text=String(text||'').replace(/\s+/g,' ').trim().slice(0,60);if(!text&&!emo)return true;if(now-sent<700){note.textContent='조금만 천천히 보내 주세요.';return false}
  const e=emo&&EMOS.find(x=>x[0]===emo&&emoOwned(x));if(emo&&!e)return true;sent=now;const c=emo&&cur()=='team'?'all':cur();line(myName_(),text,e,{me:true,c});const r=room||base;
  if(r)r.presence({ct:[++chatN,text,myName_(),e?e[0]:'',c=='team'?TEAM.team:-1]}).catch(()=>{});if(e)pop(e[1]);return true}
 function pop(ch){const d=el('div',ch,'bigemo');document.body.append(d);setTimeout(()=>d.remove(),1600)}
 function submit(t){if(send(t===undefined?cin.value:t)){if(t===undefined)cin.value='';close()}}
 /* ---------- receiving ---------- */
 function poll(){for(const r of new Set([room,base].filter(Boolean)))for(const p of r.peers()){if(p.sameTab)continue;const c=p.presence.ct;if(!Array.isArray(c)||!Number.isFinite(c[0])){if(!seenChat.has(p.peer))seenChat.set(p.peer,0);continue}
  const last=seenChat.get(p.peer);seenChat.set(p.peer,c[0]);if(last===undefined||last===c[0]||muted.has(p.peer))continue;const o=others.get(p.peer),game=inGame();
  if(game&&(r!==room||r===base&&!o))continue; /* lobby talk stays out of a running match */
  const tm=Number.isInteger(c[4])&&c[4]>=0;if(tm&&!(game&&TEAM.on&&TEAM.team===c[4]))continue;
  const e=EMOS.find(x=>x[0]===c[3]),t=String(c[1]||'').slice(0,60);if(!e&&!t)continue;line(String(c[2]||'생존자').slice(0,14),t,e,{peer:p.peer,c:tm?'team':r===base&&!game?'lobby':'all'});
  if(o&&on){if(e)o.emo={ch:e[1],until:performance.now()+2500};else o.say={t,until:performance.now()+4200,team:tm}}}}
 setInterval(poll,250);
 /* ---------- speech bubbles ---------- */
 function bubbles(){const now=performance.now();for(const o of all){const v=views&&views.get(o);if(!v)continue;const s=o.say&&o.say.until>now?o.say:null;if(s&&v.sayS!==s){drop(v);const c=document.createElement('canvas'),x=c.getContext('2d'),F='700 30px "IBM Plex Sans KR",system-ui';x.font=F;let t=s.t;if(x.measureText(t).width>440){while(t&&x.measureText(t+'…').width>440)t=t.slice(0,-1);t+='…'}const w=Math.ceil(x.measureText(t).width)+36;c.width=w;c.height=66;x.font=F;x.fillStyle=s.team?'#1d5b36f0':'#0b0e14e6';x.beginPath();x.moveTo(12,2);x.arcTo(w-2,2,w-2,52,12);x.arcTo(w-2,52,2,52,12);x.lineTo(w/2+9,52);x.lineTo(w/2,64);x.lineTo(w/2-9,52);x.arcTo(2,52,2,2,12);x.arcTo(2,2,w-2,2,12);x.fill();x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(t,w/2,28);
   const m=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthWrite:false}));m.material.map.minFilter=T.LinearFilter;m.scale.set(w*.21,66*.21,1);m.position.set(0,76,0);v.add(m);v.sayM=m;v.sayS=s}
   if(!s&&v.sayM)drop(v)}}
 function drop(v){if(v.sayM){v.remove(v.sayM);v.sayM.material.map.dispose();v.sayM.material.dispose()}v.sayM=v.sayS=null}
 /* ---------- opening ---------- */
 const halt=()=>{keys={};mouse.down=false},lock=()=>{if(on&&!touchy()&&!document.pointerLockElement)try{const p=c.requestPointerLock();if(p)p.catch(()=>{})}catch(_){}};
 function open(ch){if(FUN.open)return;pickClose();halt();if(ch)chan=ch;else if(!teamOK())chan='all';cb.hidden=false;openT=performance.now();box.classList.add('open');chanUI();if(document.exitPointerLock)document.exitPointerLock();log.scrollTop=1e6;if(!touchy()||!on)cin.focus()}
 function close(){if(cb.hidden)return;cb.hidden=true;box.classList.remove('open');cin.blur();halt();lock()}
 /* emotes: the mouse stays locked on a computer, so number keys, the wheel and a click pick one while still moving */
 let sel=0,list=[],openT=0;const settled=()=>performance.now()-openT>350; /* the panel opens under the finger: letting go must not pick something */
 const SLOT=['1','2','3','4','5','6','7','8','9','0'];
 function pickOpen(){if(!pk.hidden)return pickClose();if(FUN.open)return;close();/* free ones first, then in the order they were bought, so a new emote never moves the others off their number key */const at=e=>e[3]===0?-1:save.own.indexOf('emo:'+e[0]);list=EMOS.filter(emoOwned).sort((a,b)=>at(a)-at(b));sel=Math.min(sel,list.length-1);pk.hidden=false;openT=performance.now();box.classList.add('emos');pickUI()}
 const PER=10,pages=()=>Math.ceil(list.length/PER),flip=d=>{sel=(Math.floor(sel/PER)+d+pages())%pages()*PER;pickUI()};
 function pickUI(){const p0=Math.floor(sel/PER)*PER,pc=on&&!touchy(),tip=el('small',pc?'숫자키로 보내기 · 휠로 고르고 클릭'+(pages()>1?' · Tab 다음 쪽':''):pages()>1?`${p0/PER+1} / ${pages()}`:'더 많은 이모티콘은 상점에서'),nav=el('div',undefined,'nav'),go=(t,d,n)=>{const b=el('button',t);b.type='button';b.setAttribute('aria-label',n);press(b,()=>{if(settled())flip(d)});return b};if(pages()>1)nav.append(go('←',-1,'이전 이모티콘'),tip,go('→',1,'다음 이모티콘'));else nav.append(tip);
  pk.replaceChildren(...list.slice(p0,p0+PER).map((e,j)=>{const i=p0+j,b=el('button',e[1],on&&!touchy()&&i===sel?'sel':'');b.type='button';b.title=e[2];b.setAttribute('aria-label',e[2]);if(on)b.append(el('kbd',SLOT[j]));press(b,()=>{if(settled())choose(i)});return b}),nav)}
 function pickClose(){pk.hidden=true;box.classList.remove('emos')}
 function choose(i){const e=list[i];pickClose();if(e)send('',e[0])}
 const stop=e=>{e.preventDefault();e.stopImmediatePropagation()};
 addEventListener('keydown',e=>{if(wait&&kset.getClientRects().length)return bind(e);if(SET&&SET.shown())return;if(!on||FUN.open||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;
  if(!pk.hidden){const i=/^(Digit|Numpad)\d$/.test(e.code)?SLOT.indexOf(e.code.slice(-1)):-1;if(i>=0){stop(e);const n=Math.floor(sel/PER)*PER+i;if(!e.repeat&&n<list.length)choose(n);return}if(e.code=='Tab'){stop(e);if(!e.repeat&&pages()>1)flip(e.shiftKey?-1:1);return}if(e.code=='Escape'){stop(e);return pickClose()}}
  if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(!cb.hidden&&e.code=='Escape'){stop(e);return close()}
  if(e.code===keyOf('set')&&SET){stop(e);SET.open()}else if(e.code===keyOf('mic')){stop(e);if(VOICE)VOICE.press()}else if(e.code===keyOf('ping')&&PING){stop(e);PING.press()}else if(e.code===keyOf('map')&&RADAR){stop(e);if(!e.repeat)RADAR.toggle()}else if(e.code===keyOf('emo')){stop(e);pickOpen()}else if(e.code===keyOf('team')){stop(e);open(teamOK()?'team':null)}else if(e.code===keyOf('chat')){stop(e);open('all')}},true);
 addEventListener('wheel',e=>{if(!on||pk.hidden||touchy())return;stop(e);if(!e.deltaY||!list.length)return;sel=(sel+(e.deltaY>0?1:-1)+list.length)%list.length;pickUI()},{capture:true,passive:false});
 addEventListener('pointerdown',e=>{if(on&&!pk.hidden&&e.pointerType=='mouse'&&!box.contains(e.target)&&!E('ebtn').contains(e.target)){stop(e);if(e.button==0&&document.pointerLockElement)choose(sel);else pickClose()}else if(on&&!pk.hidden&&e.pointerType!='mouse'&&!box.contains(e.target)&&!E('ebtn').contains(e.target))pickClose();else if(on&&!cb.hidden&&!box.contains(e.target)&&!E('cbtn').contains(e.target))close()},true);
 cin.onkeydown=e=>{e.stopPropagation();if(e.isComposing||e.keyCode==229)return;if(e.key=='Enter'){e.preventDefault();if(cin.value.trim())submit();else close()}else if(e.key=='Escape'){e.preventDefault();close()}else if(e.key=='Tab'&&teamOK()){e.preventDefault();who.onclick()}};cin.onkeyup=e=>e.stopPropagation();
 E('csend').onclick=()=>submit();press(E('cbtn'),()=>{if(cb.hidden)open();else close()});press(E('ebtn'),pickOpen);
 function reset(){pickClose();cb.hidden=true;box.classList.remove('open');chan='all'}
 cb.hidden=true;pk.hidden=true;keysUI();const u0=useAccount;useAccount=(...a)=>{const r=u0(...a);keysUI();return r};
 return{bindOff(){wait=null;said='';keysUI()},system,muted,open,close,send,bubbles,reset,keyOf,keyName:k=>label(keyOf(k)),keysUI,line}})();
