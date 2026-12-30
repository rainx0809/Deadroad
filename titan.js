/* The scrap titan set: only the boss battle gives it. The first win on a difficulty gives that difficulty's two parts, all six
   parts give the bonus. Keys are in PASSKEYS (hidden from shop, crates and bots until owned) and BOSSKEYS (label and set window).
   The outfit is in robots.js, the balisong in melee.js, the kill effect in killfx.js. */
TITAN=(()=>{
 const H=Math.PI/2,NEON=0xff8a2a,ring=(n,f)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2;f(Math.cos(a),Math.sin(a),i,a)}},met=(c,o)=>GFX.metal?GFX.metal(c,o):c,lamp=c=>new T.MeshBasicMaterial({color:c});
 HATS.push(['titanhelm','고철 거신의 투구',1100,0xb04a1c,0,5.3]);KFX.push(['titan','거신의 철퇴',1500,[0xff7a1a,0xffc93a,0x8b95a1,0xff3a0a]]);
 EMBLEMS.push(['🦾',1e9,1000]);ART['🦾']=['titan','고철 거신'];
 SKINS.push({id:'bosstitan',n:'고철 거신의 용광포',r:'신화',price:2600,pass:true,body:0x9a431c,line:NEON,barrel:0x2b2f3a,shot:0xffa040,len:52,glow:1,fx:'pulse',trail:5,d:'보스전 전용. 달아오른 용광로와 거신의 철퇴 총구'});
 ICONS.titan=['#ff9a3a','#4a1a0c','<path d="M26 14l5 16h-9zM74 14l-5 16h9z" fill="#8b95a1"/><circle cx="26" cy="13" r="5" fill="#ffd23e"/><circle cx="74" cy="13" r="5" fill="#ffd23e"/><path d="M18 34q0-8 8-8h48q8 0 8 8v30q0 6-5 10L66 86H34L23 74q-5-4-5-10z" fill="#c2551f"/><path d="M18 34q0-8 8-8h48q8 0 8 8v5H18z" fill="#e2733a"/><path d="M24 42h52v15H24z" fill="#1b1e26"/><path d="M30 45l14 4v5H30zM70 45l-14 4v5h14z" fill="#ffd23e"/><path d="M44 26h12v15H44z" fill="#e2a520"/><path d="M34 65h32v16H34z" fill="#1b1e26"/><g fill="#ff8a1f"><path d="M37 67h4v12h-4zM44.500 67h4v12h-4zM52 67h4v12h-4zM59.500 67h4v12h-4z"/></g><g fill="#e2a520"><circle cx="24" cy="62" r="2.500"/><circle cx="76" cy="62" r="2.500"/><circle cx="28" cy="72" r="2.500"/><circle cx="72" cy="72" r="2.500"/></g>'];
 const SET=[['easy',['hat:titanhelm','emb:🦾']],['norm',['bosstitan','bali:titan']],['hard',['fit:titan','ban:titanforge']]],PART=SET.flatMap(s=>s[1]),BONUS=['kfx:titan'];
 for(const k of[...PART,...BONUS]){BOSSKEYS.add(k);if(k!='bosstitan')PASSKEYS.add(k)}
 const whole=v=>PART.every(k=>v.own.includes(k));TITLES.push(['고철 거신','보스전 세트 완성',whole]);

 if(SKINFX)SKINFX.bosstitan=({P,both,g,tip,spin,float,halo})=>{const R=met(0xb04a1c,{metalness:.5,roughness:.48}),D=met(0x23272e,{metalness:.7,roughness:.42}),Y=met(0xe2a520,{metalness:.6,roughness:.4}),S=met(0x8b95a1,{metalness:.8,roughness:.32}),li=lamp(0xff8a1f),hot=lamp(0xffe0a0);
  // the machine's head on the receiver
  P('box',R,2.900,1.900,3.200,0,3.500,-1.200);P('box',Y,.8,.35,3.300,0,4.550,-1.200);P('box',D,2.500,.8,.6,0,3.600,-2.850);P('box',D,2.200,.8,.7,0,2.650,-2.700);both(x=>{P('box',hot,.75,.32,.2,x*.62,3.620,-3.180,0,x*.2);P('tube',D,.4,2,.4,x*.95,5.300,-.6);P('ball',li,.32,.32,.32,x*.95,6.400,-.6)});for(let i=-1;i<2;i++)P('box',li,.24,.55,.2,i*.6,2.650,-3.050);
  // furnace doors on both sides, pipes and rivets
  both(x=>{P('box',R,.45,2.500,5.200,x*1.780,1,.7,0,x*.06);const d=P('disc',D,1.050,.35,1.050,x*2.050,1.050,-.4,0,H);P('disc',li,.78,.4,.78,x*2.080,1.050,-.4,0,H);P('disc',hot,.4,.46,.4,x*2.090,1.050,-.4,0,H);ring(8,(a,b)=>P('box',Y,.4,.26,.26,x*2.130,1.050+a*1.050,-.4+b*1.050));for(let i=0;i<3;i++)P('box',li,.2,.16,1.300,x*2.040,1.700-i*.5,1.900);
   P('tube',S,.42,8.500,.42,x*1.350,2.250,-7.500,H);P('tube',Y,.6,.5,.6,x*1.350,2.250,-5,H);P('tube',Y,.6,.5,.6,x*1.350,2.250,-9.600,H);
   // exhausts that point back
   P('tube',D,.95,3.200,.95,x*1.150,3.200,3.600,H-.5);P('disc',li,.36,.16,.36,x*1.150,3.980,5.030,H-.5)});
  // the hammer at the muzzle
  P('tube',D,2.600,3.800,2.600,0,.5,.9,H,0,tip);P('tube',R,4.300,1.200,4.300,0,.5,2.200,H,0,tip);P('tube',R,4.300,1.200,4.300,0,.5,-.9,H,0,tip);P('tube',D,3.900,2.200,3.900,0,.5,.6,H,0,tip);P('tube',li,2.900,.2,2.900,0,.5,-1.480,H,0,tip);P('tube',0x14161c,1.900,.3,1.900,0,.5,-1.520,H,0,tip);
  const o=new T.Group();o.position.set(0,.5,.65);tip.add(o);ring(8,(a,b,i,t)=>{const m=P('box',Y,.75,.75,1.900,a*2.050,b*2.050,0,0,t,o)});spin.push([o,'z',1.300]);halo(tip,2.300,0,.5,-1.700)};

 if(HATFX)HATFX.titanhelm=({O,G,B,L},c)=>{const m=shiny(c,.55),m2=shiny(0x7a3010,.5),d=shiny(0x23272e,.8),y=shiny(0xe2a520,.8),s=shiny(0x8b95a1,.9),li=lite(NEON),hot=lite(0xffe0a0);
  G('dome',m,10.900,10.600,10.900,-.2,44.600,0);G('tor',d,11,11,10,-.2,45.300,0,H);ring(14,(x,z)=>O(y,.7,.7,.7,x*12-.2,45.300,z*12));
  // brow with the burning eyes of the boss, pushed up over the face
  B(d,3.200,4.200,15.500,1,9.300,49.200,0,0,0,.3);B(m2,3.600,1.500,17,.6,9.700,52,0,0,0,.3);for(const z of[-1,1]){B(li,1,1.900,5,.4,11.050,49.100,z*3.900,z*.16,0,.3);B(hot,.6,.9,3.200,.25,11.550,49,z*3.800,z*.16,0,.3)}
  B(y,15,1.500,2.800,.5,-1,55.300,0);for(let i=0;i<3;i++)B(li,2,.7,1.300,.25,4.500-i*4.400,56.100,0);
  for(const z of[-1,1]){G('disc',d,4,2.600,4,-.6,46.300,z*11.200,H);G('disc',y,2.900,3.200,2.900,-.6,46.300,z*11.500,H);G('disc',li,1.700,3.600,1.700,-.6,46.300,z*11.700,H);L(d,[-1.200,49.500,z*11.500],[-3.500,62,z*13.500],1.500,1.350);G('tor',y,1.750,1.750,3,-2.900,58.600,z*13,H);O(s,1.800,1.100,1.800,-3.500,62.100,z*13.500);O(li,1.250,1,1.250,-3.550,62.800,z*13.550)}};

 const uri=(s,w,h)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">${s}</svg>`)}")`;
 let sd=11;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,N=(n,f)=>Array.from({length:n},f).join(''),n1=v=>v.toFixed(1);
 const art='<defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140d10"/><stop offset=".6" stop-color="#4a1a10"/><stop offset="1" stop-color="#e2561a"/></linearGradient><radialGradient id="c"><stop offset="0" stop-color="#ffd27a"/><stop offset=".3" stop-color="#ff8a1f" stop-opacity=".7"/><stop offset="1" stop-color="#ff5a0a" stop-opacity="0"/></radialGradient></defs><rect width="640" height="200" fill="url(#a)"/>'
  +'<g fill="#1c1216">'+N(9,(_,i)=>`<path d="M${i*76-10} 0h${22+(i*37)%26}v${n1(40+R()*70)}h-${22+(i*37)%26}z"/>`)+'<path d="M0 26h640v7H0zM0 58h640v4H0z"/></g><circle cx="450" cy="112" r="150" fill="url(#c)"/>'
  +'<g transform="translate(450 112)"><g fill="#2b2f3a"><path d="M-46-96h15l4 50h-23zM31-96h15l4 50H27z"/></g><path d="M-46-98h15v5h-15zM31-98h15v5H31z" fill="#ff9a2a"/><path d="M-118-30q0-28 34-28h168q34 0 34 28v28q0 12-12 12H-106q-12 0-12-12z" fill="#7d3212"/><path d="M-118-30q0-28 34-28h168q34 0 34 28l-6 2q-4-14-28-14H-84q-24 0-28 14z" fill="#c7602c"/><path d="M-70-20h140l-14 120H-56z" fill="#343945"/><path d="M-62-14l38-4v66l-32-10zM62-14l-38-4v66l32-10z" fill="#a4481c"/><path d="M-30-88h60q8 0 8 8v24q0 6-6 9l-14 10h-36l-14-10q-6-3-6-9v-24q0-8 8-8z" fill="#454c59"/><path d="M-34-88h68q6 0 6 6v5h-80v-5q0-6 6-6z" fill="#b04a1c"/><path d="M-32-72h64v12h-64z" fill="#12141a"/><path d="M-28-70l20 3v5h-20zM28-70l-20 3v5h20z" fill="#ffe08a"/><circle cy="16" r="29" fill="#1b1e26"/><circle cy="16" r="24" fill="#e2a520"/><circle cy="16" r="19" fill="#ff7a1a"/><circle cy="16" r="11" fill="#fff0b8"/><g fill="#2b2f3a"><path d="M-112 6h30l-4 34h-22zM82 6h30l-4 34H86z"/></g><path d="M74 36h52v42H74z" fill="#454c59"/><path d="M68 40h12v34H68zM120 40h12v34h-12z" fill="#b04a1c"/><path d="M80 52h40v10H80z" fill="#ff9a2a"/><path d="M-126 38h48v46h-48z" fill="#454c59"/><path d="M-126 38h48v9h-48zM-126 66h48v5h-48z" fill="#b04a1c"/><circle cx="-112" cy="78" r="5" fill="#ff9a2a"/><circle cx="-92" cy="78" r="5" fill="#ff9a2a"/></g>'
  +N(46,()=>`<circle cx="${n1(R()*640)}" cy="${n1(20+R()*170)}" r="${n1(.8+R()*2)}" fill="${R()<.5?'#ffc24a':'#ff7a1f'}" opacity="${n1(.4+R()*.6)}"/>`)+'<path d="M0 182q60-14 130-4t150-2 170 4 190-6v26H0z" fill="#ff8a1f"/><path d="M0 190q80-10 160-2t170 0 160 0 150-2v14H0z" fill="#ffd66a"/>';
 BANNERS.push([uri('<g>'+art+'</g>',640,200)+' right center/cover #140d10',1e9,1200,'불타는 용광로','titanforge']);

 /* ---------- giving the parts ---------- */
 const queue=[];
 // everything the wins in the save entitle to; safe to call again
 function grant(){const w=save.bossr||{},need=[],own=new Set(save.own);for(const[d,l]of SET)if(w[d]>0)for(const k of l)if(!own.has(k)){need.push(k);own.add(k)}if(PART.every(k=>own.has(k)))for(const k of BONUS)if(!own.has(k))need.push(k);
  if(!need.length)return[];apply(v=>{v.own=[...v.own,...need.filter(k=>!v.own.includes(k))]});return need}
 function won(){const l=grant();queue.push(...l);if(l.length)draw()}
 // one after another, once the result screen or the menu is quiet
 function parade(){if(!queue.length||on||!E('res').hidden||!E('up').hidden||E('msgp')&&!E('msgp').hidden||GETFX&&GETFX.on)return;const k=queue.shift();if(!GETFX||!GETFX.show(k,'보스전 세트'))try{MENU&&MENU.got&&MENU.got(k)}catch(_){}}
 /* ---------- set window ---------- */
 const E=id=>document.getElementById(id),mk=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
 const css=mk('style');css.textContent=`
