/* Rendering extras: detailed first-person guns, bloom and colour grading, ground scatter.
   Shares globals with index.html; if this file fails to load the plain look stays. */
GFX=(()=>{
 if(!T)return GFX;
 // brushed-metal matcaps drawn on a canvas
 const mc={};
 const cap=(k,a,b,c)=>mc[k]||(mc[k]=(()=>{const e=document.createElement('canvas');e.width=e.height=128;const x=e.getContext('2d');x.fillStyle=c;x.fillRect(0,0,128,128);
  let g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,a);g.addColorStop(.42,b);g.addColorStop(.56,c);g.addColorStop(.8,b);g.addColorStop(1,c);x.fillStyle=g;x.fillRect(0,0,128,128);
  g=x.createRadialGradient(44,30,2,44,30,46);g.addColorStop(0,'#fffffff0');g.addColorStop(.35,'#ffffff55');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(0,0,128,128);
  g=x.createRadialGradient(100,96,2,100,96,40);g.addColorStop(0,'#9fc4ff66');g.addColorStop(1,'#9fc4ff00');x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(e)})());
 const lift=c=>{const k=new T.Color(c),h={};k.getHSL(h);return k.setHSL(h.h,h.s,Math.max(h.l,.3))};
 const metal=c=>new T.MeshMatcapMaterial({color:lift(c),matcap:cap('m','#ffffff','#b9b9b9','#4c4c4c')});
 const matte=c=>new T.MeshMatcapMaterial({color:c,matcap:cap('p','#e6e6e6','#a8a8a8','#5c5c5c')});
 // one mesh per material so a detailed gun costs a handful of draw calls
 function merge(src,out){src.updateMatrixWorld(true);const by=new Map(),n=new T.Matrix3(),p=new T.Vector3();src.traverse(m=>{if(m.isMesh){if(!by.has(m.material))by.set(m.material,[]);by.get(m.material).push(m)}});
  for(const[mt,l]of by){const P=[],N=[];for(const m of l){const g=m.geometry,a=g.attributes.position,b=g.attributes.normal,ix=g.index;n.getNormalMatrix(m.matrixWorld);for(let i=0,c=ix?ix.count:a.count;i<c;i++){const j=ix?ix.getX(i):i;p.fromBufferAttribute(a,j).applyMatrix4(m.matrixWorld);P.push(p.x,p.y,p.z);p.fromBufferAttribute(b,j).applyMatrix3(n).normalize();N.push(p.x,p.y,p.z)}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));const m=new T.Mesh(g,mt);m.userData.baked=true;out.add(m)}}
 // -z is the muzzle, y up; same envelope as the plain guns so skin ornaments still fit
 function gun(k,sk,g,L){const s=new T.Group(),K=kit(s,1),B=metal(sk.body),D=metal(sk.barrel),X=matte(0x1b1e24),W=matte(0x8f5a2c);
  const R=(m,sx,sy,sz,r,x,y,z,rx=0,rz=0)=>K.B(m,sx,sy,sz,r,x,y,z,rx,0,rz),C=(m,r0,r1,l,x,y,z,sg=18)=>{const q=new T.Mesh(new T.CylinderGeometry(r0,r1,l,sg),m);q.rotation.x=-Math.PI/2;q.position.set(x,y,z);s.add(q);return q};
  const rail=(y,a,b)=>{R(D,1.2,.32,b-a,.08,0,y,(a+b)/2);for(let z=a+.4;z<b;z+=.85)R(X,1.5,.26,.42,.06,0,y+.22,z)};
  const both=f=>{f(-1);f(1)},grip=(z,y=-3)=>{R(X,1.45,3.8,1.9,.5,0,y,z,.33);for(let i=0;i<3;i++)R(D,1.5,.18,1.5,.05,0,y+.8-i*.8,z-.1+i*.26,.33)};
  const guard=z=>{R(D,.35,.25,2.6,.1,0,-2.35,z);R(D,.35,1,.25,.1,0,-1.9,z-1.25);R(D,.3,1.1,.3,.1,0,-1.75,z,.25)};
  if(k=='p'){R(B,1.9,1.5,8.2,.32,0,1.05,-.2);R(D,1.65,1.2,6.6,.25,0,-.25,.2);for(let i=0;i<5;i++)R(X,1.96,1,.22,.05,0,1.1,2.1+i*.42,.12);R(X,.1,.6,1.7,.05,.94,1.3,-1);R(X,.5,.45,.5,.1,0,2,-3.8);both(x=>R(X,.4,.5,.5,.1,x*.5,2,3.3));grip(2.6);guard(.2);both(x=>R(L,.12,.24,4.6,.05,x*.97,.55,-.6));R(L,.3,.2,.2,.05,0,2.2,-3.6);C(X,.42,.42,.4,0,1.05,-4.4)}
  if(k=='s'){R(B,2.3,2.7,8,.5,0,.1,1.4);R(D,1.9,.8,7,.25,0,-1.5,1.2);C(D,.62,.62,11.5,0,-.95,-7.6);C(X,.7,.7,.7,0,-.95,-13.2);R(W,2.7,2.2,5,.7,0,-.95,-7.6);for(let i=0;i<6;i++)R(X,2.76,1.7,.22,.08,0,-.95,-9.5+i*.76);R(W,1.8,2.6,4.6,.6,0,-1.1,7.4,.2);R(W,1.9,3.5,3.6,.6,0,-1.8,10,.12);R(X,2,3.7,.5,.2,0,-2,12,.12);guard(2.6);R(X,.1,.9,2.6,.05,1.16,.5,.6);R(X,1.5,.2,8,.06,0,1.5,1.2);both(x=>R(L,.12,.3,5.6,.05,x*1.17,.95,1.8));for(let i=0;i<4;i++){C(matte(0xc9302c),.42,.42,1.9,-1.5,.25,-.7+i*1.05).rotation.x=0;const q=C(matte(0xe0b040),.45,.45,.45,-1.5,-.75,-.7+i*1.05);q.rotation.x=0}R(L,.3,.4,.3,.1,0,1.85,-13)}
  if(k=='r'){R(B,2,1.7,8.6,.4,0,.65,.4);R(B,1.75,1.5,6.2,.3,0,-.75,1.5);R(B,1.85,1.5,2.7,.25,0,-1.7,-1.6);R(D,1.25,2.3,2.1,.25,0,-3.1,-1.8,-.1);R(D,1.25,2.2,2.1,.25,0,-4.9,-2.2,-.28);R(X,1.35,.4,2.3,.12,0,-6,-2.6,-.28);both(x=>{for(let i=0;i<3;i++)R(X,.1,1.7,.18,.04,x*.64,-3.8,-1.1-i*.55,-.18)});
   R(B,2.2,2,7.6,.6,0,.45,-7.7);for(let i=0;i<4;i++){both(x=>R(X,.2,.7,1.15,.08,x*1.05,.5,-5.1-i*1.65));R(X,1,.2,1.15,.08,0,-.52,-5.1-i*1.65)}rail(1.72,-11,4.4);grip(3.5);guard(1);R(X,.1,.75,2,.05,1.02,.75,-.4);R(D,.9,.35,1,.1,0,1.4,5);both(x=>R(L,.12,.2,6.6,.05,x*1.02,1.15,.6));both(x=>R(L,.12,.2,6.4,.05,x*1.12,1.05,-7.7));
   C(D,.62,.62,4.4,0,.5,6.6);R(B,1.7,1.7,4,.4,0,.6,8.8);R(B,1.5,2.6,1.7,.4,0,-.9,10,.1);R(X,1.75,3.9,.55,.2,0,-.35,11.2);
   R(D,1.5,.55,2.6,.15,0,2.25,-.4);both(x=>R(D,.22,1.75,2,.1,x*.86,3.3,-.4));R(D,1.95,.24,2.1,.1,0,4.15,-.4);R(X,.4,.5,.4,.1,0,2.3,-9.8);R(X,1.6,1.1,1.6,.3,0,-1.2,-9.4)}
  if(k=='n'){R(B,1.9,2,11,.5,0,.1,.4);R(X,1.3,.9,7,.25,0,-1.3,-3);R(D,1.3,2.2,2.6,.25,0,-2.3,-1);grip(3.6);guard(1.2);R(B,1.8,2,4.5,.5,0,0,7.6);R(B,1.8,3.8,3.4,.6,0,-1,10.6,.05);R(X,1.9,4.1,.6,.2,0,-1.1,12.6);R(X,1.5,.8,3.4,.3,0,1.6,9);rail(1.3,-5,4.2);
   C(D,.72,.72,7,0,2.9,-.8);C(D,1.15,.75,2,0,2.9,-5);C(D,1.15,1.15,2.2,0,2.9,-7);C(D,.8,1.05,1.6,0,2.9,3.4);C(D,1.05,1.05,1.2,0,2.9,4.6);C(X,.5,.5,1,0,3.7,-.8).rotation.x=0;const q=C(X,.48,.48,1,.95,2.9,-.8);q.rotation.set(0,0,Math.PI/2);C(new T.MeshBasicMaterial({color:0x7cc8ff}),1,1,.1,0,2.9,-8.15);C(new T.MeshBasicMaterial({color:0x16324a}),0.88,0.88,.1,0,2.9,5.25);for(const z of[-3,1.6])R(X,1.4,1.5,.8,.2,0,2.1,z);
   both(x=>R(X,.4,.4,6.5,.15,x*.95,-1.2,-9.5,-.08));both(x=>R(L,.12,.26,8,.05,x*.97,.5,.4));K.L(D,[1,.3,3],[2.6,-.4,3.6],.25,.25);K.O(X,.5,.5,.5,2.7,-.45,3.7);for(let i=0;i<4;i++)C(X,.72,.72,.2,0,.5,-9-i*1.2)}
  merge(s,g);
  if(k=='r'){const l=new T.Mesh(new T.PlaneGeometry(1.5,1.6),new T.MeshBasicMaterial({color:0x66b8ff,transparent:true,opacity:.13,side:T.DoubleSide,depthWrite:false}));l.position.set(0,3.3,-.6);const d=new T.Mesh(new T.CircleGeometry(.09,10),new T.MeshBasicMaterial({color:0xff3030}));d.position.set(0,3.3,-.55);l.userData.baked=d.userData.baked=true;g.add(l,d)}}
 // barrel in the unit box the game scales, plus a muzzle device at the tip
 function barrel(type,sk,g,len){const s=new T.Group(),m=metal(sk.barrel),x=matte(0x15171b),C=(q,a,b,l,z)=>{const c=new T.Mesh(new T.CylinderGeometry(a,b,l,18),q);c.rotation.x=-Math.PI/2;c.position.set(0,.5,z);s.add(c)},r={p:.42,s:.78,r:.46,n:.6}[type]||.5;C(m,r,r*1.12,len,-4.5-len/2);if(type=='r'){C(x,.72,.72,2.2,-4.5-len);for(let i=0;i<3;i++)C(m,.76,.76,.18,-3.9-len-i*.6)}if(type=='n'){C(x,.95,.95,2.6,-4.5-len);C(m,1,1,.4,-5.4-len);C(m,1,1,.4,-3.8-len)}if(type=='s')C(x,.92,.92,.7,-4.6-len);merge(s,g)}
 // gloved hands and sleeves in the outfit's colours
 function hands(k,g){const f=FITS.find(x=>x[0]==(save.fit||'basic'))||FITS[0],sl=matte(new T.Color(f[3]).lerp(new T.Color(0x3a4250),.28)),gl=matte({suit:0xf2f2f2,knight:0xb9c2d0,gold:0xe9c25a,hero:0xc4242c,basic:0xe0a030,maid:0xffffff,mascot:0xffe6bd,clown:0xffffff}[f[0]]||0x2a2f38),out=[];
  const one=(x,y,z,tx,ty,tz,fl)=>{const h=new T.Group(),K=kit(h,1);K.B(gl,2.5,2,2.6,.75,x,y,z,.2);for(let i=0;i<4;i++)K.B(gl,.62,1.5,.72,.28,x-fl*1.2,y+.75,z-1+i*.68,0,0,fl*.25);K.B(gl,.75,.8,1.7,.3,x+fl*1.15,y+.7,z-.4,.2);K.L(gl,[x,y-.3,z+.8],[x+(tx-x)*.22,y+(ty-y)*.22,z+(tz-z)*.22],1.25,1.35);K.L(sl,[x+(tx-x)*.2,y+(ty-y)*.2,z+(tz-z)*.2],[tx,ty,tz],1.7,2.5);const o=new T.Group();merge(h,o);g.add(o);out.push(o)};
  one(.1,-4.1,k=='p'?2.9:3.9,3.5,-8.5,16,1);if(k=='p')one(-1,-4.3,2.2,-9,-9.5,14,-1);else one(-.1,k=='s'?-2.6:-1.9,k=='n'?-6.5:-7.8,-11,-10,8,-1);return out}
 /* post-processing */
 const P={on:false,why:''};let rt,b1,b2,q1,q2,cam2,sc,qd,mB,mU,mC,W=0,H=0;
 const V_='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
 try{if(ren.capabilities.isWebGL2&&T.WebGLMultisampleRenderTarget){const o={minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,stencilBuffer:false},mk=()=>new T.WebGLRenderTarget(4,4,{...o,depthBuffer:false});rt=new T.WebGLMultisampleRenderTarget(4,4,o);rt.samples=Math.min(COARSE?2:4,ren.capabilities.maxSamples||4);b1=mk();b2=mk();q1=mk();q2=mk();cam2=new T.OrthographicCamera(-1,1,1,-1,0,1);sc=new T.Scene();qd=new T.Mesh(new T.PlaneGeometry(2,2));qd.frustumCulled=false;sc.add(qd);
  const M_=(f,u)=>new T.ShaderMaterial({vertexShader:V_,fragmentShader:'varying vec2 u;'+f,uniforms:u,depthTest:false,depthWrite:false});
  mB=M_('uniform sampler2D a;uniform vec2 p;uniform float th;void main(){vec4 q=(texture2D(a,u+p*vec2(1,1))+texture2D(a,u+p*vec2(-1,1))+texture2D(a,u+p*vec2(1,-1))+texture2D(a,u-p))*.25;vec3 c=q.rgb*smoothstep(.986,.998,q.a);float l=max(c.r,max(c.g,c.b)),s=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));gl_FragColor=vec4(c*smoothstep(th,1.02,l+s*.12),1.);}',{a:{value:null},p:{value:new T.Vector2()},th:{value:.84}});
  mU=M_('uniform sampler2D a;uniform vec2 p;void main(){vec3 c=texture2D(a,u).rgb*.227;c+=(texture2D(a,u+p*1.385).rgb+texture2D(a,u-p*1.385).rgb)*.316;c+=(texture2D(a,u+p*3.231).rgb+texture2D(a,u-p*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{a:{value:null},p:{value:new T.Vector2()}});
  mC=M_(`uniform sampler2D a,b,c;uniform vec3 sh,hi;uniform float k,v;void main(){vec3 o=texture2D(a,u).rgb;o+=(texture2D(b,u).rgb*.55+texture2D(c,u).rgb*.75)*k;
   float l=dot(o,vec3(.3,.59,.11));o=mix(vec3(l),o,1.05);o=mix(o,o*o*(3.-2.*o),.3);o*=mix(sh,hi,smoothstep(.05,.8,l));vec2 d=u-.5;o*=1.-v*smoothstep(.12,.62,dot(d,d)*1.45);gl_FragColor=vec4(o+(fract(sin(dot(u,vec2(12.9,78.2)))*43758.5)-.5)/255.,1.);}`,{a:{value:null},b:{value:null},c:{value:null},sh:{value:new T.Vector3(1,1,1)},hi:{value:new T.Vector3(1,1,1)},k:{value:.6},v:{value:.5}});P.on=true}}catch(e){P.on=false;P.why=String(e)}
 const GR=[[[.95,.96,1.1],[1.03,1.01,.97],.5],[[.92,1,1.1],[1.01,1.01,1.02],.3],[[1,.97,1],[.97,.96,.95],.16],[[.92,.92,1.2],[1.05,.98,1.07],.72]];
 const pass=(m,to)=>{qd.material=m;ren.setRenderTarget(to);ren.render(sc,cam2)};
 function render(s,c){if(!P.on||qual>0){ren.render(s,c);return}const w=ren.domElement.width,h=ren.domElement.height;if(w!==W||h!==H){W=w;H=h;rt.setSize(w,h);const a=w>>2||1,b=h>>2||1;b1.setSize(a,b);b2.setSize(a,b);q1.setSize(a>>1||1,b>>1||1);q2.setSize(a>>1||1,b>>1||1)}
  ren.setRenderTarget(rt);ren.render(s,c);const i=ren.info.render,n=[i.calls,i.triangles];
  const u=mU.uniforms,blur=(x,y,d)=>{u.a.value=x.texture;u.p.value.set(d/x.width,0);pass(mU,y);u.a.value=y.texture;u.p.value.set(0,d/x.height);pass(mU,x)};
  mB.uniforms.a.value=rt.texture;mB.uniforms.p.value.set(1/w,1/h);const g=GR[Math.max(0,MAPS.indexOf(TH))]||GR[0];mB.uniforms.th.value=g===GR[1]||g===GR[2]?.96:.86;pass(mB,b1);blur(b1,b2,1);u.a.value=b1.texture;u.p.value.set(0,0);pass(mU,q1);blur(q1,q2,1);blur(q1,q2,2);
  const v=mC.uniforms;v.a.value=rt.texture;v.b.value=b1.texture;v.c.value=q1.texture;v.sh.value.set(...g[0]);v.hi.value.set(...g[1]);v.k.value=g[2];pass(mC,null);P.calls=n[0];P.tri=n[1]}
 /* small stones, planks and tufts; own random stream so the shared map stays identical */
 function scatter(){const r=seeded(99+MAPS.indexOf(TH)),o=new T.Object3D(),col=new T.Color(),snow=TH.deco=='pine',sand=TH.deco=='cactus',neon=TH.deco=='neon';const inst=(g,n,f,sh)=>{const m=new T.InstancedMesh(g,new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide}),n);let i=0;for(let t=0;i<n&&t<n*4;t++){const x=20+r()*(M-40),y=20+r()*(M-40);if(blocked(x,y,5)||snow&&HF&&ground(x,y)<-34)continue;f(o,col,x,y);o.position.y+=ground(x,y);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,col);i++}m.count=i;m.frustumCulled=false;m.receiveShadow=true;m.userData.baked=m.userData.keep=true;scene.add(m)};
  const q=COARSE?.5:1;
  inst(new T.DodecahedronGeometry(1,0),Math.round(900*q),(o,c,x,y)=>{const s=.7+r()*r()*3.4;o.position.set(x,s*.25,y);o.rotation.set(r()*3,r()*6,r()*3);o.scale.set(s*1.2,s*.7,s);c.setHex(snow?0xc6d4e2:sand?0xb98f55:neon?0x3b3a4c:0x7d6650).multiplyScalar(.75+r()*.45)});
  const blade=new T.BufferGeometry(),v=[];for(let i=0;i<7;i++){const a=i*.9,l=.7+((i*37)%10)/18,x=Math.cos(a),z=Math.sin(a);v.push(x*.1-z*.09,0,z*.1+x*.09,x*.1+z*.09,0,z*.1-x*.09,x*.62*l,l,z*.62*l)}blade.setAttribute('position',new T.Float32BufferAttribute(v,3));blade.computeVertexNormals();
  if(!neon)inst(blade,Math.round(1000*q),(o,c,x,y)=>{const s=4+r()*7;o.position.set(x,0,y);o.rotation.set(0,r()*6,0);o.scale.set(s,s*(.7+r()*.6),s);c.setHex(snow?0x9fb6a8:sand?0xb59a4a:0x8a8446).lerp(new T.Color(snow?0xe8f0f6:0x6b7a3a),r()*.6)});
  inst(new T.BoxGeometry(1,1,1),Math.round(160*q),(o,c,x,y)=>{o.position.set(x,.6,y);o.rotation.set(0,r()*6,(r()-.5)*.08);const p=r();o.scale.set(p<.5?16+r()*14:5,1,p<.5?3:4);c.setHex(p<.5?0x8a6438:[0xb5452f,0x6b7178,0xd9a53a][Math.floor(r()*3)]).multiplyScalar(.7+r()*.4)})}
 const tone=()=>{const f=FITS.find(x=>x[0]==(save.fit||'basic'))||FITS[0];return{sl:matte(new T.Color(f[3]).lerp(new T.Color(0x3a4250),.28)),gl:matte({suit:0xf2f2f2,knight:0xb9c2d0,gold:0xe9c25a,hero:0xc4242c,basic:0xe0a030,maid:0xffffff,mascot:0xffe6bd,clown:0xffffff}[f[0]]||0x2a2f38)}};
 return{gun,barrel,hands,tone,render,scatter,post:P,metal,matte}})();
// anything drawn before this file arrived is rebuilt with the new look
if(GFX.gun){lobMap=-1;lobKey='';for(const k in thumbs)delete thumbs[k]}
