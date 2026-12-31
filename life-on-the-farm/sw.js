const CACHE='rc-farm-v2.4.1-release-1';
const CORE=['./','./index.html','./style.css?v=9','./game.js?v=10','./manifest.webmanifest','./assets/icon.svg','./assets/animals.webp','./assets/equipment.webp','./assets/farm.webp','./assets/audio/manifest.json'];
self.addEventListener('install',event=>event.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(CORE);const r=await c.match('./assets/audio/manifest.json');const j=await r.json();const urls=[...new Set([...Object.values(j.effects),...Object.values(j.voices)])].filter(x=>typeof x==='string'&&x.startsWith('./assets/audio/'));await c.addAll(urls);await self.skipWaiting()})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('rc-farm-')&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
// Safari may request audio byte ranges even when a full MP3 is cached.
async function cachedRange(request,cached){
 const header=request.headers.get('range');if(!header||!new URL(request.url).pathname.endsWith('.mp3'))return cached;
 const data=await cached.arrayBuffer(),length=data.byteLength,match=/^bytes=(\d*)-(\d*)$/.exec(header);
 const headers=new Headers(cached.headers);headers.set('Accept-Ranges','bytes');headers.delete('Content-Encoding');
 const invalid=()=>{headers.set('Content-Range','bytes */'+length);headers.set('Content-Length','0');return new Response(null,{status:416,headers})};
 if(!match||(!match[1]&&!match[2]))return invalid();
 let start,end;if(!match[1]){const suffix=Number(match[2]);if(!suffix)return invalid();start=Math.max(0,length-suffix);end=length-1}else{start=Number(match[1]);end=match[2]?Math.min(length-1,Number(match[2])):length-1}
 if(start>=length||start>end)return invalid();
 headers.set('Content-Range','bytes '+start+'-'+end+'/'+length);headers.set('Content-Length',String(end-start+1));
 return new Response(data.slice(start,end+1),{status:206,headers});
}
self.addEventListener('fetch',event=>{const u=new URL(event.request.url);if(event.request.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(new URL(self.registration.scope).pathname))return;event.respondWith((async()=>{const c=await caches.open(CACHE);const cached=await c.match(event.request);if(cached)return cachedRange(event.request,cached);try{return await fetch(event.request)}catch(e){if(event.request.mode==='navigate')return (await c.match('./index.html'))||Response.error();return Response.error()}})())});

