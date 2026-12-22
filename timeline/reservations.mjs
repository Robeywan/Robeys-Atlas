import {reservationLinks} from './oregon.mjs';
import {readFileSync} from 'node:fs';
import {esc,link,path} from './render.mjs';
import {surroundings} from './local-context.mjs';
const data=JSON.parse(readFileSync(new URL('geo/reservations.geojson',import.meta.url)));
const continent=JSON.parse(readFileSync(new URL('geo/continent.json',import.meta.url)));
export const reservations=data.features;
const base=path('reservations');
export const reservePath=id=>path('reservations',id.toLowerCase());
const route=f=>link(reservePath(f.id),f.properties.name);
// Explicit cross-references to existing Atlas community records. Never assign
// events by spatial containment, or draw modern geometry for a treaty date.
const western=JSON.parse(readFileSync(new URL('western-reservation-links.json',import.meta.url)));
const kansas=JSON.parse(readFileSync(new URL('kansas-reservation-links.json',import.meta.url)));
const southDakota=JSON.parse(readFileSync(new URL('south-dakota-reservation-links.json',import.meta.url)));
const northDakota=JSON.parse(readFileSync(new URL('north-dakota-reservation-links.json',import.meta.url)));
const minnesota=JSON.parse(readFileSync(new URL('minnesota-reservation-links.json',import.meta.url)));
const reviewedRelations={...western};
for(const [id,relation] of [...Object.entries(kansas),...Object.entries(southDakota),...Object.entries(northDakota),...Object.entries(minnesota)]){
 const prior=reviewedRelations[id];
 reviewedRelations[id]={
  profiles:[...new Set([...(prior?.profiles||[]),...relation.profiles])],
  sources:[...new Set([...(prior?.sources||[]),...relation.sources])]
 };
}
const directory=new Map(JSON.parse(readFileSync(new URL('../dist/data/profiles.json',import.meta.url))).map(p=>[p.slug,p.name]));
const related={
 '2445R':['nez-perce-nimiipuu'],
 '1860R':['sissetonwahpeton-oyate-of-the-lake-traverse-reservation-south-dakota'],
 '4610R':['eastern-shoshone-tribe-of-the-wind-river-reservation-wyoming','northern-arapaho-tribe-of-the-wind-river-reservation-wyoming'],
 '1185R':['shoshonebannock-tribes-of-the-fort-hall-reservation'],
 '3235R':['rosebud-sioux-tribe-of-the-rosebud-indian-reservation-south-dakota'],
 '2490R':['northern-cheyenne-tribe-of-the-northern-cheyenne-indian-reservation-montana'],
 '1250R':['assiniboine-and-sioux-tribes-of-the-fort-peck-indian-reservation-montana'],
 '1160R':['three-affiliated-tribes-of-the-fort-berthold-reservation-north-dakota'],
 '0605R':['cheyenne-river-sioux-tribe-of-the-cheyenne-river-reservation-south-dakota'],
 '0855R':['crow-creek-sioux-tribe-of-the-crow-creek-reservation-south-dakota'],
 '2030R':['lower-brule-sioux-tribe-of-the-lower-brule-reservation-south-dakota'],
 ...reservationLinks,
 '0760R':['confederated-tribes-of-the-colville-reservation'],
 '3010R':['pyramid-lake-paiute-tribe-of-the-pyramid-lake-reservation-nevada']
};
for(const [key,{profiles}] of Object.entries(reviewedRelations)){
 related[key]=[...new Set([...(related[key]||[]),...profiles])];
}
export function reserveLinks(nation){
 const matches=reservations.filter(f=>related[f.id]?.includes(nation));
 return matches.length?'<p class="reservation-reference">2024 Census reference '+(matches.length>1?'maps':'map')+' · '+matches.map(route).join(' · ')+'</p>':'';
}
export const tribalMap='https://www.epa.gov/system/files/documents/2024-04/nez-perce-tribe-pcap.pdf#page=7';
export const note='<p>The shaded outlines follow Charles Royce’s 1899 federal atlas. The '+link(tribalMap,'Nez Perce Tribe’s treaty map (PDF, p. 7)')+' shows a different northwestern course for 1855 and more detail along the Clearwater in 1863. Compare the '+link('https://cdil.lib.uidaho.edu/nimiipuu-l3/maps/','Nimíipuu maps')+' and the '+link(reservePath('2445R'),'separate 2024 Census map')+'.</p>';
const explanation='<p>Each outline shows the reservation component in the U.S. Census Bureau’s 2024 TIGER/Line file. Separate off-reservation trust lands are excluded. Names and categories follow that edition. These shapes cannot establish historical treaty limits, homeland extent, land title, rights or jurisdiction.</p>';
const geo='/timeline/geo/reservations.geojson';
function outline(f){
 const {name,states}=f.properties;
 const polys=f.geometry.type==='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
 const rings=polys.flat(),points=rings.flat();
 const xs=points.map(v=>v[0]),ys=points.map(v=>v[1]);
 const left=Math.min(...xs),right=Math.max(...xs),bottom=Math.min(...ys),top=Math.max(...ys);
 const lon=(left+right)/2,lat=(top+bottom)/2;
 // Local equirectangular scale, true along the central parallel. One common
 // transform for exteriors and holes. Let the SVG viewBox handle resizing.
 const cos=Math.cos(lat*Math.PI/180);
 const scale=Math.min(732/((right-left)*cos),412/(top-bottom));
 const d=rings.map(r=>{
  const projected=r.slice(0,-1).map(([x,y])=>[400+(x-lon)*scale*cos,230+(lat-y)*scale]);
  // Reserve extra precision for parts and openings smaller than a viewBox unit.
  const [x0,y0]=projected[0];
  const twiceArea=projected.slice(1).reduce((sum,[x,y],i)=>sum+(x-x0)*(projected[i][1]-y0)-(y-y0)*(projected[i][0]-x0),0);
  const digits=Math.abs(twiceArea)<2?5:3;
  return 'M'+projected.map(p=>p.map(v=>+v.toFixed(digits)).join(',')).join('L')+'Z';
 }).join('');
 const km=111.32/scale;
 const magnitude=10**Math.floor(Math.log10(150*km));
 const unit=[5,2,1].find(i=>i*magnitude<=150*km)*magnitude;
 const txt=unit<1?Math.round(unit*1000)+' m':unit+' km';
 const extent=polys.length===1?'One part':polys.length+' separate parts';
 const holes=rings.length-polys.length;
 const info=extent+(holes?' with '+holes+' interior '+(holes===1?'opening':'openings'):'')+'. North is up. The map spans about '+((right-left)*cos*111.32).toLocaleString('en-US',{maximumSignificantDigits:3})+' km east to west across the outline.';
 const title=esc(name)+', '+esc(states.join(' and '))+' · 2024 Census outline';
 const [west,south,east,north]=continent.bbox;
 const x=100*(lon-west)/(east-west),y=100*(north-lat)/(north-south);
 const location='<div class="tl-locator"><img src="/timeline/geo/'+continent.file+'" width="'+continent.width+'" height="'+continent.height+'" alt=""><span style="left:'+x.toFixed(3)+'%;top:'+y.toFixed(3)+'%"></span></div>';
 return '<figure class="tl-outline"><svg role="img" aria-labelledby="outline-title outline-description" viewBox="0 0 800 510">'+
  '<title id="outline-title">'+title+'</title><desc id="outline-description">'+info+'</desc>'+
  '<path d="'+d+'" fill="#267266" fill-rule="evenodd" stroke="#083e38" stroke-width="1.7" stroke-linejoin="round"/>'+
  '<g fill="#193b36" font-size="22" font-family="Georgia,serif" aria-hidden="true"><text x="758" y="471">N</text><path d="M766 410l-10 32 10-5 10 5z"/>'+
  '<path d="M34 468v10h'+(unit/km).toFixed(2)+'v-10" fill="none" stroke="currentColor" stroke-width="3"/><text x="202" y="485">≈ '+txt+'</text></g></svg>'+
  '<figcaption>'+title+'. '+info+'</figcaption></figure><div class="tl-position">'+location+
  '<p><strong>'+esc(states.join(' · '))+'</strong><br>The circle locates the area on a continental map. It marks the center of the map frame and may fall outside the reservation. Relief by Natural Earth.</p></div>';
}
export function reservationPages(add,db,areas){
 const codes=new Map(areas.filter(f=>f.id.startsWith('US-')&&f.id!=='US-DC').map(f=>[f.properties.name,f.id]));
 // These ordinary links work with scripts disabled, including every state of
 // a cross-border map. The interactive view upgrades them to area map links.
 const backToState=name=>{
  const id=codes.get(name);
  if(!id)throw Error('Unknown reservation state '+name);
  return '<a href="/timeline/regions/#'+id+'" data-area="'+id+'" data-state="'+esc(name)+'"><span aria-hidden="true">←</span> Back to '+esc(name)+' region</a>';
 };
 const rows=reservations.map(f=>'<li>'+route(f)+'<br><span>'+esc(f.properties.states.join(' · '))+'</span></li>');
 const search='<div id="tl-reserve-tools" hidden><label for="tl-reserve-filter">Find a reservation by name or state</label> <input id="tl-reserve-filter" type="search" autocomplete="off"><p role="status" id="tl-reserve-count"></p></div><script src="/timeline/reservations.js" defer></script>';
 add(base,'Reservation maps','<h2>United States · 2024</h2>'+explanation+
  '<p>For historical maps, '+link('/timeline/treaties/nez-perce-1863/?mode=compare','compare the 1855 and 1863 Nez Perce treaty descriptions')+'.</p>'+search+
  '<ul class="tl-list" id="tl-reserves">'+rows.join('')+'</ul><p>'+link(geo,'All reservation outlines and methods (GeoJSON)')+'</p>',false);
 for(const f of reservations){
  const {states,name,land,water,category}=f.properties;
  const connections=(related[f.id]||[]).flatMap(id=>[
    ...(db.nations[id]?[link(path('nations',id),db.nations[id].name)]:[]),
    link('/nations/'+id+'/',directory.get(id)+' · Directory')
  ]).join(' · ');
  const references=reviewedRelations[f.id]?.sources.map((url,i)=>link(url,'Source '+(i+1)+' · '+new URL(url).hostname.replace(/^www\./,''))).join(' · ');
  const nez=f.id==='2445R'?'<p>'+link('/timeline/treaties/nez-perce-1863/?mode=compare','Compare the 1855 and 1863 treaty outlines')+' · '+link(path('places','nez-perce-reservation'),'Reservation chronology')+'</p>'+note.replace(' and the '+link(reservePath('2445R'),'separate 2024 Census map'),''):'';
  const annette=f.id==='0110R'?'<p>'+
    link(path('places','ak-annette-islands-context'),'Annette Islands chronology')+
    ' · Compare the 1891 act and the 1916 proclamation with this modern reference.</p>':'';
  const area=n=>n.toLocaleString('en-US')+' m²';
  add(reservePath(f.id),name+' · 2024 map','<p>'+link(base,'Browse all reservation maps')+' · '+esc(states.join(' · '))+'</p>'+
    '<nav class="tl-map-back" aria-label="Return to the region">'+states.map(backToState).join('')+'</nav>'+
    '<div id="tl-reservation-map" class="tl-map" data-geoid="'+f.id+'" hidden></div>'+
    '<div class="tl-map-pair">'+outline(f)+'</div>'+explanation+surroundings(f.id)+(connections?'<h2>Related histories</h2><p>'+connections+'</p>'+
      (references?'<p>These profiles provide community context. The links do not define the extent of a nation’s lands.</p><p>'+references+'</p>':''):'')+nez+annette+
    '<h2 id="tl-notes">Source and scale</h2><p>U.S. Census Bureau · '+category+' reservation category · GEOID '+f.id+'. Land '+area(land)+', water '+area(water)+'. The figures use the original 2024 TIGER/Line file. '+'The geographic data retains every vertex of the Census reservation component. Rendering at screen scale can hide small features.'+'</p>'+
    '<p>'+link('/timeline/geo/reservations-'+f.id+'.geojson',name+' (GeoJSON)')+' · '+link(data.sources[0],'TIGER/Line 2024')+' · '+link(data.source,'Original boundaries (ZIP)')+' · '+link(geo,'Atlas outlines and methods (GeoJSON)')+' · '+link(data.sources[category==='Federal'?3:4],'Census names and identifiers')+'</p>',false);
 }
}
