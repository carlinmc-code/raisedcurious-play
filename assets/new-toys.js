/* Drawing helpers used only by the five new toys. Existing games are untouched. */
export const colors={cream:'#FAF7F0',ink:'#1C1A16',forest:'#2D5A3D',rust:'#C4522A',gold:'#C9922A'};
export function round(ctx,x,y,w,h,r,fill,stroke){
  ctx.beginPath();ctx.roundRect(x,y,w,h,r);
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.stroke();}
}
export function emoji(ctx,icon,x,y,size,angle=0){
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);
  ctx.font=size+'px "Apple Color Emoji","Segoe UI Emoji",sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(icon,0,0);ctx.restore();
}
export function cloud(ctx,x,y,s=1){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle='rgba(255,255,255,.75)';
  ctx.beginPath();ctx.ellipse(0,0,34,12,0,0,7);ctx.ellipse(-14,-8,18,15,0,0,7);ctx.ellipse(10,-12,22,17,0,0,7);ctx.fill();ctx.restore();
}
export function burst(list,x,y,icons=['✨'],n=9){
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2;list.push({x,y,vx:Math.cos(a)*(25+Math.random()*45),vy:Math.sin(a)*45-35,age:0,icon:icons[i%icons.length]});}
  if(list.length>80)list.splice(0,list.length-80);
}
export function particles(ctx,list,dt,motion=true){
  for(let i=list.length-1;i>=0;i--){
    const p=list[i];p.age+=dt;if(p.age>1.2){list.splice(i,1);continue;}
    if(motion){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=35*dt;}
    ctx.save();ctx.globalAlpha=Math.min(1,(1.2-p.age)*2);emoji(ctx,p.icon,p.x,p.y,22);ctx.restore();
  }
}
export function hint(ctx,icon,x,y,r=28){
  ctx.save();ctx.globalAlpha=.8;ctx.fillStyle='rgba(255,255,255,.8)';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();emoji(ctx,icon,x,y,r*1.1);ctx.restore();
}
