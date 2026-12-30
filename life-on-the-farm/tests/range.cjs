const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const context={self:{addEventListener(){}},Response,Headers,URL};vm.createContext(context);vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../sw.js'),'utf8'),context);
(async()=>{const bytes=new Uint8Array([0,1,2,3,4,5]);const request=range=>({url:'https://example.test/assets/audio/fx-cow.mp3',headers:new Headers({range})});
for(const [header,expect,status] of [['bytes=1-3',[1,2,3],206],['bytes=4-',[4,5],206],['bytes=-2',[4,5],206],['bytes=7-',[],416],['bytes=3-1',[],416],['bytes=-0',[],416]]){const res=await context.cachedRange(request(header),new Response(bytes,{headers:{'Content-Type':'audio/mpeg'}}));assert.equal(res.status,status);assert.deepEqual([...new Uint8Array(await res.arrayBuffer())],expect)}
console.log('PASS: cached audio byte range responses (6 cases)');})().catch(e=>{console.error(e);process.exitCode=1});
