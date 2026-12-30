import {boot,Sound,settings,clamp} from '../assets/toy.js?v=a984c8151cc7';
import {emoji,cloud,round,burst,particles} from '../assets/new-toys.js?v=1';
import {createYard,connectLine,addTrain,tickYard,erase,point,key,COLS,ROWS,createDelivery,tickDelivery} from './model.js?v=2';
let freeYard=createYard(),yard=freeYard,delivery=null,tool='track',last=null,dragId=null,W=0,H=0,cell=40,ox=0,oy=0,clock=0,fx=[];
function layout(a){W=a.W;H=a.H;cell=Math.min(76,(W-20)/COLS,Math.max(140,H-290)/ROWS);ox=(W-COLS*cell)/2;oy=90+Math.max(0,(H-290-ROWS*cell)/2);}
function pos(k){const [x,y]=point(k);return [ox+(x+.5)*cell,oy+(y+.5)*cell];}
function tile(x,y){const a=Math.floor((x-ox)/cell),b=Math.floor((y-oy)/cell);return a>=0&&a<COLS&&b>=0&&b<ROWS?[a,b]:null;}
function tap(x,y,id){
  const p=tile(x,y);if(!p)return;last=p;dragId=id;const k=key(...p);
  if(delivery&&tool==='erase'&&yard.stations.has(k))return;
  if(tool==='erase')erase(yard,k);
  if(tool==='station'){if(!yard.stations.has(k)&&yard.stations.size>=6)return;yard.stations.set(k,yard.stations.size%3);}
  if(tool==='tunnel'){if(yard.edges.has(k))yard.tunnels.has(k)?yard.tunnels.delete(k):yard.tunnels.add(k);}
  if(tool==='switch')yard.switches.set(k,(yard.switches.get(k)||0)+1);
  Sound.tap();burst(fx,x,y,['✨'],3);
}
function move(x,y,id){
  if(id!==dragId)return;const p=tile(x,y);if(!p||!last)return;
  if(tool==='track')connectLine(yard,last,p);
  if(tool==='erase'&&(!delivery||!yard.stations.has(key(...p))))erase(yard,key(...p));last=p;
}
function engine(ctx,x,y,angle,color,cargo){
  const u=cell/64;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(u,u);
  round(ctx,-57,-15,25,25,5,'#C9922A');if(cargo)emoji(ctx,'📦',-45,-18,22);
  ctx.fillStyle='#4A4540';for(const wx of [-52,-38,-12,7,25]){ctx.beginPath();ctx.arc(wx,13,6,0,7);ctx.fill();}
  round(ctx,-21,-15,52,23,8,['#C4522A','#2A6B8A','#2D5A3D'][color]);
  round(ctx,-20,-35,21,24,3,'#2D5A3D');round(ctx,-16,-30,12,12,2,'#DCEFF4');
  round(ctx,-25,-40,31,7,3,'#C9922A');round(ctx,19,-28,7,17,2,'#4A4540');
  ctx.fillStyle='#FAF7F0';ctx.beginPath();ctx.arc(31,-4,5,0,7);ctx.fill();ctx.restore();
}
function draw(a,dt){
  const ctx=a.ctx;clock+=dt;ctx.fillStyle='#DCEAD2';ctx.fillRect(0,0,W,H);
  cloud(ctx,W*.2,103,.65);cloud(ctx,W*.82,125,.8);
  const forest=['🌳','🌲','🌳','🌲'];for(let i=0;i<4;i++)emoji(ctx,forest[i],ox+(i*2.4+.8)*cell,oy+cell*.1,cell*.8);
  round(ctx,ox,oy,COLS*cell,ROWS*cell,22,'rgba(250,247,240,.55)');
  ctx.fillStyle='rgba(45,90,61,.14)';for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){ctx.beginPath();ctx.arc(ox+(x+.5)*cell,oy+(y+.5)*cell,2,0,7);ctx.fill();}
  const edges=[];for(const [k,ns] of yard.edges)for(const n of ns)if(k<n)edges.push([k,n]);
  ctx.lineCap='round';
  for(const [k,n] of edges){
    const [x,y]=pos(k),[xx,yy]=pos(n),ang=Math.atan2(yy-y,xx-x);ctx.save();ctx.translate(x,y);ctx.rotate(ang);
    ctx.strokeStyle='#A18462';ctx.lineWidth=cell*.11;
    for(let d=0;d<cell;d+=cell/5){ctx.beginPath();ctx.moveTo(d,-cell*.17);ctx.lineTo(d,cell*.17);ctx.stroke();}
    ctx.strokeStyle='#525E59';ctx.lineWidth=cell*.065;for(const side of [-1,1]){ctx.beginPath();ctx.moveTo(0,side*cell*.11);ctx.lineTo(cell,side*cell*.11);ctx.stroke();}
    ctx.restore();
  }
  for(const [k,n] of yard.stations){const [x,y]=pos(k);emoji(ctx,['🏠','🏡','🏘️'][n%3],x,y-cell*.6,cell*.65);round(ctx,x-cell*.4,y-cell*.22,cell*.8,cell*.12,3,'#C9922A');}
  for(const [k,ns] of yard.edges)if(ns.size>2){const [x,y]=pos(k);ctx.fillStyle='#C9922A';ctx.beginPath();ctx.arc(x,y,cell*.15,0,7);ctx.fill();emoji(ctx,'↪️',x,y,cell*.32,(yard.switches.get(k)||0)*Math.PI/2);}
  for(const t of yard.trains){const [x,y]=pos(t.from),[xx,yy]=pos(t.to);engine(ctx,x+(xx-x)*t.p,y+(yy-y)*t.p,Math.atan2(yy-y,xx-x),t.color,t.cargo);}
  for(const k of yard.tunnels){const [x,y]=pos(k);emoji(ctx,'⛰️',x,y-cell*.12,cell*1.2);}
  if(tool==='track'&&last){const [x,y]=pos(key(...last));ctx.strokeStyle='rgba(196,82,42,.5)';ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,cell*.3,0,7);ctx.stroke();}
  if(delivery){
    const [x,y]=pos(delivery.task.destination);
    ctx.save();ctx.strokeStyle='#C4522A';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,cell*.44,0,Math.PI*2);ctx.stroke();ctx.restore();
    emoji(ctx,delivery.complete?'✅':delivery.task.cargo,x,y-cell*.95,cell*.72);
    const py=Math.max(76,oy-12);
    round(ctx,Math.max(6,W/2-88),py-32,176,38,12,'#FAF7F0');
    emoji(ctx,delivery.task.cargo,W/2-58,py-13,28);
    emoji(ctx,delivery.complete?'✅':'➡️',W/2,py-13,26);
    emoji(ctx,delivery.task.place,W/2+58,py-13,28);
  }
  particles(ctx,fx,dt,settings.motion);
}
const api=boot({title:'Train Yard',coach:[{type:'drag',from:[.25,.28],to:[.65,.28]}],onResize:layout,
  onReset(){if(delivery){delivery=createDelivery(delivery.index);yard=delivery.yard;}else{freeYard=createYard();yard=freeYard;}fx=[];last=null;updateAction();},onDown:tap,onMove:move,onUp(x,y,id){if(id===dragId){last=null;dragId=null;}},
  tick(dt,a){const arrival=t=>{const [x,y]=pos(t.from);burst(fx,x,y,['❤️','📦','✨'],8);Sound.ding();};
    if(delivery)tickDelivery(delivery,dt,t=>{arrival(t);updateAction();});else tickYard(yard,dt,arrival);draw(a,dt);}});
