const VERSION='1.0.0';
const common={'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; connect-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'self' https://launch.raisedcurious.com"};
const types={'/':'text/html; charset=utf-8','/index.html':'text/html; charset=utf-8','/game.js':'application/javascript; charset=utf-8','/style.css':'text/css; charset=utf-8'};
function text(body,type,head=false,status=200){return new Response(head?null:body,{status,headers:{...common,'Content-Type':type,'Cache-Control':'no-cache'}})}
function getArt(path){if(path==='/mascot.png')return ART.mascot;let m=path.match(/^\/(forest|snowbell)\/(\d{1,2})\.png$/);return m?ART[m[1]][Number(m[2])]:null}
async function artResponse(path,source,env,head){
 const key='match-art-v1:'+path;
 let bytes=await env.MEDIA.get(key,{type:'arrayBuffer',cacheTtl:60});
 if(!bytes){
  let upstream=await fetch(source,{redirect:'manual',headers:{Accept:'image/png'},signal:AbortSignal.timeout(9000)});
  if(!upstream.ok||!upstream.headers.get('content-type')?.startsWith('image/png'))throw Error('Image unavailable');
  const reader=upstream.body.getReader();let total=0,chunks=[];
  try{while(true){let {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>2*1024*1024)throw Error('Image too large');chunks.push(value)}}finally{await reader.cancel().catch(()=>{})}
  let out=new Uint8Array(total),off=0;for(let c of chunks){out.set(c,off);off+=c.length}bytes=out.buffer;if(total<32||out[0]!==137||out[1]!==80||out[2]!==78||out[3]!==71)throw Error('Invalid image');
  try{await env.MEDIA.put(key,bytes)}catch(e){console.warn(JSON.stringify({event:'image_cache_write_failed',path,error:String(e)}))}
 }
 return new Response(head?null:bytes,{headers:{'Content-Type':'image/png','Content-Length':String(bytes.byteLength),'Cache-Control':'public, max-age=604800','X-Content-Type-Options':'nosniff'}});
}
export default {async fetch(request,env){
 let u=new URL(request.url),path=u.pathname,head=request.method==='HEAD';
 if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405,headers:{Allow:'GET, HEAD'}});
 if(path==='/health')return text(JSON.stringify({ok:true,app:'Memory Meadow',version:VERSION,worlds:16,gameModes:5,boardSizes:9,forestArt:ART.forest.length,snowbellArt:ART.snowbell.length}),'application/json',head);
 if(types[path])return text(path==='/game.js'?GAME:path==='/style.css'?CSS:HTML,types[path],head);
 let source=getArt(path);if(source)try{return await artResponse(path,source,env,head)}catch(e){console.warn(JSON.stringify({event:'image_error',path,error:String(e)}));return new Response(null,{status:503})}
 return text('Not found','text/plain',head,404);
}};
