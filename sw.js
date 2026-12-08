// Network-first service worker: always loads the newest files when online,
// falls back to the cached copy only when offline.
const CACHE='partin-receipts-v3';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys()) if(k!==CACHE) await caches.delete(k);
  await self.clients.claim();
})())});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.location.origin))return;
  e.respondWith((async()=>{
    try{
      const res=await fetch(e.request,{cache:'no-store'});
      const c=await caches.open(CACHE);c.put(e.request,res.clone());return res;
    }catch(err){
      return (await caches.match(e.request))||(await caches.match('./index.html'))||Response.error();
    }
  })());
});
