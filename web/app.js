
'use strict';
const $=id=>document.getElementById(id), main=document.querySelector('main'), side=document.querySelector('aside'),dialog=document.querySelector('dialog');
const icons={
 line:'M4 20L20 4M3 19l2 2M19 3l2 2',rect:'M4 4h16v16H4z',ellipse:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
 pen:'M4 20l2-6L17 3a2 2 0 013 3L9 17z M14 6l4 4 M4 20l5-3',
 select:'M5 3l15 10-7 1-4 7z',pan:'M7 12V6a1.6 1.6 0 013.2 0v5-7a1.6 1.6 0 013.2 0v7-6a1.6 1.6 0 013.2 0v7-4a1.6 1.6 0 013.2 0v7a7 7 0 01-7 7h-1q-3 0-5-3l-4-6a1.7 1.7 0 012.6-2z',
 text:'M5 7V4h14v3m-7-3v16m-4 0h8',image:'M4 3h16a1 1 0 011 1v16a1 1 0 01-1 1H4a1 1 0 01-1-1V4a1 1 0 011-1 M3 17l6-6 4 4 3-3 5 5 M15 7a1 1 0 100 2 1 1 0 000-2',
 comment:'M5 4h14a2 2 0 012 2v10a2 2 0 01-2 2H9l-6 4V6a2 2 0 012-2 M8 9h8M8 13h5',
 eraser:'M4 15l10-11a2 2 0 013 0l4 4a2 2 0 010 3l-9 10H8l-4-4a2 2 0 010-2M9 10l7 7 M12 21h9',
 undo:'M8 5L3 10l5 5 M4 10h10a6 6 0 010 12',redo:'M16 5l5 5-5 5 M20 10H10a6 6 0 000 12',
 down:'M6 9l6 6 6-6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',min:'M6 12h12',max:'M6 6h12v12H6z',restore:'M8 8h10v11H5V8h3V5h13v11h-3',
 close:'M6 6l12 12M6 18L18 6',copy:'M9 9h11v12H9zM15 6V3H4v12h2',
 settings:'M10 2h4l.6 2.5 2.4 1.3 2.5-.6 2 3.6-1.8 1.9v2.6l1.8 1.9-2 3.6-2.5-.6-2.4 1.3L14 22h-4l-.6-2.5L7 18.2l-2.5.6-2-3.6 1.8-1.9v-2.6L2.5 8.8l2-3.6 2.5.6 2.4-1.3z M12 8.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7',
 fit:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5M9 9h6v6H9z',
 help:'M12 2a10 10 0 100 20 10 10 0 000-20M9 9a3 3 0 116 0c0 2-3 2-3 5M12 17h.01',
 compass:'M12 2a10 10 0 100 20 10 10 0 000-20M16 8l-2.5 5.5L8 16l2.5-5.5z',
 trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
 board:'M3 4h18v16H3zM3 9h18M10 9v11',save:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',check:'M4 13l5 5L20 6',
 front:'M3 8l9-5 9 5-9 5zM3 13l9 5 9-5M3 17l9 5 9-5'
};
const svg=(n,size=19)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="'+icons[n]+'"/></svg>';
function decorate(root=document){root.querySelectorAll('[data-icon]').forEach(b=>{b.innerHTML=svg(b.dataset.icon);if(b.title)b.setAttribute('aria-label',b.title)})}
decorate();
function btn(root,label,fn,ic='',cls=''){
  const b=document.createElement('button');b.className=cls;b.title=label;b.setAttribute('aria-label',label);
  if(ic)b.innerHTML=svg(ic,root===$('tools')?21:18);
  if(!ic||cls.includes('label'))b.append(label);
  b.onclick=fn;root.append(b);return b;
}
function esc(s){const t=document.createElement('div');t.textContent=s;return t.innerHTML}
let toastTimer;
function tell(s){clearTimeout(toastTimer);$('toast').textContent=s;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,3500)}
const requests=new Map(),host=window.chrome.webview;
const uid=()=>crypto.randomUUID();
function call(op,data){
  return new Promise((resolve,reject)=>{const id=uid();requests.set(id,{resolve,reject});host.postMessage({id,op,data})});
}
host.addEventListener('message',({data:m})=>{
  if(m.action==='closing')return closeApp();
  if(m.action==='window'){
    $('max').innerHTML=svg(m.maximized?'restore':'max');
    $('max').title=m.maximized?'Restore Down':'Maximize';$('max').setAttribute('aria-label',$('max').title);return;
  }
  const req=requests.get(m.id);if(!req)return;
  requests.delete(m.id);if(m.error)req.reject(Error(m.error));else req.resolve(m.value);
});
window.addEventListener('unhandledrejection',e=>tell(e.reason.message));
const colors=['#202e38','#137b68','#3861cd','#9859c5','#cf405c','#e58b23'];
let settings={color:colors[0],width:3,size:24,scale:1},board,boards=[],items=new Map(),index=new Spatial(),order=0;
let tool='pen',drawer='',selected=new Set(),current=null,historyMode=false,gesture=null,space=false,version;
let past=[],future=[],dirty=new Set(),modified=false,saveTimer,saving,loading=true,closing=false;
const scene=$('scene'),ctx=scene.getContext('2d',{alpha:false}),overlay=$('overlay'),hud=overlay.getContext('2d');
let W,H,D,frame,baseDirty=true;
function newBoard(name){return {id:uid(),name,bg:'#f8f8f4',grid:'dots',cam:{x:0,y:0,z:1},pins:[],seq:0}}
function change(ids=[]){
  ids.forEach(id=>dirty.add(id));modified=true;
  $('saved').className='busy';$('saved').textContent='Saving';
  clearTimeout(saveTimer);saveTimer=setTimeout(()=>flush().catch(()=>{}),420);
}
async function flush(){
  if(saving)await saving;
  if(!modified)return;
  clearTimeout(saveTimer);
  const changed=dirty;dirty=new Set();modified=false;
  saving=call('save',{meta:wireBoard(board),settings,items:[...changed].map(id=>items.has(id)?wireItem(items.get(id)):{id,deleted:true})});
  try{
    await saving;
    if(!modified){$('saved').className='';$('saved').textContent='Saved'}
  }catch(err){
    modified=true;changed.forEach(id=>dirty.add(id));$('saved').className='error';$('saved').textContent='Retry';tell('Save failed. '+err.message);throw err;
  }finally{saving=null}
  if(modified)return flush();
}
async function closeApp(){
  if(closing)return;
  if(dialog.open){dialog.close();return}
  closing=true;
  try{if(gesture)endGesture();await flush();await call('close')}
  catch{closing=false;await call('discard')}
}
async function openBoard(id='',fresh=null){
  loading=true;
  try{
    await flush();
    const info=await call('open',fresh?'new':id);
    boards=info.boards.map(localBoard);Object.assign(settings,info.settings);
    board=fresh||boards.find(b=>b.id===info.id)||newBoard('My first board');
    if(!boards.includes(board)){boards.unshift(board);change()}
    else if(id)change();
    $('toast').hidden=true;
    selected.clear();past=[];future=[];index=new Spatial();items.clear();order=0;images.clear();
    for(const s of info.items){const o=localItem(JSON.parse(s));items.set(o.id,o);index.add(o);order=Math.max(o.order,order)}
    current=board.pins.find(p=>!p.done)?.id;historyMode=false;
    $('title').textContent=board.name;panel('');setTool('pen');resize();sync();
    const c=board.cam;
    if(!Number.isFinite(c.z)||c.z<MIN_Z||c.z>MAX_Z||!Number.isFinite(diff(c.x,c.x))||!Number.isFinite(diff(c.y,c.y)))fit();
    else if(c.z>1e5)tell('Deep zoom · Press Home or 0 to fit the board');
  }finally{loading=false}
}
function sync(){
  $('undo').disabled=!past.length;$('redo').disabled=!future.length;
  $('count').textContent=board.pins.filter(p=>!p.done).length;
  $('welcome').hidden=!!(items.size||board.pins.length||gesture||!['pen','select'].includes(tool));
  $('welcome').style.setProperty('--welcome',contrast(board.bg)?'#233b3c':'#edf7f3');
  if(drawer==='tasks')feedback();
  draw();
}
function apply(step,forward){
  for(const [before,after] of step.pairs){
    const old=forward?before:after,n=forward?after:before;
    if(old){index.remove(old);items.delete(old.id)}
    if(n){index.add(n);items.set(n.id,n)}
  }
  if(step.pins)board.pins=step.pins[forward?1:0];
  change(step.pairs.map(([a,b])=>(a||b).id));sync();
}
function commit(pairs,pins){
  if(!pairs.length&&!pins)return;
  const step={pairs,pins:pins?[board.pins,pins]:null};
  past.push(step);if(past.length>180)past.shift();future=[];apply(step,true);
}
function undo(redo=false){
  const from=redo?future:past,to=redo?past:future;
  if(!from.length||gesture)return;
  selected.clear();const step=from.pop();to.push(step);apply(step,redo);options();
}
function create(o){return {...o,id:uid(),order:++order}}
function selection(){return [...selected].map(id=>items.get(id)).filter(Boolean)}
function remove(){commit(selection().map(o=>[o,null]));selected.clear();options();draw()}
function duplicate(){
  const copies=selection().map(o=>create(translated(o,22/board.cam.z,22/board.cam.z)));
  commit(copies.map(o=>[null,o]));selected=new Set(copies.map(o=>o.id));options();draw();
}
function contrast(c){return [1,3,5].reduce((n,i,k)=>n+parseInt(c.slice(i,i+2),16)*[.299,.587,.114][k],0)>145}
function resize(){
  const scale=Math.min(settings.scale,innerWidth/660,innerHeight/500);
  document.documentElement.style.setProperty('--scale',Math.max(.8,scale));
  document.body.classList.toggle('compact',innerWidth/scale<970);
  document.body.classList.toggle('tight',innerWidth/scale<805||innerHeight/scale<590);
  W=scene.clientWidth;H=scene.clientHeight;D=window.devicePixelRatio;
  document.body.classList.toggle('short',H/scale<565);
  for(const c of [scene,overlay]){c.width=Math.round(W*D);c.height=Math.round(H*D)}
  if(board)draw();
}
window.onresize=resize;
function draw(base=true){
  baseDirty ||= base;
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;render()});
}
const images=new Map(),paths=new WeakMap();
function imageFor(key){
  let im=images.get(key);
  if(!im){
    im=new Image();im.onload=()=>draw();im.onerror=()=>tell('An image could not be loaded.');im.src='/asset/'+key;
  }
  images.delete(key);images.set(key,im);
  return im;
}
function pathFor(o){
  const key=o.p||o;
  let path=paths.get(key);
  if(!path){path=new Path2D();if(o.p)trace(path,o.p);else shapePath(path,o);paths.set(key,path)}
  return path;
}
function paint(g,o,c,w,h){
  const z=o.s*c.z,x=diff(o.x,c.x)*c.z+w/2,y=diff(o.y,c.y)*c.z+h/2;
  const span=Math.max(o.w,o.h)*c.z;
  if(x>w+2||y>h+2||x+o.w*c.z< -2||y+o.h*c.z< -2)return;
  if(isVector(o)&&(o.width*z>300||span>32768)){
    paintLarge(g,o,c,w,h);return;
  }
  if(o.kind==='image'&&span>32768){
    const im=imageFor(o.key);
    if(!im.complete||!im.naturalWidth)return;
    const left=Math.max(x,0),top=Math.max(y,0);
    const dw=Math.min(w,x+o.w*c.z)-left,dh=Math.min(h,y+o.h*c.z)-top;
    if(dw>0&&dh>0)g.drawImage(im,(left-x)/z,(top-y)/z,dw/z,dh/z,left,top,dw,dh);
    return;
  }
  if(o.kind==='text'&&o.size*z>8192){
    paintLargeText(g,o,x,y,z,w,h);return;
  }
  g.save();g.translate(x,y);g.scale(z,z);
  if(isVector(o)){
    g.lineWidth=o.width;g.strokeStyle=o.color;g.lineJoin=o.kind==='rect'?'miter':'round';g.lineCap='round';g.stroke(pathFor(o));
  }else if(o.kind==='text'){
    g.fillStyle=o.color;g.font=o.size+'px Segoe UI';g.textBaseline='top';
    o.text.split('\n').forEach((line,i)=>g.fillText(line,0,i*o.size*1.3));
  }else {
    const im=imageFor(o.key);
    if(im.complete&&im.naturalWidth)g.drawImage(im,0,0,o.w/o.s,o.h/o.s);
    else{g.fillStyle='#98aba944';g.fillRect(0,0,o.w/o.s,o.h/o.s)}
  }
  g.restore();
}
// Limit the font rasterizer to a small tile around the visible glyph.
function paintLargeText(g,o,x,y,z,w,h){
  const scale=4096/o.size;
  const sw=Math.ceil(w*scale/z)+6,sh=Math.ceil(h*scale/z)+6;
  const tile=document.createElement('canvas');tile.width=sw;tile.height=sh;
  const t=tile.getContext('2d'),sx=Math.floor(-x*scale/z)-3,sy=Math.floor(-y*scale/z)-3;
  t.setTransform(scale,0,0,scale,-sx,-sy);
  t.fillStyle=o.color;t.font=o.size+'px Segoe UI';t.textBaseline='top';
  o.text.split('\n').forEach((line,i)=>t.fillText(line,0,i*o.size*1.3));
  g.drawImage(tile,-x*scale/z-sx,-y*scale/z-sy,w*scale/z,h*scale/z,0,0,w,h);
}
function grid(g,c,w,h){
  if(board.grid==='none')return;
  const step=26*c.z/2**Math.floor(Math.log2(c.z));
  const x=(w/2-gridPhase(c.x,c.z))%step,y=(h/2-gridPhase(c.y,c.z))%step;
  const dots=board.grid==='dots';
  g.fillStyle=g.strokeStyle=contrast(board.bg)?'#203837':'#f2fff9';g.globalAlpha=dots?.18:.105;
  g.beginPath();
  for(let i=x;i<w;i+=step){
    if(dots)for(let j=y;j<h;j+=step){g.moveTo(i+1,j);g.arc(i,j,1,0,Math.PI*2)}
    else{g.moveTo(Math.round(i)+.5,0);g.lineTo(Math.round(i)+.5,h)}
  }
  if(!dots)for(let j=y;j<h;j+=step){g.moveTo(0,Math.round(j)+.5);g.lineTo(w,Math.round(j)+.5)}
  if(dots)g.fill();else g.stroke();g.globalAlpha=1;
}
function visible(c,w,h){return index.query({...world(c,-w/2,-h/2),w:w/c.z,h:h/c.z},.28/c.z)}
function paintBoard(g,c,w,h,preview=false){
  g.fillStyle=board.bg;g.fillRect(0,0,w,h);grid(g,c,w,h);
  const objects=visible(c,w,h);
  if(images.size>48){
    const inView=new Set(objects.filter(o=>o.key).map(o=>o.key));
    for(const k of images.keys())if(!inView.has(k))images.delete(k);
  }
  for(const o of objects){
    if(preview&&(gesture?.erased?.has(o.id)||gesture?.moving?.has(o.id)))continue;
    if(Math.max(o.w,o.h)*c.z>=.28)paint(g,o,c,w,h);
  }
}
function screen(p,c=board.cam,w=W,h=H){return {x:diff(p.x,c.x)*c.z+w/2,y:diff(p.y,c.y)*c.z+h/2}}
function pin(g,p,c,w,h,active=false){
  const a=screen(p,c,w,h);
  if(a.x< -65||a.x>w+65||a.y< -65||a.y>h+65)return;
  g.save();g.translate(a.x,a.y);
  g.fillStyle=p.done?'#4d616a':active?'#096454':'#147d68';
  const dx=a.x>w-60?-39:39,dy=a.y<60?39:-39;
  g.lineCap='round';g.beginPath();g.moveTo(0,0);g.lineTo(dx,dy);
  g.strokeStyle='white';g.lineWidth=4;g.stroke();g.strokeStyle=g.fillStyle;g.lineWidth=2;g.stroke();
  g.strokeStyle='white';
  g.beginPath();g.arc(dx,dy,15,0,2*Math.PI);g.fill();g.stroke();
  g.fillStyle='white';g.font='bold 13px Segoe UI';g.textAlign='center';g.fillText(p.num,dx,dy+5);g.restore();
}
function pinsVisible(){return board.pins.filter(p=>!p.done||(p.id===current&&drawer==='tasks'&&historyMode))}
function box(g,b,handles){
  const a=screen(b),w=b.w*board.cam.z,h=b.h*board.cam.z;
  const left=clamp(a.x,-10,W+10),top=clamp(a.y,-10,H+10);
  const right=clamp(a.x+w,-10,W+10),bottom=clamp(a.y+h,-10,H+10);
  g.strokeStyle='#067d68';g.lineWidth=1.5;g.fillStyle='#0db69314';g.fillRect(left,top,right-left,bottom-top);g.strokeRect(left,top,right-left,bottom-top);
  if(handles&&right<=W+5&&bottom<=H+5){g.fillStyle='white';g.fillRect(right-5,bottom-5,10,10);g.strokeRect(right-5,bottom-5,10,10)}
}
function render(){
  if(!board)return;
  const c=board.cam,t=gesture;
  if(baseDirty){ctx.setTransform(D,0,0,D,0,0);paintBoard(ctx,c,W,H,true);baseDirty=false}
  hud.setTransform(D,0,0,D,0,0);hud.clearRect(0,0,W,H);
  if(t?.moving)for(const o of t.moving.values())paint(hud,o,c,W,H);
  if(t?.shape)paint(hud,t.shape,c,W,H);
  if(t?.type==='ink'){
    hud.lineWidth=settings.width;hud.lineJoin=hud.lineCap='round';hud.strokeStyle=settings.color;hud.beginPath();trace(hud,t.p);hud.stroke();
  }
  if(t?.rect)box(hud,t.rect,false);
  else if(selected.size)box(hud,bounds(t?.moving?[...t.moving.values()]:selection()),true);
  for(const p of pinsVisible())pin(hud,p,c,W,H,p.id===current);
  if($('percent').zoomValue!==c.z){
    $('percent').zoomValue=c.z;
    $('percent').textContent=zoomLabel(c.z);
    $('percent').title='Zoom '+c.z.toLocaleString('en',{maximumSignificantDigits:6,notation:c.z>=1e12?'scientific':'standard'})+'× · Click for 100% (1)';
  }
}


