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
const syncSaved=()=>{$$('[data-bookmark]').forEach(b=>{const on=saved.has(b.dataset.bookmark);b.classList.toggle('is-saved',on);b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?'Remove ':'Save ')+b.dataset.name+(on?' from reading list':' to reading list'));if(b.dataset.textButton!==undefined)b.textContent=on?'Saved to reading list':'Save to reading list';});$$('[data-saved-count]').forEach(x=>x.textContent=saved.size);};
const toast=t=>{let x=$('.toast');if(!x){x=document.createElement('div');x.className='toast';x.setAttribute('role','status');document.body.append(x);}x.textContent=t;x.hidden=false;clearTimeout(window._toast);window._toast=setTimeout(()=>x.hidden=true,2600);};
document.addEventListener('click',e=>{const b=e.target.closest('[data-bookmark]');if(b){const id=b.dataset.bookmark;if(saved.has(id)){saved.delete(id);toast('Removed from your reading list');}else{saved.add(id);toast('Saved to your reading list');}try{localStorage.setItem('nations-atlas-saved',JSON.stringify([...saved]));}catch{toast('Storage is unavailable. Saved for this visit.');}syncSaved();if(window.refreshDirectory)window.refreshDirectory();}const p=e.target.closest('[data-print]');if(p)window.print();});
window.addEventListener('storage',e=>{if(e.key==='nations-atlas-saved'){try{saved=new Set(JSON.parse(e.newValue||'[]'));syncSaved();if(window.refreshDirectory)window.refreshDirectory();}catch{}}});syncSaved();
const directory=$('[data-directory]');
if(directory){const rows=$$('[data-nation]',directory),q=$('#search'),region=$('#region'),status=$('#research-status'),sort=$('#sort'),added=$('#added-only'),onlySaved=$('#saved-only'),count=$('#result-count'),load=$('#load-more'),empty=$('#empty-results'),letterButtons=$$('[data-letter]');const batchSize=25;let letter='',limit=batchSize;
const params=new URLSearchParams(location.search);q.value=params.get('q')||'';onlySaved.checked=params.get('saved')==='1';added.checked=params.get('added')==='1';if(params.get('region'))region.value=params.get('region');if(params.get('depth'))status.value=params.get('depth');if(params.get('letter')){letter=params.get('letter');}
const mappedRegions=new Map($$('option[data-map-directory]',region).map(option=>[normalize(option.value),option.value]));
function update(reset=true){if(reset)limit=batchSize;const query=normalize(q.value);
const mappedRegion=mappedRegions.get(query);
function matchesQuery(row){
  if(mappedRegion)return row.dataset.region.split('|').includes(mappedRegion);
  return !query||row.dataset.search.includes(query);
}
let hits=rows.filter(r=>matchesQuery(r)&&(!letter||r.dataset.letter===letter)&&(!region.value||r.dataset.region.split('|').includes(region.value))&&(!status.value||(status.value==='reviewed-minimum'?Number(r.dataset.reviewed)>=12:r.dataset.status===status.value))&&(!added.checked||r.dataset.added==='true')&&(!onlySaved.checked||saved.has(r.dataset.slug)));hits.sort((a,b)=>sort.value==='za'?b.dataset.sort.localeCompare(a.dataset.sort):sort.value==='sources'?Number(b.dataset.sources)-Number(a.dataset.sources)||a.dataset.sort.localeCompare(b.dataset.sort):a.dataset.sort.localeCompare(b.dataset.sort));rows.forEach(r=>r.hidden=true);const list=$('#nation-results');hits.forEach((r,i)=>{list.append(r);r.hidden=i>=limit;});count.textContent=hits.length+' '+(hits.length===1?'entry':'entries')+(hits.length>limit?' · showing '+Math.min(limit,hits.length):'');load.hidden=hits.length<=limit;load.textContent='Show '+Math.min(batchSize,Math.max(0,hits.length-limit))+' more entries';empty.hidden=hits.length>0;letterButtons.forEach(b=>{const active=b.dataset.letter===letter;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});$('.clear-search').hidden=!q.value;const state=new URLSearchParams();const place=new URLSearchParams(location.search).get('place');if(place)state.set('place',place);if(q.value)state.set('q',q.value);if(letter)state.set('letter',letter);if(region.value)state.set('region',region.value);if(status.value)state.set('depth',status.value);if(onlySaved.checked)state.set('saved','1');if(added.checked)state.set('added','1');history.replaceState(null,'',location.pathname+(state.size?'?'+state:'')+location.hash);}
q.addEventListener('input',()=>update());[region,status,sort,added,onlySaved].forEach(c=>c.addEventListener('change',()=>update()));letterButtons.forEach(b=>b.addEventListener('click',()=>{letter=b.dataset.letter;update();}));load.addEventListener('click',()=>{const before=$$('[data-nation]:not([hidden])').length;limit+=batchSize;update(false);const visible=$$('[data-nation]:not([hidden])');if(visible[before])$('a',visible[before]).focus();});
function reset(){q.value='';region.value='';status.value='';sort.value='az';added.checked=false;onlySaved.checked=false;letter='';update();}$$('[data-reset]').forEach(b=>b.addEventListener('click',reset));$('.clear-search').addEventListener('click',()=>{q.value='';update();q.focus();});window.refreshDirectory=()=>update(false);update();}
const sourceList=$('[data-source-list]');if(sourceList){const cards=$$('[data-source-card]',sourceList),query=$('#source-search'),type=$('#source-type'),topic=$('#source-topic'),result=$('#source-result-count'),more=$('#source-more');const sourceBatchSize=10;let limit=sourceBatchSize;
function updateSources(reset=true){if(reset)limit=sourceBatchSize;const term=normalize(query?.value||'');const hits=cards.filter(c=>(!term||normalize(c.dataset.search).includes(term))&&(!type?.value||(c.dataset.perspectives||c.dataset.type).split('|').includes(type.value))&&(!topic?.value||normalize(c.dataset.topics).includes(normalize(topic.value))));cards.forEach(c=>c.hidden=true);hits.forEach((c,i)=>c.hidden=i>=limit);if(result)result.textContent=hits.length+(hits.length===1?' source':' sources')+(hits.length>limit?' · showing '+Math.min(limit,hits.length):'');if(more){more.hidden=hits.length<=limit;more.textContent='Show '+Math.min(sourceBatchSize,Math.max(0,hits.length-limit))+' more sources';}const no=$('#no-sources');if(no)no.hidden=hits.length>0;return hits;}
[query,type,topic].filter(Boolean).forEach(c=>c.addEventListener(c.tagName==='INPUT'?'input':'change',()=>updateSources()));more?.addEventListener('click',()=>{const firstNew=limit;limit+=sourceBatchSize;const hits=updateSources(false);hits[firstNew]?.querySelector('h3 a')?.focus();});updateSources();}
$$('[data-source-filter]').forEach(b=>b.addEventListener('click',()=>{const group=b.closest('[data-profile-sources]');$$('[data-source-filter]',group).forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b));});$$('[data-profile-source]',group).forEach(x=>x.hidden=b.dataset.sourceFilter==='indigenous'&&x.dataset.indigenous!=='true');const no=$('[data-no-indigenous]',group);if(no)no.hidden=b.dataset.sourceFilter!=='indigenous'||$$('[data-profile-source]:not([hidden])',group).length>0;}));
if(location.hash){const target=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(target&&target.matches('[data-profile-source]'))target.hidden=false;}
const historyMap=$('[data-historical-map-viewer]');if(historyMap){const image=$('img',historyMap),zoomText=$('[data-historical-map-zoom]'),buttons=$$('[data-historical-map-action]');let scale=1,x=0,y=0,drag=null;const fitSize=()=>{const r=historyMap.getBoundingClientRect(),factor=Math.min(r.width/image.naturalWidth,r.height/image.naturalHeight);return{r,w:image.naturalWidth*factor,h:image.naturalHeight*factor};};const clamp=()=>{const{r,w,h}=fitSize(),maxX=Math.max(0,(w*scale-r.width)/2),maxY=Math.max(0,(h*scale-r.height)/2);x=Math.max(-maxX,Math.min(maxX,x));y=Math.max(-maxY,Math.min(maxY,y));if(scale===1){x=0;y=0;}};const draw=()=>{if(!image.naturalWidth)return;clamp();historyMap.classList.toggle("is-zoomed",scale>1);image.style.transform=`translate(${x}px,${y}px) scale(${scale})`;if(zoomText)zoomText.textContent=scale===1?'100% · fit to view':`${Math.round(scale*100)}%`;const out=buttons.find(b=>b.dataset.historicalMapAction==='out'),inc=buttons.find(b=>b.dataset.historicalMapAction==='in');if(out)out.disabled=scale<=1;if(inc)inc.disabled=scale>=4;};const zoomAt=(next,cx,cy)=>{const old=scale;next=Math.max(1,Math.min(4,next));if(next===old)return;const r=historyMap.getBoundingClientRect(),px=cx??(r.left+r.width/2),py=cy??(r.top+r.height/2),mx=px-r.left-r.width/2,my=py-r.top-r.height/2,contentX=(mx-x)/old,contentY=(my-y)/old;scale=next;x=mx-contentX*scale;y=my-contentY*scale;draw();};buttons.forEach(b=>b.addEventListener('click',()=>{if(b.dataset.historicalMapAction==='in')zoomAt(scale*1.35);else if(b.dataset.historicalMapAction==='out')zoomAt(scale/1.35);else{scale=1;x=0;y=0;draw();}}));historyMap.addEventListener('wheel',e=>{if(scale===1&&e.deltaY>0)return;e.preventDefault();zoomAt(scale*(e.deltaY<0?1.12:1/1.12),e.clientX,e.clientY);},{passive:false});historyMap.addEventListener('pointerdown',e=>{if(scale<=1)return;historyMap.setPointerCapture(e.pointerId);drag={id:e.pointerId,px:e.clientX,py:e.clientY,x,y};historyMap.classList.add('is-dragging');});historyMap.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;x=drag.x+e.clientX-drag.px;y=drag.y+e.clientY-drag.py;draw();});const endDrag=e=>{if(drag&&drag.id===e.pointerId){drag=null;historyMap.classList.remove('is-dragging');}};historyMap.addEventListener('pointerup',endDrag);historyMap.addEventListener('pointercancel',endDrag);historyMap.addEventListener('keydown',e=>{const step=48;if(e.key==='+'||e.key==='='){e.preventDefault();zoomAt(scale*1.35);}else if(e.key==='-'){e.preventDefault();zoomAt(scale/1.35);}else if(e.key==='0'){e.preventDefault();scale=1;x=0;y=0;draw();}else if(e.key.startsWith('Arrow')){e.preventDefault();if(e.key==='ArrowLeft')x+=step;if(e.key==='ArrowRight')x-=step;if(e.key==='ArrowUp')y+=step;if(e.key==='ArrowDown')y-=step;draw();}});window.addEventListener('resize',draw);if(image.complete)draw();else image.addEventListener('load',draw,{once:true});}
})();
