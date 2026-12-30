/* Map rendering: physically based surfaces for the baked world and the ground, sky lighting, mirror reflections, light
   shafts, ground mist and instanced set dressing. tex/surf.webp holds eleven tiling surfaces (normal x, normal y, albedo),
   tex/rough.webp their roughness. If anything here is missing the plain materials of index.html are used.
   Nothing in this file may touch collision: every added object is decoration. */
PBR=(()=>{
 if(!T||!ren.capabilities.isWebGL2||!T.DataTexture2DArray)return null;
 const S=512,LAY=11,U={tx:{value:null},env:{value:null},sun:{value:new T.Vector3(0,1,0)},sunC:{value:new T.Color()},mist:{value:new T.Vector4()},mistC:{value:new T.Color()},rf:{value:null},rfOn:{value:0},rfH:{value:0},rfS:{value:new T.Vector2(1,1)},map:{value:0},t:{value:0},base:{value:7}};
 // which surface a structure is made of, by its look in world.js. 0 concrete 1 wood 2 metal 3 ashlar 4 brick 5 rock 6 smooth 10 fibres
 const KIND={rod:0,shell:0,pylon:2,dais:2,brick:4,steel:2,con:2,tin:2,tinroof:2,silo:2,hull:2,hullrail:2,cabin:2,ac:2,van:2,vend:2,truss:2,trusstop:2,rail:2,nrail:2,log:1,logs:1,post:1,wstep:1,mast:1,crate:1,stall:1,snowroof:1,palm:10,pine:10,cact:10,rock:5,mesa:5,sand:3,sandroof:3,colu:3,sphinx:3,sphead:3,obel:3,fire:3,awn:6,jar:6,stn:4,car:6,carend:6,carroof:6,chassis:2,loco:2,bridge:2,prail:2,ppost:2,canopy:6,gate:2,shelter:2,relay:2,seat:10,bench:1,desk:1,sleepers:1,gallery:1,kiosk:6,planter:0,clock:4,hallroof:1,log2:6,hcol:6,coal:5,auto:2,canopy5:2,pump:2,caro:6,carotop:2,drum:6,horse:10,csup:2,pcol:2,pdeck:1,keep:6,prail2:2,slide:2,slidew:2,tent:6,tentroof:6,ringb:6,drumb:2,fun:6,funroof:6,mirror:10,bfloor:2,broof:2,bumpr:2,bcar:10,booth:1,pawn:6,plant:6,cart:2,pbench:1,dropb:2,drop:2,cup:10,pot:10,ticket:6};
 let ok=false,ready=null;
 // sun strength, sky light strength, mist (density, height, top), mist colour, rays, reflection height
 const LOOKS=[
  {sun:1.12,env:.52,hemi:.46,mist:[.0009,-30,70],mc:0xe89a78,ray:.5,rh:0,exp:1.04,sat:1.04},
  {sun:.66,env:.36,hemi:.40,mist:[.0008,-48,60],mc:0xc8daf0,ray:.2,rh:-48,exp:1,sat:1.12},
  {sun:.92,env:.34,hemi:.38,mist:[.0006,-40,90],mc:0xf0cf9a,ray:.32,rh:-44,exp:1,sat:1.08},
  {sun:.75,env:.85,hemi:.75,mist:[.0017,-42,60],mc:0x7a3f9a,ray:.0,rh:0,exp:1.15,sat:1.05},
  {sun:1.02,env:.46,hemi:.44,mist:[.0008,-30,70],mc:0xd6dcd2,ray:.42,rh:0,exp:1.02,sat:1.1},
  {sun:1.05,env:.72,hemi:.62,mist:[.0010,-30,70],mc:0xb0607a,ray:.45,rh:0,exp:1.12,sat:1.06},
  {sun:.95,env:.72,hemi:.66,mist:[.0010,-50,70],mc:0x8a7aa8,ray:.35,rh:0,exp:1.12,sat:1.1},
  {sun:1.15,env:.95,hemi:.95,mist:[.0007,-60,50],mc:0x5a2a1c,ray:0,rh:0,exp:1.2,sat:1.02},
  {sun:1.1,env:.8,hemi:.72,mist:[.0004,-140,50],mc:0x9a90c8,ray:.4,rh:0,exp:1.1,sat:1.1},
  {sun:1.05,env:.5,hemi:.5,mist:[.0004,-40,60],mc:0xdfe6ea,ray:0,rh:-120,exp:1.04,sat:1.1},
  {sun:1.05,env:.6,hemi:.58,mist:[.0003,-60,60],mc:0xa8bcd8,ray:.35,rh:-120,exp:1.06,sat:1.12}];
 const idx=()=>Math.max(0,mapIx()),look=()=>LOOKS[idx()];
 const img=u=>new Promise((y,n)=>{const i=new Image();i.onload=()=>y(i);i.onerror=n;i.src=u});
 ready=Promise.all([img('tex/surf.webp?v=1'),img('tex/rough.webp?v=1')]).then(([a,b])=>{const q=COARSE?256:S,e=document.createElement('canvas');e.width=q;e.height=q*LAY;const x=e.getContext('2d',{willReadFrequently:true}),D_=new Uint8Array(q*q*4*LAY);x.drawImage(a,0,0,q,q*LAY);const p=x.getImageData(0,0,q,q*LAY).data;D_.set(p);x.drawImage(b,0,0,q,q*LAY);const r=x.getImageData(0,0,q,q*LAY).data;for(let i=0;i<D_.length;i+=4)D_[i+3]=r[i];
  const t=new T.DataTexture2DArray(D_,q,q,LAY);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=Math.min(COARSE?4:8,ren.capabilities.getMaxAnisotropy());t.needsUpdate=true;U.tx.value=t;ok=true}).catch(()=>{ok=false});
 /* ---------- shaders ---------- */
 const NOISE=`float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}`;
 // mist lies on the ground and thickens with distance; the haze glows towards the sun
 const FOG=`#ifdef USE_FOG
  vec3 dv=vP-cameraPosition;float dl=length(dv);vec3 dn=dv/max(dl,.001);float ff=smoothstep(fogNear,fogFar,dl);
  float sg=pow(max(dot(dn,uSun),0.),6.);vec3 fc=mix(fogColor,uSunC,sg*.55*(1.-step(2.5,uMap)));
  float lo=(vP.y+cameraPosition.y)*.5,mh=exp(-max(lo-uMist.y,0.)/uMist.z);float mf=1.-exp(-dl*uMist.x*mh);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,uMistC+uSunC*sg*.25*(1.-step(2.5,uMap)),mf*(.72+.28*nn(vP.xz*.006+vec2(uT*.03,0.))));gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,ff);
 #endif`;
 const HEAD=(COARSE?'#define LITE\n':'')+`uniform highp sampler2DArray uTx;uniform vec3 uSun,uSunC,uMistC;uniform vec4 uMist;uniform float uMap,uT,uRfOn,uRfH,uBase;uniform sampler2D uRf;uniform vec2 uRfS;varying vec3 vP,vN_;${NOISE}`;
 const VERT_=h=>{h.vertexShader='varying vec3 vP,vN_;\n'+h.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vP=(modelMatrix*vec4(transformed,1.)).xyz;vN_=normalize(mat3(modelMatrix)*objectNormal);');Object.assign(h.uniforms,{uTx:U.tx,uSun:U.sun,uSunC:U.sunC,uMist:U.mist,uMistC:U.mistC,uMap:U.map,uT:U.t,uRf:U.rf,uRfOn:U.rfOn,uRfH:U.rfH,uRfS:U.rfS,uBase:U.base})};
 let wM=null,gM=null,swM=null,cnM=null,waM=null; // kept from match to match: compiling them again would stall every start
 function wall(){if(wM)return wM;const m=wM=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:1,envMapIntensity:1});m.onBeforeCompile=h=>{VERT_(h);
   h.vertexShader='attribute float surf;attribute vec4 edge;varying float vS;varying vec4 vE;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vS=surf;vE=edge;');
   h.fragmentShader=HEAD+'varying float vS;varying vec4 vE;vec3 gN;float gR,gM;\n'+h.fragmentShader
   .replace('#include <map_fragment>',`
    vec3 N0=normalize(vN_),an=abs(N0),Tx,Ty;vec2 uv_;if(an.y>an.x&&an.y>an.z){uv_=vP.xz;Tx=vec3(1,0,0);Ty=vec3(0,0,1);}else if(an.x>an.z){uv_=vP.zy;Tx=vec3(0,0,1);Ty=vec3(0,1,0);}else{uv_=vP.xy;Tx=vec3(1,0,0);Ty=vec3(0,1,0);}
    float L=floor(vS+.5),sc=L==1.?1./58.:L==3.?1./150.:L==4.?1./112.:L==5.?1./190.:L==2.?1./118.:L==10.?1./60.:1./140.;
    vec2 q_=uv_*sc;q_.y=-q_.y;float vd=length(vP-cameraPosition);
    vec4 s1=texture(uTx,vec3(q_,L));
#ifdef LITE
 vec4 s2=vec4(.5,.5,.5,.8);
#else
 vec4 s2=texture(uTx,vec3(q_*(L==4.||L==1.?3.7:4.3)+.37,L==4.||L==3.||L==1.?0.:L));
#endif

    float nr=1.-smoothstep(60.,420.,vd);vec2 nm=(s1.xy*2.-1.)*1.05+(s2.xy*2.-1.)*.5*nr;nm.y=-nm.y;
    float al=s1.z*2.*mix(1.,s2.z*2.,.45*nr);gR=clamp(s1.w*mix(1.,s2.w*1.25,.3*nr),.06,1.);
    // big soft patches break up the repetition; rain streaks and dirt creep in from the edges
    float mac=nn(uv_*.013+L)*.6+nn(uv_*.047)*.4;al*=.84+.32*mac;if(L==5.)al=mix(al,1.,.35);
    // worn, bevelled edges: the normal leans outwards close to the border of every box face
    vec2 ed=min(vE.xy,vE.zw-vE.xy),sg_=sign(vE.xy-vE.zw*.5);float bw=min(L==5.?3.4:1.7,min(vE.z,vE.w)*.22);vec2 bv=(1.-smoothstep(vec2(0.),vec2(bw),ed))*step(3.,min(vE.z,vE.w));
    float fade=1.-smoothstep(200.,800.,vd);nm+=bv*sg_*.75*fade;float wr=nn(uv_*.35)*.6+nn(uv_*1.3)*.4,ew=max(bv.x,bv.y);
    float worn=ew*smoothstep(.38,.7,wr)*fade;float dirt=(1.-smoothstep(0.,16.,min(ed.x,ed.y)))*smoothstep(.35,.75,nn(uv_*.09+3.))*step(3.,min(vE.z,vE.w));
    vec3 cc=vColor*al;cc=mix(cc,cc*vec3(.62,.58,.55),dirt*.55);
    gM=0.;if(L==2.){float chip=smoothstep(.62,.80,gR)*.8*step(-.5,uMap);cc=mix(cc,vec3(.30,.17,.10)*(.7+.6*mac),chip*.75);cc=mix(cc,vec3(.72,.72,.74),worn*.65);gR=mix(gR,.32,worn*.6);gM=worn*.6;}else cc=mix(cc,min(cc*1.45+.05,vec3(1.)),worn*.55);
    // snow and sand settle on top faces
    float up=smoothstep(.75,.95,N0.y);if(uMap>.5&&uMap<1.5&&L!=6.){float sn=up*smoothstep(.42,.60,nn(uv_*.045)+.10*nn(uv_*.4));cc=mix(cc,vec3(.93,.96,1.),sn*.85);gR=mix(gR,.75,sn);nm*=1.-sn*.7;}
    if(uMap>1.5&&uMap<2.5){float sn=up*smoothstep(.45,.65,nn(uv_*.04)+.12*nn(uv_*.5));cc=mix(cc,vec3(.86,.70,.44),sn*.7);}
    if(uMap>2.5)gR*=.62;
    gN=normalize(N0+Tx*nm.x+Ty*nm.y);diffuseColor.rgb=cc;`).replace('#include <color_fragment>','')
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM;')
   .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(gN,0.)).xyz);').replace('#include <fog_fragment>',FOG)};return m}
 function ground_(map){const m=new T.MeshStandardMaterial({vertexColors:!!HF,map,roughness:1,metalness:0,envMapIntensity:1});m.onBeforeCompile=h=>{VERT_(h);h.fragmentShader=HEAD+'vec3 gN;float gR,wet_,ice_;\n'+h.fragmentShader
   .replace('#include <map_fragment>',`
    vec3 N0=normalize(vN_);vec2 uv_=vP.xz;float vd=length(vP-cameraPosition),nr=1.-smoothstep(80.,500.,vd),mac=nn(uv_*.006)*.6+nn(uv_*.021)*.4;
    vec4 s1=texture(uTx,vec3(uv_/118.,uBase)),s3=texture(uTx,vec3(uv_/470.,uBase));
#ifdef LITE
 vec4 s2=vec4(.5,.5,.5,.8);
#else
 vec4 s2=texture(uTx,vec3(uv_.yx/37.+.31,uBase));
#endif

    float sl=smoothstep(.93,.80,N0.y);vec4 rk=texture(uTx,vec3(uv_/150.,5.));
    vec2 nm=(s1.xy*2.-1.)*.95+(s2.xy*2.-1.).yx*.55*nr+(s3.xy*2.-1.)*.7;nm=mix(nm,(rk.xy*2.-1.)*1.2,sl);
    vec3 cc=texture2D(map,vUv).rgb;if(uMap>.5&&uMap<2.5)cc*=.84;cc*=mix(s1.z*2.*mix(1.,s2.z*2.,.5*nr)*(.7+.3*s3.z*2.),rk.z*2.,sl)*(.84+.34*mac);
    gR=clamp(mix(s1.w,rk.w,sl),.1,1.);wet_=0.;ice_=0.;float flat_=smoothstep(.985,.998,N0.y);
    if(uMap<.5){float p=nn(uv_*.0085+7.)*.7+nn(uv_*.031)*.3-.085*step(.3,uMap);wet_=smoothstep(.60,.655,p+(.5-s1.z)*.10)*flat_*smoothstep(6.,1.,abs(vP.y-uRfH));float damp=smoothstep(.50,.62,p)*flat_;cc*=1.-damp*.38;gR=mix(gR,.42,damp*.7);}
    else if(uMap<1.5){ice_=smoothstep(-43.,-46.5,vP.y);float spk=step(.985,hh(floor(uv_*1.6)))*nr*(1.-ice_);cc+=spk*.35*step(.4,hh(floor(uv_*1.6)+floor(normalize(vP-cameraPosition).xz*40.)));
     vec2 iw=uv_+vec2(nn(uv_*.03),nn(uv_*.03+9.))*30.;float c1=abs(nn(iw*.021)-.5),c2=abs(nn(iw*.06+4.)-.5);float ck=max(1.-smoothstep(0.,.012,c1),(1.-smoothstep(0.,.02,c2))*.5);float fr=smoothstep(.45,.75,nn(uv_*.018+2.));
     cc=mix(cc,mix(mix(vec3(.16,.42,.58),vec3(.45,.72,.86),nn(uv_*.01)),vec3(.86,.94,1.),max(ck*.8,fr*.6)),ice_*.8);gR=mix(gR,mix(.07,.5,max(fr,ck*.6)),ice_);nm=mix(nm,(s3.xy*2.-1.)*.25,ice_);wet_=ice_*(1.-max(fr*.75,ck*.6))*.85;}
    else if(uMap>2.5){float p=nn(uv_*.0105+3.)*.65+nn(uv_*.037)*.35;wet_=smoothstep(.47,.56,p+(.5-s1.z)*.16)*flat_*smoothstep(5.,1.,abs(vP.y-uRfH));cc*=.95-.35*smoothstep(.36,.52,p);gR=mix(gR*.62,.24,smoothstep(.36,.50,p));}
    if(ice_<.01){cc*=1.-wet_*.62;gR=mix(gR,.04,wet_);nm*=1.-wet_*.96;}
    // rings of ripples on open water puddles at night
    gN=normalize(N0+vec3(nm.x,0.,nm.y));diffuseColor.rgb=cc;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(gN,0.)).xyz);')
   .replace('#include <fog_fragment>',`if(uRfOn>.5&&wet_>.01){vec3 V=normalize(cameraPosition-vP);float fr=.06+.94*pow(1.-max(dot(V,gN),0.),4.);vec2 su=gl_FragCoord.xy*uRfS+gN.xz*vec2(.35,.55);vec3 rc=texture2D(uRf,su).rgb;gl_FragColor.rgb=mix(gl_FragColor.rgb,rc*(uMap>.5&&uMap<1.5?vec3(.86,.95,1.):vec3(1.)),wet_*clamp(fr*1.25+(uMap>2.5?.30:.12),0.,.95));}
`+FOG)};return m}
 const waterV='varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
 function water(){if(waM){waM.uniforms.sk.value.set(TH.sky[1]);return waM}return waM=new T.ShaderMaterial({transparent:true,uniforms:{uRf:U.rf,uRfOn:U.rfOn,uRfS:U.rfS,uT:U.t,uSun:U.sun,uSunC:U.sunC,sk:{value:new T.Color(TH.sky[1])}},vertexShader:waterV,fragmentShader:`varying vec3 vP;uniform sampler2D uRf;uniform float uRfOn,uT;uniform vec2 uRfS;uniform vec3 uSun,uSunC,sk;${NOISE}
   void main(){vec2 p=vP.xz;vec2 g=vec2(nn(p*.07+uT*.35)-nn(p*.07+vec2(3.1,0.)-uT*.3),nn(p*.06+vec2(0.,7.)+uT*.3)-nn(p*.06-uT*.33))*.16+vec2(nn(p*.3+uT)-.5,nn(p*.3-uT+5.)-.5)*.07;vec3 N=normalize(vec3(g.x,1.,g.y)),V=normalize(cameraPosition-vP);float f=.05+.95*pow(1.-max(dot(N,V),0.),4.);
   vec3 r=uRfOn>.5?texture2D(uRf,gl_FragCoord.xy*uRfS+N.xz*.12).rgb:sk;vec3 c=mix(mix(vec3(.05,.42,.42),vec3(.02,.20,.27),nn(p*.02)),r,clamp(f+.12,0.,1.));float s=pow(max(dot(reflect(-V,N),uSun),0.),240.);gl_FragColor=vec4(c+uSunC*s*1.6,mix(.80,.97,f));}`})}
 /* ---------- building ---------- */
 function sfOf(m,def){const c=m.material.color,h={};if(def===undefined)def=0;c.getHSL(h);if(idx()==1&&h.l>.88)return 6;if(def==1&&h.s<.2)return 2;if(def==10&&h.l>.88)return 6;if(def==0&&h.s>.62&&h.l<.62)return 2;return def}
 const P_=new T.Vector3(),Id=new T.Quaternion(),Qw=new T.Quaternion();
 // called by bake() for the static world: extra vertex data, and the material
 function dress(g,list,root,glow){if(!ok||root!==scene)return null;const n=g.attributes.position.count,sf=new Float32Array(n),ed=new Float32Array(n*4);let v=0;for(const m of list){const gp=m.geometry.attributes.position,gn=m.geometry.attributes.normal,k=sfOf(m,m.userData.sf),bx=m.geometry===geo.box;let sx=9e3,sy=9e3,sz=9e3,b=false;if(bx){m.getWorldQuaternion(Qw);const a=Math.abs(Qw.w);b=a>.9999;m.getWorldScale(P_);sx=Math.abs(P_.x);sy=Math.abs(P_.y);sz=Math.abs(P_.z)}
   for(let i=0;i<gp.count;i++,v++){sf[v]=k;const o=v*4;if(!b){ed[o]=ed[o+1]=4500;ed[o+2]=ed[o+3]=9000;continue}const x=(gp.getX(i)+.5)*sx,y=(gp.getY(i)+.5)*sy,z=(gp.getZ(i)+.5)*sz,ax=Math.abs(gn.getX(i)),ay=Math.abs(gn.getY(i));if(ay>.5){ed[o]=x;ed[o+1]=z;ed[o+2]=sx;ed[o+3]=sz}else if(ax>.5){ed[o]=z;ed[o+1]=y;ed[o+2]=sz;ed[o+3]=sy}else{ed[o]=x;ed[o+1]=y;ed[o+2]=sx;ed[o+3]=sy}}}
  g.setAttribute('surf',new T.BufferAttribute(sf,1));g.setAttribute('edge',new T.BufferAttribute(ed,4));if(glow)return shine();const w=wall();w.envMap=U.env.value;w.envMapIntensity=look().env;return w}
 function tag(w,n0){const k=KIND[w.m]??(w.m=='deck'?idx()==1?1:2:0),c=scene.children;for(let i=n0;i<c.length;i++)c[i].userData.sf=w.m=='crate'&&w.w>50?2:k}
 // lit panes get a room behind them: shelves, goods, curtains, a warm ceiling light. Thin strips stay plain neon tubes
 let sM=null;function shine(){if(sM)return sM;const m=sM=new T.MeshBasicMaterial({vertexColors:true});m.onBeforeCompile=h=>{h.uniforms.uT=U.t;h.vertexShader='attribute vec4 edge;varying vec4 vE;varying vec3 vP;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vE=edge;vP=(modelMatrix*vec4(position,1.)).xyz;');
  h.fragmentShader='varying vec4 vE;varying vec3 vP;uniform float uT;'+NOISE+h.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   if(vE.z>13.&&vE.w>13.&&vE.z<60.&&vE.w<60.){vec2 p=vE.xy/vE.zw;float id=hh(floor(vP.xz*.045)+floor(vP.y*.03));vec3 w=diffuseColor.rgb;
    vec2 fr=min(vE.xy,vE.zw-vE.xy);float frame=1.-smoothstep(1.1,1.5,min(fr.x,fr.y));
    if(vE.z>30.){// shop
     float x=vE.x,y=vE.y;vec3 c=w*(.26+.62*smoothstep(.0,1.,p.y));float sh=mod(y,11.5);vec2 cell=vec2(floor(x/4.6),floor(y/11.5));float hgt=3.+5.5*hh(cell+id),wd=hh(cell*1.7+id);
     float item=step(sh,hgt+1.2)*step(1.2,sh)*step(abs(mod(x,4.6)-2.3),1.2+wd*.9)*step(y,34.5);vec3 ic=.5+.5*cos(6.283*(hh(cell+3.1)+vec3(0.,.33,.67)));c=mix(c,ic*w*.75+.04,item*.85);c*=1.-.65*step(sh,1.2)*step(y,35.);
     float lamp=smoothstep(7.,0.,length(vec2(mod(x,14.)-7.,(vE.w-y-2.)*1.4)));c+=w*lamp*.9;diffuseColor.rgb=c;}
    else{float cu=step(.62,id)*(.55+.2*sin(vE.x*2.2));vec3 c=w*(.42+.55*smoothstep(.0,.9,p.y));c=mix(c,w*cu*.8,step(.62,id)*step(abs(p.x-.5)*-1.+.5,.27));c*=1.-.7*(1.-smoothstep(.35,.6,abs(vE.x-vE.z*.5)));diffuseColor.rgb=c;}
    diffuseColor.rgb*=1.-.85*frame;}`)};return m}
 // slower devices: plain materials again, chosen by pace() or by the quality setting
 let plain=false,LH=null;function level(p){plain=p;if(!scene)return;if(ok&&LH&&LH[0].parent===scene){const l=look(),A=air();LH[0].intensity=p?A.hemi:l.hemi;LH[1].intensity=p?A.si:l.sun}for(const m of scene.children){if(m.userData.fineM)m.material=p?m.userData.plainM:m.userData.fineM;if(m.userData.vol)m.visible=!p}}
 let pm=null,envRT=null;
 function env(){const s=new T.Scene(),e=views.sky,p=e.parent,l=look();p.remove(e);s.add(e);const pos=e.position.clone(),q=1/60;e.position.set(0,0,0);e.scale.setScalar(q);
  const fl=new T.Mesh(new T.CircleGeometry(40,24),new T.MeshBasicMaterial({color:new T.Color(TH.ground).multiplyScalar(idx()==3?.6:.75)}));fl.rotation.x=-Math.PI/2;fl.position.y=-3;s.add(fl);const ex=[];
  if(idx()==3)[0xff3ea5,0x2ff3e0,0xffa040,0x8a6bff,0xff3ea5,0x2ff3e0].forEach((c,i)=>{const b=new T.Mesh(new T.BoxGeometry(6,5,1),new T.MeshBasicMaterial({color:new T.Color(c)}));const a=i*1.047;b.position.set(Math.cos(a)*22,3+i%3*2,Math.sin(a)*22);b.lookAt(0,2,0);s.add(b);ex.push(b)});
  if(!pm)pm=new T.PMREMGenerator(ren);const old=envRT;envRT=pm.fromScene(s,.03,.1,100);if(old)old.dispose();U.env.value=envRT.texture;s.remove(e);e.scale.setScalar(1);e.position.copy(pos);p.add(e);fl.geometry.dispose();fl.material.dispose();for(const b of ex){b.geometry.dispose();b.material.dispose()}}
 // before the walls are placed: light set-up of this map
 function begin(dir){if(!ok)return false;const l=look(),A=air(),i=idx();U.map.value=i==6?.4:i>=4&&i<=6?0:i==7?3:i>=8?-1:i;U.sun.value.copy(dir);U.sunC.value.set(A.sun);U.mist.value.set(...l.mist,0);U.mistC.value.set(l.mc);U.rfH.value=l.rh;U.base.value=[7,6,8,9,7,7,7,9,9,7,7][i];return true}
 function light(hemi,sun){if(!ok)return;const l=look();env();LH=[hemi,sun];
  // characters keep their old light; the world gets the balance of the new materials through its own strengths
  const w=wall();w.envMap=U.env.value;w.envMapIntensity=l.env}
 function groundMat(map){if(!ok)return null;if(!gM)gM=ground_(map);const m=gM;m.map=map;m.envMap=U.env.value;m.envMapIntensity=look().env;return m}
 /* ---------- instanced dressing ---------- */
 const o3=new T.Object3D(),col=new T.Color();
 function inst(g,mt,list,shadow=true){if(!list.length)return null;const m=new T.InstancedMesh(g,mt,list.length);list.forEach((l,i)=>{o3.position.set(l[0],l[1],l[2]);o3.rotation.set(l[6]||0,l[7]||0,l[8]||0);o3.scale.set(l[3],l[4],l[5]);o3.updateMatrix();m.setMatrixAt(i,o3.matrix);m.setColorAt(i,col.set(l[9]))});m.frustumCulled=false;m.receiveShadow=shadow;m.userData.baked=m.userData.keep=true;m.userData.deco=true;scene.add(m);return m}
 function sway(m,k){m.onBeforeCompile=h=>{h.uniforms.uT=U.t;h.vertexShader='uniform float uT;\n'+h.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   #ifdef USE_INSTANCING
   vec2 wp=instanceMatrix[3].xz;transformed.xz+=vec2(sin(uT*1.7+wp.x*.021+wp.y*.013)+.4*sin(uT*4.1+wp.x*.11),cos(uT*1.3+wp.y*.019))*${k}*position.y*position.y;
   #endif`)};return m}
 function deco(){if(!ok||TH===ARENA||TH===TRACK)return;const r=seeded(501+idx()),i=idx(),k=COARSE?.45:1,lam=()=>new T.MeshLambertMaterial({color:0xffffff});
  // soil, snow or sand heaped against the foot of the walls, so nothing meets the ground in a hard line
  const heap=[],peb=[],tuft=[],hc=[[0x7a5c42,0x8a6a4c],[0xeef4fb,0xdfe9f4],[0xd9b36c,0xcfa560],[0x24232f,0x2b2938],[0x79736a,0x868078],[0x6b6052,0x7d705e],[0x857a6c,0x92877a]][i],pc=[[0x8f8578,0x6f6358,0xa39a8c],[0x8794a3,0xa9b6c4,0x77848f],[0xc49e68,0xa8824e,0xd8b67e],[0x4a4860,0x3a384c,0x5c5a74],[0x8f8a80,0x6f6a62,0xa39d92],[0x6a6864,0x55544f,0x8a867e],[0x9c9181,0x7d7468,0xb0a595]][i];
  for(const w of walls){if(w.lo!==undefined&&w.lo>ground(w.x+w.w/2,w.y+w.h/2)+6||w.m=='rail'||w.m=='deck'||w.m=='step'||w.m=='wstep'||w.m=='pstep'||w.m=='chassis'||w.m=='prail'||w.m=='panel'||w.m=='slide'||w.m=='bfloor'||w.m=='caro')continue;const pr=2*(w.w+w.h),n=Math.min(26,pr/(i>=3?46:20)*k|0);if(w.w<16&&w.h<16)continue;
   for(let j=0;j<n;j++){let d=r()*pr,x,y,ry;const s=r()<.5?-1:1;if(d<2*w.w){x=w.x+d/2;y=s<0?w.y:w.y+w.h;ry=0}else{y=w.y+(d-2*w.w)/2;x=s<0?w.x:w.x+w.w;ry=Math.PI/2}const g=ground(x,y);if(Math.abs(g-ground(x+8,y+8))>7||w.top<g+8)continue;
    if(i!=3||r()<.35)heap.push([x,g-1.2,y,9+r()*17,2.2+r()*(i==1?5:3.4),5+r()*6,0,ry+(r()-.5)*.3,0,hc[r()*2|0]]);
    if(r()<.75)for(let q=0;q<2;q++){const a=r()*6.283,e=8+r()*14,X=x+Math.cos(a)*e,Y=y+Math.sin(a)*e;if(!blocked(X,Y,3)){const z=.8+r()*r()*3.2;peb.push([X,ground(X,Y)+z*.2,Y,z*1.2,z*.75,z,r()*3,r()*6,r()*3,pc[r()*3|0]])}}
    if(i!=3&&r()<(i==0?.5:.25)){const X=x+(r()-.5)*14,Y=y+(r()-.5)*14;if(!blocked(X,Y,2))tuft.push([X,ground(X,Y)-.3,Y,5+r()*5,5+r()*7,5+r()*5,0,r()*6,0,[0x7d8a42,0xa9b89a,0xb59a4a,0,0x7d8a4a,0x8a8048,0x6f8f52][i]])}}}
  inst(geo.dome_,new T.MeshLambertMaterial({color:0xffffff}),heap);inst(new T.DodecahedronGeometry(1,0),lam(),peb);
  // meadows of bent blades, moving in the wind
  const v=[],nb=9;for(let b=0;b<nb;b++){const a=b*2.4,l=.75+((b*37)%10)/22,x=Math.cos(a),z=Math.sin(a),px=-z*.055,pz=x*.055,b0=[x*.10,0,z*.10],b1=[x*.2,l*.55,z*.2],b2=[x*.46,l,z*.46];v.push(b0[0]-px,0,b0[2]-pz,b0[0]+px,0,b0[2]+pz,b1[0]+px*.8,b1[1],b1[2]+pz*.8, b0[0]-px,0,b0[2]-pz,b1[0]+px*.8,b1[1],b1[2]+pz*.8,b1[0]-px*.8,b1[1],b1[2]-pz*.8, b1[0]-px*.8,b1[1],b1[2]-pz*.8,b1[0]+px*.8,b1[1],b1[2]+pz*.8,...b2)}
  for(let q=0,e=v.length;q<e;q+=9)v.push(v[q],v[q+1],v[q+2],v[q+6],v[q+7],v[q+8],v[q+3],v[q+4],v[q+5]);const gg=new T.BufferGeometry(),nv=[],cv=[];for(let q=0;q<v.length;q+=3){nv.push(0,1,0);const c=.45+.75*v[q+1];cv.push(c,c,c)}gg.setAttribute('position',new T.Float32BufferAttribute(v,3));gg.setAttribute('normal',new T.Float32BufferAttribute(nv,3));gg.setAttribute('color',new T.Float32BufferAttribute(cv,3));
  if(i!=3){const fields=i==0||i==5?26:i==4?14:i==1?16:i==6?9:20;for(let f=0;f<fields;f++){const cx=80+r()*(M-160),cy=80+r()*(M-160),rad=40+r()*90,wet=i==2&&(D(cx-640,cy-1840)<260||D(cx-1760,cy-560)<260);const n=(i==1?34:60)*k*(wet?1.6:1)|0;for(let j=0;j<n;j++){const a=r()*6.283,q=Math.sqrt(r())*rad,x=cx+Math.cos(a)*q,y=cy+Math.sin(a)*q;if(x<10||y<10||x>M-10||y>M-10||blocked(x,y,4))continue;const g=ground(x,y);if(i==1&&g<-30||i==2&&g<-40)continue;const s=5+r()*8*(1-q/rad*.5);tuft.push([x,g-.4,y,s,s*(.8+r()*.7),s,0,r()*6,0,i==0||i>=4?[0x7d8a42,0x98934a,0x66763a][r()*3|0]:i==1?[0xb9c4a8,0xcfd6c8,0x9fae98][r()*3|0]:wet?[0x5f9a3a,0x7aa848,0x4f8a34][r()*3|0]:[0xc4a552,0xa98f45,0xd0b466][r()*3|0]])}}
   if(i==2)for(const[cx,cy]of[[640,1840],[1760,560]])for(let j=0;j<420*k;j++){const a=r()*6.283,q=96+Math.pow(r(),1.6)*130,x=cx+Math.cos(a)*q,y=cy+Math.sin(a)*q;if(blocked(x,y,4))continue;const s=6+r()*9;tuft.push([x,ground(x,y)-.5,y,s,s*(1+r()*.6),s,0,r()*6,0,[0x5f9a3a,0x7aa848,0x4f8a34,0x8fb04a][r()*4|0]])}
   if(!swM){swM=sway(lam(),.12);swM.vertexColors=true}const gm=swM;inst(gg,gm,tuft)}
  if(i==0||i>=3){// loose sheets, planks and tins
   const lit_=[];for(let j=0;j<(i==3?420:240)*k;j++){const x=30+r()*(M-60),y=30+r()*(M-60);if(blocked(x,y,5))continue;const p=r();lit_.push(p<.6?[x,ground(x,y)+.35,y,4+r()*4,.18,3+r()*3,(r()-.5)*.16,r()*6,(r()-.5)*.16,[0xe8e2d4,0xd8c8a8,0xc9d4dc,0xe0584a,0x4ab0c0][r()*5|0]]:[x,ground(x,y)+.9,y,1.8,1.8,3.4,0,r()*6,0,[0xc83a3a,0x3a8ac8,0xd8b03a,0x9aa0a8][r()*4|0]])}inst(new T.BoxGeometry(1,1,1),lam(),lit_)}
  volumes(r)}
 /* ---------- light volumes ---------- */
 const coneM=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{uT:U.t},vertexShader:'attribute vec3 ic;varying vec2 u;varying vec3 c_,p_,n_;void main(){u=uv;c_=ic;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);p_=w.xyz;n_=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:`varying vec2 u;varying vec3 c_,p_,n_;uniform float uT;${NOISE}void main(){vec3 V=normalize(cameraPosition-p_);float e=pow(abs(dot(V,normalize(n_))),1.6),d=u.y;float dust=.75+.5*nn(p_.xy*.03+vec2(uT*.12,-uT*.07));float near=smoothstep(10.,90.,length(cameraPosition-p_));gl_FragColor=vec4(c_*e*d*d*dust*near,1.);}`});
 function cones(l){if(!l.length)return;const g=new T.CylinderGeometry(.16,1,1,28,1,true);g.translate(0,-.5,0);const c=new Float32Array(l.length*3);g.setAttribute('ic',new T.InstancedBufferAttribute(c,3));const m=new T.InstancedMesh(g,cnM||(cnM=coneM()),l.length);l.forEach(([x,y,z,rad,h,co,s,rx=0,rz=0],i)=>{o3.position.set(x,z,y);o3.rotation.set(rx,0,rz);o3.scale.set(rad,h,rad);o3.updateMatrix();m.setMatrixAt(i,o3.matrix);col.set(co).multiplyScalar(s).toArray(c,i*3)});m.frustumCulled=false;m.renderOrder=6;m.userData.keep=m.userData.baked=m.userData.vol=true;scene.add(m)}
 function lampPost(x,y,co,h,l,pool){const g=ground(x,y);add(scene,'disc',0x3a3f4c,1.5,h,1.5,x,g+h/2,y).userData.sf=2;add(scene,'box',0x3a3f4c,13,2.4,7,x,g+h,y).userData.sf=2;add(scene,'box',new T.MeshBasicMaterial({color:co}),10,.8,5,x,g+h-1.6,y);l.push([x,y,g+h-2,34,h-3,co,.42]);pool.push([x,g+.8,y,co])}
 function volumes(r){const i=idx(),l=[],pool=[];
  if(i==3){for(let t=0,n=0;n<(COARSE?10:18)&&t<600;t++){const x=70+r()*(M-140),y=70+r()*(M-140);let nx=x,ny=y;if(blocked(x,y,6)||!blocked(x,y,26)||pool.some(p=>D(p[0]-nx,p[2]-ny)<230)||ceilAt(x,y,ground(x,y))<200)continue;lampPost(nx,ny,[0xffb060,0xffb060,0xff6ab8,0x5ad8ff][n%4],86,l,pool);n++}
   for(const w of walls)if(w.m=='shoproof')l.push([w.x+w.w/2,w.y+w.h/2,w.lo-1,62,w.lo-ground(w.x+w.w/2,w.y+w.h/2)-1,0xffc890,.26])}
  if(i==0)for(const[x,y,a]of[[-60,-60,.6],[M+60,M+60,.6],[-60,M+60,.6],[M+60,-60,.6]]){for(const o of[-12,12])add(scene,'box',0x3a3f4c,4,330,4,x+o,165,y+o).userData.sf=2;const sx=x<0?1:-1,sy=y<0?1:-1;for(let q=0;q<4;q++)add(scene,'box',new T.MeshBasicMaterial({color:0xffe6c0}),17,12,17,x+(q%2)*20-10,322+(q>>1)*15,y+(q%2)*-20+10);l.push([x,y,330,190,620,0xffc890,.05,-sy*1.02,sx*1.02])}
  if(i==5)for(let x=170;x<M-100;x+=250)for(const s of[-1,1]){const y=M/2+s*122,X=x+(s>0?90:0);if(!blocked(X,y,5)&&ceilAt(X,y,ground(X,y))>300)lampPost(X,y,0xffb868,96,l,pool)}
  if(i==0||i==5)for(const w of walls)if(w.m=='floor'&&w.w>200&&w.lo!==undefined){const n=w.w/130|0;for(let q=0;q<n;q++){const x=w.x+(q+.5)*w.w/n,y=w.y+w.h/2,f=floorAt(x,y,w.lo-60);add(scene,'box',new T.MeshBasicMaterial({color:0xffdca0}),26,1.4,4,x,w.lo-1,y);l.push([x,y,w.lo-2,48,Math.max(20,w.lo-f-2),0xffb870,.28]);pool.push([x,f+.8,y,0xffb060])}}
  if(i==1){for(const w of walls)if(w.m=='snowroof'&&w.w>90&&w.lo!==undefined){const x=w.x+w.w/2,y=w.y+w.h/2,f=floorAt(x,y,w.lo-60);add(scene,'ball_',new T.MeshBasicMaterial({color:0xffd9a0}),4,5,4,x,w.lo-7,y);l.push([x,y,w.lo-5,52,Math.max(16,w.lo-f-6),0xffb060,.34]);pool.push([x,f+.8,y,0xffa040])}}
  if(i==2)for(const w of walls)if(w.m=='fire')pool.push([w.x+w.w/2,ground(w.x-6,w.y-6)+.9,w.y+w.h/2,0xff8a3a]);
  cones(l);if(pool.length){const g=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:tex('soft'),transparent:true,opacity:i==3?.42:.3,blending:T.AdditiveBlending,depthWrite:false,fog:false}),pool.length);pool.forEach(([x,z,y,c],j)=>{o3.position.set(x,z,y);o3.rotation.set(-Math.PI/2,0,0);o3.scale.set(130,130,1);o3.updateMatrix();g.setMatrixAt(j,o3.matrix);g.setColorAt(j,col.set(c))});g.frustumCulled=false;g.userData.keep=g.userData.baked=g.userData.vol=true;scene.add(g)}}
 /* ---------- planar reflection: the scene once more from below the mirror plane ---------- */
 const mir=new T.PerspectiveCamera(),pl=new T.Plane(),q4=new T.Vector4(),up=new T.Vector3(),tg=new T.Vector3(),ps=new T.Vector3();let rt=null,rn=0;
 function reflect(cam,w,h){U.rfOn.value=0;if(!ok||plain||COARSE||!GFX.post.on||qual>0||!U.tx.value)return;const H=look().rh,cy=cam.position.y-H;if(cy<2)return;
  const a=w>>1,b=h>>1;if(!rt)rt=new T.WebGLRenderTarget(a,b,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat});if(rt.width!==a||rt.height!==b)rt.setSize(a,b);
  mir.projectionMatrix.copy(cam.projectionMatrix);mir.near=cam.near;mir.far=cam.far;ps.copy(cam.position);ps.y=2*H-ps.y;cam.getWorldDirection(tg);tg.y*=-1;up.set(0,1,0).applyQuaternion(cam.quaternion);up.y*=-1;mir.up.copy(up);mir.position.copy(ps);tg.add(ps);mir.lookAt(tg);mir.updateMatrixWorld(true);mir.matrixWorldInverse.copy(mir.matrixWorld).invert();
  // the near plane is laid on the mirror, so nothing below it shows up
  pl.set(new T.Vector3(0,1,0),-(H+1)).applyMatrix4(mir.matrixWorldInverse);q4.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const e=mir.projectionMatrix.elements,x=(Math.sign(q4.x)+e[8])/e[0],y=(Math.sign(q4.y)+e[9])/e[5],k=2/(q4.x*x+q4.y*y-q4.z+q4.w*(1+e[10])/e[14]);e[2]=q4.x*k;e[6]=q4.y*k;e[10]=q4.z*k+1;e[14]=q4.w*k;mir.projectionMatrixInverse.copy(mir.projectionMatrix).invert();
  const hid=[];const no=o=>{if(o&&o.visible){o.visible=false;hid.push(o)}};no(views.ground);no(cam);no(views.zone);no(views.motes);for(const p of POOLS)no(p.m);for(const c of scene.children)if(c.userData.deco||c.userData.water)no(c);
  const sp=views.sky.position.clone();views.sky.position.copy(ps);U.rf.value=null;ren.setRenderTarget(rt);ren.clear();ren.render(scene,mir);ren.setRenderTarget(null);views.sky.position.copy(sp);for(const o of hid)o.visible=true;U.rf.value=rt.texture;U.rfS.value.set(1/w,1/h);U.rfOn.value=1}
 return{level,get plain(){return plain},ready,begin,light,dress,tag,ground:groundMat,deco,water,reflect,LOOKS,look,U,get ok(){return ok},set ok(v){ok=v}}})();
if(PBR)PBR.ready.then(()=>{/* the lobby's fallback map is rebuilt with the new surfaces */lobMap=-1});