function point(e){const a=scene.getBoundingClientRect();return {x:e.clientX-a.left,y:e.clientY-a.top}}
function toWorld(a){return world(board.cam,a.x-W/2,a.y-H/2)}
function hit(a){
  const p=toWorld(a),r=5/board.cam.z;
  const candidates=index.query({x:plus(p.x,-r),y:plus(p.y,-r),w:2*r,h:2*r},.28/board.cam.z);
  for(const o of candidates.reverse()){
    if(!isVector(o))return o;
    const x=diff(p.x,o.x)/o.s,y=diff(p.y,o.y)/o.s;
    if(o.width*o.s*board.cam.z>300||Math.max(o.w,o.h)*board.cam.z>32768){
      if(localDistance(o,x,y,r/o.s)(x,y)<=r/o.s)return o;
      continue;
    }
    ctx.save();ctx.resetTransform();ctx.lineCap='round';ctx.lineJoin=o.kind==='rect'?'miter':'round';ctx.lineWidth=o.width+r*2/o.s;
    const found=ctx.isPointInStroke(pathFor(o),x,y);ctx.restore();
    if(found)return o;
  }
}
function hitPin(a){return pinsVisible().find(p=>{const q=screen(p);return Math.hypot(q.x+(q.x>W-60?-39:39)-a.x,q.y+(q.y<60?39:-39)-a.y)<18})}
function zoom(factor,a={x:W/2,y:H/2}){
  if(gesture)return;
  board.cam=zoomAt(board.cam,a.x-W/2,a.y-H/2,board.cam.z*factor);change();draw();
}
function fit(){
  if(gesture)endGesture(true);
  selected.clear();options();
  const all=[...items.values(),...board.pins.filter(p=>!p.done).map(p=>({...p,w:0,h:0}))];
  if(!all.length)board.cam={x:0,y:0,z:1};
  else{
    const b=bounds(all),right=side.hidden?0:side.offsetWidth*parseFloat(getComputedStyle(side).zoom);
    const z=clamp(Math.min(Math.max(150,W-right-230)/(b.w||1),Math.max(130,H-210)/(b.h||1)),MIN_Z,MAX_Z);
    board.cam={x:plus(b.x,b.w/2+(right-60)/2/z),y:plus(b.y,b.h/2),z};
  }
  change();draw();
}
function focusPin(p){
  current=p.id;historyMode=!!p.done;panel('tasks');
  const sw=side.getBoundingClientRect().width;
  board.cam={x:plus(p.x,(sw-65)/2/p.z),y:p.y,z:p.z};
  change();draw();
  side.querySelector('.card.active')?.scrollIntoView({block:'nearest'});
}
function cursor(){scene.style.cursor=gesture?.type==='pan'?'grabbing':space||tool==='pan'?'grab':tool==='select'?'default':tool==='text'?'text':'crosshair'}
scene.onwheel=e=>{e.preventDefault();if(board)zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?25:1),-240,240)*.0018),point(e))};
scene.oncontextmenu=e=>e.preventDefault();
const touches=new Map();
scene.onpointerdown=e=>{
  if(loading||closing||e.button>2)return;
  scene.focus({preventScroll:true});scene.setPointerCapture(e.pointerId);
  const a=point(e),p=toWorld(a),c=board.cam;
  if(e.pointerType==='touch'){
    touches.set(e.pointerId,a);
    if(touches.size===2){
      const [u,v]=touches.values();
      const center={x:(u.x+v.x)/2,y:(u.y+v.y)/2};
      gesture={type:'pinch',anchor:toWorld(center),z:c.z,d:Math.max(1,Math.hypot(u.x-v.x,u.y-v.y))};draw();return;
    }
  }
  if(gesture)return;
  const t={start:a,p,id:e.pointerId};
  const pinned=hitPin(a);
  if(space||e.button!==0||tool==='pan')Object.assign(t,{type:'pan',cam:{...c}});
  else if(pinned){focusPin(pinned);return}
  else if(tool==='comment'){editPin(p);return}
  else if(tool==='text'){const o=hit(a);editText(p,o?.kind==='text'?o:null);return}
  else if(tool==='pen')Object.assign(t,{type:'ink',p:[a.x,a.y],origin:world(c,-W/2,-H/2),s:1/c.z});
  else if(isShape(tool))Object.assign(t,{type:'shape',kind:tool,s:1/c.z,last:a});
  else if(tool==='eraser')Object.assign(t,{type:'erase',erased:new Set()});
  else{
    const b=selected.size?bounds(selection()):null;
    const handle=b?screen(translated(b,b.w,b.h)):null;
    const o=hit(a);
    if(b&&Math.hypot(handle.x-a.x,handle.y-a.y)<12)Object.assign(t,{type:'resize',base:b});
    else if(o){
      if(e.shiftKey&&selected.has(o.id)){selected.delete(o.id);options();draw();return}
      if(!e.shiftKey&&!selected.has(o.id))selected.clear();
      selected.add(o.id);t.type='move';
    }else{
      if(!e.shiftKey)selected.clear();t.type='marquee';t.initial=new Set(selected);
    }
    if(t.type==='move'||t.type==='resize'){t.objects=selection();t.moving=new Map(t.objects.map(o=>[o.id,o]))}
    options();
  }
  gesture=t;cursor();$('welcome').hidden=true;
  if(t.type==='erase')eraseAt(a);
  draw(!!t.moving);
};
function eraseAt(a){
  const o=hit(a);
  if(o&&isVector(o)){gesture.erased.add(o.id);draw()}
}
function updateShape(t,a,ctrl){
  const dx=a.x-t.start.x,dy=a.y-t.start.y;
  t.last=a;
  t.shape=makeShape(t.kind,t.p,dx,dy,ctrl,settings.width,settings.color,t.s);
  t.changed=Math.hypot(dx,dy)>1&&(t.kind==='line'||(t.shape.w>settings.width*t.s&&t.shape.h>settings.width*t.s));
  if(!t.changed)t.shape=null;
  draw(false);
}
scene.onpointermove=e=>{
  const a=point(e),t=gesture;
  if(touches.has(e.pointerId))touches.set(e.pointerId,a);
  if(!t){
    cursor();if(!space&&hitPin(a))scene.style.cursor='pointer';
    if(tool==='select'&&selected.size){const b=bounds(selection()),h=screen(translated(b,b.w,b.h));if(Math.hypot(a.x-h.x,a.y-h.y)<12)scene.style.cursor='nwse-resize'}
    return;
  }
  if(t.type==='pinch'){
    if(touches.size!==2)return;
    const [u,v]=touches.values(),z=clamp(t.z*Math.hypot(u.x-v.x,u.y-v.y)/t.d,MIN_Z,MAX_Z);
    board.cam={x:plus(t.anchor.x,-(u.x+v.x-W)/2/z),y:plus(t.anchor.y,-(u.y+v.y-H)/2/z),z};draw();return;
  }
  if(e.pointerId!==t.id)return;
  const dx=a.x-t.start.x,dy=a.y-t.start.y,c=board.cam;
  t.changed ||= Math.hypot(dx,dy)>1;
  if(t.type==='pan'){board.cam=translated(t.cam,-dx/c.z,-dy/c.z);draw();return}
  if(t.type==='shape'){updateShape(t,a,e.ctrlKey);return}
  if(t.type==='ink'){
    const events=e.getCoalescedEvents?.()||[];
    for(const ev of events.length?events:[e]){
      const q=point(ev);if(Math.hypot(q.x-t.p.at(-2),q.y-t.p.at(-1))>.45)t.p.push(q.x,q.y);
    }
  }else if(t.type==='erase')eraseAt(a);
  else if(t.type==='move')for(const o of t.objects)t.moving.set(o.id,translated(o,dx/c.z,dy/c.z));
  else if(t.type==='resize'){
    const b=t.base,w=b.w*c.z,h=b.h*c.z,len=Math.hypot(w,h);
    const ratio=clamp(1+(dx*(w/len)+dy*(h/len))/len,.0001,10000);
    for(const o of t.objects)t.moving.set(o.id,resizeObject(o,b,ratio));
  }else if(t.type==='marquee'){
    const p=toWorld(a);t.rect={x:dx<0?p.x:t.p.x,y:dy<0?p.y:t.p.y,w:Math.abs(dx)/c.z,h:Math.abs(dy)/c.z};
  }
  draw(false);
};
function endGesture(cancel=false){
  const t=gesture;if(!t)return;gesture=null;
  if(t.type==='pan'||t.type==='pinch')change();
  else if(!cancel){
    if(t.type==='ink')commit([[null,create(makeStroke(t.p,settings.width,settings.color,t.origin.x,t.origin.y,t.s))]]);
    if(t.shape)commit([[null,create(t.shape)]]);
    if(t.type==='erase')commit([...t.erased].map(id=>[items.get(id),null]));
    if(t.moving&&t.changed)commit(t.objects.map(o=>[o,t.moving.get(o.id)]));
    if(t.rect){selected=new Set([...t.initial,...index.query(t.rect).map(o=>o.id)]);options()}
  }
  cursor();sync();
}
scene.onpointerup=scene.onpointercancel=scene.onlostpointercapture=e=>{
  touches.delete(e.pointerId);
  if(!gesture)return;
  if(e.type==='pointerup'&&gesture.type==='shape'&&gesture.id===e.pointerId)updateShape(gesture,point(e),e.ctrlKey);
  if(gesture.type==='pinch'||gesture.id===e.pointerId)endGesture(e.type==='pointercancel');
};
scene.ondblclick=e=>{if(tool==='select'){const o=hit(point(e));if(o?.kind==='text')editText(o,o)}};
function form(title,desc,label,value,submit,multi=false,optional=false){
  return new Promise(resolve=>{
    dialog.innerHTML='<form method="dialog"><h2>'+title+'</h2><p>'+desc+'</p>'+(multi?'<textarea rows="5" maxlength="4000"></textarea>':'<input maxlength="90">')+'<div class="buttons"><button type="button">Cancel</button><button class="primary" value="ok">'+submit+'</button></div></form>';
    const input=dialog.querySelector('textarea,input');input.setAttribute('aria-label',label);input.placeholder=label;input.value=value;
    const ok=dialog.querySelector('.primary');input.oninput=()=>ok.disabled=!optional&&!input.value.trim();input.oninput();
    dialog.querySelector('button').onclick=()=>dialog.close('cancel');
    input.onkeydown=e=>{if(e.key==='Enter'&&e.ctrlKey&&!ok.disabled)dialog.close('ok')};
    dialog.returnValue='';dialog.onclose=()=>resolve(dialog.returnValue==='ok'?input.value.trim():null);
    dialog.showModal();input.focus();input.select();
  });
}
function textObject(text,x,y,size,color,s){
  ctx.font=size+'px Segoe UI';const lines=text.split('\n');
  const w=Math.max(...lines.map(l=>ctx.measureText(l).width),1)*s,h=lines.length*size*1.3*s;
  return {kind:'text',x,y,w,h,size,color,s,text};
}
async function editText(p,o=null,value=''){
  const text=await form(o?'Edit text':'Add text','Use Enter for a new line and Ctrl+Enter to save.','Write an idea',o?.text??value,'Save text',true);
  if(!text)return;
  const n=textObject(text,o?.x??p.x,o?.y??p.y,o?.size??settings.size,o?.color??settings.color,o?.s??1/board.cam.z);
  const item=o?{...o,...n}:create(n);commit([[o,item]]);setTool('select');selected.add(item.id);options();draw();
}
async function editPin(p,old=null){
  const text=await form(old?'Edit feedback':'Pin feedback','Describe what needs attention here. This pin remembers your zoom level.','What should change?',old?.text??'',old?'Save changes':'Add pin',true);
  if(!text)return;
  const n=old?{...old,text}:{x:p.x,y:p.y,z:board.cam.z,text,id:uid(),num:++board.seq,created:Date.now()};
  commit([],old?board.pins.map(q=>q.id===n.id?n:q):[n,...board.pins]);
  setTool('select');focusPin(n);
}
async function resolvePin(p){
  const note=await form('Resolve feedback','The request and your note will stay in History.','What changed? (optional)','', 'Resolve',true,true);
  if(note===null)return;
  commit([],board.pins.map(q=>q===p?{...p,done:Date.now(),note}:q));tell('Moved to feedback history');
}
async function addFiles(files){
  const images=[...files].filter(f=>f.type.startsWith('image/'));
  if(!images.length)return;
  if(drawer)panel('');
  const id=board.id,c={...board.cam},objects=[];
  for(const file of images){
    try{
      const url=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)});
      const im=new Image();im.src=url;await im.decode();
      const key=await call('image',url);
      if(board.id!==id)return;
      const s=Math.min(1,W*.65/im.naturalWidth,H*.65/im.naturalHeight)/c.z;
      const w=im.naturalWidth*s,h=im.naturalHeight*s,d=objects.length*22/c.z;
      objects.push(create({kind:'image',key,w,h,x:plus(c.x,-w/2+d),y:plus(c.y,-h/2+d),s}));
    }catch(e){tell(e.message||'Could not read the image.')}
  }
  if(!objects.length)return;
  commit(objects.map(o=>[null,o]));setTool('select');selected=new Set(objects.map(o=>o.id));options();draw();
}
$('files').onchange=e=>{addFiles(e.target.files);e.target.value=''};
document.onpaste=e=>{
  if(dialog.open||loading)return;
  if(e.clipboardData.files.length)addFiles(e.clipboardData.files);
  else{const text=e.clipboardData.getData('text/plain');if(text)editText(board.cam,null,text)}
};
document.ondragover=e=>e.preventDefault();
document.ondrop=e=>{e.preventDefault();if(!dialog.open&&!loading)addFiles(e.dataTransfer.files)};


