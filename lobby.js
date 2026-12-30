/* The menu backdrop. Each map has a picture rendered in Blender (bg/N.webp) from exactly the lobby camera, plus a small depth
   picture (bg/Nz.webp) that lets it shift in perspective. The live character stands on the platform in the picture, with
   moving snow, sand or dust in front. While this works the 3D map is never built for the menu, so the menu is light on phones.
   If a picture cannot be loaded, LOBBY.draw returns false and the menu shows the live map as before. */
LOBBY=(()=>{
 if(!T)return null;
 const D0=163.5,TH17=Math.tan(17*Math.PI/180),IH=TH17*1.3,IW=IH*16/9,EY=33,small=COARSE||Math.max(screen.width,screen.height)*(devicePixelRatio||1)<1500;
 // light on the character, picked to match each picture: sky, bounce, key colour and strength, rim colour and side
 const L=[[0xffd9d2,0x8a6468,.68,0xffe2c4,.5,0xffa050,-1],[0xd4e4ff,0x5a78a8,.7,0xffe8d8,.42,0x7fe0ff,1],[0xfff0da,0xb88a58,.72,0xfff0d0,.52,0xffc070,1],[0xc8b8ff,0x7a3a70,.66,0xffd8f0,.42,0xff4fb0,-1],[0xffe6d0,0x7a6a60,.68,0xffe6c4,.5,0xffc060,1],[0xffd8c8,0x6a5a90,.68,0xffe0c4,.5,0xffa84a,-1],[0xd4dcff,0x8a6a6a,.7,0xffe2c0,.5,0xffc070,1]];
 const pic=[],bad=new Set(),V_='varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,1.,1.);}';
 function load(i){if(pic[i])return pic[i];const p=pic[i]={ok:0},l=new T.TextureLoader(),get=(u,k)=>l.load(u,t=>{t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;p[k]=t;if(p.a&&p.z)p.ok=1},undefined,()=>{bad.add(i)});get(`bg/${i}${small?'s':''}.webp?v=1`,'a');get(`bg/${i}z.webp?v=1`,'z');return p}
 const sc=new T.Scene(),flat=new T.DataTexture(new Uint8Array([14,17,24]),1,1,T.RGBFormat);flat.needsUpdate=true;
 const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:V_,uniforms:{a:{value:flat},b:{value:flat},za:{value:flat},zb:{value:flat},k:{value:1},o:{value:new T.Vector4()},s:{value:new T.Vector2()},t:{value:0},ia:{value:0},ib:{value:0},ev:{value:0},en:{value:0},c0:{value:new T.Vector2()},zm:{value:1}},
  fragmentShader:`varying vec2 q;uniform sampler2D a,b,za,zb;uniform float k,t,ia,ib,ev,en,zm;uniform vec2 c0;uniform vec4 o;uniform vec2 s;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float ln(vec2 p,vec2 a,vec2 b,float w){vec2 d=b-a,q=p-a;float x=clamp(dot(q,d)/dot(d,d),0.,1.);return smoothstep(w,0.,length((q-d*x)*vec2(1.78,1.)))*x;}
  // small events: welding, a shooting star and northern gusts, blowing sand, rain and a flash, steam and a passing train's light
  vec3 live(vec2 u,float d,float id,float l){float e=ev>0.?smoothstep(0.,.18,ev)*smoothstep(1.,.7,ev):0.;vec3 o=vec3(0.);
   if(id<.5){if(ev>0.){vec2 p=en>.5?vec2(.64,.655):vec2(.20,.60);float f=e*step(.35,h(vec2(floor(t*24.),en)));o+=vec3(.6,.8,1.)*f*(exp(-distance(u*vec2(1.78,1.),p*vec2(1.78,1.))*60.)*1.6+exp(-distance(u*vec2(1.78,1.),p*vec2(1.78,1.))*11.)*.28);for(int i=0;i<9;i++){float j=float(i),a=fract(t*1.3+h(vec2(j,en)));vec2 v=vec2((h(vec2(j,3.+en))-.5)*.16,.05);vec2 s_=p+v*a*vec2(1.,1.4)-vec2(0.,a*a*.3);o+=vec3(1.,.62,.2)*e*(1.-a)*smoothstep(.0045,.0,length((u-s_)*vec2(1.78,1.)));}}}
   else if(id<1.5){if(ev>0.){float a=ev*2.4;vec2 s_=vec2(.10+en*.45,.88),v=vec2(.32,-.13);if(a<1.)o+=vec3(.9,1.,1.)*ln(u,s_+v*max(0.,a-.3),s_+v*a,.0032)*step(.9,d)*sin(a*3.14)*2.;}}
   else if(id<2.5){float g=n(vec2(u.x*5.-t*1.9,u.y*22.+sin(u.x*4.)))*n(vec2(u.x*13.-t*3.1,u.y*50.));o+=vec3(.95,.74,.45)*g*(.10+e*.9)*smoothstep(.75,.25,u.y);}
   else if(id<3.5){vec2 q_=vec2(u.x*150.+u.y*9.,u.y*4.5+t*6.5);float c_=h(vec2(floor(q_.x),7.));o+=vec3(.55,.6,.95)*step(.80,c_)*smoothstep(.12,0.,abs(fract(q_.x)-.5))*smoothstep(.72,1.,fract(q_.y*.5+c_*9.))*.3;o+=vec3(.55,.45,1.)*e*step(.45,h(vec2(floor(t*13.),en)))*(.10+.4*step(.96,d));}
   else if(id<4.5){float s_=n(vec2(u.x*7.-t*.12,u.y*6.-t*.5))*n(vec2(u.x*15.+t*.2,u.y*13.-t*.9));o+=vec3(1.,.86,.72)*s_*(.10+e*.22)*smoothstep(.52,.95,u.x+.12*u.y)*smoothstep(.1,.4,u.y);
    if(ev>0.){float x=en>.5?ev*1.7-.35:1.35-ev*1.7;float b=exp(-pow((u.x-x-(u.y-.5)*.25)*7.,2.));b*=.55+.45*step(.35,fract((u.x-x)*16.));o+=vec3(1.,.82,.5)*b*l*.95;}}
   // the headlights of somebody who never arrives
   // fireworks behind the big wheel
   else if(id>5.5){if(ev>0.)for(int k=0;k<3;k++){float j=float(k),a=clamp(ev*2.2-j*.45,0.,1.);if(a<=0.||a>=1.)continue;vec2 p=vec2(.16+.3*j+.12*h(vec2(j,en)),.84+.07*h(vec2(en,j)));vec3 cl=k==0?vec3(1.,.45,.6):k==1?vec3(1.,.8,.35):vec3(.4,.95,.9);float r=pow(a,.45)*.13;vec2 v=(u-p)*vec2(1.78,1.)+vec2(0.,a*a*.05);float g=atan(v.y,v.x),q_=length(v);float s_=smoothstep(.72,1.,cos(g*18.+j));o+=cl*(s_*(smoothstep(r,r*.75,q_)*smoothstep(r*.35,r,q_))*1.5+exp(-q_*22.)*.22)*(1.-a)*step(.9,d);}}
   else if(ev>0.){float a=ev*ev;vec2 c_=vec2(.5+.012*sin(ev*9.),.505-a*.02);for(int i=0;i<2;i++){float g_=distance(u*vec2(1.78,1.),(c_+vec2((float(i)-.5)*(.004+a*.02),0.))*vec2(1.78,1.));o+=vec3(1.,.9,.7)*e*(exp(-g_*(420.-a*300.))*2.+exp(-g_*26.)*.16*a)*step(.9,d);}}
   return o;}
  vec3 one(sampler2D c,sampler2D z,vec2 u,float id){float d=texture2D(z,u).r;d=texture2D(z,u-s*d).r;vec2 v=u-s*d;
   float wet=id<1.5||id>2.5?1.:0.,gr=smoothstep(.47,.30,u.y)*smoothstep(.13,.2,distance((u-vec2(.5,.27))*vec2(1.,2.6),vec2(0.)));
   v+=wet*gr*vec2(n(vec2(u.x*46.,u.y*150.-t*.5))-.5,n(vec2(u.x*40.+9.,u.y*140.+t*.4))-.5)*vec2(.0042,.0032);
   vec3 e=texture2D(c,v).rgb;float l=max(e.r,max(e.g,e.b));
   // lamps and signs breathe a little, each spot in its own time
   float w=n(vec2(floor(u.x*26.),floor(u.y*15.))+floor(t*(id>1.5&&id<2.5?9.:3.))*vec2(3.7,1.3));e*=1.+smoothstep(.82,1.,l)*step(d,.97)*(id>1.5&&id<2.5?.10:.05)*(w-.5)*2.;
   if(id>.5&&id<1.5){float g=smoothstep(.985,1.,d)*smoothstep(.0,.16,e.g-e.r*1.05);e*=1.+g*(n(vec2(u.x*16.-t*.35,t*.25))-.45)*.75;}
   e+=live(u,d,id,dot(e,vec3(.3,.6,.1)));return e;}
  // how far along the change is at this spot: every map arrives in its own way
  float way(vec2 u,float id){float r=n(u*vec2(9.,6.));
   if(id<.5)return fract((u.x+u.y*.5)*5.)*.35+u.x*.65;
   if(id<1.5)return clamp(1.-distance(u,vec2(.5))*1.25+(n(u*38.)-.5)*.35,0.,1.);
   if(id<2.5)return clamp(u.x*.75+r*.3-.03,0.,1.);
   if(id<3.5)return h(floor(u*vec2(7.,26.)));
   return u.x;}
  void main(){vec2 u=(vec2(q.x*o.x+o.z,q.y*o.y+o.w));vec3 c;if(k<1.){float w=way(u,ib),s_=ib<.5||ib>3.5?.05:ib<2.5&&ib>1.5?.3:ib<1.5?.22:.12,m=smoothstep(w*(1.),w+s_,k*(1.+s_));vec2 g=ib>2.5&&ib<3.5?vec2((h(vec2(floor(u.y*40.),floor(t*20.)))-.5)*.09*(1.-abs(k*2.-1.)),0.):vec2(0.);
    vec3 A=one(a,za,u+g,ia),B_=one(b,zb,u+g,ib);c=mix(A,B_,m);float e=m*(1.-m)*4.;c+=e*(ib<.5?vec3(1.,.7,.1):ib<1.5?vec3(.55,.85,1.)*.7:ib<2.5?vec3(.9,.65,.35)*.35:ib<3.5?vec3(1.,.2,.8)*.8:vec3(1.,.93,.75)*1.6);}else c=one(b,zb,u,ib);gl_FragColor=vec4(c+(h(q*911.)-.5)/255.,1.);}`});
 const qd=new T.Mesh(new T.PlaneGeometry(2,2),m);qd.frustumCulled=false;qd.renderOrder=-10;sc.add(qd);
 const hemi=new T.HemisphereLight(0xffffff,0x888888,.7),key=new T.DirectionalLight(0xffffff,.5),rim=new T.DirectionalLight(0xffffff,.5);key.position.set(75,115,145);sc.add(hemi,key,rim);
 const sh=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex('soft'),color:0,transparent:true,opacity:.62,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=3.95;sh.scale.set(44,34,1);sc.add(sh);
 let cur=-1,mix_=1,ch=null,chk='',mo=null,shown=false,key_='',fr=null,Z_=0;
 function person(){const k=[save.fit,save.hat,save.use,save.sex,save.hair,save.acc,RIG.stamp].join();if(k===chk)return;chk=k;if(ch){sc.remove(ch);freeBaked(ch)}ch=charModel(save.fit||'basic',save.hat,save.use);ch.scale.setScalar(1/.34);ch.position.set(0,3.7+11/.34,0);sc.add(ch)}
 function show(i){const p=pic[i],u=m.uniforms,l=L[i];u.a.value=u.b.value;u.za.value=u.zb.value;u.ia.value=u.ib.value;u.b.value=p.a;u.zb.value=p.z;u.ib.value=i;mix_=0;if(MENU)MENU.changed(i,shown);cur=i;
  hemi.color.set(l[0]);hemi.groundColor.set(l[1]);hemi.intensity=l[2];key.color.set(l[3]);key.intensity=l[4];rim.color.set(l[5]);rim.position.set(90*l[6],70,-120);
  if(mo){sc.remove(mo);mo.geometry.dispose();mo.material.dispose()}const s=scene;TH=MAPS[i];scene=sc;mo=motes();scene=s;
  // the other pictures are fetched once this one is up, so changing the map is instant
  if(!shown){shown=true;setTimeout(()=>{for(let j=0;j<MAPS.length;j++)load(j)},COARSE?4000:1500)}}
 function draw(ms,t){const i=MENU?MENU.map(save.map||0):save.map||0;if(bad.has(i)||!MAPS[i]||!L[i])return false;const p=load(i);if(!p.ok&&cur<0)return true;if(p.ok&&cur!==i)show(i);
  const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return true;const tall=w<760&&h>520||w<560,kk=w+'x'+h+lobQ;
  if(kk!==key_||lobW!==kk){key_=lobW=kk;ren.setPixelRatio(Math.min(devicePixelRatio||1,[2,1.25,.75][lobQ]));ren.setSize(w,h,false);lcam.aspect=w/h;lcam.clearViewOffset();const r=$('stage').getBoundingClientRect(),g=$('menu').getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top-g.top+r.height/2,d=(tall?66*h/Math.max(130,r.height):h<520?84:100)/2/TH17;
   lcam.setViewOffset(w,h,w/2-cx,h/2-cy,w,h);lcam.position.set(0,EY,d);lcam.lookAt(0,EY-2*d/D0,0);lcam.userData.d=d;
   // screen -> picture: the platform is where the character stands, whatever the crop; shrink only if the picture would end
   const f=TH17*2/h*d/D0,x0=-cx*f,x1=(w-cx)*f,y0=-(h-cy)*f,y1=cy*f,ay=-.166,m_=.985,z=Math.min(1,IW*m_/Math.max(-x0,x1),(IH*m_+ay)/(ay-y0),(IH*m_-ay)/(y1-ay)),A=v=>v*z/IW/2+.5,B=v=>(ay+(v-ay)*z)/IH/2+.5;
   fr=[(A(x1)-A(x0))/2,(B(y1)-B(y0))/2,(A(x1)+A(x0))/2,(B(y1)+B(y0))/2,cx,cy,w,h];Z_=0}
  // closer: picture and character are enlarged together around the middle of the stage
  {const Z=MENU?Math.max(1,MENU.frame(ms,i)):1;if(Z!==Z_){Z_=Z;const[a,b,p,q,cx,cy]=fr,g=1-1/Z;m.uniforms.o.value.set(a/Z,b/Z,p+(cx/w*2-1)*a*g,q+(1-cy/h*2)*b*g);lcam.setViewOffset(w,h,w/2-cx+cx*g,h/2-cy+cy*g,w/Z,h/Z)}}
  person();const s=CALM?0:1,k=Math.min(1,ms/250);ptr.sx+=(ptr.x-ptr.sx)*k;ptr.sy+=(ptr.y-ptr.sy)*k;mix_=Math.min(1,mix_+(CALM?1:ms/(MENU?950:550)));
  m.uniforms.k.value=mix_*mix_*(3-2*mix_);m.uniforms.t.value=t*s;m.uniforms.s.value.set((ptr.sx*.006+Math.sin(t*.16)*.0045)*s,(-ptr.sy*.003+Math.sin(t*.23)*.0015)*s);
  ch.rotation.y=.3+lobSpin+Math.sin(t*.16)*.03*s;const b=ch.children[0];if(!ch.userData.rig){b.position.y=-11+Math.sin(t*1.9)*.09*s;b.rotation.z=Math.sin(t*.95)*.012*s}if(ch.userData.gun)animate(ch.userData.gun,t);lively(ch,t);ch.position.y=3.7+11/.34;if(MENU)MENU.pose(ch,t,ms);
  if(mo){const u=mo.material.uniforms;u.t.value=t*s;u.e.value.copy(lcam.position);u.H.value=ren.domElement.height/2}
  ren.setRenderTarget(null);if(GFX.light)GFX.light(sc,ren);ren.render(sc,lcam);document.body.classList.add('stage');return true}
 load(save.map||0);return{draw,get ok(){return cur>=0},dbg:{sc,m,pic,bad}}})();
