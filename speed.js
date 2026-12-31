/* Draws less without changing the picture. Large scenery made as one piece is cut into map squares, so squares
   outside the view are skipped; on touch devices tiny ground clutter far away is skipped too.
   It also remembers which automatic quality a device settled on, so later visits start there. */
SPEED=(()=>{if(!T)return null;
 const CELL=600,KEY='deadroad-auto';let far=[];
 const key=(x,z)=>Math.max(-2,Math.min(5,Math.floor(x/CELL)))*16+Math.max(-2,Math.min(5,Math.floor(z/CELL)));
 const sphere=(g,b)=>{g.boundingBox=b;g.boundingSphere=b.getBoundingSphere(new T.Sphere())};
 const share=g=>{const n=new T.BufferGeometry();for(const k in g.attributes)n.setAttribute(k,g.attributes[k]);n.setIndex(g.index);return n};
 const like=(n,m)=>{n.castShadow=m.castShadow;n.receiveShadow=m.receiveShadow;n.renderOrder=m.renderOrder;n.position.copy(m.position);n.rotation.copy(m.rotation);n.scale.copy(m.scale);Object.assign(n.userData,m.userData);return n};
 // one mesh: the squares share its corners and only have their own triangle lists. The first square stays in the original object
 function cut(m){const g=m.geometry,P=g.attributes.position,I=g.index?g.index.array:null,n=I?I.length:P.count,sets=new Map(),v=new T.Vector3();m.updateMatrix();
  for(let i=0;i<n;i+=3){const a=I?I[i]:i,b=I?I[i+1]:i+1,c=I?I[i+2]:i+2;v.set((P.getX(a)+P.getX(b)+P.getX(c))/3,(P.getY(a)+P.getY(b)+P.getY(c))/3,(P.getZ(a)+P.getZ(b)+P.getZ(c))/3).applyMatrix4(m.matrix);const k=key(v.x,v.z);let s=sets.get(k);if(!s)sets.set(k,s=[]);s.push(a,b,c)}
  if(sets.size<2)return;let first=true;
  for(const l of sets.values()){const q=share(g),b=new T.Box3();q.setIndex(new T.BufferAttribute(P.count>65535?new Uint32Array(l):new Uint16Array(l),1));for(const i of l)b.expandByPoint(v.fromBufferAttribute(P,i));sphere(q,b);if(first){m.geometry=q;first=false}else scene.add(like(new T.Mesh(q,m.material),m))}}
 // many copies of one small shape
 function deal(m){const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const r=g.boundingSphere.radius+g.boundingSphere.center.length(),A=m.instanceMatrix.array,C=m.instanceColor&&m.instanceColor.array,sets=new Map();let big=0;
  for(let i=0;i<m.count;i++){const k=key(A[i*16+12],A[i*16+14]);let s=sets.get(k);if(!s)sets.set(k,s=[]);s.push(i)}
  for(const l of sets.values()){const q=share(g),b=new T.Box3(),n=new T.InstancedMesh(q,m.material,l.length),p=new T.Vector3();if(C)n.instanceColor=new T.InstancedBufferAttribute(new Float32Array(l.length*3),3);
   l.forEach((i,j)=>{const o=i*16;n.instanceMatrix.array.set(A.subarray(o,o+16),j*16);if(C)n.instanceColor.array.set(C.subarray(i*3,i*3+3),j*3);const s=r*Math.max(Math.hypot(A[o],A[o+1],A[o+2]),Math.hypot(A[o+4],A[o+5],A[o+6]),Math.hypot(A[o+8],A[o+9],A[o+10]))+2;big=Math.max(big,s);b.expandByPoint(p.set(A[o+12]-s,A[o+13]-s,A[o+14]-s));b.expandByPoint(p.set(A[o+12]+s,A[o+13]+s,A[o+14]+s))});
   sphere(q,b);like(n,m);n.frustumCulled=true;scene.add(n);if(COARSE)far.push([n,q.boundingSphere,Math.min(1300,500+big*45)])}
  scene.remove(m)}
 function build(){far=[];for(const m of[...scene.children]){if(!m.isMesh||m.isSkinnedMesh||m.children.length)continue;const u=m.userData;
   if(m.isInstancedMesh){if((u.deco||u.part)&&m.count>60)deal(m)}else if(u.baked&&!m.material.transparent&&(m.geometry.index||m.geometry.attributes.position).count>18000)cut(m)}}
 function frame(){const c=cam.position,z=scope?72/cam.fov:1;for(const[m,s,r]of far)m.visible=Math.hypot(s.center.x-c.x,s.center.z-c.z)-s.radius<r*z}
 // automatic quality: 0 everything, 1 no glow, 2 plain materials, 3 and 4 fewer pixels
 const lv=()=>qual?2+qual:PBR&&PBR.ok&&PBR.plain?2:GFX.post.on?0:1;
 function note(){try{localStorage.setItem(KEY,JSON.stringify({l:lv(),v:VERSION,t:Date.now()}))}catch(_){}}
 let done=false;function recall(){if(done)return;done=true;if(SET&&SET.v.gfx!='auto')return;try{const q=JSON.parse(localStorage.getItem(KEY)||'null');if(!q||q.v!==VERSION||!(Date.now()-q.t<3*864e5)||!(q.l>0))return;GFX.post.on=false;if(q.l>1&&PBR&&PBR.ok)PBR.level(true);if(q.l>2){qual=Math.min(2,q.l-2);vw=0}}catch(_){}}
 return{build,frame,note,recall,get far(){return far}}})();
