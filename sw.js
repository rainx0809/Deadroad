/* Keeps the game on the device, so the installed app opens fast and also without a connection.
   Pages: the newest from the network, the kept copy when that fails or takes too long. Files with ?v= never change, so the kept copy
   comes first and older versions of the same file are thrown away. */
const NAME='deadroad-1',CDN=['cdnjs.cloudflare.com','fonts.googleapis.com','fonts.gstatic.com'],WAIT=6000;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('deadroad-')&&k!==NAME)await caches.delete(k);await clients.claim()})()));
const bare=u=>{const q=new URL(u);q.search=q.hash='';return q.href};
const kept=async k=>(await caches.open(NAME)).match(k);
async function keep(k,r){if(!r||r.status!==200)return;const copy=r.clone();try{const c=await caches.open(NAME);await c.put(k,copy);
 if(/[?&]v=/.test(k)&&new URL(k).origin===location.origin)for(const o of await c.keys(k,{ignoreSearch:true}))if(o.url!==k)await c.delete(o)}catch(_){/* storage full: the game just loads from the network */}}
async function fixed(e,k,opt){const old=await kept(k);if(old)return old;const r=await fetch(k,opt);e.waitUntil(keep(k,r));return r}
async function fresh(e,k){const net=fetch(e.request).then(r=>{e.waitUntil(keep(k,r));return r});e.waitUntil(net.catch(()=>{}));const old=await kept(k);if(!old)return net;
 return Promise.race([net.then(r=>r.status>=500?old:r).catch(()=>old),new Promise(f=>setTimeout(()=>f(old),WAIT))])}
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||q.headers.has('range'))return;
 if(CDN.includes(u.hostname)){e.respondWith(fixed(e,q.url,{mode:'cors',credentials:'omit'}));return}
 if(u.origin!==location.origin||!q.url.startsWith(registration.scope)||u.searchParams.has('t'))return;
 if(q.mode==='navigate'){e.respondWith(fresh(e,bare(u.pathname.endsWith('/')?new URL('index.html',u):u)));return}
 e.respondWith(u.searchParams.has('v')?fixed(e,q.url):fresh(e,q.url))});
// files that were loaded before this worker took over
self.addEventListener('message',e=>{if(!Array.isArray(e.data))return;e.waitUntil((async()=>{for(const s of e.data.slice(0,300)){try{const u=new URL(s),own=s.startsWith(registration.scope);if(!own&&!CDN.includes(u.hostname)||u.searchParams.has('t'))continue;
 const k=own&&/(\.html|\/)$/.test(u.pathname)?bare(u.pathname.endsWith('/')?new URL('index.html',u):u):s;if(!await kept(k))await keep(k,await fetch(k,own?{}:{mode:'cors',credentials:'omit'}))}catch(_){}}})())});
