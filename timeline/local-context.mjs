import {readFileSync} from 'node:fs';
import {esc,link} from './render.mjs';

const read=name=>JSON.parse(readFileSync(new URL('./geo/'+name,import.meta.url)));
export const {frames}=read('detail.json');
const {towns}=read('towns.json'),water=read('water.geojson').features;
const overlays=read('place-areas.geojson').features;

export function regionalKey(){
  const cities=read('centers.geojson').features.map(f=>f.properties.name+', '+f.properties.region);
  const rivers=[...new Set(read('overview-rivers.geojson').features.map(f=>f.properties.name))];
  return '<h3>Regional map labels</h3><p>Modern cities and generalized rivers help orient the map. Locations and channels may have changed. Each place page links to its chronology and describes the scope of the geographic reference.</p>'+
    [['City and territory names',cities],['Rivers',rivers]].map(([title,values])=>
      '<details class="tl-near"><summary>'+title+'</summary><ul class="tl-list">'+values.sort().map(s=>'<li>'+esc(s)+'</li>').join('')+'</ul></details>').join('');
}

export function surroundings(id){
  const frame=frames[id];
  if(!frame)return '';
  const labels=frame.towns.map(i=>towns[i][2]+', '+towns[i][3]);
  const channels=[...new Set(frame.water.map(i=>water[i].properties.name))].sort();
  const data=(file,title)=>link('/timeline/geo/'+file,title);
  const overlay=overlays.find(f=>f.properties.place===id);
  const context=!overlay?'':id==='quapaw'?
    '<p>The dashed area on the interactive map is the '+link('https://tigerweb.geo.census.gov/tigerwebmain/Files/acs24/tigerweb_acs24_otsa_2024_bas24_us.html','2024 Quapaw Oklahoma Tribal Statistical Area')+'. It cannot establish the boundaries of the reservation in 1878. Compare '+link('https://www.quapawnation.com/DocumentCenter/View/9847/Long-Range-Transportation-Plan#page=22','map 1-4 in the Quapaw Nation transportation plan (PDF)')+'.</p>':
    '<p>'+link('/timeline/reservations/'+overlay.id.toLowerCase()+'/',overlay.properties.name+' · 2024 Census outline')+'</p>';
  return context+'<details class="tl-near"><summary>Map references and local geography</summary><p>'+
    (frame.terrain?'Modern relief · '+link(frame.terrain.url,frame.terrain.label)+'. Coastlines are generalized.':frame.coast?'Natural Earth · Generalized northern and central Bahamas coastline.':'Modern relief. Map services and data available from U.S. Geological Survey, National Geospatial Program.')+
    ' '+data('detail.json','Map frames and methods')+'</p>'+
    (frame.terrain?.lakeWater?'<p>'+link(frame.terrain.lakeWater.source.url,frame.terrain.lakeWater.source.title)+
      ' · Selected lakes and bays. '+esc(frame.terrain.lakeWater.features.map(lake=>lake.name).join(' · '))+'</p>':'')+
    (frame.terrain?.riverWater?'<p>'+link(frame.terrain.riverWater.source.url,frame.terrain.riverWater.source.title)+
      ' · '+esc(frame.terrain.riverWater.description||'Selected modern river channels.')+' '+esc(frame.terrain.riverWater.features.map(water=>water.name).join(' · '))+'</p>':'')+
    (frame.referenceSource?'<p>'+link(frame.referenceSource.url,frame.referenceSource.label)+' · Community reference for map orientation.</p>':'')+
    (labels.length?'<p>'+data('towns.json',frame.gnisTowns?'Census and USGS place references':'Census place references')+(frame.gnisTowns?' · '+link(frame.gnisTowns,'USGS populated places'):'')+' · Some nearby towns lie beyond the frame. '+esc(labels.join(' · '))+'</p>':'')+
    (channels.length?'<p>'+data('water.geojson','Selected USGS waterways')+' · Generalized for regional scale only. '+esc(channels.join(' · '))+'</p>':'')+'</details>';
}