const go=api.action('🚂','Send a train','',()=>{
  if(delivery){
    if(delivery.complete){delivery=createDelivery(delivery.index+1);yard=delivery.yard;fx=[];}
    else delivery.started=!delivery.started;
    updateAction();Sound.tap();return;
  }
  if(!addTrain(yard))for(const t of yard.trains)t.wait=0;Sound.tone(420,.2,'sine',.04,200);
});
function updateAction(){
  const icon=delivery?(delivery.complete?'➡️':delivery.started?'⏸️':'🚂'):'🚂';
  const label=delivery?(delivery.complete?'Next delivery':delivery.started?'Pause train':'Deliver cargo'):'Send a train';
  go.querySelector('.ico').textContent=icon;go.querySelector('.lbl').textContent=label;go.setAttribute('aria-label',label);
}
const tools=api.tray([{id:'delivery',icon:'📦',name:'Delivery missions'},{id:'track',icon:'🛤️',name:'Draw tracks'},{id:'station',icon:'🏠',name:'Add a station'},{id:'switch',icon:'🔀',name:'Turn a junction'},{id:'tunnel',icon:'⛰️',name:'Add a tunnel'},{id:'erase',icon:'🧽',name:'Clear a track'}],id=>{
  if(id==='delivery'){
    if(delivery){delivery=null;yard=freeYard;tool='track';}
    else{delivery=createDelivery();yard=delivery.yard;tool='switch';}
    fx=[];last=null;dragId=null;updateAction();
    const mode=tools.querySelector('[data-id="delivery"]');mode.setAttribute('aria-pressed',String(!!delivery));mode.setAttribute('aria-label',delivery?'Return to free play':'Delivery missions');mode.querySelector('span').textContent=delivery?'🛤️':'📦';
    tools.querySelectorAll('button').forEach(b=>b.classList.toggle('sel',b.dataset.id===tool));
  }else{tool=id;last=null;}
},tool);
tools.querySelector('[data-id="delivery"]').setAttribute('aria-pressed','false');

