import {b64urlToBytes,enc} from './security.mjs';
let jwksCache={issuer:null,keys:[],expires:0};
export async function verifyAccess(token,{issuer,audience,email,fetcher=fetch,now=Date.now()}){
 try{
 if(!token||!issuer||!audience||!email||!issuer.startsWith('https://'))return null;
 const [h,p,s,...extra]=token.split('.');if(extra.length||!h||!p||!s)return null;
 const header=JSON.parse(new TextDecoder().decode(b64urlToBytes(h))),claims=JSON.parse(new TextDecoder().decode(b64urlToBytes(p)));
 if(header.alg!=='RS256'||typeof header.kid!=='string'||claims.iss!==issuer||!(Array.isArray(claims.aud)?claims.aud:[claims.aud]).includes(audience)||!Number.isFinite(claims.exp)||claims.exp*1000<=now||(claims.nbf&&claims.nbf*1000>now)||claims.email?.toLowerCase()!==email.toLowerCase())return null;
 if(jwksCache.issuer!==issuer||jwksCache.expires<=now||!jwksCache.keys.some(k=>k.kid===header.kid)){const res=await fetcher(issuer+'/cdn-cgi/access/certs');if(!res.ok)return null;const j=await res.json();jwksCache={issuer,keys:j.keys||[],expires:now+300000}}
 const jwk=jwksCache.keys.find(k=>k.kid===header.kid&&k.kty==='RSA');if(!jwk)return null;
 const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
 return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,b64urlToBytes(s),enc.encode(h+'.'+p))?{role:'owner',email:claims.email}:null;
 }catch{return null}
}
