/* RaisedCurious Play - offline.
   The whole site is under half a megabyte, so "save it for the flight" can
   mean literally all of it. There are two halves to this:

   1. Anything visited while online is kept, so a game played once keeps
      working later with no network and nobody has to have planned ahead.
   2. The hub has a button that fetches the entire manifest up front, which is
      the one that matters at the departure gate.

   Freshness is the thing to be careful about here, because a service worker
   that hoards can serve a stale site forever. So: pages are network-first and
   fall back to the cache, meaning an online visitor always gets today's HTML;
   assets are versioned in their URLs already; and the cache is named after a
   hash of the whole site, so a deploy quietly abandons the previous one. */

importScripts('/offline-manifest.js?v=9f1b324ba062');

const VERSION = self.OFFLINE.version;
const CACHE = 'rc-play-' + VERSION;
const URLS = self.OFFLINE.urls;

/* enough to open the site and start a game, cached without being asked */
const CORE = ['/'].concat(URLS.filter(u => /^\/(assets|shared)\//.test(u)));

const isFont = u => /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u);
const sameOrigin = u => u.startsWith(self.location.origin + '/');
// Never treat a Cloudflare 200 HTML fallback as a JS, CSS, image or JSON asset.
function validResponse(url, res) {
  if (!res || !res.ok) return false;
  if (!res.headers) return true; // test Cache API fixtures
  const mime = (res.headers.get('content-type') || '').toLowerCase();
  const path = new URL(typeof url === 'string' ? url : url.url, self.location.origin).pathname;
  if (/\.js$/i.test(path)) return /javascript|ecmascript/.test(mime);
  if (/\.css$/i.test(path)) return mime.includes('text/css');
  if (/\.(png|svg)$/i.test(path)) return mime.startsWith('image/');
  if (/\.mp3$/i.test(path)) return mime.startsWith('audio/');
  if (/\.(json|webmanifest)$/i.test(path)) return mime.includes('json') || mime.includes('manifest');
  if (path.endsWith('/') || /\.html$/i.test(path)) return mime.includes('text/html');
  return true;
}
async function putValid(c, req, net) {
  if (!validResponse(req, net)) return false;
  try { await c.put(req, net.clone()); return true; } catch (_) { return false; }
}
async function currentHit(req, options) {
  const c = await caches.open(CACHE);
  const hit = await c.match(req, options);
  return validResponse(req, hit) ? hit : null;
}
async function priorHit(req, options) {
  const names = (await caches.keys()).filter(n => n !== CACHE && n.startsWith('rc-play-')).reverse();
  for (const name of names) {
    const hit = await (await caches.open(name)).match(req, options);
    if (validResponse(req, hit)) return hit;
  }
  return null;
}

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(CORE.map(async u => { try { const net = await fetch(new Request(u, { cache: 'reload' })); await putValid(c, u, net); } catch (_) {} }));
    await self.skipWaiting();
  })());
});

/* Carry the download across a deploy.
   The cache is named after a hash of the whole site, so a deploy makes a new
   one - and simply deleting the old one threw away the plane-mode download
   every single time anything shipped. Somebody who saved all forty-one games
   on Tuesday and boarded on Thursday would have had the shell and nothing
   else, silently. Almost nothing changes between deploys, so the old entries
   the new build still wants are copied over first, and whatever is genuinely
   new is topped up in the background while there is still a network. */
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const fresh = await caches.open(CACHE);
    const want = new Set(URLS.map(u => new URL(u, self.location.origin).href));
    const stale = (await caches.keys()).filter(k => k !== CACHE && k.indexOf('rc-play-') === 0);
    let previousCoverage = 0;
    for (const name of stale){
      const old = await caches.open(name);
      const oldKeys = await old.keys();
      const matching = oldKeys.filter(req => want.has(req.url));
      if (!matching.length) { await caches.delete(name); continue; }
      previousCoverage = Math.max(previousCoverage, matching.length);
      for (const req of oldKeys){
        if (!want.has(req.url)) continue;
        // Old HTML and scripts can refer to the previous version's JS/CSS URLs.
        // Keep them in the previous cache as fallback; don't pass them off as
        // fresh files in the new version. Carry only images with exact URLs.
        if (!/\.(png|svg)(?:\?|$)/i.test(req.url) || await fresh.match(req)) continue;
        const res = await old.match(req);
        if (validResponse(req,res)) await fresh.put(req,res);
      }
    }
    await self.clients.claim();
    // If a previous edition was substantially saved, verify the new bundle.
    // Preserve the previous edition until that verification succeeds.
    if (previousCoverage > URLS.length * 0.6) await downloadAll(null);
    if (await cachedCount() === URLS.length)
      for (const name of stale) await caches.delete(name);
  })());
});

