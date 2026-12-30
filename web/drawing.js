'use strict';

// Smooth in drawing space with a symmetric distance window. The two
// endpoints stay pinned even when the user draws slowly or stops abruptly.
function smoothInk(raw,amount,state={}){
  if(!amount||raw.length<6)return raw;
  const count=raw.length/2,radius=1+amount*.32;
  const dist=state.dist??=[0],out=state.filtered??=[];
  const previous=dist.length;
  if(previous===count)return out;
  for(let i=previous;i<count;i++)dist[i]=dist[i-1]+Math.hypot(raw[2*i]-raw[2*i-2],raw[2*i+1]-raw[2*i-1]);
  // Only points within a radius of the previous tip can change. Keep
  // cumulative lengths to make the incremental and final path identical.
  let start=previous-1;
  while(start>1&&dist[previous-1]-dist[start-1]<=radius)start--;
  start=Math.max(1,start);
  let first=start;
  while(first>0&&dist[start]-dist[first-1]<=radius)first--;
  out[0]=raw[0];out[1]=raw[1];
  for(let i=start;i<count-1;i++){
    const r=Math.min(radius,dist[i],dist[count-1]-dist[i]);
    while(first<i&&dist[i]-dist[first]>radius)first++;
    let x=0,y=0,total=0;
    for(let j=first;j<count&&dist[j]-dist[i]<r;j++){
      const d=Math.abs(dist[j]-dist[i]);
      if(d>=r)continue;
      const weight=(1-d/r)**2*(dist[Math.min(j+1,count-1)]-dist[Math.max(0,j-1)]);
      x+=raw[2*j]*weight;y+=raw[2*j+1]*weight;total+=weight;
    }
    out[2*i]=total?x/total:raw[2*i];out[2*i+1]=total?y/total:raw[2*i+1];
  }
  out[raw.length-2]=raw.at(-2);out[raw.length-1]=raw.at(-1);
  return out;
}
function liveInk(t){return smoothInk(t.p,t.brush.smoothing,t)}
// Subdivide the same quadratics used by trace(). Dot positions follow arc
// length, independently of how fast events arrived or how far we zoom in.
function flattenInk(p,tolerance=.12){
  const out=[p[0],p[1]];
  function curve(x,y,bx,by,ex,ey,depth){
    if(depth===14||Math.hypot(x-2*bx+ex,y-2*by+ey)<4*tolerance){out.push(ex,ey);return}
    const u=(x+bx)/2,v=(y+by)/2,i=(bx+ex)/2,j=(by+ey)/2,m=(u+i)/2,n=(v+j)/2;
    curve(x,y,u,v,m,n,depth+1);curve(m,n,i,j,ex,ey,depth+1);
  }
  for(let i=2;i<p.length-2;i+=2)curve(out.at(-2),out.at(-1),p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2,0);
  if(p.length>2)out.push(p.at(-2),p.at(-1));
  return out;
}
function stamps(p,width,spacing){
  const flat=flattenInk(p),step=width*spacing/100,dots=flat.slice(0,2);
  if(!(step>0))return dots;
  let left=step;
  for(let i=2;i<flat.length;i+=2){
    const x=flat[i-2],y=flat[i-1],dx=flat[i]-x,dy=flat[i+1]-y,len=Math.hypot(dx,dy);
    if(!len)continue;
    for(;left<=len;left+=step)dots.push(x+dx*left/len,y+dy*left/len);
    left-=len;
  }
  return dots;
}
const dotCache=new WeakMap();
function showStamps(brush,scale=1){
  // Render a continuous path while the scallop between overlapping
  // stamps is subpixel. Keep the spacing for deeper views.
  return brush.spacing>1&&(brush.spacing>=85||brush.width*scale*(brush.spacing/100)**2>.24);
}
function dotList(o){
  if(!dotCache.has(o.p))dotCache.set(o.p,stamps(o.p,o.width,o.spacing));
  return dotCache.get(o.p);
}
function dotPath(path,dots,r){
  for(let i=0;i<dots.length;i+=2){path.moveTo(dots[i]+r,dots[i+1]);path.arc(dots[i],dots[i+1],r,0,2*Math.PI)}
}
function drawInk(g,p,brush){
  g.save();g.beginPath();g.strokeStyle=g.fillStyle=brush.color;g.lineWidth=brush.width;g.lineJoin=g.lineCap='round';
  if(showStamps(brush,g.getTransform().a)){dotPath(g,stamps(p,brush.width,brush.spacing),brush.width/2);g.fill()}
  else{trace(g,p);g.stroke()}
  g.restore();
}
function addSample(t,x,y){
  if(Math.hypot(x-t.p.at(-2),y-t.p.at(-1))>.45)t.p.push(x,y);
}
function advanceTip(t,now){
  const a=t.target,dt=Math.max(0,now-t.lastTime),alpha=1-Math.exp(-dt/38);
  t.lastTime=now;
  const tip=t.tip;
  tip.x+=(a.x-tip.x)*alpha;tip.y+=(a.y-tip.y)*alpha;
  const following=Math.hypot(tip.x-a.x,tip.y-a.y)>.45;
  if(!following){tip.x=a.x;tip.y=a.y}
  addSample(t,tip.x,tip.y);
  return following;
}
function finishInk(t){
  if(t.target)addSample(t,t.target.x,t.target.y);
  const o=makeStroke(smoothInk(t.p,t.brush.smoothing),t.brush.width,t.brush.color,t.origin.x,t.origin.y,t.s);
  if(t.brush.spacing>1)o.spacing=t.brush.spacing;
  return o;
}

