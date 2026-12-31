const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto'),cp=require('node:child_process'),path=require('node:path');
const base=path.join(__dirname,'..'),manifest=JSON.parse(fs.readFileSync(path.join(base,'assets/audio/manifest.json'))),provenance=JSON.parse(fs.readFileSync(path.join(base,'assets/audio/provenance.json')));
assert.equal(Object.keys(manifest.effects).length,22);assert.equal(Object.keys(manifest.voices).length,40);
const unique=new Set();
for(const kind of ['effects','voices'])for(const [key,url] of Object.entries(manifest[kind])){
 assert.match(url,/^\.\/assets\/audio\/[a-z-]+\.mp3$/);
 const file=path.join(base,url),data=fs.readFileSync(file),sha=crypto.createHash('sha256').update(data).digest('hex');
 assert.equal(sha,provenance[kind][key].sha256);assert(!unique.has(sha));unique.add(sha);
 const seconds=Number(cp.execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',file],{encoding:'utf8'}).trim());
 assert(seconds>0.15&&seconds<15,key+' duration '+seconds);
}
console.log('PASS: 62 local audio clips; exact key, checksum, unique content and MP3 duration.');

