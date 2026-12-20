const CACHE='curious-club-shell-v1';
const SHELL=['/','/icon.png','/manifest.webmanifest','/api/games'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(SHELL.map(url=>c.add(url)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('curious-club-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin||!['/','/api/games','/icon.png','/manifest.webmanifest'].includes(u.pathname))return;
 const canonical=u.pathname;
 event.respondWith((async()=>{const c=await caches.open(CACHE);try{let response=await fetch(r);if(response.ok){await c.put(canonical,response.clone());return response}return await c.match(canonical)||response}catch(e){let cached=await c.match(canonical);if(cached)return cached;return new Response('Connection needed',{status:503,headers:{'Content-Type':'text/plain'}})}})());
});
