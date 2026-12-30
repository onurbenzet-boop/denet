const C='denet-v11';
const PRE=['./','index.html','manifest.json','icon-180.png','icon-192.png','icon-512.png'];
// cache:'reload' so a new release never stores an old copy from the browser's HTTP cache
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(PRE.map(u=>fetch(new Request(u,{cache:'reload'})).then(res=>{if(!res.ok)throw new Error(u);return c.put(u,res)})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  e.respondWith(caches.open(C).then(async c=>{
    const nav=r.mode==='navigate';const key=nav?'index.html':r;
    const hit=await c.match(key,{ignoreSearch:true});
    const net=fetch(nav?new Request('index.html',{cache:'no-cache'}):r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(key,res.clone());return res}).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}
    return (await net)||new Response('Offline',{status:503});
  }));
});
