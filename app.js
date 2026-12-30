/* The game as an app: the install button and its window, and the worker (sw.js) that keeps the files on the device.
   On phones the game sits in the frame of m.html, and the browser tells only that outer page that it can be installed. */
let APP=null;
APP=(()=>{
 let W=window;try{if(self!==top&&parent.location.origin===location.origin)W=parent}catch(_){}
 const S=W.deadroadApp=W.deadroadApp||{ask:null};
 if(W===window){addEventListener('beforeinstallprompt',e=>{e.preventDefault();S.ask=e;if(S.on)S.on()});addEventListener('appinstalled',()=>{S.ask=null;S.done=true;if(S.on)S.on()})}
 const E=id=>document.getElementById(id),ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1,droid=/Android/.test(ua),kakao=/KAKAOTALK/i.test(ua),
  inside=kakao||/Instagram|FBAN|FBAV|NAVER\(inapp|Line\/|DiscordBot|; wv\)/i.test(ua),mm=q=>W.matchMedia(q).matches;
 const app=!!W.navigator.standalone||mm('(display-mode: standalone)')||mm('(display-mode: fullscreen)')&&!W.document.fullscreenElement;
 if('serviceWorker'in navigator&&location.protocol.startsWith('http')&&isSecureContext)navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(r=>setTimeout(()=>{const l=[location.href,W.location.href];for(const w of new Set([window,W]))l.push(...w.performance.getEntriesByType('resource').map(x=>x.name));r.active.postMessage([...new Set(l)])},6000)).catch(()=>{});
 const link=new URL('./',location.href).href;
 const css=document.createElement('style');css.textContent=`#menu #appb{background:#fff;color:var(--ink);border-color:#fff}#menu #appb svg{stroke:var(--ink)}#menu #appb[hidden]{display:none}
#appp{gap:12px;align-content:safe center}#appp[hidden]{display:none}#appp img{width:84px;height:84px;border-radius:20px;box-shadow:0 8px 24px #0009}#appp h1{margin:0}#appp p{margin:0;max-width:440px;font-size:15px;line-height:1.55;color:#d5dbe6;word-break:keep-all}#appp ol{margin:0;padding:0;list-style:none;display:grid;gap:8px;width:min(440px,calc(100vw - 32px));counter-reset:n}#appp li{counter-increment:n;display:flex;gap:12px;align-items:center;padding:10px 14px;border-radius:8px;background:#1b202b;text-align:left;font-size:15px;line-height:1.45;word-break:keep-all}#appp li::before{content:counter(n);flex:none;width:26px;height:26px;border-radius:50%;background:var(--y);color:var(--ink);font-weight:700;line-height:26px;text-align:center}#appp li svg{width:20px;height:20px;vertical-align:-4px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#appp .row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}#appp button{min-height:46px;padding:0 20px;white-space:nowrap;width:max-content!important;max-width:none!important;flex:none!important}#appgo{background:var(--y);color:var(--ink);border-color:var(--y);font-size:17px}#appp button:focus-visible{outline:3px solid #fff;outline-offset:1px}#appp [hidden]{display:none}
@media(max-height:520px){#appp{grid-template-columns:auto auto;column-gap:18px;row-gap:9px;padding:12px 16px}#appp img{width:56px;height:56px;border-radius:14px;justify-self:end}#appp h1{justify-self:start;align-self:center;font-size:25px}#appp>:not(img,h1){grid-column:1/-1}#appp li{padding:7px 12px;font-size:14px}#appp p{font-size:14px;max-width:560px}#appp ol{width:min(560px,calc(100vw - 32px))}}
@media(max-width:760px){#appb span,#appb:not([hidden])~#au #aun{display:none}}`;document.head.append(css);
 const b=el('button',undefined,'chip');b.id='appb';b.type='button';b.setAttribute('aria-label','앱 설치');b.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 3v11M7.500 10l4.500 4.500L16.500 10M4 17v3h16v-3"/></svg><span>앱 설치</span>';E('tools').prepend(b);
 const p=el('div',undefined,'pop');p.id='appp';p.hidden=true;p.setAttribute('role','dialog');p.setAttribute('aria-label','앱 설치');p.innerHTML='<img src="logo/icon-192.png?v=3" alt=""><h1></h1><p id="appt"></p><ol id="appl"></ol><p id="appn"></p><div class="row"><button id="appgo"></button><button id="appbk">기록 백업 열기</button><button id="appx">닫기</button></div>';document.body.append(p);POPS.push('appp');
 const SHARE='<svg viewBox="0 0 24 24"><path d="M12 15V3M8 6.500 12 3l4 3.500M7 10H5v11h14V10h-2"/></svg>';
 let act=null;
 function copy(){const ok=()=>E('appt').textContent='주소를 복사했어요. '+(ios?'Safari':'Chrome')+' 주소창에 붙여 넣어 주세요.',no=()=>E('appt').textContent=link;try{navigator.clipboard.writeText(link).then(ok,no)}catch(_){no()}}
 function ui(){b.hidden=app||!(S.ask||ios||droid);const go=E('appgo');let h='앱으로 설치',t='',l=[],n='',g='';act=null;
  if(app||S.done){h=app?'앱으로 실행 중이에요':'설치했어요';t=app?'이미 앱으로 하고 있어요.':'홈 화면의 데드로드 아이콘으로 들어오세요. 아이콘이 보일 때까지 조금 걸릴 수 있어요.'}
  else if(S.ask){t='홈 화면 아이콘으로 바로 들어오고, 주소창 없이 화면을 넓게 써요. 스토어는 거치지 않아요.';n=droid?'지금 기록은 앱에서도 그대로 이어져요.':'';g='설치하기';
   act=async()=>{const a=S.ask;if(!a)return;S.ask=null;try{a.prompt();const r=await a.userChoice;if(r&&r.outcome=='accepted')S.done=true}catch(_){}ui();if(!S.done)E('appt').textContent='설치를 취소했어요. 다시 하려면 새로 고친 뒤 눌러 주세요.'}}
  else if(inside){const B=ios?'Safari':'Chrome';t=`지금 화면은 다른 앱 안의 브라우저라 설치할 수 없어요. ${B}에서 열어 주세요.`;g=kakao||droid?`${B}에서 열기`:'주소 복사';
   act=()=>{if(kakao)W.location.href='kakaotalk://web/openExternal?url='+encodeURIComponent(link+'?app=1');else if(droid)W.location.href=`intent://${link.replace(/^https?:\/\//,'')}?app=1#Intent;scheme=https;package=com.android.chrome;end`;else copy()}}
  else if(ios){t='아이폰은 아래 순서로 직접 추가해야 해요.';l=[`Safari의 공유 버튼 ${SHARE} 을 누르세요`,'목록을 내려 <b>홈 화면에 추가</b>를 고르세요','오른쪽 위 <b>추가</b>를 누르면 끝이에요'];n='아이폰은 앱과 Safari의 기록이 따로 저장돼요. 지금 기록을 쓰려면 먼저 백업 코드를 복사하고, 앱에서 불러오세요.'}
  else{t='브라우저 메뉴에서 바로 추가할 수 있어요.';l=['Chrome 오른쪽 위 <b>⋮</b> 메뉴를 누르세요','<b>홈 화면에 추가</b> 또는 <b>앱 설치</b>를 고르세요','<b>설치</b>를 누르면 끝이에요'];n='이미 설치했다면 홈 화면의 데드로드 아이콘으로 들어오세요.'}
  p.querySelector('h1').textContent=h;E('appt').textContent=t;E('appl').hidden=!l.length;E('appl').innerHTML=l.map(x=>`<li><span>${x}</span></li>`).join('');E('appn').hidden=!n;E('appn').textContent=n;go.hidden=!g;go.textContent=g;E('appbk').hidden=!(l.length&&ios&&E('bkb'))}
 const open=()=>{ui();p.hidden=false;(E('appgo').hidden?E('appx'):E('appgo')).focus()},close=()=>{p.hidden=true};
 b.onclick=open;E('appx').onclick=close;E('appgo').onclick=()=>act&&act();E('appbk').onclick=()=>{close();E('bkb').click()};
 p.addEventListener('keydown',e=>{if(e.key=='Escape')close();e.stopPropagation()});
 S.on=ui;ui();if(/[?&]app=1/.test(W.location.search)&&!app)open();
 return{open,app,ui};
})();
