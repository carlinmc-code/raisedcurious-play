const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),http=require('http');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{let p=path.join(root,new URL(req.url,'http://localhost').pathname);if(p.endsWith('/'))p+='index.html';try{res.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.mp3':'audio/mpeg','.png':'image/png'}[path.extname(p)]||'application/octet-stream'});res.end(fs.readFileSync(p))}catch{res.writeHead(404);res.end()}}).listen(0,'127.0.0.1');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const ctx=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true,isMobile:true,serviceWorkers:'block'});
 await ctx.route('https://**/*',r=>r.abort());
 const p=await ctx.newPage(),origin='http://127.0.0.1:'+server.address().port;
 const queue=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('rc-support-tickets-v1')||'[]'));
 await p.goto(origin+'/tilt/');await p.locator('.rc-recovery').waitFor();
 await Promise.all([p.waitForEvent('load'),p.locator('.rc-recovery').click()]);assert.equal((await queue()).length,0);
 await p.goto(origin+'/support/');await p.locator('#rc-ticket-enabled').check();assert(await p.locator('#rc-ticket-enabled').isChecked());
 await p.goto(origin+'/tilt/');await p.locator('.rc-recovery').waitFor();
 await p.evaluate(()=>{window.dispatchEvent(new ErrorEvent('error',{message:'SENSITIVE TEST VALUE',filename:'https://private.test/secret'}));window.dispatchEvent(new Event('unhandledrejection'));});
 assert(await p.evaluate(()=>{const e=new Event('gesturestart',{cancelable:true,bubbles:true});return !document.dispatchEvent(e)}));
 assert(await p.evaluate(()=>{const e=new Event('touchmove',{cancelable:true,bubbles:true});Object.defineProperty(e,'touches',{value:[{},{}]});return !document.dispatchEvent(e)}));
 assert(await p.evaluate(()=>{const e=new Event('touchmove',{cancelable:true,bubbles:true});Object.defineProperty(e,'touches',{value:[{}]});return document.dispatchEvent(e)}));
 await Promise.all([p.waitForEvent('load'),p.locator('.rc-recovery').click()]);
 let rows=await queue();assert.equal(rows.length,1);assert.equal(rows[0].activity,'tilt');assert.equal(rows[0].errors[0],1);assert.equal(rows[0].errors[2],1);assert(!JSON.stringify(rows).includes('SENSITIVE'));assert(!JSON.stringify(rows).includes('private.test'));assert.equal(rows[0].imageState,'canvas');assert(rows[0].image.startsWith('data:image/jpeg;base64,'));
 await p.goto(origin+'/paint/');await Promise.all([p.waitForEvent('load'),p.locator('.rc-recovery').click()]);rows=await queue();assert.equal(rows[1].image,null);
 for(const [slug,w,h] of [['tilt',768,1024],['tilt',390,844],['noises',844,390],['circuit',390,844],['frogworld',390,844]]){
   await p.setViewportSize({width:w,height:h});await p.goto(origin+'/'+slug+'/');const button=p.locator('.rc-recovery');await button.waitFor();const rect=await button.boundingBox();assert(rect.x>=0&&rect.y>=0&&rect.x+rect.width<=w+1&&rect.y+rect.height<=h+1);assert(rect.width>=44);
   assert(await button.evaluate(el=>{const b=el.getBoundingClientRect();return document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)===el}));
   assert(await p.locator('meta[name=viewport]').getAttribute('content').then(s=>s.includes('maximum-scale=1')));
 }
 await p.goto(origin+'/support/');assert.equal(await p.locator('#rc-tickets article').count(),2);
 await p.locator('#rc-ticket-enabled').uncheck();assert.equal((await queue()).length,0);
 assert(!((await p.locator('meta[name=viewport]').getAttribute('content')).includes('user-scalable=no')));
 console.log('PASS: default off; parent opt-in; report/reload; error redaction; snapshot allowlist; blocked pinch gestures; normal one-finger scroll; five layout checks; opt-out purge; adult zoom retained');
 await ctx.close();
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
