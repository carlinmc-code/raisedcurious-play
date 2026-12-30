const VERSION='1.2.0-rc.1',CACHE_TTL=300;
const ICON_URL='https://v3b.fal.media/files/b/0ab737b3/mHg8uhU19ZdMa8o_rDcLt.png';
const HEADERS={'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(self "https://wiggle-world.raisedcurious.com" "https://wiggle-world2.raisedcurious.com"), microphone=(), geolocation=(), accelerometer=(self "https://play.raisedcurious.com"), gyroscope=(self "https://play.raisedcurious.com")','Content-Security-Policy':"default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-src https://*.raisedcurious.com https://raisedcurious.com; worker-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"};
function json(value,cache='no-store'){return Response.json(value,{headers:{'Cache-Control':cache,'X-Content-Type-Options':'nosniff'}})}
async function boundedText(response,limit){if(!response.ok)throw Error('Upstream '+response.status);let reader=response.body.getReader(),chunks=[],n=0;try{for(;;){let {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>limit)throw Error('Too large');chunks.push(value)}}finally{await reader.cancel().catch(()=>{})}let bytes=new Uint8Array(n),i=0;for(let ch of chunks){bytes.set(ch,i);i+=ch.length}return new TextDecoder().decode(bytes)}
async function getIcon(env){let existing=await env.DATA.get('icon:v1',{type:'arrayBuffer',cacheTtl:60});if(existing)return existing;let r=await fetch(ICON_URL,{redirect:'manual',headers:{Accept:'image/png'}});if(!r.ok||!r.headers.get('content-type')?.includes('image/png'))throw Error('Icon unavailable');let b=await r.arrayBuffer();if(b.byteLength<100||b.byteLength>5*1024*1024)throw Error('Icon invalid');try{await env.DATA.put('icon:v1',b)}catch{}return b}
async function refresh(env){let current;try{current=await env.DATA.get('catalog:last',{type:'json'})}catch{};
 const results=await Promise.allSettled([
  fetch(PLAY_ORIGIN,{redirect:'follow',signal:AbortSignal.timeout(7000),headers:{Accept:'text/html'},cf:{cacheTtl:60,cacheEverything:true}}).then(r=>boundedText(r,300000)).then(parsePlay).then(rows=>{let v=playGames(rows);if(v.length<10)throw Error('Catalog unreadable');return v}),
  fetch(REGISTRY_URL,{redirect:'manual',signal:AbortSignal.timeout(7000),headers:{Accept:'application/json'},cf:{cacheTtl:60,cacheEverything:true}}).then(r=>boundedText(r,100000)).then(JSON.parse).then(validateExternal).then(v=>{if(!v||!v.length)throw Error('External catalog unreadable');return v})
 ]);
 const play=results[0].status==='fulfilled'?results[0].value:current?.play||FALLBACK_PLAY;
 const external=results[1].status==='fulfilled'?results[1].value:current?.external||FALLBACK_EXTERNAL;
 const source=results.every(x=>x.status==='fulfilled')?'live':'saved';
 const result={games:merge(external,play),source,updated:new Date().toISOString()};
 // Do not overwrite the last good list when both upstreams fail; avoid unnecessary KV writes.
 if(results.some(x=>x.status==='fulfilled')){
   if(JSON.stringify(current?.play)!==JSON.stringify(play)||JSON.stringify(current?.external)!==JSON.stringify(external))await env.DATA.put('catalog:last',JSON.stringify({play,external}));
 }
 return result;
}
async function catalog(request,env,ctx){
 let cache=typeof caches!=='undefined'?caches.default:null,key=new Request(new URL('/api/games',request.url),{method:'GET'});if(cache){let hit=await cache.match(key);if(hit)return hit}
 let result;try{result=await refresh(env)}catch(e){result={games:FALLBACK_ALL,source:'saved',updated:null}}
 let response=json(result,'public, max-age='+CACHE_TTL);if(cache)ctx.waitUntil(cache.put(key,response.clone()));return response;
}
export default {async fetch(request,env,ctx){
 const url=new URL(request.url);if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
 let path=url.pathname,head=request.method==='HEAD';
 if(path==='/health'){let iconReady=!!await env.DATA.get('icon:v1',{type:'arrayBuffer'});return json({ok:true,app:'Curious Club',version:VERSION,iconReady,fallbackGames:FALLBACK_ALL.length})}
 if(path==='/api/games')return catalog(request,env,ctx);
 if(path==='/icon.png'){try{let bytes=await getIcon(env);return new Response(head?null:bytes,{headers:{'Content-Type':'image/png','Cache-Control':'public,max-age=86400','Content-Length':String(bytes.byteLength),'X-Content-Type-Options':'nosniff'}})}catch{return new Response(null,{status:503})}}
 if(path==='/manifest.webmanifest')return new Response(head?null:MANIFEST,{headers:{'Content-Type':'application/manifest+json','Cache-Control':'public,max-age=3600','X-Content-Type-Options':'nosniff'}});
 if(path==='/sw.js')return new Response(head?null:SW,{headers:{'Content-Type':'application/javascript; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}});
 if(path==='/'||path==='/index.html')return new Response(head?null:HTML,{headers:{...HEADERS,'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'}});
 return new Response('Not found',{status:404});
}};


