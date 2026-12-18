// Only static application assets are cached. The encrypted vault lives in IndexedDB.
const CACHE='axis-app-v19-0';
const ASSETS=['./index.html','./axis18.js?v=axis-19.0','./app.js?v=axis-19.0','./historical.js?v=axis-19.0','./activity-audit.js?v=axis-19.0','./automation.js?v=axis-19.0','./cashflow.js?v=axis-19.0','./investment.js?v=axis-19.0','./finance.js?v=axis-19.0','./v7.js?v=axis-19.0','./reliability.js?v=axis-19.0','./vault.js?v=axis-19.0','./compression.js?v=axis-19.0','./sync.js?v=axis-19.0','./manifest.webmanifest?v=axis-19.0','./icon-192.png','./icon-512.png'];
const STATIC=new Set(ASSETS.map(x=>new URL(x,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(x=>new Request(new URL(x,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('axis-app-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const url=new URL(e.request.url);if(e.request.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;
 if(e.request.mode==='navigate'){e.respondWith((async()=>{try{const r=await fetch(e.request,{cache:'no-store'});if(r.ok)return r;}catch{}const c=await caches.open(CACHE);return (await c.match(new URL('./index.html','./axis18.js?v=axis-19.0',self.registration.scope)))||Response.error();})());return;}
 if(STATIC.has(url.href)){e.respondWith(caches.open(CACHE).then(async c=>(await c.match(e.request))||fetch(e.request,{cache:'no-store'})));return;}
 // Never fall back to a different version of a script. Unrecognized requests go to the network.
 e.respondWith(fetch(e.request,{cache:'no-store'}));
});
