/* Kill cam: the last seconds before the player went down, seen from behind the one who did it.
   While the match runs the places of everybody are written down 25 times a second. For the replay every character is put back to where it
   was for the time of one drawn frame only (push and pop around draw), so the match itself, bots and network never notice. */
KCAM=(()=>{
 const mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e},KEEP=4200,STEP=38;
 const css=mk('style');css.textContent=`#kcam{position:fixed;z-index:15;left:50%;top:calc(12.5% + env(safe-area-inset-top,0px));translate:-50%;display:flex;align-items:center;gap:12px;max-width:94vw;padding:7px 16px 7px 12px;box-sizing:border-box;background:#0b0e14eb;border-left:6px solid #ff4a3d;color:#fff;pointer-events:none;font:700 14px/1.35 "IBM Plex Sans KR",system-ui,sans-serif;white-space:nowrap}#kcam[hidden]{display:none}#kcam em{display:flex;align-items:center;gap:7px;font:400 19px/1 "Black Han Sans",system-ui,sans-serif;color:#ff6a5c}#kcam em::before{content:"";width:11px;height:11px;border-radius:50%;background:#ff4a3d;animation:kcB 1s steps(2) infinite}@keyframes kcB{50%{opacity:.15}}#kcam span{display:grid;min-width:0}#kcam b{font-size:16px;overflow:hidden;text-overflow:ellipsis}#kcam small{font-size:13px;color:#cfd6e2}#kcam i{font-style:normal;font-size:19px;letter-spacing:3px}#kcam i:empty{display:none}
body.kcam #pings,body.kcam #ttoast,body.kcam #dns,body.kcam #hm,body.kcam #dir,body.kcam #cr,body.kcam #cine .who{display:none!important}body.kcam :is(.hud:not(#tdead):not(.mine):not(#feed),.act,#fire,#cbtn,#ebtn,#gbtn,#mbtn,#pbtn,#fun){visibility:hidden!important}body.kcam #tdead{inset:auto 0 max(5%,12px);background:none;display:flex;justify-content:center;align-items:baseline;gap:10px;text-shadow:0 1px 5px #000}body.kcam #tdead b{font-size:34px}body.kcam #tdead small{display:none}
body.kcam::after{content:"";position:fixed;inset:0;z-index:4;pointer-events:none;box-shadow:inset 0 0 0 3px #ff4a3dcc,inset 0 0 120px 10px #0008}
@media(max-height:480px){#kcam{top:calc(66px + env(safe-area-inset-top,0px));padding:4px 12px 4px 9px}}@media(max-width:560px){#kcam{gap:9px;padding-right:11px}#kcam em{font-size:16px}#kcam i{display:none}}@media(prefers-reduced-motion:reduce){#kcam em::before{animation:none}}`;document.head.append(css);
 const box=mk('div'),em=mk('em','','킬캠'),tx=mk('span'),nm=mk('b'),inf=mk('small'),pk=mk('i');box.id='kcam';box.hidden=true;tx.append(nm,inf);box.append(em,tx,pk);document.body.append(box);
 let rec=[],lastAt=0,tape=null,by=null,t=0,len=0,td=0,held=[],extra=new Set(),seenSf=0,line=null,lineT=0,cx=null,home=null;
 const S={on:false},P=new T.Vector3(),Q=new T.Vector3(),mix=(a,b,k)=>a+(b-a)*k,turn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
 const want=()=>!CALM&&!training&&(!SET||SET.v.kcam);
 const snap=o=>[o,o.x,o.y,o.z||0,o.a||0,o.c?1:0,o.w,o.sf||0,o.p||0];
 function note(){if(S.on||!on||count>0||!want()||HORDE.on)return;const n=performance.now();if(n-lastAt<STEP)return;lastAt=n;const e=[];if(me.hp>0)e.push(snap(me));for(const o of all)if(o!==me&&Number.isFinite(o.x))e.push(snap(o));rec.push({t:n,e});while(rec.length&&n-rec[0].t>KEEP)rec.shift()}
 /* the player went down: keep what is needed, true when there is something to show */
 function arm(k){tape=null;by=k&&k.by;if(!by||by===me||by.zb||by.dummy||!want()||HORDE.on)return false;const l=rec.filter(f=>f.e.some(e=>e[0]===by)&&f.e.some(e=>e[0]===me));if(l.length<12)return false;tape=l;td=l[l.length-1].t;
  const d=Math.round(D(by.x-me.x,by.y-me.y)/10);nm.textContent=who(by);inf.textContent=[(W[k.w]&&W[k.w].n)||(k.w=='g'?'수류탄':''),k.head?'헤드샷':'',d+'m',by.hp>0?'남은 체력 '+Math.ceil(by.hp):''].filter(Boolean).join(' · ');pk.textContent=FUN.kit?FUN.kit(by):'';return true}
 function begin(sec){if(!tape||S.on)return false;len=Math.min(2.7,sec);if(len<.8){tape=null;return false}S.on=true;t=0;cx=null;seenSf=null;lineT=0;box.hidden=false;document.body.classList.add('kcam');return true}
 function stop(){if(home){home[0].position.copy(home[1]);home=null}if(S.on)for(const o of extra){const v=views.get(o);if(v&&o.hp<=0){scene.remove(v);freeBaked(v);views.delete(o)}}if(line&&line.parent)line.parent.remove(line);line=null;extra.clear();tape=null;S.on=false;box.hidden=true;document.body.classList.remove('kcam')}
 function reset(){stop();rec=[];lastAt=0}
 // the shot itself comes at 0.55 s before the end, in slow motion
 const clock=()=>{const a=len-.75;return td+(t<a?(t-a)*1000-120:-120+(t-a)*400)};
 /* list of characters for this frame; everything it changes is put back by pop */
 function push(){if(!S.on)return null;const at=clock();let i=tape.length-1;while(i>0&&tape[i].t>at)i--;const A=tape[i],B=tape[Math.min(tape.length-1,i+1)],k=B===A?0:Math.max(0,Math.min(1,(at-A.t)/(B.t-A.t))),nx=new Map(B.e.map(e=>[e[0],e])),L=[];S.now=new Map();
  for(const e of A.e){const o=e[0],b=nx.get(o)||e,far=D(b[1]-e[1],b[2]-e[2])>120?0:k,q=[mix(e[1],b[1],far),mix(e[2],b[2],far),mix(e[3],b[3],far),turn(e[4],b[4],k),e[5],e[6],e[7],e[8]];S.now.set(o,q);if(o===me)continue;held.push([o,o.x,o.y,o.z,o.a,o.c,o.w,o.sf]);o.x=q[0];o.y=q[1];o.z=q[2];o.a=q[3];o.c=!!q[4];o.w=q[5];o.sf=q[6];L.push(o);if(!all.includes(o))extra.add(o)}
  const m=S.now.get(by);if(m){held.push([me,me.x,me.y,me.z,me.a,me.c,me.w,me.sf]);me.x=m[0];me.y=m[1]}return L}
 function pop(){for(const[o,x,y,z,a,c,w,sf]of held){o.x=x;o.y=y;o.z=z;o.a=a;o.c=c;o.w=w;o.sf=sf}held=[]}
 /* camera over the shoulder; body is the player's own figure */
 function frame(dt,g){t+=dt;const m=S.now&&S.now.get(by),h=S.now&&S.now.get(me);if(!m||t>=len){stop();return false}if(!home)home=[g,g.position.clone()];const V_=h||[g.position.x,g.position.z,g.position.y,0,0];
  g.position.set(V_[0],V_[2],V_[1]);g.rotation.set(0,Math.PI/2-V_[3],0);g.visible=true;
  const a=Math.atan2(V_[1]-m[1],V_[0]-m[0]),d=D(V_[0]-m[0],V_[1]-m[1]),big=by.big||1;cx=cx===null?a:turn(cx,a,Math.min(1,dt*9));const co=Math.cos(cx),si=Math.sin(cx),hz=m[2]+(m[4]?30:46)*big;let k=1;
  for(let i=1;i<=8;i++){const f=i/8,x=m[0]-co*54*f*big-si*19*f,y=m[1]-si*54*f*big+co*19*f;if(blocked(x,y,6,hz+8*f-6,12)||hz+8*f<ground(x,y)+6)break;k=f}if(k===1&&blocked(m[0]-co*54*big-si*19,m[1]-si*54*big+co*19,6,hz+2,12))k=.8;
  P.set(m[0]-co*54*k*big-si*19*k,hz+9*k,m[1]-si*54*k*big+co*19*k);Q.set(V_[0],V_[2]+(V_[4]?16:28),V_[1]);cam.position.copy(P);cam.up.set(0,1,0);cam.lookAt(Q);for(const c of cam.children)c.visible=false;
  const z=Math.max(.42,Math.min(1,330/Math.max(1,d))),e=Math.min(1,t/.5);cam.fov=72*mix(1,z,e*e*(3-2*e));cam.updateProjectionMatrix();
  if(seenSf!==null&&m[6]!==seenSf&&m[5]!='k'){glow.put(m[0]+Math.cos(m[3])*30,hz-10,m[1]+Math.sin(m[3])*30,0,0,0,30,8,.08,0xffc26a,1);lineT=.16;if(SND&&SND.ok)sound(m[5],me.x,me.y)}seenSf=m[6];
  if(!line||line.parent!==scene){line=new T.Mesh(geo.box,new T.MeshBasicMaterial({color:0xffd27a,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));line.userData.keep=line.userData.baked=true;scene.add(line)}
  line.visible=(lineT-=dt)>0;if(line.visible){const p0=new T.Vector3(m[0]+Math.cos(m[3])*26,hz-11,m[1]+Math.sin(m[3])*26);line.scale.set(1.3,1.3,Math.max(1,p0.distanceTo(Q)));line.position.copy(p0).add(Q).multiplyScalar(.5);line.lookAt(Q);line.material.opacity=lineT/.16}
  return true}
 return Object.assign(S,{note,arm,begin,stop,reset,push,pop,frame,ready:()=>!!tape})})();
