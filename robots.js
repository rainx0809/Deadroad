/* Five robot outfits. They replace the whole character, head included: char/rig.js hides the
   body mesh for them (ROBOT), so every joint is modelled here. GEARFX[outfit] and GEARFX[outfit_head] are called by gear() in char/rig.js: on(bone, K => ...)
   hangs parts on a bone, modelled around the bind pose (x forward, y up, z right, arms stretched out along z). */
if(typeof GEARFX!='undefined'&&GEARFX)(()=>{
 const Q=Math.PI/2,NW='로봇',DK=0x262a34,ST=0x8d97a8,ring=(n,f)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2;f(Math.cos(a),Math.sin(a),i)}};
 FITS.push(['tin','깡통 로봇 「깡통이」',600,0x3fa99c,0xf4e6c4,'robot',NW],['nyang','고양이 로봇 「냥냥이」',900,0xfbf3f6,0xff8fb4,'robot',NW],['droid','안드로이드 「제로」',1200,0xe9edf5,0x22e6ff,'robot',NW],['mecha','강습 메카 「선봉」',1700,0x24418f,0xff8a24,'robot',NW],['minititan','꼬마 거신',2200,0xb04a1c,0xffb52a,'robot',NW]);
 // a round plate facing forward (or back) and a ring facing the same way
 const plate=(K,c,r,t,x,y,z)=>K.G('disc',c,r,t,r,x,y,z,0,0,Q),hoop=(K,c,r,t,x,y,z)=>K.G('tor',c,r,r,t,x,y,z,0,Q,0);
 // arms: up(K,u,l,z,mid) hangs on the upper arm, fore(K,l,h,z,mid) on the forearm, hand(K,h,z), pad(K,z,side) on the shoulder
 const arms=({on,B,ARMS},o)=>{for(const[b,z]of ARMS){const u=B[b+1],l=B[b+2],h=B[b+3];if(o.pad)on(b,K=>o.pad(K,u,z));on(b+1,K=>o.up(K,u,l,z,(u[2]+l[2])/2,Math.abs(l[2]-u[2])));on(b+2,K=>o.fore(K,l,h,z,(l[2]+h[2])/2,Math.abs(h[2]-l[2])));on(b+3,K=>o.hand(K,h,z))}};
 const legs=({on,B,LEGS},o)=>{for(const[b,z]of LEGS){const a=B[b],k=B[b+1],f=B[b+2];on(b,K=>o.thigh(K,a,k,z,a[2]+z*.45));on(b+1,K=>o.shin(K,k,f,z,k[2]+z*1.1));on(b+2,K=>o.foot(K,f,z,f[2]+z*1.2))}};
 // fingers wrapped forward: three short blocks and a thumb
 const fingers=(K,c,h,z,s=1)=>{for(const y of[-1.25,0,1.25])K.B(c,2.1*s,1.05*s,1.7*s,.35,h[0]+.5,h[1]+y*s,h[2]+z*3.1*s);K.B(c,1.2*s,1.1*s,1.7*s,.35,h[0]+2*s,h[1]+.5*s,h[2]+z*1.2*s,0,z*.5)};
 Object.assign(GEARFX,{
 tin(c){const{on,w,fine}=c,A=shiny(0x3fa99c,.55),A2=shiny(0x2f8a80,.5),CR=0xf4e6c4,RD=shiny(0xe0483a,.6),BR=shiny(0xe5b04a,.9),bel=(K,x,y0,y1,z,r,n)=>{for(let i=0;i<n;i++)K.G('tor',i%2?ST:0x737d8e,r,r,3,x,y0+(y1-y0)*i/(n-1),z,Q,0,0)};
  on(0,K=>{K.B(A2,8.4,4.6,10.6*w,1.2,.2,21.4,0);for(const z of[-1,1])plate(K,BR,.55,.3,4.45,21.6,z*3.4*w)});
  on(1,K=>{K.S(DK,[[22.8,3.6,4.4],[27,3.6,4.4]]);for(let i=0;i<3;i++)K.S(ST,[[23.4+i*1.2,3.9,4.8],[23.9+i*1.2,4.35,5.25],[24.4+i*1.2,3.9,4.8]])});
  on(2,K=>{K.B(A,9.4,9,12*w,1.5,-.2,30,0);K.B(CR,.7,6.4,8.6*w,.35,4.55,30,0);
   plate(K,BR,2.05,.4,4.9,31.1,-1.9*w);plate(K,0xffffff,1.7,.5,4.95,31.1,-1.9*w);K.L(RD,[5.25,31.1,-1.9*w],[5.25,32.2,-1.15*w],.17,.12);for(let i=0;i<5;i++){const a=.4+i*.58;K.O(DK,.1,.17,.17,5.22,31.1+Math.sin(a)*1.3,-1.9*w+Math.cos(a)*1.3)}
   [0xff5a4a,0xffcf3f,0x4fe08a].forEach((q,i)=>K.O(lite(q),.5,.72,.72,4.95,32.2-i*1.85,2.6*w));for(let i=0;i<3;i++)K.B(DK,.3,.3,3.2*w,.1,4.95,28.6-i*.65,-1.9*w);
   for(const y of[26.6,33.4])for(const z of[-1,1])K.O(BR,.4,.5,.5,4.3,y,z*5*w);
   // the wind-up key
   K.L(BR,[-4.8,30,0],[-8,30,0],.6,.6);for(const z of[-1,1])hoop(K,BR,1.55,2.6,-8.2,30,z*1.75);K.B(BR,.7,1.1,1.4,.3,-8.2,30,0)});
  arms(c,{pad:(K,u,z)=>K.O(A2,2.6,2.6,2.4,u[0],u[1],u[2]+z*1.7),
   up(K,u,l,z,m,n){K.L(DK,[u[0],u[1],u[2]+z],l,1.35,1.35);for(let i=0;i<5;i++)K.G('tor',i%2?ST:0x737d8e,1.75,1.75,3,u[0],u[1],u[2]+z*(n*(.42+i*.13)))},
   fore(K,l,h,z,m,n){K.L(DK,l,h,1.35,1.35);K.B(A,4.2,4.2,n*.78,1.1,h[0]-.1,h[1],m+z*.3);K.G('tor',BR,2.1,2.1,2,h[0]-.1,h[1],h[2]-z*.9)},
   hand(K,h,z){K.O(RD,1.9,1.9,1.5,h[0],h[1],h[2]+z*.9);for(const y of[-1,1])K.H(RD,[h[0]+.2,h[1]+y*1.2,h[2]+z*1.2],[h[0]+.5,h[1]+y*2.6,h[2]+z*3],[h[0]+.7,h[1]+y*.7,h[2]+z*4.4],.95,.75,[h[0],h[1],h[2]+z*2.6],.8)}});
  legs(c,{thigh(K,a,k,z,q){K.L(DK,[a[0],a[1]-1,q],[k[0],k[1],k[2]+z*1.1],1.8,1.6);bel(K,.1,19,k[1]+1.6,q+z*.2,2.35,6)},
   shin(K,k,f,z,q){K.L(DK,[k[0],k[1],q],[f[0]+.4,f[1]+1,f[2]+z*1.2],1.6,1.5);K.S(A,[[k[1]+1,.1,.1],[k[1]+.9,2.4,2.3],[k[1]-.4,2.75,2.6],[4.6,3,2.8],[4.2,2.6,2.4]].map(r=>[r[0],r[1],r[2],-.2])).position.z=q},
   foot(K,f,z,q){K.B(RD,8,3.6,5,1.3,f[0]+1.7,2,q);K.B(CR,8.3,.9,5.2,.4,f[0]+1.7,.5,q);K.O(BR,.5,.5,.5,f[0]+4.6,3.4,q)}})},
 tin_head({on,X,Y,fine,covered}){on(4,K=>{const x=X+.1,y=Y+4.4,A=shiny(0x3fa99c,.55),BR=shiny(0xe5b04a,.9),CR=0xf4e6c4;K.G('disc',ST,2.6,1.8,2.6,x,Y-.6,0);K.B(A,10.4,9.4,12,1.7,x,y+.2,0);K.B(CR,.8,6.8,10,.5,x+5,y+.3,0);
  for(const z of[-1,1]){plate(K,BR,2.15,.7,x+5.4,y+1.3,z*2.5);plate(K,lite(0xfff2a8),1.75,.9,x+5.45,y+1.3,z*2.5);K.O(DK,.35,.85,.85,x+5.95,y+1.2,z*2.3);K.O(lite(0xffffff),.2,.3,.3,x+6.25,y+1.6,z*2.3-.3);K.G('disc',BR,1.7,1.5,1.7,x,y+.4,z*6.4,Q);K.O(A,1.1,1.1,1.1,x,y+.4,z*7.4);K.O(0xff9d8c,.3,.7,1,x+5.4,y-1.5,z*3.9)}
  K.B(DK,.4,1.5,4,.3,x+5.4,y-1.9,0);for(let i=-1;i<2;i++)K.B(CR,.3,1.5,.35,.1,x+5.6,y-1.9,i*1.1);
  if(!covered){K.G('disc',BR,1.7,.7,1.7,x,y+5.1,0);K.L(ST,[x,y+5,0],[x,y+8.3,0],.35,.28);K.O(lite(0xff4a3a),1.1,1.1,1.1,x,y+9,0);for(const z of[-1,1])for(const u of[-1,1])K.O(BR,.5,.35,.5,x+u*3.5,y+4.9,z*4.2)}})},

 nyang(c){const{on,w}=c,W=shiny(0xfdf6f8,.35),P=shiny(0xff8fb4,.4),G=shiny(0xffc53a,.9),GR=0xb9c0ce;
  on(0,K=>{K.O(W,4.6,4,5.6*w,.1,21.6,0);K.S(P,[[22.9,4.4,5.3*w],[23.6,4.8,5.7*w],[24.3,4.4,5.3*w]]);
   // the tail: beads bending up, a light at the tip
   for(let i=0;i<8;i++){const t=i/7;K.O(i%2?W:P,1.15,1.15,1.15,-4.6-Math.sin(t*2.2)*5.2,20.6+t*t*12,Math.sin(t*3)*1.2)}K.O(lite(0xff6fa3),1.5,1.5,1.5,-9.2,34,.3)});
  on(1,K=>K.O(W,4.5,3.4,5.2*w,.1,25.6,0));
  on(2,K=>{K.O(W,5,5.1,6*w,0,29.6,0);hoop(K,P,2.5,2.6,4.55,29.3,0);K.O(lite(0xffd3e2),.6,2.1,2.1,4.75,29.3,0);
   // a paw print on the chest light
   K.O(P,.3,.85,1.05,5.3,28.8,0);for(const[a,b]of[[-1.1,30],[-.4,30.6],[.4,30.6],[1.1,30]])K.O(P,.3,.42,.36,5.25,b,a);
   K.S(shiny(0xe23b5a,.5),[[33,4.1*w,4.2*w],[33.8,4.5*w,4.6*w],[34.6,4.1*w,4.2*w]]);K.O(G,1.35,1.35,1.35,5*w,32.6,0);K.B(0x4a2a10,.3,.25,1.7,.1,6.2*w,32.5,0);K.O(0x4a2a10,.3,.35,.35,6.15*w,32,0);
   K.B(GR,2.4,5.4,5.6,1,-5,29.6,0);for(const z of[-1,1])K.O(lite(0xff9dc0),.4,.8,.8,-6.2,29.6,z*1.4)});
  arms(c,{pad:(K,u,z)=>{K.O(P,2.7,2.5,2.4,u[0],u[1]+.2,u[2]+z*1.5)},
   up:(K,u,l,z)=>{K.L(W,[u[0],u[1],u[2]+z*1.4],[l[0],l[1],l[2]-z*.5],1.95,1.8);K.G('tor',GR,1.7,1.7,4,l[0],l[1],l[2])},
   fore:(K,l,h,z)=>{K.L(W,[l[0],l[1],l[2]+z*1.5],[h[0],h[1],h[2]-z*1.4],2,2.35);K.G('tor',P,2.2,2.2,3,h[0],h[1],h[2]-z*.6)},
   hand(K,h,z){K.O(W,2.35,2.2,2.4,h[0]+.2,h[1],h[2]+z*1.4);K.O(P,.9,.8,.9,h[0]+.3,h[1]-1.9,h[2]+z*1.4);for(const x of[-1.1,.2,1.5])K.O(W,.85,.95,.9,h[0]+x,h[1],h[2]+z*3.3)}});
  legs(c,{thigh:(K,a,k,z,q)=>{K.L(W,[a[0],a[1]-1.2,q],[k[0],k[1]+1.4,k[2]+z*1.1],2.5,2.1);K.G('tor',GR,1.9,1.9,4,k[0],k[1]+.2,k[2]+z*1.1,Q)},
   shin:(K,k,f,z,q)=>{K.L(W,[k[0],k[1]-1.4,q],[f[0]+.4,4.4,f[2]+z*1.3],2.1,2.9);K.G('tor',P,2.65,2.65,3,f[0]+.4,4.2,f[2]+z*1.3,Q)},
   foot(K,f,z,q){K.O(W,3.8,2,2.7,f[0]+1.7,1.9,q);for(const o of[-1.3,0,1.3])K.O(P,.8,.8,.75,f[0]+5.1,1.5,q+o)}})},
 nyang_head({on,X,Y,fine,covered}){on(4,K=>{const x=X+.1,y=Y+4.3,W=shiny(0xfdf6f8,.35),P=shiny(0xff8fb4,.4),L=lite(0x7ff3ff),bar=(a,b)=>K.L(L,a,b,.27,.27);K.O(W,6.6,5.9,7.4,x,y,0);K.O(shiny(0x1b2036,1),3.1,3.9,5.6,x+4,y-.2,0);
  // the face is a screen: closed happy eyes, a cat mouth, whiskers
  for(const z of[-1,1]){const e=x+6.85;for(let i=0;i<4;i++){const a=i/4*Math.PI,b=(i+1)/4*Math.PI;bar([e-Math.abs(z*2.1)*.12,y+.4+Math.sin(a)*1.2,z*2.1+Math.cos(a)*1.05],[e-.25,y+.4+Math.sin(b)*1.2,z*2.1+Math.cos(b)*1.05])}
   bar([x+7.05,y-1.5,0],[x+6.95,y-2,z*.55]);bar([x+6.95,y-2,z*.55],[x+6.85,y-1.5,z*1.1]);K.O(lite(0xff8fb4),.3,.4,.7,x+6.35,y-1.1,z*3.2);
   K.G('disc',P,2.1,1.3,2.1,x-.2,y-.4,z*7.1,Q);K.O(lite(0xffc3d8),1.1,1.1,.5,x-.2,y-.4,z*7.8);
   for(const o of[0,1])K.L(0xb9c0ce,[x+4.4,y-1.2-o*.9,z*5.6],[x+4.8,y-1-o*1.5,z*9.2],.17,.12);
   if(!covered){K.H(W,[x-.2,y+3.8,z*3.8],[x-.3,y+7.4,z*5.8],[x-.2,y+10.4,z*6.4],2.9,1.1,[x-8,y+4,z*4]);K.H(P,[x+.75,y+4.7,z*4.1],[x+.6,y+7.2,z*5.6],[x+.35,y+9.3,z*6.1],1.75,.45,[x-8,y+4,z*4])}}
  if(!covered)K.O(lite(0xff6fa3),.9,.5,.9,x+1.2,y+5.8,0)})},

 droid(c){const{on,w,fine}=c,W=shiny(0xeef1f7,.8),B_=shiny(0x171a24,1),N=lite(0x22e6ff),M=lite(0xff3ea5),GR=0x5b6476;
  on(0,K=>{K.S(B_,[[19.6,2.6,3.6*w],[21,3.5,4.7*w],[23.2,3.3,4.3*w],[24.4,2.8,3.7*w]]);K.H(W,[3.4,23.6,0],[4.2,21,0],[2.4,18.6,0],2,.5,[-6,21,0],.7);for(const z of[-1,1])K.B(W,4.6,3.4,1,.45,0,21.4,z*4.5*w,z*-.12);K.S(N,[[23.5,3.42,4.42*w],[23.9,3.36,4.36*w]])});
  on(1,K=>{for(let i=0;i<3;i++)K.S(i%2?GR:B_,[[24.2+i*1.1,2.7,3.6*w],[24.7+i*1.1,3.1,4*w],[25.3+i*1.1,2.7,3.6*w]]);K.H(W,[3.1,27,0],[3.7,25.6,0],[3.1,24.4,0],1.3,.4,[-6,25,0],.8)});
  on(2,K=>{K.S(W,[[26.6,3,3.8*w],[28.4,4.1,5*w],[31.2,4.5,5.5*w],[33,3.5,4.4*w],[34.2,2.2,2.4*w]]);K.S(B_,[[33.9,2.3,2.5*w],[35.8,2.1,2.1*w]]);
   for(const z of[-1,1]){K.L(N,[4.35,31.6,z*2.7*w],[4.75,29.6,z*.9],.2,.2);K.L(N,[4.75,29.6,z*.9],[3.75,27.6,z*.7],.2,.2);K.B(B_,.6,1.7,1.5,.25,4,31.9,z*3.6*w,0,z*-.35)}K.G('gem',N,.6,1.15,.8,4.75,30.3,0);
   // a slim pack with two light fins
   K.B(B_,1.8,6.4,4,.7,-4.8,30.6,0);for(const z of[-1,1]){K.H(M,[-5.4,31.6,z*1.3],[-8.6,33.6,z*4],[-10.4,37.4,z*6.6],1,.18,[0,24,0]);K.H(N,[-5.4,29.6,z*1.3],[-8.8,29,z*4.6],[-11,30,z*8.2],.9,.18,[0,24,0])}});
  arms(c,{pad:(K,u,z)=>{K.O(W,2.5,2.2,2.5,u[0],u[1]+.5,u[2]+z*1.7);K.G('tor',N,1.7,1.7,1.4,u[0],u[1]+.2,u[2]+z*3.4)},
   up:(K,u,l,z,m)=>{K.L(B_,[u[0],u[1],u[2]+z],l,1.35,1.2);K.B(W,3.1,3.1,2.8,1,u[0],u[1],m+z*.9);K.O(GR,1.5,1.5,1.5,...l)},
   fore:(K,l,h,z,m,n)=>{K.L(B_,l,h,1.2,1.1);K.S(W,[[-n*.42,1.7,1.7],[-n*.2,2.15,2.15],[n*.32,1.65,1.65]]).applyMatrix4(new T.Matrix4().makeTranslation(h[0],h[1],m).multiply(new T.Matrix4().makeRotationX(z*Q)));K.L(N,[h[0]+1.95,h[1]+.5,m-z*n*.22],[h[0]+1.55,h[1]+.5,m+z*n*.28],.2,.2)},
   hand:(K,h,z)=>{K.B(B_,2.5,3.3,2.7,.8,h[0],h[1],h[2]+z*.9);fingers(K,W,h,z,.95)}});
  legs(c,{thigh:(K,a,k,z,q)=>{K.L(B_,[a[0],a[1]-.8,q],[k[0],k[1],k[2]+z*1.1],1.9,1.5);K.S(W,[[19.6,2.4,2.2],[18,2.75,2.45],[14,2.15,1.95]].map(r=>[r[0],r[1],r[2],.2])).position.z=q+z*.15;K.L(N,[2.85,18,q],[2.4,14.4,q],.18,.18)},
   shin:(K,k,f,z,q)=>{K.O(W,1.9,1.9,1.8,k[0]+.7,k[1]+.2,q);K.L(B_,[k[0],k[1],q],[f[0]+.4,3.4,f[2]+z*1.2],1.4,1.2);K.S(W,[[10,1.9,1.85],[8,2.45,2.2],[4,1.7,1.7]].map(r=>[r[0],r[1],r[2],-.4])).position.z=q;K.L(N,[-2.7,9,q],[-2.1,4.8,q],.2,.2)},
   foot:(K,f,z,q)=>{K.B(W,6.4,2.4,3.7,1.1,f[0]+1.9,1.7,q);K.B(B_,7,.8,3.9,.35,f[0]+1.8,.45,q);K.B(N,2.6,.35,3.85,.12,f[0]+1.4,1.2,q)}})},
 droid_head({on,X,Y,fine,covered}){on(4,K=>{const x=X+.1,y=Y+4.2,W=shiny(0xeef1f7,.8),B_=shiny(0x10131c,1),N=lite(0x22e6ff),M=lite(0xff3ea5);K.S(B_,[[Y-2.4,1.9,1.9],[Y+.6,2.1,2.1]]);K.O(W,6,6,5.9,x-.2,y+.4,0);K.O(B_,3.6,4,5.05,x+2.9,y+.3,0);K.H(W,[x+4.6,y-3.6,0],[x+3.6,y-5,0],[x+.4,y-5.2,0],2.8,.9,[x,y,0],.8);
  for(const z of[-1,1]){K.B(N,.5,2.3,1.15,.24,x+6.05,y+.7,z*1.9,0,z*-.3);K.G('disc',B_,2.1,1.1,2.1,x-.5,y+.2,z*5.8,Q);K.G('tor',N,1.45,1.45,1.6,x-.5,y+.2,z*6.4);if(!covered)K.H(W,[x-.6,y+1.4,z*6.3],[x-2.6,y+4,z*7],[x-5.6,y+7.2,z*7.2],.95,.45,[x,y,0]);K.L(M,[x+3.7,y+4.9,z*.9],[x-4.6,y+4.7,z*1.1],.2,.2)}K.B(N,.3,.3,1.6,.1,x+6.05,y-1.9,0)})},

 mecha(c){const{on,w}=c,NV=shiny(0x24418f,.6),W=shiny(0xe8ecf4,.5),OR=shiny(0xff8a24,.6),D=shiny(0x1e222d,.7),GR=0x6d7688,GL=lite(0x6dffb0),FL=lite(0x7ad8ff);
  on(0,K=>{K.B(D,5.6,4,7*w,.8,0,21.6,0);K.B(OR,1.6,3.8,2.6,.5,3.4,20.8,0,0,0,.12);for(const z of[-1,1]){K.B(W,1.2,5,3.1,.4,3.7,19.8,z*3.2*w,0,z*-.12,.16);K.B(NV,4.6,5.2,1.2,.45,0,20,z*5.5*w,z*-.2);K.B(OR,1.4,.7,3.2,.2,3.75,22,z*3.2*w,0,z*-.12,.16)}K.B(NV,1.2,4.4,5,.4,-3.6,20,0,0,0,-.2)});
  on(1,K=>{K.B(D,5.2,4,6*w,.9,.1,25.2,0);K.B(W,1,2.4,3.4,.35,2.8,25.2,0)});
  on(2,K=>{K.B(NV,8,6.6,11*w,1,-.2,30.6,0);
   // the breastplate slopes out to a ridge, with vents each side of the core
   for(const z of[-1,1]){K.B(NV,2.6,5,4.6*w,.7,3.9,31,z*2.7*w,0,z*-.28,-.16);K.B(OR,.7,2.5,3,.2,5.1,31.7,z*3*w,0,z*-.28,-.16);for(let i=0;i<3;i++)K.B(D,.4,.35,2.4,.1,5.5,32.4-i*.75,z*3*w,0,z*-.28,-.16);K.B(W,2,1.5,3.6*w,.4,3.6,27.7,z*2.3*w,0,z*-.2)}
   K.G('gem',D,1.5,2,1.8,4.9,29.6,0);K.G('gem',GL,1.3,1.4,1.2,5.5,29.6,0);K.S(W,[[33.6,3.4,3.7*w],[35,3,3.2*w]]);
   // back unit: thrusters and four binders
   K.B(D,3.4,6.4,7,.8,-5.4,31,0);for(const z of[-1,1]){K.G('disc',GR,1.6,2.4,1.6,-7.2,27.6,z*2,0,0,-.35);K.G('disc',FL,1.15,2.5,1.15,-7.25,27.5,z*2,0,0,-.35);
    for(const[y1,z1,y2,z2,q]of[[36,7.5,41.5,13.5,NV],[30,8,28,15,W]]){K.H(q,[-6.6,32.4,z*2.6],[-8,y1,z*z1],[-9.6,y2,z*z2],1.9,.5,[4,30,0],.35);K.H(OR,[-7.1,32.4,z*2.8],[-8.6,y1,z*z1],[-10,(y1+y2)/2,z*(z1+z2)/2],.6,.4,[4,30,0],.35)}}});
  arms(c,{pad(K,u,z){K.B(NV,6.2,5.4,4.2,.9,u[0],u[1]+1,u[2]+z*2.5,z*.16);K.B(W,6.5,1.2,4.5,.35,u[0],u[1]+3.4,u[2]+z*2.4,z*.16);K.B(OR,3.4,2.6,.6,.2,u[0],u[1]+.8,u[2]+z*4.75,z*.16)},
   up:(K,u,l,z,m)=>{K.L(D,[u[0],u[1],u[2]+z*2],l,1.4,1.4);K.G('disc',GR,1.7,3.2,1.7,l[0],l[1],l[2])},
   fore(K,l,h,z,m,n){K.B(W,3.9,3.9,n*.7,.7,h[0],h[1],m+z*.2);K.B(NV,1.3,3,n*.82,.35,h[0]-2,h[1]+.8,m);K.B(OR,4.2,4.2,.9,.4,h[0],h[1],h[2]-z*1.6)},
   hand:(K,h,z)=>{K.B(D,2.8,3.6,2.8,.6,h[0],h[1],h[2]+z*.8);fingers(K,GR,h,z)}});
  legs(c,{thigh:(K,a,k,z,q)=>{K.L(D,[a[0],a[1]-1,q],[k[0],k[1],k[2]+z*1.1],1.8,1.6);K.B(W,4.5,6,4,.8,.2,17.4,q+z*.2)},
   shin(K,k,f,z,q){K.B(NV,2.6,3.4,3.7,.7,k[0]+1.7,k[1]+.4,q,0,0,.12);K.B(OR,.5,1.3,1.8,.2,k[0]+3.1,k[1]+.6,q,0,0,.12);K.L(D,[k[0],k[1],q],[f[0]+.4,3,f[2]+z*1.2],1.6,1.5);K.B(NV,4.8,6.6,4.5,.9,-.5,7,q);K.B(W,1.1,5.8,2.6,.4,2.1,6.8,q);K.B(D,1.2,3,2.6,.35,-3.1,7,q);K.B(FL,.4,1.5,1.5,.15,-3.75,6.6,q)},
   foot(K,f,z,q){K.B(NV,5.4,2.8,4.6,.8,f[0]+.4,2,q);K.B(OR,3.6,2,4.2,.6,f[0]+4.3,1.3,q);K.B(D,9,.7,4.8,.3,f[0]+1.7,.4,q)}})},
 mecha_head({on,X,Y,fine,covered}){on(4,K=>{const x=X+.1,y=Y+4.2,NV=shiny(0x24418f,.6),W=shiny(0xe8ecf4,.5),OR=shiny(0xff8a24,.6),D=shiny(0x12151d,1),GL=lite(0x6dffb0);K.S(D,[[Y-2.4,2.2,2.2],[Y+.6,2.4,2.4]]);K.B(NV,9.4,9,10,2.4,x-.3,y+.7,0);K.B(D,2.4,3,8.6,.8,x+4.3,y+.7,0);
  for(const z of[-1,1]){K.B(GL,.6,1.1,2.9,.2,x+5.5,y+.75,z*1.85,z*.16,z*-.12);K.B(W,3.4,3.8,2.7,.6,x+3.9,y-2.6,z*2.7,0,z*-.42);K.B(NV,4.4,4.8,1.5,.5,x-.4,y+.2,z*5.4);K.G('disc',OR,1.4,.9,1.4,x-.4,y+.4,z*6.3,Q);K.B(D,.5,.35,1.2,.1,x+5.8,y-2.2,z*1.9,0,z*-.42);K.B(D,.5,.35,1.2,.1,x+5.7,y-3,z*1.9,0,z*-.42)}
  K.B(OR,2,2.2,2,.5,x+4.9,y-4,0,0,0,-.2);K.B(NV,3,1.7,8.8,.6,x+4,y+3.2,0,0,0,.3);
  if(!covered){K.H(OR,[x+4.9,y+3.6,0],[x+2.6,y+9.4,0],[x-6.4,y+9.6,0],.8,1.9,[x,y,-20]);K.H(W,[x+5.4,y+3.3,0],[x+4.4,y+7,0],[x-.6,y+8.6,0],1.1,1.1,[x,y,-20]);for(const z of[-1,1])K.H(NV,[x-.6,y+2.6,z*5.4],[x-3,y+6,z*6.4],[x-7,y+8.6,z*7],1.1,.5,[x,y,0])}})},

 minititan(c){const{on,w,fine}=c,R=shiny(0xb04a1c,.4),R2=shiny(0x8a3514,.4),D=shiny(0x2b2f3a,.6),GD=shiny(0xe2a520,.7),GR=0x5b6470,HOT=lite(0xffb52a),CORE=lite(0xfff0a8);
  on(0,K=>{K.B(D,6,4.4,8*w,1,0,21.4,0);K.B(GD,1,2.2,3,.3,3.2,21.4,0);for(const z of[-1,1])K.O(GR,1.9,1.9,1.9,0,20.6,z*3.6*w)});
  on(1,K=>{K.S(GR,[[23.4,3.4,4.2*w],[24.2,4.2,5*w],[25,3.4,4.2*w],[25.8,4.2,5*w],[26.6,3.4,4.2*w]])});
  on(2,K=>{K.B(R,9.2,9,13*w,1.4,-.4,30.6,0);K.B(D,9.6,1.4,13.4*w,.5,-.4,26.8,0);
   // the core in its furnace door
   hoop(K,GD,3.1,3.4,4.5,31,0);plate(K,D,2.9,1,4.2,31,0);K.O(HOT,1.1,2.4,2.4,4.6,31,0);K.O(CORE,.9,1.35,1.35,5.2,31,0);ring(8,(a,b)=>K.O(GD,.4,.5,.5,4.8,31+a*3.75,b*3.75));for(let i=0;i<3;i++)K.B(HOT,.4,.45,3.6-i*.3,.12,4.6,28-i*.75,0);
   for(const z of[-1,1]){K.O(GR,.35,.5,.5,4.3,34,z*5.4*w);K.O(GR,.35,.5,.5,4.3,28.4,z*5.4*w);
    // smoke stacks
    K.L(D,[-4.6,31,z*2.8],[-7,38,z*3.6],1.35,1.5);K.G('tor',GD,1.55,1.55,3,-7,38,z*3.6,Q);K.O(HOT,1.1,.5,1.1,-7,38.4,z*3.6);K.O(0x7b8290,1.3,1.1,1.3,-7.8,40.4,z*3.9);K.O(0x9aa1ae,.95,.85,.95,-8.7,42,z*3.7)}
   K.B(D,3,6,6.4,.8,-5.6,29.6,0);for(let i=0;i<3;i++)K.B(HOT,.4,.6,3.6,.15,-7.2,31-i*1.4,0)});
  arms(c,{pad(K,u,z){K.O(R,3.7,3.5,3.5,u[0],u[1]+.7,u[2]+z*2.4);K.G('tor',GD,3.3,3.3,2.6,u[0],u[1]+.4,u[2]+z*3.4);K.O(D,.9,.7,.9,u[0],u[1]+4.2,u[2]+z*2.2)},
   up:(K,u,l,z,m)=>{K.L(GR,[u[0],u[1],u[2]+z*2],l,1.6,1.5);K.O(D,1.9,1.9,1.9,...l)},
   fore(K,l,h,z,m,n){K.B(D,4.8,4.8,n*.55,1,h[0]-.1,h[1],m-z*.2);K.B(R,5.6,5.6,n*.46,1.1,h[0]-.1,h[1],m+z*n*.24);K.B(GD,5.9,5.9,.7,.5,h[0]-.1,h[1],h[2]-z*1)},
   hand(K,h,z){if(z>0){K.B(D,3.4,4.2,3,.8,h[0],h[1],h[2]+z);fingers(K,R2,h,z,1.15)}else{/* the hammer fist */K.B(R,5.2,5.2,4,1.1,h[0]+.1,h[1],h[2]+z*1.9);K.G('tor',HOT,1.6,1.6,2,h[0]+.1,h[1],h[2]+z*3.95);for(const y of[-1,1])K.B(GD,1.6,.8,1.4,.25,h[0]+.1,h[1]+y*2.6,h[2]+z*1.9)}}});
  legs(c,{thigh:(K,a,k,z,q)=>{K.L(GR,[a[0],a[1]-1,q],[k[0],k[1],k[2]+z*1.1],1.9,1.8);K.B(R2,4.6,4.4,4.2,.9,.1,18,q+z*.3);K.O(D,2,2,2,k[0],k[1],k[2]+z*1.1)},
   shin:(K,k,f,z,q)=>{K.B(D,4.6,6,4.6,1,-.4,7,q+z*.2);K.B(R,1.6,5.4,4.4,.6,2,7.4,q+z*.2);K.B(GD,.7,1.1,4.6,.25,2.7,9.2,q+z*.2);K.B(HOT,.4,.5,2.2,.12,2.95,6.4,q+z*.2)},
   foot:(K,f,z,q)=>{K.B(R,8.4,3.2,5.6,1,f[0]+1.8,1.9,q+z*.3);K.B(D,8.8,1,5.9,.35,f[0]+1.8,.5,q+z*.3);K.B(GD,.8,1.5,4.2,.3,f[0]+6,2,q+z*.3)}})},
 minititan_head({on,X,Y,fine,covered}){on(4,K=>{const x=X+.1,y=Y+4,R=shiny(0xb04a1c,.4),D=shiny(0x2b2f3a,.6),GD=shiny(0xe2a520,.7),HOT=lite(0xffb52a);K.G('disc',D,3,2,3,x,Y-.6,0);K.B(R,10,9,11.4,1.6,x-.1,y+.6,0);K.B(D,1.6,3.8,10,.6,x+4.7,y+1,0);
  for(const z of[-1,1]){K.O(HOT,.7,1.35,1.55,x+5.4,y+1.1,z*2.4);K.O(lite(0xfff6cf),.4,.7,.8,x+5.95,y+1.2,z*2.3);K.B(D,1.5,.9,4,.3,x+5.3,y+2.9,z*2.6,z*.2);K.G('disc',GD,2,1.6,2,x-.4,y+.4,z*6.1,Q);K.O(D,1.1,1.1,.8,x-.4,y+.4,z*7.1);K.O(GD,.35,.45,.45,x+4.95,y+4.2,z*4.4)}
  K.B(D,1.8,2.7,7.8,.7,x+4.6,y-2.9,0);for(let i=-2;i<3;i++)K.B(HOT,.5,1.5,.6,.15,x+5.4,y-2.9,i*1.35);
  if(!covered){K.B(GD,8.6,1,2.2,.35,x-.3,y+5.3,0);K.B(HOT,3.4,.7,1.1,.2,x+1.8,y+5.8,0);for(const z of[-1,1]){K.L(D,[x-1.6,y+4.8,z*3.6],[x-2.2,y+8.4,z*4],.6,.5);K.O(lite(0xff5a2e),.8,.8,.8,x-2.2,y+8.9,z*4)}}})}
 })})();
