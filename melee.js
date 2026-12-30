/* The balisong: the model in the hand with its flips and cuts, and the one other characters carry.
   The rules of a hit are in index.html (swing). */
MELEE=(()=>{
 if(!T||!GFX.metal||!GFX.matte)return null;
 const {matte}=GFX,made={},glow=c=>new T.MeshBasicMaterial({color:c}),keep=o=>{o.traverse(m=>{if(m.isMesh)m.userData.keep=m.userData.baked=true});return o},TAU=Math.PI*2;
 // clean satin metal: the worn finish of the guns would turn such thin edges white
 const satin=(c,m,r)=>{const k=new T.Color(c),h={};k.getHSL(h);k.setHSL(h.h,h.s,Math.max(.17,Math.min(.62,h.l)));return new T.MeshStandardMaterial({color:k,metalness:m,roughness:r+.12,envMapIntensity:.55})};
 const ext=(sh,d,b,th=b)=>{const g=new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelSize:b,bevelThickness:th,bevelSegments:2,curveSegments:12});g.translate(0,0,-d/2);return g};
 /* skins of the balisong itself: [id, name, price, colour] in BALIS, the look below.
    sh blade outline, body/line/barrel handle colours, steel/edge blade colours, glow lights the lines, bp/hp paint the blade and the
    handles on a canvas, em makes that painting shine, deco adds parts */
 const D=[['carbon','카본 블랙',100,0x2a2e36],['candy','딸기 사탕',150,0xff7aa8],['tiger','백호',250,0xe9eef5],['sakura','벚꽃 바람',300,0xffa9cc],['viper','독사',300,0x5ee04a],['frost','서릿발',450,0x9fe2ff],['magma','용암',500,0xff6a1f],['wing','황금 나비',650,0xffc93a],['cyber','네온 사이버',700,0x22e6ff],['galaxy','은하수',900,0x7a5bff],['dragon','흑룡',1200,0xd4202a],['aurora','오로라',1500,0x6dffd0],['titan','거신의 파편',1400,0xff7a1a],['storm','뇌룡의 송곳니',1600,0x5fe0ff]];
 for(const d of D)if(!BALIS.some(x=>x[0]===d[0]))BALIS.push([...d,1]);
 const rnd=n=>{let v=n;return()=>(v=(v*16807)%2147483647)/2147483647},poly=(x,l,c)=>{x.fillStyle=c;x.beginPath();l.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fill()};
 const petal=(x,X,Y,r,c,n=5)=>{for(let i=0;i<n;i++){x.save();x.translate(X,Y);x.rotate(i*TAU/n);x.fillStyle=c;x.beginPath();x.ellipse(0,-r*.62,r*.4,r*.6,0,0,TAU);x.fill();x.restore()}x.fillStyle='#ffe07a';x.beginPath();x.arc(X,Y,r*.22,0,TAU);x.fill()};
 const fill_=(x,w,h,...c)=>{const g=x.createLinearGradient(0,h,0,0);c.forEach((k,i)=>g.addColorStop(i/(c.length-1),k));x.fillStyle=g;x.fillRect(0,0,w,h)};
 const cracks=(x,w,h,c,n,seed)=>{const r=rnd(seed);x.lineCap='round';for(const[lw,al]of[[9,.25],[4,.6],[1.6,1]]){const q=rnd(seed);x.strokeStyle=c;x.globalAlpha=al;x.lineWidth=lw;for(let i=0;i<n;i++){let X=q()*w,Y=q()*h;x.beginPath();x.moveTo(X,Y);for(let j=0;j<5;j++){X+=(q()-.5)*70;Y+=(q()-.35)*60;x.lineTo(X,Y)}x.stroke()}}x.globalAlpha=1};
 const scales=(x,w,h,c1,c2)=>{for(let r=0,y=0;y<h+14;y+=11,r++)for(let X=r%2?0:10;X<w+10;X+=20){x.fillStyle=c1;x.beginPath();x.arc(X,y,11,0,Math.PI);x.fill();x.strokeStyle=c2;x.lineWidth=2;x.stroke()}};
 const stars=(x,w,h,n,seed)=>{const r=rnd(seed);for(let i=0;i<n;i++){const X=r()*w,Y=r()*h,q=r();x.fillStyle=q<.7?'#ffffff':q<.85?'#ffd9f6':'#bfe4ff';x.globalAlpha=.5+r()*.5;x.beginPath();x.arc(X,Y,q>.92?2.6:.8+r(),0,TAU);x.fill()}x.globalAlpha=1};
 const S={
  carbon:{sh:'tanto',body:0x22262d,line:0xd23a3a,barrel:0x11141a,steel:0x2b3038,edge:0xaab2be,hp(x,w,h){x.fillStyle='#1d2128';x.fillRect(0,0,w,h);for(let y=0;y<h;y+=12)for(let X=0;X<w;X+=12){x.fillStyle=((X+y)/12)%2?'#343a45':'#15181e';x.fillRect(X+1,y+1,11,11)}}},
  candy:{sh:'round',body:0xffffff,line:0xff5d92,barrel:0xff8fb3,edge:0xffffff,bp(x,w,h){x.fillStyle='#fff4f7';x.fillRect(0,0,w,h);for(let y=-w;y<h+w;y+=74)poly(x,[[0,y],[w,y-w*.8],[w,y-w*.8+36],[0,y+36]],'#ff5d92')},hp(x,w,h){x.fillStyle='#ff8fb3';x.fillRect(0,0,w,h);for(let y=0;y<h;y+=52){x.fillStyle='#fff';x.beginPath();x.arc(w*.3,y,8,0,TAU);x.arc(w*.75,y+26,8,0,TAU);x.fill()}},deco:'heart'},
  tiger:{sh:'claw',body:0xe9eef5,line:0x4db8ff,barrel:0x20242c,edge:0xffffff,bp:tig,hp:tig,deco:'gem'},
  sakura:{sh:'leaf',body:0xffd3e4,line:0xff6fa8,barrel:0x6b3a4d,edge:0xfff2f8,bp(x,w,h){fill_(x,w,h,'#ff9cc4','#ffd7e8','#fff5fa');const r=rnd(7);for(let i=0;i<15;i++)petal(x,r()*w,r()*h,14+r()*16,i%3?'#ff7fb2':'#ffffff')},hp(x,w,h){fill_(x,w,h,'#7a3f56','#a85a78');const r=rnd(11);for(let i=0;i<11;i++)petal(x,r()*w,r()*h,15+r()*12,'#ffc4dc')},deco:'flower'},
  viper:{sh:'kris',body:0x1f3a22,line:0x7dff4d,barrel:0x13240f,glow:1,edge:0xb6ff8c,bp(x,w,h){fill_(x,w,h,'#173a1c','#2f8a35','#8cf06a');scales(x,w,h,'#2f8a3555','#0d2a12')},hp(x,w,h){x.fillStyle='#1d5226';x.fillRect(0,0,w,h);scales(x,w,h,'#2c7a37','#0b2410')}},
  frost:{sh:'crystal',body:0xbfe9ff,line:0xffffff,barrel:0x4a8fc4,edge:0xf2fcff,em:.28,bp(x,w,h){fill_(x,w,h,'#3f8fd0','#8fd6ff','#eefaff');const r=rnd(5);for(let i=0;i<26;i++){const X=r()*w,Y=r()*h,a=40+r()*90;poly(x,[[X,Y],[X+a*.5,Y-a],[X+a*.75,Y-a*.2]],['#ffffff40','#2a7cc238','#c9f1ff55'][i%3])}},hp(x,w,h){fill_(x,w,h,'#5fb0e6','#d4f3ff');const r=rnd(9);for(let i=0;i<14;i++){const X=r()*w,Y=r()*h;poly(x,[[X,Y],[X+34,Y-50],[X+50,Y+10]],i%2?'#ffffff66':'#3c8cc84d')}},deco:'shards'},
  magma:{sh:'tanto',body:0x2a1c1a,line:0xff7a1f,barrel:0x1a1110,glow:1,edge:0xffb04a,em:.9,bp(x,w,h){x.fillStyle='#1d1412';x.fillRect(0,0,w,h);cracks(x,w,h,'#ff6a1a',15,21)},hp(x,w,h){x.fillStyle='#211614';x.fillRect(0,0,w,h);cracks(x,w,h,'#ff5a12',10,33)}},
  wing:{sh:'leaf',body:0xf0b429,line:0xfff0b8,barrel:0x8a5a12,steel:0xf4cf6a,edge:0xfff3c4,bp(x,w,h){fill_(x,w,h,'#c9861a','#ffd769','#fff2bf');x.strokeStyle='#a8690f';x.lineWidth=3;for(let i=0;i<9;i++){const y=h-60-i*48;x.beginPath();x.moveTo(w/2,y+46);x.quadraticCurveTo(w*.2,y+18,w*.1,y-10);x.moveTo(w/2,y+46);x.quadraticCurveTo(w*.8,y+18,w*.9,y-10);x.stroke()}},deco:'wings'},
  cyber:{sh:'notch',body:0x1b2033,line:0x22e6ff,barrel:0xff2fa8,glow:1,edge:0x22e6ff,edgeGlow:1,em:1,bp(x,w,h){x.fillStyle='#121627';x.fillRect(0,0,w,h);const r=rnd(17);x.lineWidth=3;for(let i=0;i<20;i++){const X=(r()*8|0)*16+8,Y=r()*h,l=30+r()*70;x.strokeStyle=x.fillStyle=i%3?'#1fc4dc':'#ff2fa8';x.beginPath();x.moveTo(X,Y);x.lineTo(X,Y+l);x.lineTo(X+(i%2?18:-18),Y+l+18);x.stroke();x.beginPath();x.arc(X,Y,5,0,TAU);x.fill()}},hp(x,w,h){x.fillStyle='#1b2033';x.fillRect(0,0,w,h);for(let y=10;y<h;y+=44){x.fillStyle='#ff2fa8';x.fillRect(6,y,w-12,5);x.fillStyle='#1fc4dc';x.fillRect(6,y+12,w*.4,4)}}},
  galaxy:{sh:'leaf',body:0x2a1f6b,line:0xc9b6ff,barrel:0x15103a,glow:1,edge:0xe2d8ff,em:.85,bp:gal,hp:gal,deco:'star'},
  dragon:{sh:'fang',body:0x1c1a20,line:0xff2f2f,barrel:0xd9a441,glow:1,edge:0xff5a4a,em:.35,bp(x,w,h){fill_(x,w,h,'#5c0c12','#26161c','#17141a');scales(x,w,h*.55,'#2a2028aa','#6d1219');cracks(x,w,h,'#ff3a2a',5,41)},hp(x,w,h){x.fillStyle='#1a171d';x.fillRect(0,0,w,h);scales(x,w,h,'#2b262f','#c08a2e')},deco:'horns'},
  titan:{sh:'notch',body:0xa4481c,line:0xff8a1f,barrel:0xe2a520,glow:1,edge:0xffb04a,edgeGlow:1,em:.75,bp(x,w,h){fill_(x,w,h,'#ff8a1f','#a83a12','#3a2320','#23262e');cracks(x,w,h,'#ff7a1a',9,57);for(let y=40;y<h;y+=80){x.fillStyle='#0d0f14';x.fillRect(0,y,w,7)}},hp(x,w,h){x.fillStyle='#8a3a16';x.fillRect(0,0,w,h);for(let y=-w;y<h+w;y+=70)poly(x,[[0,y],[w,y-w*.6],[w,y-w*.6+22],[0,y+22]],'#1b1e26')},deco:'gear'},
  storm:{sh:'fang',body:0x1f2f7a,line:0x8af0ff,barrel:0xf0b93a,glow:1,edge:0xd8faff,edgeGlow:1,em:.7,bp(x,w,h){fill_(x,w,h,'#4fdcff','#3a4ac8','#1a2360','#e6eefc');cracks(x,w,h,'#bff6ff',11,71)},hp(x,w,h){fill_(x,w,h,'#141d4e','#2a3a96');scales(x,w,h,'#24348c','#f0b93a');cracks(x,w,h,'#8af0ff',3,29)},deco:'horns'},
  aurora:{sh:'crystal',body:0xffffff,line:0xffffff,barrel:0x2a3350,glow:1,edge:0xffffff,em:.55,hue:1,bp(x,w,h){fill_(x,w,h,'#8f8f8f','#ffffff','#c4c4c4','#ffffff');const r=rnd(3);for(let i=0;i<22;i++){const X=r()*w,Y=r()*h,a=40+r()*80;poly(x,[[X,Y],[X+a*.5,Y-a],[X+a*.8,Y-a*.2]],i%2?'#ffffff55':'#6060604d')}stars(x,w,h,40,8)},hp(x,w,h){fill_(x,w,h,'#7c7c7c','#ffffff');stars(x,w,h,30,6)},deco:'gem'}};
 function tig(x,w,h){fill_(x,w,h,'#c9d4e2','#ffffff');const r=rnd(13);for(let y=20,i=0;y<h;y+=34,i++){const k=i%2,W=w*(.45+r()*.25);poly(x,k?[[0,y],[W,y+14],[0,y+15]]:[[w,y],[w-W,y+14],[w,y+15]],'#1d222b')}}
 function gal(x,w,h){fill_(x,w,h,'#120b3a','#4a2aa8','#b04ad8','#2a5bd8');const r=rnd(19);for(let i=0;i<12;i++){const X=r()*w,Y=r()*h,g=x.createRadialGradient(X,Y,1,X,Y,60);g.addColorStop(0,i%2?'#ff8af055':'#6ad4ff55');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,w,h)}stars(x,w,h,130,23)}
 // blade outlines, hinge at 0,0 and the tip up
 const line_=(l,curve)=>{const h=new T.Shape();if(curve){const q=l.map(p=>new T.Vector2(...p));h.moveTo(q[0].x,q[0].y);h.splineThru(q.slice(1));h.closePath()}else{l.forEach((p,i)=>i?h.lineTo(...p):h.moveTo(...p));h.closePath()}return h};
 const OUT={
  tanto:()=>line_([[-1.05,-.6],[-1.15,1.2],[-1.1,10.6],[.6,13.6],[1.3,12.4],[1.25,1.2],[1,-.6]]),
  round:()=>{const h=new T.Shape();h.moveTo(-1,-.6);h.lineTo(-1.2,1.4);h.lineTo(-1.35,10.4);h.absarc(0,11,1.45,Math.PI,0,true);h.lineTo(1.2,1.4);h.lineTo(1,-.6);h.closePath();return h},
  claw:()=>{const h=new T.Shape();h.moveTo(-1.05,-.6);h.lineTo(-1.2,2.2);h.lineTo(-1.8,3);h.lineTo(-1.15,3.8);h.lineTo(-1.75,4.8);h.lineTo(-1.1,5.6);h.quadraticCurveTo(-1,10.5,.7,13.8);h.quadraticCurveTo(1.6,9.500,1.25,1.4);h.lineTo(1,-.6);h.closePath();return h},
  leaf:()=>{const h=new T.Shape();h.moveTo(-1,-.6);h.lineTo(-.95,1.2);h.bezierCurveTo(-2.3,5,-1.700,10,0,13.9);h.bezierCurveTo(1.7,10,2.3,5,.95,1.2);h.lineTo(1,-.6);h.closePath();return h},
  kris:()=>{const L=[],R=[];for(let i=0;i<=26;i++){const y=1+i*.48,k=i/26,w=1.05*(1-k*k*.95),o=Math.sin(k*TAU*1.6)*.8*(.35+k*.65);L.push([o-w,y]);R.unshift([o+w,y])}return line_([[-1,-.6],...L,...R,[1,-.6]])},
  crystal:()=>line_([[-1,-.6],[-1.2,1.4],[-1.9,4],[-1.35,8.6],[-1.6,9.8],[.35,14],[1.45,9.2],[1.15,7],[1.75,3.4],[1.2,1.2],[1,-.6]]),
  notch:()=>line_([[-1.05,-.6],[-1.2,1.4],[-1.2,4],[-.6,4.5],[-.6,5.2],[-1.2,5.7],[-1.2,7],[-.6,7.5],[-.6,8.2],[-1.2,8.7],[-1.1,10.8],[1.35,13.7],[1.35,3.4],[.9,2.6],[1,-.6]]),
  fang:()=>{const h=new T.Shape();h.moveTo(-1.05,-.6);h.lineTo(-1.3,1.6);h.lineTo(-2.3,2.9);h.lineTo(-1.45,4);h.lineTo(-2.2,5.600);h.lineTo(-1.35,6.5);h.quadraticCurveTo(-1,11,2.1,14);h.quadraticCurveTo(2.3,8,1.35,2);h.lineTo(1,-.6);h.closePath();return h}};
 function std(){const a=new T.Shape();a.moveTo(-1.05,-.6);a.lineTo(-1.15,1.2);a.lineTo(-1.05,9.2);a.quadraticCurveTo(-.7,11.6,.95,13.6);a.quadraticCurveTo(1.45,9,1.2,1.6);a.lineTo(1,.9);a.lineTo(1,-.6);a.closePath();
  for(const[x,y,r]of[[-.1,3,.32],[-.1,4.3,.27],[-.1,5.5,.22]]){const h=new T.Path();h.absarc(x,y,r,0,TAU,true);a.holes.push(h)}return a}
 const paintM=(fn,o)=>{const e=document.createElement('canvas');e.width=128;e.height=512;fn(e.getContext('2d'),128,512);const t=new T.CanvasTexture(e);t.anisotropy=4;return new T.MeshStandardMaterial({map:t,metalness:.18,roughness:.42,envMapIntensity:.5,...(o.em?{emissive:0xffffff,emissiveMap:t,emissiveIntensity:o.em}:{})})};
 // decorations: b on the blade at the hinge, a on each handle (s is its side)
 const flat=(pts,d,m,curve)=>new T.Mesh(ext(line_(pts,curve),d,.06),m),at_=(m,x,y,z,r=0)=>{m.position.set(x,y,z);m.rotation.z=r;return m};
 const both=(g,f)=>{for(const z of[-1,1])g.add(f(z))};
 const DECO_={
  gear:(b,k)=>both(b,z=>{const g=new T.Group(),m=satin(0xe2a520,.6,.35),r=new T.Mesh(new T.CylinderGeometry(1.05,1.05,.3,20),m);r.rotation.x=Math.PI/2;g.add(r);for(let i=0;i<8;i++){const q=new T.Mesh(new T.BoxGeometry(.5,.5,.3),m);q.position.set(Math.cos(i*TAU/8)*1.200,Math.sin(i*TAU/8)*1.200,0);q.rotation.z=i*TAU/8;g.add(q)}const c=new T.Mesh(new T.SphereGeometry(.62,14,10),glow(0xffa030));c.scale.z=.4;c.position.z=z*.16;g.add(c);g.position.set(0,.1,z*.8);return g}),
  heart:(b,k)=>both(b,z=>{const h=new T.Shape();h.moveTo(0,-1);h.bezierCurveTo(-1.8,.3,-1,1.4,0,.6);h.bezierCurveTo(1,1.4,1.8,.3,0,-1);return at_(new T.Mesh(ext(h,.1,.12),satin(0xff3f7f,.1,.2)),0,.1,z*.78)}),
  flower:(b,k)=>both(b,z=>{const g=new T.Group(),m=satin(0xff8fbe,.05,.4);for(let i=0;i<5;i++){const p=new T.Mesh(new T.SphereGeometry(.62,12,8),m);p.scale.set(.78,1.15,.25);p.position.set(Math.sin(i*TAU/5)*.8,Math.cos(i*TAU/5)*.8,0);p.rotation.z=-i*TAU/5;g.add(p)}g.add(new T.Mesh(new T.SphereGeometry(.36,12,8),glow(0xffe07a)));g.position.set(0,.1,z*.84);return g}),
  gem:(b,k)=>both(b,z=>{const m=new T.Mesh(new T.OctahedronGeometry(.8),k.L);m.scale.set(.7,1.1,.4);return at_(m,0,.1,z*.8)}),
  star:(b,k)=>both(b,z=>{const l=[];for(let i=0;i<10;i++){const r=i%2?.5:1.25;l.push([Math.sin(i*TAU/10)*r,Math.cos(i*TAU/10)*r])}return at_(flat(l,.08,glow(0xffe58a)),0,.1,z*.8)}),
  shards:(b,k)=>{for(const[x,y,r,s]of[[-1.5,1.2,.7,1.5],[1.5,1.1,-.7,1.3],[-1.2,.2,1.25,1],[1.2,.2,-1.25,1]]){const m=new T.Mesh(new T.OctahedronGeometry(.7),satin(0xc4ecff,.1,.15));m.scale.set(.5,s*1.3,.5);b.add(at_(m,x,y,0,r))}},
  horns:(b,k)=>{for(const s of[-1,1])for(const[y,l,r]of[[.7,2.3,.95],[-.1,1.5,1.35]]){const m=new T.Mesh(new T.ConeGeometry(.34,l,10),satin(0xd9a441,.6,.3));b.add(at_(m,s*(1+l*.32),y+l*.22,0,-s*r))}both(b,z=>{const e=new T.Mesh(new T.SphereGeometry(.52,14,10),k.L);e.scale.set(1.25,.7,.5);return at_(e,0,.1,z*.74)})},
  wings:(b,k,l,r)=>{for(const[g,s]of[[l,-1],[r,1]]){const m=k.L,up=flat([[0,0],[s*1.3,1.8],[s*3.4,2.7],[s*3.7,1.5],[s*2.6,.2],[s*.4,-.7]],.08,satin(0xffc93a,.55,.3),true),dn=flat([[0,0],[s*1.9,-.2],[s*2.6,-1.3],[s*1.7,-2.2],[s*.4,-1.3]],.08,satin(0xf09a1c,.5,.35),true);g.add(at_(up,s*.55,-1.1,0),at_(dn,s*.55,-1.5,0));both(g,z=>{const o=new T.Mesh(new T.SphereGeometry(.34,10,8),m);o.scale.z=.3;return at_(o,s*3,.6,z*.13)})}}};
 /* three parts around the hinge at 0,0: the blade points up, both handles hang down when it is open */
 function build(sk){const Lm=sk.glow?glow(sk.line):satin(sk.line,.35,.4),L=()=>Lm,B=sk.hp?paintM(sk.hp,{em:sk.em&&sk.em*.6}):satin(sk.body,.5,.38),D2=satin(sk.barrel,.55,.4),ST=sk.bp?paintM(sk.bp,sk):satin(sk.steel||new T.Color(0x59626f).lerp(new T.Color(sk.line),.22),.5,.4),ED=sk.edgeGlow?glow(sk.edge):satin(sk.edge||0x9aa4b2,.55,.3),X=matte(0x14171d);
  const blade=new T.Group(),o=(OUT[sk.sh]||std)(),cr=sk.sh=='crystal';if(cr)for(const z of[0]){const g=new T.ExtrudeGeometry(o,{depth:.04,bevelEnabled:true,bevelSize:.62,bevelOffset:-.62,bevelThickness:.34,bevelSegments:1});g.translate(0,0,-.02);blade.add(new T.Mesh(g,ST))}else blade.add(new T.Mesh(ext(o,.2,.09),ST));
  if(!OUT[sk.sh]){const e=new T.Shape();e.moveTo(1.02,1.8);e.quadraticCurveTo(1.36,9,.98,13.2);e.quadraticCurveTo(1.72,9,1.5,1.9);e.closePath();blade.add(new T.Mesh(ext(e,.06,.04),ED))}else if(!cr)blade.add(new T.Mesh(ext(o,.02,.2,.05),ED));
  if(!sk.bp)for(const z of[-1,1]){const f=new T.Mesh(new T.BoxGeometry(.2,4.6,.05),L());f.position.set(-.55,7,z*.215);f.rotation.z=.02;blade.add(f)}
  const arm=s=>{const g=new T.Group(),h=new T.Shape(),w=.62;h.moveTo(-w,.5);h.quadraticCurveTo(0,.95,w,.5);h.lineTo(w+.06,-3);h.lineTo(w,-9.2);h.quadraticCurveTo(0,-10.1,-w,-9.2);h.lineTo(-w-.06,-3);h.closePath();
   for(let i=0;i<4;i++){const y=-2-i*1.9,p=new T.Path();p.moveTo(-.27,y+.55);p.quadraticCurveTo(0,y+.85,.27,y+.55);p.lineTo(.27,y-.55);p.quadraticCurveTo(0,y-.85,-.27,y-.55);p.closePath();h.holes.push(p)}
   for(const z of[-1,1]){const q=new T.Mesh(ext(h,.16,.07),B);q.position.z=z*.42;g.add(q);const l=new T.Mesh(new T.BoxGeometry(.12,7.6,.05),L());l.position.set(s*.52,-4.8,z*.59);g.add(l);
    for(const y of[0,-9.1]){const r=new T.Mesh(new T.CylinderGeometry(.33,.33,.16,14),y?D2:ED);r.rotation.x=Math.PI/2;r.position.set(0,y,z*.6);g.add(r)}}
   const m=new T.Mesh(new T.BoxGeometry(.8,.9,.7),X);m.position.y=-9.1;g.add(m);if(s>0){const t=new T.Mesh(new T.BoxGeometry(1.5,.42,.5),D2);t.position.set(-.55,-10,0);g.add(t)}return g};
  const l=arm(-1),r=arm(1);if(sk.deco)DECO_[sk.deco](blade,{L:Lm},l,r);
  return[blade,l,r].map((p,i)=>{const g=GFX.solid(p);for(const m of g.children){if(m.material.map){const P=m.geometry.attributes.position,u=new Float32Array(P.count*2);for(let j=0;j<P.count;j++){u[j*2]=i?(P.getX(j)+1)/2:(P.getX(j)+2.4)/4.800;u[j*2+1]=i?(P.getY(j)+10.6)/11.7:(P.getY(j)+1)/15.2}m.geometry.setAttribute('uv',new T.BufferAttribute(u,2))}
    if(sk.hue&&(m.material===ST||m.material===B||m.material===Lm||m.material===ED)){const q=m.material,o=q===ST?0:q===B?.35:.6;m.onBeforeRender=()=>{const t=(performance.now()/5000+o)%1;q.color.setHSL(t,.85,q===Lm?.7:.6);if(q.emissive)q.emissive.setHSL((t+.12)%1,.9,.5)}}}return keep(g)})}
 // id of a balisong skin; 'gun' or anything unknown takes the colours of the gun skin
 const look=(id,gun)=>S[id]?Object.assign(S[id],{id}):{...(gun||skin(save.use)),id:'gun_'+(gun||skin(save.use)).id,sh:'',hp:null,bp:null,deco:null};
 const get=sk=>made[sk.id]||(made[sk.id]=build(sk)),copy=src=>{const g=new T.Group();for(const m of src.children){const q=new T.Mesh(m.geometry,m.material);q.position.copy(m.position);q.quaternion.copy(m.quaternion);q.scale.copy(m.scale);q.onBeforeRender=m.onBeforeRender;g.add(q)}return keep(g)};
 function knife(sk){const g=new T.Group(),[b,l,r]=get(sk).map(copy);l.position.x=-.66;r.position.x=.66;g.add(b,l,r);g.userData.arms=[l,r];return g}
 let pivot=null,kn=null,arc=null,at=0,kind=0,cut=0,lastS=9;
 /* view model: replaces the pistol that gunModel() made, keeps its right hand */
 function view(u){const h=u.hand[0];for(const x of u.g.children)if(x!==h&&x!==u.flash)x.visible=false;u.hand.splice(1);if(h)h.visible=true;
  const sk=look(save.bali,u.sk);kn=knife(sk);kn.position.set(0,2.9,0);kn.scale.setScalar(.6);pivot=new T.Group();pivot.position.set(.1,-3.9,2.5);pivot.add(kn);u.g.add(pivot);arc=slash(sk);u.g.add(arc);flip(0)}
 // the streak a cut leaves in the air, in the colour of the skin
 function slash(sk){const g=new T.RingGeometry(7.5,11.5,40,3,0,2.500),P=g.attributes.position,c=new Float32Array(P.count*3),k=new T.Color(sk.glow||sk.deco?sk.line:0xdfe8f5);for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),a=Math.atan2(y,x)/2.5,q=(Math.hypot(x,y)-7.5)/4,v=Math.max(0,a)*q*q*.95;c[i*3]=k.r*v;c[i*3+1]=k.g*v;c[i*3+2]=k.b*v}g.setAttribute('color',new T.BufferAttribute(c,3));
  const m=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}));m.position.set(-4.5,-1.5,-9);m.visible=false;m.userData.keep=m.userData.baked=true;return m}
 /* 0: open it, 1: the show-off trick (reload button) */
 function flip(k=1){const n=performance.now();if(k&&n-at<(kind?1500:750))return;at=n;kind=k;if(SND&&SND.ok&&on)for(const[d,r]of k?[[.1,1.7],[.38,1.9],[.66,1.75],[1.02,2],[1.3,1.6]]:[[.08,1.7],[.3,1.95],[.5,1.6]])SND.play('dry',{d,rate:r,v:.34,var:.1})}
 const kf=(q,...k)=>{if(q<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(q<k[i][0]){const t=(q-k[i-1][0])/(k[i][0]-k[i-1][0]),e=t*t*(3-2*t);return k[i-1][1]+(k[i][1]-k[i-1][1])*e}return k[k.length-1][1]};
 /* angles of the left handle, the right handle and the whole knife, and how far the hand lifts, t seconds into a flip */
 const turn=(k,t)=>k?[kf(t,[.05,0],[.32,Math.PI],[.5,Math.PI],[.8,TAU],[1,TAU],[1.35,TAU*2]),-kf(t,[.2,0],[.5,Math.PI],[.62,Math.PI],[.95,TAU],[1.1,TAU],[1.4,TAU*2]),kf(t,[.08,0],[.62,TAU],[.78,TAU],[1.32,TAU*2]),kf(t,[0,0],[.25,1],[1.15,1],[1.45,0])]
  :[kf(t,[0,Math.PI],[.3,TAU]),-kf(t,[.16,Math.PI],[.5,TAU]),-kf(t,[0,Math.PI],[.46,TAU]),kf(t,[0,1],[.36,1],[.6,0])];
 const pose=(g,l,r)=>{const[a,b]=g.userData.arms;a.rotation.z=l;b.rotation.z=r};
 const H={};
 /* s: seconds since the last cut. Cuts alternate: across to the left, back to the right, then a thrust */
 function act(s){if(s<lastS)cut++;lastS=s;const t=s<.42?9:(performance.now()-at)/1000,i=cut%3,d=kf(s,[0,0],[.07,1],[.13,1],[.34,0]),w=kf(s,[0,1],[.035,1],[.07,0]);let l=0,r=0,sp=0,lift=0,rx=-.3,ry=0,rz=.32;H.x=.3;H.y=1.5;H.z=0;H.rx=0;H.ry=0;H.rz=0;
  {const q=turn(kind,t);l=q[0];r=q[1];sp=q[2];lift=q[3]}
  if(arc){const v=i&&s>.045&&s<.2;arc.visible=!!v;if(v){const p=(s-.045)/.155;arc.material.opacity=1-p*p;arc.scale.x=i==1?-1:1;arc.rotation.set(-.5,0,i==1?.9-p*1.500:-.9+p*1.500)}}
  H.x-=lift*2.2;H.y+=lift*2.6;H.ry+=lift*.16;
  if(s<.36){if(i==1){H.x+=2.2*w-d*8.5;H.y+=1.8*w+d*2.1;H.z-=d*5;H.ry=d*.5;rx-=d*.75;rz+=d*1.15-w*.7}else if(i==2){H.x+=-6*w+d*2.4;H.y+=w*1.4+d*2.6;H.z-=d*5;H.ry=w*.4-d*.25;rx-=d*.8;rz+=w*1-d*1.5}else{H.x-=d*3.2;H.y+=d*2.4-w*.5;H.z+=w*3-d*8;rx-=d*1.05;rz-=d*.12}}
  if(pivot){pivot.rotation.set(rx,ry,rz+sp);const[a,b]=kn.userData.arms;a.rotation.z=l;b.rotation.z=r}return H}
 /* carried by other characters, in the right hand */
 function prop(id,gun){const g=knife(S[id]?look(id):gun?look('gun',skin(gun)):{id:'_',body:0x3a414d,barrel:0x1f242d,line:0xffb92e});g.traverse(m=>{m.castShadow=true});g.rotation.z=-1.05;g.position.set(6.6,1.1,.9);g.scale.setScalar(.62);const o=new T.Group();o.add(g);return o}
 /* shop: a turning model that flips now and then, and a still for the cards */
 function show(id){const g=new T.Group(),q=new T.Group(),k=knife(look(id));q.add(k);k.position.y=-1.5;q.rotation.z=-.75;g.add(q);g.userData.k=k;g.userData.q=q;return g}
 function play(g,t){const u=turn(1,CALM?9:t%3.6);pose(g.userData.k,u[0],u[1]);g.userData.q.rotation.z=-.75+u[2]}
 const shots={};let rr=null;
 function thumb(id){const key=S[id]?id:'gun_'+save.use;if(shots[key]!==undefined)return shots[key];try{if(!rr){rr=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});rr.setSize(240,170,false)}
  const sc=new T.Scene(),cm=new T.PerspectiveCamera(30,240/170,1,200);cm.position.set(0,0,39);sc.add(new T.HemisphereLight(0xffffff,0x555570,.9));const dl=new T.DirectionalLight(0xffffff,.6);dl.position.set(1,2,2);sc.add(dl);
  const g=show(id);pose(g.userData.k,.0,.95);g.userData.q.rotation.z=-.98;g.rotation.y=.22;g.position.set(-1,1.6,0);sc.add(g);lit_(sc,rr);rr.render(sc,cm);freeBaked(g);return shots[key]=rr.domElement.toDataURL()}catch(_){return shots[key]=''}}
 return{view,act,prop,flip,show,play,thumb}})();
