/* The express of the train station: every 38 seconds one runs through on a centre track, after a warning of 4.5 seconds.
   Its times come from the match clock alone, so all devices of a room see the same train. Each device hurts only the
   characters it controls. Bots jump clear; zombies do not. */
TRAIN=(()=>{
 if(!T)return null;
 const C=M/2,FIRST=20,EACH=38,WARN=4.5,V=1500,CARS=6,CL=214,LEN=CARS*CL,HALF=28,RUN=(M+LEN+900)/V;
 const st=document.createElement('style');st.textContent=`#trw{position:fixed;left:50%;top:calc(17% + 34px);transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:7px 18px 7px 12px;background:#0b0f14d9;color:#ffd9a0;font:700 clamp(13px,1.6vw,17px)/1.2 "IBM Plex Sans KR",system-ui,sans-serif;clip-path:polygon(9px 0,100% 0,calc(100% - 9px) 100%,0 100%);pointer-events:none;z-index:6;white-space:nowrap}#trw[hidden]{display:none}#trw i{width:12px;height:12px;border-radius:50%;background:#ff3b2e;animation:trw .5s steps(2) infinite}#trw i+i{animation-delay:-.25s}#trw.hot{background:#c6292e;color:#fff}@keyframes trw{50%{background:#4a1512}}@media(prefers-reduced-motion:reduce){#trw i{animation:none}}`;document.head.append(st);
 const hud=document.createElement('div');hud.id='trw';hud.className='hud';hud.hidden=true;hud.setAttribute('role','status');const tx=document.createElement('span');hud.append(document.createElement('i'),document.createElement('i'),tx);document.body.append(hud);
 let on_=false,t=0,n=-1,hit_=new Set(),g=null,lamps=[],bell=0,horn=false,noise=null,track=1,head=0,live=false,clack=0;
 const here=()=>!!(WORLD&&HF&&!training&&MAPS[4]===TH);
 function model(){g=new T.Group();const body=[],glow_=[],o=new T.Object3D(),B=(l,c,x,z,y,w,h,d)=>l.push([c,x,z,y,w,h,d]);
  // nose at 0, tail towards -y
  for(let i=0;i<CARS;i++){const a=-i*CL,e=a-CL+8,m=(a+e)/2,L=a-e,nose=i==0||i==CARS-1,s=i==0?1:-1;
   B(body,0x1c2024,0,12,m,38,14,L-14);B(body,0xf2f4f3,0,46,m-(nose?s*26:0),56,54,L-(nose?52:0));B(body,0x0f4f8f,0,33,m-(nose?s*22:0),57.2,12,L-(nose?44:0));B(body,0xf0b93a,0,41,m-(nose?s*22:0),57.4,2.4,L-(nose?44:0));B(body,0x9aa3a8,0,76,m-(nose?s*30:0),46,8,L-(nose?62:0));B(body,0x15181b,0,46,e-4,40,46,8);
   if(nose){const y=i==0?a:e;for(const[c,w,h,l,z,o]of[[0xf2f4f3,27.8,27.5,52,46,0],[0x0f4f8f,27.4,12,53.5,34,0],[0x15222c,20,15,30,59.5,3.5]]){const m=new T.Mesh(new T.SphereGeometry(1,28,18),new T.MeshLambertMaterial({color:c}));m.scale.set(w,h,l);m.position.set(0,z,y-s*(52+(o?-14:0)));g.add(m)}for(const x of[-13,13])B(glow_,i==0?0xfff6dc:0xff3a2a,x,37,y-s*8,8,5,5)}
   for(let y=e+(nose&&i?58:16);y<a-(nose&&!i?76:26);y+=26)for(const x of[-28.4,28.4])B(glow_,0xffe7b4,x,60,y+8,1.2,13,17)}
  for(const[l,mt]of[[body,new T.MeshLambertMaterial({color:0xffffff})],[glow_,new T.MeshBasicMaterial({color:0xffffff})]]){const m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mt,l.length),c=new T.Color();l.forEach((q,i)=>{o.position.set(q[1],q[2],q[3]);o.scale.set(q[4],q[5],q[6]);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(q[0]))});m.frustumCulled=false;g.add(m)}
  const b=new T.Mesh(new T.ConeGeometry(120,520,20,1,true),new T.MeshBasicMaterial({color:0xffe9bd,transparent:true,opacity:.07,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));b.rotation.x=-Math.PI/2;b.position.set(0,30,260);g.add(b);g.visible=false;scene.add(g);
  lamps=[];for(const s of[-1,1])for(const v of[-745,745])for(const k of[-1,1])for(const z of[59,75]){const m=new T.Mesh(new T.SphereGeometry(4,8,6),new T.MeshBasicMaterial({color:0x3a1210}));m.position.set(C+s*82+k*8,z,C+v);m.userData.p=(z>60?1:0);scene.add(m);lamps.push(m)}}
 function start(){stop();on_=here();if(!on_)return;t=0;n=-1;model()}
 function stop(){on_=live=false;hud.hidden=true;g=null;lamps=[];quiet()}
 function quiet(){if(noise){try{noise.g.gain.setTargetAtTime(0,ac.currentTime,.25);noise.s.stop(ac.currentTime+1.2)}catch(_){}noise=null}}
 function rumble(d){if(mute||!ac||!audio()){quiet();return}if(!noise){const L=ac.sampleRate*2,b=ac.createBuffer(1,L,ac.sampleRate),q=b.getChannelData(0);let v=0;for(let i=0;i<L;i++){v=v*.985+(Math.random()*2-1)*.12;q[i]=v+(Math.random()*2-1)*.06}const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g_=ac.createGain();s.buffer=b;s.loop=true;f.type='lowpass';g_.gain.value=0;s.connect(f);f.connect(g_);g_.connect(sfx);s.start();noise={s,f,g:g_}}
  const k=Math.max(0,1-d/1300);noise.g.gain.setTargetAtTime(k*k*.85,ac.currentTime,.06);noise.f.frequency.setTargetAtTime(300+k*k*3600,ac.currentTime,.06)}
 function blow(){if(mute||!audio()||!ac)return;const a=ac.currentTime,y=dir()>0?0:M,d=Math.max(.12,.55-D(me.x-C,me.y-y)/4200),f=ac.createBiquadFilter(),q=ac.createGain();f.type='lowpass';f.frequency.value=1500;q.gain.setValueAtTime(0,a);q.gain.linearRampToValueAtTime(d*.32,a+.08);q.gain.setValueAtTime(d*.32,a+.9);q.gain.linearRampToValueAtTime(0,a+1.25);f.connect(q);q.connect(sfx);for(const h of[277,330,415]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(h*.96,a);o.frequency.linearRampToValueAtTime(h,a+.12);o.connect(f);o.start(a);o.stop(a+1.3)}}
 const dir=()=>track;
 // the part of the track covered right now, in map y
 const span=()=>track>0?[head-LEN,head]:[M-head,M-head+LEN];
 const X=()=>C-33*track;
 function strike(e){hit_.add(e);const zb=!!e.zb,d=e.boss?160:zb?400:multi?70:e===me?{easy:40,norm:60,hard:80}[save.diff]||60:70;e.hp-=FUN.take(e,d,null);e.last=null;const s=-track;
  // thrown onto the platform next to that track
  e.z=Math.max(e.z||0,42);e.vz=210;for(let i=0;i<14&&(s>0?e.x<C+92:e.x>C-92);i++)move(e,s*9,0);if(e.wp)e.wp=null;
  for(let i=0;i<14;i++)chips.put(e.x,e.z+20,e.y,s*(80+Math.random()*160),60+Math.random()*160,rs(200),3,.6,.5,i%2?0xffd98a:0xff6a4a,1,420);if(e===me){shake(.9);sound('hit');ban_('열차에 치였어요!')}if(SND&&SND.ok)SND.play('im_met',{x:e.x,y:e.y,v:1,r:700,rate:.6})}
 let bt=0;function ban_(s){tx.textContent=s;hud.classList.add('hot');hud.hidden=false;bt=1.6}
 function tick(dt){if(!on_)return;t=multi?Math.max(0,(performance.now()-startAt)/1000-5):t+dt;bt-=dt;
  const k=Math.floor((t-FIRST)/EACH),q=t-FIRST-k*EACH,wait=k<0?FIRST-t:EACH-q,run=k>=0&&q<RUN;
  if(run){if(k!==n){n=k;hit_.clear();horn=false}track=k%2?-1:1;head=q*V-450}
  const warn=!run&&wait<WARN,next=(k+1)%2?-1:1;if(warn){track=next;if(!horn&&wait<1.7){horn=true;blow()}}
  live=run;
  const flash=(warn||run)&&Math.floor(t*3.4)%2;for(const m of lamps)m.material.color.set((warn||run)&&(m.userData.p===flash)?0xff2a1a:0x3a1210);
  if((warn||run)&&(bell-=dt)<=0){bell=.3;if(SND&&SND.ok)for(const s of[-1,1])SND.play('tn',{x:C,y:C+s*640,r:1100,v:.42,rate:flash?1.5:1.26,var:0,len:.26})}
  const near=Math.abs(me.x-C)<300&&(me.z||0)>-20,on1=Math.abs(me.x-C)<68&&(me.z||0)<30&&(me.z||0)>-20;if(bt<=0){const show=(warn||run&&q<1.2)&&near&&me.hp>0;if(show){const s=on1?'열차가 옵니다! 선로에서 벗어나세요':'급행열차 통과';if(tx.textContent!==s)tx.textContent=s;hud.classList.toggle('hot',on1)}hud.hidden=!show}
  if(warn||run)for(const e of all)if(e.bot&&!e.remote&&!e.zb&&!e.dummy&&e.hp>0&&Math.abs(e.x-C)<70&&(e.z||0)>-15&&(e.z||0)<40&&(run||wait<3)){const s=e.x<C?-1:1;if(e.vz===0)e.vz=270;move(e,s*190*dt,0)}
  if(!run){if(g)g.visible=false;quiet();return}
  if(g){g.visible=true;g.position.set(X(),0,track>0?head:M-head);g.rotation.y=track>0?0:Math.PI}
  const[a,b]=span(),x=X(),ny=Math.max(a,Math.min(b,me.y)),d=Math.hypot(me.x-x,me.y-ny,(me.z||0)-40);rumble(b<-200||a>M+200?1300:d);if(d<420&&a<M&&b>0)trauma=Math.max(trauma,.42*(1-d/420)*(CALM||SET&&!SET.v.shake?0:1));
  if(d<700&&(clack-=dt)<=0){clack=CL/V;if(SND&&SND.ok){SND.play('im_met',{x,y:ny,r:700,v:.5,rate:.55,var:.1});SND.play('wh',{x,y:ny,r:420,v:.55,rate:.7})}}
  if(d<900)for(let i=0;i<2;i++){const y=a+Math.random()*(b-a);if(y>0&&y<M)smoke.put(x+rs(60),6,y,rs(90),18,track*260,16,60,.7,TH.dirt[1],.3,0,2)}
  for(const e of all)if(!e.remote&&!e.dummy&&e.hp>0&&!hit_.has(e)&&Math.abs(e.x-x)<HALF+13&&e.y>a-12&&e.y<b+12&&(e.z||0)>-14&&(e.z||0)<78)strike(e)}
 const block=s=>{if(!live||Math.abs(s.x-X())>HALF||s.z<6||s.z>80)return false;const[a,b]=span();if(s.y<a||s.y>b)return false;for(let i=0;i<4;i++)chips.put(s.x,s.z,s.y,-s.vx*.08+rs(80),40+Math.random()*60,rs(80),2,.4,.3,0xffd98a,1,300);return true};
 function map(d){if(!on_||!live)return;const[a,b]=span(),y=Math.max(0,a),z=Math.min(M,b);if(z>y)d.bar(X()-28,y,56,z-y,'#ff8a3c')}
 return{start,stop,tick,block,map,get on(){return on_},dbg:{set t(v){t=v},get t(){return t},span,X,get live(){return live}}}})();
