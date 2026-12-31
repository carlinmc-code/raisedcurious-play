const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const url=process.env.NOISE_URL||'http://127.0.0.1:8793';
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const context=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true,isMobile:true});
 await context.addInitScript(()=>{
  window.played=[];
  const orig=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.buffer?.length>100)window.played.push({rate:this.playbackRate.value,duration:this.buffer.duration});
   return orig.apply(this,args);
  };
 });
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 let count=0;
 const check=(test,ok)=>{assert.ok(ok,test);console.log('PASS',test);count++};
 const waitPlay=async n=>{await page.waitForFunction(n=>played.length>=n,n,{timeout:10000});return page.evaluate(()=>played.at(-1))};
 await page.goto(url+'/noises/');
 await page.waitForFunction(()=>typeof THEMES!=='undefined' && cells.length===12);
 check('nine selector buttons',await page.locator('.kit-tool').count()===9);
 for(const id of ['keys','drums','horn','barn','space','bells','rainbow-xylophone','wood-marimba','tube-chime']){
  await page.locator('button[title="'+id+'"]').tap();
  await page.waitForTimeout(200);
  check(id+' selected',await page.evaluate(id=>theme.id===id,id));
  const c=await page.evaluate(()=>cellOf(0)),n=await page.evaluate(()=>played.length);
  await page.touchscreen.tap(c.cx,c.cy);
  await waitPlay(n+1);
  check(id+' starts decoded audio',await page.evaluate(()=>Sound.ctx.state==='running'));
 }
 for(const size of [{width:390,height:844},{width:844,height:390},{width:768,height:1024},{width:1024,height:768}]){
  await page.setViewportSize(size);
  await page.waitForTimeout(120);
  check('selector and all notes visible '+size.width+'x'+size.height,await page.evaluate(()=>{
   const tr=document.querySelector('.kit-tray').getBoundingClientRect();
   return [...document.querySelectorAll('.kit-tool')].every(b=>{const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})&&[...document.querySelectorAll('.instrument-note')].every(b=>{const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.bottom<=tr.top});
  }));
 }
 const client=await context.newCDPSession(page);
 const points=await page.evaluate(()=>[0,1,2,3,4].map(i=>{const c=cellOf(i);return {x:c.cx,y:c.cy,id:1}}));
 let n=await page.evaluate(()=>played.length);
 await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[points[0]]});
 for(const point of points.slice(1)){await page.waitForTimeout(90);await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point]});}
 await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await waitPlay(n+5);check('real CDP touchscreen sweep strikes five notes',true);
 const notes=page.locator('.instrument-note');
 n=await page.evaluate(()=>played.length);
 await notes.nth(9).focus();await page.keyboard.press('Enter');await waitPlay(n+1);check('keyboard note activation',true);
 await page.emulateMedia({reducedMotion:'reduce'});check('reduced motion preference applied',await page.evaluate(()=>reducedMotion.matches));
 await page.waitForFunction(()=>navigator.serviceWorker.controller);
 const status=await page.evaluate(()=>new Promise((resolve,reject)=>{
  let timer=setTimeout(()=>reject(Error('download timeout')),35000);
  navigator.serviceWorker.addEventListener('message',function on(e){if(e.data.type==='ready'||e.data.type==='incomplete'){clearTimeout(timer);navigator.serviceWorker.removeEventListener('message',on);resolve(e.data)}});
  navigator.serviceWorker.controller.postMessage({type:'download'});
 }));
 check('offline download reported completion',status.type==='ready'&&status.have===status.total);
 await context.setOffline(true);await page.reload({waitUntil:'domcontentloaded'}); await page.waitForFunction(()=>typeof THEMES!=='undefined');
 await page.locator('button[title="wood-marimba"]').tap();n=await page.evaluate(()=>played.length);const c=await page.evaluate(()=>cellOf(5));await page.touchscreen.tap(c.cx,c.cy);await waitPlay(n+1);check('offline reload and new marimba audio',true);
 check('no browser page errors',errors.length===0);
 console.log('PASS TOTAL',count);await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
