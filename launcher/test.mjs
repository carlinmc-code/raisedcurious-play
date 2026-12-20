import {readFileSync} from 'node:fs';import {parsePlay,playGames,validateExternal,merge} from './catalog.mjs';import assert from 'node:assert/strict';import vm from 'node:vm';
const read=n=>readFileSync(new URL(n,import.meta.url),'utf8'),rows=JSON.parse(read('play-rows.json'));
const literal="const games=["+rows.map(r=>JSON.stringify(r)).join(',')+"];";
assert.deepEqual(parsePlay(literal),rows);
assert.equal(parsePlay("const games=[['🎮','New Game','Tap','new-game/','LITTLE · BUILD']];").length,1);
assert.equal(parsePlay("const games=[foo()];").length,0);
assert.equal(playGames([['a','b','c','https://not-ours.example/','BUILD']]).length,0);
assert.equal(validateExternal({games:[{id:'shop',title:'Shop',url:'https://shop.raisedcurious.com',category:'Learn'}]}).length,0);
const all=merge(validateExternal(JSON.parse(read('catalog.external.json'))),playGames(rows));assert.equal(all.length,rows.length+JSON.parse(read('catalog.external.json')).games.length);
const src=read('shell.html').replace('__FALLBACK_JSON__',JSON.stringify(all));new vm.Script(src.match(/<script>([\s\S]*)<\/script>/)[1]);
const saved=new Map(),env={DATA:{get:async(k,opts)=>opts?.type==='json'?(saved.has(k)?JSON.parse(saved.get(k)):null):saved.get(k)||null,put:async(k,v)=>saved.set(k,v)}},oldFetch=globalThis.fetch;
try{globalThis.fetch=async url=>new Response(url.endsWith('catalog.external.json')?read('catalog.external.json'):literal);
const worker=(await import('./worker.mjs')).default,ctx={waitUntil(){}};
let data=await(await worker.fetch(new Request('https://launch.raisedcurious.com/api/games'),env,ctx)).json();assert.equal(data.games.length,all.length);assert.equal(data.source,'live');
let app=await worker.fetch(new Request('https://launch.raisedcurious.com/'),env,ctx);assert.equal(app.status,200);assert.match(await app.text(),/Curious Club/);assert.match(app.headers.get('Content-Security-Policy'),/frame-src/);
let manifest=await(await worker.fetch(new Request('https://launch.raisedcurious.com/manifest.webmanifest'),env,ctx)).json();assert.equal(manifest.display,'standalone');assert.equal(manifest.icons[0].sizes,'512x512');
globalThis.fetch=async()=>{throw Error('offline')};const fallback=await(await worker.fetch(new Request('https://launch.raisedcurious.com/api/games'),env,ctx)).json();assert.equal(fallback.games.length,all.length);assert.equal(fallback.source,'saved');
console.log('PASS: literal catalog, safe URLs, '+all.length+' merged games, JavaScript, manifest, live and fallback catalogs');
}finally{globalThis.fetch=oldFetch}
