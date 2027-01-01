import {verifyAccess} from './vendor/access.mjs';
import {validateRescueReport} from './vendor/game-rescue.mjs';
import {ADMIN_HTML,HOME_HTML} from './admin.mjs';
import {demoPage} from './demo.mjs';
import clientSource from './client-source.mjs';
import rescueSource from './rescue-source.mjs';
const DAY=86400000, LIMIT=110000, MAX_DAILY=20, GRANT_TTL=180*DAY;
const STATUSES=['new','investigating','fix-staged','verified','closed'], PRIORITIES=['urgent','high','normal','low'];
const HEADER={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(), microphone=(), geolocation=()','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"};
const json=(x,status=200,extra={})=>new Response(JSON.stringify(x),{status,headers:{...HEADER,'Content-Type':'application/json; charset=utf-8',...extra}});
const html=(s)=>new Response(s,{headers:{...HEADER,'Content-Type':'text/html; charset=utf-8'}});
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const digest=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
const random=()=>hex(crypto.getRandomValues(new Uint8Array(24)));
const tokenRE=/^[a-f0-9]{48}$/;
const uuidRE=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const config=env=>{try{const o=JSON.parse(env.SUPPORT_ORIGINS||'{}');return Object.fromEntries(Object.entries(o).filter(([k,v])=>/^https:\/\/[^/]+$/.test(k)&&Array.isArray(v?.activities)&&Array.isArray(v?.images)))}catch{return {}}};
const cors=o=>({'Access-Control-Allow-Origin':o,'Vary':'Origin','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Max-Age':'300'});
async function body(req){
 if(!/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||''))throw Error('Invalid content type');
 if(Number(req.headers.get('content-length'))>LIMIT)throw Error('Body too large');
 const reader=req.body?.getReader();if(!reader)throw Error('Missing body');
 let n=0,parts=[];try{for(;;){const r=await reader.read();if(r.done)break;n+=r.value.length;if(n>LIMIT)throw Error('Body too large');parts.push(r.value)}}
 catch(e){await reader.cancel().catch(()=>{});throw e}
 const b=new Uint8Array(n);let at=0;for(const p of parts){b.set(p,at);at+=p.length}
 const v=JSON.parse(new TextDecoder().decode(b));if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Invalid body');return v;
}
const exact=(x,k)=>Object.keys(x).length===k.length&&Object.keys(x).every(v=>k.includes(v));
const q=(env,sql,...p)=>env.DB.prepare(sql).bind(...p);
async function authorized(req,env,now){const token=req.headers.get('CF-Access-Jwt-Assertion');if(!token||token.length>8192)return null;return verifyAccess(token,{issuer:env.ACCESS_ISSUER,audience:env.ACCESS_AUD,email:env.OWNER_EMAIL,now})}
async function purge(env,now){await q(env,'DELETE FROM support_history WHERE ticket_id IN (SELECT id FROM support_tickets WHERE expires_at<=?)',now).run();await q(env,'DELETE FROM support_tickets WHERE expires_at<=?',now).run();await q(env,'DELETE FROM support_grants WHERE (token_hash IS NULL AND enroll_expires<=?) OR (token_hash IS NOT NULL AND token_expires<=?) OR revoked=1',now,now).run()}
async function grant(req,env,origin,now){const t=(req.headers.get('Authorization')||'').match(/^Bearer ([a-f0-9]{48})$/)?.[1];if(!t)return null;return q(env,'SELECT id,allow_image FROM support_grants WHERE token_hash=? AND origin=? AND revoked=0 AND token_expires>?',await digest(t),origin,now).first()}
export async function handle(req,env,{identity=authorized,now=Date.now()}={}){
 const u=new URL(req.url),p=u.pathname,method=req.method,origins=config(env),origin=req.headers.get('Origin')||'';
 // Fail closed on bindings, environment and future production release switch.
 if(!env.DB||!(env.ENVIRONMENT==='stage'||(env.ENVIRONMENT==='production'&&env.PRODUCTION_ENABLED==='approved-release')))return json({error:'Unavailable'},503);
 if(p==='/health'&&method==='GET')return json({ok:true,service:'raisedcurious-support',version:'0.1.0-rc.1',environment:env.ENVIRONMENT});
 if(p==='/'&&method==='GET')return html(HOME_HTML);
 if(p==='/demo/'&&method==='GET'&&env.ENVIRONMENT==='stage')return html(demoPage(u.origin));
 if(env.ENVIRONMENT==='stage'&&method==='GET'&&['/demo/client.mjs','/demo/vendor/game-rescue.mjs'].includes(p))return new Response(p.endsWith('client.mjs')?clientSource:rescueSource,{headers:{...HEADER,'Content-Type':'application/javascript; charset=utf-8'}});
 if(p.startsWith('/api/')){
  if(!origins[origin])return json({error:'Origin not permitted'},403);
  const ch=cors(origin),res=(x,s)=>json(x,s,ch);
  if(method==='OPTIONS')return new Response(null,{status:204,headers:{...HEADER,...ch}});
  if(method!=='POST')return res({error:'Method not allowed'},405);
  try{
   if(p==='/api/enroll'){
    const input=await body(req);if(!exact(input,['code'])||!tokenRE.test(input.code))return res({error:'Invalid code'},400);
    const token=random();const r=await q(env,'UPDATE support_grants SET token_hash=?,token_expires=?,enrollment_hash=NULL WHERE enrollment_hash=? AND origin=? AND enroll_expires>? AND token_hash IS NULL AND revoked=0',await digest(token),now+GRANT_TTL,await digest(input.code),origin,now).run();
    if(!r.meta.changes)return res({error:'Invalid or expired code'},401);
    const row=await q(env,'SELECT allow_image FROM support_grants WHERE token_hash=?',await digest(token)).first();
    return res({token,allowImage:!!row.allow_image,expires:now+GRANT_TTL});
   }
   const g=await grant(req,env,origin,now);if(!g)return res({error:'Reporting not enabled'},401);
   if(p==='/api/revoke'){await q(env,'UPDATE support_grants SET revoked=1, token_hash=NULL WHERE id=?',g.id).run();return res({ok:true})}
   if(p!=='/api/report')return res({error:'Not found'},404);
   const v=validateRescueReport(await body(req),{activities:origins[origin].activities,imageActivities:origins[origin].images,allowImage:!!g.allow_image});
   // Rate-limit before accepting new tickets; idempotency avoids duplicates from offline retry.
   if(await q(env,'SELECT id FROM support_tickets WHERE id=? AND expires_at>?',v.id,now).first())return res({ok:true,id:v.id,duplicate:true});
   const day=new Date(now).toISOString().slice(0,10),c=await q(env,'UPDATE support_grants SET uses=CASE WHEN day=? THEN uses+1 ELSE 1 END,day=? WHERE id=? AND revoked=0 AND token_expires>? AND (day<>? OR uses<?)',day,day,g.id,now,day,MAX_DAILY).run();
   if(!c.meta.changes)return res({error:'Daily limit reached'},429);
   await q(env,'INSERT OR IGNORE INTO support_tickets(id,received_at,expires_at,activity,release,browser,width,height,zoom,online,embedded,runtime_errors,resource_errors,rejections,source,image,image_state,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
    v.id,now,now+30*DAY,v.activity,v.release,v.browser,v.viewport[0],v.viewport[1],v.viewport[2],Number(v.online),Number(v.embedded),...v.errors,v.source,v.image,v.imageState,now).run();
   return res({ok:true,id:v.id},201);
  }catch{return res({error:'Report rejected'},400)}
 }
 if(!p.startsWith('/admin/')&&p!=='/admin')return json({error:'Not found'},404);
 if(!await identity(req,env,now))return json({error:'Owner authentication required'},401);
 if(method!=='GET'&&origin!==u.origin)return json({error:'Origin not permitted'},403);
 try{
  if((p==='/admin/'||p==='/admin')&&method==='GET')return html(ADMIN_HTML);
  if(p==='/admin/api/config'&&method==='GET')return json({environment:env.ENVIRONMENT,origins:Object.keys(origins)});
  if(p==='/admin/api/tickets'&&method==='GET'){
   const rows=await q(env,'SELECT id,received_at,activity,release,browser,width,height,zoom,online,embedded,runtime_errors,resource_errors,rejections,source,image_state,status,priority,note,fix_commit,updated_at FROM support_tickets WHERE expires_at>? ORDER BY CASE priority WHEN \'urgent\' THEN 0 WHEN \'high\' THEN 1 WHEN \'normal\' THEN 2 ELSE 3 END,received_at DESC LIMIT 200',now).all();
   return json({tickets:rows.results});
  }
  if(p==='/admin/api/grants'&&method==='GET'){const r=await q(env,'SELECT id,origin,allow_image,enroll_expires,token_expires,revoked,day,uses,CASE WHEN token_hash IS NULL THEN 0 ELSE 1 END AS enrolled FROM support_grants WHERE revoked=0 AND (enroll_expires>? OR token_expires>?) ORDER BY enroll_expires DESC LIMIT 100',now,now).all();return json({grants:r.results})}
  if(p==='/admin/api/grants'&&method==='POST'){
   const v=await body(req);if(!exact(v,['origin','allowImage'])||!origins[v.origin]||typeof v.allowImage!=='boolean')return json({error:'Invalid scope'},400);
   const code=random(),id=crypto.randomUUID();await q(env,'INSERT INTO support_grants(id,origin,enrollment_hash,enroll_expires,allow_image) VALUES(?,?,?,?,?)',id,v.origin,await digest(code),now+10*60000,Number(v.allowImage)).run();return json({id,code,expires:now+10*60000},201);
  }
  let m=p.match(/^\/admin\/api\/grants\/([^/]+)$/);
  if(m&&uuidRE.test(m[1])&&method==='DELETE'){await q(env,'UPDATE support_grants SET revoked=1,token_hash=NULL,enrollment_hash=NULL WHERE id=?',m[1]).run();return json({ok:true})}
  m=p.match(/^\/admin\/api\/ticket\/([^/]+)$/);
  if(m&&uuidRE.test(m[1])){
   const id=m[1],t=await q(env,'SELECT * FROM support_tickets WHERE id=? AND expires_at>?',id,now).first();if(!t)return json({error:'Not found'},404);
   if(method==='GET'){const h=await q(env,'SELECT happened_at,actor,action,status FROM support_history WHERE ticket_id=? ORDER BY happened_at DESC',id).all();return json({ticket:t,history:h.results})}
   if(method==='PATCH'){
    const v=await body(req);if(!exact(v,['status','priority','note','fixCommit'])||!STATUSES.includes(v.status)||!PRIORITIES.includes(v.priority)||typeof v.note!=='string'||v.note.length>600||/[\x00-\x08\x0b-\x1f\x7f]/.test(v.note)||typeof v.fixCommit!=='string'||!/^(?:[a-f0-9]{7,40})?$/.test(v.fixCommit))return json({error:'Invalid update'},400);
    await q(env,'UPDATE support_tickets SET status=?,priority=?,note=?,fix_commit=?,updated_at=? WHERE id=? AND expires_at>?',v.status,v.priority,v.note,v.fixCommit,now,id,now).run();
    await q(env,'INSERT OR IGNORE INTO support_history VALUES(?,?,?,?,?)',id,now,'owner','update',v.status).run();return json({ok:true});
   }
   if(method==='DELETE'){await q(env,'DELETE FROM support_history WHERE ticket_id=?',id).run();await q(env,'DELETE FROM support_tickets WHERE id=?',id).run();return json({ok:true})}
  }
  return json({error:'Not found'},404)
 }catch{return json({error:'Request rejected'},400)}
}
export default {fetch:(req,env)=>handle(req,env),scheduled:(_event,env,ctx)=>{if(env.DB&&(env.ENVIRONMENT==='stage'||env.ENVIRONMENT==='production'&&env.PRODUCTION_ENABLED==='approved-release'))ctx.waitUntil(purge(env,Date.now()))}};
export {purge};
