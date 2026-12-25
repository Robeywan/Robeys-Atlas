import {alaskaPlaces} from './alaska-place-directory.mjs';
import {reservations,reservationPages,reserveLinks,note} from './reservations.mjs';
import {credits} from './visuals.mjs';
import {landscapeCredit} from './landscape.mjs';
import {regionPages,areas} from './region-pages.mjs';
import {frames,surroundings,regionalKey} from './local-context.mjs';
import {locations,picture} from './render.mjs';
import {readFileSync} from 'node:fs';
import {renderNavigation} from '../site-navigation.mjs';
import {atlasAppHead,atlasAppLink} from '../pwa-shell.mjs';
import {compile} from './records.mjs';
import {pageSize,pagePath,pageLabel,esc,link,read,scan,articles,evidence,entry,sortNames,path,example,comparison,connections} from './render.mjs';
const get=f=>readFileSync(new URL(f,import.meta.url));
const home='/timeline/',site='https://indigenousnorthamerica.org';
const groups={regions:'Regions',treaties:'Treaties and agreements',nations:'Nations and communities',places:'Places and regions',reservations:'Reservation maps',events:'Events',routes:'Journeys and outcomes'};
const placeProfiles={'nez-perce-wallowa-homeland':'wallowa-valley','lapwai-and-nez-perce-tribal-government':'lapwai','bear-paw-battlefield':'bear-paw','nez-perce-national-historic-trail-in-yellowstone':'yellowstone-park','nez-perce-treaty-councils-in-idaho':'lapwai'};
const style=f=>'<link rel="stylesheet" href="/'+f+'">';
const indexes=Object.entries(groups).map(([g,name])=>link(path(g),name)).join('')+link(home+'data/','Sources and data');
function page(url,title,body,interactive=true,event){
  const group=url.split('/')[2],parent=groups[group]&&url!==path(group)?' / '+link(path(group),groups[group]):'';
  const chronology=url===home||group==='page';
  const scene=({treaties:'treaty',nations:'nation',routes:'routes',places:'place',reservations:'place'})[group]||'history';
  const crumbs='<nav aria-label="Breadcrumb">'+link('/','Atlas')+' / '+link(home,'Timeline')+parent+'</nav>';
  const shortcuts=link('#tl-text','Text view')+link('#tl-notes','Sources & notes');
  const heading=chronology?
    '<h1 class="tl-sr">Historical Timeline · '+esc(title)+'</h1>'+(interactive?'<a class="tl-skip" href="#tl-text">Skip to text chronology</a>':''):
    '<div class="tl-heading" data-scene="'+scene+'"><div>'+crumbs+'<h1>'+esc(title)+'</h1></div>'+
    (interactive?'<div class="tl-tools">'+link(home,'All North America')+link(home+'reservations/','Reservation maps')+shortcuts+'</div>':'')+
    landscapeCredit+'<a class="tl-credit" href="/timeline/data/#scene-'+scene+'">Image credit</a></div>';
  const menu='<nav aria-label="Timeline indexes">'+(chronology?(interactive?shortcuts:'')+link(example,'Explore the Nez Perce example'):'')+indexes+'</nav>';
  const credit=chronology?'<p class="tl-photo-note">Background photograph · '+landscapeCredit+'</p>':'';
  const data={'@context':'https://schema.org','@type':event?'WebPage':'CollectionPage',name:title,url:site+url,inLanguage:'en'};
  if(event)data.mainEntity={'@type':'Event',name:event.title,...(event.date?{startDate:event.date}:{}),...(event.end?{endDate:event.end}:{})};
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<title>'+esc(title)+' · Timeline · Robey’s Atlas</title>'+atlasAppHead('/')+style('styles.css')+style('assets/header-navigation.css?v=timeline-1')+style('timeline/timeline.css')+
    (interactive?style('timeline/cartography.css')+'<script type="module" src="/timeline/client.js"></script>':
      group==='reservations'&&parent?style('timeline/cartography.css')+'<script type="module" src="/timeline/reserve-map.js"></script>':'')+
    '<script type="application/ld+json">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script></head><body class="tl-page"><a class="skip" href="#main">Skip to content</a>'+
    atlasAppLink('/')+'<div class="wrap masthead-wrap"><header class="site-header"><a class="brand" href="/" aria-label="Robey’s Atlas of Indigenous North America home"><img class="brand-photo-mark" src="/assets/robeys-atlas-header-emblem.jpg" width="1280" height="1280" alt=""><span class="brand-name">Robey’s Atlas<span class="brand-small">of Indigenous North America</span></span></a>'+
    renderNavigation('/','timeline')+'</header></div><main id="main" class="tl">'+heading+
    (interactive?'<div id="tl-app" tabindex="-1"></div>':'')+'<div class="tl-paper" id="tl-text" tabindex="-1">'+menu+(interactive?'<a class="tl-return" href="#tl-app">Return to interactive Timeline</a>':'')+body+credit+'</div></main><footer class="site-footer wrap"><div class="footer-links">'+link('/about/','Our approach')+link('/treaties/','Treaties')+'</div></footer></body></html>';
}
function exportData(files,db){
  const {events,treaties,sources,...catalog}=db;
  const put=(file,value)=>files.set('timeline/'+file,JSON.stringify(value));
  for(const [k,v] of Object.entries({events,treaties,sources,catalog}))put(k+'.json',v);
  const points=Object.entries(db.places).filter(([,p])=>Number.isFinite(p.lon));
  const point=({lon,lat})=>[lon,lat];
  const geo=(title,features)=>({type:'FeatureCollection',title,features});
  const feature=(id,properties,type,coordinates)=>({type:'Feature',id,properties,geometry:{type,coordinates}});
  put('geo/places.geojson',geo('General references only',points.map(([id,p])=>feature(id,{...p,sourceUrl:p.url||sources[p.source].url},'Point',point(p)))));
  put('geo/routes.geojson',geo('Schematic connections only',db.routes.map(r=>feature(r.id,r,'LineString',r.places.map(p=>point(db.places[p]))))));
  const current=reservations.find(f=>f.id==='2445R');
  const recent=JSON.parse(get('geo/reservations.geojson'));
  put('geo/nez-perce-2024.geojson',{...recent,title:'Nez Perce Reservation · 2024 Census reference only',features:[current]});
  put('geo/modern.geojson',{...geo('Present-day reference only',areas.map(({id,geometry,properties:{name,label,group}})=>({type:'Feature',id,properties:{name,label,group},geometry}))),
    source:'Atlas regional map, data/map-regions.geojson',date:'2026-12-18',method:'Generalized Atlas administrative units for orientation.',accuracy:'Small-scale reference. No historical extent or legal jurisdiction implied.',attribution:'Made with Natural Earth.',reuse:'Natural Earth public domain.'});
  for(const file of ['continent.json','continent.webp','terrain.json','terrain.webp','rivers.geojson','nez-perce.geojson','reservations.geojson'])files.set('timeline/geo/'+file,get('geo/'+file));
  for(const file of ['detail.json','towns.json','water.geojson','place-areas.geojson','overview-rivers.geojson','centers.geojson',...Object.values(frames).map(f=>f.file)])files.set('timeline/geo/'+file,get('geo/'+file));
  for(const file of ['cartography.js','cartography.css','timeline.css','reservations.js','client.js','detail.js','reserve-map.js','atlas-map.js','region-browser.js','render.mjs'])files.set('timeline/'+file.replace('.mjs','.js'),get(file));
}
export function generateTimeline(overrides,originals=new Map()){
  const profileRecords=JSON.parse(get('../dist/data/profiles.json'));
  const profiles=new Map(profileRecords.map(p=>[p.slug,p.name]));
  const regionalProfiles=new Map(profileRecords.map(p=>[p.slug,p.mapRegions||[]]));
  const {db,guideLinks}=compile(overrides);
  // Gallery thumbnails remain local. Preserve a direct, verified full image link
  // in both the static record and the interactive event reader.
  function withOriginal(image){
    const row=originals.get(image.asset);
    return row?{...image,fullUrl:row.url}:image;
  }
  db.illustrations=Object.fromEntries(Object.entries(db.illustrations).map(([id,i])=>[id,withOriginal(i)]));
  for(const treaty of Object.values(db.treaties))if(treaty.scan)treaty.scan=withOriginal(treaty.scan);
  const {events,treaties,nations,places,summary,routes}=db, files=new Map();
  const add=(url,...args)=>files.set(url.slice(1)+'index.html',page(url,...args));
  const byId=Object.fromEntries(events.map(e=>[e.id,e]));
  const seq=(rows,scope={},offset=0)=>'<ol class="tl-seq" start="'+(offset+1)+'">'+rows.map(e=>entry(db,e,scope,scope.primary===e.id)).join('')+'</ol>';
  const pageFor=i=>Math.floor(i/pageSize)+1;
  const eventPosition=new Map(events.map((e,i)=>[e.id,i]));
  function paged(url,title,rows,before,after='',context={},index=false){
    const count=Math.max(1,Math.ceil(rows.length/pageSize));
    // Hash fragments never reach the server. Retain old deep links on the original
    // URL, with a normal, visible onward link when a reader has disabled scripts.
    const forward=index?'':rows.slice(pageSize).map((e,i)=>{
      const number=pageFor(i+pageSize),key='event-'+e.id;
      return '<a href="'+pagePath(url,number)+'#'+key+'" id="'+key+'" class="tl-forward">Continue to this event on page '+number+'</a>';
    }).join('');
    for(let number=1;number<=count;number++){
      const offset=(number-1)*pageSize, slice=rows.slice(offset,offset+pageSize);
      const pagerLink=(n,rel,label)=>'<a href="'+pagePath(url,n)+'#tl-text" rel="'+rel+'">'+label+'</a>';
      const label=pageLabel(number,rows.length);
      const pager=count===1?'':'<nav class="tl-pages" aria-label="Text chronology pages">'+
        (number>1?pagerLink(number-1,'prev','Previous page'):'')+
        '<span>'+label+'</span>'+(number<count?pagerLink(number+1,'next','Next page'):'')+'</nav>';
      const content=index?list(slice.map(e=>link(e.url,(e.date||'Undated')+' · '+e.title))):seq(slice,context,offset);
      const range=count===1?'':'<p class="tl-range">Events '+(offset+1)+'–'+(offset+slice.length)+' of '+rows.length+'</p>';
      const body='<div class="tl-chronology">'+(context.treaty&&number===1?'<h2>Chronology</h2>':'')+range+content+pager+'</div>';
      if(context.area){
        const intro=number===1?before:context.nav+'<h2>Events in chronological order</h2>';
        add(pagePath(url,number),title+(count>1?' · '+label:''),intro+body+(number===1?forward+after:''),false);
      }else if(number===1){
        add(url,title,before+body+forward+after,!index,byId[context.primary]);
      }else{
        const back=index?link(url,'First page of events'):link(url+'?page='+number,'Open this page in the interactive timeline')+' · '+link(url+'#tl-notes','Sources and notes');
        add(pagePath(url,number),title+' · '+label,'<p>'+back+'</p><h2>'+(index?'Events':'Chronology')+'</h2>'+body,false);
      }
    }
  }
  const notes='<h2 id="tl-notes">Sources and notes</h2>';
  const notice=notes+'<p>Open each dated record for its evidence and related histories. A year or month without a day reflects the precision of the source. Records with overlapping dates may be simultaneous. Unresolved dates appear last and stay off the time axis.</p>';
  const scope='<p>'+summary.dated+' dated events from 1492 onward. These selections reflect the Atlas’s treaty holdings, especially the United States and Canada. They cover only part of the histories of Mexico, Central America and the Caribbean. Indigenous histories extend far beyond these records. A gap in the dates or map is a gap in coverage.</p>';
  regionPages(add,files,db,paged);
  paged(home,'All North America',events,'<h2>Historical Timeline</h2><p>'+link('/timeline/regions/','Browse Timeline maps and events by region')+'</p>'+scope+notice);
  const list=rows=>'<ul class="tl-list">'+rows.map(v=>'<li>'+v+'</li>').join('')+'</ul>';
  for(const [group,labels] of Object.entries({treaties,nations,places})){
    const url=path(group);
    add(url,groups[group],list(sortNames(labels).map(id=>link(url+id+'/',labels[id].name))),false);
  }
  reservationPages(add,db,areas);
  paged(path('events'),'Events',events,scope,'',{},true);
  for(const [id,t] of Object.entries(treaties)){
    const rows=events.filter(e=>Object.hasOwn(e.treaties,id));
    const main=byId[id];
    const context='<h2>Treaty record</h2><p>'+read(t)+' · '+esc(t.parties)+'</p>'+(t.note?'<p>'+esc(t.note)+'</p>':'')+
      (t.parent?'<p>Part of '+connections(db,'treaties',[t.parent])+'</p>':'')+
      (t.series?'<p>'+esc(t.summary)+'</p>':'')+
      Object.entries(t.links).map(([n,reason])=>'<p>'+(nations[n]?connections(db,'nations',[n]):link('/nations/'+n+'/',profiles.get(n)))+' · '+esc(reason)+'</p>').join('');
    const compare=['nez-perce-1855','nez-perce-1863'].includes(id)?'<h2>Reading the two outlines</h2><p>'+comparison+'</p>'+note+'<p>'+link(path('routes'),'Follow the journeys and separate outcomes')+'</p>':'';
    const single=rows.length===1?'<p>One documented action in this chronology. The guide gives additional context.</p>':'';
    paged(path('treaties',id),t.name,rows,context+compare+single,notes+
      evidence(db,[...(main?.sources||[]),...t.sources])+scan(t)+picture(db,t.visual)+articles(db,t),{treaty:id,primary:id});
  }
  for(const e of events)if(!treaties[e.id]){
    const related=routes.filter(r=>r.events.includes(e.id));
    add(e.url,e.title,seq([e],{primary:e.id})+
      picture(db,e.visual||(['nez-wallowa-order','nez-wallowa-revocation'].includes(e.id)?{image:'historical-nez-perce-wallowa-1873'}:null))+
      related.map(r=>'<p>'+link(path('routes')+'#'+r.id,r.name)+'</p>').join('')+
      '<p>'+link(pagePath(home,pageFor(eventPosition.get(e.id)))+'#event-'+e.id,'See in continental chronology')+'</p>'+notes+evidence(db,e.sources),true,e);
  }
  for(const [id,p] of Object.entries(nations)){
    const rows=events.filter(e=>e.nations.includes(id));
    paged(path('nations',id),p.name,rows,'<h2>Nation and community history</h2><p>'+link('/nations/'+id+'/','Read the Directory profile')+
      ' · Links include related communities and historical context. A connection does not establish that a modern government signed an agreement.</p>'+reserveLinks(id)+(p.overview?'<h2>'+esc(p.overview.title)+'</h2><p>'+esc(p.overview.text)+'</p>'+evidence(db,p.overview.sources):''),notice,{nation:id});
  }
  for(const [id,p] of Object.entries(places)){
    const rows=events.filter(e=>locations(e).includes(id));
    const profiles=Object.keys(placeProfiles).filter(k=>placeProfiles[k]===id);
    paged(path('places',id),p.name,rows,'<h2>What happened here?</h2><p>'+esc(p.region)+' · '+esc(p.accuracy)+' Events mention this place or concern the wider area. A marker alone does not identify a signing site.</p>'+
      surroundings(id)+(id==='nez-perce-reservation'?reserveLinks('nez-perce-nimiipuu')+note:'')+
      (p.evidenceUrl?'<p>'+link(p.evidenceUrl,'Source for the modern geographic reference')+'</p>':'')+
      (p.code?'<p>'+link('/regions/'+p.code.toLowerCase()+'/','Regional directory')+'</p>':'')+
      profiles.map(k=>'<p>'+link('/nations/'+k+'/','Related Directory profile')+'</p>').join(''),notice+(p.source?evidence(db,[p.source,...(p.additionalSources||[])]):''),{place:id});
  }
  add(path('routes'),'Nimiipuu journeys and outcomes','<p>Each line joins selected public landmarks. These schematic connections cannot be used to follow an exact path. Communities on the reservation and families in flight faced different choices.</p>'+
    routes.map(r=>'<h2 id="'+r.id+'">'+esc(r.name)+'</h2><p>'+esc(r.description)+'</p><p>'+connections(db,'places',r.places)+'</p><ol>'+
      r.events.map(id=>'<li>'+link(byId[id].url+'?mode=routes&event='+id,(byId[id].date||'')+' · '+byId[id].title)+'</li>').join('')+'</ol>'+evidence(db,r.sources)).join(''),false);
  add(home+'data/','Sources and public data',scope+'<h2>Reading the collection</h2><p>'+summary.guides+' guides and '+summary.records+' associated records lead to '+summary.agreements+' distinct agreements and instruments. A series can cover several agreements. Duplicate transcriptions point to one chronology. A printed date may document a proposal without establishing consent or implementation.</p>'+
    '<p>Each chronology links to its sources. In events.json, places identify the geography in the account. contextPlaces links a record to related places, such as a journey’s destination or the region of an agreement subject to later action elsewhere. A place’s regionIds match the feature IDs in modern.geojson. They provide partial geographic orientation, never a historical boundary. Follow each event’s stable ID to its URL. Join treaty, nation, place and source IDs to the corresponding dictionaries. Treaty links describe the relationship. Dates use year, month or day precision. Null means unresolved. Review dates describe Atlas processing, not endorsement by a nation.</p>'+
    '<h2>Open questions</h2>'+list(summary.reviews.map(([id,s])=>link(path('treaties',id),treaties[id].name)+' · '+esc(s)))+
    '<h2>Download records</h2>'+list(['events','treaties','sources','catalog'].map((k,i)=>link(home+k+'.json',['Events','Agreements and article notes','Source references','Nations, places, routes and coverage'][i]+' (JSON)')))+
    credits(db.illustrations)+'<h2>Geography and credits</h2><p>Map services and data available from U.S. Geological Survey, National Geospatial Program. Made with Natural Earth. See the following files for accuracy, methods and reuse conditions. Treaty polygons show separate reconstructions. A line between stops is schematic. No change is interpolated between documented dates.</p>'+
    list(['reservations.geojson','nez-perce-2024.geojson','places.geojson','routes.geojson','nez-perce.geojson','rivers.geojson','modern.geojson','terrain.json','continent.json','detail.json','towns.json','water.geojson','place-areas.geojson','overview-rivers.geojson','centers.geojson'].map(k=>link(home+'geo/'+k,k)))+regionalKey(),false);
  exportData(files,db);
  const eventLinks=new Map();
  for(const event of events){
    for(const [field,folder] of [['people','famous-people'],['studies','studies']]){
      for(const slug of event[field]||[]){
        const key=folder+'/'+slug;
        if(!eventLinks.has(key))eventLinks.set(key,[]);
        eventLinks.get(key).push(link(event.url,event.title));
      }
    }
  }
  function connect(html,name){
    if(html.includes('data-tl-link')||html.includes('<details data-tl-regions>'))return html;
    const key=name.replace(/\/index.html$/,''), slug=key.split('/')[1];
    const targets=(guideLinks[key]||[]).map(id=>['treaties',id]);
    if(key==='nations/'+slug){
      if(nations[slug])targets.push(['nations',slug]);
      if(placeProfiles[slug])targets.push(['places',placeProfiles[slug]]);
    }
    const regions=key==='nations/'+slug?regionalProfiles.get(slug):null;
    const regional=regions?.length?'<details data-tl-regions><summary>Regional timelines ('+regions.length+')</summary><ul>'+
      regions.map(r=>'<li>'+link(path('regions',r.id.toLowerCase()),r.id==='US-DC'?'District of Columbia':r.name)+'</li>').join('')+
      '</ul><p>These histories provide regional context. A connection to a region does not imply participation in its events.</p></details>':'';
    if(key==='regions/us-ak'){
      const marker='<nav class="region-chronology" aria-label="Regional research">';
      const index=html.indexOf(marker);
      const end=html.indexOf('</nav>',index);
      if(index<0||end<index)throw Error('Missing Alaska regional research navigation');
      return html.slice(0,end+6)+alaskaPlaces(places,path,link)+html.slice(end+6);
    }
    if(key==='regions/'+slug){
      const refs=Object.entries(places).filter(([,p])=>p.code?.toLowerCase()===slug);
      for(const [id] of refs)targets.push(['places',id]);
    }
    const maps=key==='nations/'+slug?reserveLinks(slug):'';
    const histories=eventLinks.get(key);
    const historyLinks=histories?.length>3?
      '<details class="linked-events" data-tl-link><summary>Related Timeline events ('+histories.length+')</summary><ol>'+
        histories.map(a=>'<li>'+a+'</li>').join('')+'</ol></details>':
      histories?.length?'<p data-tl-link>'+histories.join(' · ')+'</p>':'';
    if(!targets.length&&!regional&&!maps&&!historyLinks)return html;
    const direct=targets.length?'<p data-tl-link>'+targets.map(([g,id])=>link(path(g,id),'View timeline'+(targets.length===1?'':' · '+db[g][id].name))).join(' / ')+'</p>':'';
    return html.replace('</h1>',()=>'</h1>'+direct+maps+regional+historyLinks);
  }
  return {db,files,connect,guideLinks};
}
