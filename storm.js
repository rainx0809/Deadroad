/* The second boss battle: a machine dragon above the sky fortress (map 7 in world.js). It answers to the same calls as the
   scrap titan in boss.js, and RAID hands each call to the boss of the arena that is loaded. It fights from the air: it circles,
   dives across the floor, breathes lightning in fans, blows people off the edge and lands to strike, which is the time to shoot.
   Thinking happens on the running device only; attacks are judged by every device for its own player. */
(()=>{
 if(!RAID||!HORDE.api||!WORLD)return;
 const A=RAID,H=HORDE.api,C=M/2,BIG=4.6,TA=Math.PI*2,ENT=2.4,FLY=118,NAME='천공 뇌룡',{flat,weld,met,shMat}=A.lib,rnd=n=>Math.random()*n,CY=0x5fe0ff,VI=0xa07aff;
 const df=()=>HORDE.coop?HORDE.diff:save.diff||'easy',of=o=>o[df()]??o.easy,DFH={easy:.8,norm:1.15,hard:1.5};
 const HIT={easy:.85,norm:1.3,hard:1.7},REST={easy:{rest:3.5,heal:6,cap:75},norm:{rest:5,heal:4,cap:50},hard:{rest:6,heal:3,cap:35}},PACE={easy:1.15,norm:1,hard:.88},WAIT={easy:1,norm:.75,hard:.6},DOWN={easy:1,norm:.8,hard:.65};
 const ISL=[[510,0,0],[0,510,60],[-510,0,0],[0,-510,60]],RODS=[[165,165],[-165,165],[-165,-165],[165,-165],[575,0],[0,575],[-575,0],[0,-575]];
 let shocks=[],bolts=[],tws=[],gust=null,hot=null,wreck=null,landed=false,lastHp=0,xp=0,sec=0,raged=false,paid=false,safe=null,skin=null,sea=null,flash=0,thunder=3,fellT=0;
 const G=()=>all.filter(e=>e.zb=='gen'&&e.hp>0),boss=()=>all.find(e=>e.zb=='titan'&&e.hp>0),shield=()=>G().length>0,alive=()=>me.hp>0,by=zi=>all.find(e=>e.zi===zi)||ghost;
 const turn=(e,a,k)=>{e.a+=Math.atan2(Math.sin(a-e.a),Math.cos(a-e.a))*Math.min(1,k)},ban_=(a,b,c)=>FUN.ban(a,b,c),void_=(x,y)=>ground(x,y)<-55,down=h=>h.stun>0||!!h.fs;
 const make=(zi,ki,hp,mhp)=>{const q=A.make(zi,ki,hp,mhp);return ki==8?{...q,name:NAME,z:900,oa:0,od:1,grd:0}:{...q,name:'폭풍핵'}},ghost=make(0,8,1,1);
 const roar=(e,k=1)=>{if(SND&&SND.ok){SND.play('ow_M',{x:e.x,y:e.y,z:120,r:1700,v:k,rate:.36,var:.05});SND.play('ow_F',{x:e.x,y:e.y,z:120,r:1700,v:k*.6,rate:.3,var:.05})}};
 /* ---------- hits ---------- */
 const mul=h=>h.zb!='titan'?1:shield()||h.age_<ENT?0:down(h)?1.5:h.z<14?1.2:1;
 // the storm core under the chest, open from every side
 function core(h,s){const c=Math.cos(h.a),n=Math.sin(h.a),l=Math.hypot(s.vx,s.vy,s.vz)||1,q=[h.x+c*38-s.x,h.y+n*38-s.y,(h.z||0)+(down(h)?40:56)-s.z],k=(q[0]*s.vx+q[1]*s.vy+q[2]*s.vz)/l;return k>-30&&k<60&&Math.hypot(q[0]-s.vx/l*k,q[1]-s.vy/l*k,q[2]-s.vz/l*k)<25}
 function body(h,s){const c=Math.cos(h.a),n=Math.sin(h.a),x=s.x-h.x,y=s.y-h.y,f=x*c+y*n,g=Math.abs(y*c-x*n),z=s.z-h.z,fl=h.z>14;
  return Math.abs(f)<78&&g<44&&z>8&&z<128||f>=78&&f<160&&g<28&&z>40&&z<165||f<=-78&&f>-215&&g<22&&z>20&&z<105||fl&&g<185&&Math.abs(f)<48&&z>45&&z<150}
 // is there a lightning rod between the two points?
 function hid(x,y,X,Y){const d=D(X-x,Y-y),n=Math.ceil(d/8);for(let i=2;i<n-1;i++){const k=i/n;if(near_(x+(X-x)*k,y+(Y-y)*k,2,w=>w.m=='rod'))return true}return false}
 /* ---------- thinking ---------- */
 const PLAN={1:['lt','cn','ld','dv','tw','cn','ld','lt'],2:['dv','gs','ld','cn','ov','ld','tw','lt'],3:['cn','ld','ov','dv','gs','ld','lt','tw']},AIRL=['lt','cn','tw','lt','cn'];
 const COMBO={dv:[[],['dv'],['dv'],['dv','ld']],cn:[[],[],['lt'],['cn','lt']],lt:[[],[],['dv'],['dv','cn']],tw:[[],['lt'],['cn'],['dv','cn']],ld:[[],[],[],['lt']]};
 const rage=e=>HORDE.wave>2&&!shield()&&e.hp<e.mhp/6;
 function go(e,X,Y,Z,v,dt){const dx=X-e.x,dy=Y-e.y,d=D(dx,dy),k=Math.min(d,v*dt)/(d||1);e.x+=dx*k;e.y+=dy*k;e.z+=(Z-e.z)*Math.min(1,dt*3);return d}
 function brain(e,dt){e.vz=0;if(e.zb=='gen')return;e.age_+=dt;const w=Math.min(3,HORDE.wave)||1;
  if(e.age_<ENT){const k=e.age_/ENT,a=k*5.2-1.2,r=60+760*(1-k);e.x=C+Math.cos(a)*r;e.y=C+Math.sin(a)*r;e.z=FLY+780*(1-k)*(1-k);e.a=a+2.1;return}
  const l=H.players();let u=null,b=1e9;for(const p of l){const d=D(p.x-e.x,p.y-e.y);if(d<b){b=d;u=p}}if(!u)return;const face=Math.atan2(u.y-e.y,u.x-e.x),slow=FUN.pace?Math.max(.6,FUN.pace(e)):1;
  if(e.stun>0){e.stun-=dt;e.grd=0;const d=D(e.x-C,e.y-C);if(d>110){e.x+=(C-e.x)/d*260*dt;e.y+=(C-e.y)/d*260*dt}e.z=Math.max(0,e.z-520*dt);return}
  if(e.dash>0){e.dash-=dt;e.x+=Math.cos(e.a)*950*dt;e.y+=Math.sin(e.a)*950*dt;e.z+=((e.dash>.3?16:FLY)-e.z)*Math.min(1,dt*7);for(const p of l)if(!e.hitme.includes(p)&&D(p.x-e.x,p.y-e.y)<92&&(p.z||0)<150){e.hitme.push(p);H.hit(e,p,31,430)}
   if(e.dash<=0){e.oa=Math.atan2(e.y-C,e.x-C);e.next=e.chain&&e.chain.length?.35:1.3*of(WAIT)}return}
  if(e.cast>0){e.cast-=dt;if(e.act_=='ld'){const k=Math.max(0,e.cast/e.c0);go(e,e.tx,e.ty,k>.35?FLY+70:0,k>.35?430:900,dt);if(k<=.35)e.z=Math.max(0,Math.min(e.z,(k/.35)*(FLY+70)));turn(e,face,dt*2);if(e.cast<=0){e.z=0;e.grd=of({easy:4.2,norm:3.4,hard:2.8});e.tl=false}}
   else{e.z+=((e.act_=='dv'?70:FLY)-e.z)*Math.min(1,dt*3);if(e.track)turn(e,face,dt*2);if(e.cast<=0&&e.act_=='dv'){e.dash=1.15;e.hitme=[]}}return}
  // on the ground it is open to fire, and it sweeps its tail when someone comes close
  if(e.grd>0){e.grd-=dt;e.z=0;turn(e,face,dt*1.6);if(!e.tl&&e.grd<of({easy:2.2,norm:2.4,hard:2.2})&&b<250){e.tl=true;H.warn({act:'tl',zi:e.zi,x:e.x,y:e.y,r:190,T:.95*of(PACE)})}if(e.grd<=0){e.oa=Math.atan2(e.y-C,e.x-C);e.next=Math.max(e.next,.9)}return}
  if(shield()){go(e,C,C,FLY+70,190,dt);turn(e,face,dt*1.5)}
  else{e.oa+=e.od*dt*.42*slow;go(e,C+Math.cos(e.oa)*430,C+Math.sin(e.oa)*430,FLY,250*slow,dt);turn(e,face,dt*2.4)}
  if((e.next-=dt)>0)return;const L=shield()?AIRL:PLAN[w];let k;if(e.chain&&e.chain.length)k=e.chain.shift();else{k=L[e.seq++%L.length];e.chain=shield()?[]:[...((COMBO[k]||[])[w-1+(df()=='hard'?1:0)]||[])];if(rnd(1)<.3)e.od*=-1}attack(e,k,u,l,w)}
 function attack(e,k,u,l,w){const F=[1,1,.92,.84][w]*of(PACE)*(rage(e)?.85:1),W=q=>H.warn({zi:e.zi,...q}),v=of({easy:0,norm:.35,hard:.45}),ux=u.x+(u.mx||0)*v,uy=u.y+(u.my||0)*v;e.act_=k;e.track=false;e.next=(e.chain&&e.chain.length?.25:[0,1.6,1.35,1][w]*of(WAIT))*(rage(e)?.6:1);
  if(k=='lt'){e.cast=1;e.track=true;const n=of({easy:3,norm:5,hard:7})+w*2+l.length;for(let i=0;i<n;i++){const o=l[i%l.length],f=i<l.length,g=!f&&i<l.length*2;let x=o.x,y=o.y;for(let t=0;t<12&&!f;t++){const a=rnd(TA),r=80+rnd(260);x=o.x+(g&&!t?(o.mx||0)*.9:Math.cos(a)*r);y=o.y+(g&&!t?(o.my||0)*.9:Math.sin(a)*r);if(!void_(x,y))break}if(!void_(x,y))W({act:'lt',x,y,r:78,T:Math.max(.9,1.2*F)+i*.13})}}
  if(k=='cn'){const a=Math.atan2(uy-e.y,ux-e.x),n=of({easy:3,norm:4,hard:5}),g=.8*F;e.a=a;e.cast=1.15*F+(n-1)*g+.35;const O=[0,.62,-.62,0,.62],s=rnd(1)<.5?-1:1;for(let i=0;i<n;i++)W({act:'cn',x:e.x,y:e.y,a:a+O[i]*s,r:.3,T:Math.min(3.9,1.15*F+i*g)})}
  if(k=='dv'){const a=Math.atan2(uy-e.y,ux-e.x);e.a=a;e.cast=1.25*F;W({act:'dv',x:e.x,y:e.y,a,T:1.25*F})}
  if(k=='ld'){const d=D(ux-C,uy-C),q=Math.min(1,95/(d||1));e.tx=C+(ux-C)*q;e.ty=C+(uy-C)*q;e.c0=e.cast=1.55*F;W({act:'ld',x:e.tx,y:e.ty,r:185,T:1.55*F})}
  if(k=='tw'){e.cast=.9;const n=of({easy:2,norm:3,hard:4})+w-1;for(let i=0;i<n;i++){const a=i/n*TA+rnd(1),r=i%2?200:430,x=C+Math.cos(a)*r,y=C+Math.sin(a)*r;W({act:'tw',x,y,r:52,a:rnd(TA),T:1.3*F})}}
  if(k=='gs'){e.a=Math.atan2(C-e.y,C-e.x);e.cast=1.4*F+2.7;W({act:'gs',x:e.x,y:e.y,a:e.a,T:1.4*F})}
  if(k=='ov'){e.cast=4.4;W({act:'ov',x:C,y:C,r:1+(rnd(2)|0),T:of({easy:3.9,norm:3.5,hard:3.1})})}}
 function step(e,w){if(!e)return false;const g=e.mhp*(3-w)/3;if(shield()||e.age_<ENT)e.hp=Math.max(e.hp,e.keep||1);else if(w<3&&e.hp<=g+.5){e.hp=e.keep=g;e.grd=0;e.chain=[];return true}e.keep=e.hp;return false}
 function gens(size,d,w,next){for(const[u,v,z]of ISL){const hp=Math.round(300*(DFH[d]||1)*(1+.5*(size-1))*(w>2?1.25:1)),g=make(next(),9,hp,hp);g.x=C+u;g.y=C+v;g.z=z;all.push(g)}}
 /* ---------- marks: laid over the terrain, so they fit the bridges and the high islands ---------- */
 const top_=(x,y)=>{const g=ground(Math.max(1,Math.min(M-1,x)),Math.max(1,Math.min(M-1,y)));return g<-55?-400:g+3};
 function drape(n,m,f,mt){const P=[],I=[],h=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const[x,y]=f(i/n,j/m),z=top_(x,y);P.push(x,z<-300?0:z,y);h.push(z>-300)}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;if(h[a]&&h[b]&&h[c]&&h[d])I.push(a,c,b,b,c,d)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);const q=new T.Mesh(g,mt);q.frustumCulled=false;q.renderOrder=2;q.userData.keep=q.userData.baked=true;return q}
 function mark(q){const e=all.find(e=>e.zi===q.zi);if(e&&q.act!='tw'){if(q.act!='lt'&&q.act!='cn'||!e.an||e.an.k!=q.act||e.an.t>.4)e.an={k:q.act,t:0,T:q.T};if(!(e.cry>performance.now())){e.cry=performance.now()+1900;roar(e,.8)}}
  const c=Math.cos(q.a||0),s=Math.sin(q.a||0),at=(f,g)=>[q.x+c*f-s*g,q.y+s*f+c*g];
  if(q.act=='cn'){const g=new T.Group(),mt=flat(0xff4a5a,.1),l=drape(26,8,(i,j)=>{const a=q.a+(j*2-1)*q.r,r=70+i*640;return[q.x+Math.cos(a)*r,q.y+Math.sin(a)*r]},mt);g.add(l);q.grow=k=>{mt.opacity=q.t<.8?.18+.5*(1-q.t/.8):.07};if(!(cnT>performance.now())){cnT=performance.now()+9000;ban_('뇌전 숨결!','부채꼴 사이로 피하거나 피뢰침 뒤로 숨으세요','bad')}return g}
  if(q.act=='dv'){const g=new T.Group(),mt=flat(0xff4a5a,.2),l=drape(48,4,(i,j)=>at(40+i*1090,(j*2-1)*78),mt),m2=flat(0xffd0a0,.6);g.add(l);for(const o of[-80,80])g.add(drape(48,1,(i,j)=>at(40+i*1090,o+(j-.5)*7),m2));q.grow=k=>{mt.opacity=.16+.4*k*(.75+.25*Math.sin(k*50))};return g}
  if(q.act=='gs'){ban_('돌풍!','바람을 거슬러 달리거나 피뢰침 뒤로 숨으세요','bad');return new T.Group()}
  if(q.act=='ov'){const set=RODS.slice(q.r>1.5?4:0,q.r>1.5?8:4);hot={t:-q.T,T:q.T,set,hit:false};ban_('대폭풍!','초록빛 피뢰침 곁으로 모이세요','bad');const g=new T.Group(),mt=flat(0x18ff38,.5),m2=flat(0x18ff38,.2);for(const[u,v]of set){g.add(drape(40,2,(i,j)=>{const a=i*TA,r=88+j*8;return[C+u+Math.cos(a)*r,C+v+Math.sin(a)*r]},mt));const p=new T.Mesh(new T.CylinderGeometry(92,92,320,40,1,true),m2);p.position.set(C+u,ground(C+u,C+v)+160,C+v);p.userData.keep=p.userData.baked=true;g.add(p)}q.grow=k=>{mt.opacity=.55+.3*Math.sin(k*40);m2.opacity=.1+.07*Math.sin(k*40)};return g}
  return null}
 let cnT=0;
 // a jagged flash between two heights, or along the floor when given an end point
 function bolt(x,y,z0,z1,w=7,X=x,Y=y){const n=Math.max(6,Math.ceil(D(X-x,Y-y,z1-z0)/40)),P=[],pt=[];for(let i=0;i<=n;i++){const k=i/n,j=i&&i<n?1:0;pt.push(V(x+(X-x)*k+rs(44)*j,z0+(z1-z0)*k+rs(z0==z1?20:12)*j,y+(Y-y)*k+rs(44)*j))}
  for(let i=0;i<n;i++)for(const[a,b]of[[w,0],[0,w]]){const p=pt[i],q=pt[i+1],u=z0==z1?[V(0,a,0).add(V(b,0,b))]:[V(a,0,b)];const o=u[0].multiplyScalar(.5),A_=p.clone().sub(o),B_=p.clone().add(o),C_=q.clone().sub(o),E_=q.clone().add(o);for(const v of[A_,B_,C_,C_,B_,E_])P.push(v.x,v.y,v.z)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));const m=new T.Mesh(g,flat(0xd8f4ff,1));m.frustumCulled=false;m.userData.keep=m.userData.baked=true;scene.add(m);bolts.push({m,t:.26})}
 const snd=(k,o)=>{if(SND&&SND.ok)SND.play(k,o)},boomAt=(x,y,v=1)=>{sound('g',x,y);snd('wh',{x,y,z:0,r:1200,v:.5*v,rate:2,var:.3})};
 const hurt=(q,d,r,p,h=75)=>{if(alive()&&D(me.x-q.x,me.y-q.y)<r&&me.z-(q.gz||0)<h&&me.z-(q.gz||0)>-60){H.bite(by(q.zi),d);if(p)H.push_({x:q.x,y:q.y},p);return true}};
 const ACT={
  lt(q){const z=ground(q.x,q.y);bolt(q.x,q.y,z+760,z,9);bolt(q.x,q.y,z+300,z,4);H.burst(q.x,q.y,q.r,CY);boomAt(q.x,q.y);flash=Math.max(flash,.5);for(let i=0;i<9;i++){const a=rnd(TA);chips.put(q.x,z+6,q.y,Math.cos(a)*rnd(170),120+rnd(200),Math.sin(a)*rnd(170),3,.6,.6,i%2?0xbdf2ff:0x59627a,1,420)}hurt(q,21,q.r,0)},
  cn(q){const n=5;for(let i=0;i<n;i++){const a=q.a+(i/(n-1)*2-1)*q.r*.85;let L=690;for(let k=80;k<690;k+=12)if(near_(q.x+Math.cos(a)*k,q.y+Math.sin(a)*k,2,w=>w.m=='rod')){L=k;break}bolt(q.x+Math.cos(a)*70,q.y+Math.sin(a)*70,130,Math.max(4,top_(q.x+Math.cos(a)*L,q.y+Math.sin(a)*L)),8,q.x+Math.cos(a)*L,q.y+Math.sin(a)*L);for(let k=0;k<4;k++){const r=150+rnd(480);if(r<L)glow.put(q.x+Math.cos(a)*r,20+rnd(40),q.y+Math.sin(a)*r,rs(50),40,rs(50),50,8,.35,i%2?CY:VI,.8)}}
   const e=all.find(e=>e.zi===q.zi);if(e&&e.an)e.an={k:'cn',t:0,T:.8,s:1};snd('wh',{x:q.x,y:q.y,z:90,r:1500,v:.9,rate:1.5,var:.15});sound('b',q.x,q.y);shake(.35);flash=Math.max(flash,.4);
   if(alive()){const dx=me.x-q.x,dy=me.y-q.y,d=D(dx,dy),a=Math.atan2(dy,dx)-q.a;if(d<700&&Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))<q.r&&!hid(q.x,q.y,me.x,me.y))H.bite(by(q.zi),25)}},
  dv(q){const e=all.find(e=>e.zi===q.zi);if(e)e.an={k:'dive',t:0,T:1.1};snd('wh',{x:q.x,y:q.y,z:60,r:1800,v:1,rate:.7});shake(.4)},
  ld(q){q.gz=0;H.burst(q.x,q.y,q.r,CY);boomAt(q.x,q.y);sound('land',q.x,q.y);shake(1);ring(q.x,q.y);for(let i=0;i<4;i++)bolt(q.x,q.y,6,6,5,q.x+Math.cos(i*1.57+.5)*190,q.y+Math.sin(i*1.57+.5)*190);const e=all.find(e=>e.zi===q.zi);if(e)e.an={k:'land',t:0,T:.5};hurt(q,32,q.r,400)},
  tl(q){q.gz=0;snd('wh',{x:q.x,y:q.y,z:40,r:900,v:1,rate:.8});shake(.4);const e=all.find(e=>e.zi===q.zi);if(e)e.an={k:'spin',t:0,T:.55};hurt(q,26,q.r,430,60)},
  tw(q){if(tws.length>9)return;const g=new T.Group(),m=new T.Mesh(new T.CylinderGeometry(62,14,210,26,8,true),twM());m.position.y=105;g.add(m);const n=new T.Mesh(new T.CylinderGeometry(34,8,170,20,6,true),twM());n.position.y=85;g.add(n);g.traverse(o=>{o.userData.keep=o.userData.baked=true;o.frustumCulled=false});scene.add(g);tws.push({x:q.x,y:q.y,a:q.a,t:0,g,hit:0,zi:q.zi})},
  gs(q){gust={x:q.x,y:q.y,a:q.a,t:0,T:2.6};snd('wh',{x:q.x,y:q.y,z:90,r:2200,v:1,rate:.45});shake(.5)},
  ov(){if(hot)hot.t=0;shake(1);flash=1;boomAt(me.x,me.y);for(const[u,v]of RODS)bolt(C+u,C+v,900,ground(C+u,C+v)+200,12);for(let i=0;i<10;i++){const a=rnd(TA),r=rnd(560),x=C+Math.cos(a)*r,y=C+Math.sin(a)*r;if(!void_(x,y))bolt(x,y,700,ground(x,y),7)}}};
 function ring(x,y){const m=new T.Mesh(new T.TorusGeometry(1,.045,6,56),flat(0x9af0ff,.95)),w=new T.Mesh(new T.CylinderGeometry(1,1,1,56,1,true),flat(CY,.35));m.rotation.x=Math.PI/2;for(const k of[m,w]){k.userData.keep=k.userData.baked=true;scene.add(k)}shocks.push({x,y,r:30,m,w,hit:false})}
 let twm=null;const twM=()=>twm&&twm.ok||(twm={ok:new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;vec3 p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'varying vec2 u;uniform float t;void main(){float a=u.x*6.283*2.+u.y*7.-t*9.;float s=pow(.5+.5*sin(a),2.)+.6*pow(.5+.5*sin(a*2.3+u.y*11.+1.),4.);float f=smoothstep(0.,.12,u.y)*smoothstep(1.,.7,u.y);gl_FragColor=vec4(mix(vec3(.45,.85,1.),vec3(.75,.6,1.),u.y)*s,s*f*.55);}'})}).ok;
 /* ---------- every device, every frame ---------- */
 const drop_=m=>{scene.remove(m);m.geometry.dispose();m.material.dispose()};
 function tick(dt){const e=boss();sec+=HORDE.st=='fight'&&e?dt:0;A.lib.hideTitle(dt);document.body.classList.toggle('raidsh',!!e&&shield());
  if(e){if(e.pup)e.age_=(e.age_||0)+dt;if(!landed&&(e.pup?e.z<FLY+30&&e.age_>.4:e.age_>=ENT)){landed=true;e.age_=Math.max(e.age_,ENT);e.next=Math.max(e.next,2);shake(.9);A.lib.title(NAME);roar(e,1);flash=1;for(let i=0;i<6;i++)bolt(e.x+rs(500),e.y+rs(500),900,-60,10)}
   if(e.an){e.an.t+=dt;if(e.an.t>e.an.T+(e.an.k=='gs'?2.7:e.an.k=='ov'?1:.6))e.an=null}
   if(lastHp>e.hp){xp+=(lastHp-e.hp)/e.mhp*300;if(xp>4){FUN.gain(xp);xp=0}}lastHp=e.hp;
   if(!raged&&rage(e)){raged=true;ban_('폭풍핵 과부하!','공격이 더 빨라집니다. 끝까지 버티세요','bad');roar(e);shake(.8)}
   if(alive()&&landed&&e.z<20){const d=D(me.x-e.x,me.y-e.y);if(d<58&&me.z<110){const a=Math.atan2(me.y-e.y,me.x-e.x)||0;move(me,Math.cos(a)*Math.min(58-d,340*dt),Math.sin(a)*Math.min(58-d,340*dt))}}}
  fall(dt);
  if((thunder-=dt)<0){thunder=5+rnd(7);flash=Math.max(flash,.35);const a=rnd(TA),r=1100+rnd(700);bolt(C+Math.cos(a)*r,C+Math.sin(a)*r,900,-120,14);snd('wh',{v:.16,rate:.5})}
  flash=Math.max(0,flash-dt*2.2);if(sea)sea.material.uniforms.k.value=flash;
  bolts=bolts.filter(b=>{b.t-=dt;b.m.material.opacity=Math.max(0,b.t/.26)*(rnd(1)<.8?1:.4);if(b.t<=0){drop_(b.m);return false}return true});
  shocks=shocks.filter(s=>{const r0=s.r;s.r+=330*dt;const k=1-s.r/420;s.m.position.set(s.x,5,s.y);s.m.scale.set(s.r,s.r,s.r*.5+40);s.w.position.set(s.x,14,s.y);s.w.scale.set(s.r,26,s.r);s.m.material.opacity=Math.min(1,k*2);s.w.material.opacity=.38*Math.min(1,k*2);
   if(alive()&&!s.hit&&Math.abs(ground(me.x,me.y))<34){const d=D(me.x-s.x,me.y-s.y);if(d>r0-12&&d<s.r+12){s.hit=true;if(me.z-ground(me.x,me.y)<22&&!me.vz){H.bite(by(0),16);H.push_({x:s.x,y:s.y},240)}else ban_('충격파 회피!','','r1')}}
   if(k<=0){drop_(s.m);drop_(s.w);return false}return true});
  if(twm)twm.ok.uniforms.t.value+=dt;
  tws=tws.filter(q=>{q.t+=dt;q.a+=Math.sin(q.t*.9+q.x)*dt*.8;let X=q.x+Math.cos(q.a)*92*dt,Y=q.y+Math.sin(q.a)*92*dt;const r=D(X-C,Y-C);if(r>560)q.a=Math.atan2(C-Y,C-X)+.5;q.x=X;q.y=Y;const z=void_(X,Y)?-10:ground(X,Y),k=Math.min(1,q.t*2,(9-q.t)*2);q.z=(q.z??z)+(z-(q.z??z))*Math.min(1,dt*5);q.g.position.set(X,q.z,Y);q.g.scale.set(k,k,k);if(rnd(1)<dt*18)smoke.put(X+rs(40),q.z+10,Y+rs(40),rs(120),70+rnd(80),rs(120),10,40,.8,0xb8c4e6,.4,0,2);
   if((q.hit-=dt)<=0&&alive()&&D(me.x-X,me.y-Y)<44&&me.z-q.z<150){q.hit=1.3;H.bite(by(q.zi),13);me.vz=400;const a=Math.atan2(C-me.y,C-me.x);me.mx=Math.cos(a)*170;me.my=Math.sin(a)*170;snd('wh',{v:.6,rate:.9})}
   if(q.t>9){scene.remove(q.g);q.g.traverse(o=>o.geometry&&o.geometry.dispose());return false}return true});
  if(gust)blow(dt);if(hot)heat(dt);if(wreck)ruin(dt)}
 // into the clouds: a hit, and back to where one last stood safely
 function fall(dt){for(const o of all){if(!o.zb||o.pup||o.zb=='titan'||o.zb=='gen')continue;if(o.z<-60){const a=rnd(TA);Object.assign(o,{x:C+Math.cos(a)*120,y:C+Math.sin(a)*120,z:0,vz:0,wp:null})}}
  fellT-=dt;if(!alive())return;const g=ground(me.x,me.y);if(me.vz==0&&g>-5&&me.z-g<60&&[[46,0],[-46,0],[0,46],[0,-46]].every(([a,b])=>ground(me.x+a,me.y+b)>-5)&&!blocked(me.x,me.y,22,me.z))safe=[me.x,me.y,me.z];
  if(me.z<-75||me.z<-50&&me.vz==0){const[x,y,z]=safe||[C+30,C+170,0];for(let i=0;i<10;i++)smoke.put(me.x+rs(50),-70,me.y+rs(50),rs(80),90,rs(80),20,70,.9,0xd8def4,.7,0,2);Object.assign(me,{x,y,z,vz:0,mx:0,my:0});slideT=0;H.bite(by(0),of({easy:16,norm:17,hard:18}));ban_('추락!','구름 아래로 떨어지면 체력을 잃어요','bad');snd('wh',{v:.7,rate:.7})}}
 function blow(dt){gust.t+=dt;const k=Math.min(1,gust.t*3,(gust.T-gust.t)*3),c=Math.cos(gust.a),s=Math.sin(gust.a);for(let i=0;i<(COARSE?2:4);i++){const f=rnd(900),g=rs(900);glow.put(gust.x+c*f-s*g,20+rnd(130),gust.y+s*f+c*g,c*900,rs(20),s*900,16,5,.45,0xcfeaff,.6)}
  if(rnd(1)<dt*16)smoke.put(gust.x+c*60+rs(300),20+rnd(80),gust.y+s*60+rs(300),c*520,20,s*520,20,60,1,0xc8d2ee,.35,0,1);
  if(alive()&&!hid(gust.x,gust.y,me.x,me.y)){const v=of({easy:135,norm:175,hard:195})*k*(duck?.7:1)*dt;move(me,c*v,s*v)}if(gust.t>gust.T)gust=null}
 function heat(dt){hot.t+=dt;const k=hot.t<0?Math.pow(1+hot.t/hot.T,1.5)*.7:hot.t<.7?1:Math.max(0,1-(hot.t-.7)/.5);if(skin){skin.material.uniforms.k.value=k;skin.visible=k>.01;hot.set.forEach((p,i)=>skin.material.uniforms.s.value[i].set(C+p[0],C+p[1]))}
  if(hot.t<0&&rnd(1)<dt*9*k){const a=rnd(TA),r=rnd(560),x=C+Math.cos(a)*r,y=C+Math.sin(a)*r;if(!void_(x,y))bolt(x,y,ground(x,y)+8,ground(x,y)+8,3,x+rs(160),y+rs(160))}
  if(hot.t>=0&&hot.t<.5&&!hot.hit&&alive()){hot.hit=true;if(!hot.set.some(p=>D(me.x-C-p[0],me.y-C-p[1])<96)){H.bite(by(0),44);me.vz=200}else ban_('대폭풍 회피!','','r1')}
  if(hot.t>1.2){hot=null;if(skin)skin.visible=false}}
 /* ---------- stages ---------- */
 function announce(w){if(w==1){landed=false;sound('go');return}H.supply(of({easy:30,norm:25,hard:15}));ban_(w==2?'2단계 · 폭풍 장막':'3단계 · 뇌신','네 섬의 폭풍핵을 부수면 뇌룡이 추락합니다','bad');shake(.7);const e=boss();if(e){roar(e);glow.put(e.x,e.z+80,e.y,0,0,0,330,60,.6,CY,.9)}}
 function broke(e){if(e.zb!='gen')return;H.burst(e.x,e.y,110,0x5ac8ff);sound('g',e.x,e.y);const n=G().length;if(n){ban_('폭풍핵 파괴',`${n}개 남았습니다`,'r1');return}
  const b=boss();if(b){if(!b.pup){b.stun=6*of(DOWN);b.chain=[];b.cast=b.dash=b.grd=0;b.next=1.5;b.seq=0}b.an=null;for(let i=0;i<8;i++)bolt(b.x+rs(200),b.y+rs(200),b.z+500,b.z+60,8);ban_('뇌룡 추락!','가슴 아래의 폭풍핵을 집중 공격하세요','r2');shake(.9);roar(b)}}
 function dead(e){clear();wreck={v:view(e),t:0,n:0,x:e.x,y:e.y,z:e.z||0,a:e.a};scene.add(wreck.v);lastHp=0;sound('g',e.x,e.y);roar(e)}
 function win(){if(paid)return;paid=true;apply(v=>{v.bossw=(v.bossw||0)+1;const k=HORDE.coop?HORDE.diff:save.diff,b=v.bossr2||{},s=Math.round(sec);v.bossr2={...b,[k]:b[k]?Math.min(b[k],s):s}});if(TITAN)TITAN.won()}
 // it falls out of the sky, strikes the deck and burns out
 function ruin(dt){const w=wreck;w.t+=dt;const d=D(w.x-C,w.y-C),k=Math.min(1,w.t/1.1);if(d>90&&w.t<1.2){w.x+=(C-w.x)*dt*2.4;w.y+=(C-w.y)*dt*2.4}w.v.position.set(w.x,w.z*(1-k*k),w.y);w.v.scale.setScalar(BIG);w.v.rotation.y=-w.a-w.t*(k<1?1.6:0)-(k<1?0:1.76);limbs(w.v,{by:64-30*k,bz:-.1,rx:.35*k,lift:.75*(1-k)+.02,lift2:-.1,sw:.5*k,nk:-.2-.35*k,hd:-.1,tl:-.08*k,ts:.1,lg:.5},Math.min(1,dt*6));
  if(k>=1&&!w.hit){w.hit=true;shake(1);sound('land',w.x,w.y);H.burst(w.x,w.y,220,CY);for(let i=0;i<8;i++)bolt(w.x,w.y,8,8,6,w.x+rs(500),w.y+rs(500))}
  w.v.core.color.setRGB(.35*Math.max(0,2.6-w.t),.8*Math.max(0,2.6-w.t),Math.max(.1,2.6-w.t));if(w.t>w.n*.18&&w.n<16){w.n++;const x=w.x+rs(190),y=w.y+rs(150),z=w.v.position.y+20+rnd(110);glow.put(x,z,y,0,0,0,130,20,.35,w.n%2?CY:VI,.95);smoke.put(x,z,y,rs(40),60,rs(40),40,150,1.6,0x3a4060,.7,0,2);for(let i=0;i<5;i++)chips.put(x,z,y,rs(420),rnd(300),rs(420),5,1,1.1,i%2?0xdfe6f2:0x28345a,1,420);if(w.n%2)sound('g',w.x,w.y);shake(.35)}}
 function clear(){for(const s of shocks){drop_(s.m);drop_(s.w)}for(const b of bolts)drop_(b.m);for(const q of tws)scene.remove(q.g);shocks=[];bolts=[];tws=[];gust=hot=null;if(skin)skin.visible=false}
 function start(){raged=paid=false;clear();wreck=null;landed=false;lastHp=xp=sec=flash=cnT=0;safe=null;A.lib.off();document.body.classList.add('raid')}
 function stop(){clear();wreck=null}
 /* ---------- the machine ---------- */
 let PARTS=null,NB=null;
 // a flat tapered blade: from p along d, length l, half width w, half thickness t; n is the flat side's normal
 function blade(p,d,l,w,t,n=[0,1,0]){const a=V(...p),D_=V(...d).normalize(),N_=V(...n),S_=V(0,0,0).crossVectors(D_,N_).normalize();N_.crossVectors(S_,D_).normalize();const at=(f,s,h)=>a.clone().addScaledVector(D_,f*l).addScaledVector(S_,s*w).addScaledVector(N_,h*t),R=f=>{const k=f==0?.45:1;return[at(f,-k,0),at(f,0,k),at(f,k,0),at(f,0,-k)]},r0=R(0),r1=R(.32),e=at(1,-.25,0),P=[],T3=(x,y,z)=>P.push(x.x,x.y,x.z,y.x,y.y,y.z,z.x,z.y,z.z);
  for(let i=0;i<4;i++){const j=(i+1)%4;T3(r0[i],r1[i],r0[j]);T3(r0[j],r1[i],r1[j]);T3(r1[i],e,r1[j])}T3(r0[0],r0[1],r0[2]);T3(r0[0],r0[2],r0[3]);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();return g}
 function parts(){if(PARTS)return PARTS;const mm=(c,m,q,e)=>GFX.metal?GFX.metal(c,{metalness:m,roughness:q,emissive:e,envMapIntensity:1}):met(c),W=mm(0xb9c4de,.25,.42,0x0c1020),W2=mm(0x7c8cbc,.4,.42,0x080c1a),N=mm(0x2b3a6e,.5,.4,0x0a1024),K=mm(0x161c34,.6,.45,0x04060e),Y=mm(0xffc64a,.6,.32,0x3a2406),L=new T.MeshBasicMaterial({color:0x6fe6ff,fog:false,side:T.DoubleSide}),P={};for(const m of[W,W2,N,K,Y])m.side=T.DoubleSide;
  const part=(n,f)=>{const g=new T.Group(),mk=(ge,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const q=new T.Mesh(ge,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);g.add(q);return q},bx=(m,sx,sy,sz,x,y,z,r=2.5,rz=0,rx=0,ry=0)=>mk(rbox(sx,sy,sz,Math.min(r,sx*.3,sy*.3,sz*.3),1),m,x,y,z,rx,ry,rz),cy=(m,r,h,x,y,z,ax='y',r2=r,s=16)=>mk(new T.CylinderGeometry(r2,r,h,s),m,x,y,z,ax=='z'?Math.PI/2:0,0,ax=='x'?-Math.PI/2:0),sp=(m,r,x,y,z,a=1,b=1,c=1)=>{const q=mk(new T.SphereGeometry(r,18,12),m,x,y,z);q.scale.set(a,b,c);return q},bl=(m,p,d,l,w,t,n)=>mk(blade(p,d,l,w,t,n),m);f({bx,cy,sp,bl});P[n]=weld(g)};
  part('body',({bx,cy,sp,bl})=>{// chest forward, waist back; origin at the middle
   sp(N,34,18,0,0,1.25,.9,.92);sp(N,25,-34,-1,0,1.35,.85,.85);bx(K,60,18,34,-8,-14,0,6);
   for(const s of[-1,1]){bx(W,62,30,12,22,8,s*27,5,-.08,s*.28);bx(W,44,22,10,-34,6,s*21,4,.08,s*.25);bx(Y,46,3.500,13,20,-8,s*29.500,1.500,-.08);bl(W,[38,14,s*20],[.5,.35,s*.75],36,11,4);bl(W2,[10,20,s*18],[-.8,.45,s*.42],46,10,4);bx(L,34,2.600,2,20,2,s*34.500,.8,-.08);for(let i=0;i<3;i++)bx(K,3,16,3,-22-i*8,2,s*27,1,.2)
    // thrusters under the wing roots
    cy(K,10,34,-22,-12,s*30,'x',7);cy(Y,10.600,4,-6,-12,s*30,'x');cy(L,7.500,2,-39.500,-12,s*30,'x')}
   // spine fins
   for(let i=0;i<6;i++)bl(i%2?W:Y,[44-i*18,24-i*1.200,0],[-.62,.8,0],30-i*2,8,2.600,[0,0,1]);bx(W,96,9,22,-2,25,0,4,-.03);bx(W2,30,10,32,46,-14,0,4,.5);bx(W2,26,10,26,-46,-14,0,4,-.25);cy(Y,25,5,38,-15,0,'y',22,24);cy(K,21,8,38,-18,0,'y',21,24)});
  const seg=(n,l,r,q)=>part(n,({bx,cy,sp,bl})=>{// a piece of neck or tail along +x, or -x for the tail
   const d=q?-1:1;cy(K,r*.62,l,d*l/2,0,0,'x');sp(N,r*.72,0,0,0);bx(W,l*.78,r*.7,r*1.500,d*l*.5,r*.42,0,3);for(const s of[-1,1])bx(W2,l*.62,r*.9,r*.3,d*l*.5,-r*.1,s*r*.78,2);bx(L,l*.5,2,r*.5,d*l*.5,-r*.62,0,.6);bl(Y,[d*l*.3,r*.7,0],[-.75,.65,0],l*.75,r*.36,1.800,[0,0,1])});
  seg('nk',30,17);seg('nk2',28,14.5);seg('tl',42,18,1);seg('tl2',40,14.5,1);seg('tl3',38,11,1);
  part('tip',({sp,bl})=>{sp(N,7,0,0,0);bl(W,[0,0,0],[-1,0,0],78,15,3.500);bl(L,[-6,0,0],[-1,0,0],58,5,4.200);for(const s of[-1,1])bl(Y,[-6,0,s*3],[-.75,0,s*.66],40,7,2.500)});
  part('head',({bx,cy,sp,bl})=>{sp(N,15,2,0,0,1.1,.85,.95);bx(W,40,12,25,16,7,0,5,-.14);bx(W,34,9,17,42,2,0,4,-.1);bx(W2,14,6,13,60,-1,0,2.500,-.3);bx(Y,36,3,5,28,13,0,1.200,-.16);bl(W,[54,2,0],[1,-.32,0],18,7,4);
   for(const s of[-1,1]){bx(L,14,3.600,2.600,30,6.500,s*12.600,1,-.22,0,s*.12);bx(K,20,6,2,28,6,s*11.800,1,-.22);bl(W,[-2,11,s*9],[-.86,.42,s*.3],62,7.500,3.500);bl(Y,[-4,5,s*12],[-.9,.12,s*.42],44,6,3);bl(W2,[4,-3,s*12],[-.85,-.2,s*.5],28,6,2.500);cy(Y,4,3,8,0,s*14.500,'z');for(let i=0;i<4;i++)bl(W2,[34+i*7,-3,s*6],[0,-1,0],6.500,1.600,1.600)}});
  part('jaw',({bx,bl})=>{bx(N,40,6,15,22,-3,0,2.500,-.05);bx(W,36,5,18,24,-6,0,2.500,-.05);bl(Y,[34,-7,0],[.55,-1,0],16,4,3,[0,0,1]);for(const s of[-1,1])for(let i=0;i<4;i++)bl(W2,[20+i*6.500,0,s*6],[0,1,0],6,1.500,1.500)});
  for(const[k,s]of[['L',-1],['R',1]]){
   // wing: arm, forearm, and blades of light between armoured fingers
   part('wing'+k,({bx,cy,sp,bl})=>{sp(Y,15,0,0,0);sp(W,17,2,4,0,1,.7,1);cy(N,9,82,0,0,s*42,'z',7);bx(W,18,9,62,3,6,s*44,4);bx(L,3,3,54,12.500,4,s*44,1);for(let i=0;i<3;i++){const p=[-4,0,s*(16+i*26)],d=[-1,0,s*(.05+i*.12)];bl(i%2?W2:W,p,d,64+i*12,10,2.400);bl(L,[p[0]-14,-1.600,p[2]],d,46+i*10,3,1.600)}});
   part('fore'+k,({bx,cy,sp,bl})=>{sp(Y,11,0,0,0);cy(N,7,74,0,0,s*37,'z',4.500);bx(W,14,8,56,3,5,s*36,3.500);bx(L,2.600,2.600,48,10.500,3.500,s*36,1);bl(W,[2,3,s*66],[.35,.1,s],74,10,3.500);bl(Y,[10,3,s*4],[1,.25,s*.1],24,5,3);for(let i=0;i<5;i++){const p=[-3,0,s*(4+i*17)],d=[-1,0,s*(.22+i*.22)];bl(i%2?W2:W,p,d,96-i*3,10.500,2.200);bl(L,[p[0]-16,-1.500,p[2]],d,72-i*3,3.200,1.600)}});
   part('leg'+k,({bx,cy,sp})=>{sp(Y,11,0,0,0);bx(W,24,40,18,0,-16,s*3,5,.25);bx(N,16,38,14,2,-18,0,4,.25);sp(N,9,7,-36,0)});
   part('shin'+k,({bx,cy,bl})=>{bx(N,11,32,11,-4,-14,0,3,-.3);bx(W,12,26,15,1,-12,0,3.500,-.3);bx(K,20,8,14,2,-31,0,3);for(const z of[-7,0,7])bl(Y,[8,-31,z],[1,-.25,z*.03],22,4,4);bl(Y,[-6,-31,0],[-1,-.2,0],15,3.500,3.500)})}
  return PARTS=P}
 function view(o){if(o.zb=='gen')return A.view(o);const v=new T.Group(),P=parts(),s=v.S=new T.Group(),J=v.J={},put=(n,p,x,y,z,q=n)=>{const g=J[n]=new T.Group();g.position.set(x,y,z);for(const m of P[q].children)g.add(new T.Mesh(m.geometry,m.material));p.add(g);return g};v.raid=true;s.scale.setScalar(1/BIG);v.add(s);
  const b=put('body',s,0,70,0);let n=put('n1',b,50,8,0,'nk');n=put('n2',n,30,0,0,'nk');n=put('n3',n,30,0,0,'nk2');n=put('head',n,28,0,0);put('jaw',n,4,-6,0);let t=put('t1',b,-56,2,0,'tl');t=put('t2',t,-42,0,0,'tl');t=put('t3',t,-42,0,0,'tl2');t=put('t4',t,-40,0,0,'tl3');put('tip',t,-38,0,0);
  for(const[k,e]of[['L',-1],['R',1]]){put('fore'+k,put('wing'+k,b,8,18,e*26),0,0,e*82);put('shin'+k,put('leg'+k,b,-30,-14,e*20),7,-36,0)}
  // sails of light between the wing blades
  const sm=v.sail=new T.MeshBasicMaterial({color:0x58d8ff,transparent:true,opacity:.42,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,fog:false});for(const[k,e]of[['L',-1],['R',1]])for(const[j,l]of[['wing',[[14,-62],[42,-72],[80,-84]]],['fore',[[0,-84],[36,-92],[66,-78],[92,-34],[74,0]]]]){const P_=[];for(let i=0;i<l.length-1;i++){const[a,b]=l[i],[c,d]=l[i+1],A0=j=='wing'?a:Math.min(72,a),C0=j=='wing'?c:Math.min(72,c);P_.push(-2,-3,e*A0, b,-3,e*a, -2,-3,e*C0, -2,-3,e*C0, b,-3,e*a, d,-3,e*c)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P_,3));J[j+k].add(new T.Mesh(g,sm))}
  v.core=new T.MeshBasicMaterial({color:0x8af0ff,fog:false});v.orb=new T.Mesh(new T.SphereGeometry(18,20,14),v.core);v.orb.position.set(38,-19,0);b.add(v.orb);v.halo=new T.Sprite(new T.SpriteMaterial({map:tex('soft'),color:CY,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false,fog:false}));v.halo.position.set(38,-22,0);b.add(v.halo);v.maw=new T.Sprite(v.halo.material.clone());v.maw.position.set(52,-6,0);J.head.add(v.maw);
  v.sh=new T.Mesh(new T.SphereGeometry(1,36,24),shMat());v.sh.scale.set(185,130,185);v.sh.position.y=74;s.add(v.sh);v.sh.visible=false;const q=new T.Mesh(geo.pad,new T.MeshBasicMaterial({map:tex('soft'),color:0,transparent:true,opacity:.6,depthWrite:false}));q.rotation.x=-Math.PI/2;q.scale.set(330,330,1);s.add(q);v.blob=q;v.p={};v.traverse(m=>{m.userData.baked=true;if(m.isMesh)m.frustumCulled=false});return v}
 // one set of numbers for the whole body: by height, bz pitch, rx roll, lift/lift2 wings, sw sweep, nk/hd neck and head, jw jaw, tl/ts tail up and side, lg legs
 function limbs(v,q,k){const p=v.p,J=v.J;for(const i in q)p[i]=(p[i]??q[i])+(q[i]-(p[i]??q[i]))*k;const g=i=>p[i]||0;J.body.position.y=g('by');J.body.rotation.set(g('rx'),0,g('bz'));
  for(const[n,e]of[['L',-1],['R',1]]){J['wing'+n].rotation.set(-e*g('lift'),-e*g('sw'),0,'YXZ');J['fore'+n].rotation.set(-e*g('lift2'),-e*g('sw')*1.6,0,'YXZ');J['leg'+n].rotation.z=-g('lg');J['shin'+n].rotation.z=g('lg')*-.8}
  const t=performance.now()/1000;J.n1.rotation.set(0,g('ny')*.4,g('nk'));J.n2.rotation.set(0,g('ny')*.3,g('nk')*.55);J.n3.rotation.set(0,g('ny')*.3,-g('nk')*.5);J.head.rotation.set(0,0,g('hd'));J.jaw.rotation.z=-g('jw');
  ['t1','t2','t3','t4'].forEach((n,i)=>{J[n].rotation.set(0,Math.sin(t*1.7-i*.8)*.13+g('ts'),Math.sin(t*1.3-i*.7)*.07-g('tl'))})}
 function pose(o,v){if(o.zb=='gen'){A.pose(o,v);return}const now=performance.now()/1000,dt=Math.max(.001,Math.min(.1,now-(v.ot||now)));v.ot=now;v.rotation.y=-o.a;
  const n=o.an,k=n?n.k:'',u=n?Math.min(1,n.t/n.T):0,h=n?n.t-n.T:0,air_=o.z>14,st=down(o),da=Math.atan2(Math.sin(o.a-(v.oa??o.a)),Math.cos(o.a-(v.oa??o.a)))/dt;v.oa=o.a;v.ph=(v.ph||0)+dt*(k=='gs'&&h>0?13:k=='dive'?0:5.2);const f=Math.sin(v.ph),f2=Math.sin(v.ph-1);let sp=9;
  let q={by:70+(air_?-f*7:0),bz:.06,rx:Math.max(-.5,Math.min(.5,da*.16)),lift:.14+f*.42,lift2:f2*.34,sw:.1,nk:.34,hd:-.42,jw:.12,ny:0,tl:0,ts:0,lg:-1.05};
  if(!air_)Object.assign(q,{by:62,bz:.3,rx:0,lift:.62+Math.sin(now*2)*.03,lift2:-.95,sw:.62,nk:.42,hd:-.75,lg:.1,tl:-.13});
  if(k=='cn'){const s=n.s?1:0;q.bz=.3-.3*s;q.nk=s?-.02:.62;q.hd=s?-.2:-.62;q.jw=.55+.2*s;sp=s?24:8}
  if(k=='lt'||k=='tw'){q.bz=.5;q.hd=-.2;q.nk=.5;q.jw=.7;q.lift+=.25}
  if(k=='ov'){q.bz=.85;q.lift=.7+f*.12;q.lift2=.3;q.nk=.4;q.hd=.1;q.jw=.75;q.lg=-.5}
  if(k=='dv'){q.bz=-.12*u;q.lift=.55+.25*u;q.nk=.5;q.hd=-.5;q.sw=.2}
  if(k=='dive'){q.bz=-.05;q.lift=.05;q.lift2=0;q.sw=.62;q.nk=.05;q.hd=-.1;q.jw=.5;q.lg=-1.25;sp=20}
  if(k=='gs'){q.bz=.55;q.lift=.2+f*.85;q.lift2=f2*.5;q.nk=.3;q.hd=-.5;q.jw=.4;q.lg=-.4}
  if(k=='ld'&&air_){q.bz=.5;q.lift=.85;q.lift2=.2;q.lg=.1}
  if(k=='spin'){v.sp=(v.sp||0)+dt*11.4;q.ts=.35;q.tl=-.05;q.by=52}else v.sp=0;
  if(k=='tl'){q.bz=.1;q.ts=-.4*u;q.by=54}
  if(st){Object.assign(q,air_?{bz:.35,rx:.5*f,lift:.95,lift2:.5,nk:.6,hd:.2,lg:-.3}:{by:36,bz:-.06,rx:.12,lift:-.12,lift2:.02,sw:.35,nk:-.18,hd:-.02,jw:.3,tl:-.02,lg:.9});sp=6;if(rnd(1)<dt*18)glow.put(o.x+rs(180),(o.z||0)+20+rnd(90),o.y+rs(120),rs(60),40,rs(60),18,4,.4,0x9af0ff,1)}
  if(k=='spin')v.rotation.y+=v.sp;limbs(v,q,Math.min(1,dt*sp));
  const g=ground(Math.max(1,Math.min(M-1,o.x)),Math.max(1,Math.min(M-1,o.y)));v.blob.visible=g>-55;v.blob.position.y=g-(o.z||0)+2.5;v.blob.material.opacity=.6*Math.max(.25,1-(o.z||0)/420);
  const sh=shield(),z=st?2.2:k=='cn'||k=='ov'?1.7:1,b=(.8+.2*Math.sin(now*(st?14:5)))*z;v.core.color.setRGB(.5*b,1.05*b,1.25*b);v.halo.scale.setScalar(80*Math.min(1.9,.7+b*.4));v.sail.opacity=(st?.12:.34+.1*Math.sin(now*4))*(k=='gs'||k=='ov'?1.7:1);v.maw.visible=k=='cn'||k=='lt'||k=='ov';if(v.maw.visible)v.maw.scale.setScalar(30+60*(n.s?1:u)+rs(14));
  v.sh.visible=sh;if(sh){shMat().uniforms.t.value=now%100;shMat().uniforms.k.value=.75}
  const c=Math.cos(o.a),s=Math.sin(o.a);if(air_&&!st)for(const e of[-30,30])if(rnd(1)<dt*(k=='dive'?90:24)){const x=o.x-c*40-s*e,y=o.y-s*40+c*e;glow.put(x,o.z+58,y,-c*(k=='dive'?60:180),-40,-s*(k=='dive'?60:180),k=='dive'?30:16,4,.35,CY,.8)}
  if(k=='dive'&&rnd(1)<dt*40){const x=o.x-c*rnd(120)+rs(160),y=o.y-s*rnd(120)+rs(160);smoke.put(x,Math.max(8,g+8),y,rs(60),70,rs(60),20,80,.9,0xc8d2ee,.45,0,2);if(rnd(1)<.3)bolt(x,y,o.z+60,Math.max(0,g),3)}
  if(HORDE.wave>2&&rnd(1)<dt*7)bolt(o.x+rs(150),o.y+rs(150),o.z+rnd(130),o.z+rnd(130),2.5,o.x+rs(150),o.y+rs(150))}
 /* ---------- the fortress ---------- */
 const NZ='float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n1(p)*.55+n1(p*2.1+3.)*.28+n1(p*4.3+7.)*.17;}';
 function scenery(q,glowing){const r=seeded(91),hang=m=>{m.userData.keep=m.userData.baked=true;scene.add(m);return m},B_=(c,sx,sy,sz,x,y,z,ry=0,rz=0,rx=0)=>{const m=add(scene,'box',c,sx,sy,sz,x,y,z);m.rotation.set(rx,ry,rz);m.userData.sf=0;return m},gl=(c,sx,sy,sz,x,y,z,ry=0,rz=0)=>{const m=add(scene,'box',glowing(c),sx,sy,sz,x,y,z);m.rotation.set(0,ry,rz);return m};
  // a sea of clouds, lit from inside when lightning strikes
  sea=hang(new T.Mesh(new T.CircleGeometry(5200,72),new T.ShaderMaterial({uniforms:{t:{value:0},k:{value:0},f:{value:new T.Color(TH.fog)}},vertexShader:'varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:`varying vec3 p;uniform float t,k;uniform vec3 f;${NZ}void main(){vec2 u=p.xz*.0022;vec2 w=vec2(fb(u+t*.01),fb(u+5.2-t*.012));float a=fb(u*1.5+w*1.5+t*.008),b=fb(u*1.5+w*1.5+t*.008+vec2(.05,-.035));float l=clamp(.5+(a-b)*5.,0.,1.);vec3 c=mix(vec3(.20,.20,.42),vec3(.66,.60,.80),smoothstep(.25,.75,a));c=mix(c,vec3(1.,.74,.60),l*smoothstep(.4,.8,a)*.75);float d=length(p-cameraPosition);c+=vec3(.5,.75,1.)*k*smoothstep(.55,.3,a)*1.2;c=mix(c,f*1.12,smoothstep(900.,4300.,d)*.85);gl_FragColor=vec4(c,1.);}`})));sea.rotation.x=-Math.PI/2;sea.position.set(C,-112,C);sea.onBeforeRender=()=>{sea.material.uniforms.t.value=performance.now()/1000%5000};
  // current running over the whole deck during the great storm, with holes around the safe rods
  skin=drape(68,68,(i,j)=>[C-680+i*1360,C-680+j*1360],new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:sea.material.uniforms.t,k:{value:0},s:{value:[0,1,2,3].map(()=>new T.Vector2())}},vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 p;uniform float t,k;uniform vec2 s[4];${NZ}void main(){vec2 u=p*.017;u+=vec2(n1(u*2.+t*2.),n1(u*2.+7.-t*2.))*.9;float a=abs(n1(u+t*.7)-.5),b=abs(n1(u*2.1-t*.9)-.5);float c=1.-smoothstep(0.,.03+.09*k,min(a,b*1.2));float g=k*k*.42;float h=1.;for(int i=0;i<4;i++)h=min(h,smoothstep(92.,102.,length(p-s[i])));gl_FragColor=vec4(mix(vec3(.45,.45,1.),vec3(.85,.98,1.),c),clamp(c*k+g,0.,1.)*h*.9);}`}));skin.renderOrder=1;skin.visible=false;scene.add(skin);
  // hulls: the edge of every platform follows the height of the deck
  const wall=(x,y,a,l,o={})=>{const z=ground(Math.max(1,Math.min(M-1,o.X??x)),Math.max(1,Math.min(M-1,o.Y??y)));if(z<-40)return;B_(o.c??0xd9e0ec,26,16,l,x,z-6,y,a);B_(0x28345a,20,74,l,x,z-50,y,a);if(o.g)gl(CY,28,3,l*.7,x,z-10,y,a);if(o.p){B_(0xaab6cc,5,30,5,x,z+15,y,a);gl(0x9af0ff,7,4,7,x,z+31,y,a)}B_(0xe6b84a,7,3,l,x,z+1.800,y,a)};
  const inside=(u,v)=>ground(C+u,C+v)>-40,arc=(u,v,R_,n)=>{for(let i=0;i<n;i++){const a=i/n*TA,c=Math.cos(a),s=Math.sin(a),l=TA*R_/n+3;if(inside(u+c*(R_+38),v+s*(R_+38)))continue;wall(C+u+c*(R_+9),C+v+s*(R_+9),-a,l,{X:C+u+c*(R_-14),Y:C+v+s*(R_-14),g:i%2,p:i%4==0})}};
  arc(0,0,250,44);for(const[u,v]of ISL)arc(u,v,135,26);for(const a of[-1,1])for(const b of[-1,1])arc(a*361,b*361,92,18);
  // the ring, inside and outside
  for(const R_ of[476,544])for(let i=0;i<108;i++){const a=(i+.5)/108*TA,c=Math.cos(a),s=Math.sin(a),o=R_<510?-9:9;if(inside(c*(R_+o*4.200),s*(R_+o*4.200)))continue;wall(C+c*(R_+o),C+s*(R_+o),-a,TA*R_/108+3,{X:C+c*510,Y:C+s*510,g:i%2,p:i%6==0})}
  // the four bridges
  for(let k=0;k<4;k++){const c=[1,0,-1,0][k],s=[0,1,0,-1][k];for(let i=0;i<9;i++){const d=258+i*15;if(d>384)break;for(const o of[-57,57])wall(C+c*d-s*o,C+s*d+c*o,-(k*Math.PI/2)+Math.PI/2,17,{X:C+c*d,Y:C+s*d,g:i%2,p:i%4==1})}}
  // engines that carry the platforms, half sunk in the clouds
  for(const[u,v,R_]of[[0,0,250],...ISL.map(p=>[p[0],p[1],135])]){const z=ground(C+u,C+v);const m=add(scene,'disc',0x39456c,R_*1.7,60,R_*1.7,C+u,z-112,C+v);m.userData.sf=0;const p=hang(new T.Mesh(geo.pad,new T.MeshBasicMaterial({map:tex('soft'),color:CY,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false,fog:false})));p.rotation.x=-Math.PI/2;p.scale.set(R_*3.4,R_*3.4,1);p.position.set(C+u,-106,C+v)}
  // towers of the fortress far out in the clouds
  for(let i=0;i<13;i++){const a=(i+.35)/13*TA+r()*.2,R_=1150+r()*900,x=C+Math.cos(a)*R_,y=C+Math.sin(a)*R_,h=260+r()*420,w=70+r()*70;B_(0xc9d2e4,w,h,w,x,h/2-140,y,a);B_(0x28345a,w*1.16,h*.5,w*.7,x,h*.2-140,y,a);B_(0xe6b84a,w*1.2,8,w*1.2,x,h-150,y,a);for(let k=1;k<4;k++)gl(k%2?CY:0xffd9a0,w*1.020,6,w*1.020,x,h*k/4-120,y,a);const c=add(scene,'cone',0x3a4a80,w*.95,h*.55,w*.95,x,h*1.27-140,y);c.userData.sf=0;gl(0x9af0ff,6,60,6,x,h*1.55-130,y);
   if(i%3==0){const X=x-Math.sin(a)*190,Y=y+Math.cos(a)*190;B_(0xaab6cc,30,26,400,(x+X)/2,h*.4-140,(y+Y)/2,-a);B_(0xc9d2e4,w*.7,h*.7,w*.7,X,h*.35-140,Y,a)}}
  // floating rings that turn above the hub
  for(const[R_,z,t,s]of[[760,360,9,.05],[640,430,6,-.08]]){const g=new T.Group(),m=new T.Mesh(new T.TorusGeometry(R_,t,6,96),met(0xc9d2e4)),n=new T.Mesh(new T.TorusGeometry(R_,t*.45,6,96),new T.MeshBasicMaterial({color:0x9af0ff,fog:false}));n.scale.setScalar(.985);g.add(m,n);for(let i=0;i<12;i++){const b=new T.Mesh(geo.box,met(i%3?0x28345a:0xe6b84a));b.scale.set(t*3,t*5,t*4);b.position.set(Math.cos(i/12*TA)*R_,Math.sin(i/12*TA)*R_,0);b.rotation.z=i/12*TA;g.add(b)}g.rotation.x=Math.PI/2+.1*Math.sign(s);g.position.set(C,z,C);g.traverse(o=>{o.userData.keep=o.userData.baked=true});m.onBeforeRender=()=>{g.rotation.z=performance.now()/1000*s};scene.add(g)}
  // cloud banks
  const cm=new T.SpriteMaterial({map:tex('soft'),color:0xd6cfee,transparent:true,opacity:.5,depthWrite:false}),c2=new T.SpriteMaterial({map:tex('soft'),color:0xffc9ae,transparent:true,opacity:.42,depthWrite:false});for(let i=0;i<(COARSE?26:60);i++){const a=r()*TA,R_=780+r()*2100,s=new T.Sprite(r()<.6?cm:c2),k=280+r()*620;s.scale.set(k,k*.42,1);s.position.set(C+Math.cos(a)*R_,-100+r()*90,C+Math.sin(a)*R_);hang(s)}}
 function floor(x){const r=seeded(17);x.fillStyle='#4a546e';x.fillRect(0,0,M,M);const hx=34,hy=hx*.866;for(let j=0;j<48;j++)for(let i=0;i<50;i++){const X=C-830+i*hx*1.732*.58*1.0+(j%2)*hx*.5,Y=C-710+j*hx*.88;const v=r()*16|0;x.fillStyle=`rgb(${88+v},${98+v},${124+v})`;x.beginPath();for(let k=0;k<6;k++){const a=k/6*TA+TA/12;x.lineTo(X+Math.cos(a)*18.200,Y+Math.sin(a)*18.200)}x.closePath();x.fill();if(r()<.05){x.fillStyle='#5fe0ff60';x.fill()}}
  const c=(u,v,R_,w,s)=>{x.strokeStyle=s;x.lineWidth=w;x.beginPath();x.arc(C+u,C+v,R_,0,7);x.stroke()};c(0,0,510,62,'#3b456180');c(0,0,510,3,'#7ae4ff');for(const[R_,w,s]of[[236,20,'#e3e9f4'],[222,4,'#e6b84a'],[120,14,'#28345a'],[120,4,'#7ae4ff'],[60,3,'#e6b84a']])c(0,0,R_,w,s);
  x.save();x.translate(C,C);for(let i=0;i<8;i++){x.rotate(TA/8);x.fillStyle='#28345a';x.beginPath();x.moveTo(128,-13);x.lineTo(206,0);x.lineTo(128,13);x.fill();x.fillStyle='#7ae4ff';x.fillRect(128,-1.500,64,3)}x.fillStyle='#e3e9f4';x.beginPath();x.moveTo(-6,-44);x.lineTo(24,-44);x.lineTo(6,-8);x.lineTo(26,-8);x.lineTo(-18,46);x.lineTo(-4,6);x.lineTo(-24,6);x.fill();x.restore();
  for(const[u,v]of ISL){c(u,v,122,16,'#e3e9f4');c(u,v,110,3,'#e6b84a');c(u,v,44,8,'#28345a');c(u,v,44,3,'#7ae4ff')}for(const a of[-1,1])for(const b of[-1,1]){c(a*361,b*361,82,9,'#e3e9f4');c(a*361,b*361,74,2.500,'#7ae4ff')}
  for(let k=0;k<4;k++){x.save();x.translate(C,C);x.rotate(k*TA/4);x.fillStyle='#e3e9f4';x.fillRect(256,-48,130,5);x.fillRect(256,43,130,5);x.fillStyle='#e6b84a';for(let i=0;i<4;i++){const X=272+i*28;x.beginPath();x.moveTo(X,-16);x.lineTo(X+14,0);x.lineTo(X,16);x.lineTo(X+6,16);x.lineTo(X+20,0);x.lineTo(X+6,-16);x.fill()}x.restore()}}
 const hp=(d,size)=>Math.round(12500*(DFH[d]||1)*(1+.7*(size-1)));
 const B={NAME,key:'bossr2',wide:240,ACT,hit:()=>of(HIT),rest:()=>of(REST),make,hp,brain,step,gens,mark,mul,core,body,tick,announce,broke,dead,win,start,stop,view,pose,scenery,floor,clock:A.clock,guard(e){if(e.zb=='titan'&&(shield()||e.age_<ENT)&&e.lhp>e.hp)e.hp=e.lhp},get sec(){return sec},get done(){return!wreck||wreck.t>3.2},
  dbg:{attack:(k,w=1)=>{const e=boss();e.cast=0;e.chain=[];attack(e,k,me,[me],w)},boss,G,get hot(){return hot},get beams(){return[]},get shocks(){return shocks},get tws(){return tws},get gust(){return gust},get wreck(){return wreck},hid,void_}};
 const kinds=[A,B];
 // one door for both: whoever asks gets the boss of the arena that is loaded
 RAID=new Proxy({},{get:(_,k)=>k=='kinds'?kinds:k=='stop'?()=>{A.stop();B.stop()}:kinds[ARENA.k][k]});
 modeUI();if(TITAN)TITAN.draw()})();