const handles=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]];
function stretch(o,base,handle,dx,dy,zoom,locked){
  const {plus:offset,diff:between}=typeof module!=='undefined'?require('./geometry.js'):{plus,diff};
  const [hx,hy]=handle,w=base.w*zoom,h=base.h*zoom;
  const rx=hx?1+hx*dx/w:1,ry=hy?1+hy*dy/h:1;
  let sx=Math.max(.0001,rx),sy=Math.max(.0001,ry);
  if(locked){
    const len=Math.hypot(hx*w,hy*h);
    sx=sy=Math.max(.0001,1+(hx*dx*(w/len)+hy*dy*(h/len))/len);
  }
  const ax=hx<0?base.w:hx===0?base.w/2:0,ay=hy<0?base.h:hy===0?base.h/2:0;
  return {...o,x:offset(o.x,(between(o.x,base.x)-ax)*(sx-1)),y:offset(o.y,(between(o.y,base.y)-ay)*(sy-1)),
    w:o.w*sx,h:o.h*sy,s:o.s*sx,sy:(o.sy??o.s)*sy};
}
function inLoop(x,y,p){
  let inside=false;
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    if((p[i+1]>y)!==(p[j+1]>y)&&x<(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1])+p[i])inside=!inside;
  }
  return inside;
}
function squaredDistance(x,y,ax,ay,bx,by){
  const dx=bx-ax,dy=by-ay;
  const u=Math.min(1,Math.max(0,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));
  return (x-ax-u*dx)**2+(y-ay-u*dy)**2;
}
// A lasso may fold into an object's bounding box without touching its ink.
// Check the actual path including segment crossings and the brush footprint.
function containsPath(loop,path,radius,separate=false){
  if(!inLoop(path[0],path[1],loop))return false;
  const rr=radius*radius;
  for(let i=0;i<path.length;i+=2){
    const a=path[i],b=path[i+1],x=separate||i===0?a:path[i-2],y=separate||i===0?b:path[i-1];
    if(separate&&!inLoop(a,b,loop))return false;
    const left=Math.min(a,x)-radius,right=Math.max(a,x)+radius,top=Math.min(b,y)-radius,bottom=Math.max(b,y)+radius;
    for(let j=0,k=loop.length-2;j<loop.length;k=j,j+=2){
      const u=loop[k],v=loop[k+1],s=loop[j],t=loop[j+1];
      if(Math.max(u,s)<left||Math.min(u,s)>right||Math.max(v,t)<top||Math.min(v,t)>bottom)continue;
      const orient=(ax,ay,bx,by,cx,cy)=>(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);
      if(orient(a,b,x,y,u,v)*orient(a,b,x,y,s,t)<0&&orient(u,v,s,t,a,b)*orient(u,v,s,t,x,y)<0)return false;
      if(squaredDistance(a,b,u,v,s,t)<rr||squaredDistance(u,v,x,y,a,b)<rr||squaredDistance(s,t,x,y,a,b)<rr)return false;
    }
  }
  return true;
}
function enclosed(o,loop,origin,z){
  const sx=o.s*z,sy=(o.sy??o.s)*z,ox=origin.x,oy=origin.y;
  const local=loop.map((n,i)=>i%2?(n-oy)/sy:(n-ox)/sx);
  const w=o.w/o.s,h=o.h/(o.sy??o.s),r=(o.width||0)/2;
  if(o.kind==='ink'){
    if(o.spacing>1)return containsPath(local,dotList(o),r,true);
    return containsPath(local,flattenInk(o.p,Math.max(.01,.25/Math.max(sx,sy))),r);
  }
  if(o.kind==='line')return containsPath(local,[r,o.flip?h-r:r,w-r,o.flip?r:h-r],r);
  if(o.kind==='ellipse'){
    const points=[],n=Math.min(1024,Math.max(32,Math.ceil(Math.sqrt(Math.max(w*sx,h*sy))*5)));
    for(let i=0;i<=n;i++){const a=i*2*Math.PI/n;points.push(w/2+(w/2-r)*Math.cos(a),h/2+(h/2-r)*Math.sin(a))}
    return containsPath(local,points,r);
  }
  return containsPath(local,[0,0,w,0,w,h,0,h,0,0],0);
}
if(typeof module!=='undefined')module.exports={smoothInk,liveInk,flattenInk,stamps,stretch,containsPath,enclosed,inLoop,advanceTip,handles};
