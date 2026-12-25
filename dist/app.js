(()=>{'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=new URL('.',document.currentScript.src);

function enableProfilePhotoViewer() {
  const figures = $$('.profile-visual-photographs figure, .apache-collage-intro figure, .profile-reading-image').filter(figure =>
    figure.querySelector('img') && figure.querySelector('figcaption')
  );
  if (!figures.length || typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
  const includesReadingImages = figures.some(figure => figure.classList.contains('profile-reading-image'));
  const noun = includesReadingImages ? 'image' : 'photo';

  const dialog = document.createElement('dialog');
  dialog.className = 'profile-photo-viewer';
  dialog.setAttribute('aria-label', includesReadingImages ? 'Profile images' : 'Profile photographs');
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = 'Close';
  close.autofocus = true;
  const image = document.createElement('img');
  const caption = document.createElement('figcaption');
  caption.setAttribute('aria-live', 'polite');
  const panel = document.createElement('figure');
  panel.append(image, caption);
  dialog.append(close, panel);
  document.body.append(dialog);

  let current = 0;
  let opener;
  function showPhoto(index) {
    current = (index + figures.length) % figures.length;
    const figure = figures[current];
    const original = figure.querySelector('img');
    const preview = original.dataset.atlasPreview;
    image.onerror = preview ? () => {
      image.onerror = null;
      image.src = preview;
    } : null;
    image.src = original.currentSrc || original.src;
    image.alt = original.alt;
    const copy = figure.querySelector('figcaption').cloneNode(true);
    caption.replaceChildren(...Array.from(copy.childNodes));
  }
  figures.forEach((figure, index) => {
    const original = figure.querySelector('img');
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'profile-photo-open';
    open.setAttribute('aria-haspopup', 'dialog');
    const isReadingImage = figure.classList.contains('profile-reading-image');
    const action = isReadingImage ? 'Enlarge image' : 'Enlarge photo';
    open.setAttribute('aria-label', action + ': ' + original.alt);
    const label = document.createElement('span');
    label.textContent = action;
    original.replaceWith(open);
    open.append(original, label);
    open.addEventListener('click', () => {
      opener = open;
      showPhoto(index);
      dialog.showModal();
    });
  });

  if (figures.length > 1) {
    const controls = document.createElement('div');
    controls.className = 'profile-photo-controls';
    for (const [label, step] of [[`Previous ${noun}`, -1], [`Next ${noun}`, 1]]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', () => showPhoto(current + step));
      controls.append(button);
    }
    dialog.append(controls);
    dialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        showPhoto(current + (event.key === 'ArrowRight' ? 1 : -1));
      }
    });
  }
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    image.removeAttribute('src');
    opener?.focus();
  });
}
enableProfilePhotoViewer();

