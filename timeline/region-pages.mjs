import {readFileSync} from 'node:fs';
import {regionIndex} from './region-index.mjs';
import {link,esc,path} from './render.mjs';
import {reservations,reservePath} from './reservations.mjs';

const source=file=>JSON.parse(readFileSync(new URL('../data/'+file,import.meta.url)));
export const areas=source('map-regions.geojson').features.map(f=>({
  ...f,properties:{...f.properties,name:f.id==='US-DC'?'District of Columbia':f.properties.name}
})).sort((a,b)=>a.properties.group.localeCompare(b.properties.group)||a.properties.name.localeCompare(b.properties.name));

const oklahomaGeography = [
  ['Cherokee Nation maps','https://www.cherokee.gov/About-The-Nation/Maps','The Nation provides interactive boundary and district references.'],
  ['Chickasaw Nation territory and district maps','https://www.chickasaw.net/Our-Nation/Government/Geographic-Information.aspx','The Nation provides maps and a text list of the counties in its treaty territory.'],
  ['Choctaw Nation reservation history and maps','https://www.choctawnation.com/about/reservation/','The Nation describes the reservation and provides links to its interactive and printable maps.'],
  ['Muscogee Nation reservation maps and resources','https://www.muscogeenation.com/attorney-general/justice-on-the-rez/','The Nation’s Attorney General links to mapped reservation boundaries and gives the Nation’s public guidance.'],
  ['Osage Nation reservation history','https://www.osagenation-nsn.gov/node/10632','The Nation describes how it acquired its reservation in Indian Territory and presents a historical map from the Cherokee Nation deed.'],
  ['Seminole Nation Museum’s regional history','https://seminolenationmuseum.org/history-seminole-nation/','The museum describes the history of the Seminole Nation of Oklahoma and its association with Wewoka and the surrounding area.'],
  ['Quapaw Oklahoma Tribal Statistical Area','/timeline/places/quapaw/','The place chronology includes the separately labelled 2024 Census statistical area and links its source.']
];
const oklahomaMapReading='<h3>Oklahoma reservation and geography sources</h3>'+
  '<p>The Atlas outlines above use the 2024 Census reservation components. The sources below explain other geographic records and references used by the nations.</p>'+
  '<ul class="tl-list">'+oklahomaGeography.map(([title,url,scope])=>'<li>'+link(url,title)+' · '+esc(scope)+'</li>').join('')+'</ul>';

const texasMapReading='<h3>Texas maps and their sources</h3>'+
  '<p>The three reservation maps show the 2024 Census Bureau reservation components. Each map provides its source, an outline, and a local map with zoom. Use the treaty chronologies to read about earlier land negotiations.</p>'+
  '<ul class="tl-list"><li>'+link('/timeline/geo/reservations-US-TX.geojson','Texas reservation outlines (GeoJSON)')+'</li>'+
  '<li>'+link('/historical-maps/#historical-texas-austin-manuscript-ca-1822','Read the circa 1822 manuscript map of Texas')+'</li>'+
  '<li>'+link('https://www.alabama-coushatta.com/about-us/chief-history/','Alabama-Coushatta Tribe of Texas history')+'</li>'+
  '<li>'+link('https://kickapootexas.org/','Kickapoo Traditional Tribe of Texas')+'</li>'+
  '<li>'+link('https://www.ysletadelsurpueblo.org/about-us','Ysleta del Sur Pueblo history')+'</li></ul>';

const minnesotaMapReading='<h3>Minnesota maps and their sources</h3>'+
  '<p>The eleven interactive maps use the Census Bureau’s 2024 reservation components. Follow each map to the connected tribal history and its source. Compare historical treaty accounts and maps separately for the period they describe.</p>'+
  '<ul class="tl-list"><li>'+link('/timeline/geo/reservations-US-MN.geojson','Minnesota reservation outlines (GeoJSON)')+'</li>'+
  '<li>'+link('/historical-maps/#historic-mn-royce-minnesota-1-1899','Royce’s Minnesota sheet 1 (1899)')+'</li>'+
  '<li>'+link('/historical-maps/#historic-mn-royce-minnesota-2-1899','Royce’s Minnesota sheet 2 (1899)')+'</li>'+
  '<li>'+link('https://www.1854treatyauthority.org/images/1854trifold.2022.pdf#page=1','1854 Treaty Authority’s ceded-area map (PDF)')+'</li>'+
  '<li>'+link('https://dcyf.mn.gov/directory-minnesota-counties-and-tribal-nations','Minnesota’s links to the eleven tribal governments')+'</li></ul>';

const alaskaMapReading='<h3>Alaska maps and their sources</h3>'+
  '<p>The Annette Island Reserve map uses the U.S. Census Bureau’s 2024 outline. Compare it with the dates in the public Acts and the Metlakatla Indian Community’s history.</p>'+
  '<ul class="tl-list"><li>'+link('/timeline/geo/reservations-US-AK.geojson','Annette Island Reserve outline (GeoJSON)')+'</li>'+
  '<li>'+link('/timeline/places/ak-annette-islands-context/','Annette Islands chronology, including the 1891 act and 1916 proclamation')+'</li>'+
  '<li>'+link('https://www.metlakatla.com/','Metlakatla Indian Community history and government')+'</li>'+
  '<li>'+link('/historical-maps/#historical-knik-anchorage-b8-1965','Historical map of Knik and Upper Cook Inlet')+'</li></ul>';

