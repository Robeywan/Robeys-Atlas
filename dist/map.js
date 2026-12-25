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
const entryHash = /^#map-result-[a-z0-9-]+$/;
const regionId = /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/;
const mapCategories = ['Tribes','Famous People','Treaties','Maps','Historic Sites','Guides','Museums','Other Entries'];
const collections = new Set([...mapCategories,'Directory','Historical Maps','Study Guides']);

function directoryOrigin(url) {
 if (!url || url.origin !== location.origin) return null;
 if (url.pathname === '/' || url.pathname === '/index.html') {
  const id = url.searchParams.get('place');
  return id && regionId.test(id) && (url.hash === '#map' || entryHash.test(url.hash)) ? {id, map:true} : null;
 }
 const match = /^\/regions\/([a-z0-9]+(?:-[a-z0-9]+)*)\/(?:index\.html)?$/.exec(url.pathname);
 return match ? {id:match[1].toUpperCase(), map:false} : null;
}

function contextualBack() {
 const current = new URL(location.href);
 const nav = window.navigation;
 const before = nav?.currentEntry && nav.entries()[nav.currentEntry.index - 1];
 const referrer = document.referrer ? new URL(document.referrer) : null;
 const prior = before?.url && new URL(before.url);
 const previousOrigin = prior && directoryOrigin(prior);
 const marked = current.searchParams.get('from-region');
 const origin = previousOrigin || directoryOrigin(referrer);
 const id = marked && regionId.test(marked) ? marked : origin?.id;
 if (!id) return;
 const surface = current.searchParams.get('from-directory');
 const fromMap = surface === 'map' || (surface !== 'list' && origin?.map);
 const canBack = previousOrigin?.id === id && previousOrigin.map === fromMap && Boolean(before?.key);
 let view = null;
 if (fromMap) {
  const source = new URL('/', location.origin);
  source.searchParams.set('place', id);
  for (const name of ['collection', 'map-page']) {
   const value = current.searchParams.get(name) || (origin?.id === id && prior?.searchParams.get(name));
   if ((name === 'collection' && collections.has(value)) ||
       (name === 'map-page' && /^\d{1,5}$/.test(value))) source.searchParams.set(name, value);
  }
  view = source;
 }
 const below = current.hash ? document.getElementById(current.hash.slice(1)) : null;
 const box = (below?.querySelector(':scope > .region-back') || document.querySelector('main > .region-back'));
 const item = box?.querySelector('a[data-return-region="'+id+'"]');
 if (!item) return;
 const fallback = new URL(item.href);
 const show = view || fallback;
 if (fallback.hash) show.hash = fallback.hash;
 else if (fromMap) show.hash = item.dataset.returnResult || '#map';
 if (!fromMap && collections.has(current.searchParams.get('collection'))) {
  show.searchParams.set('collection', current.searchParams.get('collection'));
 }
 const label = item.dataset.returnName;
 const arrow = document.createElement('span');
 arrow.setAttribute('aria-hidden','true');
 arrow.textContent = '←';
 const link = document.createElement('a');
 link.href = show.href;
 link.className = 'region-back-link';
 link.append(arrow, ' Back to the '+label+' regional directory');
 box.prepend(link);
 const alternatives = box.querySelector('ul');
 if (alternatives) item.closest('li').hidden = true;
 else item.remove();
 if (canBack) link.addEventListener('click', event => {
  const adjacent = nav.currentEntry && nav.entries()[nav.currentEntry.index - 1];
  if (adjacent?.key !== before.key || event.defaultPrevented || event.button !== 0 ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  history.back();
 });
}

function assignResultIds(list) {
 if (!list) return;
 for (const link of list.querySelectorAll('a[data-map-result]')) link.id = link.dataset.mapResult;
}

function applyRegionContext(list, id, map, collection, page) {
 if (!list) return;
 for (const link of list.querySelectorAll('a[id^="map-result-"]')) {
  const url = new URL(link.href);
  url.searchParams.set('from-region', id);
  url.searchParams.set('from-directory', map ? 'map' : 'list');
  if (collection) url.searchParams.set('collection', collection);
  if (page > 1) url.searchParams.set('map-page', String(page));
  else url.searchParams.delete('map-page');
  if (!collection) url.searchParams.delete('collection');
  link.href = url.href;
 }
}

function restoreResult(focusTarget, key) {
 if (!entryHash.test(key)) return;
 requestAnimationFrame(() => {
  const entry = document.getElementById(key.slice(1));
  if (!entry || !focusTarget.contains(entry) ||
      (document.activeElement !== document.body && document.activeElement !== focusTarget)) return;
  entry.focus({preventScroll:true});
  entry.scrollIntoView({block:'nearest', inline:'nearest', behavior:'instant'});
 });
}

function mountMapPagination({container,list,items,label,inPanel,announce,focusTarget,id,requestedPage=1,requestedCollection,returnKey}){
 const tabbed = list?.hasAttribute('data-map-collections');
 const filter=container.querySelector('label[hidden][class$="-filter"] select');
 const all=items;
 const entry = returnKey && all.find(item => (item.firstElementChild?.dataset.mapResult || item.firstElementChild?.id) === returnKey.slice(1));
 let collection = '';
 let empty;
 const state={page:1,previous:null,next:null,summary:null};
 function render(requested,{focus=false}={}){
  const pages=Math.max(1,Math.ceil(items.length/MAP_PAGE_SIZE));
  const candidate=Number.isFinite(Number(requested))?Math.floor(Number(requested)):1;
  state.page=Math.max(1,Math.min(pages,candidate));
  const start=(state.page-1)*MAP_PAGE_SIZE,visible=items.slice(start,start+MAP_PAGE_SIZE);
  if(list){const fragment=document.createDocumentFragment();visible.forEach(item=>fragment.append(inPanel?item.cloneNode(true):item));list.replaceChildren(fragment);}
  const text=items.length?'Showing '+(start+1)+'–'+(start+visible.length)+' of '+items.length+'. Page '+state.page+' of '+pages+'.':
   (tabbed ? 'No '+collection.toLowerCase()+' are listed for this region yet.' : 'No directory entries are listed for this region yet.');
  if(state.summary)state.summary.textContent=inPanel?(start+1)+'–'+(start+visible.length)+' of '+items.length:text;
  if (empty) {
   const noRecords=items.length===0;
   empty.textContent=noRecords?text:'';
   empty.hidden=!noRecords;
  }
  if (state.previous) state.previous.parentElement.hidden=pages===1;
  if(inPanel&&!tabbed)container.scrollTop=0;
  if(state.previous)state.previous.disabled=state.page===1;
  if(state.next)state.next.disabled=state.page===pages;
  if(id){
   assignResultIds(list);
   applyRegionContext(list,id,inPanel,collection,state.page);
  }
  if(announce)announce(tabbed&&items.length?collection+'. '+text:text);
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
 const inCollection = (item, group) => (item.dataset.collection || item.querySelector('.map-association strong')?.textContent) === group;
 if (tabbed) {
  const buckets = new Map(mapCategories.map(category => [category, []]));
  for (const item of all) buckets.get(item.dataset.mapCollection).push(item);
  const available = mapCategories.filter((category,index) => index<7 || buckets.get(category).length);
  const tabs = document.createElement('div');
  tabs.className = 'map-collection-tabs';
  tabs.setAttribute('role','tablist');
  tabs.setAttribute('aria-label',label+' collections');
  const controls = new Map();
  for (const category of available) {
   const token = category.toLowerCase().replaceAll(' ','-');
   const button = document.createElement('button');
   button.type = 'button';
   button.id = 'map-tab-'+token;
   button.setAttribute('role','tab');
   button.setAttribute('aria-controls','map-panel-'+token);
   button.dataset.mapTab = category;
   button.textContent = category;
   button.addEventListener('click',()=>{ if(collection!==category)activate(category); });
   tabs.append(button);
   const section = document.createElement('section');
   section.id = 'map-panel-'+token;
   section.setAttribute('role','tabpanel');
   section.setAttribute('aria-labelledby',button.id);
   section.tabIndex = 0;
   controls.set(category,{button,section});
  }
  const heading = container.querySelector('.map-result-heading');
  heading.after(tabs,...[...controls.values()].map(({section})=>section));
  empty = document.createElement('p');
  empty.className = 'map-empty';
  const pager = state.previous?.parentElement;
  function activate(category, requested=1) {
   collection=category;
   items=buckets.get(category);
   for (const [name,{button,section}] of controls) {
    const selected=name===category;
    button.setAttribute('aria-selected',String(selected));
    button.tabIndex=selected?0:-1;
    section.hidden=!selected;
    if (selected) {
     if (pager) section.append(pager);
     section.append(empty,list);
    }
   }
   applyRegionContext(heading,id,true,category,1);
   render(requested);
  }
  tabs.addEventListener('keydown',event=>{
   const tab=event.target.closest('[role="tab"]');
   const index=available.indexOf(tab?.dataset.mapTab);
   if (index<0) return;
   const directions={ArrowLeft:-1,ArrowRight:1};
   let next;
   if (event.key==='Home') next=0;
   else if (event.key==='End') next=available.length-1;
   else if (Object.hasOwn(directions,event.key)) next=(index+directions[event.key]+available.length)%available.length;
   else return;
   event.preventDefault();
   if(collection!==available[next])activate(available[next]);
   controls.get(available[next]).button.focus();
  });
  const legacy = new Map([['Directory','Tribes'],['Historical Maps','Maps'],['Study Guides','Guides']]);
  const requested = legacy.get(requestedCollection) || requestedCollection;
  collection = entry?.dataset.mapCollection || (controls.has(requested) ? requested : 'Tribes');
  activate(collection,entry ? Math.floor(buckets.get(collection).indexOf(entry)/MAP_PAGE_SIZE)+1 : requestedPage);
  restoreResult(focusTarget,returnKey);
  return;
 }
 if(filter){
  const control = document.createElement('span');
  control.className = 'map-filter-control';
  const value = document.createElement('span');
  value.className = 'map-filter-value';
  value.setAttribute('aria-hidden','true');
  const text = document.createElement('span');
  value.append(text);
  filter.before(control);
  control.append(value, filter);
  if([...filter.options].some(option=>option.value===requestedCollection)) filter.value=requestedCollection;
  const applyFilter = () => {
   collection=filter.value;
   items=collection ? all.filter(item=>inCollection(item,collection)) : all;
   text.textContent=filter.selectedOptions[0].label;
  };
  applyFilter();
  if(entry&&!items.includes(entry)){ filter.value=''; applyFilter(); }
  filter.closest('label').hidden=false;
  filter.addEventListener('change',()=>{
   applyFilter();
   render(1);
  });
 }
 render(entry ? Math.floor(items.indexOf(entry)/MAP_PAGE_SIZE)+1 : requestedPage);
 restoreResult(focusTarget,returnKey);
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
contextualBack();
document.querySelectorAll('.region-page').forEach((page,index)=>{
 const list=Array.from(page.children).find(node=>node.matches('.map-nations'));if(!list)return;
 const id=page.dataset.directoryRegion;
 if(list.children.length<=MAP_PAGE_SIZE&&!page.querySelector('label[hidden][class$="-filter"] select')){
  if(id)applyRegionContext(list,id,false,'',1);
  restoreResult(page,location.hash);
  return;
 }
 const items=Array.from(list.children),label=page.querySelector('h3')?.textContent||document.querySelector('h1')?.textContent||'Region';
 list.id='region-results-list-'+index;page.tabIndex=-1;
 const status=document.createElement('p');status.className='map-page-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');list.before(status);
 list.replaceChildren();
 const route=new URL(location.href);
 mountMapPagination({container:page,list,items,label,inPanel:false,announce:text=>status.textContent=label+'. '+text,focusTarget:page,
  id,requestedCollection:route.searchParams.get('collection'),returnKey:route.hash});
});
const section=document.querySelector('.atlas-map');if(!section)return;
const svg=section.querySelector('svg'),select=section.querySelector('select'),results=section.querySelector('#map-results'),hover=section.querySelector('.map-hover'),canvas=section.querySelector('.map-canvas');
const original=svg.getAttribute('viewBox').split(' ').map(Number);
const minWidth=original[2]/6;
let view=[...original],drag=null,touchGesture=null;
const links=[...svg.querySelectorAll('[data-map-region]')];
const islandHitArea=svg.querySelector('.map-island-hit-area');
// Use the same ordinary HTML offered to readers without JavaScript. Only the
// chosen list is parsed, in an inert template. Never import a page's head,
// scripts, unrelated links, private request state or arbitrary markup.
let activeRegion=null;
const recent=new Map();
function readRegion(html,id,source){
 if(!html.includes('class="region-page" data-directory-region="'+id+'"'))throw Error('Region mismatch');
 const text=html.match(/<ul class="map-nations">([^]*?)<\/ul>/)?.[1];
 if(text===undefined)throw Error('No regional list');
 const fragment=document.createElement('template');
 fragment.innerHTML=text;
 const rows=Array.from(fragment.content.children);
 if(rows.length!==Number(source.dataset.size))throw Error('Region version changed');
 const allowed=new Set(['LI','A','IMG','SPAN','SMALL','DETAILS','SUMMARY','DIV','STRONG','P']);
 const attrs=new Set(['data-collection','data-map-collection','class','target','rel','loading','decoding','width','height','alt','aria-hidden']);
 for(const node of fragment.content.querySelectorAll('*')){
   if(!allowed.has(node.tagName)||node.namespaceURI!=='http://www.w3.org/1999/xhtml')throw Error('Unexpected list markup');
   for(const {name,value} of Array.from(node.attributes)){
     if(attrs.has(name))continue;
     if(name==='id'&&node.tagName==='A'&&entryHash.test('#'+value)){
       node.dataset.mapResult=value;
       node.removeAttribute('id');
       continue;
     }
     if(name==='href'&&node.tagName==='A'||name==='src'&&node.tagName==='IMG'){
       const url=new URL(value,new URL(source.dataset.directoryPath,location.href));
       if(!['http:','https:'].includes(url.protocol)||url.username||url.password)throw Error('Invalid source link');
       if(name==='src'&&url.origin!==location.origin&&url.origin!=='https://media.robeys-atlas.workers.dev')throw Error('Image host');
       node.setAttribute(name,value.startsWith('../../')?value.slice(6):url.href);
       continue;
     }
     throw Error('Unexpected regional attribute');
   }
 }
 for(const row of rows){
   const link=row.firstElementChild;
   if(row.tagName!=='LI'||!link?.matches('a[data-map-result]')||new URL(link.getAttribute('href'),location.href).origin!==location.origin||
     (source.hasAttribute('data-map-collections')&&!mapCategories.includes(row.dataset.mapCollection)))throw Error('Unexpected result');
 }
 return rows;
}
async function choose(id,{focus=false,restore=false}={}){
 const template=document.getElementById('map-template-'+id);if(!template)return;
 const sourceList=template.content.querySelector('.map-nations');if(sourceList&&sourceList.parentNode!==template.content)return;
 const initialFocus=document.activeElement;
 activeRegion?.abort();
 const controller=activeRegion=new AbortController();
 let items=sourceList?Array.from(sourceList.children):[];
 const path=sourceList?.dataset.directoryPath;
 if(path){
  if(!regionId.test(id)||path!=='regions/'+id.toLowerCase()+'/')return;
  select.value=id;
  const name=select.selectedOptions[0]?.textContent||id;
  const status=document.getElementById('map-selection-status');
  const message=document.createElement('p'),direct=document.createElement('a');
  const box=document.createElement('div');
  box.className='map-welcome map-loading';
  direct.href=path;
  direct.textContent='Open the '+name+' regional directory';
  message.textContent=status.textContent='Loading '+name+' entries…';
  box.append(message,direct);
  results.replaceChildren(box);
  results.setAttribute('aria-busy','true');
  const timer=setTimeout(()=>controller.abort(),15000);
  try{
    if(recent.has(id))items=recent.get(id);
    else{
      const response=await fetch(path,{signal:controller.signal,credentials:'omit',mode:'same-origin',
         redirect:'error',headers:{Accept:'text/html'}});
      if(!response.ok||!/^text\/html\b/i.test(response.headers.get('content-type')||''))throw Error('Unavailable');
      const html=await response.text();
      if(activeRegion!==controller)return;
      items=readRegion(html,id,sourceList);
      if(recent.size>=3)recent.delete(recent.keys().next().value);
      recent.set(id,items);
    }
  }catch(error){
    if(activeRegion!==controller)return;
    const retry=document.createElement('button');
    retry.type='button';
    retry.textContent='Try again';
    retry.addEventListener('click',()=>choose(id,{focus:true,restore}));
    message.textContent=status.textContent='The '+name+' entries could not load here. Try again or open the regional directory.';
    box.append(retry);
    if(focus&&(document.activeElement===initialFocus||document.activeElement===document.body))direct.focus();
    return;
  }finally{
    clearTimeout(timer);
    if(activeRegion===controller)results.removeAttribute('aria-busy');
  }
  if(activeRegion!==controller)return;
  // A slow response must not take focus from someone already using a different control.
  if(box.contains(document.activeElement))focus=true;
  else if(document.activeElement!==initialFocus&&document.activeElement!==document.body)focus=false;
 }
 const shell=document.createDocumentFragment();let list=null;
 for(const node of template.content.childNodes){if(node===sourceList){list=node.cloneNode(false);list.id='map-results-list';shell.append(list);}else shell.append(node.cloneNode(true));}
 results.replaceChildren(shell);select.value=id;
 const heading=results.querySelector('.map-result-heading');
 assignResultIds(heading);
 applyRegionContext(heading,id,true,'',1);
 const label=results.querySelector('h3')?.textContent||select.selectedOptions[0]?.textContent||'Region';
 const url=new URL(location.href);
 mountMapPagination({container:results,list,items,label,inPanel:true,announce:text=>document.getElementById('map-selection-status').textContent=label+' selected. '+text,
  focusTarget:results,id,requestedPage:restore?url.searchParams.get('map-page'):1,
  requestedCollection:restore?url.searchParams.get('collection'):null,returnKey:restore?url.hash:null});
 links.forEach(a=>{const chosen=a.dataset.mapRegion===id;a.classList.toggle('selected',chosen);if(chosen)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
 url.searchParams.set('place',id);
 if(!restore){ url.searchParams.delete('collection'); url.searchParams.delete('map-page'); url.hash='map'; }
 if(!url.hash)url.hash='map';
 history.replaceState(history.state,'',url);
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
 if(initial){
  choose(initial,{restore:true});
  const prior=history.state?.atlasDirectoryView;
  if(Array.isArray(prior)&&prior.length===3&&prior.every(Number.isFinite)){
   setView(prior[0],prior[1],clamp(prior[2],minWidth,original[2]));
  }
 }
}
document.addEventListener('keydown',event=>{if(event.key==='Escape')hover.hidden=true;});
}

function rememberResult(event) {
 const entry=event.target.closest?.('#map-results a[id^="map-result-"]');
 if(!entry||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 const atlasMap=document.getElementById('region-map');
 if (!atlasMap) return;
 const current=new URL(location.href), target=new URL(entry.href);
 for(const field of ['collection','map-page']){
  if(target.searchParams.has(field))current.searchParams.set(field,target.searchParams.get(field));
  else current.searchParams.delete(field);
 }
 current.hash=entry.id;
 const view=atlasMap.viewBox.baseVal;
 const state={...history.state,atlasDirectoryView:[view.x,view.y,view.width]};
 history.replaceState(state,'',current);
}

if(document.readyState==='loading'||document.querySelector('.atlas-map')){
 document.addEventListener('click',selectLink);
 document.addEventListener('click',rememberResult);
 document.addEventListener('keydown',event=>{if(event.key===' ')selectLink(event);});
 document.addEventListener('change',event=>{
  if(event.target.id==='map-region-select'&&event.target.value)requestRegion(event.target.value,false);
 });
}
if(document.readyState==='loading')document.addEventListener('readystatechange',init,{once:true});
else init();
})();
