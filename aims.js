/* Crosshairs, drawn as small pictures instead of letters. Every one keeps its exact centre free or marked, has a dark edge so that it
   shows on snow and at night, opens while moving, jumping and shooting, and jumps on a hit. Without this file the old symbols are used. */
AIM=(()=>{
 const N=[['tee','T자 조준점',100,'⊤','#ffffff'],['chev','산 모양 조준점',150,'⌃','#ff3b30'],['corner','모서리 조준점',150,'⌗','#4db8ff'],['tri','회전 삼각',200,'△','#b57bff'],['cat','고양이',300,'🐱','#ffb35c'],['snow','눈꽃',300,'❄','#a8e4ff'],['radar','레이더',450,'◔','#54e07a'],['flame','불꽃 고리',450,'🔥','#ff8a2b'],['eye','용의 눈',600,'👁','#ffc21a'],['rainbow','무지개 고리',700,'◉','#ff6fb0']];
 for(const a of N)if(!AIMS.some(x=>x[0]===a[0]))AIMS.push([...a,1]);
 // a line with its dark edge; f fills the shape
 const l=(d,c,w=2.6,x='')=>`<path d="${d}" fill="none" stroke="#000" stroke-opacity=".6" stroke-width="${w+2.4}" ${x}/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${x}/>`;
 const f=(d,c,x='')=>`<path d="${d}" fill="${c}" stroke="#000" stroke-opacity=".6" stroke-width="1.3" ${x}/>`,dot=(c,r=1.8)=>`<circle cx="32" cy="32" r="${r}" fill="${c}" stroke="#000" stroke-opacity=".6" stroke-width="1.2"/>`;
 const g=(k,s)=>`<g class="${k}">${s}</g>`,turn=(n,s,o=0)=>Array.from({length:n},(_,i)=>`<g transform="rotate(${o+i*360/n} 32 32)">${s}</g>`).join('');
 const arc=(r,a,b)=>{const p=t=>`${(32+r*Math.sin(t*Math.PI/180)).toFixed(2)} ${(32-r*Math.cos(t*Math.PI/180)).toFixed(2)}`;return`M${p(a)}A${r} ${r} 0 ${b-a>180?1:0} 1 ${p(b)}`};
 const four=s=>turn(4,g('u',s)),P={
  plus:c=>four(l('M32 24V15',c,2.8))+dot(c,1.5),
  dot:c=>g('p',`<circle cx="32" cy="32" r="8" fill="${c}" opacity=".22"/>`)+dot(c,3.4),
  ring:c=>g('z',l(arc(12,0,359.9),c,2))+four(l('M32 17.500V12',c,2.4))+dot(c,1.5),
  cross:c=>four(l('M32 26V12',c,1.8)+l('M29 14H35',c,1.8))+`<circle cx="32" cy="32" r="1" fill="${c}"/>`,
  heart:c=>g('b',l('M32 45C20 36 16 30 19 24C22 18.500 29 19 32 25C35 19 42 18.500 45 24C48 30 44 36 32 45Z',c,2.4,'stroke-linejoin="round"'))+dot(c,1.7),
  skull:c=>l('M24 42V38C19 35 18 31 18 28C18 20 24 15 32 15C40 15 46 20 46 28C46 31 45 35 40 38V42H36V39M28 39V42H24M32 39V42',c,2,'stroke-linejoin="round" stroke-linecap="round"')+g('r',f('M22.500 27.500L28.500 26L28 31L24 31.500Z','#ff3b30')+f('M41.500 27.500L35.500 26L36 31L40 31.500Z','#ff3b30'))+`<circle cx="32" cy="32" r="1.300" fill="${c}"/>`,
  star:c=>turn(4,g('u',f('M32 13L34.200 22L32 26L29.800 22Z',c)))+g('t',turn(4,f('M32 21L33 24L32 26L31 24Z','#fff'),45))+dot(c,1.5),
  tee:c=>turn(3,g('u',l('M32 24V13',c,2.8)),90).replace('rotate(210','rotate(180').replace('rotate(330','rotate(270')+dot(c,1.5),
  chev:c=>l('M24.500 41L32 32L39.500 41',c,3,'stroke-linejoin="miter"')+g('d',l('M29 47H35',c,2)+l('M30 52.500H34',c,1.8))+turn(2,g('u',l('M32 21V14',c,2)),90),
  corner:c=>turn(4,g('u2',l('M19 26V19H26',c,2.6)))+l('M32 29V35M29 32H35',c,1.4),
  tri:c=>g('s',turn(3,g('u',f('M32 25L27.500 15.500H36.500Z',c))))+dot('#fff',1.6),
  cat:c=>l('M18 40C16 34 17 28 18 25L17 14L25 19C29.500 17.600 34.500 17.600 39 19L47 14L46 25C47 28 48 34 46 40',c,2.3,'stroke-linejoin="round" stroke-linecap="round"')+turn(2,g('u',l('M32 19L31 11',c,1.6)),90)+f('M30 30.800H34L32 33.200Z','#ff8fb0')+l('M32 33.500C31 36.500 28.500 36.500 27.500 35M32 33.500C33 36.500 35.500 36.500 36.500 35',c,1.4),
  snow:c=>g('s2',turn(6,g('u',l('M32 25V12M28.500 15L32 18.500L35.500 15',c,1.9,'stroke-linecap="round"'))))+dot('#fff',1.5),
  radar:c=>l(arc(18,0,359.9),c,1.6)+l(arc(9,0,359.9),c,1)+g('s',`<path d="M32 32L32 14A18 18 0 0 1 47.600 23Z" fill="${c}" opacity=".5"/>`+l('M32 32V14',c,1.4))+dot(c,1.6),
  flame:c=>g('s2',turn(8,g('k',f('M32 21C28.500 18 29.500 14.500 32.500 11C32.500 14 36 15.500 34.800 19C34.300 20.500 33.200 21 32 21Z',c)+`<path d="M32 20C30.500 18 31.500 16.500 32.500 15C33 17 34 18 33.200 19.500Z" fill="#ffe36b"/>`)))+dot('#ffe36b',1.6),
  eye:c=>l('M12 32C18 22 25 19 32 19C39 19 46 22 52 32C46 42 39 45 32 45C25 45 18 42 12 32Z',c,2.2,'stroke-linejoin="round"')+g('e',f('M32 20.500C35 27 35 37 32 43.500C29 37 29 27 32 20.500Z',c))+`<circle cx="32" cy="32" r="1.300" fill="#171b22"/>`,
  rainbow:()=>g('s2',turn(6,'').length?Array.from({length:12},(_,i)=>`<path d="${arc(14,i*30,i*30+31)}" fill="none" stroke="hsl(${i*30} 100% 62%)" stroke-width="3.200"/>`).join('')+`<path d="${arc(16.6,0,359.9)}${arc(11.4,0,359.9)}" fill="none" stroke="#000" stroke-opacity=".55" stroke-width="1.200"/>`:'')+dot('#fff',2)};
 const css=document.createElement('style');css.textContent=`
.am{display:block;overflow:visible;pointer-events:none;--s:0}.am g[class]{transform-box:view-box;transform-origin:32px 32px}.am g.u,.am g.u2{transform-box:fill-box;transform-origin:center}
.am .u{transform:translateY(calc(var(--s)*-1px))}.am .u2{transform:translate(calc(var(--s)*-.7px),calc(var(--s)*-.7px))}.am :is(.z,.b){transform:scale(calc(1 + var(--s)*.03))}.am .d{transform:translateY(calc(var(--s)*.6px))}.am .k{transform:scale(calc(1 + var(--s)*.035))}.am .e{transform:scaleX(calc(1 + var(--s)*.14))}
.am .s{animation:amsp 3.2s linear infinite}.am .s2{animation:amsp 14s linear infinite}.am .p{animation:ampu 1.6s ease-in-out infinite}.am .t{animation:amtw 1.8s ease-in-out infinite}.am .r{animation:amtw 2.4s ease-in-out infinite}@keyframes amsp{to{transform:rotate(1turn)}}@keyframes ampu{50%{transform:scale(1.35);opacity:.6}}@keyframes amtw{50%{opacity:.35}}
#cr:has(.am){width:58px;height:58px}#cr .am{width:58px;height:58px}#cr.hit .am{animation:amhit .16s ease-out}#cr.hd .am{animation:amhd .26s ease-out}@keyframes amhit{40%{transform:scale(1.22)}}@keyframes amhd{35%{transform:scale(1.4) rotate(8deg)}}
#shop #list i>.am{width:62px;height:62px;transform:scale(1.4)}#ap:has(.am){overflow:hidden}#ap .am{width:150px;height:150px;animation:none}#ap .am.demo{--s:var(--ds,0)}.gitem i>.am{width:1.5em;height:1.5em;margin:auto}#passp i>.am{width:1.5em;height:1.5em}
@media(max-height:520px){#ap .am{width:112px;height:112px}#shop #list i>.am{width:50px;height:50px}}@media(prefers-reduced-motion:reduce){.am *,#cr .am{animation:none!important}}`;document.head.append(css);
 const has=id=>!!P[id];
 function el_(id,demo){const a=pick_(AIMS,id),s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 64 64');s.setAttribute('aria-hidden','true');s.setAttribute('class','am'+(demo?' demo':''));s.innerHTML=(P[a[0]]||P.plus)(a[4]);return s}
 let cur=null,s=0,shown=-1;const cr=document.getElementById('cr');
 function use(){cur=el_(save.aim);shown=-1;cr.replaceChildren(cur)}
 // how far it is open: the view kick, steps and jumps
 function tick(dt){if(!cur||scope)return;const to=Math.min(13,kick*62+Math.min(1,(me.sp||0)/190)*(me.c?1.5:3.5)+(me.vz?4:0));s+=(to-s)*Math.min(1,dt*(to>s?30:11));if(Math.abs(s-shown)>.25||s<.2&&shown>.2){shown=s;cur.style.setProperty('--s',s.toFixed(1))}}
 function hit(head){cr.classList.remove('hit','hd');void cr.offsetWidth;cr.classList.add(head?'hd':'hit')}
 // the shop shows how it opens when shooting
 setInterval(()=>{const d=document.querySelector('#ap .demo');if(!d||document.getElementById('shop').hidden)return;const t=performance.now()/1000%2.4,k=t<.9?Math.exp(-((t%.3)*9))*8:0;d.style.setProperty('--ds',k.toFixed(1))},40);
 const A={el:el_,use,tick,hit,has};AIM=A;use();if(!document.getElementById('shop').hidden)shop();return A})();
