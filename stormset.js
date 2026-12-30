/* The storm dragon set: only the second boss battle gives it, two parts per difficulty and the kill effect for all six.
   The armour is in robots.js, the balisong in melee.js, the kill effect in killfx.js; giving and showing is done by titan.js. */
if(TITAN&&TITAN.add)(()=>{
 const H=Math.PI/2,CY=0x5fe0ff,met=(c,o)=>GFX.metal?GFX.metal(c,o):c,lamp=c=>new T.MeshBasicMaterial({color:c});
 HATS.push(['stormhelm','천공 뇌룡의 투구',1300,0x1b2a6e,0,5.3]);KFX.push(['storm','뇌룡의 심판',1700,[0x5fe0ff,0xe6fbff,0x9a7bff,0x3a5aff]]);
 EMBLEMS.push(['🌀',1e9,1100]);ART['🌀']=['stormd','천공 뇌룡'];
 SKINS.push({id:'bossstorm',n:'천공 뇌룡의 숨결',r:'신화',price:2800,pass:true,body:0x22327e,line:CY,barrel:0xdfe6f6,shot:0x8af0ff,len:54,glow:1,fx:'pulse',trail:5,d:'보스전 전용. 벌린 입에서 번개를 뿜는 비룡 머리 총구'});
 ICONS.stormd=['#8fe6ff','#1a2360','<path d="M30 34L8 8l30 14zM70 34l22-26-30 14z" fill="#ffc64a"/><path d="M24 46L4 38l24-4zM76 46l20-8-24-4z" fill="#dfe6f6"/><path d="M50 14l22 18 6 24-14 18-14 18-14-18-14-18 6-24z" fill="#2c3f9c"/><path d="M50 14l9 20-9 34-9-34z" fill="#eef2fb"/><path d="M27 50l18 8-4 7-12-5zM73 50l-18 8 4 7 12-5z" fill="#8af6ff"/><path d="M38 72l12 6 12-6-12 20z" fill="#dfe6f6"/><path d="M44 80l3 6 3-4 3 4 3-6-6 12z" fill="#1a2360"/><path d="M50 14l-6 12h12z" fill="#ffc64a"/>'];

 if(SKINFX)SKINFX.bossstorm=({P,both,g,tip,spin,float,halo})=>{const N=met(0x22327e,{metalness:.5,roughness:.36}),W=met(0xdfe6f6,{metalness:.25,roughness:.36}),D=met(0x10162e,{metalness:.7,roughness:.4}),Y=met(0xf0b93a,{metalness:.7,roughness:.3}),li=lamp(CY),hot=lamp(0xe6fbff);
  // scales and a glowing spine along the receiver
  for(let i=0;i<6;i++){P('cone',i%2?W:Y,.5,2.3-i*.12,1.1,0,3.5-i*.04,3.6-i*1.7,.75);P('box',N,2.5,.7,1.5,0,2.75,3.5-i*1.7,.16)}P('box',li,.3,.24,10,0,3.05,-.6);
  both(x=>{P('box',W,.4,1.5,6.4,x*1.75,1.7,.4,0,x*.05);P('box',N,.5,1.6,5.4,x*1.8,.2,.9,0,x*.05);for(let i=0;i<4;i++)P('box',li,.24,.9,.3,x*2.02,.5,2.8-i*1.2,.5);P('ball',hot,.5,.9,.9,x*1.95,1.8,-2.2);P('tor',Y,.85,.85,1.6,x*2,1.8,-2.2).rotation.y=H;
   // folded wings that hum
   for(let i=0;i<4;i++){const l=[6.6,5.8,4.8,3.6][i],a=.7+i*.24,q=.34+i*.08;P('cone',i%2?li:W,.34,l,1.1,x*(1.7+Math.sin(q)*l/2),1.9+Math.cos(q)*Math.cos(a)*l/2,3.2+Math.cos(q)*Math.sin(a)*l/2,a,-x*q)}});
  // the dragon's head swallows the muzzle
  P('box',N,3.3,1.5,5,0,2.35,.6,.1,0,tip);P('box',W,2.3,.8,5.4,0,3.1,.4,.12,0,tip);P('box',W,2.7,.9,3.6,0,-1.35,.4,-.16,0,tip);P('box',D,2.6,1,3,0,-.7,.9,-.12,0,tip);P('cone',Y,.6,1.9,.6,0,3.7,-1.9,-1,0,tip);
  both(x=>{P('box',li,.3,.55,1.4,x*1.72,2.55,-.1,.2,0,tip);P('box',hot,.32,.26,.8,x*1.76,2.6,-.3,.2,0,tip);P('cone',Y,.62,4.2,.62,x*1.45,3.6,3.6,1.15,-x*.35,tip);P('cone',W,.5,3,.5,x*1.75,2.1,3.8,1.4,-x*.5,tip);for(let i=0;i<4;i++){P('cone',W,.26,.8,.26,x*1.15,1.35,-1.6+i*.95,Math.PI,0,tip);P('cone',W,.22,.65,.22,x*1,-.6,-1.1+i*.85,0,0,tip)}});
  P('tube',D,1.7,3.6,1.7,0,.5,.6,H,0,tip);P('tube',li,1.25,.2,1.25,0,.5,-1.25,H,0,tip);P('tube',hot,.6,.24,.6,0,.5,-1.3,H,0,tip);
  const o=new T.Group();o.position.set(0,.5,-1.9);tip.add(o);for(let i=0;i<3;i++){const a=i/3*Math.PI*2;P('box',hot,.12,.9,.12,Math.cos(a)*1.2,Math.sin(a)*1.2,0,0,a+.5,o);P('box',li,.1,.7,.1,Math.cos(a+.5)*1.35,Math.sin(a+.5)*1.35,0,0,a-.6,o)}spin.push([o,'z',7]);halo(tip,2.4,0,.5,-1.7)};

 if(HATFX)HATFX.stormhelm=({O,G,B,L,H:H_},c)=>{const n=shiny(c,.8),w=shiny(0xdfe6f6,.7),d=shiny(0x0e1430,.85),y=shiny(0xf0b93a,.85),li=lite(CY),hot=lite(0xe6fbff);
  G('dome',n,10.9,10.8,10.9,-.2,44.6,0);G('tor',y,11,11,9,-.2,45.2,0,H);
  // the upper jaw and snout rest over the brow
  B(w,9,2.4,9,1,10.4,50.6,0,0,0,-.18);B(n,8.4,3,12.4,1.2,8.4,48.4,0,0,0,-.18);B(w,3.4,1.6,5.4,.7,15.4,49.2,0,0,0,-.4);G('cone',y,1.1,3.4,1.1,15.2,51.6,0,0,0,-.5);
  for(const z of[-1,1]){B(li,3.4,1.5,.9,.35,9.8,50.4,z*5.9,0,z*.22,-.2);B(hot,1.9,.7,.95,.2,10.4,50.5,z*6,0,z*.22,-.2);for(let i=0;i<4;i++)G('cone',w,.5,1.7,.5,14.6-i*1.7,46.7-i*.15,z*(2.9+i*.85),Math.PI);
   L(y,[1,53.4,z*6.4],[-6.6,60,z*9.2],1.7,1.25);L(y,[-6.6,60,z*9.2],[-13.6,63.4,z*8.6],1.25,.2);L(w,[-1,49.6,z*10],[-8.6,53.4,z*13.4],1.4,1);L(w,[-8.6,53.4,z*13.4],[-15,54.4,z*13.6],1,.15);G('disc',y,2.7,2,2.7,-.6,46.6,z*11,H);G('disc',li,1.5,2.4,1.5,-.6,46.6,z*11.1,H)}
  // crest
  for(let i=0;i<5;i++){const a=.35+i*.42;G('cone',i%2?w:li,1.1,4.6-i*.3,.7,Math.cos(a)*10.6-.2,45+Math.sin(a)*10.4,0,0,0,a-H+.55)}};

 let sd=23;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,N=(n,f)=>Array.from({length:n},f).join(''),n1=v=>v.toFixed(1);
 const zig=(x,y,l,k)=>{let p=`M${n1(x)} ${n1(y)}`;for(let i=0;i<k;i++)p+=`l${n1((R()-.5)*30)} ${n1(l/k)}`;return p};
 const art='<defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#0a1238"/><stop offset=".6" stop-color="#3f4aa8"/><stop offset="1" stop-color="#ffb28a"/></linearGradient><radialGradient id="c"><stop stop-color="#e6fbff"/><stop offset=".3" stop-color="#5fd8ff" stop-opacity=".6"/><stop offset="1" stop-color="#4f7aff" stop-opacity="0"/></radialGradient><linearGradient id="w" x2="1" y2="1"><stop stop-color="#f4f8ff"/><stop offset="1" stop-color="#8fb4ff"/></linearGradient></defs><rect width="640" height="200" fill="url(#a)"/>'
  +N(26,()=>`<circle cx="${n1(R()*640)}" cy="${n1(R()*90)}" r="${n1(.5+R()*1.2)}" fill="#fff" opacity="${n1(.3+R()*.6)}"/>`)
  +N(5,(_,i)=>`<path d="M${40+i*66} ${120+(i%2)*14}h26v80h-26z" fill="#8f9ad8" opacity=".55"/><path d="M${36+i*66} ${120+(i%2)*14}l17-34 17 34z" fill="#5a66b8" opacity=".6"/>`)
  +'<circle cx="452" cy="84" r="140" fill="url(#c)"/>'+N(4,(_,i)=>`<path d="${zig([330,392,540,600][i],0,150,7)}" fill="none" stroke="#dff8ff" stroke-width="${i%2?2:3.500}" stroke-linejoin="round"/>`)
  // the dragon, wings spread
  +'<g transform="translate(452 96)"><path d="M-10-12L-70-58l-86-22 40 32-54-4 42 26-46 4 52 18-34 14 60 2L-14 26z" fill="url(#w)"/><path d="M10-12L70-58l86-22-40 32 54-4-42 26 46 4-52 18 34 14-60 2L14 26z" fill="url(#w)"/><path d="M-10-12L-70-58l-86-22 76 34 62 40zM10-12L70-58l86-22-76 34-62 40z" fill="#24358c"/><path d="M-9 20q-6 40 14 58t38 2q-18 2-28-12T10 20z" fill="#24358c"/><path d="M-16-18h32l6 24-22 32-22-32z" fill="#2c3f9c"/><path d="M-9-18h18l3 20-12 28-12-28z" fill="#eef2fb"/><circle cy="4" r="8" fill="#e6fbff"/><circle cy="4" r="13" fill="none" stroke="#ffc64a" stroke-width="3"/><path d="M-8-20l-4-24 12-14 12 14-4 24z" fill="#24358c"/><path d="M-13-48L-34-78l28 18zM13-48l21-30-28 18z" fill="#ffc64a"/><path d="M0-66l12 14-4 16-8 10-8-10-4-16z" fill="#eef2fb"/><path d="M-9-47l7 4-1 3-6-2zM9-47l-7 4 1 3 6-2z" fill="#2fd8ff"/></g>'
  +N(16,()=>`<ellipse cx="${n1(R()*640)}" cy="${n1(178+R()*26)}" rx="${n1(50+R()*60)}" ry="${n1(14+R()*16)}" fill="${R()<.5?'#d8d2f4':'#ffd6c2'}" opacity=".85"/>`);
 BANNERS.push([TITAN.uri('<g>'+art+'</g>',640,200)+' right center/cover #0a1238',1e9,1300,'천둥의 정상','stormpeak']);
 TITAN.add({n:'천공 뇌룡',rk:'bossr2',SET:[['easy',['hat:stormhelm','emb:🌀']],['norm',['bossstorm','bali:storm']],['hard',['fit:storm','ban:stormpeak']]],BONUS:['kfx:storm'],bg:'#3f6ad8,#1a2360 38%,#0c1022 78%',btn:'#3a4ac8,#2fb8e8'})})();
