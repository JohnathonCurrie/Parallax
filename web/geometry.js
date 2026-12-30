'use strict';
const clamp=(a,l,h)=>Math.max(l,Math.min(a,h));
const MIN_Z=1e-6, MAX_Z=1e10;
const overlaps=(a,b)=>a.x<=b.x+b.w&&a.x+a.w>=b.x&&a.y<=b.y+b.h&&a.y+a.h>=b.y;
function bounds(objects){
  let x=Infinity,y=Infinity,r=-Infinity,b=-Infinity;
  for(const o of objects){x=Math.min(x,o.x);y=Math.min(y,o.y);r=Math.max(r,o.x+o.w);b=Math.max(b,o.y+o.h)}
  return {x,y,w:r-x,h:b-y};
}
function world(c,x,y){return {x:c.x+x/c.z,y:c.y+y/c.z}}
function zoomAt(c,x,y,z){
  const p=world(c,x,y);
  z=clamp(z,MIN_Z,MAX_Z);
  return {x:p.x-x/z,y:p.y-y/z,z};
}
// Each size class has a sparse grid. A shape touches at most four cells.
// For wide views we scan occupied cells instead of walking empty ones.
class Spatial {
  levels=new Map();
  cells(o,create,fn){
    const e=Math.ceil(Math.log2(Math.max(o.w,o.h,1e-13)));
    let grid=this.levels.get(e);
    if(!grid){if(!create)return;this.levels.set(e,grid=new Map())}
    const step=2**e;
    const x=Math.floor(o.x/step), y=Math.floor(o.y/step);
    for(let a=0;a<=1;a++)for(let b=0;b<=1;b++){
      const key=(x+a)+','+(y+b);
      if(create&&!grid.has(key))grid.set(key,new Set());
      const cell=grid.get(key);
      if(cell){fn(cell);if(!cell.size)grid.delete(key)}
    }
    if(!grid.size)this.levels.delete(e);
  }
  add(o){this.cells(o,true,s=>s.add(o))}
  remove(o){this.cells(o,false,s=>s.delete(o))}
  query(box,minSize=0){
    const result=new Set();
    function include(cell){if(cell)for(const o of cell)if(overlaps(o,box))result.add(o)}
    for(const [e,grid] of this.levels){
      const step=2**e;
      if(step<minSize)continue;
      const x=Math.floor(box.x/step),y=Math.floor(box.y/step);
      const nx=Math.floor((box.x+box.w)/step)-x+1,ny=Math.floor((box.y+box.h)/step)-y+1;
      if(nx*ny>grid.size*2){for(const cell of grid.values())include(cell)}
      else for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)include(grid.get((x+i)+','+(y+j)));
    }
    return Array.from(result).sort((a,b)=>a.order-b.order);
  }
}
function makeStroke(p,width,color,x,y,s){
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
  for(let i=0;i<p.length;i+=2){l=Math.min(l,p[i]);t=Math.min(t,p[i+1]);r=Math.max(r,p[i]);b=Math.max(b,p[i+1])}
  l-=width/2;t-=width/2;
  return {kind:'ink',x:x+l*s,y:y+t*s,w:(r-l+width/2)*s,h:(b-t+width/2)*s,
    p:p.map((n,i)=>n-(i%2?t:l)),s,width,color};
}
function trace(path,p){
  path.moveTo(p[0],p[1]);
  if(p.length==2){path.lineTo(p[0]+0.00001,p[1]);return}
  for(let i=2;i<p.length-2;i+=2)
    path.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2);
  path.lineTo(p.at(-2),p.at(-1));
}
function resizeObject(o,base,ratio){
  return {...o,x:base.x+(o.x-base.x)*ratio,y:base.y+(o.y-base.y)*ratio,
    w:o.w*ratio,h:o.h*ratio,s:o.s*ratio};
}
if(typeof module!='undefined')module.exports={Spatial,bounds,overlaps,world,zoomAt,makeStroke,resizeObject,MIN_Z,MAX_Z};
