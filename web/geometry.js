'use strict';
const clamp=(a,l,h)=>Math.max(l,Math.min(a,h));
const MIN_Z=1e-6, MAX_Z=1e240;

// Most boards need only doubles. When an edit would lose fine detail,
// promote the origin to fixed point. Widths and offsets stay local doubles.
const BITS=864, UNIT=2**BITS;
function fixed(n){return typeof n==='bigint'?n:BigInt(Math.round(n*UNIT))}
function diff(a,b){
  return typeof a==='number'&&typeof b==='number'?a-b:Number(fixed(a)-fixed(b))/UNIT;
}
function plus(a,d){
  if(!d)return a;
  if(typeof a==='number'&&Math.abs(a)<Math.abs(d)*1e8)return a+d;
  return fixed(a)+fixed(d);
}
function translated(o,dx,dy){return {...o,x:plus(o.x,dx),y:plus(o.y,dy)}}
function writeCoord(v){
  if(typeof v!=='bigint')return v;
  const hex=(v<0n?-v:v).toString(16), head=hex.replace(/0+$/,'')||'0';
  return (v<0n?'-':'')+head+':'+(hex.length-head.length);
}
function readCoord(v){
  if(typeof v!=='string')return v;
  const [s,n]=v.split(':');
  if(!/^-?[a-f0-9]{1,256}$/.test(s)||!/^\d{1,3}$/.test(n)||Number(n)>256)throw Error('Invalid board coordinate');
  return (s.startsWith('-')?-1n:1n)*BigInt('0x'+s.replace('-',''))<<(4n*BigInt(n));
}
function encodePos(o){return {...o,x:writeCoord(o.x),y:writeCoord(o.y)}}
function decodePos(o){return {...o,x:readCoord(o.x),y:readCoord(o.y)}}
function wireBoard(b){return {...b,cam:encodePos(b.cam),pins:b.pins.map(encodePos)}}
function localBoard(b){return {...b,cam:decodePos(b.cam),pins:b.pins.map(decodePos)}}
// Differences usually compress better than absolute samples. Never quantize.
// Use the original array if even one delta cannot be reversed exactly.
function wireItem(o){
  const out=encodePos(o);
  if(o.p?.length>8){
    const d=o.p.slice(0,2);
    for(let i=2;i<o.p.length;i++){
      const delta=o.p[i]-o.p[i-2];
      if(delta+o.p[i-2]!==o.p[i])return out;
      d.push(delta);
    }
    if(JSON.stringify(d).length<JSON.stringify(o.p).length){delete out.p;out.d=d}
  }
  return out;
}
function localItem(o){
  if(o.d){
    o.p=o.d;delete o.d;
    for(let i=2;i<o.p.length;i++)o.p[i]+=o.p[i-2];
  }
  return decodePos(o);
}
function overlaps(a,b){
  const dx=diff(a.x,b.x),dy=diff(a.y,b.y);
  return dx<=b.w&&dx>=-a.w&&dy<=b.h&&dy>=-a.h;
}
function bounds(objects){
  if(!objects.length)return {x:0,y:0,w:0,h:0};
  let {x,y}=objects[0],w=0,h=0;
  for(const o of objects){
    const dx=diff(o.x,x),dy=diff(o.y,y);
    if(dx<0){x=o.x;w-=dx}if(dy<0){y=o.y;h-=dy}
    w=Math.max(w,Math.max(0,dx)+o.w);h=Math.max(h,Math.max(0,dy)+o.h);
  }
  return {x,y,w,h};
}
function world(c,x,y){return {x:plus(c.x,x/c.z),y:plus(c.y,y/c.z)}}
function zoomAt(c,x,y,z){
  z=clamp(z,MIN_Z,MAX_Z);
  if(z===c.z)return c;
  const p=world(c,x,y);
  return {x:plus(p.x,-x/z),y:plus(p.y,-y/z),z};
}
function gridPhase(coord,z){
  const e=Math.floor(Math.log2(z));
  const period=26n<<BigInt(BITS-e);
  return Number(fixed(coord)%period)/UNIT*z;
}
function cellNumber(coord,e){
  if(typeof coord==='number'&&Math.abs(coord/2**e)<2**50)return Math.floor(coord/2**e);
  return fixed(coord)>>BigInt(BITS+e);
}
function offsetCell(k,n){return typeof k==='bigint'?k+BigInt(n):k+n}
class Spatial {
  levels=new Map();
  cells(o,create,fn){
    const e=Math.ceil(Math.log2(Math.max(o.w,o.h,1e-250)));
    let grid=this.levels.get(e);
    if(!grid){if(!create)return;this.levels.set(e,grid=new Map())}
    const x=cellNumber(o.x,e),y=cellNumber(o.y,e);
    for(let a=0;a<=1;a++)for(let b=0;b<=1;b++){
      const key=offsetCell(x,a)+','+offsetCell(y,b);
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
      const nx=Math.ceil(box.w/step)+1,ny=Math.ceil(box.h/step)+1;
      if(nx*ny>grid.size*2){for(const cell of grid.values())include(cell)}
      else{
        const x=cellNumber(box.x,e),y=cellNumber(box.y,e);
        for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)include(grid.get(offsetCell(x,i)+','+offsetCell(y,j)));
      }
    }
    return Array.from(result).sort((a,b)=>a.order-b.order);
  }
}
function makeStroke(p,width,color,x,y,s){
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity;
  for(let i=0;i<p.length;i+=2){l=Math.min(l,p[i]);t=Math.min(t,p[i+1]);r=Math.max(r,p[i]);b=Math.max(b,p[i+1])}
  l-=width/2;t-=width/2;
  return {kind:'ink',x:plus(x,l*s),y:plus(y,t*s),w:(r-l+width/2)*s,h:(b-t+width/2)*s,
    p:p.map((n,i)=>n-(i%2?t:l)),s,width,color};
}
const isShape=k=>['line','rect','ellipse'].includes(k);
const isVector=o=>o.kind==='ink'||isShape(o.kind);
function makeShape(kind,start,dx,dy,ctrl,width,color,s){
  if(ctrl){
    if(kind==='line'){
      const step=Math.PI/4,a=Math.round(Math.atan2(dy,dx)/step);
      const n=Math.hypot(dx,dy)/(a%2?Math.SQRT2:1);
      dx=n*Math.round(Math.cos(a*step));dy=n*Math.round(Math.sin(a*step));
    }else{
      const n=Math.max(Math.abs(dx),Math.abs(dy));
      dx=dx<0?-n:n;dy=dy<0?-n:n;
    }
  }
  const x=plus(start.x,(Math.min(0,dx)-width/2)*s),y=plus(start.y,(Math.min(0,dy)-width/2)*s);
  const o={kind,x,y,w:(Math.abs(dx)+width)*s,h:(Math.abs(dy)+width)*s,width,color,s};
  if(kind==='line'&&dx*dy<0)o.flip=true;
  return o;
}
function trace(path,p){
  path.moveTo(p[0],p[1]);
  if(p.length==2){path.lineTo(p[0]+0.00001,p[1]);return}
  for(let i=2;i<p.length-2;i+=2)
    path.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2);
  path.lineTo(p.at(-2),p.at(-1));
}
function shapePath(path,o){
  const r=o.width/2,w=Math.max(0,o.w/o.s-o.width),h=Math.max(0,o.h/(o.sy??o.s)-o.width);
  if(o.kind==='rect')path.rect(r,r,w,h);
  if(o.kind==='ellipse')path.ellipse(r+w/2,r+h/2,w/2,h/2,0,0,2*Math.PI);
  if(o.kind==='line'){path.moveTo(r,o.flip?r+h:r);path.lineTo(r+w,o.flip?r:r+h)}
}
function resizeObject(o,base,ratio){
  return {...o,x:plus(base.x,diff(o.x,base.x)*ratio),y:plus(base.y,diff(o.y,base.y)*ratio),
    w:o.w*ratio,h:o.h*ratio,s:o.s*ratio};
}
const compactZoom=new Intl.NumberFormat('en',{notation:'compact',maximumSignificantDigits:3});
function zoomLabel(z){
  if(z<1e-4||z>=1e12){
    const [n,e]=z.toExponential(1).split('e');
    return (n==='1.0'?'':n.replace(/\.0$/,'')+'×')+'10'+[...String(+e)].map(ch=>ch==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[+ch]).join('')+'×';
  }
  if(z>=1000)return compactZoom.format(z)+'×';
  return +(z*100).toFixed(z>=.1?0:2)+'%';
}
if(typeof module!=='undefined')module.exports={Spatial,bounds,overlaps,world,zoomAt,makeStroke,makeShape,resizeObject,MIN_Z,MAX_Z,plus,diff,wireItem,localItem,wireBoard,localBoard,gridPhase,zoomLabel};
