/* The end of a match: the player (and in team matches the squad) celebrates or slumps on a small lit stage behind the result. */
STAGE=(()=>{
 let sc,cm,cast=[],solo=null,kind='',t0=0,run=0,conf,beams,key='',extra=[],mats_=[];
 const own=(g,m)=>{extra.push(g);if(!mats_.includes(m))mats_.push(m);return new T.Mesh(g,m)};
 function clear(){if(!sc)return;for(const c of cast){sc.remove(c.g);freeBaked(c.g)}for(const g of extra)g.dispose();for(const m of mats_)m.dispose();cast=[];extra=[];mats_=[];sc=null}
 function show(win,list,spot){clear();solo=spot||null;const bg=spot?[0x12305c,0x5c1a1c][spot.team]:win?0x3a2354:0x141a26;kind=win?'win':'lose';t0=performance.now();key='';const id=++run;sc=new T.Scene();cm=new T.PerspectiveCamera(32,1,2,900);
  sc.background=new T.Color(bg);sc.fog=new T.Fog(bg,170,430);
  sc.add(new T.HemisphereLight(win?0xfff2dc:0x9fb4d8,win?0x5a3a6a:0x1a2030,win?.95:.62));const k=new T.DirectionalLight(win?0xffe2ae:0xb8ccf0,win?.75:.5);k.position.set(50,90,110);sc.add(k);const b=new T.DirectionalLight(win?0xff7ab0:0x4a6aa8,.55);b.position.set(-60,50,-90);sc.add(b);
  const fl=own(new T.CircleGeometry(420,40),new T.MeshLambertMaterial({color:spot?[0x1f5290,0x902c2c][spot.team]:win?0x5a3a78:0x1d2533}));fl.rotation.x=-Math.PI/2;sc.add(fl);
  const n=list.length,w=n>1?26+n*15:40,p=own(new T.CylinderGeometry(w,w+3,5,56),new T.MeshLambertMaterial({color:win?0x2a1c3e:0x161c28}));p.position.y=2.5;p.scale.z=n>1?.62:1;sc.add(p);
  const rim=own(new T.TorusGeometry(w,.7,8,72),new T.MeshBasicMaterial({color:win?0xffc83a:0x4a5c7c}));rim.rotation.x=Math.PI/2;rim.position.y=5.1;rim.scale.y=n>1?.62:1;sc.add(rim);
  beams=[];if(win)for(let i=0;i<7;i++){const m=own(new T.ConeGeometry(26,260,20,1,true),new T.MeshBasicMaterial({color:[0xffc83a,0xff6a9a,0x6ac8ff][i%3],transparent:true,opacity:.13,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));m.geometry.translate(0,-130,0);m.position.set((i-3)*42,210,-95-(i%2)*30);sc.add(m);beams.push(m)}
  else{const m=own(new T.ConeGeometry(46,190,28,1,true),new T.MeshBasicMaterial({color:0x9db8e8,transparent:true,opacity:.1,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false}));m.position.set(0,100,0);sc.add(m)}
  const N=CALM?0:win?190:130,g=win?new T.PlaneGeometry(2.1,1.2):new T.PlaneGeometry(.22,9);conf=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,transparent:!win,opacity:win?1:.35}),Math.max(1,N));extra.push(g);mats_.push(conf.material);conf.count=N;conf.frustumCulled=false;const C=[0xffc83a,0xff5a7a,0x4dc3ff,0x7de08a,0xffffff,0xb98aff];conf.userData.p=Array.from({length:N},(_,i)=>{conf.setColorAt(i,new T.Color(win?C[i%6]:0xa8c0e6));return[(Math.random()-.5)*210,Math.random()*140,(Math.random()-.5)*130-12,.6+Math.random(),Math.random()*6.3]});sc.add(conf);
  // the local player stands in front, team mates to both sides
  const place=(o,i)=>{const s=i?(i%2?-1:1)*Math.ceil(i/2):0,G=charModel(o.fit||'basic',o.hat,undefined,o.sx==='f'?'f':'m',o.hr||'',o.acc||'none');G.scale.setScalar(1/.34);G.position.set(s*23,5+11/.34,-Math.abs(s)*9+(n>1?7:0));G.rotation.y=-s*.13;const sh=add(G,'pad',new T.MeshBasicMaterial({map:tex('soft'),color:0,transparent:true,opacity:.65,depthWrite:false}),17,17,1,0,-10.93,0);sh.rotation.x=-Math.PI/2;sc.add(G);cast[i]={g:G,i,s,o,place,y:G.position.y}};list.slice(0,5).forEach(place);
  setTimeout(()=>{if(id===run)requestAnimationFrame(frame)},CALM?0:380);
  function frame(now){if(id!==run)return;if(on||$('res').hidden||!sc){stop();return}requestAnimationFrame(frame);if(document.hidden)return;draw(now)}}
 const o3=T?new T.Object3D():null;let last_=0,late_=0,area=[0,0,1,1];
 function draw(now){const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const q=w+'x'+h;if(q!==key){key=q;ren.setPixelRatio(Math.min(devicePixelRatio||1,COARSE?1.25:1.5));ren.setSize(w,h,false);cm.aspect=w/h;const tight=w<h*.8?.7:1;for(const a of cast)a.g.position.x=a.s*23*tight;
   // the free area between title, table and numbers
   const a=$('rtop'),b=$('rbot'),r=$('rtab'),side=h<=520,wide=w>=1000&&!side;area=solo?(w>h?[w*.05,h*.05,w*.5,h*.94]:[10,h*.08,w-10,h*.6]):side?[8,a.offsetTop+a.offsetHeight-8,b.offsetLeft-8,h-6]:[wide&&r.childElementCount?290:10,a.offsetTop+a.offsetHeight+4,w-(wide&&r.childElementCount?290:10),(r.childElementCount&&!wide?Math.min(r.offsetTop,b.offsetTop):b.offsetTop)-4]}
  const t=(now-t0)/1000,dt=Math.min(.05,(now-last_)/1000);last_=now;const win=kind=='win',n=cast.length,s=CALM?0:1,e=1-Math.pow(1-Math.min(1,Math.max(0,t-.3)/1.7),3);
  for(const a of cast){const r=a.g.userData.rig,tt=t+a.i*.37;if(r)(win?RIG.cheer:RIG.slump)(r,tt,a.i,CALM);else a.g.position.y=a.y+(win?Math.abs(Math.sin(tt*5))*4*s:0)}
  // a model that was still loading replaces its stand-in
  if((late_-=dt)<0){late_=.4;for(const a of cast)if(!a.g.userData.rig&&RIG.ready(a.o.fit||'basic',a.o.sx==='f'?'f':'m')){sc.remove(a.g);freeBaked(a.g);a.place(a.o,a.i);key=''}}
  // keep everybody inside the free band between the title and the figures
  const [x0,y0,x1,y1]=area,aw=Math.max(80,x1-x0),ah=Math.max(90,y1-y0),wide=n>1?(w<h*.8?.72:1)*(n>3?118:72):42,tall=win?66:54,vf=Math.tan(cm.fov*Math.PI/360),base_=Math.max(tall/(2*vf*ah/h),wide/(2*vf*aw/h)),dist=base_+(win?(1-e)*-26:(1-e)*46);
  const a=(win?.5*(1-e)+Math.sin(t*.35)*.07:-.32*(1-e)+Math.sin(t*.2)*.04)*s;cm.position.set(Math.sin(a)*dist,(win?30:15)+(win?(1-e)*-12:(1-e)*34),Math.cos(a)*dist);cm.lookAt(0,win?35:26,0);cm.setViewOffset(w,h,w/2-(x0+x1)/2,h/2-(y0+y1)/2,w,h);sc.fog.near=base_+50;sc.fog.far=base_+320;cm.far=base_+700;
  beams.forEach((b,i)=>{b.rotation.z=Math.sin(t*.7+i*1.3)*.34*s;b.rotation.x=.18+Math.sin(t*.5+i)*.1*s});
  conf.userData.p.forEach((p,i)=>{p[1]-=dt*(win?20:150)*p[3];if(p[1]<0)p[1]+=140;o3.position.set(p[0]+(win?Math.sin(t*1.4+p[4])*5:0),p[1],p[2]);if(win)o3.rotation.set(t*3*p[3]+p[4],t*2+p[4],p[4]);else o3.rotation.set(0,0,.04);o3.updateMatrix();conf.setMatrixAt(i,o3.matrix)});conf.instanceMatrix.needsUpdate=true;
  GFX.render(sc,cm)}
 function stop(){run++;clear();document.body.classList.remove('over');vw=0;lobW=''}
 return{show,stop,get live(){return !!sc},get cast(){return cast.length}}})();
