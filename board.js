/* Leaderboard without a server. Every player keeps a copy of the records they know (localStorage) and swaps it with the others
   over the lobby connection, so people who are offline stay on the board. The newest record of a player wins.
   Records come from other people's devices: everything is checked and only ever shown as text. */
BOARD=(()=>{
 const E=id=>document.getElementById(id),KEY='deadroad-board',MAX=200,WEEK=6048e5,css=document.createElement('style');css.textContent=`
#rtabs{display:flex;padding:4px;background:#05070bb0;border-radius:6px}#rtabs button{height:36px;padding:0 18px;border:0;background:none;color:#c4cddb}#rtabs .on{background:var(--y);color:#171b22}
#lbody{grid-area:body;min-height:0;display:grid;grid-template:minmax(0,1fr)/300px minmax(0,1fr);gap:16px;padding:16px max(18px,calc(50vw - 560px)) 20px}#lbody[hidden]{display:none}
#lme{display:flex;flex-direction:column;gap:10px;min-height:0;overflow:auto}#lme .big{display:grid;gap:4px;padding:18px;border-radius:10px;border-bottom:4px solid var(--y);background:linear-gradient(150deg,#4a3a10,#171b26 70%)}#lme .big b{font:400 46px/1 "Black Han Sans",system-ui;color:var(--y)}#lme .big span{font-size:17px;font-weight:700}#lme .big small,#lme>p{color:#c4cddb;font-size:13px}#lme>p{margin:0;line-height:1.5;word-break:keep-all}
#lmain{display:flex;flex-direction:column;gap:8px;min-width:0;min-height:0}#lbar{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between}#lbar div{display:flex;padding:3px;background:#0b0e14b0;border-radius:6px}#lbar button{height:36px;padding:0 14px;border:0;background:none;color:#c4cddb;font-size:14px}#lbar .on{background:#fff;color:#171b22}
#llist{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;display:grid;align-content:start;gap:5px}#llist .none{padding:44px 12px;text-align:center;color:#c9d2de;line-height:1.6}
.lrow{--m:transparent;display:grid;grid-template-columns:42px 38px minmax(0,1fr) auto;align-items:center;gap:10px;width:100%;height:auto;min-height:52px;padding:6px 16px 6px 8px;border:0;border-left:5px solid var(--m);border-radius:7px;background:linear-gradient(90deg,color-mix(in srgb,var(--m) 24%,#1b202b),#1b202b 55%);color:#fff;text-align:left;clip-path:none}.lrow>b{font:400 23px "Black Han Sans",system-ui;text-align:center;color:#c4cddb}.lrow.m1{--m:#ffc21a}.lrow.m2{--m:#cfd8e3}.lrow.m3{--m:#d08a55}.lrow.m1>b,.lrow.m2>b,.lrow.m3>b{color:var(--m);font-size:28px}
.lrow .shield{width:38px;height:38px}.lrow>span:nth-child(3){display:grid;gap:1px;min-width:0}.lrow strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:16px}.lrow small{color:#aeb8c8;font-size:12.5px;font-weight:400;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lrow small i{font-style:normal;color:#62d26f}.lrow em{font:400 21px "Black Han Sans",system-ui}.lrow.me{outline:2px solid var(--y);outline-offset:-2px}#lpin:empty{display:none}
#rlb{color:#ffd45c;font-weight:700}#rlb:empty{display:none}
@media(max-width:759px) and (min-height:521px),(max-width:559px){#lbody{grid-template:auto minmax(0,1fr)/minmax(0,1fr);padding:12px;gap:10px}#lme>p{display:none}#lme .big{padding:12px 14px}#lme .big b{font-size:34px}#rtabs button{padding:0 11px}}
@media(min-width:560px) and (max-height:520px){#rtabs button{height:30px}#lbody{grid-template-columns:210px minmax(0,1fr);padding:8px 14px 10px;gap:12px}#lme .big{padding:12px 14px}#lme .big b{font-size:36px}#lme .big span{font-size:15px}#lme>p{font-size:12px}#lbar button{height:32px;padding:0 10px;font-size:13px}.lrow{min-height:44px;padding-block:3px}.lrow .shield{width:32px;height:32px}}`;document.head.append(css);
 const week=()=>Math.floor((Date.now()+9*36e5+3*864e5)/WEEK), /* weeks start on Monday, Korean time */
  left=()=>{const ms=WEEK-(Date.now()+9*36e5+3*864e5)%WEEK,d=Math.floor(ms/864e5),h=Math.floor(ms/36e5)%24;return d?`${d}일 ${h}시간`:h?`${h}시간`:'1시간 이내'};
 const CATS={p:['점수','점'],w:['우승','승'],k:['처치','킬'],x:['레벨','XP']};let per='week',cat='p',only=false,view='board',map=new Map();
 const n_=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max?v:null;
 /* a record that could not come from real matches is dropped */
 function check(v){if(!v||typeof v!='object'||!okCode(v.code)||!Number.isFinite(v.t)||v.t<Date.now()-90*864e5||v.t>Date.now()+36e5)return null;
  const c=clean(v),o={games:n_(v.games,1e5),wins:n_(v.wins,1e5),kills:n_(v.kills,4e6),hs:n_(v.hs,4e6),p:n_(v.p,1e8),ww:n_(v.ww,1e5),wp:n_(v.wp,1e7),wg:n_(v.wg,5e3),wi:n_(v.wi,5e3),wk:n_(v.wk,2e5)};
  if(Object.values(o).includes(null)||!o.games||o.wins>o.games||o.wi>o.wg||o.wg>o.games||o.kills>o.games*60||o.wk>o.wg*60||o.p>o.games*1200||o.wp>o.wg*1200||o.ww>week())return null;
  return{...c,...o,lv:level(o),t:v.t}}
 const store=()=>{if(map.size>MAX)map=new Map([...map].sort((a,b)=>b[1].t-a[1].t).slice(0,MAX));try{localStorage.setItem(KEY,JSON.stringify([...map.values()]))}catch(_){}};
 try{for(const v of JSON.parse(localStorage.getItem(KEY))||[]){const r=check(v);if(r)map.set(r.code,r)}}catch(_){}
 const wk=()=>save.lw&&save.lw.w===week()?save.lw:{w:week(),p:0,g:0,i:0,k:0};
 function mine(){const l=wk(),r={...myCard(),nick:myName_(),p:save.lp||0,ww:l.w,wp:l.p,wg:l.g,wi:l.i,wk:l.k},s=JSON.stringify(r);
  if(save.lsig!==s)apply(v=>{v.lsig=s;v.lt=Math.max(Date.now(),(v.lt||0)+1)});return{...r,t:save.lt}}
 const send=(list,to)=>{if(!base||!base.share)return;for(let i=0;i<list.length;i+=20)base.share(list.slice(i,i+20),to)};
 /* p2pRoom calls these: hello when a connection opens, take for received records; take returns what was new so the host passes it on */
 const hello=()=>{const m=mine();return[...(m.games?[m]:[]),...[...map.values()].filter(r=>r.code!==m.code).sort((a,b)=>b.t-a.t)]};
 function take(list){if(!Array.isArray(list))return[];const fresh=[],me_=myCode();for(const v of list.slice(0,20)){const r=check(v);if(!r||r.code===me_)continue;const o=map.get(r.code);if(o&&o.t>=r.t)continue;map.set(r.code,r);fresh.push(r)}if(fresh.length){store();soon()}return fresh}
 let sentT=0;setInterval(()=>{if(on)return;const m=mine();if(m.games&&m.t!==sentT&&base&&base.share){sentT=m.t;send([m])}},2000);
 const val=r=>per==='week'?(r.ww===week()?{p:r.wp,w:r.wi,k:r.wk}[cat]:0):{p:r.p,w:r.wins,k:r.kills,x:r.games*20+r.wins*100+r.hs*5}[cat];
 function table(){const m=mine(),all_=[...map.values()].filter(r=>r.code!==m.code);if(m.games)all_.push(m);
  const L=all_.filter(r=>!only||r.code===m.code||save.friends.includes(r.code)).map(r=>({r,v:val(r),me:r.code===m.code})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v||a.r.t-b.r.t);
  L.forEach((x,i)=>x.n=i&&L[i-1].v===x.v?L[i-1].n:i+1);return L}
 function row(x,on_){const r=x.r,b=el('button',undefined,'lrow'+(x.n<4?' m'+x.n:'')+(x.me?' me':'')),s=el('span'),sm=el('small'),live=x.me||on_.has(r.code);
  if(live)sm.append(el('i','● 접속 중'),' · ');sm.append(`${RANKS[rankOf(r.lv)][0]} Lv.${r.lv}${save.friends.includes(r.code)?' · 친구':''}`);
  s.append(el('strong',(r.nick||'생존자-'+r.code.slice(0,4))+(x.me?' (나)':'')),sm);b.append(el('b',x.n),shield(rankOf(r.lv)),s,el('em',x.v.toLocaleString()+' '+CATS[cat][1]));b.onclick=()=>{if(x.me)tabTo('rank');else viewFriend(r.code)};return b}
 let q=0;const soon=()=>{if(!q)q=setTimeout(()=>{q=0;if(!E('rankp').hidden&&view==='board')draw()},300)};
 function draw(){if(per==='week'&&cat==='x')cat='p';const L=table(),my=L.find(x=>x.me),on_=directory().online,list=E('llist'),top=list.scrollTop,u=CATS[cat][1];
  const seg=(items,cur,set)=>{const d=el('div');for(const[k,t]of items){const b=el('button',t,k===cur?'on':'');b.setAttribute('aria-pressed',k===cur);b.onclick=()=>{set(k);click();E('llist').scrollTop=0;draw()};d.append(b)}return d};
  E('lbar').replaceChildren(seg([['week','이번 주'],['all','전체 기간']],per,k=>per=k),seg(Object.entries(CATS).filter(([k])=>per==='all'||k!=='x').map(([k,v])=>[k,v[0]]),cat,k=>cat=k),seg([[false,'모두'],[true,'친구만']],only,k=>only=k));
  const big=el('div',undefined,'big');big.append(el('small',per==='week'?'이번 주 내 순위':'전체 기간 내 순위'),el('b',my?my.n+'위':'기록 없음'),el('span',my?`${my.v.toLocaleString()} ${u}`:'한 판 하면 순위에 올라가요'));
  if(my){const up=[...L].reverse().find(x=>x.v>my.v);big.append(el('small',up?`${up.n}위까지 ${(up.v-my.v).toLocaleString()} ${u}`:L.length>1?'지금 1위예요!':'아직 다른 사람의 기록이 없어요'))}
  E('lme').replaceChildren(big,el('p',per==='week'?`${left()} 뒤 월요일 0시에 새로 시작해요.`:'지금까지 쌓은 모든 기록이에요.'),el('p','점수: 처치 10점, 높은 등수와 우승은 추가 점수. 보통 1.5배, 어려움과 친구 대전은 2배.'),el('p','순위표는 접속한 사람끼리 기록을 주고받아 채워져요.'));
  list.replaceChildren(...(L.length?L.slice(0,100).map(x=>row(x,on_)):[el('div',only?'이번 조건에 맞는 친구 기록이 없어요.':'아직 기록이 없어요. 한 판 하고 첫 순위를 차지해 보세요!','none')]));
  E('lpin').replaceChildren(...(my&&L.indexOf(my)>5?[row(my,on_)]:[]));list.scrollTop=top}
 function tabTo(v){view=v;E('lbody').hidden=v!=='board';E('rbody').hidden=v==='board';for(const b of E('rtabs').children)b.className=b.dataset.v===v?'on':'';if(v==='board')draw();else ranks()}
 for(const b of E('rtabs').children)b.onclick=()=>{click();tabTo(b.dataset.v)};
 const place=()=>{const o=[per,cat,only];per='week';cat='p';only=false;const x=table().find(x=>x.me);[per,cat,only]=o;return x?x.n:0};
 /* called once after every finished match */
 function score({rank,total,win,kills,team,mvp,multi}){const was=place(),raw=10+Math.min(60,kills)*10+(team?0:Math.round(40*(total-rank)/Math.max(1,total-1)))+(win?50:0)+(mvp?20:0),
   pt=Math.round(raw*(multi?2:{norm:1.5,hard:2}[save.diff]||1)),l=wk();
  apply(v=>{v.lp=(v.lp||0)+pt;v.lw={w:l.w,p:l.p+pt,g:l.g+1,i:l.i+(win?1:0),k:l.k+Math.min(60,kills)}});const now=place();
  return`순위 점수 +${pt} · 이번 주 ${now}위`+(was&&now<was?` (${was-now}계단 상승!)`:'')}
 return{open:()=>tabTo('board'),hello,take,score,card:c=>map.get(c),dbg:{map,table,check,week}}})();
