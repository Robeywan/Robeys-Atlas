import {readFileSync} from 'node:fs';
import {regionIndex} from './region-index.mjs';
import {link,esc,path} from './render.mjs';
import {reservations,reservePath} from './reservations.mjs';

const source=file=>JSON.parse(readFileSync(new URL('../data/'+file,import.meta.url)));
export const areas=source('map-regions.geojson').features.map(f=>({
  ...f,properties:{...f.properties,name:f.id==='US-DC'?'District of Columbia':f.properties.name}
})).sort((a,b)=>a.properties.group.localeCompare(b.properties.group)||a.properties.name.localeCompare(b.properties.name));
export function regionPages(add,files,db){
  const refs=areas.map(f=>({id:f.id,name:f.properties.name}));
  const index=regionIndex(db,reservations,refs);
  const names=Object.fromEntries(reservations.map(f=>[f.id,f.properties.name]));
  files.set('timeline/region-index.json',JSON.stringify(index));
  files.set('timeline/reservation-names.json',JSON.stringify(names));
  const lakes=source('map-lakes.geojson'),info=source('map-lakes-provenance.json');
  files.set('timeline/geo/lakes.geojson',JSON.stringify({...lakes,source:info.sourceUrl,sha256:info.sourceSha256,attribution:'Made with Natural Earth.',reuse:'Public domain.',accuracy:'Generalized modern lake outlines for regional orientation.'}));
  const jumps=refs.map(({name,id})=>link('#'+id,name)).join(' · ');
  const rows=refs.map(({id,name})=>{
    const r=index[id];
    return '<section id="'+id+'"><h2>'+esc(name)+'</h2><p>'+link('/timeline/?area='+id,'Explore '+name+' on the map')+' · '+
      link('/regions/'+id.toLowerCase()+'/',name+' regional directory')+'</p>'+
      (r.reservations.length?'<h3>2024 reservation maps</h3><ul class="tl-list">'+r.reservations.map(k=>'<li>'+link(reservePath(k),names[k])+'</li>').join('')+'</ul>':'')+
      (r.places.length?'<h3>Places and chronologies</h3><ul class="tl-list">'+r.places.map(k=>'<li>'+link(path('places',k),db.places[k].name)+'</li>').join('')+'</ul>':'<p>No place chronology has been linked to this region yet.</p>')+
      '<p>'+link('#region-list','All regions')+'</p></section>';
  });
  add('/timeline/regions/','Timeline by region','<p>Modern borders help locate records. They cannot describe the extent of Indigenous homelands. Some records refer to a treaty area even when a later decision happened elsewhere. Follow each place to read the events, sources and geographic qualifications.</p>'+
    '<p>'+link('/timeline/region-index.json','Regional index with event IDs (JSON)')+' · '+link('/timeline/geo/lakes.geojson','Modern lakes (GeoJSON)')+' · '+link('/timeline/data/','Geography and sources')+'</p>'+
    '<nav id="region-list" aria-label="Find a region">'+jumps+'</nav>'+rows.join(''),false);
}
