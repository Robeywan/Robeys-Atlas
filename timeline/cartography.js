// Browser-only map for Timeline. Project all layers through the same geographic frame.
const base = '/timeline/geo/';
const local = [-119, 44.4, -114.4, 47.2];
const overview = [-180, 5, -48, 77];
const cached = new Map();
const viewers = new WeakMap();
const streamBounds = new WeakMap();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const corpus = {
  regional: 'Snake and Clearwater region',
  continent: 'North America',
  routes: 'Documented journey stops'
};
let serial = 0;

function layer(name) {
  if (!cached.has(name)) {
    const resource = fetch(base + name + '.geojson').then(response => {
      if (!response.ok) throw Error('Missing geographic record');
      return response.json();
    }).then(json => json.features).catch(error => {
      cached.delete(name);
      throw error;
    });
    cached.set(name, resource);
  }
  return cached.get(name);
}
function node(parent, tag, className, content) {
  const n = document.createElement(tag);
  if (className) n.className = 'tc-' + className;
  if (content !== undefined) n.textContent = content;
  parent.append(n);
  return n;
}
function svg(parent, tag, attrs, content) {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  if (content !== undefined) n.textContent = content;
  parent.append(n);
  return n;
}
function button(parent, label, text, handler, className = '') {
  const b = node(parent, 'button', className, text);
  b.type = 'button';
  b.title = label;
  b.setAttribute('aria-label', label);
  b.addEventListener('click', handler);
  return b;
}
function detail(parent, className, label) {
  const details = node(parent, 'details', className);
  node(details, 'summary', '', label);
  details.addEventListener('toggle', () => {
    if (details.open) {
      for (const peer of parent.querySelectorAll('details')) {
        if (peer !== details) peer.open = false;
      }
    }
  });
  return node(details, 'div', 'sheet');
}
function link(parent, text, href) {
  node(parent, 'a', '', text).href = href;
}
function outlinePaths(geometry) {
  if (geometry.type === 'LineString') return [geometry.coordinates];
  if (geometry.type === 'MultiPolygon') return geometry.coordinates.flat();
  return geometry.coordinates;
}
function bboxOf(pts) {
  let w=Infinity,s=Infinity,e=-Infinity,n=-Infinity;
  for(const [x,y] of pts){w=Math.min(w,x);s=Math.min(s,y);e=Math.max(e,x);n=Math.max(n,y)}
  return [w,s,e,n];
}
function inside([x,y], [left,bottom,right,top]) {
  return Number.isFinite(x) && Number.isFinite(y) &&
    left <= x && x <= right && y >= bottom && y <= top;
}
function overlap([x,y,r,b], blocked) {
  return blocked.some(([l,t,a,d]) => x < a && r > l && y < d && b > t);
}
function routeClass(kind) {
  if (kind==='removal'||kind==='refuge') return kind;
  if (/return|home/i.test(kind)) return 'return';
  if (/pursuit|military/i.test(kind)) return 'pursuit';
  if (/captiv|exile|forced|transport/i.test(kind)) return 'exile';
  return 'flight';
}
function compass(parent) {
  const s = svg(parent, 'svg', { class:'tc-compass', viewBox:'0 0 54 68', 'aria-hidden':true });
  svg(s, 'text', {x:27, y:11, 'text-anchor':'middle'}, 'N');
  svg(s, 'circle', {cx:27,cy:39,r:14,fill:'none',stroke:'currentColor'});
  for (const angle of [0,45,90,135,180,225,270,315]) {
    const r = angle % 90 ? 13 : 24;
    svg(s,'path',{d:'M27 39l-4 -4L27 '+(39-r)+'l4 '+(r-4)+'zM27 '+(39-r)+'v'+r,
      transform:'rotate('+angle+' 27 39)',fill: angle%90 ? '#fffbea':'currentColor',stroke:'currentColor','stroke-width':.85});
  }
}
function makeFrame(container, options, state) {
  const { places = {}, selected = [], routes = [], view = 'continent', outlines = 'none' } = options;
  const areas=view==='continent'?options.areas||[]:[];
  const areaIds=new Set(areas.map(a=>a.id));
  const regional = view === 'regional';
  const compare = regional && outlines === 'compare';
  const boundaries = regional && ['1855','1863','both','compare'].includes(outlines);
  const {frame,reserve,nearby=[],water=[],reference,switchView}=options;
  const {atlas,area}=options;
  const chosen=atlas?.regions.find(r=>r.id===area);
  const wide=options.orientation&&!frame&&!regional&&!atlas;
  const statistical=reference?.properties.type==='statistical';
  const extent = atlas?[0,-atlas.height,atlas.width,0]:frame?.bbox || (regional ? local : overview);
  const [west,south,east,north] = extent;
  const active = new Set(selected);
  const points = Object.entries(places).map(([id,p]) =>
    ({ id, name:p.name, region:p.region, xy:[p.lon,p.lat], active:active.has(id) }))
    .map(p=>{
      if(!atlas)return p;
      const [x,y]=atlas.xy(p.xy);
      return {...p,xy:[x,-y]};
    }).filter(p => inside(p.xy, extent)).sort((a,b)=>Number(b.active)-Number(a.active));
  const indexed = new Map(points.map(p=>[p.id,p]));
  const drawnRoutes = routes.filter(r=>r.places.some(id=>indexed.has(id)));
  const key = ++serial;
  const root = node(container, 'div', 'root');
  root.setAttribute('role','group');
  if(atlas)root.classList.add('tc-atlas');
  root.setAttribute('aria-label', (atlas?chosen?.name||'North America regions':reserve?.properties.name || (frame ? points[0]?.name : corpus[view])) + ' map');
  const stage = node(root,'div','stage');
  stage.tabIndex = 0;
  stage.setAttribute('role','group');
  stage.setAttribute('aria-label','Map canvas. Use arrow keys to pan, + and − to zoom, or 0 to reset. The Layers menu lists places.');
  if(atlas)stage.setAttribute('aria-label','Choose a region on the map or with the region selector above. Use the arrow keys to pan, + and − to zoom and 0 to reset the view.');
  const s = svg(stage, 'svg', { 'aria-hidden':true, class:'tc-graphic', width:'100%',height:'100%' });
  const defs = svg(s,'defs',{});
  const hatch = svg(defs,'pattern',{id:'hatch'+key, width:7,height:7,patternUnits:'userSpaceOnUse',patternTransform:'rotate(33)'});
  svg(hatch,'rect',{width:7,height:7,fill:'#db982e','fill-opacity':.32});
  svg(hatch,'path',{d:'M0 0V7',stroke:'#9a571d','stroke-width':1.6,'stroke-opacity':.59});
  const masks = [0,1].map(i=>svg(svg(defs,'clipPath',{id:'side'+key+'-'+i}),'rect',{}));
  const background = atlas?null:svg(s,'image',{class:'tc-relief',href:base+(frame?.file || (regional?'terrain':'continent')+'.webp'),preserveAspectRatio:'none'});
  let plane,lakes,streamsLayer,hover,bermuda,islandDot,components;
  const componentPaths=[];
  const outlinesHere=options.reservations||[];
  if(atlas){
    plane=svg(s,'g',{class:'tc-plane'});
    hover=node(root,'div','hover');
    hover.hidden=true;
    hover.setAttribute('aria-hidden','true');
    const land=svg(plane,'g',{'fill-rule':'evenodd'});
    for(const region of atlas.regions){
      const attrs={'data-region':region.id,class:'tc-region'+(region===chosen?' is-current':'')};
      const outline=svg(land,'path',{...attrs,d:region.d,'fill-rule':'evenodd'});
      outline.addEventListener('pointerenter',event=>{
        if(event.pointerType==='touch'||event.buttons)return;
        hover.textContent=region.name;hover.hidden=false;
      });
      outline.addEventListener('pointerleave',()=>{hover.hidden=true});
    }
    if(chosen)land.append(land.querySelector('.is-current'));
    streamsLayer=svg(plane,'g',{class:'tc-atlas-rivers'});
    for(const river of atlas.rivers)svg(streamsLayer,'path',{d:river.d,'data-rank':river.rank});
    lakes=svg(plane,'g',{class:'tc-lakes'});
    for(const lake of atlas.lakes)svg(lakes,'path',{class:'tc-lake',d:lake.d,'fill-rule':'evenodd','data-lake-name':lake.name||'Lake'});
    if(outlinesHere.length){
      components=svg(plane,'g',{class:'tc-components'});
      const ids=new Set(outlinesHere);
      layer('reservations-'+area).then(features=>{
        if(!root.isConnected)return;
        const overlays=features.filter(f=>ids.has(f.id)).map(atlas.reservationShape);
        if(overlays.length!==ids.size)throw Error('Incomplete reservation set');
        for(const f of overlays){
          // A shared reservation can extend far beyond the chosen state.
          // Fit the complete component, including all detached parts.
          if(chosen)for(let i=0;i<4;i++)fit[i]=(i<2?Math.min:Math.max)(fit[i],f.bounds[i]);
          const path=svg(components,'path',{d:f.d,'data-reservation':f.id,'fill-rule':'evenodd'});
          componentPaths.push({path,bounds:f.bounds});
          path.addEventListener('pointerenter',event=>{
            if(event.pointerType==='touch'||event.buttons)return;
            hover.textContent=f.name+' · 2024';hover.hidden=false;
          });
          path.addEventListener('pointerleave',()=>{hover.hidden=true});
        }
        renderSoon();
      }).catch(()=>failure('reservation outlines'));
    }
    const island=atlas.regions.find(r=>r.id==='BM');
    if(island){
      const [cx,cy]=island.center;
      bermuda=svg(plane,'circle',{cx,cy,'data-region':'BM',class:'tc-island-target'});
      islandDot=svg(plane,'circle',{cx,cy,r:1.2,class:'tc-island-dot'});
    }
  }
  const drawing = svg(s,'g',{});
  const leaders = switchView ? svg(s,'g',{'pointer-events':'none'}) : drawing;
  const layers = detail(root,'layers','Layers');
  const taps = node(root,'div','zoom');
  if(switchView){
    const text=frame?'North America':'Local map';
    button(root,text,text,switchView,'view');
  }
  compass(root);
  const legend = node(root,'div','legend');
  const scaleBar = node(root,'div','scale');
  const note = detail(root,'credits','Map notes');
  const pins = node(root,'div','pins');
  pins.setAttribute('role','group');
  pins.setAttribute('aria-label','Mapped places. Use left or right arrow to move between places.');
  const status = node(root,'div','status');
  status.setAttribute('role','status');
  const errors = new Set();
  function failure(name) {
    errors.add(name);
    status.textContent = 'Unavailable: '+[...errors].join(', ')+'. See Map notes.';
  }
  background?.addEventListener('error',()=>failure('shaded relief'));
  const datasets = {};
  const defaults = { terrain:true, rivers:true, outlines:true, modern:false, context:true, census:false, markers:true, routes:true, labels:true, towns:true, reservation:true, reference:true };
  let width = 0, height = 0, cx, cy, sx, sy, mapX, mapY;
  let baseZoom=1, actualZoom=1, limit=12;
  let paintRequest = 0, divider, range, choices;
  const renderSoon = () => {
    if (!paintRequest) paintRequest = requestAnimationFrame(redraw);
  };
  function get(name) {
    if (datasets[name]) return;
    datasets[name] = [];
    layer(name).then(features => {
      datasets[name] = features;
      if (root.isConnected) renderSoon();
    }).catch(()=>failure(name==='nez-perce'?'treaty outlines':name));
  }
  // Publish the current frame's asset list before the asynchronous requests
  // finish. A new service worker can take control midway through a draw.
  const resources=atlas?[base+'modern.geojson',base+'lakes.geojson',base+'overview-rivers.geojson','/timeline/region-index.json','/timeline/reservation-names.json']:[background.getAttribute('href')];
  if(regional)resources.push(base+'rivers.geojson');
  if(boundaries)resources.push(base+'nez-perce.geojson',base+'nez-perce-2024.geojson');
  if(!frame&&(show('modern')||areas.length))resources.push(base+'modern.geojson');
  if(frame||switchView)resources.push(base+'detail.json',base+'towns.json',base+'water.geojson',base+'place-areas.geojson');
  if(wide){resources.push(base+'overview-rivers.geojson',base+'centers.geojson');get('overview-rivers');get('centers');}
  if(reserve||components)resources.push(base+'reservations-'+(reserve?reserve.id:area)+'.geojson');
  root.dataset.mapResources=resources.join(' ');
  if (regional) get('rivers');
  if (boundaries) {get('nez-perce');get('nez-perce-2024');}
  if (!frame&&!atlas&&(show('modern')||areas.length)) get('modern');
  function show(name) { return state.layers[name] ?? defaults[name] ?? true; }
  function toggle(name,label) {
    const row = node(layers,'label','check');
    const c = node(row,'input');
    c.type = 'checkbox';
    c.checked = show(name);
    c.addEventListener('change',()=>{
      state.layers[name]=c.checked;
      if (name==='modern' && c.checked) get(name);
      renderSoon();
    });
    row.append(document.createTextNode(label));
  }
  if(atlas){
    toggle('lakes','Lakes');
    if(components)toggle('components','2024 reservation outlines');
    toggle('rivers','Major rivers when zoomed in');
  }else toggle('terrain',frame?.coast?'Coastlines':'Shaded relief');
  if(reserve)toggle('reservation','2024 reservation outline');
  if(reference)toggle('reference',statistical?'2024 Quapaw statistical area':'2024 reservation outline');
  if(nearby.length||reserve||wide)toggle('towns',wide?'Modern cities when zoomed in':'Nearby towns');
  if(reserve&&!nearby.some(p=>inside(p,extent)))node(layers,'p','','Nearby towns are outside this frame. See Map notes for their names.');
  if(water.length||wide)toggle('rivers','Waterways at regional scale');
  if (regional) toggle('rivers','Modern rivers');
  if (boundaries && !compare) toggle('outlines','Treaty outlines');
  if (drawnRoutes.length) toggle('routes','Journey connections');
  if(areas.length)toggle('context','Highlight modern reference areas');
  if(boundaries)toggle('census','2024 Census reservation outline');
  if(!frame&&!atlas)toggle('modern','Present-day borders');
  if(!reserve&&(!atlas||points.length))toggle('markers','Place markers');
  if(!atlas||points.length)toggle('labels','Labels');
  if (points.length) {
    const row = node(layers,'label','choose','Choose a mapped place');
    const select = node(row,'select');
    node(select,'option','','Choose a place…').value='';
    for (const p of [...points].sort((a,b)=>a.name.localeCompare(b.name))) {
      node(select,'option','',p.name+(p.region?' · '+p.region:'')).value=p.id;
    }
    // Arrow keys in a native select must not trigger a context change.
    const openPlace=button(layers,'Open place','Open place',()=>{
      const p=indexed.get(select.value);
      if (p) options.onPlace?.(p.id, true);
    },'open-place');
    openPlace.disabled=true;
    select.addEventListener('change',()=>{openPlace.disabled=!indexed.has(select.value)});
  }
  node(layers,'p','','Zoom by wheel, pinch or buttons. Drag or use these controls to pan.'+(points.length?' Use arrow keys on a marker to visit other visible places.':''));
  const directions=node(layers,'div','pan');
  for(const [dir,symbol,x,y] of [['west','←',1,0],['north','↑',0,1],['south','↓',0,-1],['east','→',-1,0]]){
    button(directions,'Pan '+dir,symbol,()=>pan(x*width*.2,y*height*.2));
  }
  node(note,'strong','','Map sources');
  if (boundaries) {
    node(note,'p','','Approximate treaty reservations by year of signing. Proclamations followed in 1859 and 1867. Some bands rejected the 1863 treaty. These outlines cannot determine title, jurisdiction or the full extent of Nimiipuu lands and rights.');
    node(note,'p','','The Forest Service digitized Charles Royce’s 1899 federal atlas. The northwestern edge in 1855 and the Clearwater bend in 1863 differ from the Tribe’s map. Local discrepancies can exceed several kilometres.');
    link(note,'Compare the Nez Perce Tribe’s map (PDF, p. 7)','https://www.epa.gov/system/files/documents/2024-04/nez-perce-tribe-pcap.pdf#page=7');
    link(note,'Reservation outlines and sources',base+'nez-perce.geojson');
    node(note,'p','','The optional dashed line follows the U.S. Census Bureau’s 2024 reservation component. It stays fixed across the divider and is independent of the treaty maps.');
    link(note,'2024 Census reference, methods and data','/timeline/reservations/2445r/');
  }
  if(atlas){
    node(note,'p','','Modern borders help you find records. They do not define Indigenous homelands or treaty boundaries. The regional list includes agreements and later events linked through their geographic context.');
    node(note,'p','','Atlas regional outlines, lakes and selected rivers. Made with Natural Earth. These generalized references cannot establish a historical location or river channel.');
    link(note,'Regions and local maps in text','/timeline/regions/');
    link(note,'Regional outlines',base+'modern.geojson');
    link(note,'Lakes',base+'lakes.geojson');
    link(note,'Rivers',base+'overview-rivers.geojson');
    if(components){
      node(note,'p','','Select an outline to open its detailed map, or use the reservation list in the reading panel. Small outlines have a wider pale edge for visibility. Zoom in to see their shapes. Separate off-reservation trust lands are excluded.');
      if(points.length)node(note,'p','','Where markers overlap, a line connects the button to its mapped location. You can also choose any mapped place in Layers.');
      link(note,'2024 Census reservation components',base+'reservations.geojson');
    }
  }else if (regional) {
    node(note,'p','','Modern relief and selected rivers. Historical channels may differ. Map services and data available from U.S. Geological Survey, National Geospatial Program.');
    link(note,'Elevation and methods',base+'terrain.json');
    link(note,'River coordinates',base+'rivers.geojson');
  } else if(frame){
    if(reserve){
      node(note,'p','',reserve.properties.name+' · 2024 Census reservation component. This outline cannot determine land ownership, historical boundaries or jurisdiction.');
      link(note,'Census outlines and methods',base+'reservations.geojson');
    }else node(note,'p','','The marker is a general reference. Zooming does not locate a historical event more precisely.');
    if(reference){
      node(note,'p','',reference.properties.name+' · '+(statistical?'The dashed outline is the 2024 Census statistical area. It cannot establish the boundaries of the historical reservation.':'2024 Census reference for modern orientation only. Historical boundaries can differ.'));
      link(note,'2024 Census map data',base+'place-areas.geojson');
      if(statistical)link(note,'Quapaw Nation transportation plan · map 1-4 (PDF)','https://www.quapawnation.com/DocumentCenter/View/9847/Long-Range-Transportation-Plan#page=22');
      else link(note,'Full reservation map','/timeline/reservations/'+reference.id.toLowerCase()+'/');
    }
    if(frame.terrain){
      node(note,'p','','Modern relief and generalized coastlines.');
      link(note,frame.terrain.label,frame.terrain.url);
      const riverWater=frame.terrain.riverWater;
      if(riverWater){
        node(note,'p','',(riverWater.description||'Selected modern river channels.')+' '+riverWater.features.map(water=>water.name).join(' · '));
        link(note,riverWater.source.title,riverWater.source.url);
      }
      const lakeWater=frame.terrain.lakeWater;
      if(lakeWater){
        node(note,'p','','Selected modern lakes and bays. '+lakeWater.features.map(lake=>lake.name).join(' · '));
        link(note,lakeWater.source.title,lakeWater.source.url);
      }
    }else node(note,'p','',frame.coast?'Modern coastlines generalized by Natural Earth.':'Modern shaded relief. Map services and data available from U.S. Geological Survey, National Geospatial Program. Blank areas may lack elevation coverage.');
    if(frame.referenceSource)link(note,frame.referenceSource.label,frame.referenceSource.url);
    link(note,'Local map sources and frames',base+'detail.json');
    if(nearby.length){
      node(note,'p','',(frame.gnisTowns?'Selected modern Census and USGS places for orientation.':'Selected modern Census places for orientation.')+' Some lie beyond the map edge. '+nearby.map(t=>t[2]+', '+t[3]).join(' · '));
      link(note,frame.gnisTowns?'Census and USGS place references':'Census place references',base+'towns.json');
      if(frame.gnisTowns)link(note,'USGS populated places',frame.gnisTowns);
    }
    if(water.length){
      node(note,'p','','Selected USGS waterways are generalized. They disappear at close zoom. '+[...new Set(water.map(f=>f.properties.name))].join(' · '));
      link(note,'Waterways and methods',base+'water.geojson');
    }
  } else {
    node(note,'p','','Generalized physical geography, cropped near the Arctic and the Aleutians. Made with Natural Earth.');
    link(note,'Relief and coastlines',base+'continent.json');
    if(wide){
      node(note,'p','','Zoom for selected modern cities and rivers. These are broad references only. Positions and river courses can differ by kilometres.');
      link(note,'City names and coordinates',base+'centers.geojson');
      link(note,'Regional map labels in text','/timeline/data/');
      link(note,'Rivers and methods',base+'overview-rivers.geojson');
    }
  }
  if(areas.length)node(note,'p','','Modern orientation only · '+areas.map(a=>a.name).join(', ')+'. Highlighting is approximate and can extend well beyond the place named in the record.');
  if(!atlas)node(note,'p','',(frame?'':'Optional borders show present-day references from Natural Earth. ')+'Distances are approximate near the center of the map.');
  if(switchView)node(note,'p','','If a control crowds a place marker, a line connects the button to the mapped point. The Layers menu also lists the places.');
  if(!frame&&!atlas)link(note,'Present-day borders',base+'modern.geojson');
  if (drawnRoutes.length) {
    node(note,'p','','Dashed lines join documented stops in sequence. They do not trace exact paths.');
    for (const r of drawnRoutes) {
      node(note,'strong','',r.name);
      if (r.description) node(note,'p','',r.description);
      node(note,'p','',r.places.map(id=>indexed.get(id)?.name || 'Unmapped stop').join(' → '));
    }
  }
  if (compare) {
    choices = node(root,'div','compare');
    choices.setAttribute('role','group');
    choices.setAttribute('aria-label','Compare treaty reservations');
    for (const [mode,label] of [['1855','1855'],['compare','Both'],['1863','1863']]) {
      const b = button(choices, mode==='compare'?'Compare both outlines':'Show '+label+' outline',label,()=>{
        state.side=mode;
        renderSoon();
      });
      b.dataset.mode=mode;
    }
    divider=node(root,'div','divider');
    divider.setAttribute('aria-hidden','true');
    range=node(root,'input','range');
    range.type='range';
    range.min=0;
    range.max=100;
    range.value=state.split;
    range.setAttribute('aria-label','Comparison divider. 1855 on the left, 1863 on the right');
    range.addEventListener('input',()=>{
      state.split=Number(range.value);
      renderSoon();
    });
    function slide(e) {
      state.split=clamp(Math.round((e.clientX-root.getBoundingClientRect().left)*100/width),0,100);
      range.value=state.split;
      renderSoon();
    }
    divider.addEventListener('pointerdown',e=>{
      range.focus({preventScroll:true});
      divider.setPointerCapture(e.pointerId);
      slide(e);
    });
    divider.addEventListener('pointermove',e=>{
      if (divider.hasPointerCapture(e.pointerId)) slide(e);
    });
  }
  // Only the stops belonging to displayed journeys determine the routes frame.
  const stops = drawnRoutes.flatMap(r=>r.places.map(id=>indexed.get(id)?.xy).filter(Boolean));
  const fit = chosen?[...chosen.bounds]:reserve ? bboxOf(outlinePaths(reserve.geometry).flat()) : view==='routes' && stops.length ? bboxOf(stops) : extent;
  if(state.areas!==areas.map(a=>a.id).join(',')){
    Object.assign(state,{areas:areas.map(a=>a.id).join(','),zoom:1,cx:null,cy:null});
  }
  const routesKey = drawnRoutes.map(r=>r.id).join(',');
  if (view==='routes' && state.routesKey!==routesKey) {
    Object.assign(state,{zoom:1,cx:null,cy:null,routesKey});
  }
  let reveal = selected.join(',') !== state.selection;
  state.selection = selected.join(',');
  const markerButtons = new Map();
  let labelOnly, picker, openedBy, placed=[];
  function closePicker(focus=false) {
    picker?.remove();
    picker=null;
    if (focus) openedBy?.focus({preventScroll:true});
  }
  function pick(p,pin,event) {
    const x=parseFloat(pin.style.left),y=parseFloat(pin.style.top);
    const hits=placed.filter(pt=>Math.hypot(pt.x-x,pt.y-y)<16);
    if (!event.detail || hits.length<=1) return options.onPlace?.(p.id);
    closePicker();
    openedBy=pin;
    picker=node(root,'div','nearby');
    picker.setAttribute('role','group');
    picker.setAttribute('aria-label','Places near this marker');
    picker.style.left=clamp(x-108,8,width-228)+'px';
    picker.style.top=clamp(y-45,8,height-225)+'px';
    const close=button(picker,'Close nearby places','Close',()=>closePicker(true));
    node(picker,'strong','','Nearby places');
    for (const {p:here} of hits) {
      button(picker,'Explore '+here.name,here.name,()=>{
        closePicker();
        options.onPlace?.(here.id,true);
      });
    }
    close.focus({preventScroll:true});
  }
  function placeButton(p) {
    if (markerButtons.has(p.id)) return markerButtons.get(p.id);
    const label = p.name + (p.region?' · '+p.region:'');
    const pin = button(pins,'Explore '+label,'',e=>pick(p,pin,e),'pin');
    pin.addEventListener('keydown',e=>{
      let next;
      const pos=placed.findIndex(pt=>pt.p===p);
      if (e.key==='ArrowRight'||e.key==='ArrowDown') next=pos+1;
      else if (e.key==='ArrowLeft'||e.key==='ArrowUp') next=pos-1;
      else return;
      e.preventDefault();
      const target=placed[(next+placed.length)%placed.length];
      pin.tabIndex=-1;
      const other=markerButtons.get(target.p.id);
      other.tabIndex=0;
      other.focus({preventScroll:true});
    });
    pin.title = label;
    pin.dataset.place = p.id;
    if (p.active) pin.setAttribute('aria-current','location');
    pin.addEventListener('focus',()=>{
      if (!pin.matches(':focus-visible')) return;
      if (labelOnly) labelOnly.remove();
      labelOnly=node(root,'span','pinTip',p.name);
      const x=parseFloat(pin.style.left),y=parseFloat(pin.style.top);
      labelOnly.style.left=clamp(x,102,width-102)+'px';
      labelOnly.style.top=(y>70?y-48:y+19)+'px';
    });
    pin.addEventListener('blur',()=>labelOnly?.remove());
    markerButtons.set(p.id,pin);
    return pin;
  }
  function project([lon,lat]) { return [mapX+(lon-west)*sx, mapY+(north-lat)*sy]; }
  function geoPath(geometry,digits=1) {
    return outlinePaths(geometry).map(ring=>'M'+ring.map(p=>{
      const [x,y]=project(p);
      return x.toFixed(digits)+','+y.toFixed(digits);
    }).join('L')+(geometry.type.endsWith('Polygon')?'Z':'')).join('');
  }
  function drawBounds(year,cut) {
    const feature = datasets['nez-perce']?.find(f=>f.properties.year===year);
    if (!feature) return;
    const old=year===1855;
    const attrs={ class:'tc-area-'+year };
    if (cut) attrs['clip-path']='url(#side'+key+'-'+(old?0:1)+')';
    const g=svg(drawing,'g',attrs);
    let d=geoPath(feature.geometry);
    if (outlines==='both' && old) {
      const smaller=datasets['nez-perce'].find(f=>f.properties.year===1863);
      if (smaller) d+=geoPath(smaller.geometry);
    }
    svg(g,'path',{d,fill:old?'url(#hatch'+key+')':'#13766f','fill-opacity':old?1:.78,
      'fill-rule':'evenodd',stroke:old?'#945122':'#0a4945','stroke-width':2.2,'stroke-linejoin':'round'});
  }
  function entry(type,label,description) {
    const item=node(legend,'div','key');
    if (['flight','pursuit','return','refuge','removal','exile'].includes(type)) {
      const sample=svg(item,'svg',{width:24,height:10,'aria-hidden':true});
      svg(sample,'path',{d:'M1 5H23',class:'tc-route tc-'+type});
    } else node(item,'span','swatch tc-'+type);
    const text=node(item,'span','',label);
    if (description) text.title=description;
  }
  function drawKey(mode) {
    legend.replaceChildren();
    if(atlas){
      if(chosen)entry('chosen',chosen.name);
      else node(legend,'strong','','Choose a region');
      if(components&&show('components'))entry('reserve','2024 reservations');
      node(legend,'small','','Modern borders');
      return;
    }
    legend.classList.toggle('tc-journeys',Boolean(drawnRoutes.length && show('routes')));
    if (boundaries && (compare || show('outlines'))) {
      if (mode!=='1863') entry('old',mode==='both'?'1855 land excluded in 1863':'1855 reservation');
      if (mode!=='1855') entry('new','1863 reservation');
      if (!drawnRoutes.length) node(legend,'small','','Royce, 1899 · Approximate');
    }
    if (drawnRoutes.length && show('routes')) {
      const kinds = new Set();
      for (const r of drawnRoutes) {
        const kind=routeClass(r.kind);
        if (kinds.has(kind)) continue;
        kinds.add(kind);
        entry(kind,{flight:'Flight',pursuit:'Pursuit',return:'Return',refuge:'Refuge',removal:'Removal',exile:'Captivity / exile'}[kind],r.description);
      }
      node(legend,'small','','Schematic connections');
    }
    if(boundaries&&show('census'))entry('census','2024 Census reference');
    if(areas.length&&show('context')) {
      entry('context',areas.length===1?areas[0].name:'Modern reference areas');
      node(legend,'small','','Modern geography only');
    }
    if(reference&&show('reference')){
      entry(statistical?'statistical':'reserve',statistical?'Statistical area':'Reservation');
      node(legend,'small','','2024 Census');
      if(show('markers'))entry('selected','Place reference');
    }
    if (show('markers') && points.length && !legend.childNodes.length) {
      entry('point',points.length===1?'1 mapped place':points.length+' mapped places');
      if (points.some(p=>p.active)) entry('selected','Selected place');
    }
    if (reserve && show('reservation')) {
      entry('reserve','Reservation outline');
      node(legend,'small','','2024 Census');
    }
    if(!frame && show('modern')) entry('modern',drawnRoutes.length?'Today’s borders':'Present-day borders');
    legend.hidden=!legend.childNodes.length;
  }
  const type = document.createElement('canvas').getContext('2d');
  function redraw() {
    paintRequest=0;
    width=root.clientWidth;
    height=root.clientHeight;
    if (!width || !height) return;
    const compact=width<520;
    // One fixed equirectangular grid per basemap. Fit the complete image on
    // any screen without stretching it, including after device rotation.
    const ratio=atlas?1:Math.cos((south+north)*Math.PI/360);
    const y0=Math.min(width/((east-west)*ratio),height/(north-south));
    const x0=y0*ratio;
    const coverage=(datasets.modern||[]).filter(f=>areaIds.has(f.id));
    const positions=coverage.flatMap(f=>outlinePaths(f.geometry).flat().filter(p=>inside(p,extent)));
    const focus=positions.length?bboxOf(positions):fit;
    const autoFit=(view==='routes'&&stops.length)||positions.length;
    baseZoom=autoFit?Math.max(1,Math.min(9,(compact ? .66 : .79)*width/(x0*Math.max(focus[2]-focus[0],1)),
      .64*height/(y0*Math.max(focus[3]-focus[1],1)))):1;
    if(reserve)baseZoom=Math.max(1,Math.min((compact ? .64 : .68)*width/(x0*(fit[2]-fit[0])),.59*height/(y0*(fit[3]-fit[1]))));
    else if(frame)baseZoom=frame.coast?1:statistical?2.5:1.48;
    if(chosen)baseZoom=Math.max(1,Math.min(94,.61*width/(x0*Math.max(.1,fit[2]-fit[0])),.63*height/(y0*Math.max(.1,fit[3]-fit[1]))));
    limit=atlas?Math.max(54,baseZoom*2):frame?Math.max(12,baseZoom*6):areas.length?36:12;
    const zoom=actualZoom=clamp(baseZoom*state.zoom,1,limit);
    sx=x0*zoom;
    sy=y0*zoom;
    const xPad=Math.min((east-west)/2,width/(2*sx));
    const yPad=Math.min((north-south)/2,height/(2*sy));
    cx=clamp(state.cx??(focus[0]+focus[2])/2,west+xPad,east-xPad);
    cy=clamp(state.cy??(focus[1]+focus[3])/2,south+yPad,north-yPad);
    if (reveal && points[0]?.active) {
      const [lon,lat]=points[0].xy;
      if (Math.abs(lon-cx)*sx>width*.45 || Math.abs(lat-cy)*sy>height*.45) {
        cx=state.cx=clamp(lon,west+xPad,east-xPad);
        cy=state.cy=clamp(lat,south+yPad,north-yPad);
      }
    }
    reveal=false;
    mapX=width/2-(cx-west)*sx;
    mapY=height/2-(north-cy)*sy;
    if(atlas){
      plane.setAttribute('transform','translate('+mapX+','+mapY+') scale('+sx+')');
      lakes.style.display=show('lakes')?'':'none';
      streamsLayer.style.display=show('rivers')&&zoom>1.55&&sx<12?'':'none';
      streamsLayer.classList.toggle('tc-more',zoom>4);
      if(components)components.style.display=show('components')?'':'none';
      if(bermuda){
        bermuda.setAttribute('r',16/sx);
        islandDot.style.display=sx>3?'none':'';
        bermuda.style.pointerEvents=sx>3?'none':'auto';
      }
    }else for (const [k,v] of Object.entries({x:mapX,y:mapY,width:sx*(east-west),height:sy*(north-south),
      visibility:show('terrain')?'visible':'hidden'})) background.setAttribute(k,v);
    zoomIn.disabled=zoom>=limit-.0001;
    zoomOut.disabled=zoom<=1.0001;
    // With letterboxing, clip all overlays to the raster's extent.
    drawing.setAttribute('clip-path','inset('+Math.max(0,mapY)+'px '+Math.max(0,width-mapX-sx*(east-west))+'px '+Math.max(0,height-mapY-sy*(north-south))+'px '+Math.max(0,mapX)+'px) view-box');
    drawing.replaceChildren();
    if(leaders!==drawing)leaders.replaceChildren();
    const mode=compare?state.side:outlines;
    const split=state.split*width/100;
    const dual=compare && mode==='compare';
    if (compare) {
      divider.hidden=range.hidden=!dual;
      divider.style.left=state.split+'%';
      range.setAttribute('aria-valuetext',state.split+' percent 1855, '+(100-state.split)+' percent 1863');
      for(const b of choices.children) b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
      masks.forEach((m,i)=>{
        m.setAttribute('x',i?split:0);
        m.setAttribute('width',i?width-split:split);
        m.setAttribute('height',height);
      });
    }
    drawKey(mode);
    const kmPerPixel=111.32*Math.cos(cy*Math.PI/180)/sx;
    const ideal=kmPerPixel*Math.min(width*.23,115);
    const unit=Math.pow(10,Math.floor(Math.log10(ideal)));
    const scale=unit*(ideal/unit>=5?5:ideal/unit>=2?2:1);
    scaleBar.style.width=scale/kmPerPixel+'px';
    if(atlas){
      scaleBar.className='tc-scale tc-factor';
      scaleBar.style.width='auto';
      scaleBar.textContent=zoom.toFixed(zoom<10?1:0)+'×';
    }else scaleBar.textContent=scale<1?Math.round(scale*1000)+' m':scale.toLocaleString('en-US')+' km';
    const blocked=[];
    const rootRect=root.getBoundingClientRect();
    for (const el of root.querySelectorAll('.tc-zoom,.tc-layers summary,.tc-credits summary,.tc-compare,.tc-view,.tc-legend,.tc-scale,.tc-compass,.tc-range')) {
      if (el.hidden) continue;
      const r=el.getBoundingClientRect();
      blocked.push([r.left-rootRect.left-5,r.top-rootRect.top-(el===scaleBar?20:5),r.right-rootRect.left+5,r.bottom-rootRect.top+5]);
    }
    if (dual) blocked.push([split-21,height*.62-20,split+21,height*.62+20]);
    if(show('context'))for(const f of coverage){
      svg(drawing,'path',{d:geoPath(f.geometry),class:'tc-area-context','data-region':f.id,'fill-rule':'evenodd'});
    }
    if (!frame && !atlas && show('modern')) {
      for (const f of datasets.modern||[]) {
        if (regional && !['Oregon','Washington','Idaho','Montana'].includes(f.properties.name)) continue;
        svg(drawing,'path',{d:geoPath(f.geometry),class:'tc-border'});
      }
    }
    const inView=f=>{
      const box=streamBounds.get(f)||bboxOf(f.geometry.coordinates);
      streamBounds.set(f,box);
      const [a,b]=project([box[0],box[3]]),[c,d]=project([box[2],box[1]]);
      return a<=width&&b<=height&&c>=0&&d>=0;
    };
    const streams=!show('rivers')?[]:wide?
      (datasets['overview-rivers']||[]).filter(f=>kmPerPixel>=1.4&&kmPerPixel<10&&f.properties.scalerank<=(kmPerPixel>5?4:6)&&inView(f)):
      kmPerPixel>=.18&&kmPerPixel<8?water.filter(inView):[];
    for(const f of streams)svg(drawing,'path',{d:geoPath(f.geometry),class:'tc-stream tc-local-water'});
    if((reserve&&show('reservation'))||(reference&&show('reference'))){
      const polygon=reserve||reference;
      const d=geoPath(polygon.geometry,5);
      svg(drawing,'path',{d,class:'tc-census-halo'});
      svg(drawing,'path',{d,class:statistical?'tc-statistical-area':'tc-reserve-boundary','data-geoid':polygon.id,'fill-rule':'evenodd'});
    }
    if (regional && show('rivers')) {
      const major=['Snake River','Clearwater River','Salmon River','Grande Ronde River','Wallowa River'];
      for (const f of datasets.rivers||[]) {
        const important=major.includes(f.properties.name);
        svg(drawing,'path',{d:geoPath(f.geometry),class:important?'tc-stream tc-major':'tc-stream'});
      }
    }
    if (boundaries && (show('outlines') || compare)) {
      if (mode!=='1863') drawBounds(1855,dual);
      if (mode!=='1855') drawBounds(1863,dual);
    }
    if(boundaries&&show('census')){
      for(const f of datasets['nez-perce-2024']||[]){
        const d=geoPath(f.geometry,5);
        svg(drawing,'path',{d,class:'tc-census-halo'});
        svg(drawing,'path',{d,class:'tc-census-boundary','data-geoid':f.id});
      }
    }
    if (show('routes')) {
      for (const route of drawnRoutes) {
        let d='',pen=false;
        for (const id of route.places) {
          const p=indexed.get(id);
          if (p) d+=(pen?'L':'M')+project(p.xy).join(',');
          pen=Boolean(p);
        }
        if (d.includes('L')) {
          svg(drawing,'path',{d,class:'tc-routeHalo'});
          svg(drawing,'path',{d,class:'tc-route tc-'+routeClass(route.kind)});
        }
      }
    }
    const visible=[];
    const controls=blocked.slice();

    // Keep markers clear of nearby controls and small Census outlines. Only the button moves.
    // The dot at the end of the leader stays on the original projected point.
    const clear=controls.slice();
    if(show('components'))for(const {path,bounds:[w,s,e,n]} of componentPaths){
      const [l,t]=project([w,n]),[r,b]=project([e,s]);
      path.classList.toggle('tc-compact',Math.min(r-l,b-t)<4);
      if(r-l>76&&b-t>76)continue;
      const box=[l-2,t-2,r+2,b+2];
      clear.push(box);
      blocked.push(box);
    }
    function position(x,y,p){
      const free=(a,b)=>a>=18&&a<=width-18&&b>=18&&b<=height-18&&
        !overlap([a-17,b-17,a+17,b+17],clear);
      if(free(x,y))return [x,y];
      for(let radius=22;radius<=110;radius+=11){
        for(let i=0;i<16;i++){
          const angle=i*Math.PI/8;
          const a=x+radius*Math.cos(angle),b=y+radius*Math.sin(angle);
          if(!free(a,b))continue;
          const group=svg(leaders,'g',{class:'tc-leader','pointer-events':'none','data-place-anchor':p.id});
          svg(group,'line',{x1:x,y1:y,x2:a,y2:b});
          svg(group,'circle',{cx:x,cy:y,r:1.7});
          return [a,b];
        }
      }
      return [x,y];
    }
    for (const p of points) {
      let [x,y]=project(p.xy);
      const pin=placeButton(p);
      const keepTargetClear = (components&&show('components')) || (switchView&&p.active);
      if(keepTargetClear&&show('markers')&&inside([x,y],[0,0,width,height])){
        [x,y]=position(x,y,p);
        clear.push([x-17,y-17,x+17,y+17]);
      }
      pin.hidden=!show('markers')||x<0||y<0||x>width||y>height||
        ((frame||atlas)&&!p.active&&overlap([x-17,y-17,x+17,y+17],controls));
      if (pin.hidden) continue;
      pin.style.left=x+'px';
      pin.style.top=y+'px';
      blocked.push([x-8,y-8,x+8,y+8]);
      visible.push({p,x,y});
    }
    placed=visible;
    const current=placed.find(pt=>markerButtons.get(pt.p.id)===document.activeElement)||placed[0];
    for (const {p} of placed) markerButtons.get(p.id).tabIndex=p===current?.p?0:-1;
    if (!show('labels')) return;
    // Match user text spacing in the collision tests and label backplates.
    const spacing=typeof getComputedStyle==='function'?getComputedStyle(s):null;
    const letter=parseFloat(spacing?.letterSpacing)||0,word=parseFloat(spacing?.wordSpacing)||0;
    function textLabel(text,x,y,style='place',offset=false,emphasis=false) {
      const named=style==='place', themed=style==='year';
      const font=themed?15:(compact?11:12);
      type.font=(named?'600 ':'')+font+'px '+(named?'Arial':'Georgia');
      const w=Math.ceil(type.measureText(text).width+letter*text.length+word*(text.split(' ').length-1))+(emphasis?18:10)+(style==='state'?12:0);
      const h=emphasis?24:18;
      const choices=offset?[
        [x-w-11,y],[x+11,y],[x-w/2,y-21],[x-w/2,y+21],
        [x+9,y-18],[x-w-9,y-18],[x+9,y+18],[x-w-9,y+18]
      ]:[[x-w/2,y]];
      if(statistical&&emphasis&&offset)choices.unshift([x-w/2,y+25]);
      for (const [a,b] of choices) {
        if (a<Math.max(2,mapX)||b-h/2<Math.max(2,mapY)||a+w>Math.min(width-2,mapX+sx*(east-west))||b+h/2>Math.min(height-2,mapY+sy*(north-south))) continue;
        const box=[a,b-h/2,a+w,b+h/2];
        if (dual && a<split+3 && a+w>split-3) continue;
        if (overlap(box,blocked)) continue;
        if (emphasis) svg(drawing,'rect',{x:a,y:b-h/2,width:w,height:h,fill:'#153f39',rx:4});
        svg(drawing,'text',{x:a+w/2,y:b,'text-anchor':'middle','dominant-baseline':'central',
          class:'tc-label tc-'+style+(emphasis?' tc-highlight':'')+(style==='year'&&text==='1863'?' tc-year1863':'')},text);
        blocked.push(box);
        return true;
      }
      return false;
    }
    const shortName=name=>name.length>18 ? name.split(',')[0] : name;
    for (const {p,x,y} of visible.filter(v=>v.p.active)) {
      if (textLabel(p.name,x,y,'place',true,true)) continue;
      const shorter=shortName(p.name);
      if (shorter!==p.name && textLabel(shorter,x,y,'place',true,true)) continue;
      for (const [dx,dy] of [[0,-43],[0,43],[-49,-38],[49,-38],[-49,38],[49,38],[0,-75],[0,75]]) {
        const line=svg(drawing,'path',{d:'M'+x+','+y+'l'+dx+','+dy,fill:'none',stroke:'#143c35','stroke-width':1.3});
        if (textLabel(shorter,x+dx,y+dy,'place',false,true)) break;
        line.remove();
      }
    }
    if (boundaries && (show('outlines') || compare)) {
      for (const [year,xy] of [['1855',[-116.88,45.55]],['1863',[-116.45,46.33]]]) {
        if (mode!==year && mode!=='both' && !dual) continue;
        const anchors=year==='1855'?[xy,[-117.21,45.68],[-117.35,45.84],[-117.35,46.18],[-116.22,45.62]]:[xy,[-116.33,46.41],[-116.52,46.22],[-116.66,46.45]];
        for (const anchor of anchors) {
          const [x,y]=project(anchor);
          if (dual && (year==='1855'?x>=split:x<=split)) continue;
          if (textLabel(year,x,y,'year')) break;
        }
      }
    }
    for (const {p,x,y} of visible.filter(v=>!v.p.active)) textLabel(compact||visible.length>8?shortName(p.name):p.name,x,y,'place',true);
    const labeled=new Set();
    for(const f of streams){
      const name=f.properties.name;
      if(labeled.has(name)||labeled.size>=(compact?2:5))continue;
      const vertices=f.geometry.coordinates.map(project).filter(([x,y])=>x>0&&x<width&&y>0&&y<height);
      if(vertices.length<2)continue;
      const [a,b,c,d]=bboxOf(vertices);
      if(Math.hypot(c-a,d-b)<60)continue;
      for(const t of [.5,.3,.7,.12,.88]){
        if(textLabel(name,...vertices[Math.floor(vertices.length*t)],'water')){labeled.add(name);break;}
      }
    }
    const towns=wide&&kmPerPixel<10?(datasets.centers||[]).map(f=>[...f.geometry.coordinates,f.properties.name]):nearby;
    let townCount=0;
    if(show('towns'))for(const town of towns){
      if(townCount>=(compact?11:22))break;
      if(!inside(town,extent))continue;
      const [x,y]=project(town),dot=[x-5,y-5,x+5,y+5];
      if(x<5||x>width-5||y<5||y>height-5||overlap(dot,blocked))continue;
      if(!textLabel(town[2],x,y,'town',true))continue;
      svg(drawing,'circle',{cx:x,cy:y,r:3.4,class:'tc-town-dot'});
      townCount++;
      blocked.push(dot);
    }
    if (regional) {
      if (show('rivers')) {
        for (const [name,lon,lat] of [['Snake River',-117.94,46.54],['Salmon River',-115.19,45.56],
          ['Clearwater River',-116.5,46.61],['Grande Ronde River',-117.85,45.84],['Wallowa River',-117.68,45.54]]) {
          if(zoom>2.2)continue;
          // A label is always anchored to a displayed vertex of its own river.
          const vertices=(datasets.rivers||[]).filter(f=>f.properties.name===name)
            .flatMap(f=>outlinePaths(f.geometry).flat());
          const distance=([x,y])=>((x-lon)*ratio)**2+(y-lat)**2;
          const anchor=vertices.reduce((a,b)=>!a||distance(b)<distance(a)?b:a,null);
          if(anchor)textLabel(name,...project(anchor),'water');
        }
      }
      if (show('modern')) {
        for (const [name,lon,lat] of [['WASHINGTON',-118.07,46.84],['OREGON',-118.42,45.47],['IDAHO',-115.16,45.93]]) {
          textLabel(name,...project([lon,lat]),'state');
        }
      }
    }
  }

  function pan(dx,dy) {
    state.cx=cx-dx/sx;
    state.cy=cy+dy/sy;
    renderSoon();
  }
  function magnify(factor, x=width/2, y=height/2, lastX=x, lastY=y) {
    const current=actualZoom;
    const next=clamp(current*factor,1,limit);
    const change=next/current;
    state.zoom=next/baseZoom;
    state.cx=cx+((lastX-width/2)-(x-width/2)/change)/sx;
    state.cy=cy-((lastY-height/2)-(y-height/2)/change)/sy;
    renderSoon();
  }
  function reset() {
    Object.assign(state,{zoom:1,cx:null,cy:null,split:50,side:'compare'});
    if (range) range.value=50;
    renderSoon();
  }
  const zoomIn=button(taps,'Zoom in','+',()=>magnify(1.45));
  const zoomOut=button(taps,'Zoom out','−',()=>magnify(1/1.45));
  button(taps,'Reset map view','↺',reset);
  stage.addEventListener('keydown',e=>{
    if (e.altKey||e.ctrlKey||e.metaKey) return;
    const step=Math.round(Math.min(width,height)*.18);
    const action={
      ArrowUp:()=>pan(0,step), ArrowDown:()=>pan(0,-step),
      ArrowLeft:()=>pan(step,0), ArrowRight:()=>pan(-step,0),
      '+':()=>magnify(1.45),'=':()=>magnify(1.45),'-':()=>magnify(1/1.45),'0':reset
    }[e.key];
    if (typeof action==='function') {e.preventDefault(); action();}
  });
  root.addEventListener('keydown', e=>{
    if (e.key==='Escape') {
      closePicker(true);
      for (const panel of root.querySelectorAll('details[open]')) {
        panel.open=false;
        panel.querySelector('summary').focus({preventScroll:true});
      }
    }
  });
  root.addEventListener('focusin',e=>{
    for(const panel of root.querySelectorAll('details[open]')){
      if(!panel.contains(e.target))panel.open=false;
    }
  });
  root.addEventListener('pointerdown',e=>{
    if (picker&&!picker.contains(e.target)) closePicker();
    for (const panel of root.querySelectorAll('details[open]')) {
      if (!panel.contains(e.target)) panel.open=false;
    }
  });
  const relative=e=>{
    const r=root.getBoundingClientRect();
    return [e.clientX-r.left,e.clientY-r.top];
  };
  stage.addEventListener('wheel',e=>{
    if (e.altKey||e.metaKey||!e.deltaY) return;
    // Let the page scroll away when the map reaches its minimum size.
    if (zoomOut.disabled && e.deltaY>0 && !e.ctrlKey) return;
    e.preventDefault();
    const delta=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?height:1);
    magnify(Math.exp(clamp(-delta*.0035,-.45,.45)),...relative(e));
  },{passive:false});
  const touches=new Map();
  function gesture() {
    const [a,b]=touches.values();
    if (!b) return [...a,0];
    return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])];
  }
  let press;
  // A tap replaces the regional SVG on pointerup. Suppress the subsequent
  // synthetic click, which could activate a new marker under the same finger.
  if(atlas)stage.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
  stage.addEventListener('pointerdown',e=>{
    if (e.button!==0) return;
    if(atlas){
      hover.hidden=true;
      const {region:id,reservation}=e.target.dataset;
      press=(id||reservation)&&!touches.size?{id,reservation,x:e.clientX,y:e.clientY}:null;
    }
    stage.setPointerCapture(e.pointerId);
    touches.set(e.pointerId,relative(e));
    stage.classList.add('tc-dragging');
  });
  stage.addEventListener('pointermove',e=>{
    if (!touches.has(e.pointerId)) return;
    if(press){
      if(Math.hypot(e.clientX-press.x,e.clientY-press.y)<6)return;
      press=null;
    }
    if (paintRequest) {
      cancelAnimationFrame(paintRequest);
      redraw();
    }
    const [prevX,prevY,before]=gesture();
    touches.set(e.pointerId,relative(e));
    const [x,y,after]=gesture();
    if (before&&after) magnify(after/before,x,y,prevX,prevY);
    else pan(x-prevX,y-prevY);
  });
  function end(e) {
    if(!touches.has(e.pointerId))return;
    touches.delete(e.pointerId);
    if (!touches.size) stage.classList.remove('tc-dragging');
    const target=press;
    press=null;
    if(e.type==='pointerup'&&target&&Math.hypot(e.clientX-target.x,e.clientY-target.y)<6){
      if(target.reservation)options.onReservation(target.reservation);
      else options.onRegion(target.id);
    }
  }
  for (const event of ['pointercancel','pointerup','lostpointercapture']) stage.addEventListener(event,end);
  function update() {
    if (paintRequest) cancelAnimationFrame(paintRequest);
    redraw();
  }
  const observer=new ResizeObserver(update);
  observer.observe(root);
  state.dispose=()=>{
    observer.disconnect();
    if (paintRequest) cancelAnimationFrame(paintRequest);
    root.remove();
  };
  update();
}

/** Update an existing Timeline map without losing the reader’s local pan or layer choices. */
export function drawMap(container, options) {
  const state=viewers.get(container)||{layers:{}};
  const view=options.atlas?'atlas-'+(options.area||'all'):options.frame?.file||options.view||'continent';
  const pin=document.activeElement?.dataset.place;
  const restore=pin&&container.contains(document.activeElement);
  state.dispose?.();
  if (state.view!==view) Object.assign(state,{view,zoom:1,cx:null,cy:null,split:50,side:'compare'});
  viewers.set(container,state);
  container.replaceChildren();
  makeFrame(container,options,state);
  if (restore) {
    const focused=[...container.querySelectorAll('[data-place]')].find(n=>n.dataset.place===pin && !n.hidden);
    (focused||container.querySelector('.tc-stage')).focus({preventScroll:true});
  }
}
