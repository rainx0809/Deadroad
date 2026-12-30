/* 5 v 5 team deathmatch: respawn at the team base, first team to 20 kills wins. Shares globals with index.html.
   Everybody decides their own death. One device (the first of the match order still present) runs the bots and
   sends them to the others; if it leaves, the next one takes over. */
TEAM=(()=>{
 const GOAL=20,SIZE=5,BACK=3,SAFE=2.2,AREA=930,BASE=[[520,1200],[1880,1200]],HEX=[0x3fa9ff,0xe4574c],CSS=['#4db4ff','#ff6054'],NM=['파랑팀','빨강팀'],E=id=>document.getElementById(id);
 const S={on:false,GOAL,NM,CSS};
 const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
 const bar=mk('div','hud');bar.id='tscore';bar.innerHTML='<div class="t0"><b class="num">0</b><i></i></div><span>'+GOAL+'킬</span><div class="t1"><i></i><b class="num">0</b></div>';
 const dead=mk('div','hud');dead.id='tdead';dead.hidden=true;dead.innerHTML='<small></small><b class="num"></b><span>우리 진영에서 부활합니다</span>';document.body.append(bar,dead);
 let bots,src,stat,down,order,tm,mine,hosting,sent,shown,fin,winAt,bd,looseT,leadT;
 const peerId=()=>{const p=room&&room.peers().find(p=>p.sameTab);return p&&p.peer};
 const human=t=>stat[t]||(stat[t]={k:0,d:0});
 /* called after walls and players were placed and before the scene is built */
 function start(info){S.on=!!info;bar.hidden=!S.on;dead.hidden=true;document.body.classList.toggle('team',S.on);if(!S.on)return;
  S.t=0;S.over=null;bots=[];src={};stat={};down=[];sent=0;shown='';fin=0;winAt=0;looseT=0;leadT=0;bd=[0,0];zone={x:M/2,y:M/2,r:AREA};items=[];
  // keep both bases clear; the pieces move outside the arena so that every wall keeps its model
  if(!WORLD)walls.forEach((w,i)=>{if(BASE.some(b=>near(w,b[0],b[1],165))){w.x=120+(i*151)%2100;w.y=i%2?25:M-25-w.h}});
  const solo=!info.tm;tm=solo?{}:info.tm;order=solo?[]:info.gp;mine=solo?'me':peerId();me.team=solo?0:tm[mine]===1?1:0;me.name=who(me);
  const names=[...(FUN.NAMES||[])].map(n=>[R(),n]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]),fits=[['basic','cyber','army','suit'],['basic','ninja','knight','hero']],n=[0,0];if(solo)n[0]=1;else for(const p of order)n[tm[p]===1?1:0]++;
  // one spare per player: it takes the seat when that player leaves
  const seats=[];for(const t of[0,1])for(let i=n[t];i<SIZE;i++)seats.push([t]);for(const p of order)seats.push([tm[p]===1?1:0,p]);
  for(const[t,res]of seats){const id=bots.length,w=['r','r','s','p'][id%4];bots.push({ai:true,bot:true,bi:id,tag:'b'+id,team:t,name:names[id]||'봇 '+(id+1),fit:fits[t][Math.floor(R()*4)],hat:(l=>l[Math.floor(R()*l.length)])(botPick(HATS,'hat:'))[0],acc:id%3?'none':(l=>l[(id*5+3)%l.length])(botPick(ACCS,'acc:'))[0],sx:R()<.5?'f':'m',w,ammo:MAG[w],rl:0,cd:1+R(),t:0,z:0,vz:0,a:0,hp:100,res});if(res)Object.assign(bots[id],{hp:0,dead:true,away:0,x:-900,y:-900})}
  hosting=solo||order[0]===mine;for(const b of bots){b.remote=!hosting;if(!b.res)place(b)}
  all=[me,...bots.filter(b=>!b.res)];place(me);S.team=me.team;S.solo=solo;bar.className='hud mine'+me.team;hud()}
 function place(e){const b=BASE[e.team];let x=b[0],y=b[1];for(let i=0;i<30;i++){const a=Math.random()*6.283,r=Math.random()*105,p=b[0]+Math.cos(a)*r,q=b[1]+Math.sin(a)*r;if(!blocked(p,q,18)&&!(all||[]).some(o=>o!==e&&o.hp>0&&D(o.x-p,o.y-q)<32)){x=p;y=q;break}}
  Object.assign(e,{x,y,z:ground(x,y),vz:0,hp:100,a:e.team?Math.PI:0,p:0,rl:0,cd:.4,last:null,blind:0,safe:S.t+SAFE,goal:null,t:0,hunt:false,sees:0,los:0,dead:false,mx:0,my:0});
  if(e===me){e.w=me.w=='b'?'r':S.t?me.w:'r';e.mags={};e.ammo=MAG[e.w];e.nade={g:1,f:1};nadeHud();e.hq=100}else e.ammo=MAG[e.w]}
 /* true when a hit from b must pass a */
 const skip=(a,b)=>S.on&&(a.hp<=0||a.safe>S.t||!!b&&a!==b&&b.team!==undefined&&a.team===b.team);
 const fair=(h,by)=>!by?1:by.ai?(h.ai?.8:S.solo?diff().dmg+.15:.55):by===me&&h.ai&&S.solo?diff().own:1;
 const enemyBase=t=>BASE[1-t];
 /* where a bot walks without a target: at the nearest enemy, a little spread out, or along a lane */
 function goal(e){let n=null,b=1e9;for(const o of all)if(o.team!==e.team&&!skip(o,e)){const d=D(o.x-e.x,o.y-e.y);if(d<b){b=d;n=o}}
  const lane=((e.bi*37)%5-2)*190;if(n&&Math.random()<.65)return WORLD?{x:n.x+rs(60),y:n.y+rs(60),z:n.z}:{x:n.x+rs(180),y:n.y+rs(180)};const f=Math.random();return{x:M/2+(e.team?-1:1)*(f*330-120),y:M/2+lane+rs(90)}}
 function los(e,f,dt){if(!f){e.los=0;return}e.lt=(e.lt||0)-dt;if(e.lt<=0||e.lf!==f){if(e.lf!==f)e.los=0;e.lf=f;e.lt=.15;e.see=seen({x:e.x,y:e.y,z:(e.z||0)+25},f)}e.los=e.see?(e.los||0)+dt:0}
 function shot(e,a,p,z){e.ft=S.t;if(!S.solo&&hosting)e.fe=[(e.fe?e.fe[0]:0)+1,Math.round(e.x),Math.round(e.y),+a.toFixed(3),e.w,+p.toFixed(3),Math.round(z)]}
 const killer=k=>k&&k.by?(k.by===me?myTag:k.by.tag):undefined,vtag=e=>e===me?myTag:e.tag;
 function note(v,by){human(v).d++;if(by!==undefined&&by!==v)human(by).k++}
 /* a player this device is responsible for went down */
 function died(e){const k=e.last,by=k&&k.by,real=!!by&&by.team!==undefined&&by.team!==e.team;note(vtag(e),real?killer(k):undefined);down.push(e);e.back=S.t+BACK;
  if(e.ai){if(real)bd[e.team]++;src.bots0={t:0,n:bd[0]};src.bots1={t:1,n:bd[1]};e.kd=[(e.kd?e.kd[0]:0)+1,by?who(by):'',k?k.w:'',k&&k.head?1:0,killer(k)||'',by?(by===me?save.klog:by.klog)||'':''];return}
  const q=src[mine]||(src[mine]={t:me.team,n:0});if(real)q.n++;if(multi)room.presence({dk:q.n});
  setScope(false);aim=null;mouse.down=false;fireT=null;duck=false;dead.querySelector('small').textContent=by&&by!==me?`${who(by)}에게 당했습니다`:'쓰러졌습니다';dead.hidden=false}
 /* state of another human: score, bots if that device runs them, winner */
 function peer(id,q,o){if(o.team===undefined)o.team=tm[id]===1?1:0;o.safe=q.pt?1e9:0;if(Number.isFinite(q.dk)){const s=src[id]||(src[id]={t:o.team,n:0});s.n=Math.max(s.n,q.dk)}
  if(!hosting&&id===lead()){if(Array.isArray(q.bd)&&q.bd.every(Number.isFinite)){bd=[0,1].map(t=>Math.max(bd[t],q.bd[t]));src.bots0={t:0,n:bd[0]};src.bots1={t:1,n:bd[1]}}if(Array.isArray(q.bs))q.bs.forEach(apply_);if(q.wt===0||q.wt===1)finish(q.wt,q.mv)}}
 function apply_(a){if(!Array.isArray(a)||!a.slice(1,7).every(Number.isFinite))return;const b=bots[a[0]],[,x,y,an,z,c,hp,safe,f,k]=a;if(!b||!b.remote)return;
  const far=D(x-b.x,y-b.y)>220;b.x+=(x-b.x)*(far?1:.35);b.y+=(y-b.y)*(far?1:.35);b.a=an;b.z=z;b.c=!!c;b.safe=safe?1e9:0;
  if(hp<=0&&!b.dead){b.dead=true;b.hp=0;all=all.filter(e=>e!==b);if(Array.isArray(k)){const own=k[4]===myTag;if(own){tally.kills++;boom(b)}feed(k[1]&&String(k[1]).slice(0,14),k[2],k[3],b.name,own,k[5]);note(b.tag,k[4]||undefined)}}
  else if(hp>0){b.res=null;b.hp=hp;if(b.dead||!all.includes(b)){b.dead=false;b.x=x;b.y=y;all.push(b)}}
  if(Array.isArray(f)&&f[0]!==b.fn){if(b.fn!==undefined&&W.hasOwnProperty(f[4])&&[f[1],f[2],f[3],f[5],f[6]].every(Number.isFinite)){b.ft=S.t;b.w=f[4];if(b.hp>0)fire({x:f[1],y:f[2],a:f[3],p:f[5],z0:f[6],w:f[4],cd:0,ammo:9,bot:false,remoteShot:b})}b.fn=f[0]}}
 /* the device that runs the bots: first one in match order that is still playing */
 function lead(){const ps=room.peers();return order.find(id=>id===mine||ps.some(p=>p.peer===id&&p.presence.m===match&&!p.presence.ready))}
 function tick(dt){S.t+=dt;if(fin>0){fin-=dt;if(fin<=0){const w=S.over;end(w===me.team?'팀 승리':'팀 패배','')}return}
  // exactly one device runs the bots: while a link is being rebuilt two may believe it is them, so the later one steps back
  const chief=S.solo||lead()===mine;leadT=chief===hosting?0:leadT+dt;
  if(hosting&&!chief&&leadT>.3){hosting=false;leadT=0;down=down.filter(e=>!e.ai);for(const b of bots){b.remote=true;b.fn=undefined;b.dead=b.hp<=0;b.last=null}}
  if(!hosting&&chief&&leadT>1.5){hosting=true;leadT=0;for(const b of bots){b.remote=false;b.goal=null;b.rl=0;b.cd=.5;b.vz=0;b.last=null;if(b.fn)b.fe=[b.fn+1000,0,0,0,'x',0,0];if(b.res);else if(b.dead||b.hp<=0){b.back=S.t+1;if(!down.includes(b))down.push(b)}else if(!all.includes(b))all.push(b)}}
  if(!S.solo&&hosting&&S.t>22)for(const b of bots)if(b.res&&b.res!==mine){b.away=room.peers().some(p=>p.peer===b.res&&p.presence.m===match&&!p.presence.ready)?0:b.away+dt;if(b.away>8){b.res=null;b.back=S.t;down.push(b)}}
  if(down.length){for(const e of down)if(S.t>=e.back){place(e);all.push(e);if(e===me){dead.hidden=true;lastHp=100;gun();sound('go')}}down=down.filter(e=>e.hp<=0)}
  if(me.hp<=0)dead.querySelector('b').textContent=Math.max(1,Math.ceil(me.back-S.t));
  if(!S.solo){const pt=me.safe>S.t?1:0;if(pt!==S.pt){S.pt=pt;room.presence({pt})}
   if(hosting&&S.t-sent>.066){sent=S.t;room.presence({bd,bs:bots.map(b=>[b.bi,Math.round(b.x),Math.round(b.y),+b.a.toFixed(2),Math.round(b.z),b.c?1:0,Math.ceil(Math.max(0,b.hp)),b.safe>S.t?1:0,b.fe||0,b.kd||0])})}}
  hud();const w=score[0]>=GOAL?0:score[1]>=GOAL?1:null;if(w!==null){if(S.solo||hosting){if(!S.solo)room.presence({wt:w,mv:best(w)});finish(w)}else if((looseT+=dt)>3)finish(w)}}
 /* MVP: most kills in the winning team, fewer deaths on a tie. The device that runs the bots decides, so everybody sees the same one */
 const best=w=>(table().find(r=>r.team===w)||{}).tag;
 function mvp(){const L=table(),r=L.find(r=>r.tag===S.mv&&r.team===S.over)||L.find(r=>r.team===S.over);return r&&r.k>0?r:null}
 function finish(w,mv){if(S.over!==null)return;S.over=w;S.mv=typeof mv=='string'?mv:best(w);fin=.5;dead.hidden=true;hud()}
 let score=[0,0];
 function hud(){score=[0,0];for(const k in src)score[1-src[k].t]+=src[k].n;S.score=score;const s=score.join();if(s===shown)return;const [a,b]=bar.querySelectorAll('div');for(const[i,e]of[[0,a],[1,b]]){const n=e.querySelector('b'),v=String(Math.min(GOAL,score[i]));if(n.textContent!==v){n.textContent=v;n.classList.remove('hit');void n.offsetWidth;if(shown!=='')n.classList.add('hit')}e.querySelector('i').style.setProperty('--v',Math.min(1,score[i]/GOAL))}
  if(shown!==''&&!S.over)for(const i of[0,1])if(score[i]===GOAL-5&&+shown.split(',')[i]<GOAL-5)toast(`${NM[i]} 승리까지 5킬!`,i);shown=s}
 let toastT;function toast(t,i){let e=E('ttoast');if(!e){e=mk('div','hud');e.id='ttoast';document.body.append(e)}e.textContent=t;e.style.setProperty('--c',CSS[i]);e.classList.remove('go');void e.offsetWidth;e.classList.add('go')}
 const scale=dt=>S.on&&fin>0?dt*.3:dt;
 /* visuals */
 let M_=null;const ms=()=>M_||(M_=HEX.map((h,i)=>{const c=[0x43b0ff,0xff5a4c][i];return{ring:new T.MeshBasicMaterial({color:c}),beam:new T.MeshBasicMaterial({color:c,transparent:true,opacity:.16,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}),floor:new T.MeshBasicMaterial({color:c,transparent:true,opacity:.22,depthWrite:false}),mark:new T.SpriteMaterial({map:arrow(c),depthTest:false,transparent:true,fog:false})}}));
 function arrow(c){const q=document.createElement('canvas');q.width=q.height=64;const x=q.getContext('2d');x.beginPath();x.moveTo(8,14);x.lineTo(56,14);x.lineTo(32,52);x.closePath();x.fillStyle='#'+c.toString(16).padStart(6,'0');x.strokeStyle='#0b0e14';x.lineWidth=7;x.lineJoin='round';x.stroke();x.fill();return new T.CanvasTexture(q)}
 const color=o=>HEX[o.team||0];
 function dress(o,v){const m=ms()[o.team||0],r=add(v,'tor',m.ring,15,15,5,0,1.4,0);r.rotation.x=Math.PI/2;r.receiveShadow=false;if(o.team===me.team){const s=new T.Sprite(m.mark);s.position.y=71;s.scale.set(9,9,1);v.add(s)}}
 function build(){if(!S.on)return;BASE.forEach(([x,y],t)=>{const m=ms()[t],f=new T.Mesh(new T.CircleGeometry(150,48),m.floor);f.rotation.x=-Math.PI/2;f.position.set(x,1.2,y);scene.add(f);const r=add(scene,'tor',m.ring,150,150,14,x,1.5,y);r.rotation.x=Math.PI/2;add(scene,'tube',m.beam,46,900,46,x+(t?120:-120),450,y);
   for(const s of[-1,1]){const px=x+(t?95:-95),pz=y+s*105;add(scene,'tube',0xd7dde8,2.4,96,2.4,px,48,pz);const g=new T.PlaneGeometry(40,24,10,1),P=g.attributes.position;for(let i=0;i<P.count;i++)P.setZ(i,Math.sin((P.getX(i)+20)*.2)*2.4);const q=new T.Mesh(g,new T.MeshLambertMaterial({color:HEX[t],side:T.DoubleSide}));q.position.set(px+(t?-21:21),82,pz);scene.add(q)}})}
 function map(g,k){if(!S.on)return;BASE.forEach(([x,y],t)=>{g.fillStyle=CSS[t]+'66';g.beginPath();g.arc(x*k,y*k,15,0,7);g.fill()});for(const o of all){if(o===me||o.hp<=0)continue;if(o.team!==me.team&&!(S.t-(o.ft??-9)<1.4))continue;g.fillStyle=CSS[o.team];g.beginPath();g.arc(o.x*k,o.y*k,5,0,7);g.fill()}}
 /* final table, best first inside each team */
 function table(){const L=[{tag:myTag,e:me,me:true},...bots.filter(b=>!b.res).map(e=>({tag:e.tag,e})),...[...others.values()].map(e=>({tag:e.tag,e}))];return L.map(({tag,e,me:m})=>({tag,name:m?who(me):e.name,team:e.team||0,me:!!m,k:(stat[tag]||{k:0}).k,d:(stat[tag]||{d:0}).d,e})).sort((a,b)=>b.k-a.k||a.d-b.d)}
 /* room: balanced teams; a player may ask for a side */
 function assign(q){const o={},n=[0,0],put=(p,t)=>{o[p.peer]=t;n[t]++};for(const p of q){const w=p.presence.tw;if((w===0||w===1)&&n[w]<SIZE)put(p,w)}for(const p of q)if(o[p.peer]===undefined)put(p,n[0]<=n[1]?0:1);return o}
 return Object.assign(S,{start,mvp,skip,fair,goal,los,shot,died,peer,note,tick,scale,color,dress,build,map,table,assign,finish,dbg:{get bots(){return bots},get hosting(){return hosting},get src(){return src},get stat(){return stat},BASE}})})();
