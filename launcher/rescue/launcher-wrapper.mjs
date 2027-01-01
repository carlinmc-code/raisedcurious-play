import {injectLauncherRescue} from './launcher-inject.mjs';
import client from './client-source.mjs';
import rescue from './rescue-source.mjs';
import parent from './parent-panel-source.mjs';
import boot from './launcher-boot-source.mjs';
const assets={'/rescue/client.mjs':client,'/rescue/vendor/game-rescue.mjs':rescue,'/rescue/parent-panel.mjs':parent,'/rescue/launcher-boot.mjs':boot};
export function withLauncherRescue(base,catalog){
 return {async fetch(req,env,ctx){
  const u=new URL(req.url);
  if(env.RESCUE_RELEASE_MODE!=='enabled'||u.protocol!=='https:'||u.hostname!==env.RESCUE_LAUNCH_HOST||req.method!=='GET')return base.fetch(req,env,ctx);
  if(Object.hasOwn(assets,u.pathname))return new Response(assets[u.pathname],{headers:{'Content-Type':'application/javascript; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
  const r=await base.fetch(req,env,ctx);
  if(!['/','/index.html'].includes(u.pathname)||r.status!==200||!r.headers.get('Content-Type')?.includes('text/html'))return r;
  const original=await r.text();try{
   const endpoint=new URL(env.RESCUE_ENDPOINT);
   const h=new Headers(r.headers),csp=h.get('Content-Security-Policy');
   if(!csp||!/(?:^|;)\s*connect-src\s+'self'(?=\s*;|\s*$)/.test(csp))throw Error('CSP changed');
   const body=injectLauncherRescue(original,{endpoint:endpoint.href,release:env.RESCUE_LAUNCH_RELEASE,catalog});
   h.set('Content-Security-Policy',csp.replace(/((?:^|;)\s*connect-src\s+'self')(?=\s*;|\s*$)/,'$1 '+endpoint.origin));h.delete('Content-Length');h.delete('ETag');
   return new Response(body,{status:r.status,headers:h});
  }catch{return new Response(original,{status:r.status,headers:r.headers})}
 }};
}
