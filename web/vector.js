'use strict';
const withinUnit=t=>Math.max(0,Math.min(1,t));
// At normal sizes the browser strokes the native vector path. At high
// magnification its tessellator can stall on an offscreen curve. Work in
// original drawing units and emit filled polygons bounded by the viewport.
const curveCache=new WeakMap();
function segments(o){
  const p=o.p;
  if(curveCache.has(p))return curveCache.get(p);
  const result=[];
  let x=p[0],y=p[1];
  function add(bx,by,ex,ey){
    const ax=x-2*bx+ex,ay=y-2*by+ey,vx=2*(bx-x),vy=2*(by-y);
    result.push({x,y,ex,ey,ax,ay,vx,vy,left:Math.min(x,bx,ex),top:Math.min(y,by,ey),
      right:Math.max(x,bx,ex),bottom:Math.max(y,by,ey)});
    x=ex;y=ey;
  }
  for(let i=2;i<p.length-2;i+=2)add(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2);
  add((x+p.at(-2))/2,(y+p.at(-1))/2,p.at(-2),p.at(-1));
  curveCache.set(p,result);return result;
}
function lineDistance(x,y,dx,dy){
  const t=withinUnit((x*dx+y*dy)/(dx*dx+dy*dy||1));
  return Math.hypot(x-t*dx,y-t*dy);
}
// Minimize squared distance on a quadratic. Its derivative is cubic.
// Endpoints are candidates too, including a pen tap with zero length.
function curveDistance(q,x,y){
  const {ax,ay,vx,vy}=q;
  const dx=q.x-x,dy=q.y-y,a=2*(ax*ax+ay*ay);
  if(a<1e-24)return lineDistance(-dx,-dy,q.ex-q.x,q.ey-q.y);
  let best=Math.min(Math.hypot(dx,dy),Math.hypot(q.ex-x,q.ey-y));
  function consider(t){
    if(t<=0||t>=1)return;
    best=Math.min(best,Math.hypot((ax*t+vx)*t+dx,(ay*t+vy)*t+dy));
  }
  const b=(ax*vx+ay*vy)/a,c=(vx*vx+vy*vy+2*(ax*dx+ay*dy))/a,d=(vx*dx+vy*dy)/a;
  const u=c/3-b*b,v=b*(c/2-b*b)-d/2,disc=v*v+u*u*u;
  if(disc>=0){
    const root=Math.sqrt(disc);
    consider(Math.cbrt(v+root)+Math.cbrt(v-root)-b);
  }else{
    const r=Math.sqrt(-u),angle=Math.acos(Math.max(-1,Math.min(1,v/(r*r*r))))/3;
    for(let i=0;i<3;i++)consider(2*r*Math.cos(angle+2*i*Math.PI/3)-b);
  }
  return best;
}
function ellipseDistance(x,y,a,b){
  x=Math.abs(x);y=Math.abs(y);
  if(a===b)return Math.abs(Math.hypot(x,y)-a);
  if(!a||!b)return lineDistance(x,y,a,b);
  // The nearest point is in the same quadrant. Bisect the derivative
  // of the squared distance, including the endpoints on the axes.
  let lo=0,hi=Math.PI/2;
  for(let i=0;i<44;i++){
    const t=(lo+hi)/2,cs=Math.cos(t),sn=Math.sin(t);
    if((b*b-a*a)*sn*cs+a*x*sn-b*y*cs>0)hi=t;else lo=t;
  }
  return Math.hypot(a*Math.cos(lo)-x,b*Math.sin(lo)-y);
}
function localDistance(o,cx,cy,reach){
  const r=o.width/2,w=Math.max(0,o.w/o.s-2*r),h=Math.max(0,o.h/(o.sy??o.s)-2*r);
  if(o.spacing>1){
    const dots=dotList(o),near=[];
    for(let i=0;i<dots.length;i+=2){
      const d=Math.hypot(cx-dots[i],cy-dots[i+1])-r;
      if(d< -reach)return ()=>-Infinity;
      if(d<=reach)near.push(dots[i],dots[i+1]);
    }
    return (x,y)=>{
      let best=Infinity;
      for(let i=0;i<near.length;i+=2)best=Math.min(best,Math.hypot(x-near[i],y-near[i+1]));
      return best-r;
    };
  }
  if(o.kind==='line')return (x,y)=>lineDistance(x-r,o.flip?r+h-y:y-r,w,h)-r;
  if(o.kind==='rect')return (x,y)=>Math.abs(Math.max(Math.abs(x-r-w/2)-w/2,Math.abs(y-r-h/2)-h/2))-r;
  if(o.kind==='ellipse')return (x,y)=>ellipseDistance(x-r-w/2,y-r-h/2,w/2,h/2)-r;
  const candidates=[];
  for(const q of segments(o)){
    if(q.left>cx+r+reach||q.right<cx-r-reach||q.top>cy+r+reach||q.bottom<cy-r-reach)continue;
    const d=curveDistance(q,cx,cy)-r;
    if(d < -reach)return ()=>-Infinity;
    if(d<=reach)candidates.push(q);
  }
  return (x,y)=>{
    let best=Infinity;
    for(const q of candidates)best=Math.min(best,curveDistance(q,x,y));
    return best-r;
  };
}
// A long path with a still-manageable pen width is cheaper to clip than
// to sample. Splitting a quadratic at its midpoint preserves its curve.
function paintClippedInk(g,o,cx,cy,z,w,h){
  const margin=o.width*z/2+2,path=new Path2D();
  let px,py;
  function visit(x,y,bx,by,ex,ey,depth){
    const l=Math.min(x,bx,ex),r=Math.max(x,bx,ex),t=Math.min(y,by,ey),b=Math.max(y,by,ey);
    if(l>w+margin||r< -margin||t>h+margin||b< -margin)return;
    if(Math.max(r-l,b-t)>4096&&depth<24){
      const u=(x+bx)/2,v=(y+by)/2,i=(bx+ex)/2,j=(by+ey)/2,m=(u+i)/2,n=(v+j)/2;
      visit(x,y,u,v,m,n,depth+1);visit(m,n,i,j,ex,ey,depth+1);return;
    }
    if(x!==px||y!==py)path.moveTo(x,y);
    path.quadraticCurveTo(bx,by,ex,ey);px=ex;py=ey;
  }
  for(const q of segments(o)){
    if((q.left-cx)*z>w/2+margin||(q.right-cx)*z< -w/2-margin||
       (q.top-cy)*z>h/2+margin||(q.bottom-cy)*z< -h/2-margin)continue;
    const x=(q.x-cx)*z+w/2,y=(q.y-cy)*z+h/2;
    visit(x,y,x+q.vx*z/2,y+q.vy*z/2,(q.ex-cx)*z+w/2,(q.ey-cy)*z+h/2,0);
  }
  g.save();g.lineCap=g.lineJoin='round';g.lineWidth=o.width*z;g.strokeStyle=o.color;
  g.stroke(path);g.restore();
}
function paintLarge(g,o,c,w,h){
  const aspect=(o.sy??o.s)/o.s;
  g.save();g.scale(1,aspect);
  paintLargeLocal(g,o,c,w,h/aspect);
  g.restore();
}
function paintLargeLocal(g,o,c,w,h){
  const z=o.s*c.z,cx=diff(c.x,o.x)/o.s,cy=diff(c.y,o.y)/(o.sy??o.s);
  if(o.kind==='ink'&&!(o.spacing>1)&&o.p.length>2&&o.width*z<=4096)return paintClippedInk(g,o,cx,cy,z,w,h);
  const radius=Math.hypot(w,h)/2+2;
  const distance=localDistance(o,cx,cy,radius/z);
  const center=distance(cx,cy)*z;
  if(center>radius||Number.isNaN(center))return;
  g.fillStyle=o.color;
  if(center < -radius){g.fillRect(0,0,w,h);return}
  // A signed distance changes by at most one per pixel. Discard whole
  // tiles away from the boundary and interpolate only at the edge.
  const path=new Path2D();
  let sample=(x,y)=>distance(cx+(x-w/2)/z,cy+(y-h/2)/z)*z;
  const eps=Math.max(1,Math.abs(cx),Math.abs(cy))*Number.EPSILON;
  if(eps*z>.05){
    const step=eps*256;
    const gx=distance(cx+step,cy)-distance(cx-step,cy),gy=distance(cx,cy+step)-distance(cx,cy-step);
    const length=Math.hypot(gx,gy)||1;
    sample=(x,y)=>center+((x-w/2)*gx+(y-h/2)*gy)/length;
  }
  function cut(vertices){
    let start=true;
    function point(x,y){if(start){path.moveTo(x,y);start=false}else path.lineTo(x,y)}
    let prev=vertices.at(-1);
    for(const v of vertices){
      if((v[2]<=0)!==(prev[2]<=0)){
        const t=prev[2]/(prev[2]-v[2]);
        point(prev[0]+t*(v[0]-prev[0]),prev[1]+t*(v[1]-prev[1]));
      }
      if(v[2]<=0)point(v[0],v[1]);
      prev=v;
    }
    if(!start)path.closePath();
  }
  function tile(x,y,a,b,depth){
    const mx=x+a/2,my=y+b/2,d=sample(mx,my),half=Math.hypot(a,b)/2;
    if(d>half||Number.isNaN(d))return;
    if(d< -half){path.rect(x,y,a,b);return}
    if(half<=16||depth>=15){
      const tl=sample(x,y),tr=sample(x+a,y),br=sample(x+a,y+b),bl=sample(x,y+b);
      const flat=Math.max(Math.abs(tl+br-2*d),Math.abs(tr+bl-2*d))<.08;
      if(half<=.45||depth>=15||flat){
        const pts=[[x,y,tl],[x+a,y,tr],[x+a,y+b,br],[x,y+b,bl]];
        if(flat)cut(pts);
        else for(let i=0;i<4;i++)cut([pts[i],pts[(i+1)%4],[mx,my,d]]);
        return;
      }
    }
    tile(x,y,a/2,b/2,depth+1);tile(mx,y,a/2,b/2,depth+1);
    tile(x,my,a/2,b/2,depth+1);tile(mx,my,a/2,b/2,depth+1);
  }
  tile(0,0,w,h,0);g.fill(path);
}
if(typeof module!=='undefined')module.exports={curveDistance,segments,localDistance,ellipseDistance,paintLarge};
