/* Voice chat, only while a match with other people is running. Whoever talks calls each listener directly; in a team match only team mates.
   The microphone is asked for when the player turns it on, and it is let go when the match ends or after it has been off for a while. */
VOICE=(()=>{
 const E=id=>document.getElementById(id),MIC='<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z" fill="currentColor"/><path d="M6 11v1a6 6 0 0 0 12 0v-1M12 18v3M8 21h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',svg=x=>`<svg viewBox="0 0 24 24" aria-hidden="true">${MIC}${x||''}</svg>`,SLASH='<path d="M4 4l16 16" stroke="#0b0e14" stroke-width="5"/><path d="M4 4l16 16" stroke="#ff5a4d" stroke-width="2.4" stroke-linecap="round"/>';
 const css=document.createElement('style');css.textContent=`
#mbtn{position:fixed;z-index:14;top:calc(12px + env(safe-area-inset-top,0px));left:234px;width:46px;height:46px;padding:0;border-radius:50%;display:grid;place-items:center;color:#c9d2de}#mbtn[hidden]{display:none}#mbtn svg{width:26px;height:26px;pointer-events:none}#mbtn.live{background:#1f8f4d;color:#fff}#mbtn.talk{box-shadow:0 0 0 4px #5fe08a}#mbtn.wait{opacity:.6}#mbtn>kbd{position:absolute;left:50%;bottom:-7px;translate:-50%;box-shadow:0 1px 4px #000a;white-space:nowrap;pointer-events:none}body.touch #mbtn>kbd{display:none}body.touch #mbtn{left:142px;top:calc(66px + env(safe-area-inset-top,0px))}body.over #mbtn{visibility:hidden}
#vtalk{position:fixed;z-index:12;right:calc(144px + env(safe-area-inset-right,0px));top:calc(12px + env(safe-area-inset-top,0px));display:grid;justify-items:end;gap:4px;pointer-events:none}body.touch #vtalk{right:calc(108px + env(safe-area-inset-right,0px))}#vtalk div{display:flex;align-items:center;gap:5px;max-width:136px;box-sizing:border-box;padding:4px 9px;border-radius:14px;background:#1f8f4de6;color:#fff;font-size:13px;font-weight:700}#vtalk span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#vtalk svg{width:15px;height:15px;flex:none}
#vset{display:grid;gap:7px;width:min(460px,calc(100vw - 48px));margin:10px auto}#vset h2{margin:0;font-size:17px}#vset div{display:flex;align-items:center;gap:10px}#vset span{flex:1;text-align:left}#vset button{min-width:120px;height:40px;padding:0 12px;color:#b9c2d0}#vset button.on{background:#1f8f4d;color:#fff}#vset p{margin:0;font-size:13px;color:#b9c2d0}
#vlist{flex-basis:100%;display:flex;gap:5px;overflow-x:auto}#vlist[hidden]{display:none}#vlist button{display:flex;align-items:center;gap:5px;flex:none;height:34px;padding:0 11px;font-size:13px;border:0;border-radius:17px;background:#1f5b39}#vlist button.off{background:#4a2a2d;color:#ffb9b3}#vlist svg{width:15px;height:15px}
@media(prefers-reduced-motion:no-preference){#mbtn{transition:box-shadow .12s}}`;document.head.append(css);
 const btn=el('button');btn.id='mbtn';btn.hidden=true;E('ebtn').after(btn);const talkBox=el('div');talkBox.id='vtalk';document.body.append(talkBox);const list=el('div');list.id='vlist';list.hidden=true;E('cbox').append(list);
 let cur=null,peer=null,pid='',stream=null,want=false,asking=false,run=0,offT=0,retryT=0,an=null,buf=null,src=null,loud=0,shown='',told=false,sentV='';
 const out=new Map(),inn=new Map(),off=new Set(),failed=new Map(),live=()=>on&&multi&&!!room,may=()=>save.vmic!==0,hear=()=>save.vear!==0,note=t=>CHAT&&CHAT.system(t);
 /* people in this match who may hear me and whom I may hear */
 function mates(){const l=[];for(const p of room.peers()){const q=p.presence,o=others.get(p.peer);if(p.sameTab||q.m!==match||!o)continue;if(TEAM.on&&!TEAM.gun&&o.team!==TEAM.team)continue;const v=q.vc;if(!Array.isArray(v)||v[0]!==match||typeof v[1]!='string'||!v[1])continue;l.push({id:p.peer,vp:v[1],mic:!!v[2],talk:!!v[3],o,name:String(q.n||'생존자').slice(0,14)})}return l}
 const quiet=id=>!hear()||off.has(id)||!!(CHAT&&CHAT.muted.has(id));
 function begin(){const my=++run;cur=match;loadPeer().then(()=>{if(my===run)connect(my)}).catch(()=>{})}
 function connect(my){const p=peer=new Peer();
  p.on('open',id=>{if(p===peer)pid=id});p.on('call',c=>{if(p===peer)ring(c,my,0)});
  p.on('disconnected',()=>{if(p===peer&&!p.destroyed)setTimeout(()=>{if(p===peer&&!p.destroyed&&p.disconnected)p.reconnect()},2000)});
  p.on('error',e=>{if(p!==peer||e.type=='peer-unavailable')return;if(!pid){p.destroy();peer=null;setTimeout(()=>{if(my===run)connect(my)},5000)}})}
 /* only answer people from this match; their state can arrive a moment after the call */
 function ring(c,my,n){if(my!==run||!live())return c.close();const m=mates().find(m=>m.vp===c.peer);if(!m){if(n<12)setTimeout(()=>ring(c,my,n+1),300);else c.close();return}
  const old=inn.get(c.peer);c.on('stream',s=>{if(my!==run)return;const h=inn.get(c.peer);if(!h||h.c!==c||h.a)return;const a=h.a=new Audio();a.autoplay=true;a.srcObject=s;a.muted=mute||quiet(m.id);a.play().catch(()=>{})});
  c.on('close',()=>{const h=inn.get(c.peer);if(h&&h.c===c)hush(c.peer)});inn.set(c.peer,{c,id:m.id,a:null});if(old)drop(old);c.answer()}
 function drop(h){if(h.a){h.a.pause();h.a.srcObject=null}h.c.close()}
 function hush(k){const h=inn.get(k);if(h){inn.delete(k);drop(h)}}
 addEventListener('pointerdown',()=>{for(const h of inn.values())if(h.a&&h.a.paused)h.a.play().catch(()=>{})},true); /* phones may refuse sound until a touch */
 function hang(k){const h=out.get(k);if(h){out.delete(k);h.c.close()}}
 function release(){clearTimeout(offT);offT=0;for(const k of[...out.keys()])hang(k);if(src)src.disconnect();src=an=null;if(stream)for(const t of stream.getTracks()){t.onended=null;t.stop()}stream=null}
 function finish(){run++;want=asking=false;release();for(const k of[...inn.keys()])hush(k);if(peer)peer.destroy();peer=null;pid='';cur=null;sentV='';off.clear();failed.clear();talkBox.replaceChildren();list.hidden=true;shown='';loud=0}
 const open_=()=>{if(stream)for(const t of stream.getTracks())t.enabled=want&&!document.hidden};
 async function turnOn(){if(!live()){note('마이크는 다른 사람과 함께하는 경기 중에만 쓸 수 있어요.');return}if(!may()){note('마이크 사용이 꺼져 있어요. 설정에서 켤 수 있어요.');return}if(want||asking)return;clearTimeout(offT);offT=0;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){note('이 브라우저에서는 마이크를 쓸 수 없어요.');return}
  if(!stream){asking=true;paint();const my=run;try{
    let ok=false;try{ok=(await navigator.permissions.query({name:'microphone'})).state=='granted'}catch(_){}
    if(my!==run)return;if(!ok){if(document.exitPointerLock)document.exitPointerLock();keys={};mouse.down=false;note('브라우저가 물어보면 마이크를 허용해 주세요.')}
    const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}});
    if(my!==run){s.getTracks().forEach(t=>t.stop());return}stream=s;for(const t of s.getTracks())t.onended=()=>{if(stream===s){want=false;release();note('마이크 연결이 끊겼어요.');paint()}};
    if(audio()){an=ac.createAnalyser();an.fftSize=2048;buf=new Uint8Array(2048);src=ac.createMediaStreamSource(s);src.connect(an)}
   }catch(e){if(my===run)note(e.name=='NotAllowedError'?'마이크가 막혀 있어요. 주소창의 사이트 설정에서 마이크를 허용해 주세요.':e.name=='NotFoundError'?'연결된 마이크가 없어요.':'마이크를 켜지 못했어요. 다른 앱이 쓰고 있는지 확인해 주세요.');return}finally{if(my===run)asking=false;paint()}}
  want=true;open_();beep(880,0,.07,.2);if(!told){told=true;note(TEAM.on&&!TEAM.gun?'마이크 켜짐: 우리 팀에게만 들려요.':'마이크 켜짐: 같은 경기 사람들에게 들려요.')}tick()}
 function turnOff(){if(!want)return;want=false;open_();loud=0;beep(520,0,.07,.2);clearTimeout(offT);offT=setTimeout(release,15000);tick()}
 /* a tap switches the microphone on or off; holding the key talks only while it is held */
 let downAt=0;
 function press_(){if(want)turnOff();else{downAt=performance.now();turnOn()}}
 addEventListener('keyup',e=>{if(!downAt||!CHAT||e.code!==CHAT.keyOf('mic'))return;const held=performance.now()-downAt;downAt=0;if(held>450&&!asking)turnOff()},true);
 addEventListener('blur',()=>{if(downAt&&!asking)turnOff();downAt=0}); /* the key-up would never arrive */
 press(btn,()=>{if(want)turnOff();else turnOn()});
 document.addEventListener('visibilitychange',open_);
 function talking(){if(!want||!stream||document.hidden)return false;if(!an)return true;an.getByteTimeDomainData(buf);let s=0;for(const v of buf)s+=(v-128)*(v-128);const now=performance.now();if(Math.sqrt(s/buf.length)>2.2)loud=now;return loud>0&&now-loud<450}
 function paint(t){btn.hidden=!live()||!may();btn.className=(want?'live ':'')+(t?'talk ':'')+(asking?'wait':'');const k=want?'on':'off';if(btn.dataset.k!==k){btn.dataset.k=k;const q=btn.querySelector('kbd');btn.innerHTML=svg(want?'':SLASH);if(q)btn.append(q)}btn.setAttribute('aria-label',want?'마이크 끄기':'마이크 켜기');btn.setAttribute('aria-pressed',want)}
 function tick(){if(cur!==null&&(!live()||match!==cur))finish();if(!live()){paint();return}if(cur===null)begin();
  const t=talking(),v=[cur,pid,want?1:0,t?1:0],now=performance.now(),l=mates();if(pid&&String(v)!==sentV){sentV=String(v);room.presence({vc:v}).catch(()=>{})}
  const ids=new Set(l.map(m=>m.vp));
  for(const[k,h]of[...out]){const s=h.c.peerConnection&&h.c.peerConnection.connectionState;if(s=='connected')h.ok=true;if(!ids.has(k)||!stream||s=='failed'||s=='closed'||!h.ok&&now-h.at>12000){hang(k);failed.set(k,now)}}
  for(const[k,h]of[...inn])if(!ids.has(k))hush(k);else if(h.a){const q=SET?SET.v.voice/100:1;h.a.muted=mute||!q||quiet(h.id);h.a.volume=q}
  if(want&&stream&&peer&&pid&&!peer.disconnected)for(const m of l)if(!out.has(m.vp)&&!(now-failed.get(m.vp)<3000)){const c=peer.call(m.vp,stream);if(!c)continue;out.set(m.vp,{c,at:now,ok:false});c.on('close',()=>{const h=out.get(m.vp);if(h&&h.c===c){out.delete(m.vp);failed.set(m.vp,performance.now())}});c.on('error',()=>{})}
  for(const o of others.values())o.talk=false;const say=l.filter(m=>m.mic&&m.talk&&!quiet(m.id));for(const m of say)m.o.talk=true;
  const key=say.map(m=>m.id+m.name).join()+'|'+l.filter(m=>m.mic).map(m=>m.id+m.name+quiet(m.id)).join();
  if(key!==shown){shown=key;talkBox.replaceChildren(...say.slice(0,4).map(m=>{const d=el('div');d.innerHTML=svg();d.append(el('span',m.name));return d}));
   const on_=l.filter(m=>m.mic);list.hidden=!on_.length;list.replaceChildren(...on_.map(m=>{const b=el('button',undefined,quiet(m.id)?'off':'');b.type='button';b.innerHTML=svg(quiet(m.id)?SLASH:'');b.append(m.name+(quiet(m.id)?' 안 들림':' 들림'));b.title='눌러서 이 사람 목소리 끄기/켜기';b.onclick=()=>{if(off.has(m.id))off.delete(m.id);else off.add(m.id);tick()};return b}))}
  paint(t)}
 setInterval(tick,200);
 /* a microphone over the head of whoever is talking */
 let mat=null;
 function heads(){for(const o of all){const v=views&&views.get(o);if(!v)continue;const s=!!o.talk&&!v.sayM;if(s&&!v.micM){if(!mat){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#1f8f4d';x.beginPath();x.arc(32,32,30,0,7);x.fill();x.fillStyle=x.strokeStyle='#fff';x.lineWidth=4;x.lineCap='round';x.beginPath();x.arc(32,20,7,0,7);x.arc(32,31,7,0,7);x.rect(25,20,14,11);x.fill();x.beginPath();x.arc(32,31,13,.15,Math.PI-.15);x.moveTo(32,44);x.lineTo(32,51);x.stroke();mat=new T.SpriteMaterial({map:new T.CanvasTexture(c),depthWrite:false})}
   v.micM=new T.Sprite(mat);v.micM.scale.set(13,13,1);v.micM.position.set(0,76,0);v.add(v.micM)}if(v.micM)v.micM.visible=s}}
 /* saved settings, in the controls window */
 const vset=el('div');vset.id='vset';E('hx').before(vset);
 function setUI(){vset.replaceChildren(el('h2','음성 채팅 설정'),...[['vmic','내 마이크 사용',may],['vear','다른 사람 목소리 듣기',hear]].map(([k,n,f])=>{const d=el('div'),b=el('button',f()?'켜짐':'꺼짐',f()?'on':'');b.type='button';b.dataset.v=k;b.setAttribute('aria-label',n);b.setAttribute('aria-pressed',f());b.onclick=()=>{const v=f()?0:1;apply(s=>{s[k]=v});click(!!v);if(!may()){want=false;release()}setUI();tick();vset.querySelector(`[data-v=${k}]`).focus()};d.append(el('span',n),b);return d}),el('p','마이크는 다른 사람과 함께하는 경기 중에만 켜져요.'))}
 E('hb').addEventListener('click',setUI);setUI();
 paint();
 return{setUI,press:press_,on:turnOn,off:turnOff,heads,tick,dbg:()=>({live:live(),want,pid,cur,stream:!!stream,tracks:stream?stream.getTracks().map(t=>t.enabled):[],out:[...out.values()].map(h=>h.c.peerConnection&&h.c.peerConnection.connectionState),inn:[...inn.values()]})}})();
if(CHAT)CHAT.keysUI();