#arena_{position:relative}#tsetb{position:absolute;right:6px;top:50%;translate:0 -50%;display:flex;align-items:center;gap:7px;width:auto;height:32px;min-height:0;margin:0;padding:0 11px;background:linear-gradient(95deg,#c2551f,#e2a520);border:0;color:#fff;font-size:13px;font-weight:800;text-shadow:0 1px 3px #000a;white-space:nowrap;clip-path:none;border-radius:5px}#arena_:has(#tsetb)>span{display:none}#tsetb em{font-style:normal}@media(pointer:coarse){#tsetb::before{content:"";position:absolute;inset:-7px}}@media(max-height:480px){#tsetb{height:26px;font-size:12px}}
#tset{position:fixed;inset:0;z-index:17;display:flex;flex-direction:column;background:radial-gradient(circle at 50% 110%,#c2551f,#4a1a10 38%,#12100f 78%)}#tset[hidden]{display:none}#tset header{display:flex;align-items:center;gap:14px;padding:calc(6px + env(safe-area-inset-top,0px)) 14px 6px;background:#0b0e14}#tset h1{flex:1;margin:0;font-size:24px}#tset header button{height:38px;padding:0 18px;background:#2a303c}
#tsetl{flex:1;overflow:auto;width:100%;max-width:1060px;margin:0 auto;padding:14px;box-sizing:border-box;display:grid;align-content:safe center;grid-template-columns:repeat(4,1fr);gap:12px}#tsetl>p{grid-column:1/-1;margin:0;text-align:center;color:#ffe2c4}
.tsg{display:flex;flex-direction:column;gap:8px;padding:12px;background:#0b0e14cc;border-radius:10px;border-top:4px solid #5a6474}.tsg.ok{border-top-color:#ffb52a}.tsg>div:first-child{display:flex;justify-content:space-between;align-items:baseline;gap:6px}.tsg>div>b{font-size:17px}.tsg>div>small{color:#c9d2de;font-size:12.5px}.tsg.ok>div>small{color:#ffcf6a}
.tsi{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px;background:#1b202b;border-radius:8px;text-align:center;font-size:13.5px;color:#fff;height:auto;border:0}.tsi:disabled{opacity:1;cursor:default}.tsi i{display:grid;place-items:center;width:100%;height:104px;overflow:hidden;border-radius:6px}.tsi img{max-width:100%;height:104px;object-fit:contain}.tsi.no i{filter:brightness(.42) saturate(.5)}.tsi.no{color:#b9c2d0}.tsi .tst{padding:7px 14px;background:linear-gradient(95deg,#7a3010,#e2a520);font-weight:800;font-size:15px;transform:skewX(-10deg)}.tsi small{color:#ffcf6a}.tsi.no small{color:#9aa5b5}
@media(max-width:760px){#tsetl{grid-template-columns:repeat(2,1fr);align-content:start}}@media(max-height:480px){#tsetl{gap:8px;padding:8px 14px}.tsg{padding:8px;gap:6px}.tsi{padding:5px;font-size:12px}.tsi i,.tsi img{height:62px}#tsetl>p{font-size:13px}}`;document.head.append(css);
 const btn=mk('button');btn.id='tsetb';btn.type='button';(E('arena_')||E('mode')).append(btn);
 const pop=mk('div');pop.id='tset';pop.hidden=true;pop.innerHTML='<header><h1>고철 거신 세트</h1><button id="tsetx">닫기</button></header><div id="tsetl"></div>';document.body.append(pop);POPS.push('tset');E('tsetx').onclick=()=>pop.hidden=true;
 const NAME={easy:'쉬움 토벌',norm:'보통 토벌',hard:'어려움 토벌'},KIND={hat:'모자',emb:'엠블럼',bali:'발리송',fit:'의상',ban:'배너',kfx:'처치 효과'};
 function tile(k,have){const s_=SKINS.find(s=>s.id===k),it=findItem(k)||(s_?{n:s_.n,key:k,id:k,slot:'use',val:k}:{n:KIND[k.split(':')[0]]||k,key:k,id:k.split(':')[1]}),c=k.includes(':')?k.split(':')[0]:'skin',b=mk('button','tsi'+(have?'':' no')),i=mk('i');let u='';if(['skin','hat','bali','fit','kfx'].includes(c))try{u=shopThumb(c,it.id)}catch(_){}
  if(u){const m=mk('img');m.src=u;m.alt='';i.append(m)}else if(c=='emb'){const q=mk('span','pick');q.style.cssText='width:58px;height:58px';i.append(paint_(q,it.sym))}else if(c=='ban')i.style.background=it.sw;else i.textContent='🔥';
  const used=have&&save[it.slot]===it.val;b.append(i,mk('b','',it.n.replace(/ (엠블럼|배너)$/,'')),mk('small','',(KIND[c]||'총 스킨')+(used?' · 사용 중':have?' · 눌러서 장착':'')));b.disabled=!have||used;b.onclick=()=>{apply(v=>{v[it.slot]=it.val});click(true);profile();shop();draw()};return b}
 function draw(){const n=PART.filter(k=>save.own.includes(k)).length;btn.replaceChildren(mk('em','','전용 세트'),mk('em','',whole(save)?'완성 ›':`${n}/${PART.length} ›`));if(pop.hidden)return;
  E('tsetl').replaceChildren(mk('p','','보스전을 난이도별로 처음 깨면 부위 2개씩, 6개를 다 모으면 완성 보상을 받아요. 친구와 함께 깨도 됩니다.'),...[...SET,['all',BONUS]].map(([d,l])=>{const ok=d=='all'?whole(save):l.every(k=>save.own.includes(k)),g=mk('div','tsg'+(ok?' ok':'')),h=mk('div');h.append(mk('b','',d=='all'?'세트 완성':NAME[d]),mk('small','',ok?'획득':d=='all'?`${n}/${PART.length}`:'미획득'));g.append(h,...l.map(k=>tile(k,save.own.includes(k))));
   if(d=='all'){const t=mk('button','tsi'+(ok?'':' no')),i=mk('i'),q=mk('span','tst','고철 거신'),idx=TITLES.findIndex(x=>x[2]===whole);i.append(q);t.append(i,mk('b','','「고철 거신」'),mk('small','','칭호'+(ok?save.title===idx?' · 사용 중':' · 눌러서 장착':'')));t.disabled=!ok||save.title===idx;t.onclick=()=>{apply(v=>{v.title=idx});click(true);profile();draw()};g.append(t)}return g}))}
 btn.onclick=()=>{pop.hidden=false;click();draw()};
 setInterval(()=>{parade()},500);
 queue.push(...grant());draw();shop();profile();
 return{won,draw,grant,get left(){return queue.length}}})();
