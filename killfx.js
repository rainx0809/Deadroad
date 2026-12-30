/* Kill effects. Every particle is one instance of a camera-facing quad with a picture from a small painted atlas, so a whole
   effect is a single draw call. The shop plays the same effects on a character. Without this file the old coloured sparks are used. */
KILLFX=(()=>{
 if(!T)return null;
 const TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),MAX=520;
 const GLOW=0,FLAME=1,PUFF=2,RING=3,SPARK=4,PAPER=5,CURL=6,COIN=7,GHOST=8,BEAM=9,POUCH=10,SHEEP=11,STAR=12,PETAL=13,RAYS=14,WISP=15,SHARD=16,FLAKE=17,CRYSTAL=18,ROWS=5;
 let atlas=null;
 function paint(){const S=256,c=document.createElement('canvas');c.width=S*4;c.height=S*ROWS;const x=c.getContext('2d');
  const cell=(i,f)=>{x.save();x.translate((i%4)*S+S/2,(i>>2)*S+S/2);x.beginPath();x.rect(-S/2,-S/2,S,S);x.clip();x.lineJoin=x.lineCap='round';f();x.restore()};
  const rad=(r,st,ox=0,oy=0)=>{const g=x.createRadialGradient(ox,oy,0,ox,oy,r);st.forEach(([p,c])=>g.addColorStop(p,c));return g},disc=(r,f,ox=0,oy=0)=>{x.fillStyle=f;x.beginPath();x.arc(ox,oy,r,0,TAU);x.fill()},W=a=>`rgba(255,255,255,${a})`;
  const star=(n,R,r)=>{x.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,q=i%2?r:R;x.lineTo(Math.cos(a)*q,Math.sin(a)*q)}x.closePath()};
  cell(GLOW,()=>disc(118,rad(118,[[0,W(1)],[.18,W(.75)],[.45,W(.25)],[1,W(0)]])));
  cell(FLAME,()=>{for(let i=0;i<26;i++){const a=i*2.4,d=Math.sqrt(i/26)*62,r=52-d*.35;disc(r,rad(r,[[0,W(.36)],[.6,W(.17)],[1,W(0)]],Math.cos(a)*d,Math.sin(a)*d),Math.cos(a)*d,Math.sin(a)*d)}});
  cell(PUFF,()=>{const l=[[0,0,62]];for(let i=0;i<9;i++){const a=i*TAU/9;l.push([Math.cos(a)*58,Math.sin(a)*54,36+i%3*5])}for(const[a,b,r]of l)disc(r,'#d6d3de',a,b+5);for(const[a,b,r]of l)disc(r*.93,rad(r,[[0,'#fff'],[.7,'#fbfaff'],[1,'#ece9f4']],a-r*.2,b-r*.3),a,b)});
  cell(RING,()=>{const g=x.createRadialGradient(0,0,70,0,0,118);g.addColorStop(0,W(0));g.addColorStop(.62,W(.35));g.addColorStop(.82,W(1));g.addColorStop(1,W(0));disc(118,g)});
  cell(SPARK,()=>{disc(60,rad(60,[[0,W(.7)],[1,W(0)]]));x.fillStyle='#fff';star(4,114,13);x.fill();x.rotate(Math.PI/4);star(4,52,9);x.fill()});
  cell(PAPER,()=>{const g=x.createLinearGradient(-80,-100,80,100);g.addColorStop(0,'#fff');g.addColorStop(.5,'#e4e4e4');g.addColorStop(1,'#fff');x.fillStyle=g;x.fillRect(-62,-100,124,200)});
  cell(CURL,()=>{x.strokeStyle='#fff';x.lineWidth=17;x.beginPath();for(let i=0;i<=60;i++){const q=i/60;x.lineTo(Math.sin(q*TAU*2.2)*34,-104+q*208)}x.stroke()});
  cell(COIN,()=>{disc(108,'#8a5a06');disc(101,rad(150,[[0,'#fff3b0'],[.45,'#ffd23e'],[1,'#d99a12']],-35,-45));x.strokeStyle='#b87a0c';x.lineWidth=9;x.beginPath();x.arc(0,0,78,0,TAU);x.stroke();x.fillStyle='#fff0a0';x.strokeStyle='#a56a08';star(5,54,25);x.fill();x.stroke();x.fillStyle=W(.6);x.beginPath();x.ellipse(-50,-56,26,10,-.8,0,TAU);x.fill()});
  cell(GHOST,()=>{const body=()=>{x.beginPath();x.moveTo(-66,62);x.bezierCurveTo(-84,-50,-52,-100,0,-100);x.bezierCurveTo(52,-100,84,-50,66,62);x.bezierCurveTo(54,92,40,58,26,76);x.bezierCurveTo(12,112,-8,70,-22,84);x.bezierCurveTo(-38,104,-52,72,-66,62)};x.shadowColor='#8fdcff';x.shadowBlur=26;const g=x.createLinearGradient(0,-100,0,96);g.addColorStop(0,'#fff');g.addColorStop(.55,'#e2f5ff');g.addColorStop(1,'rgba(170,222,255,.55)');x.fillStyle=g;body();x.fill();x.shadowBlur=0;x.fillStyle='#27405e';for(const s of[-1,1]){x.beginPath();x.ellipse(s*25,-34,10,15,0,0,TAU);x.fill()}x.fillStyle='#fff';for(const s of[-1,1])disc(4.5,'#fff',s*25+3,-40);for(const s of[-1,1])disc(11,'rgba(255,150,180,.6)',s*42,-10);x.strokeStyle='#27405e';x.lineWidth=6;x.beginPath();x.arc(0,-14,11,.25,Math.PI-.25);x.stroke()});
  cell(BEAM,()=>{for(let i=-60;i<60;i++){const a=Math.pow(Math.cos(i/60*Math.PI/2),2),g=x.createLinearGradient(0,-120,0,120);g.addColorStop(0,W(0));g.addColorStop(.45,W(a*.55));g.addColorStop(.92,W(a));g.addColorStop(1,W(0));x.fillStyle=g;x.fillRect(i,-120,1,240)}});
  cell(POUCH,()=>{x.strokeStyle='#7a0f1c';x.lineWidth=8;const g=rad(150,[[0,'#ff6a70'],[.55,'#e0263c'],[1,'#a01226']],-25,10);x.fillStyle=g;x.beginPath();x.moveTo(-34,-40);x.bezierCurveTo(-120,10,-112,104,0,104);x.bezierCurveTo(112,104,120,10,34,-40);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(-30,-44);x.lineTo(-56,-98);x.quadraticCurveTo(-28,-84,-18,-104);x.quadraticCurveTo(0,-84,18,-104);x.quadraticCurveTo(28,-84,56,-98);x.lineTo(30,-44);x.closePath();x.fill();x.stroke();x.strokeStyle='#ffd23e';x.lineWidth=14;x.beginPath();x.moveTo(-36,-42);x.lineTo(36,-42);x.stroke();disc(37,'#ffd23e',0,36);x.fillStyle='#c41a30';x.font='900 52px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('福',0,39)});
  cell(SHEEP,()=>{for(let i=0;i<11;i++){const a=i*TAU/11;disc(36,'#d9d4e2',Math.cos(a)*66,Math.sin(a)*60+4)}for(let i=0;i<11;i++){const a=i*TAU/11;disc(33,'#fff',Math.cos(a)*66,Math.sin(a)*60)}disc(66,'#fff');x.fillStyle='#e9b99c';for(const s of[-1,1]){x.beginPath();x.ellipse(s*66,2,24,12,s*.4,0,TAU);x.fill()}x.fillStyle='#ffdcc6';x.beginPath();x.ellipse(0,14,48,50,0,0,TAU);x.fill();for(const[a,b]of[[-26,-34],[0,-42],[26,-34]])disc(23,'#fff',a,b);for(const s of[-1,1]){disc(8,'#33262b',s*20,10);disc(3,'#fff',s*20+2,7);disc(9,'rgba(255,120,150,.5)',s*32,28)}x.strokeStyle='#33262b';x.lineWidth=5;x.beginPath();x.arc(-7,31,7,0,Math.PI);x.stroke();x.beginPath();x.arc(7,31,7,0,Math.PI);x.stroke()});
  cell(STAR,()=>{x.fillStyle='#fff';x.strokeStyle='#fff';x.lineWidth=20;star(5,92,46);x.fill();x.stroke()});
  cell(PETAL,()=>{const g=x.createLinearGradient(0,-100,0,100);g.addColorStop(0,'#fff');g.addColorStop(1,'#e8d2d8');x.fillStyle=g;x.beginPath();x.moveTo(0,100);x.bezierCurveTo(-96,30,-70,-90,-14,-98);x.lineTo(0,-76);x.lineTo(14,-98);x.bezierCurveTo(70,-90,96,30,0,100);x.fill()});
  cell(RAYS,()=>{for(let i=0;i<14;i++){x.save();x.rotate(i*TAU/14);x.fillStyle=rad(120,[[0,W(.9)],[1,W(0)]]);const w=i%2?.11:.06;x.beginPath();x.moveTo(0,0);x.lineTo(120*Math.cos(w),120*Math.sin(w));x.lineTo(120*Math.cos(w),-120*Math.sin(w));x.fill();x.restore()}});
  cell(WISP,()=>{const g=x.createLinearGradient(0,-110,0,110);g.addColorStop(0,W(0));g.addColorStop(.75,W(.85));g.addColorStop(1,W(.2));x.fillStyle=g;x.beginPath();x.moveTo(8,-112);x.bezierCurveTo(-20,-40,44,-10,30,60);x.bezierCurveTo(20,112,-30,108,-32,58);x.bezierCurveTo(-34,10,16,-30,8,-112);x.fill()});
  const gem=(l,a,b,d)=>{const g=x.createLinearGradient(-60,-100,60,100);g.addColorStop(0,a);g.addColorStop(1,b);x.fillStyle=g;x.strokeStyle=d;x.lineWidth=5;x.beginPath();l.forEach(p=>x.lineTo(...p));x.closePath();x.fill();x.stroke()},face=(l,f)=>{x.fillStyle=f;x.beginPath();l.forEach(p=>x.lineTo(...p));x.closePath();x.fill()};
  cell(SHARD,()=>{gem([[-10,-108],[44,-30],[26,96],[-34,70],[-48,-24]],'#fff','#a9dcf8','#e8f8ff');face([[-10,-108],[44,-30],[4,-12]],W(.75));face([[4,-12],[26,96],[-34,70]],'rgba(70,160,220,.35)')});
  cell(FLAKE,()=>{x.strokeStyle='#fff';x.lineWidth=13;for(let i=0;i<6;i++){x.save();x.rotate(i*TAU/6);x.beginPath();x.moveTo(0,0);x.lineTo(0,-106);x.moveTo(-30,-92);x.lineTo(0,-62);x.lineTo(30,-92);x.moveTo(-19,-56);x.lineTo(0,-36);x.lineTo(19,-56);x.stroke();x.restore()}});
  cell(CRYSTAL,()=>{const s=(x0,w,h,r)=>{x.save();x.translate(x0,112);x.rotate(r);gem([[-w,0],[-w,-h*.72],[0,-h],[w,-h*.72],[w,0]],'#f4fcff','#6cc0ee','#d8f4ff');face([[-w,0],[-w,-h*.72],[0,-h],[-w*.25,-h*.66],[-w*.25,0]],W(.6));face([[w*.45,0],[w*.45,-h*.62],[w,-h*.72],[w,0]],'rgba(40,120,200,.35)');x.restore()};s(-62,22,128,-.32);s(62,22,120,.34);s(-36,27,176,-.12);s(38,26,164,.14);s(0,36,218,0)});
  const t=new T.CanvasTexture(c);t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t}
 const cols={},rgb=c=>cols[c]||(cols[c]=new T.Color(c));
 class Sys{
  constructor(k=1){this.l=[];this.k=k;const g=this.g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);
   this.a={};for(const[n,s]of[['at',3],['sz',4],['tone',4],['pic',2]]){const b=new T.InstancedBufferAttribute(new Float32Array(MAX*s),s);b.setUsage(T.DynamicDrawUsage);g.setAttribute(n,b);this.a[n]=b}g.instanceCount=0;
   this.m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,uniforms:{H:{value:1},K:{value:k},Z:{value:0},map:{value:atlas||(atlas=paint())}},
    // sz: half width, half height, turn, lying flat; pic: atlas cell, how much it adds light
    vertexShader:`attribute vec3 at;attribute vec4 sz,tone;attribute vec2 pic;uniform float K;varying vec2 u;varying vec4 c;varying float ad;
void main(){float s=sin(sz.z),k=cos(sz.z);vec2 q=position.xy*sz.xy;q=vec2(q.x*k-q.y*s,q.x*s+q.y*k);vec3 p=at;if(sz.w>.5)p+=vec3(q.x,0.,q.y);vec4 m=modelViewMatrix*vec4(p,1.);if(sz.w<.5)m.xy+=q*K;gl_Position=projectionMatrix*m;
c=tone;if(K==1.)c.a*=smoothstep(12.,55.,-m.z);ad=pic.y;u=(vec2(mod(pic.x,4.),${ROWS-1}.-floor(pic.x/4.+.01))+position.xy*.48+.5)*vec2(.25,${1/ROWS});}`,
    fragmentShader:`uniform sampler2D map;uniform float Z;varying vec2 u;varying vec4 c;varying float ad;void main(){vec4 t=texture2D(map,u);float a=t.a*c.a;if(a<.004)discard;gl_FragColor=vec4(t.rgb*c.rgb*a,a*(1.-ad*(1.-Z)));}`}));
   this.m.frustumCulled=false;this.m.renderOrder=6;this.m.userData.keep=true}
  put(o){if(this.l.length<MAX)this.l.push({t:-(o.d||0),x:0,y:0,z:0,vx:0,vy:0,vz:0,s0:5,s1:5,w:1,life:1,col:0xffffff,a:1,ad:0,gr:0,drag:0,r:0,vr:0,fl:0,ph:Math.random()*TAU,flat:0,fi:0,fo:3,wob:0,floor:-1e9,...o})}
  step(dt){const A=this.a,live=[];let i=0;for(const p of this.l){p.t+=dt;if(p.t<0){live.push(p);continue}const q=p.t/p.life;if(q>=1)continue;live.push(p);
    const d=Math.exp(-p.drag*dt);p.vx*=d;p.vz*=d;p.vy=p.vy*d-p.gr*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<p.floor){p.y=p.floor;if(p.vy<0)p.vy*=-.42;p.vx*=.7;p.vz*=.7;if(p.lie)p.vr=p.fl=0}p.r+=p.vr*dt;
    const e=1-(1-q)**3,pop=p.pop?(b=>b<1?1+2.2*(b-1)**3+1.2*(b-1)**2:1)(Math.min(1,p.t/p.pop)):1,s=(p.s0+(p.s1-p.s0)*e)*Math.max(0,pop)*(p.puls?1+Math.sin(p.t*p.puls+p.ph)*.12:1),f=p.fl?Math.cos(p.t*p.fl+p.ph):1,ox=p.wob?Math.sin(p.t*3.4+p.ph)*p.wob:0;
    const c=rgb(p.col),c2=p.col2===undefined?c:rgb(p.col2),g=p.tw?.45+.55*Math.abs(Math.sin(p.t*p.tw+p.ph)):1,sh=p.fl?.72+.28*Math.abs(f):1;
    A.at.setXYZ(i,p.x+ox,p.y,p.z+ox*.5);A.sz.setXYZW(i,s*p.w*(Math.abs(f)<.08?.08:f),s*(p.h||1),p.r,p.flat);A.tone.setXYZW(i,(c.r+(c2.r-c.r)*q)*sh,(c.g+(c2.g-c.g)*q)*sh,(c.b+(c2.b-c.b)*q)*sh,p.a*g*Math.min(1,(1-q)*p.fo)*(p.fi?Math.min(1,q*p.fi):1));A.pic.setXY(i,p.c,p.ad);i++}
   this.l=live;this.g.instanceCount=i;this.m.visible=i>0;if(i)for(const n in A)A[n].needsUpdate=true}
  // plays one effect at a point on the ground; k makes it bigger, m is the share of small pieces
  play(id,x,y,z,k=1,m=1){const f=FX[id];if(!f)return false;const S=this,P=o=>{const q={...o};for(const n of['vx','vy','vz','s0','s1','gr','wob'])if(q[n])q[n]*=k;q.x=x+(o.x||0)*k;q.y=y+(o.y||0)*k;q.z=z+(o.z||0)*k;if(o.bounce)q.floor=y+o.bounce*k;S.put(q)};
   const n=(c,fn)=>{c=Math.max(1,Math.round(c*m));for(let i=0;i<c;i++)fn(i,c)},ball=(v,up=0)=>{const a=Math.random()*TAU,b=Math.acos(rnd(-1,1)),s=v*rnd(.55,1);return{vx:Math.cos(a)*Math.sin(b)*s,vz:Math.sin(a)*Math.sin(b)*s,vy:Math.cos(b)*s+up}};
   const flash=(col,s,y=26,l=.22)=>{if(!CALM)P({c:GLOW,y,s0:s*.5,s1:s,life:l,col,a:.8,ad:1,fo:1})},ring=(col,s,l=.55,d=0,a=.9)=>P({c:RING,y:2.5,flat:1,s0:6,s1:s,life:l,col,a,ad:1,fo:1.4,d}),pick=l=>l[Math.random()*l.length|0];
   f({P,n,ball,flash,ring,pick});return true}}
 const FX={
  party({P,n,ball,flash,ring,pick}){const C=[0xffc21a,0x54e07a,0xff5a9a,0x2ff3e0,0xb57bff,0xff7a3c];flash(0xfff2c0,46);ring(0xffe08a,58,.5);P({c:RAYS,y:28,s0:14,s1:50,life:.4,col:0xfff0b0,a:.8,ad:1,fo:1.5,vr:1.5});
   n(62,i=>P({c:PAPER,y:26,...ball(150,115),drag:2.1,gr:135,s0:2.7,s1:2.5,w:.62,life:rnd(1.5,2.5),col:pick(C),r:rnd(0,6),vr:rnd(-5,5),fl:rnd(7,15),fo:5,bounce:1.2,lie:1,d:i%2?.09:0}));
   n(12,()=>P({c:CURL,y:26,...ball(95,135),drag:1.9,gr:115,s0:3,s1:8.5,w:.55,life:rnd(1.3,2),col:pick(C),r:rnd(0,6),vr:rnd(-4,4),fl:4}));
   n(10,()=>P({c:STAR,y:28,...ball(120,70),drag:3,gr:40,s0:4.5,s1:1.5,life:rnd(.6,1.1),col:pick(C),r:rnd(0,6),vr:rnd(-5,5)}))},
  ghost({P,n,flash,ring}){flash(0xaee4ff,34,22,.4);ring(0x8fd8ff,40,.9,0,.7);P({c:BEAM,y:46,s0:44,s1:52,w:.42,life:1.9,col:0x8fd4ff,a:.5,ad:1,fi:5,fo:2.5});
   P({c:GLOW,y:24,vy:27,s0:16,s1:30,life:2.3,col:0x7fcfff,a:.5,ad:1,fi:4,fo:2.5,wob:3,ph:0});P({c:GHOST,y:20,vy:27,s0:12,s1:14,life:2.3,a:.96,fi:5,fo:2.6,wob:3,ph:0,pop:.35});P({c:RING,y:37,vy:27.5,s0:6,s1:6.5,w:1,h:.3,life:2.3,col:0xffe89a,a:1,ad:.5,fi:4,fo:2.6,wob:3,ph:0});
   n(16,()=>{const a=rnd(0,TAU),r=rnd(7,17);P({c:WISP,x:Math.cos(a)*r,z:Math.sin(a)*r,y:rnd(2,18),vy:rnd(24,50),s0:rnd(3,5.5),s1:1.5,w:.7,life:rnd(.9,1.7),col:0xc4ecff,a:.75,ad:.6,fi:5,fo:2,wob:2.5,d:rnd(0,.7)})});
   n(16,()=>P({c:SPARK,x:rnd(-16,16),z:rnd(-16,16),y:rnd(4,34),vy:rnd(12,34),s0:2.6,s1:1,life:rnd(.8,1.6),col:0xffffff,ad:1,fi:4,tw:7,d:rnd(0,.8)}))},
  fire({P,n,ball,flash,ring}){flash(0xffc070,62,24,.26);ring(0xff8a2b,72,.5);P({c:RING,y:2.2,flat:1,s0:10,s1:40,life:.9,col:0xff4a0a,a:.7,ad:1,fo:1.2,d:.08});
   n(13,()=>P({c:PUFF,y:rnd(16,30),...ball(30,30),drag:1.6,s0:7,s1:18,life:rnd(1.1,1.8),col:0x4a403c,col2:0x24211f,a:.42,fi:5,fo:1.3,r:rnd(0,6),vr:rnd(-.8,.8),d:rnd(.12,.34)}));
   n(24,()=>P({c:FLAME,y:rnd(14,30),...ball(74,26),drag:3.4,s0:9,s1:23,life:rnd(.42,.85),col:0xffc24a,col2:0xe02a04,a:.95,ad:.85,fo:1.7,r:rnd(0,6),vr:rnd(-2,2),d:rnd(0,.1)}));
   n(9,i=>{const a=i*TAU/9;P({c:WISP,x:Math.cos(a)*13,z:Math.sin(a)*13,y:9,vy:26,s0:10,s1:15,w:.85,life:rnd(.6,1),col:0xffb03a,col2:0xff3a08,a:.9,ad:.9,fi:6,fo:1.6,d:rnd(.05,.28)})});
   n(34,()=>P({c:GLOW,y:22,...ball(135,75),drag:1.3,gr:95,s0:2.5,s1:.9,life:rnd(.7,1.5),col:0xffd66a,col2:0xff4a0a,ad:1,fo:2,tw:9,bounce:1}))},
  titan({P,n,ball,flash,ring}){// a glowing hammer of light falls, then the ground bursts
   const d=.2;P({c:BEAM,y:60,s0:60,s1:62,w:.3,life:.42,col:0xffa040,a:.8,ad:1,fo:3});P({c:SPARK,y:120,vy:-560,s0:20,s1:26,life:d,col:0xffd27a,ad:1,fo:30});
   ring(0xffb040,86,.5,d);ring(0xff4a0a,58,.8,d+.08,.8);ring(0xffe0a0,40,.35,d);P({c:RAYS,y:20,s0:20,s1:62,life:.45,col:0xffb050,a:.85,ad:1,fo:1.5,d});P({c:GLOW,y:20,s0:34,s1:66,life:.35,col:0xffd27a,a:CALM?.3:.8,ad:1,fo:1,d});
   n(16,()=>P({c:PUFF,y:rnd(6,20),...ball(60,24),drag:2.2,s0:8,s1:21,life:rnd(1,1.7),col:0x5a4a42,col2:0x24211f,a:.5,fi:7,fo:1.3,r:rnd(0,6),vr:rnd(-1,1),d:d+rnd(0,.08)}));
   n(20,()=>P({c:FLAME,y:rnd(8,18),...ball(110,40),drag:3.6,s0:8,s1:19,life:rnd(.35,.7),col:0xffc24a,col2:0xe02a04,a:.95,ad:.85,fo:1.7,r:rnd(0,6),d}));
   n(26,i=>P({c:PAPER,y:14,...ball(150,120),drag:.9,gr:260,s0:rnd(1.6,3.6),s1:rnd(1.4,3),w:rnd(.5,1),life:rnd(1.2,2),col:[0xb04a1c,0x4a525e,0xe2a520,0x8b95a1][i%4],r:rnd(0,6),vr:rnd(-9,9),fl:rnd(4,10),fo:5,bounce:1.4,lie:1,d}));
   n(34,()=>P({c:GLOW,y:14,...ball(190,95),drag:1.2,gr:170,s0:2.700,s1:.9,life:rnd(.6,1.4),col:0xffe08a,col2:0xff4a0a,ad:1,fo:2,tw:9,bounce:1,d}))},
  storm({P,n,ball,flash,ring}){// bolts strike one after another, a dragon's coil of light climbs, then everything bursts outward
   const d=.16;for(const[x,z,t]of[[0,0,d],[-16,9,.02],[15,-8,.08],[4,15,.3]]){P({c:BEAM,x,z,y:70,s0:140,s1:142,w:.09,life:.2,col:0xe8fbff,ad:1,fo:3,d:t});P({c:BEAM,x,z,y:70,s0:140,s1:146,w:.2,life:.3,col:0x4fb8ff,a:.6,ad:1,fo:2,d:t})}
   flash(0xbfeaff,48,24,.3);ring(0x7ae8ff,88,.55,d);ring(0x9a7bff,60,.85,d+.1,.8);P({c:RAYS,y:26,s0:18,s1:60,life:.5,col:0x8ae0ff,a:.85,ad:1,fo:1.5,vr:1.4,d});if(!CALM)P({c:GLOW,y:24,s0:30,s1:62,life:.3,col:0xc8f0ff,a:.8,ad:1,fo:1,d});
   n(38,i=>{const a=i*.5,h=i/38;P({c:SPARK,x:Math.cos(a)*(20-h*10),z:Math.sin(a)*(20-h*10),y:4+h*74,vy:26,s0:6-h*2,s1:1.5,life:.75,col:i%3?0x7ae8ff:0xa58bff,ad:1,fi:9,fo:2,d:d+h*.45})});
   n(12,()=>P({c:PUFF,y:rnd(6,24),...ball(70,24),drag:2.2,s0:8,s1:22,life:rnd(1,1.7),col:0x7a86b8,col2:0x2a3260,a:.4,fi:7,fo:1.3,r:rnd(0,6),vr:rnd(-1,1),d}));
   n(20,i=>P({c:PAPER,y:18,...ball(150,120),drag:.9,gr:260,s0:rnd(1.6,3.6),s1:rnd(1.4,3),w:rnd(.4,.9),life:rnd(1.2,2),col:[0xdfe6f6,0x1b2a6e,0xf0b93a][i%3],r:rnd(0,6),vr:rnd(-9,9),fl:rnd(4,10),fo:5,bounce:1.4,lie:1,d}));
   n(36,()=>P({c:GLOW,y:20,...ball(210,100),drag:1.3,gr:120,s0:2.8,s1:.9,life:rnd(.6,1.3),col:0xe6fbff,col2:0x3a5aff,ad:1,fo:2,tw:14,bounce:1,d}))},
  gold({P,n,ball,flash,ring}){flash(0xffe08a,50,24,.32);ring(0xffd23e,62,.7);P({c:RAYS,y:27,s0:22,s1:46,life:1.1,col:0xffd860,a:.7,ad:1,fi:9,fo:1.5,vr:.7});P({c:BEAM,y:50,s0:52,s1:56,w:.34,life:1.3,col:0xffc93a,a:.5,ad:1,fi:7,fo:1.6});
   n(34,i=>{const a=rnd(0,TAU),v=rnd(18,64);P({c:COIN,y:20,vx:Math.cos(a)*v,vz:Math.sin(a)*v,vy:rnd(95,175),gr:215,s0:4,s1:4,life:rnd(1.8,2.5),fl:rnd(8,15),fo:7,bounce:4,d:i*.013})});
   n(26,()=>P({c:SPARK,x:rnd(-20,20),z:rnd(-20,20),y:rnd(6,66),vy:rnd(-22,-5),s0:4,s1:1.5,life:rnd(.6,1.2),col:0xfff3b8,ad:1,fi:5,tw:9,d:rnd(.1,1.1)}))},
  stardust({P,n,ball,flash,ring,pick}){const C=[0x8fe9ff,0xffe27a,0xffffff,0xa58bff];
   n(22,()=>{const a=rnd(0,TAU),r=rnd(26,40),h=rnd(-18,26);P({c:SPARK,x:Math.cos(a)*r,z:Math.sin(a)*r,y:26+h,vx:-Math.cos(a)*r*4,vz:-Math.sin(a)*r*4,vy:-h*4,s0:1.5,s1:4,life:.25,col:pick(C),ad:1,fo:9})});
   P({c:GLOW,y:26,s0:3,s1:18,life:.27,col:0x9a7bff,ad:1,fo:9});if(!CALM)P({c:GLOW,y:26,s0:26,s1:60,life:.3,col:0xc4d8ff,a:.85,ad:1,fo:1,d:.25});P({c:SPARK,y:26,s0:12,s1:48,life:.42,col:0xe8f4ff,ad:1,fo:1.5,vr:.7,d:.25});
   for(const[s,c,d,h]of[[60,0x8fe9ff,.25,.32],[44,0xa58bff,.33,.9]])P({c:RING,y:26,s0:8,s1:s,h,r:.35,life:.75,col:c,a:.8,ad:1,fo:1.5,d});
   for(const[c,s,a]of[[0x5a3cff,30,.38],[0x2a9adf,23,.34],[0xff5ad0,19,.25]])P({c:FLAME,x:rnd(-9,9),y:26+rnd(-6,6),s0:10,s1:s,life:1.7,col:c,a,ad:.9,fi:7,fo:1.6,vr:.5,d:.27});
   n(46,()=>P({c:Math.random()<.3?STAR:SPARK,y:26,...ball(118,10),drag:2.5,s0:3.8,s1:1.5,life:rnd(1,2.1),col:pick(C),ad:.85,tw:rnd(4,9),r:rnd(0,1),vr:rnd(-1,1),d:.26}))},
  frost({P,n,ball,flash,ring,pick}){const d=.46;ring(0xa8e4ff,30,.5,0,.7);P({c:CRYSTAL,y:28,s0:27,s1:27,w:.86,life:d+.05,pop:.22,fo:30,col:0x86c4ea,a:.96});P({c:GLOW,y:26,s0:20,s1:36,life:d+.1,col:0x4fb0ff,a:.28,ad:1,fi:5,fo:6});
   n(12,()=>P({c:SPARK,x:rnd(-14,14),z:rnd(-10,14),y:rnd(8,52),s0:4,s1:1.5,life:rnd(.25,.45),col:0xffffff,ad:1,fi:6,d:rnd(.05,.35)}));
   if(!CALM)P({c:GLOW,y:28,s0:24,s1:56,life:.26,col:0xd8f4ff,a:.85,ad:1,fo:1,d});ring(0x8fdcff,68,.6,d);ring(0xffffff,42,.7,d+.05,.7);
   n(40,()=>P({c:SHARD,y:rnd(14,42),...ball(125,70),drag:1.5,gr:210,s0:rnd(3.5,8.5),s1:3.4,w:.7,life:rnd(1,1.9),col:pick([0xcdeeff,0x8fd0f4,0x5fb0e8]),r:rnd(0,6),vr:rnd(-9,9),fl:rnd(4,10),fo:5,bounce:1.8,lie:1,d}));
   n(9,()=>P({c:PUFF,y:rnd(8,28),...ball(58,10),drag:2.6,s0:7,s1:rnd(13,19),life:rnd(.8,1.4),col:0xb8def5,a:.3,fi:7,fo:1.5,r:rnd(0,6),vr:rnd(-.7,.7),d}));
   n(20,()=>P({c:FLAKE,x:rnd(-30,30),z:rnd(-30,30),y:rnd(28,64),vy:rnd(-17,-8),s0:rnd(2,4.2),s1:2,life:rnd(1.4,2.5),col:pick([0xffffff,0xcdf0ff]),a:.95,ad:.3,fi:5,wob:3.500,r:rnd(0,6),vr:rnd(-1.6,1.6),d:d+rnd(0,.35)}))},
  wool({P,n,ball,flash,ring}){flash(0xffeef4,36,24,.25);ring(0xffd9e6,46,.55,0,.7);
   n(20,()=>P({c:PUFF,y:22,...ball(66,26),drag:2.9,gr:-5,s0:5,s1:rnd(8,13),life:rnd(1,1.7),col:Math.random()<.35?0xffe0ea:0xffffff,a:.97,r:rnd(0,6),vr:rnd(-1,1),pop:.2,fo:3.5}));
   P({c:SHEEP,y:24,vy:74,gr:62,s0:14,s1:15,life:2.2,pop:.3,puls:6,fo:5,bounce:15,r:-.12,vr:.12,d:.08});
   n(16,()=>P({c:PUFF,x:rnd(-22,22),z:rnd(-22,22),y:rnd(26,54),vy:rnd(-13,-6),s0:2.4,s1:2,life:rnd(1.2,2.1),wob:3,fi:5,d:rnd(.2,.6)}));
   n(9,()=>P({c:STAR,y:26,...ball(82,34),drag:2.5,s0:3.5,s1:1.5,life:rnd(.7,1.2),col:0xffb3c9,r:rnd(0,6),vr:rnd(-3,3)}))},
  bok({P,n,ball,flash,ring,pick}){P({c:POUCH,y:22,vy:16,s0:11,s1:21,life:.45,pop:.16,puls:32,fo:14});const d=.43;
   if(!CALM)P({c:GLOW,y:30,s0:22,s1:54,life:.28,col:0xffd98a,a:.9,ad:1,fo:1,d});P({c:RAYS,y:30,s0:16,s1:52,life:.8,col:0xffd23e,a:.8,ad:1,fo:1.5,vr:1,d});ring(0xff6a4a,66,.6,d);ring(0xffd23e,46,.7,d+.08);
   n(24,()=>P({c:COIN,y:30,...ball(72,90),gr:190,s0:3.9,s1:3.9,life:rnd(1.4,2),fl:rnd(8,15),fo:6,bounce:4,d}));
   n(30,()=>P({c:PETAL,y:30,...ball(108,52),drag:2.5,gr:34,s0:3.4,s1:3,w:.75,life:rnd(1.4,2.3),col:pick([0xff8fa6,0xe23b4a,0xffe3ea,0xffc93e]),r:rnd(0,6),vr:rnd(-4,4),fl:rnd(4,9),fo:4,bounce:1,lie:1,d}));
   n(10,()=>P({c:SPARK,x:rnd(-24,24),z:rnd(-24,24),y:rnd(10,50),s0:5,s1:1.5,life:rnd(.5,.9),col:0xfff0b0,ad:1,fi:5,tw:8,d:rnd(.5,1.1)}))}};
 const main=new Sys();POOLS.push(main);if(on&&scene)scene.add(main.m);
 function play(id,o){const far=D(o.x-me.x,o.y-me.y);return main.play(id,o.x,o.z||0,o.y,Math.max(.9,Math.min(2.2,far/260))*(o.boss?1.5:1),main.l.length>260?.3:main.l.length>130||COARSE?.65:1)}
 // shop: a character falls over and the effect plays, again and again
 let demo=null,last='',at=0,prev=0,done=false;
 function show(act,sc,cam_,g,t){if(!act){if(demo)demo.m.visible=false,demo.l=[];last='';return}
  if(!demo)demo=new Sys(.3);if(demo.m.parent!==sc){demo.m.scale.setScalar(.3);demo.m.position.set(0,-9,0);sc.add(demo.m)}
  if(last!==sel){last=sel;at=t-.25;done=false;demo.l=[]}const dt=Math.min(.05,Math.max(0,t-prev));prev=t;let q=t-at;if(q>3.3){at=t;q=0;done=false}
  if(q>.6&&!done){done=true;demo.play(sel,0,0,0,1,1)}demo.step(dt);const f=Math.max(0,Math.min(1,(q-.6)/.38));g.rotation.z=f*f*1.5;g.position.y=g.userData.y0-f*6-Math.max(0,q-1.7)*20;g.visible=q<2.6;
  const a=cam_.aspect;cam_.position.set(0,5,Math.max(58,44/a));cam_.lookAt(0,1.5,0)}
 const thumbs={};
 function thumb_(id){if(!FX[id])return'';if(thumbs[id])return thumbs[id];try{
   if(!cr_){cr_=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});cr_.setSize(240,264,false)}
   const s=new Sys(1.0001),sc=new T.Scene(),cm=new T.PerspectiveCamera(30,240/264,1,900),at_={ghost:.8,bok:.75,gold:.62,wool:.5,stardust:.55,fire:.5,frost:.58}[id]||.4;s.m.material.uniforms.Z.value=1;sc.add(s.m);s.play(id,0,0,0);s.l=s.l.filter(p=>!p.flat);for(let q=0;q<at_;q+=.02)s.step(.02);cm.position.set(0,42,170);cm.lookAt(0,id=='ghost'?36:31,0);cr_.render(sc,cm);const u=cr_.domElement.toDataURL();s.g.dispose();s.m.material.dispose();return thumbs[id]=u}catch(_){return''}}
 const A={play,show,thumb:thumb_,main,Sys,FX};KILLFX=A;if(!document.getElementById('shop').hidden)shop();return A})();
