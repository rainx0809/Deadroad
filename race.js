/* Foot race on top of the team mode, everybody for themselves, on a course of its own: six straights joined like a snake, each with
   its own obstacles, from the start line to the finish. Shooting only slows others down: whoever goes down starts again two seconds
   later on the very same spot. Every device counts the gates of its own player (presence rc); the one that runs the bots counts
   theirs (rb) and names the winner. The course itself is added to world.js as map 10 (WORLD.add). */
RACE=(()=>{
 if(!T||!WORLD||!WORLD.add)return null;
 const C=M/2,SAFE=1.6,CALM_T=6,TAU_=Math.PI*2,
  // the straights: middle line, half width; even ones run east, odd ones west
  LY=[2175,1785,1395,1005,615,225],W=130,dirOf=i=>i%2?-1:1,SEC=['허들 직선','구름다리','컨테이너 골목','옥상 점프','회전봉','결승 터널'],
  // gates: straight, x; t: the bend behind it
  PLAN=[[0,420],[0,800],[0,1350],[0,1900],[0,2190,1],[1,1900],[1,1200,0,-73],[1,600],[1,210,1],[2,600],[2,1200],[2,1800],[2,2190,1],[3,1610],[3,1150],[3,430],[3,210,1],[4,500],[4,1250],[4,2000],[4,2190,1],[5,1950],[5,1050],[5,330]],
  PADS=[[0,1690],[1,1690],[1,330],[2,2010],[4,840],[5,2090],[5,900]],SPIN=[[4,640,1.7],[4,1050,-2],[4,1460,2.2],[4,1840,-2.4]],ARM=112;
 const S={on:false},N=PLAN.length,ALL=N-1,host=()=>TEAM.solo||!!TEAM.dbg.hosting;
 let G=[],built=null,arch=[],lanes=[],beam=null,order_=[],ot=0,sent=0,rank=0,fly=0,shown='',won=null,clk=0,bars=[],pads=[];
 const css=document.createElement('style');css.textContent=`body.racem #tscore{display:none!important}@media(orientation:landscape){body.touch.racem #hp{top:calc(62px + env(safe-area-inset-top,0px))!important}}#rcb{position:fixed;left:50%;translate:-50%;top:calc(10px + env(safe-area-inset-top,0px));width:clamp(224px,34vw,440px);height:44px;padding:4px 12px 0;box-sizing:border-box;background:#0b0e14d9;border-radius:6px;color:#fff;font:700 13px/1 "IBM Plex Sans KR",system-ui,sans-serif;z-index:3;pointer-events:none}#rcb[hidden],body:not(.play) :is(#rcb,#rcm),body.over :is(#rcb,#rcm),body.mintro :is(#rcb,#rcm){display:none!important}#rcb p{margin:0;display:flex;align-items:center;justify-content:space-between;height:24px;white-space:nowrap}#rcb b{font:400 21px/1 "Black Han Sans",system-ui,sans-serif;color:#ffc21a}#rcb b small{font:700 12px "IBM Plex Sans KR",system-ui;color:#c3ccd9;margin-left:3px}#rcb div{position:relative;height:4px;margin-top:3px;background:repeating-linear-gradient(90deg,#ffffff90 0 2px,#ffffff2e 2px calc(16.666% - .1px))}#rcb i{position:absolute;top:-3px;width:10px;height:10px;margin-left:-5px;border-radius:50%;background:#ff6054;border:1.5px solid #0b0e14;box-sizing:border-box;transition:left .3s linear}#rcb i.me{background:#ffc21a;width:14px;height:14px;top:-5px;margin-left:-7px;z-index:2}#rcm{position:fixed;left:0;top:0;z-index:3;display:grid;justify-items:center;gap:1px;pointer-events:none;color:#fff;font:700 13px/1 "IBM Plex Sans KR",system-ui,sans-serif;text-shadow:0 1px 3px #000;will-change:transform}#rcm[hidden]{display:none}#rcm svg{width:26px;height:26px;fill:#ffc21a;stroke:#0b0e14;stroke-width:2.5;stroke-linejoin:round}@media(orientation:portrait){body.touch #rcb{left:12px;translate:none;width:200px}}`;document.head.append(css);
 const box=document.createElement('div');box.id='rcb';box.hidden=true;box.innerHTML='<p><b></b><span></span></p><div></div>';const mark_=document.createElement('div');mark_.id='rcm';mark_.hidden=true;mark_.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 21L3 6l9 4 9-4z"/></svg><span></span>';document.body.append(box,mark_);
 const next=e=>G[Math.min(N-1,(e.rp||0)+1)],secOf=p=>PLAN[Math.min(N-1,p+1)][0],dots=new Map();
 /* ---------- the way from gate to gate, along the walkable net and then smoothed ---------- */
 function course(){const nv=WORLD.dbg,V=nv.nav();G=PLAN.map(([i,X,t,o=0])=>{const x=X,y=LY[i]-(t?195:0)+o,z=floorAt(x,y,200);return{x,y,z,s:i,t:!!t,d:dirOf(i),n:nv.node(x,y,z)}});
  G.forEach((g,i)=>{const h=G[Math.min(N-1,i+1)];let L=[[g.x,g.y,g.z]];if(h!==g&&g.n>=0&&h.n>=0){const f=nv.field(h.n);let c=g.n;for(let k=0;k<160&&c!=h.n;k++){let b=-1,s=1e9;for(const o of V.out[c]){const v=f[o]*1e4+D(V.x[o]-h.x,V.y[o]-h.y);if(v<s){s=v;b=o}}if(b<0||f[b]>=f[c])break;c=b;L.push([V.x[c],V.y[c],V.z[c]])}}L.push([h.x,h.y,h.z]);
   for(let r=0;r<3;r++)L=L.map((p,j)=>{if(!j||j==L.length-1)return p;const a=L[j-1],b=L[j+1],x=(a[0]+p[0]*2+b[0])/4,y=(a[1]+p[1]*2+b[1])/4;if(Math.abs(a[2]-b[2])>16||blocked(x,y,14,p[2]))return p;return[x,y,floorAt(x,y,p[2]+6)]});g.way=L;g.len=L.reduce((s,p,j)=>j?s+D(p[0]-L[j-1][0],p[1]-L[j-1][1]):0,0)})}
 // has e gone through gate g? Straights: over the line within the width of the track. Bends: close enough
 const through=(e,g)=>{const z=(e.z||0)-g.z;if(g.t)return D(g.x-e.x,g.y-e.y)<115&&Math.abs(z)<95;const k=(e.x-g.x)*g.d;return k>-12&&k<300&&Math.abs(e.y-LY[g.s])<W+3&&z>(g.z>40?-50:-95)&&z<150};
 function start(is){S.on=!!is;document.body.classList.toggle('racem',S.on);box.hidden=!S.on;mark_.hidden=true;built=null;won=null;shown='';rank=0;order_=[];ot=0;sent=0;clk=0;dots.clear();box.lastChild.replaceChildren();if(!S.on){if(multi&&room)room.presence({rc:null,rb:null});return}
  course();zone={x:C,y:C,r:M*3};if(multi)room.presence({rc:0,rb:null})}
 /* first the grid behind the line, later the spot where the runner fell */
 function place(e){e.rs=0;if(e.fell){const f=e.fell;e.fell=null;const g=next(e);return{...f,a:Math.atan2(g.y-f.y,g.x-f.x)}}
  e.rp=0;e.kx=e.ky=0;e.fast=0;let b=null;for(let i=0;i<120&&!b;i++){const x=160+Math.random()*215,y=LY[0]+(Math.random()-.5)*210;if(blocked(x,y,17)||i<100&&(all||[]).some(o=>o!==e&&o.hp>0&&D(o.x-x,o.y-y)<32))continue;b={x,y,z:ground(x,y)}}return{...(b||{x:300,y:LY[0],z:0}),a:0}}
 function died(e){let x=e.x,y=e.y,z=Math.max(floorAt(e.x,e.y,e.z||0),ground(e.x,e.y));if(!fits(x,y,z)){for(let r=12;r<140;r+=14)for(let k=0;k<12;k++){const X=e.x+Math.cos(k*.524)*r,Y=e.y+Math.sin(k*.524)*r,Z=floorAt(X,Y,e.z||0);if(fits(X,Y,Z)&&!pocket(X,Y,Z)){x=X;y=Y;z=Z;r=1e3;break}}}e.fell={x,y,z}}
 /* ---------- progress ---------- */
 const far=e=>{const g=next(e),d=D(g.x-e.x,g.y-e.y);if(WORLD&&g.n>=0){const n=WORLD.dbg.node(e.x,e.y,e.z||0);if(n>=0){const f=WORLD.dbg.field(g.n)[n];if(f<65535)return Math.max(d,f*34)}}return d};
 const prog=e=>(e.rp||0)>=ALL?ALL:(e.rp||0)+Math.max(0,Math.min(.98,1-(e.rd??1e4)/Math.max(200,G[e.rp||0].len*1.05)));
 const runners=()=>[me,...TEAM.dbg.bots.filter(b=>!b.res),...[...others.values()].filter(o=>all.includes(o)||o.dead)];
 function pass(e){e.rp=(e.rp||0)+1;e.rd=1e4;const g=G[e.rp],bend=PLAN[e.rp][2];for(let i=0;i<14;i++)if(D(g.x-me.x,g.y-me.y)<900)glow.put(g.x+rs(60),g.z+20+Math.random()*50,g.y+rs(60),rs(60),50+Math.random()*80,rs(60),9,2,.6,e===me?0xffc21a:0x9fd8ff,.8);
  if(e===me){if(multi)room.presence({rc:me.rp});if(me.rp<ALL){uiSound(bend?'up':'tick')||beep(880,0,.1,.3);if(bend)TEAM.toast(`${secOf(me.rp)+1}구간 · ${SEC[secOf(me.rp)]}`,0);else if(me.rp==ALL-1)TEAM.toast('다음이 결승선입니다!',0)}}
  else if(e.rp==ALL-1&&order_[0]===e)TEAM.toast(`${e.name||'상대'}, 결승선이 코앞이에요!`,1);
  if(e.rp>=ALL&&!won&&(host()||e===me))won=e===me?myTag:e.tag}
 /* the winner's tag once this device may decide, otherwise null */
 const win=()=>won;
 const cnt=v=>Number.isInteger(v)&&v>=0&&v<=ALL;
 function peer(q,o,lead){if(!S.on)return;if(cnt(q.rc)&&q.rc>(o.rp||0)){o.rp=q.rc;o.rd=1e4;if(o.rp>=ALL&&host()&&!won)won=o.tag}if(lead&&Array.isArray(q.rb))for(const a of q.rb.slice(0,12))if(Array.isArray(a)){const b=TEAM.dbg.bots[a[0]];if(b&&b.remote&&cnt(a[1])&&a[1]>(b.rp||0)){b.rp=a[1];b.rd=1e4}}}
 const fast=e=>e.fast>0?1+.5*Math.min(1,e.fast*2.5):1;
 /* ---------- bots: they run; now and then they turn their gun on somebody near for a moment ---------- */
 const V={easy:.86,norm:1.04,hard:1.18},pace=e=>{const lv=TEAM.solo?V[save.diff]||1:1.02,own=.95+((e.bi*7)%10)*.011,gap=me.hp>0||multi?prog(e)-prog(me):0;return 1.62*lv*own*(multi?1:gap>1.5?.86:gap<-2.5?1.1:1)*fast(e)};
 function calm(o,e){if(TEAM.t<CALM_T)return true;const d=D(o.x-e.x,o.y-e.y),c=(TEAM.t+e.bi*2.3)%7.5,on_=c<({easy:1.7,norm:2.7,hard:3.5}[TEAM.solo?save.diff:'norm']||2);return !on_||d>430}
 function goal(e){const g=next(e);e.gy=e.gy??(Math.random()-.5)*110;return g.t?{x:g.x,y:g.y,z:g.z}:{x:g.x+g.d*30,y:g.y+(D(g.x-e.x,g.y-e.y)<220?e.gy:0),z:g.z}}
 /* ---------- the moving parts: turning bars that throw runners aside, yellow strips that make them faster ---------- */
 const swing=k=>SPIN[k][2]*clk+k*1.1;
 function hazards(dt){clk=multi?Math.max(0,(performance.now()-startAt)/1000):clk+dt;for(const e of all){if(e.remote||e.hp<=0)continue;e.fast=Math.max(0,(e.fast||0)-dt);if((e.kx||e.ky)){move(e,e.kx*dt,e.ky*dt);const k=Math.exp(-3.5*dt);e.kx*=k;e.ky*=k;if(D(e.kx,e.ky)<14)e.kx=e.ky=0}
   if(e.vz==0)for(const[i,x]of PADS)if(Math.abs(e.x-x)<52&&Math.abs(e.y-LY[i])<38){if(!(e.fast>.8)&&e===me){if(SND&&SND.ok)SND.play('wh',{v:.8,rate:1.15});else sound('slide')}e.fast=1.3}
   e.hit_=(e.hit_||0)-dt;if(Math.abs(e.y-LY[4])<W+10)SPIN.forEach(([i,x,w],k)=>{const u=e.x-x,v=e.y-LY[i],q=D(u,v);if(q>ARM+12||q<14||(e.z||0)>24)return;const a=swing(k),s=Math.sign(w);let c=Math.cos(a),n=Math.sin(a),f=u*c+v*n;if(f<0){c=-c;n=-n;f=-f}const off=(v*c-u*n)*s;
     if(e.bot&&off>18&&off<18+Math.abs(w)*f*.3&&e.vz==0&&e.jk!==k+Math.floor(a/Math.PI)*9){e.jk=k+Math.floor(a/Math.PI)*9;if(Math.random()<({easy:.45,norm:.65,hard:.85}[TEAM.solo?save.diff:'norm']||.6))hop(e)}
     if(e.hit_<=0&&Math.abs(off)<18){e.hit_=.7;e.kx=-n*s*430;e.ky=c*s*430;e.vz=190;if(e===me){shake(.35);sound('hit')}}})}}
 function tick(dt){if(!S.on)return;hazards(dt);const h=host();for(const e of all){if(e.remote||e.hp<=0||(e.rp||0)>=ALL)continue;const g=next(e);if(through(e,g))pass(e)}
  if((ot-=dt)<=0){ot=.25;const L=runners();for(const e of L)if(e.x>-500)e.rd=far(e);order_=L.sort((a,b)=>prog(b)-prog(a));const r=order_.indexOf(me)+1;if(rank&&r!==rank&&TEAM.t>8&&TEAM.t>fly&&(r==1||rank==1)){fly=TEAM.t+4;TEAM.toast(r==1?'1위로 올라섰습니다!':'1위를 빼앗겼습니다!',r==1?0:1)}rank=r;hud()}
  if(multi&&h&&(sent-=dt)<=0){sent=.2;room.presence({rb:TEAM.dbg.bots.filter(b=>!b.res).map(b=>[b.bi,b.rp||0])})}}
 function hud(){const p=Math.min(ALL,me.rp||0),s=[rank,order_.length,p].join();if(s!==shown){shown=s;const b=box.querySelector('b');b.textContent=rank+'위';const m=document.createElement('small');m.textContent='/ '+order_.length;b.append(m);box.querySelector('span').textContent=p>=ALL?'완주!':`${secOf(p)+1}/6 ${SEC[secOf(p)]}`}
  const L=box.lastChild,live=new Set(order_);for(const[e,i]of dots)if(!live.has(e)){i.remove();dots.delete(e)}for(const e of order_){let i=dots.get(e);if(!i){i=document.createElement('i');if(e===me)i.className='me';L.append(i);dots.set(e,i)}i.style.left=(prog(e)/ALL*100).toFixed(1)+'%'}}
 /* ---------- picture: a gate at every point, arrows on the ground up to the next one ---------- */
 function flag(t_){const c=document.createElement('canvas');c.width=512;c.height=64;const x=c.getContext('2d');for(let i=0;i<32;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#11151c':'#f6f8fb';x.fillRect(i*16,j*16,16,16)}x.fillStyle='#ffc21a';x.fillRect(150,6,212,52);x.fillStyle='#11151c';x.font='400 40px "Black Han Sans",system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(t_,256,34);const t=new T.CanvasTexture(c);t.anisotropy=4;return t}
 function num(n,t){const c=document.createElement('canvas');c.width=1024;c.height=96;const x=c.getContext('2d');x.fillStyle='#11151c';x.fillRect(0,0,1024,96);x.fillStyle='#ffc21a';x.fillRect(0,0,1024,7);x.fillRect(0,89,1024,7);for(let i=0;i<22;i++)if(i<5||i>16){x.beginPath();x.moveTo(i*46+8,20);x.lineTo(i*46+32,48);x.lineTo(i*46+8,76);x.lineTo(i*46+24,76);x.lineTo(i*46+48,48);x.lineTo(i*46+24,20);x.fill()}x.font='400 62px "Black Han Sans",system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(n,340,51);x.fillStyle='#fff';x.fillText(t,555,51);const q=new T.CanvasTexture(c);q.anisotropy=4;return q}
 function build(){if(!S.on)return;built=scene;arch=[];lanes=[];bars=[];pads=[];const keep=m=>{m.traverse(o=>{o.userData.keep=true});return m},pole=new T.BoxGeometry(9,150,9),ban=new T.BoxGeometry(4,27,W*2+18),truss=new T.BoxGeometry(8,4,W*2+18),tri=new T.BufferGeometry(),dark=new T.MeshLambertMaterial({color:0x1b2029}),white=new T.MeshLambertMaterial({color:0xeef1f5}),gold=new T.MeshBasicMaterial({color:0xffc21a}),blue=new T.MeshBasicMaterial({color:0x58b8ff});
  // flat arrow, pointing along +x
  tri.setAttribute('position',new T.Float32BufferAttribute([12,0,0,-6,0,-13,-6,0,-5, 12,0,0,-6,0,-5,2,0,0, 12,0,0,2,0,0,-6,0,5, 12,0,0,-6,0,5,-6,0,13],3));tri.computeVertexNormals();
  G.forEach((g,i)=>{const end=i==N-1,q=g.way;if(!g.t){const o=new T.Group();o.position.set(g.x,g.z,LY[g.s]);o.rotation.y=g.d>0?0:Math.PI;
    if(end||!i||PLAN[i-1][2]){for(const s of[-1,1]){const l=new T.Mesh(pole,white);l.position.set(0,75,s*(W+8));l.castShadow=true;const k=new T.Mesh(new T.BoxGeometry(10,60,2),end?gold:blue);k.position.set(0,60,s*(W+3));o.add(l,k)}const bm=new T.MeshBasicMaterial({map:end||!i?flag(end?'결승선':'출발'):num(g.s+1,SEC[g.s]),fog:false}),m=new T.Mesh(ban,[bm,bm,dark,dark,dark,dark]);m.position.y=136;m.castShadow=true;const u=new T.Mesh(truss,white);u.position.y=152;o.add(m,u)}
    else{const l=new T.Mesh(new T.BoxGeometry(5,.6,W*2-6),blue);l.position.y=1.300;o.add(l);for(const s of[-1,1]){const k=new T.Mesh(new T.BoxGeometry(5,46,5),blue);k.position.set(0,23,s*(W-3));o.add(k)}}
    scene.add(keep(o));arch.push(o)}
   const pts=[];let r=40;if(!end)for(let j=1;j<q.length;j++){const A=q[j-1],B=q[j],l=D(B[0]-A[0],B[1]-A[1]);for(;r<l;r+=88)pts.push([A,B,r/l]);r-=l}
   const im=new T.InstancedMesh(tri,new T.MeshBasicMaterial({color:0xffc21a,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),Math.max(1,pts.length)),O=new T.Object3D();O.rotation.order='YZX';pts.forEach(([A,B,t],j)=>{const l=Math.max(1,D(B[0]-A[0],B[1]-A[1])),x=A[0]+(B[0]-A[0])*t,y=A[1]+(B[1]-A[1])*t,z=A[2]+(B[2]-A[2])*t;O.position.set(x,Math.max(z,floorAt(x,y,z+8))+3,y);O.rotation.set(0,-Math.atan2(B[1]-A[1],B[0]-A[0]),Math.atan2(B[2]-A[2],l));O.updateMatrix();im.setMatrixAt(j,O.matrix)});im.count=pts.length;im.frustumCulled=false;im.visible=false;scene.add(keep(im));lanes.push(im)});
  // turning bars
  SPIN.forEach(([i,x])=>{const o=new T.Group();o.position.set(x,ground(x,LY[i]),LY[i]);for(let k=-9;k<9;k++){const m=new T.Mesh(new T.CylinderGeometry(6,6,ARM/9,12),k&1?gold:dark);m.rotation.z=Math.PI/2;m.position.set((k+.5)*ARM/9,16,0);m.castShadow=true;o.add(m)}for(const s of[-1,1]){const m=new T.Mesh(new T.SphereGeometry(8,12,8),white);m.position.set(s*ARM,16,0);o.add(m)}scene.add(keep(o));bars.push(o)});
  // strips that give speed
  PADS.forEach(([i,x])=>{const z=floorAt(x,LY[i],200),o=new T.Group();o.position.set(x,z+1.4,LY[i]);o.rotation.y=dirOf(i)>0?0:Math.PI;const b=new T.Mesh(new T.BoxGeometry(104,1.2,76),dark);o.add(b);const l=[];for(let k=0;k<4;k++){const m=new T.Mesh(tri,new T.MeshBasicMaterial({color:0x4fe6d6,transparent:true,side:T.DoubleSide}));m.scale.set(1.7,1,2.300);m.position.set(-38+k*25,1.200,0);o.add(m);l.push(m)}for(const s of[-1,1]){const m=new T.Mesh(new T.BoxGeometry(104,3,3),blue);m.position.set(0,1,s*38);o.add(m)}scene.add(keep(o));pads.push(l)});
  beam=keep(new T.Mesh(new T.CylinderGeometry(62,62,620,24,1,true),new T.MeshBasicMaterial({color:0xffc21a,transparent:true,opacity:.2,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false})));scene.add(beam)}
 const P_=new T.Vector3();
 function draw(){if(!S.on||built!==scene)return;const p=me.rp||0,done=p>=ALL,g=next(me),t=performance.now()/1000;lanes.forEach((m,i)=>{m.visible=!done&&(i===p||i===p+1);m.material.opacity=i===p?.72+.22*Math.sin(t*5):.22});bars.forEach((o,k)=>o.rotation.y=-swing(k));pads.forEach(l=>l.forEach((m,k)=>m.material.opacity=.25+.75*Math.max(0,Math.sin(t*9-k*1.2))));beam.visible=!done;beam.position.set(g.x,g.z+310,g.y);beam.material.opacity=(.1+.03*Math.sin(t*4))*Math.min(1,D(g.x-me.x,g.y-me.y)/420);
  if(done||me.hp<=0||!on){mark_.hidden=true;return}const W_=innerWidth,H_=innerHeight,d=D(g.x-me.x,g.y-me.y);cam.updateMatrixWorld();P_.set(g.x,g.z+128,g.y).applyMatrix4(cam.matrixWorldInverse);const back=P_.z>-1;let x=P_.x,y=P_.y;P_.set(g.x,g.z+128,g.y).project(cam);let sx=(P_.x+1)/2*W_,sy=(1-P_.y)/2*H_;const mx=W_*.2,lo=H_*.25,hi=H_*.6;let ang=0;if(back||sx<mx||sx>W_-mx||sy<lo||sy>hi){if(back){const s=x>=0?1:-1;sx=s>0?W_-mx:mx;sy=H_*.42;ang=s>0?-90:90}else{ang=sx<mx?90:sx>W_-mx?-90:0;sx=Math.max(mx,Math.min(W_-mx,sx));sy=Math.max(lo,Math.min(hi,sy))}}
  mark_.hidden=d<130&&!back;mark_.style.transform=`translate(${sx.toFixed(0)}px,${sy.toFixed(0)}px) translate(-50%,-100%)`;mark_.firstChild.style.transform=`rotate(${ang}deg)`;const s=((me.rp||0)+1>=ALL?'결승선 ':'')+Math.round(d/10)+'m';if(mark_.lastChild.textContent!==s)mark_.lastChild.textContent=s}
 function map(d){if(!S.on)return;const p=me.rp||0,g=next(me);for(const i of[Math.min(N-1,p)])for(let j=2;j<G[i].way.length-1;j+=2){const w=G[i].way[j];d.dot(w[0],w[1],1.5,'#ffc21a',{line:0})}G.forEach((q,i)=>{if(q!==g)d.dot(q.x,q.y,2.2,'#4db4ff')});for(const e of order_)if(e!==me&&e.hp>0)d.dot(e.x,e.y,3.6,e===order_[0]?'#ffffff':'#ff6054');d.dot(g.x,g.y,6.5,'#ffc21a',{edge:true,txt:p+1>=ALL?'★':String(secOf(p)+1)})}

 /* ---------- the course as a map ---------- */
 WORLD.add(10,({B,stairs,ss,band,q,cyl,glowing,run})=>({def:{start:[300,LY[0]],flat:true,jumps:[[1990,LY[3]+92,420,1],[1370,LY[3]-88,420,1],[930,LY[3]+88,420,1]],
  h(u,v){const x=u+C,y=v+C,o=Math.abs(y-LY[1]),e=1-ss(70,W,o);let z=0;if(o<W+20){// rolling ground, then the ditch under the bridges: steep at the front, a long way out at the back
     if(x>1560&&x<2010)z+=34*e*Math.max(0,Math.sin((x-1560)/225*Math.PI));if(x>380&&x<780)z+=30*e*Math.max(0,Math.sin((x-380)/200*Math.PI));
     z-=78*(1-ss(W-30,W+4,o))*ss(1510,1465,x)*ss(800,1010,x)}return z},
  make(){const seg=(x,X,y)=>{for(let p=x;p<X-1;p+=240)B(p,y,Math.min(240,X-p),10,30,'rb_')};
   // edges of the track; between two straights the bend stays open
   for(let i=0;i<6;i++){const y=LY[i],E=i%2==0;for(const s of[-1,1]){const n=i+(s<0?1:-1),open=n<0||n>5?null:(s<0?E:!E)?'e':'w';seg(open=='w'?345:110,open=='e'?2055:2290,s<0?y-W-10:y+W);if(open)B(open=='e'?2045:345,s<0?y-W-65:y+W,10,65,30,'rb_')}}
   for(const x of[100,2290])for(let y=85;y<2310;y+=247)B(x,y,10,247,74,'rw_',{c:y/247|0});
   const hurd=(i,x,a,b)=>B(x,LY[i]+a,9,b-a,26,'hu_'),box=(i,x,o,t=40)=>B(x,LY[i]+o,40,40,t,'crate');
   // 1 hurdles
   hurd(0,640,-W,50);hurd(0,760,-50,W);hurd(0,980,-W,40);hurd(0,1100,-40,W);hurd(0,1220,-W,40);for(const[x,o]of[[1420,-110],[1420,10],[1555,-50],[1555,75]])box(0,x,o,o>0?32:48);
   run('y',LY[0]-W,LY[0]+W,1800,12,0,84,'pl_',[[LY[0]-105,LY[0]-45,'gap'],[LY[0]+45,LY[0]+105,'gap']]);B(1802,LY[0]-45,8,90,0,'pl_');
   // 2 bridges over the ditch
   for(const[o,w]of[[-95,44],[-30,60]])for(const[a,b]of o==-30?[[1230,1480],[850,1130]]:[[850,1480]])B(a,LY[1]+o,b-a,w,3,'br_',{lo:-6});box(1,1010,-20,29);
   // 3 containers with boards in between that break
   [0,1,0,1,0,1].forEach((up,k)=>{const x=530+k*225,y=LY[2];B(x,up?y-W:y+W-94,70,94,62,'co_',{c:k});B(x+31,up?y-36:y-44,8,80,58,'panel',{hp:75});});for(const[x,o]of[[650,-10],[1100,20],[1550,-30]])box(2,x,o,40);
   // 4 roofs: stairs up, two gaps with a plank, stairs down
   const y=LY[3];stairs(1800,y-W,150,W*2,'w',0,84,'st_');for(const[a,b]of[[1420,1800],[980,1320],[620,880]])B(a,y-W,b-a,W*2,84,'pl_',{top_:1});stairs(470,y-W,150,W*2,'e',0,84,'st_');
   for(const x of[1320,880]){B(x,y-28,100,56,84,'br_',{lo:75})}for(const[X,s]of[[1325,1],[885,-1]])for(let k=0;k<5;k++)B(X,s>0?y+30+20*k:y-50-20*k,90,20,14*(k+1),'st_');for(const[x,o]of[[1700,-100],[1700,40],[1500,-20],[1230,50],[1230,-90],[1060,-20],[780,-110],[780,50],[690,-20]])B(x,y+o,9,60,84+26,'hu_',{lo:84});
   // 5 turning bars
   for(const[i,x]of SPIN)B(x-13,LY[i]-13,26,26,34,'hb_');for(const x of[845,1255,1650])for(const o of[-W,70])hurd(4,x,o,o+60);
   // 6 tunnel, then the last straight
   const f=LY[5];B(1190,f-W-10,620,W*2+20,118,'tr_',{lo:106});for(const o of[-W-10,W])for(let p=1190;p<1800;p+=155)B(p,f+o,155,10,106,'tw_',{lo:30});for(const[x,o]of[[1700,-90],[1700,50],[1560,-20],[1420,-110],[1420,40],[1290,-40]])box(5,x,o,o>0?32:48);
   for(const[x,a,b]of[[760,-W,10],[640,-10,W],[520,-60,60]])hurd(5,x,a,b)}},
  look:{rb_(b){const l=b.X-b.x>b.Y-b.y,g=b.Z-30;band(0xe9edf2,b,b.z,b.Z,0);band(0xc3cad4,b,b.z,g+7,2);for(let p=l?b.x:b.y,e=l?b.X:b.Y,i=0;p<e-1;p+=20,i++)if(i%2)l?q(0x1b2029,p,b.y-.6,g+13,Math.min(e,p+20),b.Y+.6,g+23):q(0x1b2029,b.x-.6,p,g+13,b.X+.6,Math.min(e,p+20),g+23);else l?q(0xffc21a,p,b.y-.5,g+13,Math.min(e,p+20),b.Y+.5,g+23):q(0xffc21a,b.x-.5,p,g+13,b.X+.5,Math.min(e,p+20),g+23)},
   rw_(b,w){band([0x1f4f8f,0x1b2029][w.c%2],b,b.z,b.Z,0);band(0xe9edf2,b,b.Z-5,b.Z,1);band(glowing(0x58b8ff),b,b.Z-13,b.Z-10,.7);const s=b.cx<C?b.X:b.x-1;for(let k=0;k<4;k++)for(const h of[-1,1]){const m=add(scene,'box',0xffc21a,1,6,26,s+.5,38+h*8,b.y+40+k*56);m.rotation.x=h*.75}},
   hu_(b,w){const v=b.Y-b.y>b.X-b.x,z=w.lo??0;q(0xe9edf2,b.x,b.y,b.Z-13,b.X,b.Y,b.Z);for(let p=b.y,i=0;p<b.Y-1;p+=18,i++)if(i%2)q(0xe2452f,b.x-.5,p,b.Z-13,b.X+.5,Math.min(b.Y,p+18),b.Z+.3);for(const y of[b.y+4,b.Y-8])q(0x1b2029,b.x+2,y,z-3,b.X-2,y+4,b.Z-13),q(0x1b2029,b.x-8,y,z,b.X+8,y+4,z+3)},
   pl_(b,w){band(w.top_?0x39455a:0xd8dde4,b,b.z,b.Z-4,0);band(0xe9edf2,b,b.Z-4,b.Z,1);if(!w.top_){band(0xffc21a,b,b.Z-16,b.Z-8,.6);return}band(glowing(0x58b8ff),b,b.Z-14,b.Z-11,.8);q(0x59647a,b.x+5,b.y+5,b.Z-1,b.X-5,b.Y-5,b.Z+.3);for(const x of[b.x,b.X-7])for(let p=b.y,i=0;p<b.Y-1;p+=20,i++)q(i%2?0x1b2029:0xffc21a,x,p,b.Z-.8,x+7,Math.min(b.Y,p+20),b.Z+.6);for(let p=b.x+30;p<b.X-20;p+=60)for(const y of[b.y-.8,b.Y])q(0x1b2333,p,y,18,p+34,y+.8,56)},
   st_(b){band(0x59647a,b,b.z,b.Z,0);q(0xffc21a,b.x-.5,b.y,b.Z-2.500,b.X+.5,b.Y,b.Z+.3);q(0xc3cad4,b.x+3,b.y+1,b.Z-1,b.X-3,b.Y-1,b.Z+.5)},
   br_(b){const l=b.X-b.x;band(0x2b3444,b,b.z,b.Z-2,0);for(let p=b.x,i=0;p<b.X-2;p+=16,i++)q([0xc9975c,0xb58248][i%2],p,b.y-1,b.Z-2.500,Math.min(b.X,p+14.500),b.Y+1,b.Z);for(const y of[b.y-1.500,b.Y])q(0xffc21a,b.x,y,b.z,b.X,y+1.500,b.Z-1);if(b.z<0)for(let p=b.x+30;p<b.X-20;p+=120){const g=ground(p,b.cy);if(g<b.z-6)q(0x2b3444,p,b.cy-5,g-4,p+10,b.cy+5,b.z)}},
   co_(b,w){const c=[0x1f6fc0,0xe2452f,0xf0b01c][w.c%3];band(c,b,b.z,b.Z,0);for(let p=b.y+5;p<b.Y-4;p+=9)for(const x of[b.x-1,b.X])q(c,x,p,4,x+1,p+4,b.Z-4);for(let p=b.x+5;p<b.X-4;p+=9)for(const y of[b.y-1,b.Y])q(c,p,y,4,p+4,y+1,b.Z-4);band(0x1b2029,b,b.z,4,1.3);band(0x1b2029,b,b.Z-4,b.Z+.3,1.300)},
   hb_(b){cyl(0x1b2029,b.cx,b.cy,-2,4,34);cyl(0xe9edf2,b.cx,b.cy,0,30,12);cyl(glowing(0xffc21a),b.cx,b.cy,30,34,13)},
   tr_(b){band(0x1f2a3c,b,b.z,b.Z,0);band(0xffc21a,b,b.z+3,b.z+6,1);for(let p=b.x+30;p<b.X;p+=70){q(glowing(0x58b8ff),p,b.y+14,b.z-1.500,p+8,b.Y-14,b.z)}},
   tw_(b){band(0x2a3850,b,b.z,b.Z,0);q(0x1b2333,b.x+70,b.y-1,b.z,b.x+78,b.Y+1,b.Z);band(glowing(0x58b8ff),b,b.z+38,b.z+41,.7)}}}));
 /* stands full of people, lamps and a big board around the course */
 function scenery(q,glowing){const r=seeded(63),O=new T.Object3D(),col=new T.Color(),ppl=[],skin=[0xf2c9a4,0xc98f63,0x8d5a3a],wear=[0xffc21a,0x2b86e0,0xe2452f,0xeef1f5,0x4fbf8a,0x8a5fd0];
  for(let s=0;s<4;s++){const P=(a,b,A,B_,z,Z,c)=>{// the same stand on every side
     const t=[[a,-b,A,-B_],[a,M+b,A,M+B_],[-b,a,-B_,A],[M+b,a,M+B_,A]][s],x=Math.min(t[0],t[2]),X=Math.max(t[0],t[2]),y=Math.min(t[1],t[3]),Y=Math.max(t[1],t[3]);return q(c,x,y,z,X,Y,Z)};
   for(let k=0;k<7;k++){P(40,40+k*42,M-40,82+k*42,-6,60+k*26,k%2?0x39455a:0x444f66);for(let p=60;p<M-60;p+=COARSE?44:26)if(r()<.72)ppl.push([s,p+r()*8,58+k*42,60+k*26])}
   P(20,336,M-20,350,-6,330,0x1f2a3c);P(20,300,M-20,350,318,330,0xe9edf2);P(40,298,M-40,300,320,326,glowing(0xffc21a));P(40,38,M-40,40,40,48,glowing(0x58b8ff));
   for(const a of[300,720,1680,2100]){P(a-6,360,a+6,372,-6,560,0xc3cad4);P(a-70,352,a+70,360,520,590,0x1b2029);for(let i=0;i<5;i++)for(let j=0;j<2;j++)P(a-62+i*26,349,a-42+i*26,352,528+j*30,550+j*30,glowing(0xfff6df))}}
  const mk=(g,n)=>{const m=new T.InstancedMesh(g,new T.MeshLambertMaterial({color:0xffffff}),n);m.frustumCulled=false;m.userData.keep=m.userData.baked=true;scene.add(m);return m},A=mk(new T.BoxGeometry(14,20,11),ppl.length),H=mk(new T.SphereGeometry(6.500,8,6),ppl.length);
  ppl.forEach(([s,a,b,z],i)=>{const[x,y]=[[a,-b],[a,M+b],[-b,a],[M+b,a]][s];O.rotation.set(0,s>1?Math.PI/2:0,0);O.position.set(x,z+10,y);O.updateMatrix();A.setMatrixAt(i,O.matrix);A.setColorAt(i,col.set(wear[r()*6|0]));O.position.y=z+26;O.updateMatrix();H.setMatrixAt(i,O.matrix);H.setColorAt(i,col.set(skin[r()*3|0]))});
  // lamps on the grass between the straights
  for(let i=0;i<5;i++)for(let x=480;x<2000;x+=300){const y=(LY[i]+LY[i+1])/2;q(0xc3cad4,x-2,y-2,-2,x+2,y+2,150);q(0x1b2029,x-14,y-5,148,x+14,y+5,153);q(glowing(0xfff0c8),x-12,y-4,146,x+12,y+4,148)}
  const c=document.createElement('canvas');c.width=1024;c.height=256;const x=c.getContext('2d');x.fillStyle='#0d1118';x.fillRect(0,0,1024,256);x.fillStyle='#ffc21a';x.fillRect(0,0,1024,12);x.fillRect(0,244,1024,12);x.font='400 150px "Black Han Sans",system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText('데드',300,136);x.fillStyle='#fff';x.fillText('서킷',660,136);
  const t=new T.CanvasTexture(c);for(const[X,Y,a]of[[C,-372,0],[C,M+372,Math.PI],[-372,C,Math.PI/2],[M+372,C,-Math.PI/2]]){const m=new T.Mesh(new T.PlaneGeometry(760,190),new T.MeshBasicMaterial({map:t,fog:false}));m.position.set(X,440,Y);m.rotation.y=a;m.userData.keep=m.userData.baked=true;scene.add(m)}}
 function floor(x){const r=seeded(29);x.fillStyle='#3f6b4a';x.fillRect(0,0,M,M);for(let k=0;k<24;k++){x.fillStyle=k%2?'#44724f':'#3b6546';x.fillRect(k*100,0,100,M)}
  const road=(a,b,w,h)=>{x.fillStyle='#4a5160';x.fillRect(a,b,w,h)};LY.forEach((y,i)=>{road(110,y-W,M-220,W*2);if(i<5)road(i%2?110:2055,LY[i+1]+W-2,235,LY[i]-LY[i+1]-W*2+4)});
  for(let k=0;k<5200;k++){x.fillStyle=k%2?'#565e6e50':'#3d435050';const y=LY[k%6]+(r()-.5)*W*2;x.fillRect(110+r()*(M-220),y,3+r()*9,2+r()*3)}
  LY.forEach((y,i)=>{const d=dirOf(i),a=i%2?345:120,b=i%2?2280:2045;x.fillStyle='#eef1f5';x.fillRect(a,y-W+9,b-a,5);x.fillRect(a,y+W-14,b-a,5);x.fillStyle='#ffffff70';for(let p=400;p<2010;p+=90)for(const o of[-43,43])x.fillRect(p,y+o-2,44,4);
   x.save();x.translate(i%2?2000:i?440:520,y);x.scale(d>0?1:-1,1);x.rotate(Math.PI/2);if(d<0)x.scale(-1,1);x.fillStyle='#ffc21a';x.font='400 130px "Black Han Sans",system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText(i+1,0,0);x.restore();
   if(i<5){const X=i%2?120:2280,s=i%2?1:-1;for(let k=0;k<20;k++){x.fillStyle=k%2?'#e2452f':'#eef1f5';x.fillRect(Math.min(X,X+s*16),LY[i+1]-W+k*32.500,16,32.500)}}});
  for(const X of[420,330])for(let i=0;i<4;i++)for(let j=0;j<20;j++){x.fillStyle=(i+j)%2?'#11151c':'#f6f8fb';x.fillRect(X-26+i*13,(X==420?LY[0]:LY[5])-W+j*13,13,13)}
  x.strokeStyle='#eef1f5';x.lineWidth=4;for(let k=0;k<5;k++)for(const o of[-60,0,60]){x.strokeRect(150+k*46,LY[0]+o-20,30,40)}x.fillStyle='#6b5a48';x.fillRect(1000,LY[1]-W+14,470,W*2-28);for(let k=0;k<700;k++){x.fillStyle=['#7a6854','#5c4c3c'][k%2];x.fillRect(1000+r()*465,LY[1]+(r()-.5)*(W*2-34),3+r()*7,2+r()*5)}}
 return Object.assign(S,{start,place,died,win,peer,pace,calm,goal,tick,build,draw,map,prog,label:e=>(e.rp||0)>=ALL?'완주':Math.floor(prog(e)/ALL*100)+'%',scenery,floor,fast,N,ALL,SAFE,dbg:{get G(){return G},get order(){return order_},get rank(){return rank}}})})();
