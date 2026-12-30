const test=require('node:test');
const assert=require('node:assert/strict');
const {Spatial,overlaps,bounds,zoomAt,world,makeStroke,resizeObject,MIN_Z,MAX_Z,makeShape,plus,diff,wireItem,localItem,wireBoard,localBoard,gridPhase,zoomLabel}=require('../web/geometry.js');
const {segments,curveDistance,localDistance}=require('../web/vector.js');

test('zoom follows the pointer through 120 successive 100x scenes and saves each one',()=>{
  let c={x:-250.5,y:60.25,z:1};
  for(let i=0;i<120;i++){
    const anchor=world(c,110,-70);
    c=zoomAt(c,110,-70,c.z*100);
    assert.ok(Math.abs(diff(world(c,110,-70).x,anchor.x))*c.z<.01);
    const s=makeStroke([0,0,12,10,50,30],3,'black',anchor.x,anchor.y,1/c.z);
    assert.ok(Math.abs(s.w*c.z-53)<1e-8);
    assert.equal(s.p[0],1.5);
    const grid=new Spatial();
    grid.add(s);
    assert.equal(grid.query({...anchor,w:1/c.z,h:1/c.z})[0],s);
    assert.equal(grid.query({...world(c,200,-70),w:1/c.z,h:1/c.z}).length,0);
    assert.equal(diff(localBoard(JSON.parse(JSON.stringify(wireBoard({cam:c,pins:[anchor]})))).cam.x,c.x),0);
    assert.deepEqual(localItem(JSON.parse(JSON.stringify(wireItem(s)))),s);
    assert.ok(Number.isFinite(gridPhase(c.x,c.z)));
  }
  assert.equal(zoomAt(c,0,0,c.z*2).z,MAX_Z);
  assert.equal(zoomAt(c,1,2,0).z,MIN_Z);
});
test('compact reversible stroke data and native shape constraints',()=>{
  const p=Array.from({length:500},(_,i)=>i*.5+3);
  const ink=makeStroke(p,3,'blue',1,2,1),encoded=wireItem(ink);
  assert.ok(encoded.d&&JSON.stringify(encoded).length<JSON.stringify(ink).length);
  assert.deepEqual(localItem(JSON.parse(JSON.stringify(encoded))),ink);
  for(const kind of ['rect','ellipse','line']){
    const o=makeShape(kind,{x:3,y:5},-72,64,true,3,'black',1);
    assert.equal(o.w,o.h);assert.ok(o.x<3);
    const distance=localDistance(o,o.w/2,o.h/2,100);
    if(kind==='line')assert.ok(distance(o.w/2,o.h/2)<0);
    else assert.ok(distance(o.w/2,o.h/2)>0&&distance(o.w/2,1.5)<0);
  }
  assert.equal(makeShape('line',{x:0,y:0},70,8,true,2,'black',1).h,2);
  assert.equal(zoomLabel(4900000),'4.9M×');
});
test('distance field covers taps, straight segments and quadratic curves',()=>{
  const dot=makeStroke([3,1],3,'blue',0,0,1);
  assert.equal(curveDistance(segments(dot)[0],1.5,1.5),0);
  const ink=makeStroke([0,0,50,100,100,0],2,'black',0,0,1);
  const q=segments(ink)[0];
  for(let i=0;i<=100;i++){
    const t=i/100;
    assert.ok(curveDistance(q,q.x+q.vx*t+q.ax*t*t,q.y+q.vy*t+q.ay*t*t)<1e-7);
  }
});
test('negative coordinates, tiny dots, cell boundaries and group transforms',()=>{
  const grid=new Spatial();
  const dot=makeStroke([0,0],5,'black',-1,-1,1e-8);
  grid.add(dot);
  assert.deepEqual(grid.query({x:-1,y:-1,w:0,h:0}),[dot]);
  const b={x:-2,y:-2,w:2,h:2,order:1,s:1};grid.add(b);
  assert.deepEqual(grid.query({x:0,y:0,w:0,h:0}),[b]);
  assert.deepEqual(bounds([dot,b]),{x:-2,y:-2,w:2,h:2});
  assert.equal(resizeObject(b,b,4).s,4);
  grid.remove(dot);grid.remove(b);assert.equal(grid.levels.size,0);
});
test('sparse index matches brute force on mixed scales and after removal',()=>{
  let n=37;function rand(){n=n*16807%2147483647;return n/2147483647}
  const grid=new Spatial(),items=[];
  for(let i=0;i<4000;i++){
    const s=2**Math.floor(rand()*40-20);
    const o={x:(rand()-.5)*s*20,y:(rand()-.5)*s*20,w:rand()*s,h:rand()*s,order:i};
    grid.add(o);items.push(o);
  }
  for(let i=0;i<1000;i++)grid.remove(items.pop());
  for(let i=0;i<120;i++){
    const s=2**Math.floor(rand()*40-20),box={x:(rand()-.5)*s,y:(rand()-.5)*s,w:s*.6,h:s*.4};
    assert.deepEqual(grid.query(box),items.filter(o=>overlaps(o,box)));
  }
});
test('100,000 offscreen objects, 1,000 viewport queries',t=>{
  const grid=new Spatial();
  for(let i=0;i<100000;i++)grid.add({x:i%500*180,y:Math.floor(i/500)*180,w:90,h:60,order:i});
  const started=performance.now();let total=0;
  for(let i=0;i<1000;i++)total+=grid.query({x:i*40,y:i*12,w:1600,h:900}).length;
  t.diagnostic('Elapsed '+(performance.now()-started).toFixed(1)+' ms, '+total+' visible results.');
  assert.ok(total>40000&&total<65000);
});
