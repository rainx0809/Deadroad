/* The balisong: the model in the hand with its flips and cuts, and the one other characters carry.
   The rules of a hit are in index.html (swing). */
MELEE=(()=>{
 if(!T||!GFX.metal||!GFX.matte)return null;
 const {matte}=GFX,made={},glow=c=>new T.MeshBasicMaterial({color:c}),keep=o=>{o.traverse(m=>{if(m.isMesh)m.userData.keep=m.userData.baked=true});return o},TAU=Math.PI*2;
 // clean satin metal: the worn finish of the guns would turn such thin edges white
 const satin=(c,m,r)=>{const k=new T.Color(c),h={};k.getHSL(h);k.setHSL(h.h,h.s,Math.max(.17,Math.min(.62,h.l)));return new T.MeshStandardMaterial({color:k,metalness:m,roughness:r+.12,envMapIntensity:.55})};
 const ext=(sh,d,b)=>{const g=new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:12});g.translate(0,0,-d/2);return g};
 /* three parts around the hinge at 0,0: the blade points up, both handles hang down when it is open */
 function build(sk){const Lm=sk.glow?glow(sk.line):satin(sk.line,.35,.4),L=()=>Lm,B=satin(sk.body,.5,.38),D2=satin(sk.barrel,.55,.4),ST=satin(new T.Color(0x59626f).lerp(new T.Color(sk.line),.22),.5,.4),ED=satin(0x9aa4b2,.55,.3),X=matte(0x14171d);
  const blade=new T.Group(),a=new T.Shape();a.moveTo(-1.05,-.6);a.lineTo(-1.15,1.2);a.lineTo(-1.05,9.2);a.quadraticCurveTo(-.7,11.6,.95,13.6);a.quadraticCurveTo(1.45,9,1.2,1.6);a.lineTo(1,.9);a.lineTo(1,-.6);a.closePath();
  for(const[x,y,r]of[[-.1,3,.32],[-.1,4.3,.27],[-.1,5.5,.22]]){const h=new T.Path();h.absarc(x,y,r,0,TAU,true);a.holes.push(h)}
  blade.add(new T.Mesh(ext(a,.2,.09),ST));const e=new T.Shape();e.moveTo(1.02,1.8);e.quadraticCurveTo(1.36,9,.98,13.2);e.quadraticCurveTo(1.72,9,1.5,1.9);e.closePath();blade.add(new T.Mesh(ext(e,.06,.04),ED));
  for(const z of[-1,1]){const f=new T.Mesh(new T.BoxGeometry(.2,4.6,.05),L());f.position.set(-.55,7.6,z*.215);f.rotation.z=.02;blade.add(f)}
  const arm=s=>{const g=new T.Group(),h=new T.Shape(),w=.62;h.moveTo(-w,.5);h.quadraticCurveTo(0,.95,w,.5);h.lineTo(w+.06,-3);h.lineTo(w,-9.2);h.quadraticCurveTo(0,-10.1,-w,-9.2);h.lineTo(-w-.06,-3);h.closePath();
   for(let i=0;i<4;i++){const y=-2-i*1.9,p=new T.Path();p.moveTo(-.27,y+.55);p.quadraticCurveTo(0,y+.85,.27,y+.55);p.lineTo(.27,y-.55);p.quadraticCurveTo(0,y-.85,-.27,y-.55);p.closePath();h.holes.push(p)}
   for(const z of[-1,1]){const q=new T.Mesh(ext(h,.16,.07),B);q.position.z=z*.42;g.add(q);const l=new T.Mesh(new T.BoxGeometry(.12,7.6,.05),L());l.position.set(s*.52,-4.8,z*.59);g.add(l);
    for(const y of[0,-9.1]){const r=new T.Mesh(new T.CylinderGeometry(.33,.33,.16,14),y?D2:ED);r.rotation.x=Math.PI/2;r.position.set(0,y,z*.6);g.add(r)}}
   const m=new T.Mesh(new T.BoxGeometry(.8,.9,.7),X);m.position.y=-9.1;g.add(m);if(s>0){const t=new T.Mesh(new T.BoxGeometry(1.5,.42,.5),D2);t.position.set(-.55,-10,0);g.add(t)}return g};
  return[blade,arm(-1),arm(1)].map(p=>keep(GFX.solid(p)))}
 const get=sk=>made[sk.id]||(made[sk.id]=build(sk)),copy=src=>{const g=new T.Group();for(const m of src.children){const q=new T.Mesh(m.geometry,m.material);q.position.copy(m.position);q.quaternion.copy(m.quaternion);q.scale.copy(m.scale);g.add(q)}return keep(g)};
 function knife(sk){const g=new T.Group(),[b,l,r]=get(sk).map(copy);l.position.x=-.66;r.position.x=.66;g.add(b,l,r);g.userData.arms=[l,r];return g}
 let pivot=null,kn=null,at=0,kind=0,cut=0,lastS=9;
 /* view model: replaces the pistol that gunModel() made, keeps its right hand */
 function view(u){const h=u.hand[0];for(const x of u.g.children)if(x!==h&&x!==u.flash)x.visible=false;u.hand.splice(1);if(h)h.visible=true;
  kn=knife(u.sk||skin(save.use));kn.position.set(0,2.9,0);kn.scale.setScalar(.6);pivot=new T.Group();pivot.position.set(.1,-3.9,2.5);pivot.add(kn);u.g.add(pivot);flip(0)}
 /* 0: open it, 1: the show-off trick (reload button) */
 function flip(k=1){const n=performance.now();if(k&&n-at<(kind?1500:750))return;at=n;kind=k;if(SND&&SND.ok&&on)for(const[d,r]of k?[[.1,1.7],[.38,1.9],[.66,1.75],[1.02,2],[1.3,1.6]]:[[.08,1.7],[.3,1.95],[.5,1.6]])SND.play('dry',{d,rate:r,v:.34,var:.1})}
 const kf=(q,...k)=>{if(q<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(q<k[i][0]){const t=(q-k[i-1][0])/(k[i][0]-k[i-1][0]),e=t*t*(3-2*t);return k[i-1][1]+(k[i][1]-k[i-1][1])*e}return k[k.length-1][1]};
 const H={};
 /* s: seconds since the last cut. Cuts alternate: across to the left, back to the right, then a thrust */
 function act(s){if(s<lastS)cut++;lastS=s;const t=s<.42?9:(performance.now()-at)/1000,i=cut%3,d=kf(s,[0,0],[.07,1],[.13,1],[.34,0]),w=kf(s,[0,1],[.035,1],[.07,0]);let l=0,r=0,sp=0,lift=0,rx=-.3,ry=0,rz=.32;H.x=.3;H.y=1.5;H.z=0;H.rx=0;H.ry=0;H.rz=0;
  if(kind){ // blade thrown over the hand twice, handles following half a turn later
   l=kf(t,[.05,0],[.32,Math.PI],[.5,Math.PI],[.8,TAU],[1,TAU],[1.35,TAU*2]);r=-kf(t,[.2,0],[.5,Math.PI],[.62,Math.PI],[.95,TAU],[1.1,TAU],[1.4,TAU*2]);sp=kf(t,[.08,0],[.62,TAU],[.78,TAU],[1.32,TAU*2]);lift=kf(t,[0,0],[.25,1],[1.15,1],[1.45,0])}
  else{l=kf(t,[0,Math.PI],[.3,TAU]);r=-kf(t,[.16,Math.PI],[.5,TAU]);sp=-kf(t,[0,Math.PI],[.46,TAU]);lift=kf(t,[0,1],[.36,1],[.6,0])}
  H.x-=lift*2.2;H.y+=lift*2.6;H.ry+=lift*.16;
  if(s<.36){if(i==1){H.x+=2.2*w-d*8.5;H.y+=1.8*w+d*2.1;H.z-=d*5;H.ry=d*.5;rx-=d*.75;rz+=d*1.15-w*.7}else if(i==2){H.x+=-6*w+d*2.4;H.y+=w*1.4+d*2.6;H.z-=d*5;H.ry=w*.4-d*.25;rx-=d*.8;rz+=w*1-d*1.5}else{H.x-=d*3.2;H.y+=d*2.4-w*.5;H.z+=w*3-d*8;rx-=d*1.05;rz-=d*.12}}
  if(pivot){pivot.rotation.set(rx,ry,rz+sp);const[a,b]=kn.userData.arms;a.rotation.z=l;b.rotation.z=r}return H}
 /* carried by other characters, in the right hand */
 function prop(){const g=knife({id:'_',body:0x3a414d,barrel:0x1f242d,line:0xffb92e});g.traverse(m=>{m.castShadow=true});g.rotation.z=-1.05;g.position.set(6.6,1.1,.9);g.scale.setScalar(.62);const o=new T.Group();o.add(g);return o}
 return{view,act,prop,flip}})();
