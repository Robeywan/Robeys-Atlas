import {atlasMap} from './atlas-map.js';
import {readGeo} from './detail.js';
import {esc,link,path} from './render.js';

// Use only a validated area from the adjacent same-origin Timeline entry.
// Never follow a return URL from a query parameter, referrer or storage.
function priorMap(){
  const nav=window.navigation;
  const previous=nav?.currentEntry&&nav.entries()[nav.currentEntry.index-1];
  const source=previous?.url||document.referrer;
  if(!source)return {};
  const u=new URL(source);
  if(u.origin!==location.origin||u.pathname!=='/timeline/'||(u.hash&&u.hash!=='#tl-app')||u.searchParams.get('explore')==='event'||
    (u.searchParams.get('mode')||'history')!=='history')return {};
  return {id:u.searchParams.get('area'),key:previous?.url?previous.key:null};
}

export function backToMap(link,id,name){
  const arrow=document.createElement('span');
  arrow.setAttribute('aria-hidden','true');
  arrow.textContent='←';
  link.replaceChildren(arrow,' Back to '+name+' map');
  link.href='/timeline/?area='+encodeURIComponent(id)+'#tl-app';
  const from=priorMap();
  if(from.id!==id)return;
  link.parentNode.prepend(link);
  // On small screens the whole map may start below the fold. Keep the return
  // link with the map on arrival, without overriding a fragment or a reload.
  if(!location.hash&&performance.getEntriesByType('navigation')[0]?.type==='navigate'){
    requestAnimationFrame(()=>{
      if(scrollY||document.activeElement!==document.body||!link.isConnected)return;
      link.focus({preventScroll:true});
      link.parentNode.scrollIntoView({block:'start',behavior:'instant'});
    });
  }
  // Keep the actual filtered results and browser history if the immediately
  // preceding area can still be verified. Modified clicks use the native link.
  link.addEventListener('click',event=>{
    if(!from.key||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    if(priorMap().key!==from.key)return;
    event.preventDefault();
    history.back();
  });
}

export function placeReturn(index,place){
  const {id}=priorMap();
  if(!id||!Object.hasOwn(index,id)||!index[id].places.includes(place))return;
  const nav=document.createElement('nav');
  nav.className='tl-map-back';
  nav.setAttribute('aria-label','Return to the region');
  const link=document.createElement('a');
  nav.append(link);
  backToMap(link,id,index[id].name);
  return nav;
}

export async function loadRegions(get){
  const [index,reservations,regions,lakes,rivers]=await Promise.all([
    get('region-index'),get('reservation-names'),readGeo('modern.geojson'),readGeo('lakes.geojson'),readGeo('overview-rivers.geojson')
  ]);
  const atlas=atlasMap(regions.features,lakes.features,rivers.features);
  const groups=new Map();
  for(const {id,properties:{group,name}} of regions.features){
    if(!groups.has(group))groups.set(group,[]);
    groups.get(group).push('<option value="'+esc(id)+'">'+esc(name)+'</option>');
  }
  const toolbar='<div class="tl-map-tools"><label for="tl-map-region">Explore by region</label>'+
    '<select id="tl-map-region"><option value="">All North America</option>'+
    [...groups].map(([name,opts])=>'<optgroup label="'+esc(name)+'">'+opts.join('')+'</optgroup>').join('')+
    '</select><button type="button" id="tl-open-region">Open region</button>'+
    '<button type="button" id="tl-all-regions">All regions</button>'+link('/timeline/regions/','Regional index')+'</div>';
  function maps(id,db,count){
    const area=index[id];
    const list=(title,items)=>items.length?'<h3>'+title+' · '+items.length+'</h3><ul class="tl-map-links">'+items.join('')+'</ul>':'';
    const placeLinks=keys=>keys.map(k=>'<li>'+link(path('places',k)+'?mode=place',db.places[k].name)+'</li>');
    const points=area.places.filter(k=>Number.isFinite(db.places[k].lon));
    const broad=area.places.filter(k=>!points.includes(k));
    const outlines=area.reservations.map(k=>'<li>'+link(path('reservations',k.toLowerCase()),reservations[k])+'</li>');
    return '<div class="tl-area"><h2>'+esc(area.name)+'</h2>'+
      '<p>'+(count?'<a href="#tl-result-title">'+count+' related '+(count===1?'event':'events')+'</a> · ':'')+
      link(path('regions',id.toLowerCase()),'Read '+area.name+' history')+' · '+
      link('/regions/'+id.toLowerCase()+'/',area.name+' directory')+'</p>'+
      (count?'<p>Some events concern a treaty area. Later decisions may have taken place elsewhere.</p>':
        '<p>'+(area.events.length?'No events match these filters.':'No Timeline events have been linked here yet.')+'</p>')+
      (id==='US-ID'||id==='US-OR'||id==='US-WA'?'<p>'+link('/timeline/treaties/nez-perce-1863/?mode=compare','Compare Nez Perce treaty maps')+'</p>':'')+
      (outlines.length?'<p>Open a teal outline or choose a reservation below to zoom in.</p>':'')+
      list('Reservation maps · 2024 Census',outlines)+list('Local maps',placeLinks(points))+list('Regional histories',placeLinks(broad))+'</div>';
  }
  return {atlas,index,toolbar,maps};
}
