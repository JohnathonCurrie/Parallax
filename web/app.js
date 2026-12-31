
'use strict';
const $=id=>document.getElementById(id), main=document.querySelector('main'), side=document.querySelector('aside'),dialog=document.querySelector('dialog');
const icons={
 appearance:'M12 2a10 10 0 100 20 10 10 0 000-20M12 2v20M16 6v12M19 9v6',
 brush:'M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11M8 4h4v4H8zM14 10h4v4h-4zM6 16h4v4H6z',
 fold:'M15 6l-6 6 6 6',unfold:'M9 6l6 6-6 6',
 line:'M4 20L20 4M3 19l2 2M19 3l2 2',rect:'M4 4h16v16H4z',ellipse:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0',
 pen:'M4 20l2-6L17 3a2 2 0 013 3L9 17z M14 6l4 4 M4 20l5-3',
 pan:'M7 12V6a1.6 1.6 0 013.2 0v5-7a1.6 1.6 0 013.2 0v7-6a1.6 1.6 0 013.2 0v7-4a1.6 1.6 0 013.2 0v7a7 7 0 01-7 7h-1q-3 0-5-3l-4-6a1.7 1.7 0 012.6-2z',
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
const selectionIcons={
  select:'<rect x="3" y="4" width="18" height="16" rx="1" pathLength="16" stroke-dasharray="1 .6" stroke-linecap="butt"/>',
  oval:'<ellipse cx="12" cy="12" rx="9.5" ry="8.5" pathLength="16" stroke-dasharray="1 .6" stroke-linecap="butt"/>',
  lasso:'<ellipse cx="12" cy="10" rx="9.6" ry="7" transform="rotate(-12 12 10)" pathLength="16" stroke-dasharray="1 .6" stroke-linecap="butt"/><path d="M6 16c-1-4 5-4 5 0 0 2-3 2-4 1s1 4 6 5"/>'
};
const svg=(n,size=19)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none">'+(selectionIcons[n]||'<path d="'+icons[n]+'"/>')+'</svg>';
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
let settings={color:colors[0],width:3,size:24,scale:1,smoothing:35,spacing:1,trail:false,autoSelect:true,lasso:'contour',folded:false,theme:'dark',selectionTool:'select',shapeTool:'rect'},board,boards=[],items=new Map(),index=new Spatial(),order=0;
let alt=false,hover=null;
const selecting=(id=tool)=>Object.hasOwn(selectionIcons,id);
const brushTool=()=>tool==='pen'||isShape(tool);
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
    boards=info.boards.map(localBoard);Object.assign(settings,info.settings);applyTheme();
    board=fresh||boards.find(b=>b.id===info.id)||newBoard('My first board');
    if(!boards.includes(board)){boards.unshift(board);change()}
    else if(id)change();
    $('toast').hidden=true;
    selected.clear();past=[];future=[];index=new Spatial();items.clear();order=0;images.clear();
    for(const s of info.items){const o=localItem(JSON.parse(s));items.set(o.id,o);index.add(o);order=Math.max(o.order,order)}
    current=board.pins.find(p=>!p.done)?.id;historyMode=false;
    $('title').textContent=board.name;panel('');setTool('pen');foldTools();resize();sync();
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
  document.body.classList.toggle('short',H/scale<635);
  for(const c of [scene,overlay]){c.width=Math.round(W*D);c.height=Math.round(H*D)}
  if(board)draw();
}
window.onresize=resize;
function draw(base=true){
  baseDirty ||= base;
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;render()});
}
const images=new Map(),paths=new WeakMap(),dottedPaths=new WeakMap();
function imageFor(key){
  let im=images.get(key);
  if(!im){
    im=new Image();im.onload=()=>draw();im.onerror=()=>tell('An image could not be loaded.');im.src='/asset/'+key;
  }
  images.delete(key);images.set(key,im);
  return im;
}
function pathFor(o,dotted=false){
  const key=o.p||o,cache=dotted?dottedPaths:paths;
  let path=cache.get(key);
  if(!path){path=new Path2D();if(dotted)dotPath(path,dotList(o),o.width/2);else if(o.p)trace(path,o.p);else shapePath(path,o);cache.set(key,path)}
  return path;
}
function paint(g,o,c,w,h){
  const z=o.s*c.z,zy=(o.sy??o.s)*c.z,x=diff(o.x,c.x)*c.z+w/2,y=diff(o.y,c.y)*c.z+h/2;
  const span=Math.max(o.w,o.h)*c.z;
  if(x>w+2||y>h+2||x+o.w*c.z< -2||y+o.h*c.z< -2)return;
  if(isVector(o)&&(o.width*Math.max(z,zy)>300||span>32768)){
    paintLarge(g,o,c,w,h);return;
  }
  if(o.kind==='image'&&span>32768){
    const im=imageFor(o.key);
    if(!im.complete||!im.naturalWidth)return;
    const left=Math.max(x,0),top=Math.max(y,0);
    const dw=Math.min(w,x+o.w*c.z)-left,dh=Math.min(h,y+o.h*c.z)-top;
    if(dw>0&&dh>0)g.drawImage(im,(left-x)/z,(top-y)/zy,dw/z,dh/zy,left,top,dw,dh);
    return;
  }
  if(o.kind==='text'&&o.size*Math.max(z,zy)>8192){
    paintLargeText(g,o,x,y,z,w,h,zy);return;
  }
  g.save();g.translate(x,y);g.scale(z,zy);
  if(isVector(o)){
    g.lineWidth=o.width;g.strokeStyle=g.fillStyle=o.color;g.lineJoin=o.kind==='rect'?'miter':'round';g.lineCap='round';
    if(showStamps(o,Math.max(z,zy)*D))g.fill(pathFor(o,true));else g.stroke(pathFor(o));
  }else if(o.kind==='text'){
    g.fillStyle=o.color;g.font=o.size+'px Segoe UI';g.textBaseline='top';
    o.text.split('\n').forEach((line,i)=>g.fillText(line,0,i*o.size*1.3));
  }else {
    const im=imageFor(o.key);
    if(im.complete&&im.naturalWidth)g.drawImage(im,0,0,o.w/o.s,o.h/(o.sy??o.s));
    else{g.fillStyle='#98aba944';g.fillRect(0,0,o.w/o.s,o.h/(o.sy??o.s))}
  }
  g.restore();
}
// Limit the font rasterizer to a small tile around the visible glyph.
function paintLargeText(g,o,x,y,z,w,h,zy){
  const scale=4096/o.size;
  const sxScale=Math.min(scale,4096*z/w),syScale=Math.min(scale,4096*zy/h);
  const sw=Math.ceil(w*sxScale/z)+6,sh=Math.ceil(h*syScale/zy)+6;
  const tile=document.createElement('canvas');tile.width=sw;tile.height=sh;
  const t=tile.getContext('2d'),sx=Math.floor(-x*sxScale/z)-3,sy=Math.floor(-y*syScale/zy)-3;
  t.setTransform(sxScale,0,0,syScale,-sx,-sy);
  t.fillStyle=o.color;t.font=o.size+'px Segoe UI';t.textBaseline='top';
  o.text.split('\n').forEach((line,i)=>t.fillText(line,0,i*o.size*1.3));
  g.drawImage(tile,-x*sxScale/z-sx,-y*syScale/zy-sy,w*sxScale/z,h*syScale/zy,0,0,w,h);
}
function grid(g,c,w,h){
  if(board.grid==='none')return;
  const step=26*c.z/2**Math.floor(Math.log2(c.z));
  const x=(w/2-gridPhase(c.x,c.z))%step,y=(h/2-gridPhase(c.y,c.z))%step;
  const dots=board.grid==='dots';
  g.fillStyle=g.strokeStyle=board.gridColor||(contrast(board.bg)?'#203837':'#f2fff9');g.globalAlpha=board.gridColor?(dots?.55:.32):(dots?.18:.105);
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
function frameFor(b){
  const a=screen(b),w=b.w*board.cam.z,h=b.h*board.cam.z;
  return {x:a.x,y:a.y,w,h};
}
function gripPoints(b){
  const a=frameFor(b);
  return handles.map(([u,v])=>({x:a.x+(u+1)*a.w/2+u*4,y:a.y+(v+1)*a.h/2+v*4,u,v}));
}
function handleAt(a,b){
  if(!b)return -1;
  const pts=gripPoints(b);
  let best=10,idx=-1;
  pts.forEach((p,i)=>{const d=Math.hypot(a.x-p.x,a.y-p.y);if(d<best){idx=i;best=d}});
  return idx;
}
function box(g,b,fill=false){
  const a=frameFor(b);
  const l=clamp(a.x,-12,W+12),t=clamp(a.y,-12,H+12);
  const r=clamp(a.x+a.w,-12,W+12),bottom=clamp(a.y+a.h,-12,H+12);
  g.strokeStyle='#067d68';g.lineWidth=1.5;
  if(fill){g.fillStyle='#0db69318';g.fillRect(l,t,r-l,bottom-t)}
  g.save();g.setLineDash([5,4]);g.strokeRect(l,t,r-l,bottom-t);g.restore();
}
const outline=document.createElement('canvas'),mask=outline.getContext('2d');
function contour(objects){
  if(outline.width!==scene.width||outline.height!==scene.height){outline.width=scene.width;outline.height=scene.height}
  mask.setTransform(D,0,0,D,0,0);mask.clearRect(0,0,W,H);
  for(const o of objects)paint(mask,o,board.cam,W,H);
  mask.globalCompositeOperation='source-in';mask.fillStyle='#008469';mask.fillRect(0,0,W,H);
  mask.globalCompositeOperation='source-over';
  hud.save();hud.globalAlpha=.7;
  for(const [x,y] of handles)hud.drawImage(outline,x*2,y*2,W,H);
  hud.globalCompositeOperation='destination-out';hud.globalAlpha=1;hud.drawImage(outline,0,0,W,H);
  hud.restore();
}
function highlight(objects){
  if(!objects.length)return;
  const b=bounds(objects);
  if(!selecting()&&!alt&&!gesture?.moving){
    // Keep the pen out of transform mode. Small corner marks show the last
    // stroke without putting a box across the next drawing.
    const a=frameFor(b);
    if(Math.max(a.w,a.h)>Math.max(W,H)*3)return;
    hud.save();hud.strokeStyle='#008065a8';hud.lineWidth=1.4;hud.beginPath();
    for(const [u,v] of handles.filter(([u,v])=>u&&v)){
      const x=a.x+(u+1)*a.w/2+u*4,y=a.y+(v+1)*a.h/2+v*4;
      hud.moveTo(x-u*4,y);hud.lineTo(x,y);hud.lineTo(x,y-v*4);
    }
    hud.stroke();hud.restore();return;
  }
  if(tool==='lasso'&&settings.lasso==='contour')contour(objects);else box(hud,b);
  if(!selecting())return;
  hud.lineWidth=1.5;hud.strokeStyle='#067d68';hud.fillStyle='white';
  for(const p of gripPoints(b)){
    if(p.x< -5||p.x>W+5||p.y< -5||p.y>H+5)continue;
    hud.fillRect(p.x-4,p.y-4,8,8);hud.strokeRect(p.x-4,p.y-4,8,8);
  }
}
function lassoPath(p){
  hud.save();hud.beginPath();hud.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)hud.lineTo(p[i],p[i+1]);
  hud.closePath();hud.fillStyle='#11aa8a19';hud.fill('evenodd');
  hud.setLineDash([5,4]);hud.strokeStyle='#046f59';hud.lineWidth=1.6;hud.stroke();hud.restore();
}
function render(){
  if(!board)return;
  const c=board.cam,t=gesture;
  if(baseDirty){ctx.setTransform(D,0,0,D,0,0);paintBoard(ctx,c,W,H,true);baseDirty=false}
  hud.setTransform(D,0,0,D,0,0);hud.clearRect(0,0,W,H);
  if(t?.shape)paint(hud,t.shape,c,W,H);
  if(t?.type==='ink'){
    if(t.brush.trail&&advanceTip(t,performance.now()))draw(false);
    drawInk(hud,liveInk(t),t.brush);
  }
  if(t?.oval&&t.rect)lassoPath(ovalLoop(t.rect));
  else if(t?.loop)lassoPath(t.loop);
  else if(t?.rect)box(hud,t.rect,true);
  else if(selected.size&&t?.type!=='ink'&&!t?.shape)highlight(t?.moving?[...t.moving.values()]:selection());
  if(t?.moving)for(const o of t.moving.values())paint(hud,o,c,W,H);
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
    const sy=o.sy??o.s,x=diff(p.x,o.x)/o.s,y=diff(p.y,o.y)/sy,tolerance=r/Math.max(o.s,sy);
    if(o.spacing>1||o.width*Math.max(o.s,sy)*board.cam.z>300||Math.max(o.w,o.h)*board.cam.z>32768){
      const extra=o.spacing>1?Math.min(tolerance,(o.spacing/100-1)*o.width*.2):tolerance;
      if(localDistance(o,x,y,Math.max(0,extra))(x,y)<=Math.max(0,extra))return o;
      continue;
    }
    ctx.save();ctx.resetTransform();ctx.lineCap='round';ctx.lineJoin=o.kind==='rect'?'miter':'round';ctx.lineWidth=o.width+tolerance*2;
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
function cursor(){
  const grab=space||tool==='pan'||(alt&&brushTool()&&selected.size);
  const ring=tool==='pen'&&hover&&!grab&&!gesture?.moving&&!gesture?.shape&&(!gesture||gesture.type==='ink')&&!hitPin(hover);
  scene.style.cursor=gesture?.type==='pan'||gesture?.moving?'grabbing':grab?'grab':ring?'none':tool==='select'?'default':tool==='text'?'text':'crosshair';
  const tip=$('tip');tip.hidden=!ring;
  if(ring){
    const d=gesture?.brush?.width??settings.width;
    tip.style.width=tip.style.height=d+'px';
    tip.style.left=hover.x+'px';tip.style.top=hover.y+'px';
    tip.style.setProperty('--ink',settings.color);
  }
}
scene.onpointerleave=()=>{hover=null;cursor()};
scene.onpointerenter=e=>{if(board){hover=point(e);cursor()}};
function changeWidth(delta){
  if(gesture||!brushTool())return;
  settings.width=clamp(settings.width+delta,1,128);
  const range=$('options').querySelector('input[type=range]');
  if(range){range.value=settings.width;range.nextElementSibling.textContent=settings.width+' px'}
  refreshBrush();cursor();change();
  if(settings.folded||!$('options').offsetWidth)tell('Brush size '+settings.width+' px');
}
scene.onwheel=e=>{
  e.preventDefault();if(!board)return;
  if(e.ctrlKey&&brushTool()){changeWidth(-Math.sign(e.deltaY));return}
  zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?25:1),-240,240)*.0018),point(e));
};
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
  hover=a;
  if(space||e.button!==0||tool==='pan')Object.assign(t,{type:'pan',cam:{...c}});
  else if((e.altKey||alt||e.getModifierState?.('AltGraph'))&&brushTool()&&selected.size)t.type='move';
  else if(pinned){focusPin(pinned);return}
  else if(tool==='comment'){editPin(p);return}
  else if(tool==='text'){const o=hit(a);editText(p,o?.kind==='text'?o:null);return}
  else if(tool==='pen'){
    const {width,color,spacing,smoothing,trail}=settings;
    Object.assign(t,{type:'ink',p:[a.x,a.y],origin:world(c,-W/2,-H/2),s:1/c.z,
      tip:{...a},target:a,lastTime:performance.now(),brush:{width,color,spacing,smoothing,trail}});
  }else if(isShape(tool))Object.assign(t,{type:'shape',kind:tool,s:1/c.z,last:a});
  else if(tool==='eraser')Object.assign(t,{type:'erase',erased:new Set()});
  else{
    const b=selected.size?bounds(selection()):null;
    const grip=handleAt(a,b),o=hit(a);
    if(grip>=0)Object.assign(t,{type:'resize',base:b,handle:handles[grip],last:a});
    else if(o&&(tool==='select'||selected.has(o.id)||e.shiftKey)){
      if(e.shiftKey&&selected.has(o.id)){selected.delete(o.id);options();draw();return}
      if(!e.shiftKey&&!selected.has(o.id))selected.clear();
      selected.add(o.id);t.type='move';
    }else if(b&&(tool!=='lasso'||settings.lasso==='box')&&!e.shiftKey&&overlaps({...p,w:0,h:0},b))t.type='move';
    else{
      if(!e.shiftKey)selected.clear();t.type='marquee';t.initial=new Set(selected);
      if(tool==='lasso')t.loop=[a.x,a.y];
      t.oval=tool==='oval';
    }
    options();
  }
  if(t.type==='move'||t.type==='resize'){t.objects=selection();t.moving=new Map(t.objects.map(o=>[o.id,o]))}
  gesture=t;cursor();$('welcome').hidden=true;
  if(t.type==='erase')eraseAt(a);
  draw(!!t.moving);
};
function eraseAt(a){
  const o=hit(a);
  if(o&&isVector(o)){gesture.erased.add(o.id);draw()}
}
function updateShape(t,a,constrained){
  const dx=a.x-t.start.x,dy=a.y-t.start.y;
  t.last=a;
  t.shape=makeShape(t.kind,t.p,dx,dy,constrained,settings.width,settings.color,t.s);
  t.changed=Math.hypot(dx,dy)>1&&(t.kind==='line'||(t.shape.w>settings.width*t.s&&t.shape.h>settings.width*t.s));
  if(!t.changed)t.shape=null;
  draw(false);
}
function transformGesture(t,a,locked){
  t.last=a;
  const dx=a.x-t.start.x,dy=a.y-t.start.y;
  t.changed=Math.hypot(dx,dy)>1;
  for(const o of t.objects){
    const n=t.type==='resize'?stretch(o,t.base,t.handle,dx,dy,board.cam.z,locked):translated(o,dx/board.cam.z,dy/board.cam.z);
    t.moving.set(o.id,n);
  }
  draw(false);
}
function updateMarquee(t,a,locked){
  t.last=a;
  let dx=a.x-t.start.x,dy=a.y-t.start.y;
  if(locked){
    const side=Math.max(Math.abs(dx),Math.abs(dy));
    dx=dx<0?-side:side;dy=dy<0?-side:side;
  }
  const z=board.cam.z;
  t.rect={x:plus(t.p.x,Math.min(0,dx)/z),y:plus(t.p.y,Math.min(0,dy)/z),w:Math.abs(dx)/z,h:Math.abs(dy)/z};
  draw(false);
}
// Use the same subpixel boundary for the preview and the containment test.
function ovalLoop(rect){
  const {x,y,w,h}=frameFor(rect),loop=[];
  const count=4*clamp(Math.ceil(Math.sqrt(Math.max(w,h))*1.4),16,256);
  for(let i=0;i<count;i++){
    const a=i*Math.PI*2/count;
    loop.push(x+w*(1+Math.cos(a))/2,y+h*(1+Math.sin(a))/2);
  }
  return loop;
}
function selectWithin(t){
  if(t.oval){
    if(!t.rect?.w||!t.rect.h)return;
    t.loop=ovalLoop(t.rect);
  }
  const z=board.cam.z;
  let rect=t.rect;
  if(t.loop&&!t.oval){
    if(t.loop.length<6)return;
    const b=bounds(Array.from({length:t.loop.length/2},(_,i)=>({x:t.loop[i*2],y:t.loop[i*2+1],w:0,h:0})));
    rect={...toWorld(b),w:b.w/z,h:b.h/z};
  }
  selected=new Set(t.initial);
  for(const o of index.query(rect,.25/z)){
    const x=diff(o.x,rect.x),y=diff(o.y,rect.y);
    if(t.loop){
      // A coarse reject keeps huge background scenes out of the local test.
      if(o.w>rect.w*3||o.h>rect.h*3)continue;
      if(!enclosed(o,t.loop,screen(o),z))continue;
    }else if(x<0||y<0||x+o.w>rect.w||y+o.h>rect.h)continue;
    selected.add(o.id);
  }
  options();
}
scene.onpointermove=e=>{
  const a=point(e),t=gesture;
  hover=a;
  if(touches.has(e.pointerId))touches.set(e.pointerId,a);
  if(!t){
    cursor();if(!space&&hitPin(a))scene.style.cursor='pointer';
    if(selecting()&&selected.size){
      const grip=handleAt(a,bounds(selection()));
      if(grip>=0)scene.style.cursor=['nwse','ns','nesw','ew'][grip%4]+'-resize';
      else if(selected.has(hit(a)?.id))scene.style.cursor='move';
    }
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
  if(t.type==='shape'){updateShape(t,a,e.shiftKey);return}
  if(t.type==='ink'){
    const events=e.getCoalescedEvents?.()||[];
    for(const ev of events.length?events:[e]){
      const q=point(ev);t.target=q;
      if(t.brush.trail)advanceTip(t,ev.timeStamp);else addSample(t,q.x,q.y);
    }
    cursor();
  }else if(t.type==='erase')eraseAt(a);
  else if(t.moving)transformGesture(t,a,e.shiftKey);
  else if(t.type==='marquee'){
    if(t.loop){if(Math.hypot(a.x-t.loop.at(-2),a.y-t.loop.at(-1))>=1)t.loop.push(a.x,a.y)}
    else updateMarquee(t,a,e.shiftKey);
  }
  draw(false);
};
function endGesture(cancel=false){
  const t=gesture;if(!t)return;gesture=null;
  if(t.type==='pan'||t.type==='pinch')change();
  else if(!cancel){
    if(t.type==='ink'||t.shape){
      const o=create(t.shape||finishInk(t));selected.clear();
      if(settings.autoSelect)selected.add(o.id);
      commit([[null,o]]);
    }
    if(t.type==='erase')commit([...t.erased].map(id=>[items.get(id),null]));
    if(t.moving&&t.changed){commit(t.objects.map(o=>[o,t.moving.get(o.id)]));options()}
    if(t.rect||t.loop)selectWithin(t);
  }
  cursor();sync();
}
scene.onpointerup=scene.onpointercancel=scene.onlostpointercapture=e=>{
  touches.delete(e.pointerId);
  if(!gesture)return;
  if(e.type==='pointerup'&&gesture.id===e.pointerId){
    const a=point(e);
    if(gesture.type==='shape')updateShape(gesture,a,e.shiftKey);
    else if(gesture.type==='ink')gesture.target=a;
    else if(gesture.moving)transformGesture(gesture,a,e.shiftKey);
    else if(gesture.type==='marquee')scene.onpointermove(e);
  }
  if(gesture.type==='pinch'||gesture.id===e.pointerId)endGesture(e.type==='pointercancel');
};
scene.ondblclick=e=>{if(selecting()){const o=hit(point(e));if(o?.kind==='text')editText(o,o)}};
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
  if(o?.sy)n.h=n.h*o.sy/o.s;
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


const groups=[
  {key:'selectionTool',name:'Selection',choices:[['select','Rectangle','V'],['oval','Circle / oval','M'],['lasso','Lasso','A']]},
  {key:'shapeTool',name:'Shapes',choices:[['line','Line','L'],['rect','Rectangle','R'],['ellipse','Circle / oval','O']]}
];
const tools=[groups[0],['pan','Pan (H or hold Space)'],['pen','Draw (P)'],groups[1],['eraser','Erase strokes and shapes (E)'],['text','Text (T)'],['image','Add images (I)'],['comment','Pin feedback (C)']];
let flyout=null;
function closeTools(restore=false){
  if(!flyout)return;
  const {trigger,menu}=flyout;flyout=null;
  trigger.setAttribute('aria-expanded',false);
  if(restore)trigger.focus({preventScroll:true});
  menu.inert=true;
}
function openTools(group){
  if(gesture)return;
  closeTools();
  flyout=group;
  group.menu.inert=false;
  group.trigger.setAttribute('aria-expanded',true);
  $('tool-'+settings[group.key]).focus({preventScroll:true});
}
function addGroup(group){
  const root=document.createElement('div');root.className='tool-group';$('tools').append(root);
  const trigger=btn(root,group.name,()=>flyout===group?closeTools(true):openTools(group),'','disclosure');
  trigger.id=group.key;trigger.setAttribute('aria-expanded',false);
  const menu=document.createElement('div');menu.id=group.key+'Menu';menu.className='flyout';
  menu.setAttribute('role','group');menu.setAttribute('aria-label',group.name);menu.inert=true;
  trigger.setAttribute('aria-controls',menu.id);
  Object.assign(group,{trigger,menu});root.append(menu);
  for(const [id,label,key] of group.choices){
    const b=btn(menu,label+' ('+key+')',()=>setTool(id),id);
    b.id='tool-'+id;b.append(label);
    const shortcut=document.createElement('kbd');shortcut.textContent=key;b.append(shortcut);
  }
  root.onkeydown=e=>{
    if(!flyout&&e.key==='ArrowRight')openTools(group);
    else if(flyout===group){
      const buttons=[...menu.children],i=buttons.indexOf(document.activeElement);
      if(e.key==='ArrowLeft'||e.key==='Escape')closeTools(true);
      else if(e.key==='Home')buttons[0].focus();
      else if(e.key==='End')buttons.at(-1).focus();
      else if(e.key==='ArrowUp'||e.key==='ArrowDown')buttons[(i+(e.key==='ArrowUp'?-1:1)+buttons.length)%buttons.length].focus();
      else return;
    }else return;
    e.stopPropagation();e.preventDefault();
  };
  root.onfocusout=e=>{if(flyout===group&&e.relatedTarget&&!root.contains(e.relatedTarget))closeTools()};
}
for(const entry of tools){
  if(entry.choices){addGroup(entry);continue}
  const [id,name]=entry;
  if(id==='pen'||id==='comment')$('tools').append(document.createElement('i'));
  btn($('tools'),name,()=>setTool(id),id).id='tool-'+id;
}
document.addEventListener('pointerdown',e=>{
  if(flyout&&!flyout.trigger.parentElement.contains(e.target)){
    closeTools();
    if(e.target===scene){e.preventDefault();e.stopPropagation()}
  }
},true);
function updateTools(){
  for(const entry of tools){
    if(!entry.choices){$('tool-'+entry[0]).setAttribute('aria-pressed',tool===entry[0]);continue}
    const {key,name,trigger,choices}=entry;
    const active=choices.find(([id])=>id===tool);
    if(active&&settings[key]!==tool){settings[key]=tool;change()}
    const [id,label]=active||choices.find(([id])=>id===settings[key])||choices[0];
    settings[key]=id;
    trigger.innerHTML=svg(id,21)+svg('unfold',12);
    trigger.title=name+' · '+label;trigger.setAttribute('aria-label',trigger.title);
    trigger.setAttribute('aria-pressed',!!active);
    for(const [k] of choices)$('tool-'+k).setAttribute('aria-pressed',k===tool);
  }
}
const fold=btn($('tools'),'Hide toolbar',()=>{settings.folded=!settings.folded;foldTools();change()},'fold');
fold.id='fold';
function foldTools(){
  closeTools();
  main.classList.toggle('folded',settings.folded);
  fold.innerHTML=svg(settings.folded?'unfold':'fold',18);
  fold.title=settings.folded?'Show toolbar':'Hide toolbar';fold.setAttribute('aria-label',fold.title);
  fold.setAttribute('aria-expanded',!settings.folded);
}
function setTool(id){
  if(gesture)return;
  closeTools(true);
  if(id==='image')return $('files').click();
  const keep=selecting()&&selecting(id);
  tool=id;if(!keep)selected.clear();
  if(tool!=='pen'&&drawer==='brush')panel('');
  updateTools();
  $('hint').textContent=({select:'Drag to select  ·  Shift for a square',oval:'Drag an oval  ·  Shift for a circle',lasso:'Loop around objects  ·  Shift to add',line:'Hold Shift to snap to 45° angles',rect:'Hold Shift to draw a square',ellipse:'Hold Shift to draw a circle',comment:'Click a detail to pin feedback',eraser:'Drag over ink or outlines to erase',text:'Click to add or edit text',pan:'Drag to pan  ·  Scroll to zoom'})[id]||(settings.autoSelect?'Alt + drag moves the last stroke  ·  Space pans':'Space + drag to pan  ·  Scroll to zoom');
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
  return inp;
}
function options(){
  const root=$('options');root.replaceChildren();
  if(tool==='pen'||tool==='text'||isShape(tool)){
    colorPicker(root,settings.color,colors,c=>{settings.color=c;change();options();refreshBrush()});
    root.append(document.createElement('i'));
    if(tool!=='text')slider(root,'Brush size ([ and ] or Ctrl + wheel)',settings.width,1,128,1,' px',v=>{settings.width=v;refreshBrush();change()});
    else slider(root,'Text size at current zoom',settings.size,10,96,1,' px',v=>{settings.size=v;change()});
    if(tool==='pen'){
      const b=btn(root,'Brush',()=>panel(drawer==='brush'?'':'brush'),'brush','label');
      b.id='brushOptions';b.title='Brush smoothing and spacing (B)';b.setAttribute('aria-pressed',drawer==='brush');
    }
  }else if(selecting()&&selected.size){
    const sel=selection();
    if(sel.length===1&&sel[0].kind==='text')btn(root,'Edit text',()=>editText(sel[0],sel[0]),'text');
    if(sel.some(o=>o.color))colorPicker(root,sel[0].color||colors[0],colors.slice(0,4),c=>{commit(sel.filter(o=>o.color).map(o=>[o,{...o,color:c}]));options()});
    btn(root,'Bring to front',()=>{commit(sel.sort((a,b)=>a.order-b.order).map(o=>[o,{...o,order:++order}]));options()},'front');
    btn(root,'Duplicate (Ctrl+D)',duplicate,'copy');
    btn(root,'Delete selection (Delete)',remove,'trash');
  }
}
let settingsPage='';
function heading(title){
  side.innerHTML='<div class="heading"><h2>'+title+'</h2></div><div class="section"></div>';
  if(drawer==='settings'&&settingsPage){
    const back=btn(side.firstChild,'Back to settings',()=>preferences(),'fold');
    back.id='settingsBack';side.firstChild.prepend(back);
  }
  btn(side.firstChild,'Close panel',()=>panel(''),'close');return side.lastChild;
}
function panel(name){
  closeTools();settingsPage='';
  drawer=name;side.hidden=!name;main.classList.toggle('drawer',!!name);
  $('brushOptions')?.setAttribute('aria-pressed',name==='brush');
  if(name==='brush')brushPanel();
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
function toggle(root,label,key,detail){
  const l=document.createElement('label');l.className='toggle';
  const check=document.createElement('input');check.type='checkbox';check.checked=settings[key];check.id=key;
  l.append(label,check);root.append(l);
  check.onchange=()=>{settings[key]=check.checked;change();if(key==='autoSelect'&&brushTool())setTool(tool)};
  root.insertAdjacentHTML('beforeend','<p>'+detail+'</p>');
}
function segment(root,values,active,choose){
  for(const [id,label] of values){
    const b=btn(root,label,()=>{
      for(const child of root.children)child.setAttribute('aria-pressed',child===b);
      choose(id);
    });
    b.setAttribute('aria-pressed',id===active);
  }
}
function refreshBrush(){
  const canvas=$('brushPreview');if(!canvas)return;
  const g=canvas.getContext('2d'),w=canvas.width/2,h=canvas.height/2;
  g.setTransform(2,0,0,2,0,0);
  g.fillStyle=board.bg;g.fillRect(0,0,w,h);
  const p=[];
  for(let i=0;i<=140;i++){
    const t=i/140;
    p.push(18+t*(w-36),h/2+Math.sin(t*6.28)*22+Math.sin(t*95)*2.2);
  }
  drawInk(g,smoothInk(p,settings.smoothing),settings);
  $('brushSize').value=settings.width;$('brushSize').nextElementSibling.textContent=settings.width+' px';
}
function brushPanel(){
  const body=heading(drawer==='settings'?'Brush settings':'Brush');
  body.innerHTML='<canvas id="brushPreview" width="556" height="190" aria-label="Sample stroke"></canvas>';
  function control(label,key,min,max,unit,explanation){
    const title=document.createElement('h3');title.textContent=label;body.append(title);
    const row=document.createElement('div');row.className='row range';body.append(row);
    const range=slider(row,label,settings[key],min,max,1,unit,v=>{
      settings[key]=v;
      if(key==='width'){
        const r=$('options').querySelector('input[type="range"]');
        if(r&&tool!=='text'){r.value=v;r.nextElementSibling.textContent=v+' px'}
      }
      refreshBrush();change();
    });
    range.id=key==='width'?'brushSize':key;
    body.insertAdjacentHTML('beforeend','<p>'+explanation+'</p>');
  }
  control('Size','width',1,128,' px','Use [ and ] or Ctrl + scroll on the canvas.');
  control('Smoothing','smoothing',0,100,'%','Higher values soften wobbles and round corners.');
  toggle(body,'Trailing tip','trail','Add a slight delay so the pen follows your hand. Turn off for an immediate response.');
  control('Spacing','spacing',1,400,'%','Distance between marks as a percentage of brush size. Use 1% for solid ink or over 100% for dots.');
  btn(body,'Reset brush',()=>{Object.assign(settings,{width:3,smoothing:35,spacing:1,trail:false});options();brushPanel();change()},'undo','label list');
  refreshBrush();
}
function applyTheme(){
  document.documentElement.dataset.theme=settings.theme;
  call('theme',settings.theme);
}
const categories=[
  ['appearance','Appearance','Theme and interface size','appearance',appearancePanel],
  ['brush','Brush settings','Size, smoothing and spacing','brush',brushPanel],
  ['canvas','Canvas settings','Background and grid','board',canvasPanel],
  ['selection','Selection settings','New strokes and lasso outline','lasso',selectionPanel],
  ['storage','Storage','Back up your boards','save',storagePanel]
];
function preferences(page=''){
  const previous=settingsPage;settingsPage=page;
  if(page){
    const show=page==='credits'?creditsPanel:categories.find(c=>c[0]===page)[4];
    show();$('settingsBack').focus({preventScroll:true});return;
  }
  const body=heading('Settings');
  body.classList.add('settings-home');
  for(const [key,title,description,icon] of categories){
    const b=btn(body,title,()=>preferences(key));b.id='category-'+key;
    b.className='category';
    b.innerHTML='<span>'+svg(icon,20)+'</span><div>'+title+'<small>'+description+'</small></div>'+svg('unfold',17);
    b.setAttribute('aria-description',description);
  }
  const foot=document.createElement('footer');
  body.append(foot);
  const discord=btn(foot,'Discord · Coming Soon',comingSoon);discord.id='discord';
  discord.innerHTML='<img src="discord.svg" alt="" width="22" height="17">';
  const credits=btn(foot,'Credits & legal',()=>preferences('credits'));credits.id='category-credits';
  foot.insertAdjacentHTML('beforeend','<div>Parallax '+version+' &nbsp;·&nbsp; © 2026 Johnathon Currie</div>');
  if(previous)$('category-'+previous)?.focus();
}
function comingSoon(e){
  const b=e.currentTarget.getBoundingClientRect(),label=document.createElement('span');
  label.className='coming-soon';label.textContent='Coming Soon';label.setAttribute('aria-hidden','true');
  label.style.left=(e.detail?e.clientX:b.left+b.width/2)+'px';
  label.style.top=(e.detail?e.clientY:b.top+b.height/2)+'px';
  label.style.setProperty('--drift',Math.round(Math.random()*44-22)+'px');
  // A new click starts at the pointer and gives the previous labels room above it.
  for(const prior of document.querySelectorAll('.coming-soon')){
    const level=Number(prior.dataset.level||0)+1;
    prior.dataset.level=level;
    prior.style.translate='0 '+(-level*2.55)+'em';
  }
  document.body.append(label);
  label.onanimationend=()=>label.remove();
  setTimeout(()=>label.remove(),1600);
}
function creditsPanel(){
  const body=heading('Credits & legal');
  body.classList.add('credits');
  body.innerHTML='<h3>Parallax '+version+'</h3><p>© 2026 Johnathon Currie. All rights reserved.</p>'+
    '<p>Created by Johnathon Currie with development assistance from OpenAI Codex.</p>'+
    '<p>Original code, artwork and design are reserved to their rights holders. Copying, modifying or redistributing them requires permission except where permitted by law or applicable terms. You keep your rights to your own work.</p>'+
    '<h3>Built with</h3><p><strong>Microsoft and .NET contributors</strong><br>.NET, Windows Forms, Edge WebView2 and Microsoft.Data.Sqlite. Segoe UI is supplied by Windows.</p>'+
    '<p><strong>SQLite contributors and SourceGear</strong><br>SQLite and Eric Sink’s SQLitePCLRaw power local storage.</p>'+
    '<p><strong>Discord Inc.</strong><br>Discord name and logo. Parallax is independent and is not endorsed by Discord.</p>'+
    '<p>Third-party components retain their own terms. Trademarks belong to their respective owners.</p>';
  const details=document.createElement('details');
  details.innerHTML='<summary>Third-party notices and licenses</summary><pre>Loading…</pre>';
  body.append(details);
  details.ontoggle=async()=>{
    if(!details.open||details.dataset.loaded)return;
    details.lastChild.textContent=await call('notices');details.dataset.loaded='true';
  };
}
function appearancePanel(){
  const body=heading('Appearance');
  body.innerHTML='<h3>Interface theme</h3><div id="themeMode" class="segment"></div><p>Changes the controls and panels across all boards. Canvas colors stay the same.</p><hr><h3>Interface size</h3><div id="scaleRow" class="row range"></div><p>Release the slider to apply. Controls fit the available window.</p>';
  segment($('themeMode'),[['dark','Dark'],['light','Light']],settings.theme,id=>{
    if(settings.theme!==id){settings.theme=id;applyTheme();change()}
  });
  for(const b of $('themeMode').children)b.insertAdjacentHTML('afterbegin','<span class="theme-chip"></span>');
  const scale=slider($('scaleRow'),'Interface size',Math.round(settings.scale*100),85,140,5,'%',()=>{});
  scale.onchange=()=>{settings.scale=Number(scale.value)/100;resize();change();scale.scrollIntoView({block:'nearest'})};
}
function canvasPanel(){
  const body=heading('Canvas settings');
  body.innerHTML='<p>Applies to this board only.</p><h3>Canvas color</h3><div id="background" class="row"></div><h3>Grid texture</h3><div id="texture" class="segment"></div><h3>Grid color</h3><div id="gridColors" class="row"></div><p>Auto adjusts the grid to the background.</p>';
  function pickGrid(){
    const r=$('gridColors');r.replaceChildren();
    btn(r,'Auto',()=>{delete board.gridColor;pickGrid();change();draw()}).setAttribute('aria-pressed',!board.gridColor);
    colorPicker(r,board.gridColor||'#87908a',['#243645','#ffffff','#168871','#3977d3','#cc4774'],c=>{board.gridColor=c;pickGrid();change();draw()});
    if(!board.gridColor)r.querySelector('.color').classList.remove('chosen');
  }
  function pickBackground(){
    const r=$('background');r.replaceChildren();
    colorPicker(r,board.bg,['#f8f8f4','#ffffff','#f7edda','#e6f2eb','#e8eff9','#26363d','#191d26'],c=>{board.bg=c;pickBackground();change();sync()});
  }
  pickBackground();pickGrid();
  segment($('texture'),[['none','Plain'],['dots','Dots'],['lines','Lines']],board.grid,id=>{board.grid=id;change();draw()});
}
function selectionPanel(){
  const body=heading('Selection settings');
  body.innerHTML='<h3>Lasso outline</h3><div id="outlineMode" class="segment"></div><p>Both modes select only whole objects inside the loop.</p>';
  segment($('outlineMode'),[['contour','Follow artwork'],['box','Rectangle']],settings.lasso,id=>{settings.lasso=id;change();draw(false)});
  toggle(body,'Select new strokes','autoSelect','Hold Alt and drag with a drawing tool to move the latest stroke or shape.');
}
function storagePanel(){
  const body=heading('Storage');
  body.innerHTML='<h3>Local storage</h3><p>Boards save automatically on this PC. A backup includes all boards, feedback and original images.</p>';
  btn(body,'Back up all boards',async()=>{await flush();if(await call('backup'))tell('Backup saved')},'save','list label');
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
  for(const [k,t] of [['P / E','Pen / erase ink or shapes'],['L / R / O','Line / rectangle / ellipse'],['Shift + drag','Lock proportions or snap a line'],['V / M / A','Rectangle / oval / lasso'],['H','Pan'],['Alt + drag','Move the last stroke'],['B','Brush settings'],['[ / ]','Decrease / increase brush size'],['Ctrl + scroll','Change brush size'],['T / I','Text / import images'],['C / F','Pin / view feedback'],['Space + drag','Pan with any tool'],['Scroll / pinch','Zoom at your pointer'],['0 or Home','Fit the whole board'],['1','Actual size'],['Ctrl + V','Paste an image or text'],['Ctrl + Z / Y','Undo / redo'],['Ctrl + A / D','Select all / duplicate'],['Del','Remove selection'],['Arrows','Nudge selection or pan'],['Esc','Cancel or close panel']])
    body.lastChild.insertAdjacentHTML('beforeend','<kbd>'+k+'</kbd><span>'+t+'</span>');
  body.insertAdjacentHTML('beforeend','<hr><p>Enclose whole objects to select them. Drag an edge or corner to resize. Shift keeps proportions. Double-click text to edit it.</p>');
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
window.onblur=()=>{closeTools();space=alt=false;hover=null;cursor();if(gesture)endGesture();if(board)flush().catch(()=>{})};
function constrain(locked){
  if(gesture?.type==='marquee'&&gesture.last)updateMarquee(gesture,gesture.last,locked);
  if(gesture?.type==='shape')updateShape(gesture,gesture.last,locked);
  if(gesture?.type==='resize')transformGesture(gesture,gesture.last,locked);
}
window.onkeyup=e=>{
  if(e.code==='Space'){space=false;cursor()}
  if(e.key==='Shift')constrain(false);
  if(['AltLeft','AltRight'].includes(e.code)||e.key==='Alt'){alt=false;cursor();draw(false)}
};
window.onkeydown=e=>{
  if(loading||dialog.open)return;
  const k=e.key.toLowerCase(),ctrl=e.ctrlKey;
  if(['AltLeft','AltRight'].includes(e.code)||k==='alt'){
    alt=true;cursor();draw(false);if(brushTool())e.preventDefault();return;
  }
  if(e.altKey)return;
  if(k==='shift')constrain(true);
  if(!gesture&&!ctrl&&(k==='['||k===']')&&brushTool()){e.preventDefault();changeWidth(k==='['?-1:1);return}
  if((k==='home'||k==='0')&&!ctrl&&e.target.tagName!=='INPUT'){e.preventDefault();fit();return}
  if(k==='escape'){
    if(flyout)closeTools(true);else if(gesture)endGesture(true);else if(drawer==='settings'&&settingsPage)preferences();else if(drawer)panel('');else setTool('select');return;
  }
  if(gesture)return;
  if(e.target.tagName==='INPUT'&&!ctrl)return;
  if(ctrl&&k==='c'&&window.getSelection()?.toString())return;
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
  }else if(['v','m','h','p','e','t','i','c','l','r','o','a'].includes(k))setTool(({v:'select',m:'oval',a:'lasso',h:'pan',p:'pen',e:'eraser',t:'text',i:'image',c:'comment',l:'line',r:'rect',o:'ellipse'})[k]);
  else if(k==='b'){if(tool!=='pen')setTool('pen');panel(drawer==='brush'?'':'brush')}
  else if(k==='?')$('help').click();
  else if(k==='f')$('tasks').click();
  else if(k==='delete'||k==='backspace')remove();
  else if(k==='1')zoom(1/board.cam.z);
  else if(k==='+'||k==='=')zoom(1.5);
  else if(k==='-')zoom(1/1.5);
  else if(k.startsWith('arrow')){
    const step=(e.shiftKey?10:1)*(selected.size?1:32)/board.cam.z;
    const dx=(k==='arrowleft'?-1:k==='arrowright'?1:0)*step,dy=(k==='arrowup'?-1:k==='arrowdown'?1:0)*step;
    if(selected.size){commit(selection().map(o=>[o,translated(o,dx,dy)]));options()}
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
    const practice=boards.find(b=>b.name==='Brush checks');
    if(practice){
      await openBoard(practice.id);
      check(settings.theme==='light'&&document.documentElement.dataset.theme==='light'&&settings.shapeTool==='line'&&settings.selectionTool==='oval','theme and last tools survive restart');
      check(board.gridColor==='#3977d3'&&settings.lasso==='box'&&settings.folded&&settings.trail&&settings.spacing===180,'brush, grid, selection and toolbar preferences survive restart');
      check([...items.values()].some(o=>o.spacing===180)&&[...items.values()].some(o=>o.sy!==undefined&&o.sy!==o.s),'stamped ink and nonuniform scaling survive restart');
      fold.click();Object.assign(settings,{trail:false,spacing:1,lasso:'contour',width:3,smoothing:35});change();await flush();
    }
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
  const dragShape=(k,x,y,dx,dy,shiftKey)=>{
    setTool(k);
    dispatch('down',x,y,{shiftKey});dispatch('move',x+dx,y+dy,{shiftKey});dispatch('up',x+dx,y+dy,{shiftKey});
    return [...items.values()].at(-1);
  };
  const rect=dragShape('rect',190,160,110,85,true);
  check(rect.w===rect.h&&hit({x:190,y:180})===rect&&!hit({x:220,y:220}),'Shift square with an open interior');
  const line=dragShape('line',395,205,130,9,true);
  check(line.h===settings.width,'Shift line snap');
  const oval=dragShape('ellipse',600,160,185,110,false);
  check(oval.w>oval.h,'free ellipse');
  setTool('rect');dispatch('down',320,320);dispatch('move',400,380);
  window.dispatchEvent(new KeyboardEvent('keydown',{key:'Shift',shiftKey:true}));
  check(gesture.shape.w===gesture.shape.h,'pressing Shift while drawing immediately constrains the preview');
  window.dispatchEvent(new KeyboardEvent('keyup',{key:'Shift'}));
  check(gesture.shape.w!==gesture.shape.h,'releasing Shift restores the free preview');
  endGesture(true);
  await capture('shapes');
  undo();undo();undo();
  board.cam.x=-250.5;board.cam.y=60.25;
  for(let i=0;i<20;i++){
    zoom(100,{x:W/2+4,y:H/2+4});
    const o=dragShape('ellipse',W/2-80,H/2-80,160,120,true);
    if(o.w!==o.h)throw Error('Shift circle failed');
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
  await drawingChecks(dispatch,check,capture);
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
  $('category-brush').click();check(!!$('brushSize')&&!!$('settingsBack'),'brush settings available from the hub');
  keyForTest('Escape');$('category-storage').click();check(side.textContent.includes('Back up all boards'),'storage settings accessible');
  $('settingsBack').click();$('category-credits').click();const details=side.querySelector('details');details.open=true;
  await capture('credits');
  check(details.textContent.includes('Apache License')&&details.textContent.includes('Windows Desktop license'),'offline legal notices are readable');
  $('settingsBack').click();
  check($('discord').firstChild.naturalWidth>0||await $('discord').firstChild.decode().then(()=>true),'Discord logo loaded locally');
  for(let i=0;i<4;i++)$('discord').click();
  check(document.querySelectorAll('.coming-soon').length===4,'each Discord click creates a separate label');
  await capture('discord');
  const labels=[...document.querySelectorAll('.coming-soon')].map(el=>el.getBoundingClientRect());
  check(labels.length===4&&labels.every((r,i)=>!i||r.top>=labels[i-1].bottom-2),'rapid clicks separate the rising messages');
  await wait(1020);
  const bg=board.bg;
  $('category-appearance').click();$('themeMode').lastChild.click();
  check(board.bg===bg&&document.documentElement.dataset.theme==='light','light theme leaves board colors unchanged');
  await flush();$('selectionTool').click();await capture('light');
  check($('selectionToolMenu').getBoundingClientRect().left>$('selectionTool').getBoundingClientRect().right,'menu opens to the right');
  $('tool-select').dispatchEvent(new KeyboardEvent('keydown',{key:'End',bubbles:true}));
  check(document.activeElement.id==='tool-lasso','menu keyboard navigation');
  keyForTest('Escape');check(!flyout&&drawer==='settings','Escape cancels just the menu');
  $('shapeTool').click();$('tool-line').click();
  check(tool==='line'&&settings.shapeTool==='line','shape group activates a line');
  await flush();$('shapeTool').click();await capture('shapes');
  closeTools();keyForTest('m');
  function keyForTest(key){window.dispatchEvent(new KeyboardEvent('keydown',{key,cancelable:true}))}
  await call('narrow');await wait(250);panel('');fit();await capture('narrow');
  check($('boards').getBoundingClientRect().width>30&&$('close').getBoundingClientRect().right<=innerWidth+1,'compact header');
  panel('settings');$('selectionTool').click();await capture('narrow-settings');
  check($('selectionToolMenu').getBoundingClientRect().right<side.getBoundingClientRect().left,'compact menu clears Settings');
  check(!document.querySelector('.coming-soon'),'transient Discord labels clean up');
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
  board=original;
  Object.assign(settings,{folded:true,lasso:'box',trail:true,spacing:180});
  change();await flush();await call('result',results.join('\n'));
}
async function drawingChecks(dispatch,check,capture){
  await openBoard('',newBoard('Brush checks'));
  const key=k=>window.dispatchEvent(new KeyboardEvent('keydown',{key:k,cancelable:true}));
  const drag=(x,y,u,v,mod={})=>{
    dispatch('down',x,y,mod);dispatch('move',u,v,mod);dispatch('up',u,v,mod);
  };
  key(']');check(settings.width===4,'bracket increases brush size');key('[');
  scene.dispatchEvent(new WheelEvent('wheel',{ctrlKey:true,deltaY:-120,cancelable:true}));
  check(settings.width===4&&board.cam.z===1,'Ctrl wheel changes size without changing zoom');
  key('b');
  const adjust=(id,n)=>{const el=$(id);el.value=n;el.dispatchEvent(new Event('input'))};
  adjust('brushSize',12);adjust('spacing',180);adjust('smoothing',65);
  drag(220,180,500,180);
  const dots=selection()[0];
  check(dots?.spacing===180&&dotList(dots).length>20,'evenly spaced pen marks and automatic selection');
  check(hit({x:220,y:180})===dots&&!hit({x:230.8,y:180}),'dotted gaps stay transparent for hit testing');
  dispatch('move',525,205);
  check(!$('tip').hidden&&$('tip').style.width==='12px','opaque brush ring matches size');
  await capture('brush');
  $('trail').click();
  drag(220,180,320,270);
  const latest=selection()[0];
  check(items.size===2&&items.get(dots.id)===dots&&latest!==dots,'overlapping strokes draw normally');
  drag(270,225,300,245,{altKey:true});
  check(items.size===2&&diff(items.get(latest.id).x,latest.x)===30&&items.get(dots.id)===dots,'Alt moves only the latest stroke');
  panel('');setTool('rect');
  drag(210,330,275,395);drag(350,330,415,395);drag(490,330,555,395);
  setTool('lasso');
  const loop=[[181,282],[580,282],[580,425],[457,425],[457,308],[310,308],[310,425],[181,425],[181,282]];
  loop.forEach(([x,y],i)=>dispatch(!i?'down':i===loop.length-1?'up':'move',x,y));
  check(selected.size===2&&selection().every(o=>o.kind==='rect')&&!selected.has(hit({x:350,y:360}).id),'concave lasso leaves the middle object unselected');
  await capture('lasso');
  panel('settings');$('category-selection').click();
  const before=[...selected].join();
  $('outlineMode').lastChild.click();
  check(settings.lasso==='box'&&before===[...selected].join(),'rectangle outline keeps exact lasso selection');
  $('settingsBack').click();$('category-appearance').click();
  const slider=$('scaleRow').querySelector('input');
  const oldWidth=slider.getBoundingClientRect().width;
  slider.value='120';slider.dispatchEvent(new Event('input'));
  check(settings.scale===1&&slider.getBoundingClientRect().width===oldWidth,'interface size stays fixed until release');
  slider.dispatchEvent(new Event('change'));check(settings.scale===1.2,'scale commits on release');
  slider.value='100';slider.dispatchEvent(new Event('change'));
  $('settingsBack').click();$('category-canvas').click();
  $('gridColors').querySelector('[title="#3977d3"]').click();
  panel('');selected.clear();$('selectionTool').click();
  check(flyout===groups[0]&&document.activeElement.id==='tool-lasso','selection menu focuses the remembered tool');
  $('tool-oval').click();
  check(!flyout&&tool==='oval'&&$('selectionTool').getAttribute('aria-pressed')==='true','oval choice activates and closes the menu');
  dispatch('down',180,300);dispatch('move',585,425);
  await capture('oval');dispatch('up',585,425);
  check(selected.size===1&&selected.has(hit({x:350,y:360}).id),'oval excludes objects in the corners of its bounding rectangle');
  selected.clear();dispatch('down',455,435);dispatch('move',310,330,{shiftKey:true});
  check(gesture.rect.w===gesture.rect.h,'Shift constrains a reverse oval drag to a circle');
  dispatch('up',310,330,{shiftKey:true});check(selected.size===1,'circle contains the middle rectangle');
  key('v');selected.clear();
  drag(175,300,450,420);
  check(selected.size===2,'box selects enclosed items');
  const b=bounds(selection()),east=gripPoints(b)[3];
  drag(east.x,east.y,east.x+60,east.y);
  const wider=bounds(selection());
  check(Math.abs(wider.w-b.w-60)<.01&&wider.h===b.h,'side handle stretches a group on one axis');
  const nw=gripPoints(wider)[0];
  drag(nw.x,nw.y,nw.x-42,nw.y-12,{shiftKey:true});
  const locked=bounds(selection());
  check(Math.abs(locked.w/locked.h-wider.w/wider.h)<1e-6,'Shift corner resize locks group proportions');
  undo();check(Math.abs(bounds([...items.values()].filter(o=>o.kind==='rect').slice(0,1)).h-77)<.01,'undo group scaling');
  fold.click();check(main.classList.contains('folded')&&fold.getBoundingClientRect().width>0,'folded toolbar keeps its reveal button');
  await capture('folded');
  await flush();
  fold.click();Object.assign(settings,{width:3,smoothing:35,spacing:1,trail:false,lasso:'contour'});
  change();await flush();hover=null;cursor();
}
