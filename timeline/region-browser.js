import {atlasMap} from './atlas-map.js';
import {readGeo} from './detail.js';
import {esc,link,path} from './render.js';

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
      link('/regions/'+id.toLowerCase()+'/',area.name+' directory')+'</p>'+
      (count?'<p>Some events concern a treaty area. Later decisions may have taken place elsewhere.</p>':
        '<p>'+(area.events.length?'No events match these filters.':'No Timeline events have been linked here yet.')+'</p>')+
      (id==='US-ID'||id==='US-OR'||id==='US-WA'?'<p>'+link('/timeline/treaties/nez-perce-1863/?mode=compare','Compare Nez Perce treaty maps')+'</p>':'')+
      (outlines.length?'<p>Open a teal outline or choose a reservation below to zoom in.</p>':'')+
      list('Reservation maps · 2024 Census',outlines)+list('Local maps',placeLinks(points))+list('Regional histories',placeLinks(broad))+'</div>';
  }
  return {atlas,index,toolbar,maps};
}