async function networkFirst(req){
  try {
    const net = await fetch(req);
    if (validResponse(req,net)) await putValid(await caches.open(CACHE),req,net);
    return net;
  } catch (err){
    const hit = await currentHit(req,{ ignoreSearch: true }) || await priorHit(req,{ ignoreSearch: true });
    if (hit) return hit;
    const hub = await currentHit('/') || await priorHit('/');
    if (hub) return hub;
    throw err;
  }
}
async function cacheFirst(req){
  const hit = await currentHit(req);
  if (hit) return hit; // assets are stamped per release; no redundant background fetch
  try {
    const net = await fetch(req);
    if (validResponse(req,net)) { await putValidLater(req,net); return net; }
    const old = await priorHit(req);
    return old || net;
  } catch (err) {
    const old = await priorHit(req);
    if (old) return old;
    throw err;
  }
}
async function putValidLater(req,net) { return putValid(await caches.open(CACHE),req,net); }

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = req.url;

  // the two-device rooms are live by definition; never cache or fake them
  if (url.indexOf('table.raisedcurious.com') !== -1) return;

  if (isFont(url)) return; // game fonts fall back locally; avoid third-party caches
  if (!sameOrigin(url) || /\/(?:\.wrangler|cdn-cgi)\//.test(url)) return;

  if (req.mode === 'navigate'){ e.respondWith(networkFirst(req)); return; }
  e.respondWith(cacheFirst(req));
});

/* ---------- the download-it-all button ---------- */
async function cachedCount(){
  const c = await caches.open(CACHE);
  const checks = await Promise.all(URLS.map(async u => validResponse(u,await c.match(u))));
  return checks.filter(Boolean).length;
}
let downloading = null;
async function downloadAll(client){
  if (downloading) {
    await downloading; const have = await cachedCount();
    if (client) client.postMessage({type:have===URLS.length?'ready':'incomplete',have,total:URLS.length,bytes:self.OFFLINE.bytes,version:VERSION});
    return;
  }
  downloading = (async()=>{
    const c = await caches.open(CACHE);
    let done = 0;
    const queue = URLS.slice();
    const say = t => { if (client) client.postMessage(t); };
    async function worker(){
      while (queue.length){
        const u = queue.shift();
        try {
          if (!validResponse(u,await c.match(u))) {
            const res = await fetch(new Request(u,{cache:'reload'}));
            await putValid(c,u,res);
          }
        } catch (_) {}
        done++;
        if (done % 4 === 0 || done === URLS.length)
          say({ type:'progress',done,total:URLS.length,version:VERSION });
      }
    }
    await Promise.all([worker(),worker(),worker(),worker()]);
    const have = await cachedCount();
    if (have === URLS.length) {
      for (const name of await caches.keys()) if (name !== CACHE && name.startsWith('rc-play-')) await caches.delete(name);
    }
    say({type:have===URLS.length?'ready':'incomplete',have,total:URLS.length,bytes:self.OFFLINE.bytes,version:VERSION});
  })();
  try { await downloading; } finally { downloading = null; }
}
self.addEventListener('message', e => {
  const msg = e.data || {};
  const client = e.source;
  if (msg.type === 'download') e.waitUntil(downloadAll(client));
  else if (msg.type === 'status'){
    e.waitUntil((async () => {
      const have = await cachedCount();
      client && client.postMessage({
        type: 'status', have, total: URLS.length,
        ready: have === URLS.length, bytes: self.OFFLINE.bytes, version: VERSION
      });
    })());
  }
});
