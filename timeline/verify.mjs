import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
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
export function verifyTimeline({files,db,guideLinks},pages){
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
    known(nations,e.nations);known(places,e.places);known(treaties,Object.keys(e.treaties));cites(e.sources);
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
  const marker='Test revision '+summary.events;
  const after=generateTimeline({'nez-amsaaxpa-purchase':{description:marker}}).files;
  for(const url of ['','treaties/nez-perce-1855/','treaties/nez-perce-1863/','places/wallowa-valley/','places/amsaaxpa/','nations/nez-perce-nimiipuu/','events/nez-amsaaxpa-purchase/']){
    const k='timeline/'+url+'index.html';
    assert(!files.get(k).includes(marker));assert.equal(after.get(k).split(marker).length,2,k);
  }
  const peace='timeline/treaties/peace-and-friendship-1752/index.html';
  assert.equal(after.get(peace),files.get(peace));
  console.log('Timeline verified',summary);
}
