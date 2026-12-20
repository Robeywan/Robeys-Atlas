(()=>{'use strict';
const MAP_PAGE_SIZE=20;
// The home map runs in the head, before the directory is parsed. Keep off-screen
// card backgrounds out of the download queue until the deferred directory script
// has hidden the rows outside its first page. Map thumbnails load independently.
if(document.readyState==='loading' && !document.body){
 const pending=document.createElement('style');
 pending.textContent='#nation-results .directory-card-art{background-image:none!important}';
 document.head.append(pending);
 document.addEventListener('DOMContentLoaded',()=>pending.remove(),{once:true});
}
function mountMapPagination({container,list,items,label,inPanel,announce,focusTarget}){
 const state={page:1,previous:null,next:null,summary:null};
 function render(requested,{focus=false}={}){
  const pages=Math.max(1,Math.ceil(items.length/MAP_PAGE_SIZE));
  const candidate=Number.isFinite(Number(requested))?Math.floor(Number(requested)):1;
  state.page=Math.max(1,Math.min(pages,candidate));
  const start=(state.page-1)*MAP_PAGE_SIZE,visible=items.slice(start,start+MAP_PAGE_SIZE);
  if(list){const fragment=document.createDocumentFragment();visible.forEach(item=>fragment.append(inPanel?item.cloneNode(true):item));list.replaceChildren(fragment);}
  const text=items.length?'Showing '+(start+1)+'–'+(start+visible.length)+' of '+items.length+'. Page '+state.page+' of '+pages+'.':'No directory entries are listed for this region yet.';
  if(state.summary)state.summary.textContent=inPanel?(start+1)+'–'+(start+visible.length)+' of '+items.length:text;
  if(inPanel)container.scrollTop=0;
  if(state.previous)state.previous.disabled=state.page===1;
  if(state.next)state.next.disabled=state.page===pages;
  if(announce)announce(text);
  if(focus)focusTarget.focus({preventScroll:true});
 }
 if(items.length>MAP_PAGE_SIZE){
  const pager=document.createElement('nav');pager.className='map-pagination';pager.setAttribute('aria-label',label+' directory pages');
  const previous=document.createElement('button');previous.type='button';previous.textContent='Previous';previous.setAttribute('aria-controls',list.id);
  const summary=document.createElement('span');summary.className='map-page-summary';
  const next=document.createElement('button');next.type='button';next.textContent='Next';next.setAttribute('aria-controls',list.id);
  pager.append(previous,summary,next);
  if(inPanel)list.before(pager);else list.after(pager);
  Object.assign(state,{previous,next,summary});
  previous.addEventListener('click',()=>render(state.page-1,{focus:true}));
  next.addEventListener('click',()=>render(state.page+1,{focus:true}));
 }
 const filter=container.querySelector('[data-idaho-filter],[data-montana-filter],[data-wyoming-filter],[data-colorado-filter],[data-new-mexico-filter],[data-arizona-filter],[data-utah-filter],[data-nevada-filter],[data-california-filter],[data-oregon-filter],[data-washington-filter],[data-kansas-filter],[data-nebraska-filter],[data-south-dakota-filter],[data-north-dakota-filter]');
 if(filter){
  const all=items;
  filter.closest('label').hidden=false;
  filter.addEventListener('change',()=>{
   items=filter.value?all.filter(item=>(item.dataset.collection||item.querySelector('.map-association strong').textContent)===filter.value):all;
   render(1);
  });
 }
 render(1);return {render};
}
// The home map can be clicked while the browser is still parsing the directory.
// Catch ordinary selections immediately, keeping the static links for no-script
// readers and for explicit requests to open a different tab.
let pending=null,showRegion=null,moved=false;
function requestRegion(id,focus){
 if(showRegion){showRegion(id,{focus});return;}
 pending={id,focus};
 const select=document.getElementById('map-region-select');
 if(select)select.value=id;
 const status=document.getElementById('map-selection-status');
 if(status)status.textContent='Loading regional entries…';
 const welcome=document.querySelector('#map-results .map-welcome');
 if(welcome)welcome.textContent='Loading regional entries…';
}
function selectLink(event){
 const link=event.target.closest?.('.atlas-map [data-map-region],.atlas-map [data-select-region]');
 if(!link||event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 event.preventDefault();
 const dragged=moved&&link.hasAttribute('data-map-region')&&event.detail>0;
 moved=false;
 if(!dragged)requestRegion(link.dataset.mapRegion||link.dataset.selectRegion,true);
}
function init(){
document.querySelectorAll('.region-page').forEach((page,index)=>{
 const list=Array.from(page.children).find(node=>node.matches('.map-nations'));if(!list||list.children.length<=MAP_PAGE_SIZE)return;
 const items=Array.from(list.children),label=page.querySelector('h3')?.textContent||document.querySelector('h1')?.textContent||'Region';
 list.id='region-results-list-'+index;page.tabIndex=-1;
 const status=document.createElement('p');status.className='map-page-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');list.before(status);
 list.replaceChildren();
 mountMapPagination({container:page,list,items,label,inPanel:false,announce:text=>status.textContent=label+'. '+text,focusTarget:page});
});
const section=document.querySelector('.atlas-map');if(!section)return;
const svg=section.querySelector('svg'),select=section.querySelector('select'),results=section.querySelector('#map-results'),hover=section.querySelector('.map-hover'),canvas=section.querySelector('.map-canvas');
const original=svg.getAttribute('viewBox').split(' ').map(Number);
const minWidth=original[2]/6;
let view=[...original],drag=null,touchGesture=null;
const links=[...svg.querySelectorAll('[data-map-region]')];
const islandHitArea=svg.querySelector('.map-island-hit-area');
function choose(id,{focus=false}={}){
 const template=document.getElementById('map-template-'+id);if(!template)return;
 const sourceList=template.content.querySelector('.map-nations');if(sourceList&&sourceList.parentNode!==template.content)return;
 const items=sourceList?Array.from(sourceList.children):[],shell=document.createDocumentFragment();let list=null;
 for(const node of template.content.childNodes){if(node===sourceList){list=node.cloneNode(false);list.id='map-results-list';shell.append(list);}else shell.append(node.cloneNode(true));}
 results.replaceChildren(shell);select.value=id;
 const label=results.querySelector('h3')?.textContent||select.selectedOptions[0]?.textContent||'Region';
 mountMapPagination({container:results,list,items,label,inPanel:true,announce:text=>document.getElementById('map-selection-status').textContent=label+' selected. '+text,focusTarget:results});
 links.forEach(a=>{const chosen=a.dataset.mapRegion===id;a.classList.toggle('selected',chosen);if(chosen)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
 const url=new URL(location.href);url.searchParams.set('place',id);url.hash='map';history.replaceState(null,'',url);
 hover.hidden=true;
 if(focus){
  results.focus({preventScroll:true});
  // On phones the list sits below the map. Reveal its start without hiding the map.
  if(matchMedia('(max-width: 659px)').matches){
   const top=canvas.getBoundingClientRect().top;
   const first=list?.firstElementChild||results;
   const over=first.getBoundingClientRect().bottom+12-innerHeight;
   if(top>0&&over>0)window.scrollBy({top:Math.min(top,over),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
 }
}
function tooltip(a){const title=a.querySelector('title')?.textContent||a.getAttribute('aria-label');hover.textContent=title;hover.hidden=false;}
links.forEach(a=>{a.addEventListener('pointerenter',event=>{if(event.pointerType!=='touch'&&!drag)tooltip(a);});a.addEventListener('pointerleave',()=>hover.hidden=true);a.addEventListener('focus',()=>tooltip(a));a.addEventListener('blur',()=>hover.hidden=true);});

const clamp=(value,low,high)=>Math.max(low,Math.min(high,value));
const isZoomed=()=>view[2]<original[2];
const mapPoint=({clientX,clientY})=>new DOMPoint(clientX,clientY).matrixTransform(svg.getScreenCTM().inverse());
function sizeIslandHitArea(){
 const scale=svg.getScreenCTM()?.a;
 if(scale>0)islandHitArea.setAttribute('r',String(16/scale));
}
if(islandHitArea){
 sizeIslandHitArea();
 new ResizeObserver(sizeIslandHitArea).observe(svg);
}
function setView(x,y,width){
 const zoomChanged=width!==view[2];
 const height=width*original[3]/original[2];
 view=[
  clamp(x,original[0],original[0]+original[2]-width),
  clamp(y,original[1],original[1]+original[3]-height),
  width,height,
 ];
 svg.setAttribute('viewBox',view.join(' '));
 svg.toggleAttribute('data-map-zoomed',isZoomed());
 if(zoomChanged&&islandHitArea)sizeIslandHitArea();
 hover.hidden=true;
}
function placeAt(width,anchor,position){
 const point=mapPoint(position),ratio=width/view[2];
 setView(anchor.x-(point.x-view[0])*ratio,anchor.y-(point.y-view[1])*ratio,width);
}
function zoom(factor,position){
 const width=clamp(view[2]*factor,minWidth,original[2]);
 if(position){placeAt(width,mapPoint(position),position);return;}
 const chosen=factor<1&&!isZoomed()?svg.querySelector('a.selected path'):null;
 const box=chosen?.getBBox();
 const x=box?box.x+box.width/2:view[0]+view[2]/2;
 const y=box?box.y+box.height/2:view[1]+view[3]/2;
 setView(x-width/2,y-width*original[3]/original[2]/2,width);
}
const reset=()=>setView(original[0],original[1],original[2]);
section.querySelectorAll('[data-map-zoom]').forEach(b=>b.addEventListener('click',()=>zoom(b.dataset.mapZoom==='in'?.7:1/.7)));
section.querySelector('[data-map-reset]').addEventListener('click',reset);
section.querySelector('[data-map-caribbean-zoom]')?.addEventListener('click',()=>{
 const boxes=Array.from(svg.querySelectorAll('[data-caribbean-region] path'),path=>path.getBBox());
 const left=Math.min(...boxes.map(box=>box.x)), right=Math.max(...boxes.map(box=>box.x+box.width));
 const top=Math.min(...boxes.map(box=>box.y)), bottom=Math.max(...boxes.map(box=>box.y+box.height));
 const aspect=original[2]/original[3];
 const width=clamp(Math.max(right-left,(bottom-top)*aspect)*1.18,minWidth,original[2]);
 setView((left+right-width)/2,(top+bottom-width/aspect)/2,width);
});
svg.addEventListener('wheel',event=>{
 if(!event.deltaY||(event.deltaY>0&&!isZoomed()))return;
 event.preventDefault();
 const unit=event.deltaMode===1?16:event.deltaMode===2?svg.clientHeight:1;
 zoom(Math.exp(event.deltaY*unit*.0025),event);
},{passive:false});

function panStart(point){return {point,anchor:mapPoint(point)};}
function passedDragThreshold(start,point){
 return Math.abs(point.clientX-start.clientX)+Math.abs(point.clientY-start.clientY)>=6;
}
svg.addEventListener('pointerdown',event=>{
 if(event.pointerType==='touch'||event.button!==0)return;
 moved=false;
 drag=isZoomed()?{...panStart(event),id:event.pointerId}:null;
});
svg.addEventListener('pointermove',event=>{
 if(drag?.id!==event.pointerId)return;
 if(!moved){
  if(!passedDragThreshold(drag.point,event))return;
  moved=true;
  svg.setPointerCapture(event.pointerId);
 }
 placeAt(view[2],drag.anchor,event);
});
const endDrag=event=>{if(drag?.id===event.pointerId)drag=null;};
window.addEventListener('pointerup',endDrag);
svg.addEventListener('pointercancel',endDrag);
svg.addEventListener('lostpointercapture',endDrag);

// Preserve ordinary page scrolling over the fully zoomed-out map. Track touches
// that began on different regions of the same SVG as one gesture.
const mapTouches=event=>Array.from(event.touches).filter(touch=>svg.contains(touch.target));
const midpoint=(a,b)=>({clientX:(a.clientX+b.clientX)/2,clientY:(a.clientY+b.clientY)/2});
const distance=(a,b)=>Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY));
function startTouch(touches){
 const [first,second]=touches;
 if(second){
  touchGesture={anchor:mapPoint(midpoint(first,second)),distance:distance(first,second),width:view[2]};
  moved=true;
  hover.hidden=true;
 }else{
  touchGesture=first&&isZoomed()?panStart(first):null;
 }
}
svg.addEventListener('touchstart',event=>{
 const touches=mapTouches(event);
 if(touches.length===1)moved=false;
 startTouch(touches);
},{passive:true});
svg.addEventListener('touchmove',event=>{
 if(!touchGesture)return;
 const [first,second]=mapTouches(event);
 if(second){
  event.preventDefault();
  const width=clamp(touchGesture.width*touchGesture.distance/distance(first,second),minWidth,original[2]);
  placeAt(width,touchGesture.anchor,midpoint(first,second));
 }else if(first&&isZoomed()&&(moved||passedDragThreshold(touchGesture.point,first))){
  event.preventDefault();
  moved=true;
  placeAt(view[2],touchGesture.anchor,first);
 }
},{passive:false});
const endTouch=event=>startTouch(mapTouches(event));
svg.addEventListener('touchend',endTouch,{passive:true});
svg.addEventListener('touchcancel',endTouch,{passive:true});

svg.addEventListener('keydown',event=>{
 const delta=view[2]*.1;
 switch(event.key){
  case 'ArrowLeft':setView(view[0]-delta,view[1],view[2]);break;
  case 'ArrowRight':setView(view[0]+delta,view[1],view[2]);break;
  case 'ArrowUp':setView(view[0],view[1]-delta,view[2]);break;
  case 'ArrowDown':setView(view[0],view[1]+delta,view[2]);break;
  case '+':case '=':zoom(.7);break;
  case '-':zoom(1/.7);break;
  case '0':reset();break;
  default:return;
 }
 event.preventDefault();
});
showRegion=choose;
if(pending){
 choose(pending.id,{focus:pending.focus});
 pending=null;
}else{
 const initial=new URLSearchParams(location.search).get('place');
 if(initial)choose(initial);
}
document.addEventListener('keydown',event=>{if(event.key==='Escape')hover.hidden=true;});
}

if(document.readyState==='loading'||document.querySelector('.atlas-map')){
 document.addEventListener('click',selectLink);
 document.addEventListener('keydown',event=>{if(event.key===' ')selectLink(event);});
 document.addEventListener('change',event=>{
  if(event.target.id==='map-region-select'&&event.target.value)requestRegion(event.target.value,false);
 });
}
if(document.readyState==='loading')document.addEventListener('readystatechange',init,{once:true});
else init();
})();
