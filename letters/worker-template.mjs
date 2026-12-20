const VERSION='2.0.0';
const TYPES={webp:'image/webp',mp3:'audio/mpeg'};
let warmPromise;
function headers(key){return {'content-type':TYPES[key.split('.').pop()]||'application/octet-stream','cache-control':'public, max-age=31536000, immutable','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'}}
async function getMedia(key,env){
  if(!Object.hasOwn(MEDIA_URLS,key))throw new Error('Unknown media');
  const stored=env.MEDIA?await env.MEDIA.get('v2:'+key,{type:'arrayBuffer',cacheTtl:3600}):null;
  if(stored)return stored;
  const response=await fetch(MEDIA_URLS[key],{headers:{Accept:TYPES[key.split('.').pop()]}});
  if(!response.ok)throw new Error('Asset unavailable');
  const type=response.headers.get('content-type')||'';
  if(!type.startsWith(TYPES[key.split('.').pop()].split('/')[0]+'/')&&!type.includes('octet-stream'))throw new Error('Invalid media');
  const bytes=await response.arrayBuffer();if(bytes.byteLength<100||bytes.byteLength>15*1024*1024)throw new Error('Invalid media size');
  if(env.MEDIA)await env.MEDIA.put('v2:'+key,bytes);
  return bytes;
}
async function warm(env){
 if(!env.MEDIA)return;if(await env.MEDIA.get('v2:ready'))return;
 const results=await Promise.allSettled(Object.keys(MEDIA_URLS).map(key=>getMedia(key,env)));
 if(results.every(r=>r.status==='fulfilled'))await env.MEDIA.put('v2:ready','1');
 else warmPromise=null;
}
export default {
 async fetch(request,env={},ctx={waitUntil(){}}){
  const url=new URL(request.url);
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
  if(url.pathname==='/health'){let ready=env.MEDIA?await env.MEDIA.get('v2:ready'):null;return Response.json({ok:true,app:'Letter Adventure',version:VERSION,mediaReady:ready==='1',assetCount:Object.keys(MEDIA_URLS).length},{headers:{'cache-control':'no-store'}})}
  if(url.pathname.startsWith('/media/')){
   const key=url.pathname.slice(7);
   if(!Object.hasOwn(MEDIA_URLS,key))return new Response('Not found',{status:404});
   try{
    const cc=typeof caches!=='undefined'?caches.default:null,cacheKey=new Request(new URL('/media/'+key,url).toString());
    let response=cc?await cc.match(cacheKey):null;
    if(!response){let bytes=await getMedia(key,env);response=new Response(bytes,{headers:{...headers(key),'content-length':String(bytes.byteLength)}});if(cc)ctx.waitUntil(cc.put(cacheKey,response.clone()))}
    if(request.method==='HEAD')return new Response(null,{status:response.status,headers:response.headers});
    return response;
   }catch(e){return new Response('Media temporarily unavailable',{status:503,headers:{'cache-control':'no-store','content-type':'text/plain'}})}
  }
  if(url.pathname!=='/'&&url.pathname!=='/index.html')return new Response('Not found',{status:404});
  if(env.MEDIA&&!warmPromise){warmPromise=warm(env).catch(()=>{warmPromise=null});ctx.waitUntil(warmPromise)}
  return new Response(request.method==='HEAD'?null:HTML,{headers:{
  'content-type':'text/html; charset=utf-8','cache-control':'public, max-age=60','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
  'Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; media-src 'self' blob:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'self' https://raisedcurious.com https://play.raisedcurious.com https://launch.raisedcurious.com",
  'Permissions-Policy':'camera=(), microphone=(), geolocation=()'}})
 }
}
