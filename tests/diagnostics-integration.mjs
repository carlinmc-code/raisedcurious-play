import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import {createHash} from 'node:crypto';
const root=path.resolve(import.meta.dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),digest=p=>createHash('sha256').update(fs.readFileSync(path.join(root,p))).digest('hex');
const main=read('index.html'),games=vm.runInNewContext(main.match(/const games=(\[[\s\S]*?\]);/)[1]);
const lock=JSON.parse(read('carlinops-modules.lock.json')).modules.M001;
assert.equal(digest('carlinops-modules/0.1.0/diagnostics.mjs'),lock.files['diagnostics.mjs']);
assert.equal(digest(lock.adapter.path),lock.adapter.sha256);
assert.equal(lock.adapter.transport,'none');
const support=read('support/index.html'),bundle=read(lock.adapter.path);
for(const [,name,,slug] of games){const p=read(slug+'index.html');const script=p.indexOf('src="/'+lock.adapter.path+'"');assert.ok(script>=0,name+' debug script missing');assert.ok(p.includes('data-activity="'+slug.slice(0,-1)+'"'));assert.ok(p.indexOf('<script')<=script&&script-p.indexOf('<script')<12,name+' loaded before other scripts');assert.ok(support.includes('href="/'+slug+'#rc-debug"'),name+' support link missing')}
assert.ok(support.includes('href="/#rc-debug"'));assert.ok(main.includes('href="/support/"'));
const offline=read('offline-manifest.js');assert.ok(offline.includes('"/'+lock.adapter.path+'"'));assert.ok(offline.includes('"/support/"'));
const vmContext={window:{location:{hash:''},addEventListener(){throw Error('normal play registered a listener')}},document:{currentScript:{dataset:{app:'raisedcurious-play',activity:'hub',release:'debug-pilot-20261227.1'}}}};
vm.runInNewContext(bundle,vmContext);assert.equal(vmContext.window.RCDebug,undefined);
assert.equal(games.length,46);console.log('PASS: 46 game entries, hub, parent support route, artifact hashes, offline paths, normal-play opt-out');