// Keep individual Word downloads; bulk research JSON remains available to the app.
const bulkResearchDownloads=new Set(['profiles','sources','owner-reading-leads','owner-map-links','historical-maps'].map(name=>new URL('data/'+name+'.json',root).href));
$$('a[download]').forEach(link=>{
 if(!bulkResearchDownloads.has(link.href))return;
 const paragraph=link.parentElement;
 if(paragraph?.tagName==='P'&&paragraph.childElementCount===1){paragraph.remove();return;}
 const before=link.previousSibling,after=link.nextSibling;
 if(paragraph?.classList.contains('source-data-links')&&before?.nodeType===3&&before.textContent==='Download: ')before.remove();
 if(after?.nodeType===3&&after.textContent===' · ')after.remove();
 link.remove();
});
const normalize=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’'‘ʻʼ\-]/g,'').replace(/\s+/g,' ').trim();
let saved=new Set();try{saved=new Set(JSON.parse(localStorage.getItem('nations-atlas-saved')||'[]'));}catch{}
const setBookmark=b=>{
    const on=saved.has(b.dataset.bookmark);
    b.classList.toggle('is-saved',on);
    b.setAttribute('aria-pressed',String(on));
    if(b.dataset.textButton!==undefined){
      b.textContent=on?'Saved to reading list':'Save to reading list';
      b.setAttribute('aria-label',b.textContent+' — '+b.dataset.name+(on?'. Press to remove.':''));
    }else{
      b.setAttribute('aria-label',(on?'Remove ':'Save ')+b.dataset.name+(on?' from reading list':' to reading list'));
    }
};
const syncSaved=()=>{
  $$('[data-bookmark]').forEach(setBookmark);
  $$('[data-saved-count]').forEach(x=>x.textContent=saved.size);
};
const toast=t=>{let x=$('.toast');if(!x){x=document.createElement('div');x.className='toast';x.setAttribute('role','status');document.body.append(x);}x.textContent=t;x.hidden=false;clearTimeout(window._toast);window._toast=setTimeout(()=>x.hidden=true,2600);};
document.addEventListener('click',e=>{const b=e.target.closest('[data-bookmark]');if(b){const id=b.dataset.bookmark;if(saved.has(id)){saved.delete(id);toast('Removed from your reading list');}else{saved.add(id);toast('Saved to your reading list');}try{localStorage.setItem('nations-atlas-saved',JSON.stringify([...saved]));}catch{toast('Storage is unavailable. Saved for this visit.');}syncSaved();if(window.refreshDirectory)window.refreshDirectory();}const p=e.target.closest('[data-print]');if(p)window.print();});
window.addEventListener('storage',e=>{if(e.key==='nations-atlas-saved'){try{saved=new Set(JSON.parse(e.newValue||'[]'));syncSaved();if(window.refreshDirectory)window.refreshDirectory();}catch{}}});syncSaved();
const directory=$('[data-directory]');
if(directory){
 const list=$('#nation-results'), index=$('#directory-index');
 const q=$('#search'), region=$('#region'), status=$('#research-status'), sort=$('#sort');
 const added=$('#added-only'),onlySaved=$('#saved-only'),count=$('#result-count');
 const load=$('#load-more'),empty=$('#empty-results'),letterButtons=$$('button[data-letter]',directory);
 const batchSize=25;
 let limit=batchSize,letter='',prior=[];
 const params=new URLSearchParams(location.search);
 q.value=params.get('q')||'';
 onlySaved.checked=params.get('saved')==='1';
 added.checked=params.get('added')==='1';
 if(params.has('region'))region.value=params.get('region');
 if(params.has('depth'))status.value=params.get('depth');
 if(params.has('letter')&&letterButtons.some(b=>b.dataset.letter===params.get('letter')))letter=params.get('letter');
 if(['za','sources'].includes(params.get('sort')))sort.value=params.get('sort');
 const mappedRegions=new Map($$('option[data-map-directory]',region).map(o=>[normalize(o.value),o.value]));
 const el=(tag,css,value)=>{
   const node=document.createElement(tag);
   if(css)node.className=css;
   if(value!=null)node.textContent=value;
   return node;
 };
 // The light list doubles as the complete script-free index. Build cards only
 // as requested and leave offscreen links in their original, inexpensive form.
 function directoryRows(){
   if(!index)return $$('[data-nation]',list).map(node=>({...node.dataset,
     added:node.dataset.added==='true',regions:node.dataset.region.split('|'),node,key:node.dataset.slug}));
   const {dictionary:d,rows}=JSON.parse(index.textContent);
   const links=Array.from(list.children);
   if(rows.length!==links.length)throw Error('Directory index and links disagree');
   const records=rows.map(([search,sort,letter,area,status,sources,reviewed,added,sig,paint,art,photo,initial,alt,credit,rights,place,depth],i)=>{
     const node=links[i],link=node.firstElementChild,slug=link.getAttribute('href').split('/')[1];
     return {slug,search,sort,letter,regions:d[area].split('|'),status,sources,reviewed,added,
       sig,paint,art,photo,initial:d[initial],alt:d[alt],credit:d[credit],rights:d[rights],
       place:d[place],depth:d[depth],node,link,name:link.textContent};
   });
   // Keep native links for every entry available if a script fails early.
   for(const {node} of records)node.hidden=true;
   index.remove();
   return records;
 }
 const rows=directoryRows();
 const byName=new Intl.Collator().compare;
 const az=rows.slice().sort((a,b)=>byName(a.sort,b.sort));
 const orders={az,za:null,sources:null};
 function order(){
   if(!orders[sort.value])orders[sort.value]=rows.slice().sort(sort.value==='za'?
       (a,b)=>byName(b.sort,a.sort):(a,b)=>b.sources-a.sources||byName(a.sort,b.sort));
   return orders[sort.value];
 }
 function decorate(row){
   const {node,link,slug}=row;
   if(!link||node.hasAttribute('data-nation'))return;
   node.className='nation-row directory-visual-card';
   const [paper,accent,h,angle,x,y,spread]=row.paint.split(' ');
   for(const [k,v] of Object.entries({paper,accent,h,angle,x,y,spread}))node.style.setProperty('--card-'+k,v);
   Object.assign(node.dataset,{cardDesign:row.sig,nation:'',slug,search:row.search,sort:row.sort,letter:row.letter,
     region:row.regions.join('|'),status:row.status,sources:row.sources,reviewed:row.reviewed,added:!!row.added});
   const art=el('span','directory-card-art art-'+row.art+(row.photo?' has-photo':''));
   art.setAttribute('aria-hidden','true');
   if(row.photo)art.style.backgroundImage='url("'+row.photo.replace(/^~/,'assets/profile-visuals/')+'")';
   else art.append(el('span','',row.initial));
   const info=el('div'),meta=el('div','row-meta'),arrow=el('span','row-arrow','↗');
   arrow.setAttribute('aria-hidden','true');
   info.append(el('h3','nation-title',row.name),el('span','nation-alt',row.alt));
   if(row.credit){
     const credit=el('span','directory-card-credit',row.credit);
     credit.append(el('br'),row.rights);
     info.append(credit);
   }
   meta.append(el('span','row-region',row.place),el('span','tiny-label',row.depth));
   link.replaceChildren(info,meta,arrow);
   const bookmark=el('button','bookmark');
   bookmark.type='button';
   bookmark.dataset.name=row.name;
   bookmark.dataset.bookmark=slug;
   bookmark.append($('#save-icon').content.cloneNode(true));
   setBookmark(bookmark);
   node.replaceChildren(art,link,bookmark);
 }
 const savedTreatyRecords=$('#saved-treaty-records');
 const treaties=$$('[data-saved-treaty]',directory).map(node=>({
   node,slug:node.dataset.savedTreaty,search:normalize(node.textContent),link:$('a',node)
 }));
 const exportButton=el('button','directory-export','Download saved list (.txt)');
 exportButton.type='button';
 exportButton.hidden=true;
 onlySaved.closest('label').after(exportButton);
 const known=new Map([...rows.map(r=>[r.slug,r.link||$('a',r.node)]),...treaties.map(r=>[r.slug,r.link])]);
 exportButton.addEventListener('click',()=>{
   const lines=['Indigenous North America','My saved reading list',''];
   for(const slug of saved){
     const link=known.get(slug);
     if(!link)continue;
     const name=link.querySelector('.nation-title')?.textContent||link.textContent;
     lines.push(name,new URL(link.getAttribute('href'),'https://indigenousnorthamerica.org/').href,'');
   }
   const url=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/plain;charset=utf-8'}));
   const anchor=el('a');anchor.href=url;anchor.download='atlas-reading-list.txt';
   anchor.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
 });
 function update(reset=true){
   if(reset)limit=batchSize;
   const query=normalize(q.value),mapped=mappedRegions.get(query),area=region.value,depth=status.value;
   const only=onlySaved.checked,recent=added.checked;
   const hits=order().filter(r=>
     (!query||(mapped?r.regions.includes(mapped):r.search.includes(query)))&&
     (!letter||r.letter===letter)&&(!area||r.regions.includes(area))&&
     (!depth||(depth==='reviewed-minimum'?r.reviewed>=12:r.status===depth))&&
     (!recent||r.added)&&(!only||saved.has(r.slug)));
   const focus=document.activeElement;
   const beforeIndex=prior.findIndex(r=>r.node.contains(focus));
   const next=hits.slice(0,limit);
   const displayed=new Set(next);
   for(const r of prior)if(!displayed.has(r))r.node.hidden=true;
   // Move only the rows that changed position. Unchanged bookmarks keep focus.
   let anchor=list.firstElementChild;
   for(const r of next){
     decorate(r);
     if(anchor!==r.node)list.insertBefore(r.node,anchor);
     r.node.hidden=false;
     anchor=r.node.nextElementSibling;
   }
   prior=next;
   let treatyCount=0;
   for(const r of treaties){
     const show=only&&saved.has(r.slug)&&r.search.includes(query);
     if(r.node.hidden===show)r.node.hidden=!show;
     if(show)treatyCount++;
   }
   if(savedTreatyRecords)savedTreatyRecords.hidden=!treatyCount;
   exportButton.hidden=![...saved].some(slug=>known.has(slug));
   count.textContent=hits.length+' '+(hits.length===1?'entry':'entries')+
     (hits.length>limit?' · showing '+next.length:'')+
     (treatyCount?' · '+treatyCount+' saved treaty '+(treatyCount===1?'record':'records'):'');
   load.hidden=hits.length<=limit;
   load.textContent='Show '+Math.min(batchSize,Math.max(0,hits.length-limit))+' more entries';
   empty.hidden=hits.length+treatyCount>0;
   for(const b of letterButtons){
     const active=b.dataset.letter===letter;
     if((b.getAttribute('aria-pressed')==='true')!==active){
       b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));
     }
   }
   $('.clear-search').hidden=!q.value;
   const state=new URLSearchParams(location.search);
   for(const [key,v] of Object.entries({q:q.value,letter,region:area,depth,sort:sort.value==='az'?'':sort.value,saved:only?'1':'',added:recent?'1':''})){
     if(v)state.set(key,v);else state.delete(key);
   }
   const href=location.pathname+(state.size?'?'+state:'')+location.hash;
   if(href!==location.pathname+location.search+location.hash)history.replaceState(history.state,'',href);
   if(beforeIndex>=0&&!focus.closest('[hidden]')&&focus.isConnected&&focus!==document.activeElement)focus.focus({preventScroll:true});
   if(beforeIndex>=0&&focus.closest('[hidden]')){
     (next[Math.min(beforeIndex,next.length-1)]?.node.querySelector('button')||onlySaved).focus();
   }
 }
 q.addEventListener('input',()=>update());
 for(const c of [region,status,sort,added,onlySaved])c.addEventListener('change',()=>update());
 for(const b of letterButtons)b.addEventListener('click',()=>{letter=b.dataset.letter;update();});
 load.addEventListener('click',()=>{
   const before=prior.length;
   limit+=batchSize;
   update(false);
   prior[before]?.node.querySelector('a').focus();
 });
 function reset(){
   q.value='';region.value='';status.value='';sort.value='az';added.checked=false;onlySaved.checked=false;letter='';update();
 }
 for(const b of $$('[data-reset]'))b.addEventListener('click',()=>{reset();if(b.closest('[hidden]'))q.focus();});
 $('.clear-search').addEventListener('click',()=>{q.value='';update();q.focus();});
 window.refreshDirectory=()=>update(false);
 update();
}
$$('[data-source-filter]').forEach(b=>b.addEventListener('click',()=>{const group=b.closest('[data-profile-sources]');$$('[data-source-filter]',group).forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b));});$$('[data-profile-source]',group).forEach(x=>x.hidden=b.dataset.sourceFilter==='indigenous'&&x.dataset.indigenous!=='true');const no=$('[data-no-indigenous]',group);if(no)no.hidden=b.dataset.sourceFilter!=='indigenous'||$$('[data-profile-source]:not([hidden])',group).length>0;}));
if(location.hash){const target=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(target&&target.matches('[data-profile-source]'))target.hidden=false;}
const historyMap=$('[data-historical-map-viewer]');if(historyMap){const image=$('img',historyMap),zoomText=$('[data-historical-map-zoom]'),buttons=$$('[data-historical-map-action]');let scale=1,x=0,y=0,drag=null;const fitSize=()=>{const r=historyMap.getBoundingClientRect(),factor=Math.min(r.width/image.naturalWidth,r.height/image.naturalHeight);return{r,w:image.naturalWidth*factor,h:image.naturalHeight*factor};};const clamp=()=>{const{r,w,h}=fitSize(),maxX=Math.max(0,(w*scale-r.width)/2),maxY=Math.max(0,(h*scale-r.height)/2);x=Math.max(-maxX,Math.min(maxX,x));y=Math.max(-maxY,Math.min(maxY,y));if(scale===1){x=0;y=0;}};const draw=()=>{if(!image.naturalWidth)return;clamp();historyMap.classList.toggle("is-zoomed",scale>1);image.style.transform=`translate(${x}px,${y}px) scale(${scale})`;if(zoomText)zoomText.textContent=scale===1?'100% · fit to view':`${Math.round(scale*100)}%`;const out=buttons.find(b=>b.dataset.historicalMapAction==='out'),inc=buttons.find(b=>b.dataset.historicalMapAction==='in');if(out)out.disabled=scale<=1;if(inc)inc.disabled=scale>=4;};const zoomAt=(next,cx,cy)=>{const old=scale;next=Math.max(1,Math.min(4,next));if(next===old)return;const r=historyMap.getBoundingClientRect(),px=cx??(r.left+r.width/2),py=cy??(r.top+r.height/2),mx=px-r.left-r.width/2,my=py-r.top-r.height/2,contentX=(mx-x)/old,contentY=(my-y)/old;scale=next;x=mx-contentX*scale;y=my-contentY*scale;draw();};buttons.forEach(b=>b.addEventListener('click',()=>{if(b.dataset.historicalMapAction==='in')zoomAt(scale*1.35);else if(b.dataset.historicalMapAction==='out')zoomAt(scale/1.35);else{scale=1;x=0;y=0;draw();}}));historyMap.addEventListener('wheel',e=>{if(scale===1&&e.deltaY>0)return;e.preventDefault();zoomAt(scale*(e.deltaY<0?1.12:1/1.12),e.clientX,e.clientY);},{passive:false});historyMap.addEventListener('pointerdown',e=>{if(scale<=1)return;historyMap.setPointerCapture(e.pointerId);drag={id:e.pointerId,px:e.clientX,py:e.clientY,x,y};historyMap.classList.add('is-dragging');});historyMap.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;x=drag.x+e.clientX-drag.px;y=drag.y+e.clientY-drag.py;draw();});const endDrag=e=>{if(drag&&drag.id===e.pointerId){drag=null;historyMap.classList.remove('is-dragging');}};historyMap.addEventListener('pointerup',endDrag);historyMap.addEventListener('pointercancel',endDrag);historyMap.addEventListener('keydown',e=>{const step=48;if(e.key==='+'||e.key==='='){e.preventDefault();zoomAt(scale*1.35);}else if(e.key==='-'){e.preventDefault();zoomAt(scale/1.35);}else if(e.key==='0'){e.preventDefault();scale=1;x=0;y=0;draw();}else if(e.key.startsWith('Arrow')){e.preventDefault();if(e.key==='ArrowLeft')x+=step;if(e.key==='ArrowRight')x-=step;if(e.key==='ArrowUp')y+=step;if(e.key==='ArrowDown')y-=step;draw();}});window.addEventListener('resize',draw);image.addEventListener('load',draw);if(image.complete)draw();}
})();
