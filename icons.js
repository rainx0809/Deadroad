/* Deadroad's own icon set. Text such as "🔒 상점" stays in the code; every known symbol that reaches
   the page is swapped for a drawing from here, so no device falls back to its system emoji. */
GI=(()=>{
 const Y='#ffc21a',O='#f0892b',R='#ee4035',D='#171b22',W='#fff',S='#aeb9c9',S2='#6f7c90',B='#4db8ff',G='#62d26f',P='#b06bff',K='#ff86b8',F='#ffd9b3',CR='#fff1cf';
 const p=(d,f='none',x='')=>`<path d="${d}" fill="${f}" ${x}/>`,c=(x,y,r,f,e='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`,N='stroke="none"',w=n=>`stroke-width="${n}"`,l=(d,col,n)=>p(d,'none',`stroke="${col}" stroke-width="${n}"`),shine=d=>p(d,'#ffffff90',N);
 // the mascot: a face under a baseball cap, reused by the face emotes
 const face=(inner,hat=Y,skin=F)=>c(24,28,15,skin)+inner+'<g transform="translate(0 -4.500)">'+p('M9 24q-1-18 15-18t15 18z',hat)+p('M8 23q17-5 30 0 8 1 8 5-19-4-37-1-2-1-1-4z',D)+p('M24 7q-8 5-9 14M24 7q8 5 9 14','none','stroke="#0003" stroke-width="1.500"')+p('M22.500 11h3l.6 7h-4.200z',W,N)+c(24,5.500,1.800,D)+'</g>';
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
 // a part that moves on its own when the icon is shown large; see PARTS below
 const mv=(k,q)=>`<g class="p-${k}">${q}</g>`;
 // helpers for the second batch: outlined strokes, hearts, a gloved hand and block letters (drawn as strokes, so they need no font)
 const ol=(d,col,n)=>l(d,D,n+4)+l(d,col,n),at=(x,y,s,q,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${q}</g>`,heart='M0 8Q-10 1-9-5-7-10 0-5 7-10 9-5 10 1 0 8z',star='M0-9l3 6 6 1-4.500 4.500 1 6.500L0 6l-5.500 3 1-6.500L-9-2l6-1z',spark='M0-8q1 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8z',glove=(f=Y)=>p('M-7 11V-3q0-9 7-9t7 9v14z',f)+p('M7 5l5-7q4 0 3 4L8 11z',f)+l('M-2.500-4v-6M2.500-4v-6',D,1.6);
 const shut=l('M13 31q4-5 8 0M27 31q4-5 8 0',D,3),mad=l('M12 25l9 4M36 25l-9 4',D,3.2),laugh=p('M15 34q9 2 18 0-1 9-9 9t-9-9z',D)+p('M18 40q6-4 12 0-6 5-12 0z',R,N),thumb=p('M4 23h11v21H4z',B)+p('M15 24l9-20q7 0 5 8l-2 7h13q5 1 4 6l-4 15q-1 4-6 4H21l-6-3z',Y)+l('M31 27h11M30 33h10',D,2);
 const mono=(d,x='')=>`<path d="${d}" fill="currentColor" stroke="none" ${x}/>`,ml=(d,n=5)=>`<path d="${d}" fill="none" stroke="currentColor" stroke-width="${n}"/>`;
 const I={
  // buttons and labels
  '🏁':l('M10 4v41',S,4)+p('M12 6h30v22H12z',W)+p('M12 6h7.500v7.300H12zM27 6h7.500v7.300H27zM19.500 13.300H27v7.400h-7.500zM34.500 13.300H42v7.400h-7.500zM12 20.700h7.500V28H12zM27 20.700h7.500V28H27z',D,N),'🏍':c(11,34,8,D)+c(11,34,3.4,S,N)+c(37,34,8,D)+c(37,34,3.4,S,N)+p('M9 25l8-8h8l4 5h6l4 7-6 1-5 6H19l-3-7z',R)+p('M14 15h13v5H16z',D)+l('M30 21l3-9h5',S,3)+c(38,20,2.600,Y),'🐲':p('M9 17h30v20l-6 6H15l-6-6z','#5b6470')+p('M13 12h22v8H13z','#b04a1c')+p('M3 20h7v14H3zM38 20h7v14h-7z','#e2a520')+c(24,31,7.500,'#ff7a1a')+c(24,31,3.600,'#ffe08a',N)+p('M17 14.500h14v3H17z','#ffd36a',N)+l('M16 11V4M32 11V4',S,3),'🧟':c(24,25,17,'#8fcf66')+p('M8 20Q9 5 24 5t16 15l-6-4-4 4-6-5-5 5-5-4z','#3b4a30')+c(17,26,4.4,W)+c(31,26,4.4,W)+c(18,27,1.7,D,N)+c(30,27,1.7,D,N)+p('M15 35h18v4H15z',D)+p('M18 35h3v2.600h-3zM27 36.500h3V39h-3z',W,N),'🚩':l('M12 4v41',S,4)+p('M14 6q8-4 14 0t14 0v18q-8 4-14 0t-14 0z',R),
  '💬':p('M5 7h38v26H24l-11 10V33H5z',Y)+c(15,20,3,D,N)+c(24,20,3,D,N)+c(33,20,3,D,N),
  '😀':face(eyes()+p('M16 34q8 3 16 0-1 7-8 7t-8-7z',W)+cheek),
  '⚡':bolt(),'🎯':target,'🔪':p('M27 24L40 5q5 10-6 24z','#dfe7f1')+p('M27 24l4 3-13 18-5-4z','#4a5568')+p('M24 23l3 5L9 39l-4-5z','#6b778c')+c(27,26,3,Y),'🔫':gun,'🎁':p('M5 15h38v10H5z',R)+p('M8 25h32v19H8z','#d42f2a')+p('M20 15h8v29h-8z',Y)+p('M24 15Q10 15 12 8t12 7Q34 1 36 8t-12 7z',Y),
  '👕':p('M16 5q8 6 16 0l13 8-5 11-6-3v23H14V21l-6 3L3 13z',B)+p('M14 27h20v5H14z',Y,N)+l('M16 5q8 9 16 0',D,2.2),
  '🎀':p('M22 22Q12 8 5 12q-3 10 1 21 8 3 17-6z',R)+p('M26 22q10-14 17-10 3 10-1 21-8 3-17-6z',R)+p('M21 27l-7 16 7-2 3 5 3-5 7 2-7-16z','#c9243c')+c(24,24,5.500,Y),
  '🙇':p('M5 42q0-15 17-17h12q9 2 9 17z','#2f58c8')+p('M27 27h9l5 15H29z',Y)+c(17,22,11,F)+p('M6 21Q5 9 18 9t12 13q-6-6-14-5-7 0-10 4z','#2a2430')+l('M10 26q2 2 4 0M18 26q2 2 4 0',D,2)+p('M14 31q3 2 5 0',R)+p('M18 40q-3-6 4-6h9q5 0 4 6z',W)+p('M3 43h42',"none",'stroke-width="3"'),
  '🐑':c(24,20,13,CR)+c(12,24,8,W)+c(36,24,8,W)+c(16,12,7.500,W)+c(32,12,7.500,W)+c(24,8,7,W)+p('M10 27q-8 0-8 6 6 3 11-1zM38 27q8 0 8 6-6 3-11-1z',F)+p('M24 17q12 0 12 13 0 15-12 15T12 30q0-13 12-13z',F)+c(18.500,29,2.400,D,N)+c(29.500,29,2.400,D,N)+cheek+p('M21 35h6q0 3-3 3t-3-3z',R)+l('M24 38v2',D,2),
  '🍲':p('M4 23h40q0 20-20 20T4 23z',W)+p('M17 43h14v3H17z',B)+l('M8 32q16 7 32 0',B,2.600)+p('M4 23q0-6 20-6t20 6-20 6-20-6z',CR)+p('M11 22q0-3 5-3t5 3-5 3-5-3zM22 24q0-3 5-3t5 3-5 3-5-3zM28 20q0-3 5-3t5 3-5 2.500-5-2.500z',W,w(1.800))+p('M19 18l7 1-1 3-7-1z',Y,w(1.500))+p('M33 23l5 1-1 2-5-1z',G,w(1.500))+mv('rise',l('M17 13q-3-4 0-8M25 12q-3-4 0-8M33 13q-3-4 0-8',S,2.400)),
  '🧧':p('M14 16Q3 26 6 37q3 9 18 9t18-9q3-11-8-21z',R)+p('M13 15L8 5l9 3 7-6 7 6 9-3-5 10z',R)+p('M12 14h24v5H12z',Y)+c(24,32,8.500,Y)+p('M20 28h8M24 28v8M20 32h8M19 36h10','none','stroke="#c9243c" stroke-width="2.400"'),
  '💇':p('M9 5h9v38q-9 0-9-9z',K)+p('M18 5h9v31q0 7-9 7z',P)+l('M13.500 11v24M22.500 11v22',W,1.8)+p('M31 6h8q4 0 4 4v28q0 4-4 4h-2V35h-6v-4h6v-4h-6v-4h6v-4h-6v-4h6v-4h-6z',Y),
  '🎩':p('M5 31Q4 10 21 10t17 21z',Y)+p('M4 30q17-4 32 0 10 1 10 7-20-5-41-2-2-2-1-5z',O)+l('M21 11q-8 7-8 18M21 11q8 7 8 18','#0003',1.6)+p('M19.500 15h3l.8 8h-4.600z',CR,N)+c(21,9.500,2,O),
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
  '👋':face(eyes()+p('M17 34q7 3 14 0-1 6-7 6t-7-6z',W))+mv('wave',[D,Y].map((q,i)=>`<path d="M35 35l-3-9M38 34l-1-12M41.500 34l1.500-11M44 36l3-7M34 40l-5-4" fill="none" stroke="${q}" stroke-width="${i?3.4:7}"/>`+c(39.500,38.500,i?5.600:7.400,q,N)).join('')),
  '👍':p('M4 23h11v21H4z',B)+p('M15 24l9-20q7 0 5 8l-2 7h13q5 1 4 6l-4 15q-1 4-6 4H21l-6-3z',Y)+l('M31 27h11M30 33h10',D,2)+shine('M22 11l-4 11h3z'),
  '😂':face(l('M13 31q4-6 8 0M27 31q4-6 8 0',D,3)+p('M15 34q9 2 18 0-1 9-9 9t-9-9z',D)+p('M18 40q6-4 12 0-6 5-12 0z',R,N))+mv('drip',p('M8 30q-6 6-3 10 4 3 6-1zM40 30q6 6 3 10-4 3-6-1z',B)),
  '❤️':p('M24 44Q2 29 4 15 6 4 15 4q6 0 9 6 3-6 9-6 9 0 11 11 2 14-20 29z',R)+shine('M9 17q0-8 7-9-3 4-3 9z'),
  '😎':face(p('M11 26h12v4q-1 5-6 5t-6-5zM25 26h12v4q0 5-6 5t-6-5z',D)+l('M9 26h30',D,3)+l('M14.500 28.500l3 3M28.500 28.500l3 3',B,2.2)+l('M18 38.500q7 3 11-2',D,2.8)),
  '😭':face(l('M13 29q4 4 8 0M27 29q4 4 8 0',D,3)+p('M17 42q1-7 7-7t7 7z',D))+mv('drip',p('M12 32h6v13h-6zM30 32h6v13h-6z',B)),
  '🎉':p('M4 45l11-29 17 17z',Y)+l('M10 31l8 8M13 22l13 14',R,3.4)+mv('beat',p('M22 3l4 5-5 3zM41 24l4 5-6 1zM33 4l6-1-1 6z',B)+c(29,14,3.4,K)+c(43,15,2.8,G))+l('M22 24q0-8 8-4t7-6M29 27q6-4 8 2',R,3),
  '💀':skull,
  '🤡':c(8,24,8,R)+c(40,24,8,R)+c(24,26,16,W)+p('M16 15l8-14 8 14z',P)+c(24,2.500,2.6,Y)+p('M15 22l3-4 3 4-3 7zM27 22l3-4 3 4-3 7z',B,N)+eyes(24)+c(24,28,4.500,R)+p('M13 33q11 5 22 0-2 9-11 9t-11-9z',R)+p('M17 36q7 3 14 0-3 4-7 4t-7-4z',W,N),
  '🐔':p('M15 11q-3-9 4-7 4-6 7 0 7-3 6 6z',R)+p('M24 8q14 0 14 17v14q-14 10-28 0V25Q10 8 24 8z',W)+eyes(21)+p('M18 25h12l-6 8z',O)+p('M21 33q3 9 6 0z',R)+l('M10 14l-5 4M38 14l5 4',B,3),
  '👻':p('M7 44V22Q7 4 24 4t17 18v22l-6-5-5 5-6-5-6 5-5-5z','#e9ecff')+p('M14 19h6v8h-6zM28 19h6v8h-6z',D,N)+p('M20 31h8q0 6-4 6t-4-6z',P,N)+shine('M12 19q1-9 8-11-4 5-5 11z'),
 '😡':face(mad+eyes(32)+l('M17 40q7-7 14 0',D,3),R,'#ff8f73')+mv('beat',c(4.500,20,4,W))+mv('beat',c(43.500,20,4,W)),
  '😱':face(c(17.500,30,4.600,W)+c(30.500,30,4.600,W)+c(17.500,30,1.700,D,N)+c(30.500,30,1.700,D,N)+p('M20 39q0-4 4-4t4 4-4 5-4-5z',D),Y,'#cfe0ff')+c(8.500,38,5.500,Y)+c(39.500,38,5.500,Y),
  '😴':face(l('M13 30q4 4 8 0M27 30q4 4 8 0',D,3)+c(24,38,2.600,D,N))+mv('beat',c(32,38,5.500,B)+c(30.500,36,1.400,W,N))+mv('rise',ol('M35 5h9l-9 10h9',W,3)),
  '😍':face(mv('beat',at(17,30,.62,p(heart,R)))+mv('beat',at(31,30,.62,p(heart,R)))+p('M17 37q7 2 14 0-1 6-7 6t-7-6z',D)+cheek)+mv('rise',at(43,12,.5,p(heart,K))),
  '😜':face(l('M13 28l7 3-7 3',D,3)+c(30,30,3.200,D,N)+l('M16 37q8 3 16 0',D,3)+mv('beat',p('M22 38h8v4q0 4-4 4t-4-4z',K)+l('M26 39v3',R,1.6))),
  '🤔':face(c(19,28,2.300,D,N)+c(31,28,2.300,D,N)+l('M27 23.500q4-2 8 1',D,2.6)+l('M19 36l9-1',D,3))+p('M8 47q-2-9 5-9l10-3q3 1 0 4l-5 2q3 6-3 6z',Y)+mv('rise',ol('M39 6q5-5 7 0 0 4-4 6v2M42 19v.200',W,3)),
  '😅':face(shut+p('M15 35h18q-1 8-9 8t-9-8z',W)+l('M16 38.500h16',D,1.6))+mv('drip',p('M41 20q6 8 1 11-6 0-5-5z',B)),
  '🫡':face(eyes(31)+l('M14 26h6M28 26h6',D,2.6)+l('M19 38h10',D,3))+ol('M46 43L46 34',B,6)+mv('wave',at(38,25,.72,glove(),-62)),
  '😵':face(l('M14 27l7 6M21 27l-7 6M27 27l7 6M34 27l-7 6',D,3)+l('M16 39q3-4 5 0t5 0 6 0',D,2.800))+mv('blink',at(5,13,.55,p(star,Y))+at(43,13,.55,p(star,Y)))+mv('blink2',at(24,4,.5,p(star,W))),
  '😈':p('M10 17Q1 13 4 2q6 3 13 8zM38 17q9-4 6-15-6 3-13 8z',R)+c(24,26,18,'#b98aff')+l('M12 19l9 4M36 19l-9 4',D,3.200)+eyes(26)+p('M13 32q11 4 22 0-2 10-11 10T13 32z',D)+p('M15 33l3 5 3-4zM33 33l-3 5-3-4z',W,N)+p('M19 40q5-3 10 0-5 3-10 0z',R,N),
  '🙏':face(l('M13 29q4 3 8 0M27 29q4 3 8 0M13 24l6-2M35 24l-6-2',D,2.600)+l('M21 35q3-2 6 0',D,2.600))+p('M23.500 30q-8 6-8 17h8zM24.500 30q8 6 8 17h-8z',Y),
  '👏':mv('left',at(16,29,1,glove(O),24))+mv('right',at(32,29,1,'<g transform="scale(-1 1)">'+glove()+'</g>',-24))+mv('blink2',ol('M24 3v7M12 5l3 6M36 5l-3 6',W,2.600)),
  '👎':`<g transform="translate(0 48) scale(1 -1)">${thumb.replace(B,R)}</g>`,
  '💯':at(24,22,1,ol('M-18-9l5-4v21M-3-13q6 0 6 10.500T-3 8-9-2.500-3-13zM13-13q6 0 6 10.500T13 8 7-2.500 13-13z',R,4.500),-8)+ol('M8 40l32-5M15 45l20-3',R,2.600),
  '💔':mv('left',p('M22 43Q2 29 4 15 6 4 15 4q5 0 8 4l-5 9 8 7-6 8z',R)+shine('M9 17q0-8 7-9-3 4-3 9z'))+mv('right',p('M27 43q19-14 17-28Q42 4 33 4q-4 0-6 3l-4 9 9 8-6 9z',R)),
  '🐱':p('M7 24L6 5l12 7zM41 24l1-19-12 7z',O)+p('M10 17l-1-7 6 4zM38 17l1-7-6 4z',K,N)+p('M24 10q19 0 19 18 0 16-19 16T5 28q0-18 19-18z',O)+p('M24 28q11 0 11 8 0 7-11 7t-11-7q0-8 11-8z',CR,N)+c(16,26,3,D,N)+c(32,26,3,D,N)+c(17,25,1,W,N)+c(33,25,1,W,N)+p('M21.500 31h5L24 34z',K)+l('M24 34q-1 4-5 3M24 34q1 4 5 3M9 31l-7-1M9 35l-6 2M39 31l7-1M39 35l6 2',D,2)+l('M20 12v5M24 11v7M28 12v5',D,2.200),
  '🐶':p('M24 6q17 0 17 20 0 18-17 18T7 26Q7 6 24 6z',CR)+p('M13 8Q2 7 3 22q1 11 7 10 4-10 3-24zM35 8q11-1 10 14-1 11-7 10-4-10-3-24z','#a8683a')+c(17,24,2.800,D,N)+c(31,24,2.800,D,N)+p('M20 29h8q0 5-4 5t-4-5z',D)+p('M21 37h6v5q0 3-3 3t-3-3z',K)+l('M24 34v3M24 37q-4 2-7-1M24 37q4 2 7-1',D,2),
  '🐢':p('M8 34h8v9H9zM28 34h8v9h-7z','#8fd36b')+p('M33 28q0-9 7-9 7 1 7 8t-9 9h-5z','#8fd36b')+p('M3 35Q3 11 20 11t17 24z',G)+p('M20 16l7 6-3 8h-8l-3-8z','#3fa552')+l('M20 16v-4M27 22l6-2M24 30l2 5M16 30l-2 5M13 22l-6-1',D,2)+p('M1 33h38v5H1z',Y)+c(41.500,25,1.800,D,N)+l('M42 31q2 0 3-1.500',D,1.800),
  '💩':p('M24 3q9 3 6 10 8 1 6 9 9 1 8 11 0 11-20 11T4 33q0-9 8-11-2-8 6-9 6-3 6-10z','#a8683a')+c(17,26,4.200,W)+c(31,26,4.200,W)+c(18,26.500,1.900,D,N)+c(30,26.500,1.900,D,N)+p('M15 34q9 3 18 0-2 7-9 7t-9-7z',W),
  '🍗':p('M28 28l10 9q5-1 6 3 0 3-4 3 0 4-3 4-4-1-3-6l-9-10z',W)+p('M20 3q17 0 16 15-1 9-8 13-9 5-17-1T4 17Q6 3 20 3z','#d9772b')+p('M11 13q3-6 10-6','none',`stroke="${CR}" stroke-width="3"`)+l('M14 24q6 4 12 1',D,2),
  '🚨':mv('blink',ol('M24 2v5M5 9l5 5M43 9l-5 5M1 25h6M47 25h-6',Y,2.800))+p('M12 36V25q0-13 12-13t12 13v11z',R)+p('M7 36h34v9H7z',S2)+c(24,26,5,CR)+shine('M15 25q0-8 6-9-3 4-3 9z'),
  '🆘':p('M7 6h34q5 0 5 5v26q0 5-5 5H7q-5 0-5-5V11q0-5 5-5z',R)+l('M15 17q-7-3-8 2 0 3 4 5t3 5-8 1M24 16q5 0 5 8t-5 8-5-8 5-8zM42 17q-7-3-8 2 0 3 4 5t3 5-8 1',W,3.400),
  '📍':p('M10 41q0-5 14-5t14 5-14 5-14-5z','#00000050',N)+p('M24 43Q8 26 8 17 9 3 24 3t16 14q0 9-16 26z',R)+c(24,17,7,W)+shine('M13 16q0-7 6-9-3 4-3 9z'),
  '🏳️':p('M7 3h5v43H7z','#a8683a')+p('M12 6q9-4 17 0t16 0v22q-8 4-16 0t-17 0z',W)+l('M22 13v3M34 13v3',D,3)+l('M23 23q5-4 10 0',D,2.600)+c(9.500,3.500,3,Y),
  // memes
  '6️⃣7️⃣':`<g class="m6">${at(12,39,.72,glove(),-90)+ol('M19 6q-10 1-12 13 0 8 7 8 6-1 6-6-1-6-6-6-6 0-7 5',R,4.500)}</g><g class="m7">${at(36,39,.72,'<g transform="scale(-1 1)">'+glove()+'</g>',90)+ol('M27 7h14q-7 9-8 20',B,4.500)}</g>`,
  '🇱':face(l('M12 27l8 2M36 27l-8 2',D,3)+c(18,32,2,D,N)+c(30,32,2,D,N)+p('M15 36q9 3 18-1-1 8-8 8t-10-7z',W)+l('M17 39.500q7 2 14-1',D,1.6),P)+c(24,10.500,6,P,N)+p('M16 1q5-3 9 0v13h11q5 4.500 0 9H18q-2 0-2-2z',R)+shine('M18.500 3h2v13h-2z'),
  '🇼':mv('hop','<g transform="translate(13 -1) scale(.46)">'+crown+'</g>')+ol('M5 19l8 24 11-19 11 19 8-24',Y,6.500),
  '🥱':face(l('M13 29h8M27 29h8',D,3.200)+l('M13 25q4-2 7 0M28 25q4-2 7 0',D,2)+p('M19 38q0-4 5-4t5 4-5 5-5-5z',D))+mv('hop',ol('M10 3H2v14h8M2 10h7',G,3.400))+mv('hop',ol('M37 3h9l-9 14h9',G,3.400)),
  '🤣':at(24,26,.86,'<g transform="translate(-24 -26)">'+face(l('M13 27l7 3-7 3M35 27l-7 3 7 3',D,3)+laugh)+'</g>',-24)+mv('blink',ol('M35 3h9v11M35 8.500h9M2 34h8v11M2 39.500h8',Y,2.600))+mv('blink2',ol('M37 34h8v11M37 39.500h8',Y,2.600)),
  '🇫':p('M8 3h32q5 0 5 5v32q0 5-5 5H8q-5 0-5-5V8q0-5 5-5z',S2)+mv('press',p('M10 5h28q4 0 4 4v24q0 4-4 4H10q-4 0-4-4V9q0-4 4-4z',CR)+l('M19 31V12h12M19 21h9',D,5)),
  '📺':l('M16 2l8 9 9-9',D,3)+p('M6 10h36q4 0 4 4v24q0 4-4 4H6q-4 0-4-4V14q0-4 4-4z',O)+p('M7 14h26v24H7z','#cfeaff')+c(39.500,19,2.800,CR)+c(39.500,27,2.800,CR)+l('M11 20l6 2M29 20l-6 2',D,2.600)+c(15,25,2,D,N)+c(25,25,2,D,N)+mv('beat',p('M15 30h10v3q0 4-5 4t-5-4z',K))+p('M10 42h6v4h-6zM32 42h6v4h-6z',D),
  '🤬':c(24,29,16,'#ff7a5c')+at(24,10,.62,'<g transform="translate(-24 -24)">'+crown+'</g>')+l('M12 25l9 4M36 25l-9 4',D,3.200)+eyes(31)+p('M15 37h18v6H15z',W)+l('M15 40h18M21 37v6M27 37v6',D,1.800)+mv('blink',ol('M40 14l1 5 5 1M46 11l-1 4',R,2)),
  '🍀':l('M24 26q2 12 10 19',D,7)+l('M24 26q2 12 10 19','#3fa552',3.400)+[0,90,180,270].map(r=>at(24,22,1,at(0,-10.500,1.080,p(heart,G)),r+45)).join('')+c(24,22,2.400,Y)+mv('blink',at(43,7,.6,p(spark,Y))),
  '🤷':p('M12 47q0-9 12-9t12 9z',B)+at(24,20,.84,'<g transform="translate(-24 -24)">'+face(l('M14 30h7M27 30h7',D,3)+l('M13 25l7-1M35 25l-7-1',D,2)+l('M19 37q5-3 10 0',D,2.800))+'</g>')+ol('M13 45L5 38M35 45l8-7',B,4)+at(5,32,.6,glove(),-50)+at(43,32,.6,'<g transform="scale(-1 1)">'+glove()+'</g>',50),
  '😏':face(p('M12 27l9 1v3q-5 3-9-1zM36 27l-9 1v3q5 3 9-1z',W)+c(18.500,30,1.800,D,N)+c(32,30,1.800,D,N)+l('M18 38q8 3 13-4',D,3)+cheek)+mv('blink',at(5,8,.65,p(spark,Y))+at(44,38,.65,p(spark,Y)))+mv('blink2',at(43,7,.42,p(spark,W))),
  // one-colour marks that follow the text colour
  '✔':ml('M7 26l11 11L41 11',7),'✕':ml('M10 10l28 28M38 10L10 38',7),'←':ml('M42 24H8M22 9L7 24l15 15',6),'→':ml('M6 24h34M26 9l15 15-15 15',6),'▶':mono('M12 5l28 19-28 19z'),'▸':mono('M15 9l20 15-20 15z'),
  '★':mono('M24 3l6.500 14 15 2-11 10.500L37.500 45 24 37.500 10.500 45l3-15.500L2.500 19l15-2z'),'✦':mono('M24 2q3 19 22 22-19 3-22 22-3-19-22-22 19-3 22-22z'),'✹':mono('M24 2l5 11 10-6-3 11 10 3-9 7 6 10-11-2-2 11-7-8-8 7-1-11-11 1 6-9-8-7 11-2-2-11 9 6z'),
  '◯':'<circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" stroke-width="5"/>','◎':'<circle cx="24" cy="24" r="17" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="24" cy="24" r="4" fill="currentColor" stroke="none"/>','✛':ml('M24 3v15M24 30v15M3 24h15M30 24h15',6),
  '♥':mono('M24 43Q3 29 4 16 6 5 15 5q6 0 9 6 3-6 9-6 9 0 11 11 1 13-20 27z'),'☠':mono('M24 3q18 0 18 18 0 8-6 11v8q0 4-4 4H16q-4 0-4-4v-8q-6-3-6-11Q6 3 24 3zM11 23q0 6 6 6t6-6-6-5-6 5zm26 0q0-5-6-5t-6 5 6 6 6-6zM24 29l-3 6h6z','fill-rule="evenodd"')};
 I['👁️']=I['👁'];I['❤']=I['❤️'];I['🏳']=I['🏳️'];I['✓']=I['✔'];
 /* Every emote moves. One function per motion gives [x, y, turn in degrees, width, height] at time t (0 to 1), in icon sizes with y down.
    The page's keyframes and the sprites over heads in a match are both made from it, so they move alike. */
 const S1=(t,k=1)=>Math.sin(t*Math.PI*2*k),hinge=d=>{const r=d*Math.PI/180;return[Math.sin(r)*.45,.45-Math.cos(r)*.45,d,1,1]};
 const MOTION={
  sway:[1.2,t=>hinge(S1(t)*13)],quick:[.55,t=>hinge(S1(t)*10)],
  jump:[.8,t=>{const h=Math.max(0,S1(t*.8)),q=t>.625?Math.sin((t-.625)/.375*Math.PI):0;return[0,-h*.2+q*.05,0,1+q*.12,1-q*.12]}],
  beat:[.9,t=>{const s=1+.17*Math.exp(-((t-.15)**2)/.006)+.11*Math.exp(-((t-.42)**2)/.006);return[0,0,0,s,s]}],
  shake:[.36,t=>[S1(t,2)*.045,S1(t,3)*.02,S1(t,2)*4,1,1]],
  laugh:[.5,t=>[0,-Math.abs(S1(t))*.07,S1(t)*9,1,1]],
  bow:[1.6,t=>{const b=t<.7?Math.sin(t/.7*Math.PI)**2:0;return[0,b*.13,b*10,1+b*.04,1-b*.16]}],
  nod:[1,t=>[0,Math.abs(S1(t))*.07,0,1,1-Math.abs(S1(t))*.05]],
  float:[2,t=>[S1(t)*.05,S1(t,2)*.05,S1(t)*6,1,1]],
  crawl:[3,t=>[-S1(t)*.11,-Math.abs(S1(t,6))*.02,S1(t,6)*2,1,1]],
  flick:[.6,t=>[0,-S1(t)*.02,S1(t,2)*3,1-S1(t)*.06,1+S1(t)*.08]],
  dizzy:[1.4,t=>[S1(t)*.07,Math.cos(t*Math.PI*2)*.05,S1(t)*13,1,1]],
  spin:[2.2,t=>{const e=Math.min(1,t/.45),k=1-(1-e)**3;return[0,-Math.sin(e*Math.PI)*.08,k*360,1,1]}],
  stamp:[1.2,t=>{const s=t<.16?1.45-t/.16*.45:t<.3?1-.08*Math.sin((t-.16)/.14*Math.PI):1;return[0,0,t<.16?-10*(1-t/.16):0,s,s]}],
  thumb:[1,t=>[0,-Math.max(0,S1(t))*.12,-Math.max(0,S1(t))*12,1,1]]},
 MOVES={quick:'👋 🏳️ 🎉',thumb:'👍',laugh:'😂 🤣 😜 🤡 😈',beat:'❤️ 😍 🧧 💔',sway:'😎 🤷 🐱 🍗 👑 6️⃣7️⃣ 😏 🫡',shake:'😭 😱 😡 🤬 🚨 😅 🐔',flick:'🔥',stamp:'💀 💯 🆘 🇱',float:'👻 😴 🤔',jump:'🐑 🐶 📍 🇼 🥱 💩 📺',bow:'🙇 🙏',nod:'👏 👎 🍲 🇫',crawl:'🐢',dizzy:'😵',spin:'🍀'},moveOf={};
 for(const k in MOVES)for(const e of MOVES[k].split(' '))moveOf[e]=k;
 const move=(k,t)=>{const m=MOTION[moveOf[k]||'jump'];return m[1](t/m[0]%1)};
 {const at_=':is(.bigemo,#ap,#epick,#msge,#msgb .mv,#clog .emo,#shop #list i,.gitem i)',big=':is(.bigemo,#ap,#msgb .mv)';let s='';
  for(const k in MOTION){const[d,f]=MOTION[k];s+=`@keyframes mv-${k}{`;for(let i=0;i<=20;i++){const v=f(i==20?.9999:i/20);s+=`${i*5}%{transform:translate(${(v[0]*100).toFixed(1)}%,${(v[1]*100).toFixed(1)}%) rotate(${v[2].toFixed(1)}deg) scale(${v[3].toFixed(3)},${v[4].toFixed(3)})}`}s+=`}${at_} .mv-${k}{animation:mv-${k} ${d}s linear infinite}`}
  const PARTS={wave:['.45s','50%{transform:rotate(16deg)}'],drip:['.7s','50%{transform:translateY(3px)}'],beat:['.6s','50%{transform:scale(1.28)}'],rise:['1.4s','0%{transform:translateY(3px);opacity:0}40%{opacity:1}100%{transform:translateY(-5px);opacity:0}'],blink:['.6s','50%{opacity:.1}'],blink2:['.6s','0%,100%{opacity:.1}50%{opacity:1}'],left:['.6s','50%{transform:translateX(-3px) rotate(-7deg)}'],right:['.6s','50%{transform:translateX(3px) rotate(7deg)}'],hop:['.6s','50%{transform:translateY(-3px)}'],press:['1s','40%,60%{transform:translateY(5px)}']};
  for(const k in PARTS)s+=`@keyframes p-${k}{${PARTS[k][1]}}${big} .p-${k}{transform-box:fill-box;transform-origin:center;animation:p-${k} ${PARTS[k][0]} ease-in-out infinite}`;
  s+='@media(prefers-reduced-motion:reduce){.gi,.gi *{animation:none!important}}';const e=document.createElement('style');e.textContent=s;document.head.append(e)}
 const keys=Object.keys(I).sort((a,b)=>b.length-a.length),re=new RegExp('('+keys.join('|')+')\\uFE0F?'),reg=new RegExp(re.source,'g');
 const svg=k=>`<svg class="gi${moveOf[k]?' mv-'+moveOf[k]:''}" viewBox="-1 -1 50 50" aria-hidden="true"><g stroke="${D}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${I[k]}</g></svg>`;
 const tpl={};function node(k){if(!tpl[k]){const t=document.createElement('template');t.innerHTML=svg(k);tpl[k]=t.content.firstChild}return tpl[k].cloneNode(true)}
 // what players type themselves is left as typed
 const skip=n=>{const e=n.parentElement;return !e||/^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(e.tagName)||e.closest('svg')||e.closest('#clog')&&!e.closest('.emo')};
 function swap(t){const s=t.data;if(!re.test(s)||skip(t))return;const f=document.createDocumentFragment();let last=0;s.replace(reg,(m,k,i)=>{if(i>last)f.append(s.slice(last,i));f.append(node(k));last=i+m.length});if(last<s.length)f.append(s.slice(last));t.replaceWith(f)}
 function scan(n){if(n.nodeType==3)return swap(n);if(n.nodeType!=1)return;const w_=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),a=[];while(w_.nextNode())a.push(w_.currentNode);a.forEach(swap)}
 scan(document.body);new MutationObserver(l=>{for(const m of l)if(m.type=='characterData')swap(m.target);else m.addedNodes.forEach(scan)}).observe(document.body,{childList:true,subtree:true,characterData:true});
 // bitmap copies for the emotes that float over heads in 3D
 const im={};const img=k=>im[k]||(im[k]=Object.assign(new Image(128,128),{src:'data:image/svg+xml;utf8,'+encodeURIComponent(svg(k).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" '))}));
 for(const e of EMOS)if(I[e[1]])img(e[1]);
 return{move,moves:moveOf,has:k=>!!I[k],img,svg,keys}})();
