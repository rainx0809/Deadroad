/* Grenades, flashbangs and medkits: pickups, the one in the hand, the one in the air, their blasts and button pictures.
   Every model is built once and shared, so fifty pickups cost little. */
PROPS=(()=>{
 if(!T||!GFX.matte)return null;
 const {metal,matte,cloth}=GFX,V3=(x,y,z)=>new T.Vector3(x,y,z),lit=c=>new T.MeshBasicMaterial({color:c}),proto={},COL={g:0xffb52e,f:0x43e6ff,h:0xff5a66};
 let M_=null;const mats_=()=>M_||(M_={olive:matte(0x6b8240),dark:matte(0x46562a),steel:metal(0xc3ccd6),gun:metal(0x565d68),black:matte(0x23272e),yel:matte(0xffc62e),blue:matte(0x3b8fd6),body:metal(0x8794a5),white:matte(0xf7f9fc),grey:matte(0xaab4c0),red:matte(0xe8354a),glow:lit(0xbdf6ff),spark:lit(0xffe08a)});
 function merge(src){const out=new T.Group();src.updateMatrixWorld(true);const by=new Map(),n=new T.Matrix3(),p=V3(0,0,0);src.traverse(m=>{if(m.isMesh){if(!by.has(m.material))by.set(m.material,[]);by.get(m.material).push(m)}});
  for(const[mt,l]of by){const P=[],N=[];for(const m of l){const g=m.geometry,a=g.attributes.position,b=g.attributes.normal,ix=g.index;n.getNormalMatrix(m.matrixWorld);for(let i=0,c=ix?ix.count:a.count;i<c;i++){const j=ix?ix.getX(i):i;p.fromBufferAttribute(a,j).applyMatrix4(m.matrixWorld);P.push(p.x,p.y,p.z);p.fromBufferAttribute(b,j).applyMatrix3(n).normalize();N.push(p.x,p.y,p.z)}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));const m=new T.Mesh(g,mt);m.userData.keep=true;out.add(m)}return out}
 const cyl=(s,m,a,b,l,x,y,z,sg=20)=>{const q=new T.Mesh(new T.CylinderGeometry(a,b,l,sg),m);q.position.set(x,y,z);s.add(q);return q},ring=(s,m,r,t,x,y,z)=>{const q=new T.Mesh(new T.TorusGeometry(r,t,8,22),m);q.position.set(x,y,z);s.add(q);return q};
 /* fuse, safety lever and pull ring; y is the top of the body, w its half width */
 function fuse(s,y,w,pin){const m=mats_(),K=kit(s,1);cyl(s,m.gun,2.5,2.9,1.6,0,y+.5,0);cyl(s,m.steel,1.9,1.9,2.6,0,y+2.3,0);K.B(m.steel,3.4,1.5,3.2,.5,.3,y+3.9,0);
  if(!pin)return;K.B(m.steel,3.6,.6,2.5,.25,2.3,y+4.7,0,0,0,-.22);K.B(m.steel,.6,4.2,2.5,.25,w*.62+1.3,y+2.4,0,0,0,.42);K.B(m.steel,.6,8.4,2.3,.25,w+.95,y-3.6,0,0,0,.03);
  cyl(s,m.steel,.32,.32,5.4,0,y+3.4,0).rotation.x=Math.PI/2;const q=ring(s,m.yel,2.5,.42,-.4,y+1.5,3.6);q.rotation.set(.25,.35,0)}
 const make={
  g(pin){const s=new T.Group(),m=mats_(),b=new T.SphereGeometry(1,64,42),a=b.attributes.position;
   for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),t=(Math.atan2(z,x)/6.2832+.5)*8%1,u=(Math.asin(Math.max(-1,Math.min(1,y)))/3.1416+.5)*7%1,e=Math.min(t,1-t)*2.7,f=Math.min(u,1-u)*1.5,cap=Math.max(0,Math.abs(y)-.8)*5,k=1-.15*Math.min(1,Math.max(0,1.5-Math.min(e,f)/.2))*(1-Math.min(1,cap));a.setXYZ(i,x*7.4*k,y*8.8*(.75+.25*k),z*7.4*k)}
   b.computeVertexNormals();const q=new T.Mesh(b,m.olive);q.position.y=9;s.add(q);cyl(s,m.yel,5.05,5.45,.9,0,15.6,0,28);cyl(s,m.dark,3.4,4.7,1.3,0,16.6,0,24);fuse(s,17.1,7,pin);return s},
  f(pin){const s=new T.Group(),m=mats_();cyl(s,m.body,4.9,4.9,15,0,9.2,0,28);for(const y of[1.5,17]){cyl(s,m.black,5.7,5.7,2.3,0,y,0,6);cyl(s,m.steel,5.2,5.2,.5,0,y+(y<9?1.4:-1.4),0,28)}cyl(s,m.blue,5.03,5.03,2.5,0,9.2,0,28);cyl(s,m.white,5.06,5.06,.45,0,10.7,0,28);cyl(s,m.white,5.06,5.06,.45,0,7.7,0,28);
   for(const y of[5.2,13.2])for(let i=0;i<7;i++){const t=i/7*6.2832+(y>9?.45:0);for(const[r,mt,d]of[[1.15,m.black,4.72],[.72,m.glow,4.8]]){const c=cyl(s,mt,r,r,.7,Math.cos(t)*d,y,Math.sin(t)*d,12);c.quaternion.setFromUnitVectors(V3(0,1,0),V3(Math.cos(t),0,Math.sin(t)))}}
   fuse(s,18,5.4,pin);return s},
  h(){const s=new T.Group(),K=kit(s,1),m=mats_();K.B(m.white,23,16,11,2.6,0,9,0);K.B(m.red,23.5,2.2,11.5,.7,0,9.4,0);K.B(m.grey,23.4,1,11.4,.4,0,1.6,0);
   for(const x of[-1,1]){for(const z of[-1,1])for(const y of[2.8,15.2])K.B(m.grey,4.2,3.6,3.2,1.1,x*9.9,y,z*4.3);K.B(m.steel,2.7,3.4,1,.35,x*7.2,9.6,5.7);K.B(m.black,1.5,1.1,.5,.2,x*7.2,8.9,6.3);K.B(m.black,1.6,3.2,2.2,.5,x*4.6,18,0)}K.B(m.black,10.8,1.8,2.6,.8,0,19.6,0);
   const h=new T.Shape();h.moveTo(0,-4.6);h.bezierCurveTo(-7.6,.4,-5.4,5.4,-2.4,5.1);h.bezierCurveTo(-1,5,-.2,4.1,0,3.2);h.bezierCurveTo(.2,4.1,1,5,2.4,5.1);h.bezierCurveTo(5.4,5.4,7.6,.4,0,-4.6);
   for(const z of[-1,1]){const g=new T.ExtrudeGeometry(h,{depth:.7,bevelEnabled:true,bevelSize:.35,bevelThickness:.3,bevelSegments:2,curveSegments:10}),q=new T.Mesh(g,m.red),r=z<0?Math.PI:0;q.position.set(0,9.2,z*5.6);q.rotation.y=r;s.add(q);K.B(m.white,1.5,4.6,.6,.2,0,10.1,z*6.75);K.B(m.white,4.6,1.5,.6,.2,0,10.1,z*6.75)}return s}};
 /* plain stand-ins for pickups far away */
 const far={g(){const s=new T.Group(),m=mats_(),b=new T.Mesh(new T.SphereGeometry(1,10,7),m.olive);b.scale.set(7.2,8.7,7.2);b.position.y=9;s.add(b);cyl(s,m.yel,5,5.4,1,0,15.6,0,8);cyl(s,m.steel,2.2,2.6,5,0,19,0,6);far.lever(s,19,7.6);return s},
  f(){const s=new T.Group(),m=mats_();cyl(s,m.body,4.9,4.9,15,0,9.2,0,9);cyl(s,m.blue,5.1,5.1,2.6,0,9.2,0,9);for(const y of[1.5,17])cyl(s,m.black,5.7,5.7,2.3,0,y,0,6);cyl(s,m.steel,2.2,2.6,5,0,20,0,6);far.lever(s,19,6);return s},
  h(){const s=new T.Group(),m=mats_();far.box(s,m.white,23,16,11,0,9,0);far.box(s,m.red,23.5,2.2,11.5,0,9.4,0);far.box(s,m.red,9,8,13,0,9.4,0);far.box(s,m.white,1.6,5,13.6,0,9.6,0);far.box(s,m.white,5,1.6,13.6,0,9.6,0);far.box(s,m.black,10.8,1.8,2.6,0,19.4,0);return s},
  box(s,m,a,b,c,x,y,z){const q=new T.Mesh(geo.box,m);q.scale.set(a,b,c);q.position.set(x,y,z);s.add(q)},lever(s,y,x){far.box(s,mats_().steel,.7,10,2.3,x,y-5,0)}};
 make.G=far.g;make.F=far.f;make.H=far.h;
 const get=(k,pin=true)=>{const id=k+pin,p=proto[id]||(proto[id]=merge(make[k](pin))),g=new T.Group();for(const m of p.children){const q=new T.Mesh(m.geometry,m.material);q.userData.keep=true;g.add(q)}return g};
 /* pickup: model, soft light shaft and a ring on the floor */
 let fade=null;const fx={};
 function pick(v,k){if(!fade){const e=document.createElement('canvas');e.width=4;e.height=64;const x=e.getContext('2d'),g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'#000');g.addColorStop(.55,'#2a2a2a');g.addColorStop(1,'#fff');x.fillStyle=g;x.fillRect(0,0,4,64);fade=new T.CanvasTexture(e)}
  const c=COL[k],o={transparent:true,blending:T.AdditiveBlending,depthWrite:false,color:c},f=fx[k]||(fx[k]=[new T.MeshBasicMaterial({...o,map:fade,opacity:.17,side:T.DoubleSide}),new T.MeshBasicMaterial({...o,map:tex('soft'),opacity:.26}),new T.MeshBasicMaterial({...o,opacity:.5})]);
  const base=new T.Group();add(base,'ring',f[0],10,62,10,0,31,0);const p=new T.Mesh(geo.pad,f[1]);p.rotation.x=-Math.PI/2;p.position.y=.9;p.scale.set(58,58,1);const r=new T.Mesh(ringG||(ringG=new T.RingGeometry(12.2,13.6,40,1)),f[2]);r.rotation.x=-Math.PI/2;r.position.y=1.2;base.add(p,r);base.traverse(m=>m.userData.keep=true);
  const g=get(k);g.scale.setScalar(k=='h'?1:1.06);g.rotation.z=k=='h'?0:.2;const h=new T.Group(),l=get(k.toUpperCase());l.scale.copy(g.scale);l.rotation.copy(g.rotation);l.visible=false;h.add(g,l);v.near=g;v.far=l;v.add(base,h);v.item=h;v.ring=r;v.base=base}
 let ringG=null;
 function float(o,v,t){const d=D(o.x-me.x,o.y-me.y)/(scope?2.5:1),w=d>(COARSE?190:300),z=d>(COARSE?430:900);v.near.visible=!w;v.far.visible=w&&!z;v.base.children[1].visible=v.base.children[2].visible=!z;if(z)return;v.item.rotation.y=t*1.5+o.id;v.item.position.y=6+Math.sin(t*2.3+o.id)*2.2;const s=1+.1*Math.sin(t*3.2+o.id);v.ring.scale.set(s,s,1)}
 /* in the air */
 function thrown(k){const g=new T.Group(),m=get(k,false);m.position.y=-9*.52;m.scale.setScalar(.52);g.add(m);g.userData.spin=6+Math.random()*5;return g}
 function tick(n,dt){const v=Math.hypot(n.vx,n.vy,n.vz),g=n.m;if(!g.userData.spin)return;g.rotation.y=-Math.atan2(n.vy,n.vx);g.rotation.z-=Math.min(1,v/260)*g.userData.spin*1.6*dt;if(v<40)g.rotation.z+=(Math.round((g.rotation.z-1.45)/Math.PI)*Math.PI+1.45-g.rotation.z)*Math.min(1,dt*10);
  n.tr=(n.tr||0)-dt;if(n.tr<=0&&D(n.x-me.x,n.y-me.y)<1300){n.tr=.035;if(v>90)smoke.put(n.x,n.z,n.y,rs(6),6,rs(6),3,11,.5,0xe6e2da,.34,0,1);glow.put(n.x,n.z+6,n.y,rs(12),14,rs(12),n.t<.5?12:5,1,.12,n.type=='g'?0xffa63a:0x9ff2ff,.9)}}
 /* in the hand */
 let H=null,kind=null,t0=0,out=0,last=null;
 function hand(dt){const u=views.gun,h=on&&me.hp>0&&!scope;if(aim){if(kind!==aim||out){kind=aim;t0=0;out=0;swap(true)}last=aim}else if(kind&&!out){out=me.cd>.35&&last?.0001:9}
  if(!kind||!h||out>.26){if(H)H.visible=false;if(kind&&(!h||out>.26)){kind=null;out=0;raise=Math.max(raise,.7)}return}
  t0+=dt;if(out)out+=dt;if(!H||H.parent!==cam)swap(!(t0>.32||out));if(t0>.32&&H.userData.pin&&!out){swap(false);if(!uiSound('pin')){beep(1900,0,.05,.25);beep(1300,.05,.06,.2)}}
  const a=Math.min(1,t0/.2),e=1-(1-a)*(1-a),f=out?out/.26:0,s=Math.sin(performance.now()/620)*.12;H.visible=true;u.g.visible=false;
  H.position.set(6.2-f*3,-6.2-(1-e)*9+Math.sin(f*Math.PI)*4-f*f*15+s,-15-f*6);H.rotation.set(.12+Math.sin(Math.min(1,f*2.2)*Math.PI)*.3-f*.55,-.3,-.12-(t0>.32&&!out?Math.max(0,.45-t0)*.8:0));H.userData.n.visible=f<.45}
 function swap(pin){if(H&&H.parent)H.parent.remove(H);H=new T.Group();H.userData.pin=pin;const n=H.userData.n=new T.Group(),m=get(kind||'g',pin);m.scale.setScalar(.3);m.rotation.y=-.9;m.position.y=-1.3;n.add(m);H.add(n);
  const c=GFX.tone(),s=new T.Group(),K=kit(s,1);K.B(c.gl,3.2,4.2,2.2,1,1,-.4,2.4,0,.35,.1);for(let i=0;i<4;i++){const y=2.5-i*1.12,r=kind=='f'?1.75:2.35;K.L(c.gl,[2.7,y,1.3],[r+.35,y,-1.3],.56,.54);K.L(c.gl,[r+.35,y,-1.3],[.2,y-.1,-r-.2],.54,.48)}K.L(c.gl,[-.5,-.6,2.5],[-2.3,.9,1.1],.75,.62);K.L(c.gl,[-2.3,.9,1.1],[-2.2,2.3,-.4],.62,.5);K.L(c.gl,[1.4,-1.8,2.8],[2.1,-4.4,4.6],1.35,1.4);K.L(c.sl,[2,-4,4.3],[5.5,-13,14],1.75,2.7);
  const w=merge(s);w.traverse(q=>{if(q.isMesh)q.userData.baked=true});H.add(w);H.traverse(q=>q.userData.keep=true);cam.add(H)}
 /* extra layers on top of the basic blast */
 function blast(n,frag){const x=n.x,y=n.z+8,z=n.y,k=n.r||1;if(D(x-me.x,z-me.y)>1700)return;
  if(frag){glow.put(x,y+14,z,0,0,0,240*k,320*k,.09,0xfff6dc,1);glow.put(x,y+20,z,0,30,0,170*k,40,.34,0xff9a2e,.9);
   for(let i=0;i<20;i++){const a=i/20*6.283,v=(300+Math.random()*90)*k;smoke.put(x+Math.cos(a)*14,n.z+3,z+Math.sin(a)*14,Math.cos(a)*v,10+Math.random()*16,Math.sin(a)*v,22,74,.7+Math.random()*.4,TH.dirt[i%2],.5,0,4.2)}
   for(let i=0;i<9;i++)smoke.put(x+rs(24),y+10+i*7,z+rs(24),rs(34),95+i*13,rs(34),44,120,1.5+Math.random(),i<4?0x5a4636:0x35302c,.62,-14,1.7);
   for(let i=0;i<18;i++){const a=Math.random()*6.283,v=120+Math.random()*260;glow.put(x,y+6,z,Math.cos(a)*v,160+Math.random()*240,Math.sin(a)*v,7,1.5,.7+Math.random()*.6,i%3?0xffb347:0xffe9a8,1,430,.5)}}
  else{glow.put(x,y+16,z,0,0,0,560,90,.16,0xffffff,1);glow.put(x,y+16,z,0,0,0,300,520,.42,0x9fe8ff,.5);for(let i=0;i<30;i++){const a=Math.random()*6.283,b=Math.random()*1.5,v=260+Math.random()*340;glow.put(x,y+8,z,Math.cos(a)*Math.cos(b)*v,Math.sin(b)*v,Math.sin(a)*Math.cos(b)*v,9,1,.35+Math.random()*.45,i%3?0xffffff:0x8fe9ff,1,200,1.6)}
   for(let i=0;i<14;i++){const a=i/14*6.283;smoke.put(x,n.z+4,z,Math.cos(a)*230,8,Math.sin(a)*230,20,66,.8,0xf2f8ff,.42,0,3.6)}}}
 function got(i){const c=COL[i.k],x=me.x,y=me.z,z=me.y;for(let k=0;k<16;k++){const a=k/16*6.283;glow.put(x+Math.cos(a)*20,y+6,z+Math.sin(a)*20,-Math.cos(a)*8,70+Math.random()*50,-Math.sin(a)*8,7,1,.55,c,.95)}
  if(i.k=='h'){if(!uiSound('heal')){beep(620,0,.09,.3);beep(930,.09,.16,.3)}else uiSound('level',{v:.28,d:.08})}else if(!uiSound('case',{v:.45,rate:1.2})){beep(430,0,.05,.3);beep(780,.05,.07,.28)}
  const b=E_({g:'ng',f:'nf',h:'hp'}[i.k]);if(b){b.classList.remove('gain');void b.offsetWidth;b.classList.add('gain')}}
 const E_=id=>document.getElementById(id),pics={};
 function icon(k){if(pics[k]!==undefined)return pics[k];try{if(!tr_){tr_=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})}
   const s=new T.Scene(),c=new T.PerspectiveCamera(30,1,1,300);c.position.set(0,19,48);c.lookAt(0,11.3,0);const g=get(k);g.rotation.set(0,k=='h'?-.45:-.5,k=='h'?0:.16);s.add(g,new T.HemisphereLight(0xffffff,0x55606e,.35));const L=new T.DirectionalLight(0xffffff,.5);L.position.set(-20,40,50);s.add(L);lit_(s,tr_);tr_.setSize(144,144,false);tr_.render(s,c);pics[k]=tr_.domElement.toDataURL()}catch(_){pics[k]=''}finally{if(tr_)tr_.setSize(200,130,false)}return pics[k]}
 function button(b,k,n){const t_=document.body.classList.contains('touch'),name=k=='g'?'수류탄':'섬광탄',u=icon(k);if(!u)return false;const i=document.createElement('img'),s=document.createElement('span'),q=document.createElement('b');i.src=u;i.alt='';s.textContent=t_?'':name+(k=='g'?' G':' V');q.textContent=n;b.replaceChildren(i,s,q);b.setAttribute('aria-label',`${name} ${n}개`);b.classList.add('pic');return true}
 const css=document.createElement('style');css.textContent=`
body.play #ng.pic,body.play #nf.pic{display:flex;align-items:center;gap:6px;padding:2px 10px 2px 4px;height:46px}.pic img{width:42px;height:42px;pointer-events:none;filter:drop-shadow(0 2px 3px #000a)}.pic span{font-size:13px}.pic b{font:400 20px "Black Han Sans",system-ui;color:var(--y)}.pic:disabled img{filter:grayscale(1) opacity(.5)}.pic:disabled b{color:#aeb8c8}
body.touch.play #ng.pic,body.touch.play #nf.pic{display:grid;place-items:center;overflow:visible;padding:0;height:56px}body.touch .pic img{width:50px;height:50px}body.touch .pic span{display:none}body.touch .pic b{position:absolute;right:-3px;bottom:-4px;min-width:22px;height:22px;border-radius:11px;background:#0b0e14;font-size:15px;line-height:22px;text-align:center}
.gain{animation:gain .45s}@keyframes gain{40%{transform:scale(1.16);box-shadow:0 0 0 4px #ffffff90}}@media(prefers-reduced-motion:reduce){.gain{animation:none}}`;document.head.append(css);
 return{pick,float,thrown,tick,hand,blast,got,button,icon,get}})();
