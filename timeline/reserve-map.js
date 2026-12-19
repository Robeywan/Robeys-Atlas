import {readGeo,loadContext} from './detail.js';
import {drawMap} from './cartography.js';

const container=document.querySelector('#tl-reservation-map');
const id=container.dataset.geoid;
Promise.all([loadContext(),readGeo('reservations.geojson')]).then(([lookup,{features}])=>{
  const reserve=features.find(f=>f.id===id), context=lookup(id);
  if(!reserve||!context)throw Error('No matching map for '+id);
  container.hidden=false;
  drawMap(container,{view:'detail',...context,reserve});
  window.dispatchEvent(new Event('atlas:timeline-ready'));
}).catch(error=>{
  console.error(error);
  container.hidden=true;
  const notice=document.createElement('p');
  notice.setAttribute('role','status');
  notice.textContent='Interactive map unavailable. Use the outline and location description below.';
  container.before(notice);
});
