/* The minimap: a round, zoomed picture of the ground around the player that turns with the view, and the large map of the whole field.
   The other modules only say what is where (d.dot, d.arrow, d.area); things outside the circle stick to its rim when asked to. */

RADAR=(()=>{
 const E=id=>document.getElementById(id),cv=E('map'),x=cv.getContext('2d'),S=600,TAU=Math.PI*2,INK='#0b0e14';
 const css=document.createElement('style');css.textContent=`body.play #map{width:154px;height:154px;border-radius:50%;background:none;box-shadow:0 2px 12px #0008;pointer-events:auto;cursor:pointer}body.play.touch #map{width:100px;height:100px;top:calc(8px + env(safe-area-inset-top,0px))}
#bmap{position:fixed;z-index:13;left:50%;top:50%;translate:-50% -50%;display:grid;gap:7px;justify-items:center;padding:9px;border-radius:12px;background:#0b0e14e0;box-shadow:0 0 0 2px #ffc21a,0 14px 50px #000a;color:#fff}#bmap[hidden]{display:none}#bmap canvas{display:block;width:min(78dvh,86vw,680px);height:min(78dvh,86vw,680px);border-radius:7px}#bmap div{display:flex;align-items:baseline;justify-content:space-between;gap:14px;width:100%;padding:0 4px;box-sizing:border-box}#bmap b{font:400 21px/1 "Black Han Sans",system-ui}#bmap span{font-size:13px;color:#c4cddb}body.over #bmap,body.cine #bmap,body.mintro #bmap{display:none}
@media(max-height:520px){#bmap{padding:6px;gap:4px}#bmap canvas{width:calc(100dvh - 52px);height:calc(100dvh - 52px)}#bmap b{font-size:17px}#bmap span{font-size:12px}}`;document.head.append(css);
 const big=document.createElement('div');big.id='bmap';big.hidden=true;big.setAttribute('role','img');big.setAttribute('aria-label','전체 지도');big.innerHTML='<div><b></b><span></span></div><canvas></canvas>';document.body.append(big);const bc=big.querySelector('canvas'),bx=bc.getContext('2d');
 let base=null,made=null,W=0,HB=0,look=0,R_=0;
 /* the picture under the marks: the painted ground (roads, floors), shaded by its slopes, with water and buildings on top */
 function picture(){const e=document.createElement('canvas');e.width=e.height=S;const g=e.getContext('2d'),k=S/M;
  g.imageSmoothingQuality='high';if(GROUND)g.drawImage(GROUND.image,0,0,S,S);else{g.fillStyle='#6d6a66';g.fillRect(0,0,S,S)}
  if(WORLD&&HF){const im=g.getImageData(0,0,S,S),q=im.data,h=new Float32Array(S*S);let lo=1e9,hi=-1e9;for(let j=0;j<S;j++)for(let i=0;i<S;i++){const v=h[j*S+i]=ground((i+.5)/k,(j+.5)/k);if(v<lo)lo=v;if(v>hi)hi=v}
   const ice=mapIx()==1,span=Math.max(120,hi-lo);for(let j=0;j<S;j++)for(let i=0;i<S;i++){const n=j*S+i,o=n*4,v=h[n],s=Math.max(.45,Math.min(1.6,1-((h[j*S+Math.min(S-1,i+2)]-h[j*S+Math.max(0,i-2)])+(h[Math.min(S-1,j+2)*S+i]-h[Math.max(0,j-2)*S+i]))*-.014))*(.82+.4*(v-lo)/span);
     if(ice&&v<-40){q[o]=104*s;q[o+1]=172*s;q[o+2]=214*s}else{q[o]=Math.min(255,(q[o]*.86+20)*s);q[o+1]=Math.min(255,(q[o+1]*.86+20)*s);q[o+2]=Math.min(255,(q[o+2]*.86+22)*s)}}g.putImageData(im,0,0)}
  g.scale(k,k);if(WORLD&&HF&&TH!==ARENA)for(const[X,Y,r]of WORLD.waters){g.fillStyle='#2f9fc0';g.strokeStyle='#bfeaf5';g.lineWidth=6;g.beginPath();g.arc(X,Y,r*.7,0,TAU);g.fill();g.stroke()}
  for(const w of[...walls].sort((a,b)=>a.top-b.top)){if(w.m=='panel')continue;if(w.m=='pine'||w.m=='palm'){g.fillStyle='#1f5a3a';g.beginPath();g.arc(w.x+w.w/2,w.y+w.h/2,25,0,TAU);g.fill();g.fillStyle='#3d8a5c';g.beginPath();g.arc(w.x+w.w/2-5,w.y+w.h/2-5,15,0,TAU);g.fill();continue}
   const h=w.top-(HF?ground(w.x+w.w/2,w.y+w.h/2):0),v=Math.round(Math.min(238,128+h*.6)),W_=Math.max(9,w.w),H_=Math.max(9,w.h);g.globalAlpha=w.lo!==undefined?.8:1;g.fillStyle='#10141c';g.fillRect(w.x-2.5,w.y-2.5,W_+5,H_+5);g.fillStyle=`rgb(${v},${v-3},${v-10})`;g.fillRect(w.x,w.y,W_,H_);g.globalAlpha=1}
  g.setTransform(1,0,0,1,0,0);return e}
 const FAR=()=>TH===ARENA?training?640:560:SET&&SET.v.mzoom?1000:650,turns=()=>!SET||SET.v.mrot!==0;
 /* a drawing board in world units; rim>0 keeps edge marks inside the circle, box does the same for the large map */
 function board(g,cx,cy,s,th,X,Y,rim,u,box){const C=Math.cos(th),Q=Math.sin(th);
  const at=(a,b,e,r)=>{const dx=(a-X)*s,dy=(b-Y)*s;let p=dx*C-dy*Q,q=dx*Q+dy*C,out=false;if(rim){const d=Math.hypot(p,q),m=rim-r*u;if(d>m){if(!e){if(d>rim+r*u)return null}else{out=true;p*=m/d;q*=m/d}}}else{const m=box-r*u;if(Math.abs(p+cx-box)>m||Math.abs(q+cy-box)>m){out=true;if(!e)return null;p=Math.max(-m,Math.min(m,p+cx-box))+box-cx;q=Math.max(-m,Math.min(m,q+cy-box))+box-cy}}return[cx+p,cy+q,out]};
  return{
   dot(a,b,r,c,o={}){const p=at(a,b,o.edge,r);if(!p)return;g.globalAlpha=o.a??1;g.beginPath();g.arc(p[0],p[1],r*u*(p[2]&&!o.txt?.85:1),0,TAU);g.fillStyle=c;g.fill();if(o.line!==0){g.strokeStyle=o.line||INK;g.lineWidth=(o.lw||1.4)*u;g.stroke()}if(o.txt){g.fillStyle=o.ink||INK;g.font=`900 ${r*1.35*u}px system-ui`;g.textAlign='center';g.textBaseline='middle';g.fillText(o.txt,p[0],p[1]+u*.6)}g.globalAlpha=1},
   ring(a,b,r,c,o={}){const p=at(a,b,o.edge,r);if(!p)return;g.globalAlpha=o.a??1;g.beginPath();g.arc(p[0],p[1],r*u,0,TAU);g.strokeStyle=c;g.lineWidth=(o.lw||2)*u;g.stroke();g.globalAlpha=1},
   box(a,b,r,c,o={}){const p=at(a,b,o.edge,r);if(!p)return;g.fillStyle=INK;g.fillRect(p[0]-(r+1.3)*u,p[1]-(r+1.3)*u,(r*2+2.6)*u,(r*2+2.6)*u);g.fillStyle=c;g.fillRect(p[0]-r*u,p[1]-r*u,r*2*u,r*2*u);g.fillStyle=INK;g.fillRect(p[0]-r*u,p[1]-.7*u,r*2*u,1.4*u)},
   arrow(a,b,h,r,c,o={}){const p=at(a,b,o.edge,r);if(!p)return;g.save();g.translate(p[0],p[1]);g.rotate(h+th);const q=r*u*(p[2]?.8:1);g.beginPath();g.moveTo(q*1.35,0);g.lineTo(-q,q*.95);g.lineTo(-q*.45,0);g.lineTo(-q,-q*.95);g.closePath();g.lineJoin='round';g.strokeStyle=INK;g.lineWidth=2.6*u;g.stroke();g.fillStyle=c;g.fill();g.restore()},
   area(a,b,r,c,l,lw=1.6){const dx=(a-X)*s,dy=(b-Y)*s;g.beginPath();g.arc(cx+dx*C-dy*Q,cy+dx*Q+dy*C,r*s,0,TAU);if(c){g.fillStyle=c;g.fill()}if(l){g.strokeStyle=l;g.lineWidth=lw*u;g.stroke()}},
   bar(a,b,w,h,c){g.save();g.translate(cx,cy);g.rotate(th);g.fillStyle=INK;g.fillRect((a-X)*s-1.4*u,(b-Y)*s-1.4*u,w*s+2.8*u,h*s+2.8*u);g.fillStyle=c;g.fillRect((a-X)*s,(b-Y)*s,w*s,h*s);g.restore()}}}
 function field(g,n,cx,cy,s,th,X,Y,rim,u){const d=board(g,cx,cy,s,th,X,Y,rim,u,n/2);
  g.save();g.translate(cx,cy);g.rotate(th);g.scale(s*M/S,s*M/S);g.imageSmoothingEnabled=true;g.drawImage(base,-X*S/M,-Y*S/M);g.restore();
  if(zone.r<M*1.5&&!HORDE.on&&(!TEAM.on||TEAM.duel)&&!training){const dx=(zone.x-X)*s,dy=(zone.y-Y)*s,zx=cx+dx*Math.cos(th)-dy*Math.sin(th),zy=cy+dx*Math.sin(th)+dy*Math.cos(th),out=D(me.x-zone.x,me.y-zone.y)>zone.r;
   g.beginPath();g.rect(0,0,n,n);g.arc(zx,zy,zone.r*s,0,TAU,true);g.fillStyle=out?'#a43cff66':'#8a3cff4d';g.fill('evenodd');g.beginPath();g.arc(zx,zy,zone.r*s,0,TAU);g.strokeStyle='#e2c4ff';g.lineWidth=2.2*u;g.stroke();
   if(out){const p=cx+((me.x-X)*Math.cos(th)-(me.y-Y)*Math.sin(th))*s,q=cy+((me.x-X)*Math.sin(th)+(me.y-Y)*Math.cos(th))*s;g.setLineDash([5*u,4*u]);g.beginPath();g.moveTo(p,q);g.lineTo(zx,zy);g.strokeStyle='#fff';g.lineWidth=2*u;g.stroke();g.setLineDash([])}}
  else if(TEAM.on&&zone.r<M)d.area(zone.x,zone.y,zone.r,null,'#e2c4ffaa',1.4);
  if(TRAIN&&TRAIN.map)TRAIN.map(d);if(PARK)PARK.map(d);if(RIDE)RIDE.map(d);if(HIDE)HIDE.map(d);if(RACE)RACE.map(d);TEAM.map(d);FUN.map(d);HORDE.map(d);if(RANGE)RANGE.map(d);if(PING)PING.map(d);return d}
 function cone(g,p,q,a,r,u){const f=(fov_()*Math.PI/180)/2,l=g.createRadialGradient(p,q,0,p,q,r);l.addColorStop(0,'#fff3c8a0');l.addColorStop(1,'#fff3c800');g.beginPath();g.moveTo(p,q);g.arc(p,q,r,a-f,a+f);g.closePath();g.fillStyle=l;g.fill()}
 const fov_=()=>{const v=(cam.fov||72)*Math.PI/360;return Math.min(130,2*Math.atan(Math.tan(v)*(cam.aspect||1.7))*180/Math.PI)};
 function draw(){if(made!==scene){made=scene;base=picture();if(on&&!big.hidden)big.hidden=true;look=0}
  if(look--<=0){look=45;const r=Math.min(3,devicePixelRatio||1),w=Math.round((cv.clientWidth||120)*Math.max(1.5,r));if(w!==W){W=w;cv.width=cv.height=w}}
  const n=W,u=n/(document.body.classList.contains('touch')?112:154),rim=n/2-4*u,th=turns()?-me.a-Math.PI/2:0,far=FAR();R_+=(far-(R_||far))*.15;const s=rim/(R_||far),cy=n/2;
  x.clearRect(0,0,n,n);x.save();x.beginPath();x.arc(n/2,cy,rim,0,TAU);x.clip();x.fillStyle='#141922';x.fillRect(0,0,n,n);const d=field(x,n,n/2,cy,s,th,me.x,me.y,rim,u);cone(x,n/2,cy,me.a+th,rim*.8,u);d.arrow(me.x,me.y,me.a,7,'#ffc21a');x.restore();
  x.beginPath();x.arc(n/2,cy,rim+.6*u,0,TAU);x.strokeStyle=INK;x.lineWidth=4.6*u;x.stroke();x.strokeStyle='#ffc21a';x.lineWidth=2*u;x.stroke();
  const a=th-Math.PI/2,p=n/2+Math.cos(a)*(rim-7*u),q=cy+Math.sin(a)*(rim-7*u);x.font=`900 ${11*u}px system-ui`;x.textAlign='center';x.textBaseline='middle';x.lineWidth=3*u;x.lineJoin='round';x.strokeStyle=INK;x.strokeText('N',p,q);x.fillStyle='#fff';x.fillText('N',p,q);
  if(!big.hidden)whole()}
 function whole(){if(!on){big.hidden=true;return}if(!HB||look==44){const w=Math.round((bc.clientWidth||400)*Math.min(2,Math.max(1.5,devicePixelRatio||1)));if(w!==HB){HB=w;bc.width=bc.height=w}}
  const n=HB,u=n/(bc.clientWidth||400)*(bc.clientWidth<420?1.05:1.35),far=TH===ARENA?training?640:760:M/2,s=n/2/far,X=M/2,Y=TH===ARENA&&training?1400:M/2;bx.clearRect(0,0,n,n);bx.fillStyle='#141922';bx.fillRect(0,0,n,n);const d=field(bx,n,n/2,n/2,s,0,X,Y,0,u);cone(bx,n/2+(me.x-X)*s,n/2+(me.y-Y)*s,me.a,n*.16,u);d.arrow(me.x,me.y,me.a,9,'#ffc21a',{edge:1})
  ;big.querySelector('b').textContent=training?'훈련장':TH.n;big.querySelector('span').textContent=(document.body.classList.contains('touch')?'지도를 누르면':(CHAT&&CHAT.keyName?CHAT.keyName('map'):'N')+' 키를 누르면')+' 닫혀요'}
 function toggle(v){if(!on)return;big.hidden=v===undefined?!big.hidden:!v;if(!big.hidden){HB=0;if(!mute&&ac)uiSound('tick');whole()}}
 press(cv,()=>toggle());big.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();toggle(false)});
 addEventListener('keydown',e=>{if(on&&!big.hidden&&e.code=='Escape'){e.preventDefault();e.stopImmediatePropagation();toggle(false)}},true);
 return{draw,toggle,get open(){return!big.hidden},get dbg(){return{base,W}}}})();
if(CHAT)CHAT.keysUI();
