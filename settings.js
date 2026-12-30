/* The settings window: sound, controls, screen, voice and keys. Opens from the lobby and during a match (a solo match waits meanwhile).
   Sound, speed and picture settings belong to the device, so they stay in this browser and do not follow the account. */
SET=(()=>{
 const E=id=>document.getElementById(id),DEF={bgm:100,sfx:100,voice:100,look:100,zoom:100,flip:0,gfx:'auto',fov:72,shake:1,kcam:1,fps:0,perf:0,mrot:1,mzoom:0},RANGE={bgm:[0,100,5],sfx:[0,100,5],voice:[0,100,5],look:[20,300,5],zoom:[20,300,5],fov:[60,95,1]},KEY='deadroad-set';
 const v={...DEF},bloom0=GFX?GFX.post.on:false;
 const clean=o=>{for(const k in DEF){const x=o&&o[k];if(RANGE[k]){if(Number.isFinite(x))v[k]=Math.max(RANGE[k][0],Math.min(RANGE[k][1],x))}else if(k=='gfx'){if(['auto','high','mid','low'].includes(x))v[k]=x}else if(x===0||x===1)v[k]=x}};
 try{clean(JSON.parse(localStorage.getItem(KEY)))}catch(_){}
 const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(v))}catch(_){}};
 const css=document.createElement('style');css.textContent=`
#setp{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:#0b0e14d9;color:#fff}#setp[hidden]{display:none}body:not(.play) #setp{background:#0b0e14f5}
#scard{display:grid;grid-template:"top top" auto "tabs body" minmax(0,1fr)/168px minmax(0,1fr);width:min(860px,calc(100vw - 24px));height:min(600px,calc(100dvh - 24px));background:#171c26;border-top:4px solid var(--y);box-shadow:0 20px 60px #000b;box-sizing:border-box}
#stop{grid-area:top;display:flex;align-items:center;gap:14px;padding:12px 18px;background:#10141c}#stop h1{margin:0;flex:1;font:400 26px/1 "Black Han Sans",system-ui;text-align:left}#stop button{height:40px;padding:0 18px}
#stabs{grid-area:tabs;display:flex;flex-direction:column;background:#121722;overflow:auto}#stabs button{height:52px;flex:none;padding:0 18px;border:0;border-left:4px solid transparent;border-radius:0;background:none;color:#aeb8c8;text-align:left;font-size:16px}#stabs .on{background:#232b3a;border-left-color:var(--y);color:#fff}
#sbody{grid-area:body;overflow:auto;overscroll-behavior:contain;padding:8px 22px 20px;scrollbar-gutter:stable}#sbody section[hidden]{display:none}#sbody .r{display:flex;align-items:center;gap:14px;min-height:58px;border-bottom:1px solid #ffffff17}#sbody .r>div:first-child{flex:1;text-align:left;font-size:16px}#sbody small{display:block;color:#a9b3c3;font-size:12.5px;line-height:1.4;margin-top:2px}
#sbody input[type=range]{width:min(230px,34vw);height:40px;margin:0;accent-color:var(--y);background:none;touch-action:pan-y}#sbody output{width:52px;text-align:right;font-weight:700;color:var(--y);font-variant-numeric:tabular-nums}#sbody .r button{height:40px;min-width:62px;padding:0 13px;border:0;background:#2a3140;color:#c4cddb}#sbody .r button.on{background:var(--y);color:var(--ink)}#sbody .seg{display:flex;gap:4px}#sbody button:focus-visible,#sbody input:focus-visible,#stabs button:focus-visible{outline:3px solid #fff;outline-offset:1px}
#setp #kset,#setp #vset{width:100%;margin:12px 0 0;gap:0}#setp :is(#kset,#vset) h2{display:none}#setp :is(#kset,#vset) div{min-height:54px;border-bottom:1px solid #ffffff17;font-size:16px}#setp :is(#kset,#vset) p{padding-top:10px;text-align:left}
#gbtn{position:fixed;z-index:14;top:calc(12px + env(safe-area-inset-top,0px));left:234px;width:46px;height:46px;padding:0;border-radius:50%;display:none;place-items:center;color:#dfe5ee}body.play #gbtn{display:grid}body.over #gbtn{display:none!important}#gbtn svg{width:25px;height:25px;fill:none;stroke:currentColor;stroke-width:2;pointer-events:none}#gbtn>kbd{position:absolute;left:50%;bottom:-7px;translate:-50%;box-shadow:0 1px 4px #000a;pointer-events:none}body.touch #gbtn>kbd{display:none}body:not(.touch) #mbtn{left:286px}body.touch #gbtn{top:auto;left:auto;right:calc(12px + env(safe-area-inset-right,0px));bottom:calc(10px + env(safe-area-inset-bottom,0px));width:40px;height:40px;opacity:.8}
#fpsv{position:fixed;z-index:12;left:12px;bottom:3px;font:700 12px system-ui;color:#fff;text-shadow:0 1px 3px #000;pointer-events:none;max-width:calc(100vw - 24px)}body.touch #fpsv{font-size:11px;max-width:calc(50vw - 150px);min-width:120px}
#pfr{display:flex;align-items:center;gap:10px;width:min(420px,100%);box-sizing:border-box;padding:6px 6px 6px 12px;border-radius:6px;background:#0b0e14d9;color:#fff;font-size:13px;line-height:1.35;text-align:left}#pfr span{flex:1;font-variant-numeric:tabular-nums}#pfr button{flex:none;height:36px;padding:0 14px}
@media(max-height:520px){#scard{height:calc(100dvh - 12px);width:calc(100vw - 20px)}#stop{padding:5px 14px}#stop h1{font-size:21px}#stop button{height:36px}#stabs button{height:44px}#sbody{padding:2px 16px 12px}#sbody .r{min-height:52px}}
@media(max-width:660px) and (min-width:560px){#scard{grid-template-columns:104px minmax(0,1fr)}#stabs button{padding:0 10px;font-size:15px}#sbody input[type=range]{width:150px}#sbody output{width:46px}#sbody .r{gap:8px}#sbody .r button{min-width:0;padding:0 10px}#aun{display:none}#tools{gap:4px!important}#tools .chip{padding-left:8px!important;padding-right:8px!important}}
body.touch #stabs [data-t=keys]{display:none}
@media(max-width:559px){#scard{grid-template:"top" auto "tabs" auto "body" minmax(0,1fr)/minmax(0,1fr)}#stabs{flex-direction:row}#stabs button{height:46px;padding:0 14px;border-left:0;border-bottom:4px solid transparent}#stabs .on{border-bottom-color:var(--y)}#sbody .r{flex-wrap:wrap;padding:8px 0}}`;document.head.append(css);
 const GEAR='<circle cx="12" cy="12" r="3.2"/><path d="M12 2.800v3M12 18.200v3M2.800 12h3M18.200 12h3M5.500 5.500l2.100 2.100M16.400 16.400l2.100 2.100M18.500 5.500l-2.100 2.100M7.600 16.400l-2.100 2.100"/><circle cx="12" cy="12" r="6.600"/>';
 const st=el('button',undefined,'chip ico');st.id='st';st.title='설정';st.setAttribute('aria-label','설정');st.innerHTML=`<svg viewBox="0 0 24 24">${GEAR}</svg>`;E('hb').after(st);
 const gb=el('button');gb.id='gbtn';gb.title='설정';gb.setAttribute('aria-label','설정');gb.innerHTML=`<svg viewBox="0 0 24 24">${GEAR}</svg>`;E('ebtn').after(gb);
 const fps=el('div');fps.id='fpsv';fps.hidden=true;document.body.append(fps);
 const p=el('div');p.id='setp';p.hidden=true;p.setAttribute('role','dialog');p.setAttribute('aria-modal','true');p.setAttribute('aria-label','설정');const card=el('div');card.id='scard';p.append(card);
 const top=el('div');top.id='stop';const x=el('button','닫기');x.id='stx';const re=el('button','처음 설정으로');re.id='sre';top.append(el('h1','설정'),re,x);const tabs=el('div');tabs.id='stabs';const body=el('div');body.id='sbody';card.append(top,tabs,body);document.body.append(p);
 let tab='sound';const secs={},draws=[];
 for(const[k,n]of[['sound','소리'],['ctl','조작'],['view','화면'],['voice','음성 채팅'],['keys','단축키']]){const b=el('button',n);b.type='button';b.dataset.t=k;b.onclick=()=>{tab=k;show()};tabs.append(b);const s=el('section');s.hidden=true;secs[k]=s;body.append(s)}
 const row=(s,n,d)=>{const r=el('div',undefined,'r'),l=el('div',n);if(d)l.append(el('small',d));r.append(l);secs[s].append(r);return r};
 function slider(s,k,n,d,u='%'){const r=row(s,n,d),i=el('input'),o=el('output');i.type='range';[i.min,i.max,i.step]=RANGE[k];i.dataset.s=k;i.setAttribute('aria-label',n);i.oninput=()=>{v[k]=+i.value;o.textContent=v[k]+u;store();use(k)};i.onchange=()=>{if(k=='sfx')beep(660,0,.12,.3)};r.append(i,o);draws.push(()=>{i.value=v[k];o.textContent=v[k]+u})}
 function choice(s,k,n,d,l,get=()=>v[k],set=q=>{v[k]=q;store();use(k)}){const r=row(s,n,d),g=el('div',undefined,'seg');for(const[q,t]of l){const b=el('button',t);b.type='button';b.dataset.s=k+':'+q;b.onclick=()=>{set(q);draw_();if(on)click()};g.append(b);draws.push(()=>{const y=get()===q;b.className=y?'on':'';b.setAttribute('aria-pressed',y)})}g.setAttribute('role','group');g.setAttribute('aria-label',n);r.append(g)}
 const ONOFF=[[1,'켜기'],[0,'끄기']];
 choice('sound','mute','모든 소리','',ONOFF,()=>mute?0:1,q=>{if(!!q===mute)E('snd').onclick()});
 slider('sound','bgm','배경음악','로비와 경기 막판에 나오는 음악');slider('sound','sfx','효과음','총소리, 발소리, 버튼 소리');slider('sound','voice','다른 사람 목소리','아이폰은 기기의 음량 버튼으로 조절해 주세요');
 {const p=el('p');p.style.cssText='margin:14px 0 0;font-size:12px;line-height:1.6;color:#8d97a8;text-align:left';p.innerHTML='소리 출처: The Free Firearm Sound Library (CC0), OpenGameArt (CC0), <a href="https://developers.meta.com/vr/downloads/package/oculus-audio-pack-1/" target="_blank" rel="noopener" style="color:inherit">Oculus Audio Pack 01</a> by Oculus VR, LLC (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener" style="color:inherit">CC BY 4.0</a>, 편집함)';secs.sound.append(p)}
 slider('ctl','look','시점 속도','화면을 돌리는 빠르기');slider('ctl','zoom','조준할 때 시점 속도','조준 중에만 적용돼요');choice('ctl','flip','위아래 반대로','',ONOFF);
 choice('view','gfx','화질','자동은 끊기면 스스로 낮춰요',[['auto','자동'],['low','낮음'],['mid','보통'],['high','높음']]);slider('view','fov','시야각','클수록 넓게 보여요','°');choice('view','shake','화면 흔들림','폭발하거나 맞았을 때',ONOFF);choice('view','kcam','킬캠','쓰러지면 상대 시점으로 다시 보여줘요',ONOFF);choice('view','mrot','미니맵 방향','',[[1,'보는 쪽이 위'],[0,'북쪽이 위']]);choice('view','mzoom','미니맵 범위','',[[0,'가까이'],[1,'넓게']]);choice('view','fps','초당 화면 수 표시','',ONOFF);choice('view','perf','성능 측정','경기 중에 수치를 보여주고, 끝나면 결과를 복사할 수 있어요',ONOFF);
 if(E('vset'))secs.voice.append(E('vset'));if(E('kset'))secs.keys.append(E('kset'));
 function draw_(){for(const f of draws)f()}
 function show(){if(tab=='keys'&&document.body.classList.contains('touch'))tab='sound';for(const k in secs)secs[k].hidden=k!==tab;for(const b of tabs.children){b.className=b.dataset.t===tab?'on':'';b.setAttribute('aria-current',b.dataset.t===tab)}body.scrollTop=0;if(CHAT)CHAT.bindOff();draw_()}
 /* ---------- applying ---------- */
 function use(k){if((!k||k=='sfx')&&ac)sfx.gain.setTargetAtTime(v.sfx/100,ac.currentTime,.02);
  if(!k||k=='gfx'){const q={auto:0,high:0,mid:1,low:2}[v.gfx];if(!k&&v.gfx=='auto')return;qual=lobQ=q;vw=0;lobW='';slow=frames=lobSlow=lobN=0;if(PBR)PBR.level(v.gfx=='low');if(GFX)GFX.post.on=v.gfx=='high'||v.gfx=='auto'&&bloom0}
  if(k=='fov'&&me&&on)fit()}
 re.onclick=()=>{Object.assign(v,DEF);store();use('sfx');use('gfx');use('fov');draw_()};
 /* ---------- opening ---------- */
 let was=false;
 function open(){if(!p.hidden||FUN.open||document.body.classList.contains('over'))return;was=on;keys={};touch={};mouse.down=false;if(CHAT)CHAT.reset();if(document.exitPointerLock)document.exitPointerLock();if(voiceUI())VOICE.setUI();p.hidden=false;top.firstChild.textContent=on?multi?'설정 (경기는 계속 진행 중)':'설정 (일시 정지)':'설정';show();x.focus()}
 const voiceUI=()=>VOICE&&VOICE.setUI;
 function close(){if(p.hidden)return;p.hidden=true;if(CHAT)CHAT.bindOff();keys={};mouse.down=false;(on?document.activeElement:st).blur();if(on&&was&&!document.body.classList.contains('touch'))try{const q=c.requestPointerLock();if(q)q.catch(()=>{})}catch(_){}}
 st.onclick=open;x.onclick=close;press(gb,open);p.addEventListener('pointerdown',e=>{if(e.target===p)close()});
 addEventListener('keydown',e=>{if(!p.hidden){if(e.key=='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}else if(on||e.key!='Tab')e.stopPropagation();
   if(e.key=='Tab'){const f=[...p.querySelectorAll('button,input')].filter(q=>q.getClientRects().length),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}return}
  if(on&&e.key=='Escape'&&!e.repeat&&!document.pointerLockElement&&E('cbox').hidden&&E('epick').hidden){e.preventDefault();e.stopImmediatePropagation();open()}},true);
 addEventListener('wheel',e=>{if(!p.hidden)e.stopPropagation()},true);
 /* ---------- performance check ---------- */
 let P=null,prev_=0,ping=null,pingAt=0;const LV=()=>['높음','보통','낮음'][qual]+(GFX.post.on?' + 빛 번짐':'')+(PBR&&PBR.plain?' · 단순 재질':'');
 const low=()=>{let k=Math.max(1,Math.ceil(P.n/100)),i=P.h.length;while(i-->0)if((k-=P.h[i])<=0)return Math.round(1000/(i+.5));return 0},avg=()=>Math.round(P.n*1000/P.sum);
 function gpu(){try{const g=ren.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');return String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER))}catch(_){return'?'}}
 function measure(t){const d=t-prev_;prev_=t;if(!P){if(count>0)return;P={n:0,sum:0,h:new Array(400).fill(0),st:0,p:[],q0:LV(),at:t}}
  if(d>0&&d<1500&&!FUN.open&&p.hidden){P.n++;P.sum+=d;P.h[Math.min(399,d|0)]++;if(d>100)P.st++}if(multi&&room&&room.ping&&t-pingAt>2000){pingAt=t;ping=room.ping();if(ping!==null)P.p.push(ping)}}
 const line=()=>`평균 ${avg()} · 최저 ${low()} · 끊김 ${P.st}번`+(P.p.length?` · 지연 ${Math.round(P.p[P.p.length-1])}ms`:'');
 function report_(){if(!P||P.n<60||E('res').hidden){P=null;return}const l=P.p.slice().sort((a,b)=>a-b),mid=l.length?Math.round(l[l.length>>1]):null,w=Math.round(P.sum/1000);
  const txt=[`데드로드 ${VERSION} 성능`,`평균 ${avg()} FPS / 최저(1%) ${low()} / 끊김(0.1초 넘게) ${P.st}번 / ${w}초`,l.length?`네트워크 지연 보통 ${mid}ms, 최대 ${Math.round(l[l.length-1])}ms`:'혼자 하기',`맵 ${TH.n} / 화질 ${P.q0} → ${LV()} (설정 ${v.gfx})`,`화면 ${innerWidth}×${innerHeight} ×${devicePixelRatio||1}, 그린 크기 ${c.width}×${c.height}`,`그래픽 ${gpu()}`,navigator.userAgent].join('\n');
  const b=el('div'),s=el('span','성능: '+line()),k=el('button','결과 복사');b.id='pfr';k.type='button';k.onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(txt);ok=true}catch(_){const a=el('textarea');a.value=txt;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();try{ok=document.execCommand('copy')}catch(_){}a.remove()}k.textContent=ok?'복사했어요':'복사 실패'};b.append(s,k);E('rbot').querySelector('.row').before(b);P=null;return txt}
 let ran=false;function perf_(t){if(on&&!training&&v.perf){if(!ran){ran=true;P=null;prev_=t;const o=E('pfr');if(o)o.remove()}measure(t);return}if(on&&!ran){const o=E('pfr');if(o)o.remove()}if(ran&&!on){ran=false;report_()}prev_=t}
 let n=0,t0=0;const count_=t=>{requestAnimationFrame(count_);perf_(t);if(!v.fps&&!v.perf||!on){if(!fps.hidden)fps.hidden=true;n=0;t0=t;return}n++;if(t-t0>=500){fps.hidden=false;fps.textContent=Math.round(n*1000/(t-t0))+' FPS'+(v.perf&&P&&P.n>30?' · '+line()+' · 화질 '+LV():'');n=0;t0=t}};requestAnimationFrame(count_);
 setInterval(()=>{if(!p.hidden&&was!==on)close()},200);
 POPS.push('setp');use();
 return{v,open,close,shown:()=>!p.hidden,paused:()=>!p.hidden&&on&&!multi,turn:z=>(z?v.zoom:v.look)/100}})();
if(CHAT)CHAT.keysUI();
