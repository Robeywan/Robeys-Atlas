import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {esc,locations,pageSize,pagePath,path} from './render.mjs';
import {generateTimeline} from './build.mjs';

function geometry({type,coordinates:c}){
  const point=p=>assert(p.length===2&&p.every(Number.isFinite)&&Math.abs(p[0])<=180&&Math.abs(p[1])<=90,JSON.stringify(p));
  const line=l=>{assert(l.length>=2);l.forEach(point)};
  const polygon=p=>{assert(p.length);for(const r of p){assert(r.length>=4);assert.deepEqual(r[0],r.at(-1));line(r)}};
  const fn={Point:point,LineString:line,MultiLineString:m=>m.forEach(line),Polygon:polygon,MultiPolygon:m=>m.forEach(polygon)}[type];
  assert(fn,type);fn(c);
}
function date(d){
  const expanded=d+({4:'-01-01',7:'-01',10:''})[d.length];
  assert.equal(new Date(expanded+'T00:00:00Z').toISOString().slice(0,10),expanded);
}
export function verifyTimeline({files,db,guideLinks},pages,mediaByPreview){
  const {events,treaties,sources,nations,places,routes,summary}=db;
  const seen=new Set(),urls=new Set();
  const known=(group,ids)=>ids.forEach(id=>assert(Object.hasOwn(group,id),'Unknown ID '+id));
  const cites=ids=>{assert(ids.length,'Uncited record');known(sources,ids)};
  for(const [k,s] of Object.entries(sources)){
    const url=new URL(s.url);
    assert(/^https?:$/.test(url.protocol)&&s.title&&!url.username&&!url.password,k);
  }
  let prev='',undated=false;
  for(const e of events){
    assert(!seen.has(e.id)&&!urls.has(e.url)&&/^[a-z0-9-]+$/.test(e.id),e.id);
    assert(files.has(e.url.slice(1)+'index.html'),e.url);
    seen.add(e.id);urls.add(e.url);
    assert(e.description&&e.type&&e.title&&e.status&&e.jurisdiction&&e.reviewedAt,e.id);
    if(e.date){
      date(e.date);assert(!undated);
      assert(e.date>=prev||e.date.startsWith(prev.slice(0,7))&&(e.date.length<10||prev.length<10),prev+' → '+e.date);
      prev=e.date;
      if(e.end){date(e.end);assert(e.end>=e.date,e.id)}
    }else{undated=true;assert(e.dateNote,e.id)}
    known(nations,e.nations);known(places,locations(e));known(treaties,Object.keys(e.treaties));cites(e.sources);
  }
  for(const [id,t] of Object.entries(treaties)){
    assert(t.series||seen.has(id),id);
    assert(t.guides.length&&events.some(e=>e.treaties[id]),id);
    cites(t.sources);for(const a of t.articles)cites(a.sources);
    const html=files.get('timeline/treaties/'+id+'/index.html');
    assert(html.includes('Read treaty')&&html.includes('class="tl-seq"'),id);
    if(pages&&t.scan)assert(existsSync(join(pages,t.scan.asset)),t.scan.asset);
  }
  for(const r of routes){
    cites(r.sources);known(places,r.places);
    for(const id of r.events)assert(seen.has(id),id);
  }
  for(const [p,ids] of Object.entries(guideLinks)){
    known(treaties,ids);
    if(pages){
      const html=readFileSync(join(pages,p,'index.html'),'utf8');
      for(const id of ids)assert(html.includes('href="/timeline/treaties/'+id+'/"'),p);
    }
  }
  for(const [file,raw] of files){
    if(pages)assert(existsSync(join(pages,file)),file);
    if(file.endsWith('.geojson')){
      const fc=JSON.parse(raw);assert(fc.features.length,file);
      for(const f of fc.features)geometry(f.geometry);
    }
    if(!file.endsWith('.html'))continue;
    const ids=[...raw.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size,ids.length,file);
    assert.equal(raw.match(/class="nav-tile nav-timeline active"/g)?.length,1,file);
    for(const [,href] of raw.matchAll(/<a href="(\/[^"]*)"/g)){
      const u=new URL(href,'https://indigenousnorthamerica.org');
      const target=u.pathname.slice(1)+(u.pathname.endsWith('/')?'index.html':'');
      if(target.startsWith('timeline/')){
        assert(files.has(target),file+' → '+target);
        if(u.hash)assert(files.get(target).includes('id="'+u.hash.slice(1)+'"'),href);
      }else if(pages)assert(existsSync(join(pages,target)),file+' → '+target);
    }
  }
  const modern=new Set(JSON.parse(files.get('timeline/geo/modern.geojson')).features.map(f=>f.id));
  for(const p of Object.values(places)){
    for(const id of p.regionIds||[])assert(modern.has(id),id);
    if(p.evidenceUrl)assert.equal(new URL(p.evidenceUrl).protocol,'https:');
  }
  for(const i of Object.values(db.illustrations)){
    assert(i.credit&&i.rightsLabel&&i.alt&&i.sourceUrl&&i.rightsUrl,i.asset);
    if(pages)assert(existsSync(join(pages,i.asset)),i.asset);
  }
  const outlines=JSON.parse(files.get('timeline/geo/reservations.geojson')).features;
  const regions=JSON.parse(files.get('timeline/region-index.json'));
  const regionalText=files.get('timeline/regions/index.html');
  assert.deepEqual(new Set(Object.keys(regions)),modern);
  assert.equal(JSON.parse(files.get('timeline/geo/lakes.geojson')).features.length,194);
  const regionNames=JSON.parse(files.get('timeline/reservation-names.json'));
  const linked=new Set();
  for(const [id,row] of Object.entries(regions)){
    assert(regionalText.includes('id="'+id+'"')&&regionalText.includes('href="/timeline/?area='+id+'"'),id);
    const regionURL=path('regions',id.toLowerCase());
    assert(regionalText.includes('href="'+regionURL+'"'),id);
    const regional=files.get(regionURL.slice(1)+'index.html');
    assert(regional.includes('href="/regions/'+id.toLowerCase()+'/"')&&regional.includes('href="/timeline/?area='+id+'#tl-app"'),id);
    if(pages){
      for(const file of ['index.html','regions/'+id.toLowerCase()+'/index.html']){
        assert(readFileSync(join(pages,file),'utf8').includes('timeline/regions/'+id.toLowerCase()+'/'),id+' '+file);
      }
    }
    if(row.reservations.length)assert.deepEqual(JSON.parse(files.get('timeline/geo/reservations-'+id+'.geojson')).features,
      row.reservations.map(k=>outlines.find(f=>f.id===k)),id);
    const placesInRegion=new Set(row.places);
    known(places,row.places);
    assert.deepEqual(row.events,events.filter(e=>locations(e).some(key=>placesInRegion.has(key))).map(e=>e.id),id);
    for(const key of row.reservations){
      const f=outlines.find(f=>f.id===key);
      assert(f&&f.properties.states.includes(row.name)&&regionNames[key]===f.properties.name,key);
      linked.add(key);
    }
  }
  assert.equal(linked.size,outlines.length);
  const western=JSON.parse(readFileSync(new URL('western-histories.json',import.meta.url)));
  const related=JSON.parse(readFileSync(new URL('western-reservation-links.json',import.meta.url)));
  const kansasRelations=JSON.parse(readFileSync(new URL('kansas-reservation-links.json',import.meta.url)));
  assert.deepEqual(Object.keys(kansasRelations),regions['US-KS'].reservations);
  const sdMaps=JSON.parse(readFileSync(new URL('south-dakota-reservation-links.json',import.meta.url)));
  assert.deepEqual(Object.keys(sdMaps).sort(),[...regions['US-SD'].reservations].sort());
  const ndMaps=JSON.parse(readFileSync(new URL('north-dakota-reservation-links.json',import.meta.url)));
  assert.deepEqual(Object.keys(ndMaps).sort(),[...regions['US-ND'].reservations].sort());
  const mnMaps=JSON.parse(readFileSync(new URL('minnesota-reservation-links.json',import.meta.url)));
  const mnRegion=regions['US-MN'];
  assert.equal(mnRegion.reservations.length,11);
  assert.deepEqual(Object.keys(mnMaps).sort(),[...mnRegion.reservations].sort());
  assert.deepEqual(JSON.parse(files.get('timeline/geo/reservations-US-MN.geojson')).features.map(f=>f.id),mnRegion.reservations);
  const reviewed=new Set(western.events.map(e=>e.id));
  assert.equal(reviewed.size,western.events.length);
  assert(reviewed.size>=130);
  assert.equal(regions['US-WA'].reservations.length,28);
  assert(regions['US-WA'].events.filter(id=>reviewed.has(id)).length>=35);
  for(const code of 'WA ID MT WY CO NM AZ UT NV CA AK HI ND SD NE KS OK TX'.split(' ')){
    const state=regions['US-'+code];
    assert(state.events.some(id=>reviewed.has(id)),code);
    for(const key of state.reservations)assert(related[key],key);
  }
  for(const [key,{profiles,sources:refs}] of [...Object.entries(related),...Object.entries(kansasRelations),...Object.entries(sdMaps),...Object.entries(ndMaps),...Object.entries(mnMaps)]){
    const url='/timeline/reservations/'+key.toLowerCase()+'/';
    const doc=files.get(url.slice(1)+'index.html');
    assert(doc&&profiles.length&&refs.length,key);
    for(const ref of refs)assert(ref.startsWith('https://')&&doc.includes(ref.replaceAll('&','&amp;')),key);
    for(const slug of profiles){
      const route='nations/'+slug+'/';
      assert(doc.includes('href="/'+route+'"'),key+' '+slug);
      if(pages)assert(readFileSync(join(pages,route,'index.html'),'utf8').includes('href="'+url+'"'),slug+' '+key);
    }
  }
  // The legacy catalogue URLs say Makah. The texts identify the Omaha.
  for(const slug of ['us-treaty-with-the-makah-1815-0115','us-treaty-with-the-makah-tribe-1825-0260']){
    const records=events.filter(e=>e.id===slug||e.id.startsWith(slug+'-'));
    assert.equal(records.length,2);
    for(const item of records){
      assert(item.nations.includes('omaha')&&!item.nations.includes('makah')&&item.sources.length>=3,slug);
      assert(!regions['US-WA'].events.includes(item.id));
    }
    if(pages){
      assert(readFileSync(join(pages,'nations/omaha/index.html'),'utf8').includes('/treaties/'+slug+'/'));
      for(const page of ['regions/us-wa','nations/makah'])assert(!readFileSync(join(pages,page,'index.html'),'utf8').includes('/treaties/'+slug+'/'));
    }
  }
  const oregon=regions['US-OR'];
  assert.equal(oregon.reservations.length,10);
  const clatsop=events.find(e=>e.id==='us-treaty-with-the-clatsop-1851-22246');
  assert.equal(clatsop.date,'1851-08-05');
  assert(oregon.events.includes(clatsop.id)&&clatsop.nations.includes('clatsop')&&clatsop.sources.length>=3);
  assert.equal(clatsop.places[0],'meeting-tansy-point-and-the-lower-columbia-oregon');
  for(const key of oregon.reservations){
    const doc=files.get('timeline/reservations/'+key.toLowerCase()+'/index.html');
    assert(doc.includes('retains every vertex')&&doc.includes('Back to Oregon region'),key);
    const target=doc.match(/Related histories<\/h2><p><a href="(\/timeline\/nations\/[^"]+)"/)?.[1];
    assert(target&&files.get(target.slice(1)+'index.html').includes('/timeline/reservations/'+key.toLowerCase()+'/'),key);
  }
  for(const id of ['oregon-celilo-falls','oregon-joseph-return','oregon-grand-ronde-land','nez-critfc-founding'])assert(oregon.events.includes(id),id);
  assert(regions['US-WA'].events.includes('nez-critfc-founding'));
  for(const [id,region,other] of [['nunavik-inuit-2006','CA-QC','effective-date'],['ca-eeyou-marine-region-2010','CA-QC','effective-date'],['us-treaty-with-the-creeks-1827-0284','US-GA','proclamation'],['us-treaty-with-the-creeks-and-seminole-1845-0550','US-OK','proclamation']]){
    const e=events.find(e=>e.id===id),later=events.find(e=>e.id===id+'-'+other);
    assert.equal(e.places.length,2);
    assert(regions[region].events.includes(id)&&regions[region].events.includes(later.id));
    assert.deepEqual(later.contextPlaces,e.places);
    assert(!later.places.length&&e.placeNote&&later.placeNote);
  }
  assert(!regions['US-GA'].events.includes('us-treaty-with-the-creeks-and-seminole-1845-0550'));
  const {frames}=JSON.parse(files.get('timeline/geo/detail.json'));
  const {towns}=JSON.parse(files.get('timeline/geo/towns.json'));
  const water=JSON.parse(files.get('timeline/geo/water.geojson')).features;
  const pointIds=Object.keys(places).filter(id=>Number.isFinite(places[id].lon));
  assert.deepEqual(Object.keys(frames).sort(),[...pointIds,...outlines.map(f=>f.id)].sort());
  for(const [id,frame] of Object.entries(frames)){
    assert.equal(frame.file,'relief/'+id+'.webp');
    const raw=files.get('timeline/geo/'+frame.file);
    assert(raw&&raw.subarray(8,12).toString()==='WEBP'&&frame.width>0&&frame.height>0,id);
    const [w,s,e,n]=frame.bbox;
    assert(frame.bbox.every(Number.isFinite)&&w<e&&s<n,id);
    assert(frame.towns.every(i=>towns[i])&&frame.water.every(i=>water[i]),id);
    if(places[id]){
      const {lat,lon}=places[id];
      assert(w<lon&&lon<e&&s<lat&&lat<n,id);
      assert(files.get('timeline/places/'+id+'/index.html').includes('class="tl-near"'),id);
    }
  }
  for(const f of JSON.parse(files.get('timeline/geo/place-areas.geojson')).features){
    assert(pointIds.includes(f.properties.place));
    if(f.properties.type==='statistical'){
      assert.equal(f.id,'5810R');
      assert.equal(f.properties.place,'quapaw');
      assert(!outlines.some(o=>o.id===f.id));
    }else assert.deepEqual(f.geometry,outlines.find(o=>o.id===f.id).geometry);
  }
  // A shared archive file or neighboring council date does not imply a shared location.
  for(const [id,venue,source] of [
    ['us-treaty-with-the-creeks-1838-0524','region-fort-gibson-west-of-arkansas-includes-supplemental-article-of-june-13-1854','187789325'],
    ['us-treaty-with-the-creeks-1854-0647','washington-dc','187789328'],
    ['us-treaty-with-the-sioux-1836-0481','region-saint-peters-near-fort-snelling','170281436'],
    ['us-treaty-with-the-sauk-and-fox-tribe-1836-0473','region-rock-island-area-mississippi-river','lifejamesgrimes']
  ]){
    const action=events.find(e=>e.id===id);
    assert.deepEqual(action.places,[venue],id);
    assert(action.sources.some(k=>sources[k].url.includes(source)),id);
    const later=events.find(e=>e.id.startsWith(id+'-'));
    assert.deepEqual(later.places,[],later.id);
    assert.deepEqual(later.contextPlaces,[venue],later.id);
    if(pages){
      const guide=readFileSync(join(pages,'treaties',id,'index.html'),'utf8');
      assert(guide.includes(source)&&guide.includes(action.region),id);
    }
  }
  const directory=files.get('timeline/reservations/index.html');
  assert.equal(outlines.length,322);
  assert.deepEqual(JSON.parse(files.get('timeline/geo/nez-perce-2024.geojson')).features,[outlines.find(f=>f.id==='2445R')]);
  for(const id of ['us-treaty-with-the-cherokee-1798-0051','us-agreement-with-the-absentee-shawnee-1890-22342','adh-3-shebandowan']){
    assert(events.find(e=>e.id===id).places.length,id);
  }
  for(const e of events.filter(e=>e.contextPlaces)){
    assert(e.contextPlaces.length&&e.contextPlaces.every(id=>!e.places.includes(id)),e.id);
    if(['Proclamation','Ratification record','Registration'].includes(e.type)) {
      const texasProclamation=['birds-fort-1843-proclamation','tehuacana-creek-1844-proclamation'].includes(e.id);
      assert.deepEqual(e.places,texasProclamation?['tx-town-of-washington-republic-capital']:[],e.id);
    }
  }
  const nebraska=JSON.parse(readFileSync(new URL('nebraska-histories.json',import.meta.url)));
  for(const record of nebraska.events){
    const event=events.find(e=>e.id===record.id);
    assert(event&&regions['US-NE'].events.includes(event.id),record.id);
    assert.equal(event.date,record.date,event.id);
    assert.deepEqual(locations(event),locations(record),event.id);
    const html=files.get(event.url.slice(1)+'index.html');
    for(const ref of record.sources)assert(html.includes(sources[ref].url),event.id);
    if(event.visual){
      const visual=db.illustrations[event.visual.image];
      assert(visual?.alt&&visual.credit&&visual.rightsUrl,event.id);
      for(const value of [visual.asset,visual.alt,visual.sourceUrl,visual.rightsUrl]){
        assert(html.includes(esc(value)),event.id);
      }
    }
  }
  for(const [id,record] of Object.entries(nebraska.context)){
    const event=events.find(e=>e.id===id);
    assert(event&&regions['US-NE'].events.includes(id),id);
    for(const place of record.contextPlaces)assert(event.contextPlaces.includes(place),id);
    if(record.contextPlaces.length&&id.startsWith('us-treaty-with-the-'))assert.deepEqual(event.places,['washington-dc'],id);
  }
  const sd=JSON.parse(readFileSync(new URL('south-dakota-histories.json',import.meta.url)));
  const mn=JSON.parse(readFileSync(new URL('minnesota-histories.json',import.meta.url)));
  for(const record of sd.events){
    const event=events.find(e=>e.id===record.id);
    assert(event&&regions['US-SD'].events.includes(event.id),record.id);
    assert.equal(event.date,record.date,event.id);
    const linkedPlaces=[...new Set([...locations(record),...(mn.context[record.id]?.contextPlaces||[])])];
    assert.deepEqual(locations(event),linkedPlaces,event.id);
    const html=files.get(event.url.slice(1)+'index.html');
    for(const id of record.sources)assert(html.includes(esc(sources[id].url)),event.id);
    for(const [key,route,names] of [['people','famous-people',db.relatedPeople], ['studies','studies',db.relatedStudies]]){
      for(const slug of event[key]||[]){
        assert(names[slug]&&html.includes('href="/'+route+'/'+slug+'/"'),slug);
        if(pages)assert(readFileSync(join(pages,route,slug,'index.html'),'utf8').includes('href="'+event.url+'"'),event.id);
      }
    }
  }
  const tx=JSON.parse(readFileSync(new URL('texas-histories.json',import.meta.url)));
  for(const record of mn.events){
    const event=events.find(e=>e.id===record.id);
    assert(event&&mnRegion.events.includes(event.id),record.id);
    assert.equal(event.date,record.date,record.id);
    assert.deepEqual(locations(event),locations(record),record.id);
    const html=files.get(event.url.slice(1)+'index.html');
    for(const id of record.sources)assert(html.includes(esc(sources[id].url)),record.id);
    if(record.image)assert(event.visual&&db.illustrations[event.visual.image]?.alt,record.id);
    for(const [key,route,names] of [['people','famous-people',db.relatedPeople],['studies','studies',db.relatedStudies]]){
      for(const slug of event[key]||[]){
        assert(names[slug]&&html.includes('href="/'+route+'/'+slug+'/"'),slug);
        if(pages)assert(readFileSync(join(pages,route,slug,'index.html'),'utf8').includes('href="'+event.url+'"'),event.id);
      }
    }
  }
  for(const [id,correction] of Object.entries(mn.context)){
    const event=events.find(e=>e.id===id);
    assert(mnRegion.events.includes(id),id);
    for(const place of correction.contextPlaces)assert(event.contextPlaces.includes(place),id+' '+place);
  }
  const laPointe=events.find(e=>e.id==='1854-treaty-of-la-pointe');
  assert.deepEqual(laPointe.places,['mn-la-pointe-signing-wisconsin']);
  assert(regions['US-WI'].events.includes(laPointe.id));
  assert.deepEqual(events.find(e=>e.id==='us-treaty-with-the-chippewa-1855-0685').places,['washington-dc']);
  assert.deepEqual(regions['US-TX'].reservations,['0050R','1775R','4755R']);
  for(const record of tx.events){
    const event=events.find(e=>e.id===record.id);
    assert(event&&regions['US-TX'].events.includes(event.id),record.id);
    assert.equal(event.date,record.date,record.id);
    assert.deepEqual(locations(event),locations(record),record.id);
    const html=files.get(event.url.slice(1)+'index.html');
    for(const source of record.sources)assert(html.includes(esc(sources[source].url)),record.id);
    if(record.image)assert(event.visual&&db.illustrations[event.visual.image]?.alt,record.id);
  }
  const ak=JSON.parse(readFileSync(new URL('alaska-histories.json',import.meta.url)));
  const alaska=regions['US-AK'];
  assert.deepEqual(alaska.reservations,['0110R']);
  assert(alaska.events.length>pageSize);
  const reservation=files.get('timeline/reservations/0110r/index.html');
  assert(reservation.includes('href="/timeline/places/ak-annette-islands-context/"'));
  assert.deepEqual(JSON.parse(files.get('timeline/geo/reservations-US-AK.geojson')).features.map(feature=>feature.id),alaska.reservations);
  for(const record of ak.events){
    const event=events.find(e=>e.id===record.id);
    assert(event&&alaska.events.includes(event.id),record.id);
    assert.equal(event.date,record.date,record.id);
    assert.deepEqual(locations(event),locations(record),record.id);
    const html=files.get(event.url.slice(1)+'index.html');
    for(const id of record.sources)assert(html.includes(esc(sources[id].url)),record.id);
    if(record.image)assert(event.visual&&db.illustrations[event.visual.image]?.alt,record.id);
  }
  for(const [eventId,regionIds] of [
    ['ak-metlakatla-annette-founding',['CA-BC']],
    ['ca-us-porcupine-caribou-agreement-1987',['CA-YT','CA-NT']]
  ]){
    for(const regionId of regionIds)assert(regions[regionId].events.includes(eventId),eventId+' '+regionId);
  }
  for(const id of ['us-russia-treaty-of-cession-1867','ca-us-porcupine-caribou-agreement-1987']) {
    assert(treaties[id]?.guides.includes(id),id);
    assert(treaties[id].links&&Object.values(treaties[id].links).every(link=>link==='Related historical context'),id);
  }
  for(const [record,link] of [
    ['famous-people/elizabeth-peratrovich/index.html','/timeline/events/alaska-antidiscrimination-act/'],
    ['studies/alaska-through-the-villages-of-kodiak/index.html','/timeline/events/ak-alutiiq-museum-opening/']
  ]) if(pages)assert(readFileSync(join(pages,record),'utf8').includes('href="'+link+'"'),record);
  const nd=JSON.parse(readFileSync(new URL('north-dakota-histories.json',import.meta.url)));
  const ndEvents=new Map(regions['US-ND'].events.map(id=>[id,events.find(e=>e.id===id)]));
  for(const record of nd.events){
    const event=ndEvents.get(record.id);
    assert(event,record.id);
    assert.equal(event.date,record.date,record.id);
    assert.deepEqual(locations(event),locations(record),record.id);
    const html=files.get(event.url.slice(1)+'index.html');
    for(const id of record.sources)assert(html.includes(esc(sources[id].url)),record.id);
    for(const [key,route,names] of [['people','famous-people',db.relatedPeople],['studies','studies',db.relatedStudies]]){
      for(const slug of event[key]||[]){
        assert(names[slug]&&html.includes('href="/'+route+'/'+slug+'/"'),slug);
        if(pages)assert(readFileSync(join(pages,route,slug,'index.html'),'utf8').includes('href="'+event.url+'"'),event.id);
      }
    }
  }
  const spiritLakeTreaty='us-treaty-with-the-sioux-sisseton-and-wahpeton-bands-1867-0956';
  const spiritLake=ndEvents.get(spiritLakeTreaty);
  assert.deepEqual(spiritLake.places,['washington-dc']);
  assert(spiritLake.contextPlaces.includes('nd-spirit-lake-context')&&spiritLake.contextPlaces.includes('sd-lake-traverse-reservation-context'));
  assert.deepEqual([spiritLakeTreaty,'nd-1867-senate-amendments','nd-1867-assent','nd-1867-proclamation'].map(id=>ndEvents.get(id)?.date),
    ['1867-02-19','1867-04-15','1867-04-22','1867-05-02']);
  const turtleMountain=ndEvents.get('us-agreement-with-the-turtle-mountain-chippewa-1892-22359');
  assert.equal(turtleMountain.date,'1892-10-22');
  assert.equal(ndEvents.get('nd-turtle-1904-act')?.date,'1904-04-21');
  assert.deepEqual(turtleMountain.places,['nd-turtle-mountain-context']);
  const oldCrossing=ndEvents.get('us-treaty-with-the-chippewa-red-lake-and-pembina-bands-1863-0853');
  assert.deepEqual(oldCrossing.places,['region-old-crossing-red-lake-river-minnesota']);
  assert(oldCrossing.contextPlaces.includes('nd-red-river-treaty-context'));
  const fortSully='us-treaty-with-the-blackfeet-sioux-1865-0898';
  const sihasapa=events.filter(e=>e.id===fortSully||e.id.startsWith(fortSully+'-'));
  assert.equal(sihasapa.length,3);
  for(const e of sihasapa)assert(e.nations.includes('lakota')&&!e.nations.includes('blackfoot'),e.id);
  // The 1878 signature sheets alone do not supply these places. Check that
  // the other accounts are cited on the actual, readable historical records.
  for(const [id,date,key,source] of [
    ['adh-6-michel','1878-09-18','fort-edmonton','loc-michel'],
    ['adh-6-cree-memorandum','1878-08-19','sounding-lake','loc-frog-lake']
  ]){
    const e=events.find(e=>e.id===id);
    assert.equal(e.date,date);
    assert.deepEqual(e.places,[key]);
    assert.deepEqual(places[key].regionIds,['CA-AB']);
    assert(!Number.isFinite(places[key].lon)&&e.sources.includes(source));
    assert(files.get(e.url.slice(1)+'index.html').includes(sources[source].url),id);
  }
  const california=events.filter(e=>e.places.includes('region-california')&&e.type==='Unratified treaty'&&/^185[12]/.test(e.date));
  assert.equal(california.length,18);
  for(const e of california){
    assert(e.places.length===2&&regions['US-CA'].events.includes(e.id),e.id);
    const [local]=e.places;
    assert(places[local].source===e.sources[0]||places[local].additionalSources.includes(e.sources[0]),local);
    assert(files.get(e.url.slice(1)+'index.html').includes(path('places',local)),local);
  }
  for(const [id,key] of [
    ['us-treaty-with-the-mi-chop-da-es-kuin-etc-1851-21831','chico'],
    ['us-treaty-with-the-san-louis-rey-etc-1852-21839','temecula'],
    ['us-agreement-with-the-modoc-1864-22664','yreka'],
    ['us-treaty-with-the-navajo-1858-22609','fort-defiance'],
    ['us-agreement-with-the-lower-pend-d-oreille-or-kalispel-1887-22710','sandpoint'],
    ['us-agreement-with-the-delawares-and-wyandot-1843-1048','kansas-city-kansas']
  ]){
    const e=events.find(e=>e.id===id);
    assert(e.places[0]===key&&e.placeNote&&frames[key]&&places[key].source==='census',id);
  }
  for(const [id,key] of [
    ['us-agreement-with-the-delawares-and-wyandot-1843-1048-ratification-record','kansas-city-kansas'],
    ['us-agreement-with-the-seminole-1897-22396','meeting-muskogee-oklahoma'],
    ['us-agreement-with-the-red-lake-and-pembina-chippewa-1902-22422','meeting-red-lake-agency-minnesota'],
    ['us-agreement-with-the-choctaw-and-chickasaw-1901-22904','meeting-muskogee-oklahoma']
  ]){
    const e=events.find(e=>e.id===id);
    assert.deepEqual(e.contextPlaces,[key],id);
    assert(!e.places.length,id);
  }
  assert.equal(new Set(outlines.map(f=>f.id)).size,outlines.length);
  for(const {id,properties:p,geometry:g} of outlines){
    const url=path('reservations',id.toLowerCase());
    assert.deepEqual(JSON.parse(files.get('timeline/geo/reservations-'+id+'.geojson')).features,[outlines.find(f=>f.id===id)],id);
    const doc=files.get(url.slice(1)+'index.html');
    assert(/^\d{4}R$/.test(id)&&directory.includes('href="'+url+'"')&&p.states.length,id);
    assert(doc.includes('GEOID '+id)&&doc.includes('aria-labelledby="outline-title outline-description"'),id);
    assert(doc.includes('id="tl-reservation-map"')&&doc.includes('data-geoid="'+id+'"')&&doc.includes('/timeline/reserve-map.js'),id);
    const rings=g.type==='Polygon'?g.coordinates:g.coordinates.flat();
    const outline=doc.match(/<path d="(M[^"]+)" fill="#267266"/)?.[1];
    assert(outline&&outline.split('Z').length-1===rings.length,id);
    const coords=rings.flat(),xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1]);
    const [left,bottom,right,top]=frames[id].bbox;
    assert(coords.every(([x,y])=>x>=left&&x<=right&&y>=bottom&&y<=top),id);
    const w=Math.min(...xs),e=Math.max(...xs),s=Math.min(...ys),n=Math.max(...ys);
    const cos=Math.cos((s+n)*Math.PI/360),k=Math.min(732/((e-w)*cos),412/(n-s));
    const positions=outline.match(/[\d.]+,[\d.]+/g);
    const vertices=rings.flatMap(r=>r.slice(0,-1));
    assert.equal(positions.length,vertices.length);
    vertices.forEach(([lon,lat],i)=>{
      const [x,y]=positions[i].split(',').map(Number);
      assert(Math.abs(x-(400+(lon-(w+e)/2)*cos*k))<.0051&&Math.abs(y-(230-(lat-(s+n)/2)*k))<.0051,id);
    });
  }
  // Verify every page boundary against the ordered public database, not just samples.
  assert.equal(pageSize,15);
  function sequence(base,rows,index=false){
    const count=Math.max(1,Math.ceil(rows.length/pageSize));
    const original=files.get(base.slice(1)+'index.html');
    for(let n=1;n<=count;n++){
      const key=pagePath(base,n).slice(1)+'index.html',doc=files.get(key);
      assert(doc,key);
      const expected=rows.slice((n-1)*pageSize,n*pageSize);
      const actual=index?[...doc.matchAll(/<li><a href="([^"]+)"/g)].map(m=>m[1]):
        [...doc.matchAll(/<li id="event-([^"]+)"/g)].map(m=>m[1]);
      assert.deepEqual(actual,expected.map(e=>index?e.url:e.id),key);
      for(const [step,rel] of [[-1,'prev'],[1,'next']]){
        const to=n+step,link=doc.match(new RegExp('<a href="([^"]+)" rel="'+rel+'"'));
        assert.equal(link?.[1],to>=1&&to<=count?pagePath(base,to)+'#tl-text':undefined,key);
      }
      if(n>1&&!index)for(const e of expected)assert(original.includes('href="'+pagePath(base,n)+'#event-'+e.id+'" id="event-'+e.id+'"'),e.id);
    }
  }
  for(const [id,row] of Object.entries(regions))sequence(path('regions',id.toLowerCase()),events.filter(e=>row.events.includes(e.id)));
  sequence('/timeline/',events);
  sequence('/timeline/events/',events,true);
  for(const [kind,items] of Object.entries({nations,places,treaties})){
    for(const id of Object.keys(items))sequence(path(kind,id),events.filter(e=>
      kind==='treaties'?Object.hasOwn(e.treaties,id):kind==='places'?locations(e).includes(id):e[kind].includes(id)));
  }
  const marker='Test revision '+summary.events;
  const after=generateTimeline({'nez-amsaaxpa-purchase':{description:marker}},mediaByPreview).files;
  for(const url of ['','treaties/nez-perce-1855/','treaties/nez-perce-1863/','places/wallowa-valley/','places/amsaaxpa/','nations/nez-perce-nimiipuu/','events/nez-amsaaxpa-purchase/']){
    const base='/timeline/'+url;
    let total=0;
    for(let n=1;files.has(pagePath(base,n).slice(1)+'index.html');n++){
      const k=pagePath(base,n).slice(1)+'index.html';
      assert(!files.get(k).includes(marker));
      total+=after.get(k).split(marker).length-1;
    }
    assert.equal(total,1,base);
  }
  const peace='timeline/treaties/peace-and-friendship-1752/index.html';
  assert.equal(after.get(peace),files.get(peace));
  console.log('Timeline verified',summary);
}
