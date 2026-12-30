/* Backup: the record of this browser as a text code or a file, and back again, also on another device.
   A code is DR1 + z (deflated) or p (plain) + CRC-32 + "." + base64url of {t, ver, s: save}. Accounts and passwords are not in it. */
const BACKUP=(()=>{
 const E=id=>document.getElementById(id),MAXB=3e6,UNDO='deadroad-undo';
 const css=document.createElement('style');css.textContent=`
#bkp{gap:10px}#bkp p{margin:0;font-size:14px;line-height:1.55;color:#c4cddb;word-break:keep-all}#bkp h2{margin:8px 0 0;font:400 19px/1.2 "Black Han Sans",system-ui;text-align:left;width:100%}#bkp .row{display:flex;gap:8px;width:100%}#bkp .row button{flex:1;min-height:46px;padding:0 10px}#bkp textarea{width:100%;height:78px;box-sizing:border-box;resize:none;padding:9px 11px;border:1px solid #3b4456;border-radius:6px;background:#0f131b;color:#fff;font:13px/1.45 ui-monospace,monospace;word-break:break-all;-webkit-user-select:text;user-select:text}
#bcmp{display:grid;grid-template-columns:auto 1fr 1fr;gap:5px 14px;width:100%;box-sizing:border-box;padding:12px 14px;border-radius:8px;background:#1b202b;text-align:left;font-size:14px}#bcmp[hidden]{display:none}#bcmp b{color:var(--y)}#bcmp span{color:#aeb8c8}#buse{background:var(--y)!important;color:#171b22!important}#bkmsg{min-height:21px;color:#ffd97a!important}#bkp button:focus-visible,#bkp textarea:focus-visible{outline:3px solid #fff;outline-offset:1px}`;document.head.append(css);
 const p=el('div',undefined,'pop');p.id='bkp';p.hidden=true;p.innerHTML=`<h1>기록 백업</h1><p>코인, 스킨, 전적을 코드로 보관하세요. 폰을 바꾸거나 방문 기록을 지워도 코드를 넣으면 되돌아와요.</p>
<h2>내보내기</h2><div class="row"><button id="bcopy" class="go">코드 복사</button><button id="bfile">파일로 저장</button></div>
<h2>불러오기</h2><textarea id="bin" aria-label="백업 코드" placeholder="백업 코드를 붙여 넣으세요" autocomplete="off" spellcheck="false"></textarea><div class="row"><button id="bread">코드 확인</button><button id="bopen">파일 열기</button></div><input id="bsel" type="file" accept=".txt,text/plain" hidden>
<div id="bcmp" hidden></div><button id="buse" hidden>이 기록으로 바꾸기</button><button id="bundo" hidden>바꾸기 전 기록으로 되돌리기</button><p id="bkmsg" role="status"></p><p><small>코드에는 비밀번호가 들어 있지 않아요. 백업한 뒤에 얻은 것은 새로 백업해야 들어가요.</small></p><button id="bx">닫기</button>`;document.body.append(p);
 const msg=t=>E('bkmsg').textContent=t,TBL=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0});
 const crc=b=>{let c=0xffffffff;for(const x of b)c=TBL[(c^x)&255]^c>>>8;return((c^0xffffffff)>>>0).toString(16).padStart(8,'0')};
 const b64=b=>{let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
 const un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
 async function through(b,S_){const r=new Blob([b]).stream().pipeThrough(S_).getReader(),out=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>MAXB){r.cancel();throw Error('big')}out.push(value)}const a=new Uint8Array(n);let i=0;for(const x of out){a.set(x,i);i+=x.length}return a}
 // the code stays short enough for a chat message, so it carries fewer past matches than the file
 async function make(full){const s={...save};if(!full&&Array.isArray(s.hist))s.hist=s.hist.slice(0,10).map(h=>({...h,e:[]}));let b=new TextEncoder().encode(JSON.stringify({t:Date.now(),ver:VERSION,s})),k='p';if(window.CompressionStream)try{b=await through(b,new CompressionStream('deflate-raw'));k='z'}catch(_){}return`DR1${k}${crc(b)}.${b64(b)}`}
 /* nothing from a code is trusted: known fields need their usual type */
 function clean(v){if(!v||typeof v!='object'||Array.isArray(v)||!Number.isFinite(v.coin)||!Array.isArray(v.own))return null;const base=blank(),o={};
  for(const k of Object.keys(v)){if(k==='__proto__'||k==='constructor')continue;const x=v[k],b=base[k];if(b!==undefined&&b!==null&&(typeof x!==typeof b||Array.isArray(x)!==Array.isArray(b)))continue;if(typeof x=='number'&&!Number.isFinite(x))continue;if(typeof x=='string'&&x.length>200)continue;o[k]=x}
  o.coin=Math.max(0,Math.min(1e9,Math.floor(o.coin)));o.own=[...new Set(['base',...o.own.filter(i=>typeof i=='string'&&i.length<50)])].slice(0,3000);for(const k of['games','wins','kills','hs','shots','hits','mvp'])if(o[k]!==undefined)o[k]=Math.max(0,Math.floor(o[k]));
  if(o.nick)o.nick=o.nick.slice(0,12);if(o.friends)o.friends=o.friends.filter(f=>typeof f=='string'&&f.length<40);if(!o.own.includes(o.use))o.use='base';return fill({...base,...o})}
 async function read(text){const m=/DR1([zp])([0-9a-f]{8})\.([\w-]+)/.exec(String(text).replace(/\s+/g,''));if(!m)throw Error('백업 코드가 아니에요. DR1로 시작하는 코드를 전부 붙여 넣어 주세요.');let b;try{b=un64(m[3])}catch(_){b=new Uint8Array()}if(crc(b)!==m[2])throw Error('코드가 중간에 잘렸거나 바뀌었어요. 처음부터 끝까지 다시 복사해 주세요.');
  if(m[1]=='z'){if(!window.DecompressionStream)throw Error('이 브라우저에서는 열 수 없어요. 브라우저를 업데이트해 주세요.');try{b=await through(b,new DecompressionStream('deflate-raw'))}catch(_){throw Error('코드를 읽지 못했어요.')}}
  let d;try{d=JSON.parse(new TextDecoder().decode(b))}catch(_){}const s=d&&clean(d.s);if(!s)throw Error('코드 안에 기록이 없어요.');return{s,t:Number.isFinite(d.t)?d.t:0}}
 let got=null;
 function reset(){got=null;E('bcmp').hidden=E('buse').hidden=true}
 function undo(){try{const u=JSON.parse(localStorage.getItem(UNDO));return u&&u.a===acct&&clean(u.s)?u:null}catch(_){return null}}
 const nItems=v=>v.own.length-1;
 async function check(text){reset();msg('');try{got=await read(text)}catch(e){return msg(e.message)}
  const v=got.s,f=n=>n.toLocaleString('ko-KR'),d=got.t?new Date(got.t).toLocaleString('ko-KR',{month:'long',day:'numeric',hour:'numeric',minute:'2-digit'}):'-';
  E('bcmp').replaceChildren(...[['','지금 기록','백업 기록'],['코인',f(save.coin),f(v.coin)],['아이템',nItems(save)+'개',nItems(v)+'개'],['경기',f(save.games)+'판',f(v.games)+'판'],['백업한 때','-',d]].flatMap(([a,b,c],i)=>[el('span',a),el(i?'span':'span',b),el('b',c)]));E('bcmp').hidden=E('buse').hidden=false;msg('지금 기록은 백업 기록으로 바뀌어요.');E('buse').scrollIntoView({block:'nearest'})}
 function put(s,t){try{localStorage.setItem(slot(acct),JSON.stringify(s))}catch(_){return msg('저장하지 못했어요. 브라우저의 저장 설정을 확인해 주세요.')}useAccount(acct);if(!acct)$('sync').textContent='이 브라우저에 저장 중';modeUI();announce();reset();E('bin').value='';E('bundo').hidden=!undo();msg(t)}
 E('bcopy').onclick=async()=>{const s=await make();let ok=false;try{await navigator.clipboard.writeText(s);ok=true}catch(_){const t=E('bin');t.value=s;t.select();try{ok=document.execCommand('copy')}catch(_){}if(ok)t.value=''}
  if(ok)msg(`복사했어요 (${s.length.toLocaleString('ko-KR')}자). 나에게 보내는 메시지나 메모장에 붙여 넣어 두세요.`);else{E('bin').value=s;msg('아래 칸의 코드를 길게 눌러 직접 복사해 주세요.')}};
 E('bfile').onclick=async()=>{const u=URL.createObjectURL(new Blob([await make(true)],{type:'text/plain'})),a=el('a'),d=new Date();a.href=u;a.download=`deadroad-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}.txt`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),20000);msg('파일로 저장했어요. 저장되지 않으면 코드 복사를 써 주세요.')};
 E('bread').onclick=()=>check(E('bin').value);E('bopen').onclick=()=>E('bsel').click();E('bsel').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>MAXB)return msg('백업 파일이 아니에요.');check(await f.text())};E('bin').oninput=()=>{reset();msg('')};
 E('buse').onclick=()=>{if(!got)return;try{localStorage.setItem(UNDO,JSON.stringify({a:acct,s:save}))}catch(_){}put(got.s,'기록을 불러왔어요!')};
 E('bundo').onclick=()=>{const u=undo();if(!u)return;try{localStorage.removeItem(UNDO)}catch(_){}put(clean(u.s),'바꾸기 전 기록으로 되돌렸어요.')};
 function open(){if(on)return;reset();E('bin').value='';E('bundo').hidden=!undo();msg('');p.hidden=false;E('authp').hidden=true;p.scrollTop=0;
  // asks the browser not to clear the record by itself when space runs low
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}
 const b=el('button','기록 백업 · 불러오기');b.id='bkb';b.onclick=open;E('aout').after(b);E('bx').onclick=()=>p.hidden=true;p.addEventListener('keydown',e=>{if(e.key=='Escape')p.hidden=true;e.stopPropagation()});POPS.push('bkp');
 return{open,make,read,clean}})();
