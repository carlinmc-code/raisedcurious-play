import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {test} from 'node:test';

const source=readFileSync(new URL('../assets/common.js',import.meta.url),'utf8');
function setup(dpr=1,reset=true){
  const scope={devicePixelRatio:dpr,navigator:{},location:{protocol:'http:'}};
  vm.createContext(scope);
  vm.runInContext(source.replace(/export /g,''),scope);
  let width=300,height=150,writes=0,resets=0;
  const ctx={setTransform(...args){this.transform=args;}};
  if(reset)ctx.reset=()=>{resets++;};
  const canvas={clientWidth:390,get width(){return width;},set width(v){width=v;writes++;},get height(){return height;},set height(v){height=v;writes++;},getContext(){return ctx;}};
  return {scope,canvas,ctx,stats:()=>({writes,resets}),fit:(h)=>scope.fitCanvas(canvas,h)};
}
test('unchanged animation frames do not resize the backing bitmap',()=>{
  const s=setup(2);s.fit(500);
  for(let i=0;i<600;i++)s.fit(500);
  assert.equal(s.canvas.width,780);assert.equal(s.canvas.height,1000);
  assert.deepEqual(s.stats(),{writes:2,resets:600});
  assert.deepEqual(s.ctx.transform,[2,0,0,2,0,0]);
});
test('resizing, changing height and changing DPR still resize correctly',()=>{
  const s=setup(1);s.fit(500);s.canvas.clientWidth=1024;s.fit(600);
  assert.equal(s.canvas.width,1024);assert.equal(s.canvas.height,600);
  s.scope.devicePixelRatio=3;const result=s.fit(600);
  assert.equal(s.canvas.width,2048);assert.equal(result.dpr,2);
  assert.equal(result.w,1024);assert.equal(result.h,600);
  assert.deepEqual(s.stats(),{writes:6,resets:0});
});
test('browsers without reset retain the original behavior',()=>{
  const s=setup(1,false);for(let i=0;i<3;i++)s.fit(500);
  assert.deepEqual(s.stats(),{writes:6,resets:0});
});
test('zero CSS width and missing DPR preserve existing fallbacks',()=>{
  const s=setup();s.canvas.clientWidth=0;s.scope.devicePixelRatio=undefined;
  const r=s.fit();assert.equal(r.w,900);assert.equal(r.h,520);assert.equal(r.dpr,1);
});
