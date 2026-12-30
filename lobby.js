/* The menu backdrop. Each map has a picture rendered in Blender (bg/N.webp) from exactly the lobby camera, plus a small depth
   picture (bg/Nz.webp) that lets it shift in perspective. The live character stands on the platform in the picture, with
   moving snow, sand or dust in front. While this works the 3D map is never built for the menu, so the menu is light on phones.
   If a picture cannot be loaded, LOBBY.draw returns false and the menu shows the live map as before. */
LOBBY=(()=>{
 if(!T)return null;
 const D0=163.5,TH17=Math.tan(17*Math.PI/180),IH=TH17*1.3,IW=IH*16/9,EY=33,small=COARSE||Math.max(screen.width,screen.height)*(devicePixelRatio||1)<1500;
 // light on the character, picked to match each picture: sky, bounce, key colour and strength, rim colour and side
 const L=[[0xffd9d2,0x8a6468,.68,0xffe2c4,.5,0xffa050,-1],[0xd4e4ff,0x5a78a8,.7,0xffe8d8,.42,0x7fe0ff,1],[0xfff0da,0xb88a58,.72,0xfff0d0,.52,0xffc070,1],[0xc8b8ff,0x7a3a70,.66,0xffd8f0,.42,0xff4fb0,-1],[0xffe6d0,0x7a6a60,.68,0xffe6c4,.5,0xffc060,1]];
 const pic=[],bad=new Set(),V_='varying vec2 q;void main(){q=position.xy;gl_Position=vec4(position.xy,1.,1.);}';
 function load(i){if(pic[i])return pic[i];const p=pic[i]={ok:0},l=new T.TextureLoader(),get=(u,k)=>l.load(u,t=>{t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;p[k]=t;if(p.a&&p.z)p.ok=1},undefined,()=>{bad.add(i)});get(`bg/${i}${small?'s':''}.webp?v=1`,'a');get(`bg/${i}z.webp?v=1`,'z');return p}
 const sc=new T.Scene(),flat=new T.DataTexture(new Uint8Array([14,17,24]),1,1,T.RGBFormat);flat.needsUpdate=true;
 const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:V_,uniforms:{a:{value:flat},b:{value:flat},za:{value:flat},zb:{value:flat},k:{value:1},o:{value:new T.Vector4()},s:{value:new T.Vector2()},t:{value:0},ia:{value:0},ib:{value:0}},
  fragmentShader:`varying vec2 q;uniform sampler2D a,b,za,zb;uniform float k,t,ia,ib;uniform vec4 o;uniform vec2 s;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  vec3 one(sampler2D c,sampler2D z,vec2 u,float id){float d=texture2D(z,u).r;d=texture2D(z,u-s*d).r;vec2 v=u-s*d;
   float wet=id<1.5||id>2.5?1.:0.,gr=smoothstep(.47,.30,u.y)*smoothstep(.13,.2,distance((u-vec2(.5,.27))*vec2(1.,2.6),vec2(0.)));
   v+=wet*gr*vec2(n(vec2(u.x*46.,u.y*150.-t*.5))-.5,n(vec2(u.x*40.+9.,u.y*140.+t*.4))-.5)*vec2(.0042,.0032);
   vec3 e=texture2D(c,v).rgb;float l=max(e.r,max(e.g,e.b));
   // lamps and signs breathe a little, each spot in its own time
   float w=n(vec2(floor(u.x*26.),floor(u.y*15.))+floor(t*(id>1.5&&id<2.5?9.:3.))*vec2(3.7,1.3));e*=1.+smoothstep(.82,1.,l)*step(d,.97)*(id>1.5&&id<2.5?.10:.05)*(w-.5)*2.;
   if(id>.5&&id<1.5){float g=smoothstep(.985,1.,d)*smoothstep(.0,.16,e.g-e.r*1.05);e*=1.+g*(n(vec2(u.x*16.-t*.35,t*.25))-.45)*.75;}
   return e;}
  void main(){vec2 u=(vec2(q.x*o.x+o.z,q.y*o.y+o.w));vec3 c=one(b,zb,u,ib);if(k<1.)c=mix(one(a,za,u,ia),c,k);gl_FragColor=vec4(c+(h(q*911.)-.5)/255.,1.);}`});
 const qd=new T.Mesh(new T.PlaneGeometry(2,2),m);qd.frustumCulled=false;qd.renderOrder=-10;sc.add(qd);
 const hemi=new T.HemisphereLight(0xffffff,0x888888,.7),key=new T.DirectionalLight(0xffffff,.5),rim=new T.DirectionalLight(0xffffff,.5);key.position.set(75,115,145);sc.add(hemi,key,rim);
 const sh=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex('soft'),color:0,transparent:true,opacity:.62,depthWrite:false}));sh.rotation.x=-Math.PI/2;sh.position.y=3.95;sh.scale.set(44,34,1);sc.add(sh);
 let cur=-1,mix_=1,ch=null,chk='',mo=null,shown=false,key_='';
 function person(){const k=[save.fit,save.hat,save.use,save.sex,save.hair,save.acc,RIG.stamp].join();if(k===chk)return;chk=k;if(ch){sc.remove(ch);freeBaked(ch)}ch=charModel(save.fit||'basic',save.hat,save.use);ch.scale.setScalar(1/.34);ch.position.set(0,3.7+11/.34,0);sc.add(ch)}
 function show(i){const p=pic[i],u=m.uniforms,l=L[i];u.a.value=u.b.value;u.za.value=u.zb.value;u.ia.value=u.ib.value;u.b.value=p.a;u.zb.value=p.z;u.ib.value=i;mix_=0;cur=i;
  hemi.color.set(l[0]);hemi.groundColor.set(l[1]);hemi.intensity=l[2];key.color.set(l[3]);key.intensity=l[4];rim.color.set(l[5]);rim.position.set(90*l[6],70,-120);
  if(mo){sc.remove(mo);mo.geometry.dispose();mo.material.dispose()}const s=scene;TH=MAPS[i];scene=sc;mo=motes();scene=s;
  // the other pictures are fetched once this one is up, so changing the map is instant
  if(!shown){shown=true;setTimeout(()=>{for(let j=0;j<MAPS.length;j++)load(j)},COARSE?4000:1500)}}
 function draw(ms,t){const i=save.map||0;if(bad.has(i)||!MAPS[i]||!L[i])return false;const p=load(i);if(!p.ok&&cur<0)return true;if(p.ok&&cur!==i)show(i);
  const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return true;const tall=w<760&&h>520||w<560,kk=w+'x'+h+lobQ;
  if(kk!==key_||lobW!==kk){key_=lobW=kk;ren.setPixelRatio(Math.min(devicePixelRatio||1,[2,1.25,.75][lobQ]));ren.setSize(w,h,false);lcam.aspect=w/h;lcam.clearViewOffset();const r=$('stage').getBoundingClientRect(),g=$('menu').getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top-g.top+r.height/2,d=(tall?66*h/Math.max(130,r.height):h<520?84:100)/2/TH17;
   lcam.setViewOffset(w,h,w/2-cx,h/2-cy,w,h);lcam.position.set(0,EY,d);lcam.lookAt(0,EY-2*d/D0,0);lcam.userData.d=d;
   // screen -> picture: the platform is where the character stands, whatever the crop; shrink only if the picture would end
   const f=TH17*2/h*d/D0,x0=-cx*f,x1=(w-cx)*f,y0=-(h-cy)*f,y1=cy*f,ay=-.166,m_=.985,z=Math.min(1,IW*m_/Math.max(-x0,x1),(IH*m_+ay)/(ay-y0),(IH*m_-ay)/(y1-ay)),A=v=>v*z/IW/2+.5,B=v=>(ay+(v-ay)*z)/IH/2+.5;
   m.uniforms.o.value.set((A(x1)-A(x0))/2,(B(y1)-B(y0))/2,(A(x1)+A(x0))/2,(B(y1)+B(y0))/2)}
  person();const s=CALM?0:1,k=Math.min(1,ms/250);ptr.sx+=(ptr.x-ptr.sx)*k;ptr.sy+=(ptr.y-ptr.sy)*k;mix_=Math.min(1,mix_+(CALM?1:ms/550));
  m.uniforms.k.value=mix_*mix_*(3-2*mix_);m.uniforms.t.value=t*s;m.uniforms.s.value.set((ptr.sx*.006+Math.sin(t*.16)*.0045)*s,(-ptr.sy*.003+Math.sin(t*.23)*.0015)*s);
  ch.rotation.y=.3+lobSpin+Math.sin(t*.16)*.03*s;const b=ch.children[0];if(!ch.userData.rig){b.position.y=-11+Math.sin(t*1.9)*.09*s;b.rotation.z=Math.sin(t*.95)*.012*s}if(ch.userData.gun)animate(ch.userData.gun,t);lively(ch,t);
  if(mo){const u=mo.material.uniforms;u.t.value=t*s;u.e.value.copy(lcam.position);u.H.value=ren.domElement.height/2}
  ren.setRenderTarget(null);if(GFX.light)GFX.light(sc,ren);ren.render(sc,lcam);document.body.classList.add('stage');return true}
 load(save.map||0);return{draw,get ok(){return cur>=0},dbg:{sc,m,pic,bad}}})();
