/* Recorded sound: guns, reloads, steps, blasts, voices, ambience and music. snd/sfx.bin packs every short clip (JSON index +
   MP3 blobs); music and ambience are separate files fetched when needed. sound.js only takes over once the clips are
   decoded: until then, or if they are missing, the synthesised sounds of index.html play. Credits: README.md */
SND=(()=>{
 const B={},rnd_=Math.random,G={};let raw=null,ok=false,asked=false,echo=null,amb=null,room_=null,live=0;
 const grab=u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()});
 const dec=b=>new Promise((y,n)=>{const p=ac.decodeAudioData(b,y,n);if(p&&p.catch)p.catch(n)});
 const get=()=>raw||(raw=grab('snd/sfx.bin?v=1').catch(()=>null));
 // the pack is fetched once the page is idle; decoding needs the first tap or key
 setTimeout(get,1200);
 async function boot(){if(asked||!ac)return;asked=true;const b=await get();if(!b)return;try{const n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n,K=Object.keys(h);let bad=0;
   for(let i=0;i<K.length;i+=12)await Promise.all(K.slice(i,i+12).map(async k=>{try{B[k]=trim(await dec(b.slice(o+h[k][0],o+h[k][0]+h[k][1])))}catch(_){bad++}}));
   if(bad>K.length/4)return;for(const k of K)if(B[k]){const m=k.match(/^(.*?)(\d)$/);if(m&&m[1]&&!/lobby/.test(k))(G[m[1]]||(G[m[1]]=[])).push(k)}wire();ok=true}catch(_){}}
 // MP3 adds a few hundredths of a second of silence in front; where the clip really starts is remembered
 function trim(b){const d=b.getChannelData(0),n=Math.min(d.length,b.sampleRate*.12|0);let p=0;for(let i=0;i<d.length;i+=3)p=Math.max(p,Math.abs(d[i]));let i=0;while(i<n&&Math.abs(d[i])<p*.02)i++;return{b,o:Math.max(0,i/b.sampleRate-.002)}}
 function wire(){try{const c=ac.createDynamicsCompressor();c.threshold.value=-10;c.knee.value=8;c.ratio.value=7;c.attack.value=.002;c.release.value=.16;sfx.disconnect();sfx.connect(c);c.connect(ac.destination)}catch(_){try{sfx.connect(ac.destination)}catch(e){}}
  amb=ac.createGain();amb.gain.value=0;amb.connect(sfx);
  // open-air echo for shots and blasts
  try{echo=ac.createGain();const n=ac.sampleRate*1.7|0,b=ac.createBuffer(2,n,ac.sampleRate),v=ac.createConvolver();for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){const t=i/n;l+=((rnd_()*2-1)-l)*(.5-.42*t);d[i]=l*Math.pow(1-t,3.2)*(t<.03?t/.03*.4:1)}for(const[s,a]of[[.11,.9],[.23,.6],[.41,.4]]){const j=(s+c*.013)*ac.sampleRate|0;for(let i=0;i<260;i++)d[j+i]+=(rnd_()*2-1)*a*(1-i/260)}}v.buffer=b;echo.connect(v);v.connect(sfx)}catch(_){echo=null}}
 const one=n=>{const g=G[n];if(!g)return n;let k;do k=g[rnd_()*g.length|0];while(g.length>2&&k===g.last);return g.last=k};
 /* one clip. x,y,z: where it happens (left out: at the player). r: reach, v: loudness, rate, d: delay, wet: echo, lp: muffling */
 function play(n,o={}){if(!ok||mute||!ac)return null;const q=B[n=one(n)];if(!q||live>46&&(o.v??1)<.5)return null;let v=o.v??1,lp=o.lp||0,pan=o.pan||0;const t=ac.currentTime+(o.d||0);
  if(o.x!==undefined&&me){const dx=o.x-me.x,dy=o.y-me.y,dz=(o.z??me.z)-me.z,d=Math.hypot(dx,dy,dz),r=o.r||500;if(d>=r)return null;const k=1-d/r;v*=k*k*(1+.6*(1-k));const f=(dx*Math.cos(me.a)+dy*Math.sin(me.a))/(d||1),s=(-dx*Math.sin(me.a)+dy*Math.cos(me.a))/(d||1);pan=s*Math.min(1,d/60)*.85;let c=15000*Math.pow(k,1.3)+500;if(f<-.3)c*=.6;if(o.wall)c=Math.min(c,900+1500*k);if(c<11000)lp=lp?Math.min(lp,c):c}
  if(v<.004)return null;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=q.b;s.playbackRate.value=(o.rate||1)*(o.var===0?1:1+(rnd_()-.5)*(o.var||.06));g.gain.value=v;let e=s;
  if(lp){const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;f.Q.value=.4;e.connect(f);e=f}e.connect(g);e=g;if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));e.connect(p);e=p}
  e.connect(o.to||sfx);if(o.wet&&echo){const w=ac.createGain();w.gain.value=o.wet;e.connect(w);w.connect(echo)}
  live++;s.onended=()=>{live--;e.disconnect()};if(o.len){g.gain.setValueAtTime(v,t+o.len*.6);g.gain.linearRampToValueAtTime(0,t+o.len);s.start(t,q.o,o.len*(o.rate||1)+.05)}else s.start(t,q.o);return s}
 /* ---------- what is under the feet ---------- */
 const WOOD=/^(log|logs|post|wstep|mast|crate|stall|snowroof|panel|pdeck|booth|pbench|caro)$/,METAL=/^(steel|con|tin|tinroof|silo|hull|hullrail|cabin|ac|van|vend|truss|trusstop|rail|nrail|pipe|slide|slidew|bfloor|broof|bumpr|bcar|csup|pcol|drop|dropb|carotop)$/;
 const mp=()=>Math.max(0,mapIx()),soil=(x,y,z)=>{const m=mp();if(m==1)return WORLD&&WORLD.grip(x,y,z)<1?'con':'snow';return['dirt','snow','sand','con','con','con','con','con','con','con','con'][m]};
 function under(x,y,z){if(z>ground(x,y)+3){let k='con';near_(x,y,15,w=>{if(Math.abs(w.top-z)<3){k=WOOD.test(w.m)||w.m=='deck'&&mp()==1?'wood':METAL.test(w.m)||w.m=='deck'?'met':'con';return true}return false});return k}return soil(x,y,z)}
 const feet=(e,v,run,land)=>{const s=under(e.x,e.y,e.z||0),own=e===me,k=land&&G['ld_'+s]?'ld_'+s:'st_'+s;play(k,{...own?{pan:(feet.f=-(feet.f||1))*.12}:{x:e.x,y:e.y,z:e.z||0,r:land?430:360},v:v*(s=='met'?.75:s=='sand'?1.5:1),rate:run?1.05:.94,var:.14});if(own&&run&&rnd_()<.35)play('cloth',{v:.12})};
 const shell=(d,k=1)=>{const s=under(me.x,me.y,me.z);play('sh_'+(s=='met'?'met':s=='con'?'con':'soft'),{v:.16*k,d,pan:.35,var:.16})};
 /* ---------- guns ---------- */
 const GUN={p:[.62,1,950],r:[.58,1,1150],m:[.4,1.32,1000],s:[.85,1,1100],n:[.95,1,1900]};
 function shot(w,x,y){const own=x===undefined,wet=[.3,.12,.34,.42][mp()];if(w=='b'){play('rocket',own?{v:.75,wet}:{x,y,v:.9,r:1000,wet});play('boomf',own?{v:.5,rate:1.7,len:.5}:{x,y,v:.5,r:1000,rate:1.7,len:.5});return}
  const g=GUN[w];const c=w=='m'?'p':w;if(own){play(c,{v:g[0],rate:g[1],wet:wet*(w=='r'||w=='m'?.5:1),var:.05});if(w=='s'||w=='n')play('boomf',{v:.32,rate:2.1,len:.4,lp:400});if(w=='p'||w=='r'||w=='m'){if(w=='p'||rnd_()<.4)shell(.42+rnd_()*.12)}return}
  const d=D(x-me.x,y-me.y);if(d>g[2])return;let wall=false;try{wall=d>60&&!seen({x,y,z:ground(x,y)+30},me)}catch(_){}
  play(c,{x,y,rate:g[1],v:g[0]*1.05,r:g[2],wall,wet:wet*(1+d/500)})}
 // [share of the reload, clip, loudness, rate]; the picture in index.html follows the same times
 const REL={p:[[.1,'p_out',.8],[.44,'p_in',1],[.76,'p_rack',1]],r:[[.08,'r_out',.9],[.42,'r_in',1],[.73,'r_rack',1]],m:[[.08,'r_out',.8,1.15],[.42,'r_in',.9,1.15],[.73,'r_rack',.9,1.2]],n:[[.05,'n_back',.9],[.2,'n_out',.8],[.5,'n_in',1],[.8,'n_fwd',1]],s:[[.12,'s_load',1],[.29,'s_load',1],[.46,'s_load',1],[.73,'s_pump',1]],b:[[.1,'case',.6],[.5,'r_in',.9,.7],[.8,'n_fwd',.9,.75]]};
 const pr=new WeakMap();let dry=false,cyc=0,cw='',lastHurt=0,acc=0,hpWas=100;
 function reload(e){const own=e===me,T0=1.5*(own?FUN.rel():1),q=e.rl>0?1-Math.min(1,e.rl/T0):-1,p=pr.get(e)??-1;pr.set(e,q);if(own&&p<0&&q>=0){play('cloth',{v:.3});dry=false}if(q<0)return;const from=q<p?-1:p;for(const[t,k,v,r]of REL[e.w]||[])if(t>from&&t<=q)play(k,own?{v:v*.62,rate:(r||1)/Math.max(.8,Math.min(1.25,FUN.rel())),var:.04,pan:.08}:{x:e.x,y:e.y,z:e.z||0,r:300,v:v*.6,rate:r||1})}
 /* ---------- called every frame of a match ---------- */
 const was=new WeakMap();
 function frame(dt){if(!ok||mute||!me)return;reload(me);
  if(cyc>0&&(cyc-=dt)<=0&&me.hp>0&&!(me.rl>0)&&me.w==cw){play(cw=='s'?'s_pump':'n_bolt',{v:.55,rate:cw=='s'?1.15:1.05});shell(cw=='s'?.55:.85,1.5)}
  // the player's own pain; the storm ring wears down slowly, so it is summed up
  const loss=hpWas-me.hp;hpWas=me.hp;const now=performance.now();if(loss>0&&loss<200){acc+=loss;if(loss>3)play('flesh',{v:Math.min(.6,.2+loss/60)});if((acc>7||me.hp<=0)&&now-lastHurt>520){acc=0;lastHurt=now;cry(me,.5)}}else acc=Math.max(0,acc-dt*2);
  for(const e of all){if(e===me||e.dummy)continue;let q=was.get(e);if(!q){was.set(e,q={hp:e.hp,x:e.x,y:e.y,s:0,vz:0,c:0});continue}const l=q.hp-e.hp,m=D(e.x-q.x,e.y-q.y),near=D(e.x-me.x,e.y-me.y)<480;q.hp=e.hp;q.x=e.x;q.y=e.y;if(!near)continue;q.c-=dt;
   if(l>4){play('flesh',{x:e.x,y:e.y,z:e.z||0,v:.7,r:480});if(e.hp<=0||q.c<=0&&rnd_()<.5){q.c=1;cry(e,.75)}}
   if(e.hp>0){reload(e);const vz=e.vz||0,air=Math.abs(vz)>40;if(!air&&m<40&&(q.s+=m)>46){q.s=0;feet(e,e.c?.12:.55,true)}if(q.vz<-120&&!vz)feet(e,.6,true,true);q.vz=vz}}
  // bullets that pass close to the head
  for(const s of shots)if(!s.wz&&s.o!==me&&s.w!='b'&&s.w!='k'){const d=D(s.x-me.x,s.y-me.y);if(d<70&&Math.abs(s.z-me.z-30)<60){s.wz=1;play('wh',{x:s.x,y:s.y,z:s.z,v:.5,r:160,rate:1.7,var:.3})}}}
 function cry(e,v){const f=(e===me?save.sex:e.sx)==='f',n=e===me?0:String(e.name||'').length%2;play('ow_'+(f?'fF':'mM')[n],{...e===me?{}:{x:e.x,y:e.y,z:e.z||0,r:520},v,rate:e.boss?.78:1,var:.08})}
 /* ---------- names used by the game ---------- */
 const own={jump(){play('cloth',{v:.35});feet(me,.35,false)},step(){feet(me,me.c||scope?.13:.34,false)},run(){feet(me,.5,true)},land(){feet(me,.75,true,true);play('cloth',{v:.3})},slide(){play('st_'+soil(me.x,me.y,me.z),{v:.6,rate:.7});play('cloth',{v:.55,rate:.8});play('sw',{v:.22,rate:.6})},
  toss(){play('pin',{v:.5});play('sw',{v:.5,d:.05})},go(){play('ring',{v:.4,len:1.4})},hit(){play('hitm',{v:.42,rate:1.25})},head(){play('hitm',{v:.6,rate:1.6});play('im_met',{v:.35,rate:1.5});note(1568,.03,.3,.3)},
  kill(){play('flesh',{v:.5,rate:.8});[784,1047,1568].forEach((f,i)=>note(f,i*.065,.4,.36))},win(){play('win',{v:.9,var:0})},lose(){play('lose',{v:.85,var:0})},reload(){}};
 function sound(k,x,y){if(!ok)return false;if(mute||!me)return true;if(k=='k'){play('sw',x===undefined?{v:.55,rate:1.45,var:.2}:{x,y,v:.75,r:360,rate:1.45,var:.2});return true}if(GUN[k]||k=='b')shot(k,x,y);
  else if(k=='g'){const o=x===undefined?{}:{x,y,r:1700},d=x===undefined?0:D(x-me.x,y-me.y);if(d<900)play('boom',{...o,v:.95,wet:.4,var:.12});play('boomf',{...o,v:.8,d:.02,rate:d<300?1.2:.95,wet:.2});if(d<260)play('im_met',{...o,v:.3,d:.35,rate:.8})}
  else if(k=='f'){const o={x,y,r:1000};play('p',{...o,v:.9,rate:.7,wet:.5});play('glass',{...o,v:.5,rate:1.4});if(D(x-me.x,y-me.y)<330)note(3136,.05,1.6,.22)}
  else if(k=='toss'&&x!==undefined)play('sw',{x,y,v:.6,r:350});else if(k=='land'&&x!==undefined){play('wood_drop',{x,y,v:.9,r:900});play('bucket',{x,y,v:.4,r:600,d:.06})}
  else if(own[k])own[k]();return true}
 const note=(f,d=0,l=.3,v=.3)=>play('tn',{rate:f/524,d,v,var:0,len:Math.min(.44*524/f,l+.12)});
 // short tones of menus and cards: the same melody on a struck-bell sample
 function beep(f,d,l,v,ty){if(!ok)return false;if(mute)return true;if(f<330){play('flesh',{d,v:Math.min(.5,v*1.6),rate:.6+f/500});return true}note(f,d,l,Math.min(.5,ty=='square'?v*1.5:v*1.3));return true}
 const UI={tap:['ui_tap',.42],go:['ui_go',.5],back:['ui_back',.42],open:['ui_open',.36],hover:['ui_hov',.16],err:['ui_err',.4],tick:['tick',.45],start:['start',.6],note:['note',.4],ring:['ring',.45],gem:['gem',.4],coin:['coin',.5],coins:['coins',.5],power:['power',.5],level:['level',.5],sparkle:['sparkle',.45],rank:['rank',.75],up:['up',.6],snare:['snare',.6],heal:['bag',.6],case:['case',.7],pin:['pin',.5],dry:['dry',.4],crash:['wood_drop',.8],knock:['bucket',.5],bang:['boom',.7],whoosh:['wh',.6]};
 const ui=(n,o)=>{if(!ok)return false;const u=UI[n];if(u)play(u[0],{v:u[1],var:.02,...o});return true};
 function impact(s,floor){if(!ok||s.o===me&&D(s.x-me.x,s.y-me.y)>500)return;const p={x:s.x,y:s.y,z:s.z,r:420};if(floor)play('st_'+soil(s.x,s.y,s.z),{...p,v:.5,rate:1.35,var:.3});else{let m='con';near_(s.x,s.y,6,w=>{if(w.top>s.z-4&&!(w.lo>s.z+4)){m=WOOD.test(w.m)?'wood':METAL.test(w.m)?'met':'con';return true}return false});if(m=='met')play('im_met',{...p,v:.42,rate:1.3,var:.4});else play('st_'+m,{...p,v:.6,rate:1.5,var:.3})}}
 const bounce=n=>play('nadehit',{x:n.x,y:n.y,z:n.z,r:420,v:.4,rate:n.type=='f'?1.35:1.1,var:.2,len:.35});
 const fired=()=>{if(me.w=='s'||me.w=='n'){cw=me.w;cyc=me.ammo>1?.24*Math.min(1,FUN.cd(me)):0}},empty=()=>{if(ok&&!dry&&me.rl>0&&me.ammo<=0){dry=true;play('dry',{v:.5})}},draw_=k=>{cyc=0;play(k=='k'?'cloth':k=='p'?'p_pull':k=='r'||k=='m'?'r_bolt':k=='b'?'case':k=='s'?'s_load':'n_back',{v:.42});play('cloth',{v:.35})};
 /* ---------- music and ambience: two seconds of the start are repeated behind the end, so the loop point is never heard ---------- */
 const LOOP={lobby1:116.3637,lobby2:34.9091,battle:59.0769,boss:24.765,a_city:47,a_site:57.0747,a_wind:46,a_night:42.0522},AMB=[['a_site',.8],['a_wind',.75],['a_wind',.5],['a_city',.7],['a_site',.55],['a_city',.45],['a_city',.5],['a_site',.35],['a_wind',.9],['a_wind',.35]];
 const files={},bufs={},cur={m:null,a:null};
 function load(k){if(bufs[k])return bufs[k]===1?null:bufs[k];if(files[k]===0)return null;bufs[k]=1;(files[k]||(files[k]=grab(`snd/${k}.mp3?v=1`))).then(b=>dec(b.slice(0))).then(b=>{bufs[k]=b},()=>{files[k]=0;delete bufs[k]});return null}
 // slot m: music, a: ambience. Only what is playing stays decoded; a stereo track takes some 40 MB
 function put(slot,k,vol,out,fade){const c=cur[slot];if(c&&c.k===k){c.g.gain.setTargetAtTime(vol,ac.currentTime,fade);return}if(c){c.g.gain.setTargetAtTime(0,ac.currentTime,.3);try{c.s.stop(ac.currentTime+1.6)}catch(_){}delete bufs[c.k];cur[slot]=null}if(!k)return;const b=load(k);if(!b)return;
  const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;s.loopStart=.4;s.loopEnd=.4+LOOP[k];g.gain.value=0;g.gain.setTargetAtTime(vol,ac.currentTime,fade);s.connect(g);g.connect(out);s.start(0,slot=='a'?rnd_()*LOOP[k]:0);cur[slot]={k,s,g,t:ac.currentTime}}
 let song='lobby1';
 function music(){if(!ac)return false;boot();if(!ok)return false;const hide=document.hidden||mute,vol=SET?SET.v.bgm/100:1;bgm.gain.setTargetAtTime(hide?0:vol,ac.currentTime,.15);amb.gain.setTargetAtTime(hide?0:1,ac.currentTime,.2);if(hide)return true;
  const quiet=performance.now()<jingle;let k=null,v=0;
  if(!on){const c=cur.m;if(c&&c.k==song&&ac.currentTime-c.t>LOOP[song]*(song=='lobby1'?1:3))song=song=='lobby1'?'lobby2':'lobby1';k=song;v=quiet?0:.62}
  else if(count<=0&&me.hp>0&&!training){const n=all.filter(e=>e.hp>0).length,sc=TEAM.on&&TEAM.score?Math.max(...TEAM.score):0;if(all.some(e=>e.boss&&e.hp>0)||TEAM.on&&sc>=TEAM.GOAL*.85)k='boss';else if(TEAM.on?sc>=TEAM.GOAL*.6:HORDE.on?n>1:n<=3)k='battle';v=k=='boss'?.36:.42}
  if(k&&vol>0)put('m',k,v,bgm,k==song?.5:.9);else put('m',null);
  if(on){const a=AMB[mp()]||AMB[6]||AMB[0];put('a',a[0],a[1]*.5,amb,.8)}else put('a',null);return true}
 return{get ok(){return ok},play,sound,beep,note,ui,impact,bounce,frame,fired,empty,draw:draw_,music,boot,REL,cur,B}})();