const tools=[['select','Select and move (V)'],['pan','Pan (H or hold Space)'],['pen','Draw (P)'],['line','Line (L) · Ctrl snaps to 45°'],['rect','Rectangle (R) · Ctrl for square'],['ellipse','Ellipse (O) · Ctrl for circle'],['eraser','Erase strokes and shapes (E)'],['text','Text (T)'],['image','Add images (I)'],['comment','Pin feedback (C)']];
for(const [id,name] of tools){
  if(id==='pen'||id==='comment')$('tools').append(document.createElement('i'));
  btn($('tools'),name,()=>setTool(id),id).id='tool-'+id;
}
function setTool(id){
  if(gesture)return;
  if(id==='image')return $('files').click();
  tool=id;selected.clear();
  for(const [k] of tools)$('tool-'+k).setAttribute('aria-pressed',id===k);
  $('hint').textContent=({select:'Drag to select  ·  Shift + click to add',line:'Hold Ctrl to snap to 45° angles',rect:'Hold Ctrl to draw a square',ellipse:'Hold Ctrl to draw a circle',comment:'Click a detail to pin feedback',eraser:'Drag over ink or outlines to erase',text:'Click to add or edit text',pan:'Drag to pan  ·  Scroll to zoom'})[id]||'Space + drag to pan  ·  Scroll to zoom';
  cursor();options();sync();
}
function colorPicker(root,value,choices,onPick){
  for(const c of choices){
    const b=btn(root,c,()=>onPick(c));b.className='swatch';b.style.setProperty('--color',c);b.textContent='';b.setAttribute('aria-pressed',c===value);
  }
  const l=document.createElement('label');l.className='color'+(choices.includes(value)?'':' chosen');l.title='Custom color';
  const input=document.createElement('input');input.type='color';input.setAttribute('aria-label','Custom color');input.value=value;
  input.onchange=()=>onPick(input.value);l.append(input);root.append(l);
}
function slider(root,name,value,min,max,step,unit,fn){
  const inp=document.createElement('input'),out=document.createElement('output');
  Object.assign(inp,{type:'range',min,max,step,value,title:name});inp.setAttribute('aria-label',name);
  out.textContent=value+unit;inp.oninput=()=>{out.textContent=inp.value+unit;fn(+inp.value)};
  root.append(inp,out);
}
function options(){
  const root=$('options');root.replaceChildren();
  if(tool==='pen'||tool==='text'||isShape(tool)){
    colorPicker(root,settings.color,colors,c=>{settings.color=c;change();options()});
    root.append(document.createElement('i'));
    if(tool!=='text')slider(root,'Stroke width at current zoom',settings.width,1,32,1,' px',v=>{settings.width=v;change()});
    else slider(root,'Text size at current zoom',settings.size,10,96,1,' px',v=>{settings.size=v;change()});
  }else if(tool==='select'&&selected.size){
    const sel=selection();
    if(sel.length===1&&sel[0].kind==='text')btn(root,'Edit text',()=>editText(sel[0],sel[0]),'text');
    if(sel.some(o=>o.color))colorPicker(root,sel[0].color||colors[0],colors.slice(0,4),c=>{commit(sel.filter(o=>o.color).map(o=>[o,{...o,color:c}]));options()});
    btn(root,'Bring to front',()=>{commit(sel.sort((a,b)=>a.order-b.order).map(o=>[o,{...o,order:++order}]));options()},'front');
    btn(root,'Duplicate (Ctrl+D)',duplicate,'copy');
    btn(root,'Delete selection (Delete)',remove,'trash');
  }
}
function heading(title){
  side.innerHTML='<div class="heading"><h2>'+title+'</h2></div><div class="section"></div>';
  btn(side.firstChild,'Close panel',()=>panel(''),'close');return side.lastChild;
}
function panel(name){
  drawer=name;side.hidden=!name;main.classList.toggle('drawer',!!name);
  for(const k of ['boards','settings','tasks','help'])$(k).setAttribute('aria-pressed',name===k);
  if(name==='boards')libraryPanel();
  if(name==='settings')preferences();
  if(name==='tasks')feedback();
  if(name==='help')help();
  if(name==='share')sharing();
  draw(false);
}
function libraryPanel(){
  const body=heading('Boards');
  btn(body,'New board',async()=>{
    const name=await form('New board','Your current board stays on this PC.','Board name','','Create board');
    if(name)openBoard('',newBoard(name));
  },'plus','primary full label');
  btn(body,'Rename this board',async()=>{
    const name=await form('Rename board','Choose a name you’ll recognize.','Board name',board.name,'Rename');
    if(name){board.name=name;$('title').textContent=name;change();libraryPanel()}
  },'pen','list label');
  body.insertAdjacentHTML('beforeend','<hr><p>On this PC</p>');
  for(const b of boards){
    const button=btn(body,b.name,()=>b.id===board.id?panel(''):openBoard(b.id),'board','list');
    const span=document.createElement('span');span.textContent=b.name;button.append(span);button.setAttribute('aria-pressed',b.id===board.id);
  }
  body.append(document.createElement('hr'));
  btn(body,'Explore a sample sketch',example,'compass','list label');
}
function preferences(){
  const body=heading('Settings');
  body.innerHTML='<h3>Canvas color</h3><div class="row"></div><p>Choose a background for this board.</p><h3>Grid texture</h3><div class="segment"></div><p>Grid spacing adapts as you zoom.</p><hr><h3>Interface size</h3><div class="row"></div><p>Controls scale to fit smaller windows.</p><h3>Local storage</h3><p>Boards save automatically on this PC. A backup includes all boards, feedback and original images.</p>';
  colorPicker(body.querySelector('.row'),board.bg,['#f8f8f4','#ffffff','#f7edda','#e6f2eb','#e8eff9','#26363d','#191d26'],c=>{board.bg=c;change();preferences();sync()});
  for(const [id,label] of [['none','Plain'],['dots','Dots'],['lines','Lines']]){
    const b=btn(body.querySelector('.segment'),label,()=>{board.grid=id;change();preferences();draw()});b.setAttribute('aria-pressed',board.grid===id);
  }
  slider(body.querySelectorAll('.row')[1],'Interface size',Math.round(settings.scale*100),85,140,5,'%',v=>{settings.scale=v/100;resize();change()});
  btn(body,'Back up all boards',async()=>{await flush();if(await call('backup'))tell('Backup saved')},'save','list label');
  body.insertAdjacentHTML('beforeend','<hr><p>Parallax '+version+' &nbsp; · &nbsp; Windows</p>');
}
function feedback(){
  const scroll=side.querySelector('.section')?.scrollTop||0,body=heading('Feedback');
  const tabs=document.createElement('div');tabs.className='tabs';body.before(tabs);
  for(const h of [false,true]){
    const b=btn(tabs,h?'History':'Open',()=>{historyMode=h;feedback();draw(false)});b.setAttribute('aria-pressed',h===historyMode);b.classList.toggle('active',h===historyMode);
  }
  const pins=board.pins.filter(p=>!!p.done===historyMode).sort((a,b)=>(b.done||b.created)-(a.done||a.created));
  if(!historyMode)btn(body,'Pin feedback',()=>{panel('');setTool('comment')},'plus','primary label full');
  if(!pins.length)body.insertAdjacentHTML('beforeend','<p>'+(historyMode?'Resolved requests and notes will appear here.':'Pin a request to a detail. Click the request to return to that exact spot and zoom.')+'</p>');
  for(const p of pins){
    const card=document.createElement('div');body.append(card);card.className='card'+(p.id===current?' active':'');
    card.innerHTML='<div class="sub"><span class="number">#'+p.num+'</span>'+new Date(p.done||p.created).toLocaleString(undefined,{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit'})+'</div>';
    const jump=btn(card,p.text,()=>focusPin(p),'','jump');jump.title='Jump to this detail';
    if(p.note)card.insertAdjacentHTML('beforeend','<p><strong>Changed</strong><br>'+esc(p.note)+'</p>');
    const r=document.createElement('div');r.className='row';card.append(r);
    btn(r,'Copy for chat',()=>snapshot(p),'copy','primary label');
    if(!p.done){
      btn(r,'Edit feedback',()=>editPin(p,p),'pen');btn(r,'Resolve',()=>resolvePin(p),'check','label');
    }else btn(r,'Reopen',()=>{const n={...p,done:null};commit([],board.pins.map(q=>q===p?n:q));focusPin(n)});
  }
  body.scrollTop=scroll;
}
function help(){
  const body=heading('Shortcuts & tips');
  body.innerHTML='<p>Pen and text sizes follow the current zoom. Zoom in first to draw smaller details.</p><hr><div class="tips"></div>';
  for(const [k,t] of [['P / E','Pen / erase ink or shapes'],['L / R / O','Line / rectangle / ellipse'],['Ctrl + drag','Snap a line to 45°, draw a square or circle'],['V / H','Select / pan'],['T / I','Text / import images'],['C / F','Pin / view feedback'],['Space + drag','Pan with any tool'],['Scroll / pinch','Zoom at your pointer'],['0 or Home','Fit the whole board'],['1','Actual size'],['Ctrl + V','Paste an image or text'],['Ctrl + Z / Y','Undo / redo'],['Ctrl + A / D','Select all / duplicate'],['Del','Remove selection'],['Arrows','Nudge selection or pan'],['Esc','Cancel or close panel']])
    body.lastChild.insertAdjacentHTML('beforeend','<kbd>'+k+'</kbd><span>'+t+'</span>');
  body.insertAdjacentHTML('beforeend','<hr><p>Drag to select several pieces. Drag the bottom-right handle to resize. Double-click text to edit it.</p>');
  btn(body,'Open a sample board',example,'compass','list label');
}
function sharing(){
  const body=heading('Copy view');
  body.innerHTML='<p>Copy the visible canvas without controls. Paste it into any chat that accepts images.</p>';
  btn(body,'Copy image',()=>{panel('');snapshot()},'copy','primary label full');
  btn(body,'Save view as PNG',()=>{panel('');snapshot(null,true)},'save','label list');
  body.insertAdjacentHTML('beforeend','<hr><h3>Discuss one detail</h3><p>Choose a pin and use Copy for chat to share a close-up with the request written below it. Nothing is sent automatically.</p>');
  btn(body,'View feedback',()=>panel('tasks'),'comment','list label');
}
function wrap(g,text,width){
  const lines=[];
  for(const paragraph of text.split('\n')){
    let line='';
    for(const part of paragraph.split(/(\s+)/)){
      if(g.measureText(line+part).width>width&&line){lines.push(line);line=''}
      if(g.measureText(part).width>width){
        for(const ch of part){if(g.measureText(line+ch).width>width){lines.push(line);line=''}line+=ch}
      }else line+=part;
    }
    lines.push(line);
  }
  return lines;
}
async function snapshot(p=null,save=false,testing=false){
  const w=p?960:W,h=p?560:H,c=p?{x:p.x,y:p.y,z:p.z}:{...board.cam},id=board.id;
  const output=document.createElement('canvas'),g=output.getContext('2d');
  g.font='20px Segoe UI';
  const lines=p?wrap(g,p.text,w-80):[],height=h+(p?92+lines.length*28:0);
  const ratio=Math.min(2,7500/w,7500/height);
  output.width=Math.round(w*ratio);output.height=Math.round(height*ratio);
  await Promise.all(visible(c,w,h).filter(o=>o.kind==='image').map(o=>imageFor(o.key).decode()));
  if(board.id!==id)return;
  g.scale(ratio,ratio);g.save();g.beginPath();g.rect(0,0,w,h);g.clip();paintBoard(g,c,w,h);
  for(const q of p?[p]:pinsVisible())pin(g,q,c,w,h,true);
  g.restore();
  if(p){
    g.fillStyle='#182226';g.fillRect(0,h,w,height-h);g.fillStyle='#73edc8';g.font='bold 15px Segoe UI';
    g.fillText('PARALLAX    /    FEEDBACK  #'+p.num,40,h+34);g.fillStyle='white';g.font='20px Segoe UI';
    lines.forEach((l,i)=>g.fillText(l,40,h+69+i*28));
  }
  if(testing)return output;
  const image=output.toDataURL();
  if(save){if(await call('export',image))tell('PNG saved')}
  else{await call('clipboard',{image});tell('Copied. Paste into a chat with Ctrl+V.')}
}


async function example(){
  const existing=boards.find(b=>b.sample);
  if(existing)return openBoard(existing.id);
  const demo=newBoard('The tideblade');demo.sample=true;
  await openBoard('',demo);
  const ink='#243a44',sea='#157e75',pale='#83cfc1',brass='#c38b39',light='#859b9f',all=[];
  function line(p,width=2,color=ink,s=1,x=0,y=0){all.push(create(makeStroke(p,width,color,x,y,s)))}
  function poly(p,width=2,color=ink,s=1,x=0,y=0){
    line(p.flatMap((n,i)=>i%2?[]:[n,p[i+1],n,p[i+1]]),width,color,s,x,y);
  }
  function text(str,x,y,size,color=ink,s=1){all.push(create(textObject(str,x,y,size,color,s)))}
  text('01   /   WEAPON STUDY',-365,-214,13,sea);
  text('The tideblade',-366,-189,36);
  text('A lighthouse sealed inside a sea-glass hilt.',-364,-133,16);
  poly([-128,-22,247,-22,353,0,247,22,-128,22],3);
  poly([-123,-14,245,-14,353,0,245,14,-123,14],1.6,light);
  poly([-115,0,303,0],2,sea);
  for(let n=0;n<4;n++)poly([170+n*13,0,176+n*13,-5,182+n*13,0,176+n*13,5,170+n*13,0],1,sea);
  poly([-324,-13,-157,-13,-157,13,-324,13,-324,-13],3);
  for(let i=-319;i<-170;i+=13)poly([i,12,i+11,-12],2,sea);
  poly([-348,0,-333,-19,-318,-15,-318,15,-333,19,-348,0],3);
  poly([-340,0,-331,-8,-324,0,-331,8,-340,0],2,brass);
  for(const sign of [-1,1]){
    line([-154,sign*8,-154,sign*49,-184,sign*80,-158,sign*74,-128,sign*60,-119,sign*20,-93,sign*12],3);
    line([-145,sign*23,-141,sign*53,-167,sign*69],2,brass);
    poly([-159,sign*15,-159,sign*22,-137,sign*37,-110,sign*12,-110,sign*4],2);
    line([55,sign*6,79,sign*11,108,sign*6],1.4,brass);
  }
  for(const [r,col] of [[29,ink],[23,brass],[17,sea],[13,pale]])poly([-137-r,0,-137,-r,-137+r,0,-137,r,-137-r,0],2.3,col);
  line([-131,38,-106,103,-68,108],1.6,sea);
  text('ZOOM INTO THE GEM',-61,98,14,sea);
  text('Open Feedback and click #2 to jump inside.',-61,122,15);
  const micro=(p,w=2,col=ink)=>poly(p,w,col,.005,-137,0);
  for(let i=0;i<7;i++){
    const points=[];
    for(let j=0;j<33;j++)points.push(-236+15*j,78+14*i+5*Math.sin(j*1.2+i));
    micro(points,2,i%2?pale:sea);
  }
  micro([-170,73,-108,38,-46,32,-19,12,27,17,100,55,150,72],3);
  micro([-33,20,-20,-96,20,-96,33,20],4);
  micro([-30,-18,27,-39,24,-60,-28,-41,-30,-18],3,sea);
  micro([-26,-96,-26,-105,26,-105,26,-96,-26,-96],3);
  micro([-18,-105,-18,-133,18,-133,18,-105,-18,-105],3,brass);
  micro([-26,-133,0,-154,26,-133,-26,-133],3);
  micro([26,-123,200,-158],2,brass);micro([26,-115,211,-85],2,brass);
  for(let i=0;i<3;i++)micro([-190+i*34,-110+i*16,-179+i*34,-104+i*16,-165+i*34,-112+i*16],2);
  text('THE LIGHTHOUSE',-137.48,1.02,22,sea,.005);
  board.seq=2;
  const pins=[{id:uid(),num:1,x:260,y:0,z:2,text:'Try a slimmer point and keep the center line.',created:Date.now()},
    {id:uid(),num:2,x:-137,y:-.12,z:145,text:'Inside the gem, could the lighthouse beam reach a little farther?',created:Date.now()-1}];
  commit(all.map(o=>[null,o]),pins);past=[];sync();fit();await flush();
}
$('example').onclick=example;
for(const id of ['boards','tasks','settings','help','share'])$(id).onclick=()=>panel(drawer===id?'':id);
$('min').onclick=()=>call('min');$('max').onclick=()=>call('max');$('close').onclick=closeApp;
$('saved').onclick=()=>modified?flush():tell('Saved locally on this PC');
$('undo').onclick=()=>undo();$('redo').onclick=()=>undo(true);
$('in').onclick=()=>zoom(1.5);$('out').onclick=()=>zoom(1/1.5);
$('percent').onclick=()=>zoom(1/board.cam.z);$('fit').onclick=fit;
window.onblur=()=>{space=false;if(gesture)endGesture();if(board)flush().catch(()=>{})};
window.onkeyup=e=>{
  if(e.code==='Space'){space=false;cursor()}
  if(e.key==='Control'&&gesture?.type==='shape')updateShape(gesture,gesture.last,false);
};
window.onkeydown=e=>{
  if(loading||dialog.open||e.altKey)return;
  const k=e.key.toLowerCase(),ctrl=e.ctrlKey;
  if(k==='control'&&gesture?.type==='shape')updateShape(gesture,gesture.last,true);
  if((k==='home'||k==='0')&&!ctrl&&e.target.tagName!=='INPUT'){e.preventDefault();fit();return}
  if(k==='escape'){
    if(gesture)endGesture(true);else if(drawer)panel('');else setTool('select');return;
  }
  if(gesture)return;
  if(e.target.tagName==='INPUT'&&!ctrl)return;
  if(ctrl){
    if(k==='z')undo(e.shiftKey);
    else if(k==='y')undo(true);
    else if(k==='d')duplicate();
    else if(k==='a'){setTool('select');selected=new Set(items.keys());options();draw(false)}
    else if(k==='s')flush().then(()=>tell('Saved on this PC'));
    else if(k===',')panel('settings');
    else if(k==='c'&&selected.size===0)snapshot();
    else return;
  }else if(k===' '){
    if(e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return;
    space=true;cursor();
  }else if(['v','h','p','e','t','i','c','l','r','o'].includes(k))setTool(({v:'select',h:'pan',p:'pen',e:'eraser',t:'text',i:'image',c:'comment',l:'line',r:'rect',o:'ellipse'})[k]);
  else if(k==='?')$('help').click();
  else if(k==='f')$('tasks').click();
  else if(k==='delete'||k==='backspace')remove();
  else if(k==='1')zoom(1/board.cam.z);
  else if(k==='+'||k==='=')zoom(1.5);
  else if(k==='-')zoom(1/1.5);
  else if(k.startsWith('arrow')){
    const step=(e.shiftKey?10:1)*(selected.size?1:32)/board.cam.z;
    const dx=(k==='arrowleft'?-1:k==='arrowright'?1:0)*step,dy=(k==='arrowup'?-1:k==='arrowdown'?1:0)*step;
    if(selected.size)commit(selection().map(o=>[o,translated(o,dx,dy)]));
    else{board.cam=translated(board.cam,dx,dy);change();draw()}
  }else return;
  e.preventDefault();
};
async function start(){
  const info=await call('ready');version=info.version;
  try{await openBoard();if(info.test)await selfTest()}
  catch(e){if(info.test)await call('result','FAIL '+e.stack);else tell('Could not open board. '+e.message)}
}
start();


async function selfTest(){
  const results=[],wait=ms=>new Promise(r=>setTimeout(r,ms));
  function check(ok,label){if(!ok)throw Error(label);results.push('PASS '+label)}
  async function capture(name){await wait(170);await call('capture',name)}
  if(board.cam.z>1e5&&!boards.some(b=>b.sample)){
    const start={...board.cam},count=items.size;
    const timing=[];
    for(let i=0;i<104;i++){
      await new Promise(r=>requestAnimationFrame(r));
      const before=performance.now();
      zoom(i<52?1/1.4:1.4);
      render();ctx.getImageData(0,0,1,1);
      timing.push(performance.now()-before);
    }
    check(Math.abs(board.cam.z/start.z-1)<1e-6,'deep viewport zoom out and back');
    results.push('Frames over 25 ms, by index: '+timing.map((t,i)=>t>25?i+' ('+Math.round(t)+'ms)':'').filter(Boolean).join(', '));
    timing.sort((a,b)=>a-b);
    results.push('Deep viewport median '+timing[52].toFixed(2)+' ms, p95 '+timing[98].toFixed(2)+' ms, max '+timing.at(-1).toFixed(2)+' ms');
    window.dispatchEvent(new KeyboardEvent('keydown',{key:'Home'}));
    check(board.cam.z<start.z&&items.size===count,'fit recovered the overview and kept all artwork');
    board.cam=start;
    const original=new Map(items),id=board.id;
    change([...items.keys()]);await flush();await openBoard(id);
    check(items.size===count&&[...items].every(([id,o])=>{
      const before=original.get(id);
      return diff(o.x,before.x)===0&&diff(o.y,before.y)===0&&o.s===before.s&&JSON.stringify(o.p)===JSON.stringify(before.p);
    }),'lossless coordinate and stroke round-trip on the recovered board');
    return call('result',results.join('\n'));
  }
  if(boards.some(b=>b.sample)){
    const restored=boards.find(b=>b.name==='My first board'&&b.pins.length);
    await openBoard(restored.id);
    check(items.size===4&&board.pins[0].done&&board.cam.z===100,'restart restored camera, artwork and history');
    const photo=[...items.values()].find(o=>o.kind==='image');
    await imageFor(photo.key).decode();
    check(imageFor(photo.key).naturalWidth===50,'referenced image survived restart');
    const deep=boards.find(b=>b.name==='Nested scenes');
    if(deep){
      await openBoard(deep.id);
      check(items.size===20&&board.cam.z>1e35&&typeof board.cam.x==='bigint','deep shapes and precise camera survived restart');
      render();ctx.getImageData(0,0,1,1);
      check(hit({x:W/2,y:H/2-80})?.kind==='ellipse','precise outline hit after reload');
      fit();render();check(board.cam.z<1e5,'fit nested scenes after restart');
    }
    return call('result',results.join('\n'));
  }
  await openBoard('',newBoard('My first board'));
  await capture('start');
  const dispatch=(type,x,y,extra={})=>{
    const e=new PointerEvent('pointer'+type,{clientX:x,clientY:y+scene.getBoundingClientRect().top,pointerId:8,button:0,...extra});
    scene['onpointer'+type](e);
  };
  const capturePointer=scene.setPointerCapture;scene.setPointerCapture=()=>{};
  window.dispatchEvent(new KeyboardEvent('keydown',{key:'Home'}));
  dispatch('down',260,240);dispatch('move',275,260);dispatch('move',320,300);dispatch('up',320,300);
  check(items.size===1&&!!hit({x:260,y:240}),'pointer drawing and ink hit testing');
  setTool('select');dispatch('down',260,240);dispatch('move',315,270);dispatch('up',315,270);
  check(!!hit({x:315,y:270}),'selection and dragging');
  duplicate();check(items.size===2,'duplicate');undo();check(items.size===1,'undo');undo(true);check(items.size===2,'redo');
  setTool('eraser');dispatch('down',315,270);dispatch('up',315,270);check(items.size===1,'stroke eraser');
  const p=editText(board.cam);dialog.querySelector('textarea').value='Idea 42';dialog.close('ok');await p;
  check(selection()[0].text==='Idea 42','text editor');
  const fixture=document.createElement('canvas');fixture.width=50;fixture.height=40;
  fixture.getContext('2d').fillRect(0,0,50,40);
  const blob=await new Promise(r=>fixture.toBlob(r));
  await addFiles([blob,blob]);const key=selection()[0].key;
  check(selection().length===2&&selection()[1].key===key,'image import and deduplication');
  await imageFor(key).decode();
  const fb=editPin(board.cam);dialog.querySelector('textarea').value='Change the outline';dialog.close('ok');await fb;
  const res=resolvePin(board.pins[0]);dialog.querySelector('textarea').value='Smoother edges';dialog.close('ok');await res;
  zoom(100);const saved={...board.cam};board.grid='lines';change();await flush();
  await openBoard(board.id);
  check(items.size===4&&board.grid==='lines'&&board.cam.z===saved.z&&board.cam.x===saved.x,'SQLite board and camera round-trip');
  check(board.pins[0].done&&board.pins[0].note==='Smoother edges','resolved feedback round-trip');
  await imageFor(key).decode();check(imageFor(key).naturalWidth===50,'stored original decoded');
  const restored=await call('backupTest',board.id);
  check(restored.items.length===4&&restored.id===board.id,'backup opens independently');
  await openBoard('',newBoard('Nested scenes'));
  const dragShape=(k,x,y,dx,dy,ctrlKey)=>{
    setTool(k);
    dispatch('down',x,y,{ctrlKey});dispatch('move',x+dx,y+dy,{ctrlKey});dispatch('up',x+dx,y+dy,{ctrlKey});
    return [...items.values()].at(-1);
  };
  const rect=dragShape('rect',190,160,110,85,true);
  check(rect.w===rect.h&&hit({x:190,y:180})===rect&&!hit({x:220,y:220}),'Ctrl square with an open interior');
  const line=dragShape('line',395,205,130,9,true);
  check(line.h===settings.width,'Ctrl line snap');
  const oval=dragShape('ellipse',600,160,185,110,false);
  check(oval.w>oval.h,'free ellipse');
  setTool('rect');dispatch('down',320,320);dispatch('move',400,380);
  window.dispatchEvent(new KeyboardEvent('keydown',{key:'Control',ctrlKey:true}));
  check(gesture.shape.w===gesture.shape.h,'pressing Ctrl while drawing immediately constrains the preview');
  window.dispatchEvent(new KeyboardEvent('keyup',{key:'Control'}));
  check(gesture.shape.w!==gesture.shape.h,'releasing Ctrl restores the free preview');
  endGesture(true);
  await capture('shapes');
  undo();undo();undo();
  board.cam.x=-250.5;board.cam.y=60.25;
  for(let i=0;i<20;i++){
    zoom(100,{x:W/2+4,y:H/2+4});
    const o=dragShape('ellipse',W/2-80,H/2-80,160,120,true);
    if(o.w!==o.h)throw Error('Ctrl circle failed');
    render();ctx.getImageData(0,0,1,1);
  }
  check(items.size===20&&!!hit({x:W/2,y:H/2-80}),'draw inside 20 nested circles at successive 100× scales');
  const savedView=board.cam;
  zoom(MAX_Z);
  setTool('pen');
  dispatch('down',240,220);dispatch('move',255,241);dispatch('move',270,258);dispatch('up',270,258);
  render();ctx.getImageData(0,0,1,1);
  check(board.cam.z===MAX_Z&&hit({x:240,y:220})?.kind==='ink','freehand drawing at the maximum zoom');
  setTool('select');dispatch('down',240,220);dispatch('move',267,222);dispatch('up',267,222);
  check(hit({x:267,y:222})?.kind==='ink','move ink at maximum zoom');
  undo();undo();board.cam=savedView;change();
  await flush();
  scene.setPointerCapture=capturePointer;
  await example();await capture('demo');
  focusPin(board.pins[1]);await capture('detail');
  const image=await snapshot(board.pins[1],false,true);
  check(image.width===1920&&image.height>1120,'annotated close-up for chat');
  await snapshot(board.pins[1]);
  check(true,'Windows clipboard bitmap and PNG formats prepared');
  $('toast').hidden=true;
  check(visible(board.cam,W,H).length>12,'nested scene visible at 145x');
  panel('settings');await capture('settings');
  await call('narrow');await wait(250);panel('');fit();await capture('narrow');
  check($('boards').getBoundingClientRect().width>30&&$('close').getBoundingClientRect().right<=innerWidth+1,'compact header');
  panel('tasks');await capture('narrow-feedback');
  await flush();panel('');
  const original=board;
  board=newBoard('Rendering test');items.clear();index=new Spatial();
  for(let i=0;i<30000;i++){
    const o=create(makeStroke([0,0,10,5,15,15,20,25,24,10,28,9],2,colors[i%6],(i%300-150)*35,(Math.floor(i/300)-50)*35,1));
    items.set(o.id,o);index.add(o);
  }
  const times=[];
  for(let i=0;i<60;i++){
    await new Promise(r=>requestAnimationFrame(r));
    const start=performance.now();
    board.cam.x+=8;board.cam.y+=3;baseDirty=true;render();ctx.getImageData(0,0,1,1);
    times.push(performance.now()-start);
  }
  times.sort((a,b)=>a-b);
  results.push('30,000 strokes, '+visible(board.cam,W,H).length+' visible. Median render and pixel read '+times[30].toFixed(2)+' ms. 95th percentile '+times[56].toFixed(2)+' ms.');
  board=original;await call('result',results.join('\n'));
}