export function regionPages(add,files,db,paged){
  const refs=areas.map(f=>({id:f.id,name:f.properties.name}));
  const index=regionIndex(db,reservations,refs);
  const names=Object.fromEntries(reservations.map(f=>[f.id,f.properties.name]));
  files.set('timeline/region-index.json',JSON.stringify(index));
  files.set('timeline/reservation-names.json',JSON.stringify(names));
  const lakes=source('map-lakes.geojson'),info=source('map-lakes-provenance.json');
  files.set('timeline/geo/lakes.geojson',JSON.stringify({...lakes,source:info.sourceUrl,sha256:info.sourceSha256,attribution:'Made with Natural Earth.',reuse:'Public domain.',accuracy:'Generalized modern lake outlines for regional orientation.'}));
  const byEvent=new Map(db.events.map(e=>[e.id,e]));
  const byCode=new Map(reservations.map(f=>[f.id,f]));
  const mapReading=id=>id==='US-OK'?oklahomaMapReading:id==='US-TX'?texasMapReading:id==='US-MN'?minnesotaMapReading:id==='US-AK'?alaskaMapReading:'';
  const outlineSet=JSON.parse(readFileSync(new URL('geo/reservations.geojson',import.meta.url)));
  // Use the same verified vertices at every scale. A phone need only load
  // the geometry for the selected state or the single selected reservation.
  const writeLayer=(key,features)=>files.set('timeline/geo/reservations-'+key+'.geojson',
    JSON.stringify({...outlineSet,title:'2024 reservation components · '+key,features}));
  for(const f of reservations)writeLayer(f.id,[f]);
  for(const [id,r] of Object.entries(index)){
    if(r.reservations.length)writeLayer(id,r.reservations.map(k=>byCode.get(k)));
    const slug=id.toLowerCase(),url=path('regions',slug);
    const nav='<nav aria-label="Explore '+esc(r.name)+'">'+
      link('/timeline/?area='+id+'#tl-app','Interactive map')+' · '+
      link('/regions/'+slug+'/',r.name+' directory')+' · '+
      link('/timeline/regions/#'+id,'Places and maps')+'</nav>';
    const reserve=r.reservations.length?'<details><summary>2024 reservation maps ('+r.reservations.length+')</summary><ul class="tl-list">'+
      r.reservations.map(k=>'<li>'+link(reservePath(k),names[k])+'</li>').join('')+'</ul></details>':'';
    const intro='<p>Modern boundaries help locate these records. Some decisions concern an agreement in this region and took place elsewhere. Open a title for sources and related histories.</p>';
    const heading=r.events.length?'<h2>Events in chronological order</h2>':'<h2>Explore this region</h2><p>There are no dated or undated events linked to this region yet. The regional directory provides further reading.</p>';
    paged(url,r.name+' history',r.events.map(k=>byEvent.get(k)),nav+intro+reserve+heading,
      mapReading(id),{area:id,nav,regionalPlaces:new Set(r.places)});
  }
  const jumps=refs.map(({name,id})=>link('#'+id,name)).join(' · ');
  const rows=refs.map(({id,name})=>{
    const r=index[id];
    return '<section id="'+id+'"><h2>'+esc(name)+'</h2><p>'+link('/timeline/?area='+id,'Explore '+name+' on the map')+' · '+
      link(path('regions',id.toLowerCase()),name+' history · '+r.events.length+' events')+' · '+
      link('/regions/'+id.toLowerCase()+'/',name+' regional directory')+'</p>'+
      (r.reservations.length?'<h3>2024 reservation maps</h3><ul class="tl-list">'+r.reservations.map(k=>'<li>'+link(reservePath(k),names[k])+'</li>').join('')+'</ul>':'')+
      mapReading(id)+
      (r.places.length?'<h3>Places and chronologies</h3><ul class="tl-list">'+r.places.map(k=>'<li>'+link(path('places',k),db.places[k].name)+'</li>').join('')+'</ul>':'<p>No place chronology has been linked to this region yet.</p>')+
      '<p>'+link('#region-list','All regions')+'</p></section>';
  });
  add('/timeline/regions/','Timeline by region','<p>Modern borders help locate records. They cannot describe the extent of Indigenous homelands. Some records refer to a treaty area even when a later decision happened elsewhere. Follow each place to read the events, sources and geographic qualifications.</p>'+
    '<p>'+link('/timeline/region-index.json','Regional index with event IDs (JSON)')+' · '+link('/timeline/geo/lakes.geojson','Modern lakes (GeoJSON)')+' · '+link('/timeline/data/','Geography and sources')+'</p>'+
    '<nav id="region-list" aria-label="Find a region">'+jumps+'</nav>'+rows.join(''),false);
}
