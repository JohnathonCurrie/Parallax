const test=require('node:test');
const assert=require('node:assert/strict');
const {smoothInk,liveInk,stamps,stretch,handles,containsPath,enclosed,advanceTip}=require('../web/drawing.js');
const {plus,diff,makeStroke,wireItem,localItem}=require('../web/geometry.js');

test('low-lag smoothing preserves endpoints, reduces wobble and matches the saved path',()=>{
  const raw=[],t={brush:{smoothing:75},p:raw};
  for(let i=0;i<350;i++){
    raw.push(i*1.2,Math.sin(i*.2)+Math.sin(i*1.6)*2);
    if(i%9===0)assert.deepEqual(liveInk(t),smoothInk(raw,75));
  }
  const smooth=liveInk(t);
  assert.deepEqual(smooth.slice(0,2),raw.slice(0,2));
  assert.deepEqual(smooth.slice(-2),raw.slice(-2));
  assert.deepEqual(smooth,smoothInk(raw,75));
  const jitter=p=>p.reduce((total,v,i)=>i<5||i%2===0?total:total+Math.abs(v-2*p[i-2]+p[i-4]),0);
  assert.ok(jitter(smooth)<jitter(raw)*.2);
  assert.deepEqual(smoothInk(raw,0),raw);
});
test('trailing tip follows the pointer, then catches up at rest',()=>{
  const t={p:[0,0],lastTime:0,target:{x:120,y:20},tip:{x:0,y:0}};
  assert.ok(advanceTip(t,16));
  assert.ok(t.tip.x>0&&t.tip.x<120);
  assert.equal(advanceTip(t,300),false);
  assert.deepEqual(t.tip,t.target);
});
test('spacing uses brush diameter and distance, regardless of sampling speed',()=>{
  const a=stamps([0,0,120,0],10,150);
  assert.equal(a.length,18);
  assert.deepEqual(stamps([0,0,5,0,9,0,110,0,120,0],10,150),a);
  assert.deepEqual(stamps([1,2],3,125),[1,2]);
});
test('all eight handles fix their opposite point and support Shift at extreme zoom',()=>{
  const z=1e90;
  const o={s:1/z,w:90/z,h:45/z,x:plus(-100,20/z),y:plus(77,-30/z)};
  for(const h of handles){
    const [x,y]=h;
    for(const locked of [false,true]){
      const m=stretch(o,o,h,35*x,12*y,z,locked);
      assert.ok(Math.abs((diff(m.x,o.x)+(m.w-o.w)*(1-x)/2)*z)<.0001);
      assert.ok(Math.abs((diff(m.y,o.y)+(m.h-o.h)*(1-y)/2)*z)<.0001);
      if(locked)assert.ok(Math.abs(m.w/m.h-2)<.0001);
      else{assert.ok(Math.abs((m.w-o.w)*z-35*Math.abs(x))<.0001);assert.ok(Math.abs((m.h-o.h)*z-12*Math.abs(y))<.0001)}
    }
  }
});
test('lasso follows artwork rather than the bounds and rejects a crossing line',()=>{
  const loop=[0,0,100,0,100,100,65,100,65,40,35,40,35,100,0,100];
  assert.equal(containsPath(loop,[10,85,90,85],1),false);
  assert.equal(containsPath(loop,[10,85,10,20,90,20,90,85],2),true);
  assert.equal(containsPath(loop,[10,85,10,20,90,20,90,85],11),false);
  const stroke=makeStroke([10,85,10,20,10,20,90,20,90,20,90,85],3,'black',0,0,1);
  assert.equal(enclosed(stroke,loop,stroke,1),true);
  const scaled=stretch(stroke,stroke,[1,0],20,0,1,false);
  assert.deepEqual(localItem(JSON.parse(JSON.stringify(wireItem(scaled)))),scaled);
});
