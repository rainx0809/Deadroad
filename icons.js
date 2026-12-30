/* Deadroad's own icon set. Text such as "🔒 상점" stays in the code; every known symbol that reaches
   the page is swapped for a drawing from here, so no device falls back to its system emoji. */
GI=(()=>{
 const Y='#ffc21a',O='#f0892b',R='#ee4035',D='#171b22',W='#fff',S='#aeb9c9',S2='#6f7c90',B='#4db8ff',G='#62d26f',P='#b06bff',K='#ff86b8',F='#ffd9b3',CR='#fff1cf';
 const p=(d,f='none',x='')=>`<path d="${d}" fill="${f}" ${x}/>`,c=(x,y,r,f,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`,N='stroke="none"',w=n=>`stroke-width="${n}"`,l=(d,col,n)=>p(d,'none',`stroke="${col}" stroke-width="${n}"`),shine=d=>p(d,'#ffffff90',N);
 // the mascot: a worker's face under a hard hat, reused by the face emotes
 const face=(inner,hat=Y)=>c(24,28,15,F)+inner+'<g transform="translate(0 -4.500)">'+p('M7 23q0-18 17-18t17 18z',hat)+p('M4 23.500q20-6 40 0q1 4-3 4-17-4.500-34 0-4 0-3-4z',hat)+p('M20 6q4-2 8 0l1 14h-10z','#ffffff70',N)+c(24,15,3.6,CR)+'</g>';
 const eyes=(y=30)=>c(18,y,2.3,D,N)+c(30,y,2.3,D,N),cheek=p('M12 35h4M32 35h4','none',`stroke="${K}" stroke-width="3"`);
 const flame=p('M25 3q2 8 9 14 7 7 5 15-3 13-15 13T9 32q-1-8 6-14 1 5 4 6 1-13 6-21z',R)+p('M25 19q1 5 5 8 4 5 1 10-3 5-7 5t-8-5q-2-6 3-9 1 3 3 3 0-7 3-12z',Y)+p('M24 31q4 4 2 8-2 2-4 0-3-4 2-8z',CR,N);
 const crown=p('M6 37L4 14l11 9 9-16 9 16 11-9-2 23z',Y)+p('M6 37h36v6H6z',O)+c(24,30,3.4,R)+c(13,31,2.4,B)+c(35,31,2.4,B)+c(4.5,13,2.6,CR)+c(24,6.500,2.6,CR)+c(43.500,13,2.6,CR);
 const burst=f=>p('M24 2l5 11 10-6-3 11 10 3-9 7 6 10-11-2-2 11-7-8-8 7-1-11-11 1 6-9-8-7 11-2-2-11 9 6z',f);
 const skull=p('M24 4q18 0 18 18 0 8-6 11v8q0 3-3 3H15q-3 0-3-3v-8q-6-3-6-11Q6 4 24 4z','#f2f4f8')+p('M11 23q1-6 7-5t4 7-7 4-4-6zM37 23q-1-6-7-5t-4 7 7 4 4-6z',D,N)+c(16.500,23.500,1.8,R,N)+c(31.500,23.500,1.8,R,N)+p('M24 28l3 5h-6z',D,N)+l('M19 37v6M24 37v6M29 37v6',D,2);
 const bolt=(f=Y)=>p('M28 2L9 27h12l-4 19 22-27H26z',f)+p('M27 8L16 23h8z','#ffffff80',N);
 const gun=p('M3 14h33l3 4h6v5h-8l-2 4H24l-3 5h-4l-4 12H4l4-15-5-3z',S2)+p('M7 17h22v3H7z',Y,N)+p('M39 14h4v4h-4z',D)+l('M23 27q0 5-4 5',D,2.4);
 const shield=p('M24 3l17 6v13q0 15-17 23Q7 37 7 22V9z',B)+p('M24 8l12 4.500V22q0 10-12 17z','#ffffff50',N);
 const lock=l('M15 22v-6q0-9 9-9t9 9v6',S,5)+l('M15 22v-6q0-9 9-9t9 9v6',D,1.2)+p('M9 21h30v22H9z',Y)+c(24,30,3.6,D,N)+p('M22.500 31h3l1.500 7h-6z',D,N);
 const target=c(24,24,19,W)+c(24,24,13,R)+c(24,24,7,W)+c(24,24,2.8,R,N)+l('M24 1v9M24 38v9M1 24h9M38 24h9',Y,4);
 const drop=p('M24 3q15 18 15 27 0 15-15 15T9 30Q9 21 24 3z',R)+shine('M16 26q-3 7 3 11-8-1-7-8z');
 const mono=(d,x='')=>`<path d="${d}" fill="currentColor" stroke="none" ${x}/>`,ml=(d,n=5)=>`<path d="${d}" fill="none" stroke="currentColor" stroke-width="${n}"/>`;
 const I={
  // buttons and labels
  '💬':p('M5 7h38v26H24l-11 10V33H5z',Y)+c(15,20,3,D,N)+c(24,20,3,D,N)+c(33,20,3,D,N),
  '😀':face(eyes()+p('M16 34q8 3 16 0-1 7-8 7t-8-7z',W)+cheek),
  '⚡':bolt(),'🎯':target,'🔫':gun,'🎁':p('M5 15h38v10H5z',R)+p('M8 25h32v19H8z','#d42f2a')+p('M20 15h8v29h-8z',Y)+p('M24 15Q10 15 12 8t12 7Q34 1 36 8t-12 7z',Y),
  '👕':p('M16 5q8 6 16 0l13 8-5 11-6-3v23H14V21l-6 3L3 13z',B)+p('M14 27h20v5H14z',Y,N)+l('M16 5q8 9 16 0',D,2.2),
  '🎀':p('M22 22Q12 8 5 12q-3 10 1 21 8 3 17-6z',R)+p('M26 22q10-14 17-10 3 10-1 21-8 3-17-6z',R)+p('M21 27l-7 16 7-2 3 5 3-5 7 2-7-16z','#c9243c')+c(24,24,5.500,Y),
  '🙇':p('M5 42q0-15 17-17h12q9 2 9 17z','#2f58c8')+p('M27 27h9l5 15H29z',Y)+c(17,22,11,F)+p('M6 21Q5 9 18 9t12 13q-6-6-14-5-7 0-10 4z','#2a2430')+l('M10 26q2 2 4 0M18 26q2 2 4 0',D,2)+p('M14 31q3 2 5 0',R)+p('M18 40q-3-6 4-6h9q5 0 4 6z',W)+p('M3 43h42',"none",'stroke-width="3"'),
  '🐑':c(24,20,13,CR)+c(12,24,8,W)+c(36,24,8,W)+c(16,12,7.500,W)+c(32,12,7.500,W)+c(24,8,7,W)+p('M10 27q-8 0-8 6 6 3 11-1zM38 27q8 0 8 6-6 3-11-1z',F)+p('M24 17q12 0 12 13 0 15-12 15T12 30q0-13 12-13z',F)+c(18.500,29,2.400,D,N)+c(29.500,29,2.400,D,N)+cheek+p('M21 35h6q0 3-3 3t-3-3z',R)+l('M24 38v2',D,2),
  '🍲':p('M4 23h40q0 20-20 20T4 23z',W)+p('M17 43h14v3H17z',B)+l('M8 32q16 7 32 0',B,2.600)+p('M4 23q0-6 20-6t20 6-20 6-20-6z',CR)+p('M11 22q0-3 5-3t5 3-5 3-5-3zM22 24q0-3 5-3t5 3-5 3-5-3zM28 20q0-3 5-3t5 3-5 2.500-5-2.500z',W,w(1.800))+p('M19 18l7 1-1 3-7-1z',Y,w(1.500))+p('M33 23l5 1-1 2-5-1z',G,w(1.500))+l('M17 13q-3-4 0-8M25 12q-3-4 0-8M33 13q-3-4 0-8',S,2.400),
  '🧧':p('M14 16Q3 26 6 37q3 9 18 9t18-9q3-11-8-21z',R)+p('M13 15L8 5l9 3 7-6 7 6 9-3-5 10z',R)+p('M12 14h24v5H12z',Y)+c(24,32,8.500,Y)+p('M20 28h8M24 28v8M20 32h8M19 36h10','none','stroke="#c9243c" stroke-width="2.400"'),
  '💇':p('M9 5h9v38q-9 0-9-9z',K)+p('M18 5h9v31q0 7-9 7z',P)+l('M13.500 11v24M22.500 11v22',W,1.8)+p('M31 6h8q4 0 4 4v28q0 4-4 4h-2V35h-6v-4h6v-4h-6v-4h6v-4h-6v-4h6v-4h-6z',Y),
  '🎩':p('M7 32q0-24 17-24t17 24z',Y)+p('M3 32h42q0 7-6 7H9q-6 0-6-7z',O)+p('M20 9q4-2 8 0v19h-8z',CR,N)+l('M13 28q0-9 4-13',W,2.4),
  '💥':burst(O)+burst(Y).replace('/>',' transform="translate(9.600 9.600) scale(.6)"/>')+c(24,24,4.500,W,N),
  '📜':p('M9 5h26v31q0 7 6 7H15q-6 0-6-7z',CR)+p('M22 43q-4-1-4-7h27q0 7-6 7z',O)+l('M15 13h14M15 20h14M15 27h9',S2,3),
  '🪪':p('M3 9h42v31H3z',S)+p('M3 9h42v7H3z',Y)+c(15,25,4.500,F)+p('M7 36q0-7 8-7t8 7z',B)+l('M28 24h12M28 31h9',D,3),
  '🔒':lock,'🪙':c(24,24,20,Y)+c(24,24,14.500,O)+p('M24 13l9 11-9 11-9-11z',CR),'👑':crown,
  '🟢':c(24,24,14,G)+c(20,19,4,'#ffffff90',N),'⚪':c(24,24,14,S2)+c(24,24,6,D,N),
  // abilities
  '🔩':p('M15 20q0-13 9-18 9 5 9 18z',O)+p('M15 20h18v20H15z',Y)+p('M12 40h24v5H12z',O)+p('M19 21h4v18h-4z','#ffffff80',N),
  '📦':p('M13 3h20l3 42H10z',S2)+p('M16 9h14v6H16zM16 19h15v6H16zM15 29h16v6H15z',Y),
  '🔄':l('M39 17A17 17 0 0 0 8 19M9 31a17 17 0 0 0 31-2',D,9)+l('M39 17A17 17 0 0 0 8 19M9 31a17 17 0 0 0 31-2',G,5)+p('M44 6v15H29zM4 42V27h15z',G),
  '👟':p('M6 9h14l3 14 18 6q4 2 4 9H6z',B)+p('M4 36h42v7H4z',W)+l('M19 17l6-2M21 23l6-3',W,3)+l('M1 15h8M0 23h8M1 30h7',Y,3),
  '🛡':shield,'🛡️':shield,
  '💚':p('M24 43Q3 29 4 16 6 5 15 5q6 0 9 6 3-6 9-6 9 0 11 11 1 13-20 27z',G)+p('M21 15h6v6h6v6h-6v6h-6v-6h-6v-6h6z',W),
  '🧲':p('M6 5h12v20q0 6 6 6t6-6V5h12v20q0 19-18 19T6 25z',R)+p('M6 5h12v9H6zM30 5h12v9H30z',W)+l('M24 4v8M21 17l3 5 3-5',B,3),
  '🩸':drop,
  '🪽':p('M4 8q8 5 22 3t18 2q0 9-7 11 1 7-7 8-1 7-9 6-1 5-8 6Q3 31 4 8z',W)+l('M12 17q12 3 24 7M13 25q8 3 16 7M15 33q3 3 7 5',S,2.6),
  '🎱':p('M37 2h9v44h-9z',S2)+l('M4 10l30 13L12 40',Y,4)+p('M4 43l4-13 9 11z',Y)+c(5,10,4,R),
  '🧨':p('M12 24q0-9 12-9t12 9v9q0 12-12 12T12 33z','#5f8a3a')+l('M13 29h22M20 17v26M28 17v26',D,2)+p('M18 7h12v9H18z',S)+p('M30 7q11 1 9 17l-4-1q1-9-5-10z',S2)+c(13,9,5,'none',`stroke="${Y}" stroke-width="3"`),
  '👁':p('M2 24Q24-2 46 24 24 50 2 24z',W)+c(24,24,10,P)+c(24,24,5,D,N)+c(27,20.500,2.4,W,N),
  '🔥':flame,
  '🌩️':p('M12 26Q3 26 4 18t10-7Q17 3 26 4t11 8q8 1 7 8t-9 6z',S)+p('M25 18l-10 14h7l-3 13 14-17h-8l4-10z',Y),
  '🛸':l('M10 12L18 21M38 12L30 21M10 38l8-8M38 38l-8-8',D,4)+[[9,11],[39,11],[9,39],[39,39]].map(a=>c(a[0],a[1],7,B)+c(a[0],a[1],2,W,N)).join('')+p('M15 17h18v16H15z',S2)+c(24,25,5,R)+c(22.500,23.500,1.6,W,N),
  '🐦‍🔥':p('M24 14Q14 4 2 7q1 14 11 19-4 4-7 4 5 7 14 5l4 11 4-11q9 2 14-5-3 0-7-4Q45 21 46 7 34 4 24 14z',O)+p('M24 9l5 6-1 13-4 9-4-9-1-13z',Y)+c(24,17,2,D,N)+p('M24 20l2 4h-4z',R,N),
  '🔱':[[11,'M11 7'],[24,''],[37,'']].map(([x],i)=>p(`M${x-5} ${i==1?16:22}q0-9 5-13 5 4 5 13v${i==1?20:14}h-10z`,Y)+p(`M${x-5} ${i==1?29:32}h10v${i==1?9:6}h-10z`,O)).join('')+l('M11 45v-3M24 45v-3M37 45v-3',R,4),
  '⏳':p('M11 5h26q0 14-10 19 10 5 10 19H11q0-14 10-19Q11 19 11 5z','#cfeaff')+p('M15 14h18q-3 6-9 9-6-3-9-9zM14 41q1-6 10-9 9 3 10 9z',Y,N)+p('M7 2h34v6H7zM7 41h34v6H7z',O),
  // emotes
  '👋':face(eyes()+p('M17 34q7 3 14 0-1 6-7 6t-7-6z',W))+[D,Y].map((q,i)=>`<path d="M35 35l-3-9M38 34l-1-12M41.500 34l1.500-11M44 36l3-7M34 40l-5-4" fill="none" stroke="${q}" stroke-width="${i?3.4:7}"/>`+c(39.500,38.500,i?5.600:7.400,q,N)).join(''),
  '👍':p('M4 23h11v21H4z',B)+p('M15 24l9-20q7 0 5 8l-2 7h13q5 1 4 6l-4 15q-1 4-6 4H21l-6-3z',Y)+l('M31 27h11M30 33h10',D,2)+shine('M22 11l-4 11h3z'),
  '😂':face(l('M13 31q4-6 8 0M27 31q4-6 8 0',D,3)+p('M15 34q9 2 18 0-1 9-9 9t-9-9z',D)+p('M18 40q6-4 12 0-6 5-12 0z',R,N))+p('M8 30q-6 6-3 10 4 3 6-1zM40 30q6 6 3 10-4 3-6-1z',B),
  '❤️':p('M24 44Q2 29 4 15 6 4 15 4q6 0 9 6 3-6 9-6 9 0 11 11 2 14-20 29z',R)+shine('M9 17q0-8 7-9-3 4-3 9z'),
  '😎':face(p('M11 26h12v4q-1 5-6 5t-6-5zM25 26h12v4q0 5-6 5t-6-5z',D)+l('M9 26h30',D,3)+l('M14.500 28.500l3 3M28.500 28.500l3 3',B,2.2)+l('M18 38.500q7 3 11-2',D,2.8)),
  '😭':face(l('M13 29q4 4 8 0M27 29q4 4 8 0',D,3)+p('M17 42q1-7 7-7t7 7z',D))+p('M12 32h6v13h-6zM30 32h6v13h-6z',B),
  '🎉':p('M4 45l11-29 17 17z',Y)+l('M10 31l8 8M13 22l13 14',R,3.4)+p('M22 3l4 5-5 3zM41 24l4 5-6 1zM33 4l6-1-1 6z',B)+c(29,14,3.4,K)+c(43,15,2.8,G)+l('M22 24q0-8 8-4t7-6M29 27q6-4 8 2',R,3),
  '💀':skull,
  '🤡':c(8,24,8,R)+c(40,24,8,R)+c(24,26,16,W)+p('M16 15l8-14 8 14z',P)+c(24,2.500,2.6,Y)+p('M15 22l3-4 3 4-3 7zM27 22l3-4 3 4-3 7z',B,N)+eyes(24)+c(24,28,4.500,R)+p('M13 33q11 5 22 0-2 9-11 9t-11-9z',R)+p('M17 36q7 3 14 0-3 4-7 4t-7-4z',W,N),
  '🐔':p('M15 11q-3-9 4-7 4-6 7 0 7-3 6 6z',R)+p('M24 8q14 0 14 17v14q-14 10-28 0V25Q10 8 24 8z',W)+eyes(21)+p('M18 25h12l-6 8z',O)+p('M21 33q3 9 6 0z',R)+l('M10 14l-5 4M38 14l5 4',B,3),
  '👻':p('M7 44V22Q7 4 24 4t17 18v22l-6-5-5 5-6-5-6 5-5-5z','#e9ecff')+p('M14 19h6v8h-6zM28 19h6v8h-6z',D,N)+p('M20 31h8q0 6-4 6t-4-6z',P,N)+shine('M12 19q1-9 8-11-4 5-5 11z'),
  // one-colour marks that follow the text colour
  '✔':ml('M7 26l11 11L41 11',7),'✕':ml('M10 10l28 28M38 10L10 38',7),'←':ml('M42 24H8M22 9L7 24l15 15',6),'→':ml('M6 24h34M26 9l15 15-15 15',6),'▶':mono('M12 5l28 19-28 19z'),'▸':mono('M15 9l20 15-20 15z'),
  '★':mono('M24 3l6.500 14 15 2-11 10.500L37.500 45 24 37.500 10.500 45l3-15.500L2.500 19l15-2z'),'✦':mono('M24 2q3 19 22 22-19 3-22 22-3-19-22-22 19-3 22-22z'),'✹':mono('M24 2l5 11 10-6-3 11 10 3-9 7 6 10-11-2-2 11-7-8-8 7-1-11-11 1 6-9-8-7 11-2-2-11 9 6z'),
  '◯':'<circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" stroke-width="5"/>','◎':'<circle cx="24" cy="24" r="17" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="24" cy="24" r="4" fill="currentColor" stroke="none"/>','✛':ml('M24 3v15M24 30v15M3 24h15M30 24h15',6),
  '♥':mono('M24 43Q3 29 4 16 6 5 15 5q6 0 9 6 3-6 9-6 9 0 11 11 1 13-20 27z'),'☠':mono('M24 3q18 0 18 18 0 8-6 11v8q0 4-4 4H16q-4 0-4-4v-8q-6-3-6-11Q6 3 24 3zM11 23q0 6 6 6t6-6-6-5-6 5zm26 0q0-5-6-5t-6 5 6 6 6-6zM24 29l-3 6h6z','fill-rule="evenodd"')};
 I['👁️']=I['👁'];I['❤']=I['❤️'];I['✓']=I['✔'];
 const keys=Object.keys(I).sort((a,b)=>b.length-a.length),re=new RegExp('('+keys.join('|')+')\\uFE0F?'),reg=new RegExp(re.source,'g');
 const svg=k=>`<svg class="gi" viewBox="-1 -1 50 50" aria-hidden="true"><g stroke="${D}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${I[k]}</g></svg>`;
 const tpl={};function node(k){if(!tpl[k]){const t=document.createElement('template');t.innerHTML=svg(k);tpl[k]=t.content.firstChild}return tpl[k].cloneNode(true)}
 // what players type themselves is left as typed
 const skip=n=>{const e=n.parentElement;return !e||/^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(e.tagName)||e.closest('svg')||e.closest('#clog')&&!e.closest('.emo')};
 function swap(t){const s=t.data;if(!re.test(s)||skip(t))return;const f=document.createDocumentFragment();let last=0;s.replace(reg,(m,k,i)=>{if(i>last)f.append(s.slice(last,i));f.append(node(k));last=i+m.length});if(last<s.length)f.append(s.slice(last));t.replaceWith(f)}
 function scan(n){if(n.nodeType==3)return swap(n);if(n.nodeType!=1)return;const w_=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),a=[];while(w_.nextNode())a.push(w_.currentNode);a.forEach(swap)}
 scan(document.body);new MutationObserver(l=>{for(const m of l)if(m.type=='characterData')swap(m.target);else m.addedNodes.forEach(scan)}).observe(document.body,{childList:true,subtree:true,characterData:true});
 // bitmap copies for the emotes that float over heads in 3D
 const im={};const img=k=>im[k]||(im[k]=Object.assign(new Image(128,128),{src:'data:image/svg+xml;utf8,'+encodeURIComponent(svg(k).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" '))}));
 for(const e of EMOS)if(I[e[1]])img(e[1]);
 return{has:k=>!!I[k],img,svg,keys}})();
