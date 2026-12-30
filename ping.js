/* Pings: one press marks what the player looks at (an enemy, a capture point or a place) for the own team, two quick presses mean danger.
   Computer teammates walk to it. In a room it travels as presence pg [no, kind, x, y, z, team]; every device keeps the pings of all teams,
   because the one that runs the bots needs them, but shows only those of its own team. */
PING=(()=>{
 const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},LIFE=7;
 const KIND={go:['여기로','#4fd8ff','<path d="M12 3a6 6 0 0 1 6 6c0 4-6 11-6 11S6 13 6 9a6 6 0 0 1 6-6z"/><circle cx="12" cy="9" r="2"/>'],foe:['적 발견','#ff5a4c','<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>'],bad:['위험','#ffc21a','<path d="M12 3 22 20H2z"/><path d="M12 9v5M12 17v.5"/>']};
 const css=mk('style');css.textContent=`#pings{position:fixed;inset:0;z-index:5;pointer-events:none;overflow:hidden}body.over #pings,body.cine #pings,body.mintro #pings{display:none}
#pings>div{position:absolute;left:0;top:0;width:0;height:0;color:var(--c)}#pings svg{position:absolute;left:-19px;top:-19px;width:38px;height:38px;box-sizing:border-box;padding:6px;border-radius:50%;background:#0b0e14d9;border:2.5px solid var(--c);fill:none;stroke:var(--c);stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}#pings span{position:absolute;top:23px;left:0;translate:-50%;display:grid;justify-items:center;white-space:nowrap;font:700 13px/1.25 "IBM Plex Sans KR",system-ui,sans-serif;color:#fff;text-shadow:0 0 4px #000,0 1px 3px #000}#pings small{font-size:12px;color:var(--c)}
#pings i{position:absolute;left:-7px;top:-7px;border:7px solid transparent;border-left:11px solid var(--c);transform-origin:7px 7px}#pings i[hidden]{display:none}#pings .new::before{content:"";position:absolute;left:-19px;top:-19px;width:38px;height:38px;border-radius:50%;border:3px solid var(--c);animation:pgR .8s ease-out 2 both}@keyframes pgR{from{transform:scale(1)}to{transform:scale(2.6);opacity:0}}
#pbtn{position:fixed;z-index:14;top:calc(12px + env(safe-area-inset-top,0px));left:286px;width:46px;height:46px;padding:0;border-radius:50%;display:none;place-items:center;color:#4fd8ff}body.ping #pbtn{display:grid}body.over #pbtn,body.cine #pbtn,body.mintro #pbtn{display:none}#pbtn svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linejoin:round;pointer-events:none}#pbtn>kbd{position:absolute;left:50%;bottom:-7px;translate:-50%;box-shadow:0 1px 4px #000a;pointer-events:none}#mbtn:not([hidden])~#pbtn{left:338px}body.touch #pbtn>kbd{display:none}body.touch #pbtn,body.touch #mbtn:not([hidden])~#pbtn{left:194px;top:calc(66px + env(safe-area-inset-top,0px))}
@media(prefers-reduced-motion:reduce){#pings .new::before{animation:none}}`;document.head.append(css);
 const box=mk('div');box.id='pings';document.body.append(box);const btn=mk('button');btn.id='pbtn';btn.type='button';btn.innerHTML=`<svg viewBox="0 0 24 24">${KIND.go[2]}</svg>`;btn.setAttribute('aria-label','핑: 보고 있는 곳을 우리 팀에 알리기');document.body.append(btn);
 let L=[],no=0,at=-9e9,seen_=new Map(),t=0,match_=null;const v=new T.Vector3(),live=()=>on&&count<=0&&(TEAM.on&&!TEAM.gun&&TEAM.over===null||HORDE.on&&multi);
 const team=()=>TEAM.on?TEAM.team:0;
 function put(who_,kind,x,y,z,tm,mine){L=L.filter(p=>p.who!==who_);const p={who:who_,kind,x,y,z,tm,t:0,mine,n:mine?'나':String(who_.n||'생존자').slice(0,14)};L.push(p);
  for(const e of all)if(e.ai&&!e.remote&&e.team===tm)e.t=0;if(tm!==team())return;if(!uiSound('tick'))beep_(kind=='go'?880:kind=='foe'?1170:620);if(kind!='go')setTimeout(()=>uiSound('tick'),130)}
 const beep_=f=>{if(ac&&!mute)try{tone(sfx,'triangle',f,ac.currentTime,.12,.2)}catch(_){}};
 /* what the player looks at */
 function target(){const ez=me.z+(me.c?22:40),cp=Math.cos(me.p),dx=Math.cos(me.a)*cp,dy=Math.sin(me.a)*cp,dz=Math.sin(me.p);let b=.5,f=null;
  for(const e of all){if(e===me||e.hp<=0||(TEAM.on?TEAM.skip(e,me):!e.zb))continue;const d=D(e.x-me.x,e.y-me.y);if(d<1||d>1700)continue;let q=Math.atan2(e.y-me.y,e.x-me.x)-me.a;q=Math.abs(Math.atan2(Math.sin(q),Math.cos(q)));const g=Math.abs(Math.atan2((e.z||0)+24-ez,d)-me.p),k=D(q,g);if(k<.045+(24*(e.big||1))/d&&k<b&&seen({x:me.x,y:me.y,z:ez-5},e)){b=k;f=e}}
  if(f)return['foe',f.x,f.y,f.z||0];
  let x=me.x,y=me.y,z=ez;for(let i=0;i<150;i++){const X=x+dx*10,Y=y+dy*10,Z=z+dz*10;if(X<20||Y<20||X>M-20||Y>M-20||blocked(X,Y,3,Z-15,15)||Z<floorAt(X,Y,z,3)+1)break;x=X;y=Y;z=Z}return['go',x,y,floorAt(x,y,z,3)]}
 // a new match starts without the pings of the last one
 const fresh=()=>{if(match_!==scene){match_=scene;L=[];t=0;box.replaceChildren()}};
 function press_(){fresh();if(!live()||me.hp<=0)return;const now=performance.now(),twice=now-at<420;if(!twice&&now-at<700)return;let p=twice&&L.find(p=>p.mine);p=p?['bad',p.x,p.y,p.z]:target();at=twice?now-1:now;const q=[p[0],...p.slice(1).map(Math.round)];put(me,...q,team(),true);if(multi&&room)room.presence({pg:[++no,...q,team()]}).catch(()=>{})}
 press(btn,press_);
 function read(){if(!multi||!room)return;for(const p of room.peers()){const g=p.presence.pg;if(p.sameTab||!Array.isArray(g)||g[0]===seen_.get(p.peer))continue;const first=!seen_.has(p.peer);seen_.set(p.peer,g[0]);const o=others.get(p.peer);
   if(first&&t<1||!o||CHAT&&CHAT.muted.has(p.peer)||!Object.prototype.hasOwnProperty.call(KIND,g[1])||!g.slice(2,5).every(Number.isFinite)||g[2]<0||g[3]<0||g[2]>M||g[3]>M||Math.abs(g[4])>900)continue;const tm=TEAM.on?o.team:0;if(TEAM.on&&g[5]!==tm)continue;put(o,g[1],g[2],g[3],g[4],tm,false);L[L.length-1].n=o.name||'생존자'}}
 /* computer teammates: most of the squad answers */
 function goal(e){let p=null;for(const q of L)if(q.tm===e.team&&q.kind!='bad'&&q.t<LIFE)p=q;if(!p||e.bi%4===3)return null;const a=e.bi*2.4,r=35+e.bi%3*30;return D(e.x-p.x,e.y-p.y)<110?null:{x:p.x+Math.cos(a)*r,y:p.y+Math.sin(a)*r,z:p.z}}
 function draw(dt){fresh();const y=live();document.body.classList.toggle('ping',y);if(!y){if(L.length||box.firstChild){L=[];box.replaceChildren()}if(!on){seen_.clear();t=0}return}t+=dt;read();
  for(const p of L)p.t+=dt;L=L.filter(p=>p.t<LIFE);const W_=innerWidth,H_=innerHeight,show=L.filter(p=>p.tm===team());for(const e of[...box.children])if(!show.some(p=>p.el===e))e.remove();
  for(const p of show){if(!p.el){const k=KIND[p.kind],cp=TEAM.cap&&p.kind=='go'&&TEAM.dbg.pts.find(q=>D(q.x-p.x,q.y-p.y)<140);p.el=mk('div','new');p.el.style.setProperty('--c',k[1]);p.el.innerHTML=`<svg viewBox="0 0 24 24">${k[2]}</svg><i></i>`;const s=mk('span','',cp?cp.n+' 거점으로':k[0]);p.d=mk('small');s.append(p.d);p.el.append(s);box.append(p.el)}
   v.set(p.x,p.z+(p.kind=='foe'?62:26),p.y).project(cam);const back=v.z>1;let x=(v.x+1)/2*W_,h=(1-v.y)/2*H_;const mx=W_*.08+24,my=H_*.12+24,off=back||x<mx||x>W_-mx||h<my||h>H_-my,ar=p.el.querySelector('i');
   if(off){let dx=x-W_/2,dy=h-H_/2;if(back){dx=-dx;dy=-dy;if(Math.abs(dy)<40)dy=60}const k=Math.min((W_/2-mx)/Math.max(1,Math.abs(dx)),(H_/2-my)/Math.max(1,Math.abs(dy)));x=W_/2+dx*k;h=H_/2+dy*k;const a=Math.atan2(dy,dx);ar.style.transform=`rotate(${a}rad) translateX(27px)`}ar.hidden=!off;
   p.el.style.transform=`translate(${x.toFixed(1)}px,${h.toFixed(1)}px)`;p.el.style.opacity=Math.min(1,(LIFE-p.t)/.6);const s=`${p.n} · ${Math.round(D(p.x-me.x,p.y-me.y)/10)}m`;if(p.d.textContent!==s)p.d.textContent=s}}
 function map(g,k){for(const p of L)if(p.tm===team()){const c=KIND[p.kind][1],r=5+3*Math.abs(Math.sin(p.t*4));g.strokeStyle=c;g.lineWidth=3;g.beginPath();g.arc(p.x*k,p.y*k,r+3,0,7);g.stroke();g.fillStyle=c;g.beginPath();g.arc(p.x*k,p.y*k,3.5,0,7);g.fill()}}
 return{press:press_,goal,draw,map,get dbg(){return{L,live:live()}}}})();
if(CHAT)CHAT.keysUI();
