import {drawMap} from './cartography.js';

let catalog;
const base='/timeline/geo/';
export async function readGeo(file){
  const response=await fetch(base+file);
  if(!response.ok)throw Error('Map source unavailable: '+file);
  return response.json();
}
export function loadContext(){
  if(!catalog)catalog=Promise.all([readGeo('detail.json'),readGeo('towns.json'),readGeo('water.geojson'),readGeo('place-areas.geojson')])
    .then(([{frames},{towns},{features},areas])=>id=>{
      const frame=frames[id];
      const reference=areas.features.find(f=>f.properties.place===id);
      if(frame)return {frame,reference,nearby:frame.towns.map(i=>towns[i]),water:frame.water.map(i=>features[i])};
    }).catch(error=>{catalog=null;throw error;});
  return catalog;
}

// Retain the continental view as an option even when showing a local point.
// Ignore late responses after a filter change, playback step or navigation.
const current=new WeakMap();
export function drawContext(container, options, id){
  options={...options,orientation:true};
  const token={};
  current.set(container,token);
  if(!id)return drawMap(container,options);
  loadContext().then(lookup=>{
    if(current.get(container)!==token)return;
    const context=lookup(id);
    if(!context)return drawMap(container,options);
    function paint(local){
      const switchView=()=>{
        paint(!local);
        container.querySelector('.tc-view').focus({preventScroll:true});
      };
      drawMap(container,local?{...options,...context,view:'detail',selected:[id],switchView}:{...options,switchView});
    }
    paint(true);
    window.dispatchEvent(new Event('atlas:timeline-ready'));
  }).catch(error=>{
    if(current.get(container)!==token)return;
    console.error(error);
    drawMap(container,options);
    container.querySelector('.tc-status').textContent='Local map unavailable. Showing North America.';
  });
}
