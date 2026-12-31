const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{let p=path.join(root,new URL(req.url,'http://localhost').pathname);if(p.endsWith('/'))p+='index.html';try{res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});res.end(fs.readFileSync(p))}catch(e){res.writeHead(404);res.end()}}).listen(0,'127.0.0.1');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']});
const failures=[];
try{
 for(const [width,height,angle] of [[1024,768,90],[768,1024,0],[390,844,0],[844,327,270]]){
  const ctx=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true,serviceWorkers:'block'});
  await ctx.addInitScript(({angle})=>{
    Object.defineProperty(screen.orientation,'angle',{value:angle,configurable:true});
    Object.defineProperty(DeviceMotionEvent,'requestPermission',{value:async()=> 'granted'});
    window.sim=(x,y,z)=>window.dispatchEvent(new DeviceMotionEvent('devicemotion',{accelerationIncludingGravity:{x,y,z}}));
  },{angle});
  const page=await ctx.newPage();
  page.on('pageerror',e=>failures.push(e.message));
  await page.route('https://**/*',r=>r.abort());
  await page.goto('http://127.0.0.1:'+server.address().port+'/tilt/#launcher');
  await page.locator('#tiltBtn').click();
  await page.evaluate(()=>{window.pulse=setInterval(()=>sim(0,0,9.8),20)});
  await page.waitForFunction(()=>document.querySelector('#motionGate').hidden);
  const p0=await page.evaluate(()=>({x:marble.x,y:marble.y}));
  await page.mouse.move(width*.6,height*.6);await page.mouse.down();await page.mouse.move(width*.9,height*.2,{steps:8});await page.mouse.up();
  await page.touchscreen.tap(width*.8,height*.7);
  await page.waitForTimeout(200);
  assert.deepEqual(await page.evaluate(()=>({x:marble.x,y:marble.y})),p0,'finger must not steer');
  const raw=angle===90?[0,-4,9]:angle===270?[0,4,9]:[-4,0,9];
  await page.evaluate(raw=>{clearInterval(pulse);window.pulse=setInterval(()=>sim(...raw),20)},raw);
  await page.waitForTimeout(420);
  const p1=await page.evaluate(()=>({x:marble.x,y:marble.y}));
  assert(p1.x>p0.x+5,'accelerometer moves right '+JSON.stringify({p0,p1,angle}));
  assert(Math.abs(p1.y-p0.y)<.01,'no accidental vertical steering');
  await page.evaluate(()=>clearInterval(pulse));await page.waitForTimeout(1400);
  assert.equal(await page.locator('#motionStatus').innerText(),'Tilt to resume');
  await page.evaluate(()=>{window.pulse=setInterval(()=>sim(0,0,9.8),20)});
  await page.waitForFunction(()=>document.querySelector('#motionStatus').hidden);
  assert.equal(await page.locator('#gateHome').getAttribute('href'),'https://launch.raisedcurious.com/');
  assert.equal(await page.locator('.kit-home').getAttribute('href'),'https://launch.raisedcurious.com/');
  await ctx.close();console.log('PASS browser '+width+'×'+height+' '+angle+'°: enable, calibrate, no touch, tilt, stale recovery, home');
 }
 const c=await browser.newContext({viewport:{width:1024,height:768},serviceWorkers:'block'});
 await c.addInitScript(()=>Object.defineProperty(DeviceMotionEvent,'requestPermission',{value:async()=> 'denied'}));
 const p=await c.newPage();p.on('pageerror',e=>failures.push(e.message));
 await p.route('https://**/*',r=>r.abort());await p.goto('http://127.0.0.1:'+server.address().port+'/tilt/');
 await p.locator('#tiltBtn').click();await p.waitForFunction(()=>document.querySelector('#motionTitle').textContent==='Motion not allowed');assert.equal(await p.locator('#tiltBtn').innerText(),'Try again');console.log('PASS browser denied permission and retry');await c.close();
 assert.deepEqual(failures,[]);console.log('PASS zero uncaught browser exceptions');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
