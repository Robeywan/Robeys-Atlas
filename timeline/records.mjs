import * as oregon from './oregon.mjs';
import {extraCouncils} from './extra-councils.mjs';
import {addLocations} from './locations.mjs';
import {adhesionPlaces} from './adhesion-places.mjs';
import {councilPlaces,councilRegions} from './council-places.mjs';
import {contextPicture,eventPicture,scenes,illustrations} from './visuals.mjs';
import {regionalId,resolveRegions,regionEvidence,regionNotes} from './regions.mjs';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as history from './history.mjs';
import * as nez from './nez.mjs';
import * as flight from './flight.mjs';
import * as adhesions from './adhesions.mjs';

const load=path=>JSON.parse(fs.readFileSync(new URL('../'+path,import.meta.url),'utf8'));
const west=load('timeline/western-histories.json');
const kansas=load('timeline/kansas-histories.json');
const nebraska=load('timeline/nebraska-histories.json');
const southDakota=load('timeline/south-dakota-histories.json');
const northDakota=load('timeline/north-dakota-histories.json');
const oklahoma=load('timeline/oklahoma-histories.json');
const texas=load('timeline/texas-histories.json');
const alaska=load('timeline/alaska-histories.json');
const minnesota=load('timeline/minnesota-histories.json');
const regionalCorrections=[...Object.entries(nebraska.context),...Object.entries(southDakota.context),...Object.entries(northDakota.context),...Object.entries(texas.context),...Object.entries(alaska.context),...Object.entries(minnesota.context)];
const relatedPeople=Object.fromEntries(load('data/famous-people.json').map(p=>[p.slug,p.name]));
const relatedStudies=Object.fromEntries(load('data/study-lessons.json').guides.filter(g=>g.slug).map(g=>[g.slug,g.title]));
const guides=load('data/treaty-guides.json'), references=load('data/treaty-profile-links.json');
// Treaty records retain their permanent guide paths. They are not nations.
const treatyRecords=new Set(guides.flatMap(g=>g.records));
const visuals=load('data/treaty-visuals.json');
const scans=new Map(visuals.images.filter(x=>x.kind==='Treaty scan'&&x.asset?.startsWith('assets/treaty-visuals/')).map(x=>[x.id,x]));
const series='peace-and-friendship-1760-61', rideau='ca-upper-canada-27';
const kiowaComanche='us-treaty-with-the-kiowa-and-comanche-1867-0977';
const plainsApache='medicine-lodge-1867';
const cheyenneArapaho='us-treaty-with-the-cheyenne-and-arapaho-1867-0984';
const medicineLodgeLinks={
  [kiowaComanche]:{
    [plainsApache]:'Supplement signed the same day · The later text brought Plains Apache signers into the reservation arrangement.',
    [cheyenneArapaho]:'Separate agreement at the same council · Cheyenne and Arapaho representatives signed on October 28.'
  },
  [plainsApache]:{
    [kiowaComanche]:'Earlier October 21 agreement · The supplement refers to its reservation and services.'
  },
  [cheyenneArapaho]:{
    [kiowaComanche]:'Separate agreement at the same council · The Kiowa and Comanche treaty was signed on October 21.'
  }
};
const month='January February March April May June July August September October November December'.split(' ');
const pad=n=>String(n).padStart(2,'0');
const iso=(y,m,d)=>y+'-'+pad(month.indexOf(m)+1)+(d?'-'+pad(d):'');
const review='2026-12-18';
const uniq=a=>[...new Set(a)];
const key=s=>s.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
const isoDay=/^([A-Z][a-z]+) (\d+), (\d{4})$/;
function parseDate(s) {
  s=s.split(' · ')[0].replace(/^Effective /,'');
  if(s==='Signed 2006')return {date:'2006'};
  let m=s.match(isoDay);
  if(m) return {date:iso(m[3],m[1],m[2])};
  if(/^\d{4}$/.test(s))return {date:s};
  if((m=s.match(/^(\d{4})–(\d{4})$/)))return {date:m[1],end:m[2]};
  if((m=s.match(/^([A-Z][a-z]+)(?:–([A-Z][a-z]+))? (\d{4})$/)))return {date:iso(m[3],m[1]),...(m[2]?{end:iso(m[3],m[2])}:{})};
  if(s==='April 19–23, 1848')return {date:'1848-04-19',end:'1848-04-23'};
  if(s==='Traditionally dated to 1613')return {date:null,dateNote:s};

  if(s==='1819 and 1822')return {date:'1822'};
  if(s==='July 1, 1855 and January 25, 1856')return {date:'1855-07-01'};
  throw Error('Review date precision for '+s);
}
function jurisdiction(g){
  if(g.slug.startsWith('ca-')||/^numbered-/.test(g.slug))return 'Canada and predecessor jurisdictions';
  if(g.slug.startsWith('us-'))return 'United States and predecessor jurisdictions';
  if(g.slug.startsWith('vc-'))return 'Saint Vincent';
  if(g.slug.startsWith('mx-'))return 'Mexico';
  if(g.documentType==='Unratified treaty with the Provisional Government of Texas')return 'Provisional Government of Texas and Indigenous treaty relations';
  if(/Republic of Texas/.test(g.documentType||''))return 'Republic of Texas and Indigenous treaty relations';
  if(g.slug.startsWith('pa-'))return 'Panama';
  if(/nez-perce/.test(g.slug))return 'United States and Nimiipuu treaty relations';
  return g.region;
}
function placeReference(region,places){
  if(!region||region==='United States and Indigenous homelands')return [];
  const existing=history.regionalNames[region];
  if(existing)return [existing];
  const id=regionalId(region);
  places[id]??={name:region,region,accuracy:'Regional context from the cited guide. No point or boundary has been inferred.'};
  return [id];
}
function publicSource(s,g){
  const parts=s.title.split(' · ');
  return {title:s.title,url:s.url,publisher:parts.length>1?parts[0]:'Atlas treaty source',detail:g.catalogueId||g.name};
}
function dateOrder(a,b){
  if(!a.date||!b.date)return Number(!a.date)-Number(!b.date);
  if(a.date.slice(0,7)===b.date.slice(0,7)&&a.stage&&b.stage&&(a.date.length===7||b.date.length===7))return 0;
  return a.date<b.date?-1:a.date>b.date?1:0;
}
export function compile(overrides={}) {
  const profiles=new Map(load('dist/data/profiles.json').filter(p=>!treatyRecords.has(p.slug)).map(p=>[p.slug,p.name]));
  const sources={...history.sources,...nez.sources,...flight.sources,...adhesions.sources,...oregon.sources,...west.sources,...kansas.sources,...nebraska.sources,...southDakota.sources,...northDakota.sources,...oklahoma.sources,...texas.sources,...alaska.sources,...minnesota.sources};
  const places=structuredClone({...history.places,...flight.places,...oregon.places,...west.places,...kansas.places,...nebraska.places,...southDakota.places,...northDakota.places,...oklahoma.places,...texas.places,...alaska.places,...minnesota.places}), treaties={},nations={},events=[],guideLinks={},reviews=[];
  for(const p of Object.values(places))if(Number.isFinite(p.lon)&&!p.date)Object.assign(p,{
    date:p.source==='census'?'2024':review,method:p.source==='census'?'Rounded Gazetteer reference point':'Atlas archipelago label point',
    attribution:sources[p.source].publisher,reuse:'Public domain'});
  const modern=load('data/map-regions.geojson');
  const markers=new Map(modern.features.map(f=>[f.id,f.properties]));
  const special=structuredClone([...nez.events,...flight.events,...history.extra,...oregon.events,...west.events,...kansas.events,...nebraska.events,...southDakota.events,...northDakota.events,...oklahoma.events,...texas.events,...alaska.events,...minnesota.events]);
  const main=new Map(special.map(e=>[e.id,e]));
  const addGuide=(slug,id)=>{(guideLinks[slug]??=[]).push(id)};
  // Keep distinct records sharing a date. Only verified duplicate transcriptions are aliases.
  for(const g of guides){
    const id=g.slug,target=history.aliases[id]||id;
    addGuide('treaties/'+id,target);
    for(const x of g.records)addGuide('treaties/records/'+x,target);
    if(id!==target)continue;
    const refs=references[id]||{};
    const links={};
    for(const [field,role] of [['context','Related historical context'],['communities','Connected community'],['parties','People or nation identified in the guide']]){
      for(const p of refs[field]||[])links[p]=role;
    }
    const ids=g.sources.map((s,i)=>{
      const k=id+':'+(i+1);
      sources[k]=publicSource(s,g);
      return k;
    });
    const scan=(visuals.placements[id]||[]).map(v=>scans.get(v.id)).find(Boolean);
    const t=treaties[id]={name:g.name,guides:[id],parties:g.parties,region:g.region,links,note:refs.note,
      jurisdiction:jurisdiction(g),sources:ids,summary:g.summary,documentType:g.documentType||'Treaty guide',
      articles:nez.articles[id]||(g.terms||[]).map((term,j)=>({label:term.text.match(/^Article [\dIVXLCDM]+/i)?.[0]||'Term '+(j+1),text:term.text,sources:term.citations.map(x=>ids[x-1])})),
      scan,visual:contextPicture(id), ...(id===series?{series:true}:{})};
    if(id===series)continue;
    if(id.endsWith('-22904')) {
      t.note='This record prints an amended version of the February 7 agreement. The date identifies the underlying agreement. The timing of this amendment and the result of the required vote remain unverified here.';
      t.name+=' · Amended text';

    }
    if(id.endsWith('-22722'))t.name+=' · Negotiated text';
    if(id==='ca-surrenders-479'){
      t.note='The guide uses the affidavit date. See the signed instrument and the conflicting registration entry below.';
      reviews.push([id,'The printed registration precedes the signatures. Check Liber 175, folio 194.']);
    }
    if(main.has(id))continue;
    const place=history.specific[id]||history.regionalNames[g.region];
    const venueInLocations=id==='us-agreement-with-the-delawares-and-wyandot-1843-1048';
    const where=place?[place]:extraCouncils[id]||venueInLocations?[]:placeReference(g.region,places);
    const dates=id.endsWith('-22904')?{date:null,dateNote:'Amendment date unverified'}:parseDate(g.date);
    const type=!dates.date?'Undated record':g.date.startsWith('Effective')?'Effective date':g.date.startsWith('Signed')?'Signing':g.documentType||'Agreement';
    const action={id,title:t.name,type,...dates,description:g.summary,places:where,actors:[g.parties],sources:ids.slice(0,Math.min(2,ids.length)),nations:Object.keys(links),treaties:{[id]:dates.date?'Treaty action — '+type+' as dated in the linked record.':t.note||'Tradition — The Onondaga Nation recounts this relationship. Its traditional dating is kept outside the dated sequence.'}};
    if(!dates.date)reviews.push([id,dates.dateNote]);
    if(id.startsWith('us-treaty-with-the-makah-')||['22528','22529','22246'].includes(g.catalogueId?.split(' · ').at(-1))){
      action.sources=ids;
      action.reviewedAt='2026-12-19';
    }
    if(id==='us-treaty-with-the-creeks-1854-0647'){
      action.treaties['us-treaty-with-the-creeks-1838-0524']='Amendment — The Washington supplement replaced Articles III and IV of the Fort Gibson treaty.';
    }
    if(id==='us-treaty-with-the-creeks-1838-0524'){
      action.treaties['us-treaty-with-the-creeks-1854-0647']='Background — The original Fort Gibson treaty established the fund addressed by the supplement.';
    }
    const relatedCouncil=medicineLodgeLinks[id];
    if(relatedCouncil) Object.assign(action.treaties,relatedCouncil);
    if(g.date.includes('adhesion'))action.dateNote=g.date;
    if(adhesions.mainDates?.[id])Object.assign(action,adhesions.mainDates[id]);
    if(id===history.mining){
      action.description='The April text proposed shared mining access in part of the reservation while reserving root grounds and agricultural tracts for Nimiipuu use. Article 2 limited residence to the south. The text alone does not establish that miners honored those conditions.';
      action.treaties['nez-perce-1855']='Later negotiations — The proposal concerned access within the reservation described in 1855.';
      action.treaties['nez-perce-1863']='Background — Mining access was contested before the Lapwai council.';
    }
    if(id===history.allotment){
      action.description='Article I concerned unallotted lands inside the reservation. The agreement listed tracts to be retained. The agreement, congressional confirmation and the later opening of land to settlers occurred on different dates.';
      action.treaties['nez-perce-1863']='Later land policy — Allotment changed control of land inside the smaller reservation.';
    }
    if(id===rideau)action.description='The 1822 Rideau instrument followed a provisional agreement in 1819. Ontario identifies the later tract as 27¼.';
    if(id.endsWith('-22904'))action.description=t.note;
    events.push(action);
    const later=(date,type,description,relation)=>events.push({id:id+'-'+key(type),title:type+' · '+t.name,date,type,description,actors:[],places:[],...(where.length?{contextPlaces:[...where]}:{}),sources:action.sources,nations:action.nations,treaties:{[id]:relation}});
    if(g.date.includes('effective ')||g.date.includes('took effect')){
      const date=parseDate(g.date.split(/effective |took effect /)[1]).date;
      later(date,'Effective date',g.summary,'Implementation — The guide distinguishes the start of the agreement’s operation from its signing.');
    }
    if(g.date.includes('January 25, 1856'))later('1856-01-25','Second council date','The printed treaty of Olympia gives a second date for the same agreement.','Treaty action — Both dates appear in the record.');
    // Only the Atlas's explicit controlled phrases, never years found in prose.
    for(const [,kind,when] of g.context.matchAll(/records (ratification|registration|proclamation) on ([A-Z][a-z]+ \d{1,2}, \d{4})/g)){
      const {date}=parseDate(when);
      if(date<action.date){reviews.push([id,'Check earlier '+kind+' date in source']);continue}
      const [type,description]={
        ratification:['Ratification record','The printed edition labels this step “ratification.” The date can refer to Senate action. Separate presidential approval requires its own evidence.'],
        proclamation:['Proclamation','The printed record dates the public proclamation to '+when+'. This date belongs to the proclamation and does not establish when individual promises were carried out.'],
        registration:['Registration','The register recorded the instrument on '+when+'. Registration documents an administrative step. It does not by itself show the date of a sale or payment.']
      }[kind];
      later(date,type,description,'Later official action — '+(g.context.match(/\d+ Stat\. \d+/)?.[0]||g.catalogueId||g.name)+'.');
    }
  }
  for(const [alias,canonical] of Object.entries(history.aliases)){
    const t=treaties[canonical],g=guides.find(q=>q.slug===alias);
    t.guides.push(alias);
    sources[alias+':1']=publicSource(g.sources[0],g);
    t.sources.push(alias+':1');
    t.note='Both catalogue entries reproduce the May 14 proposal and point to the same Kappler scan, item 29739. The separate agreement of June 12 has its own timeline.';
  }
  function child(parent,id,name,parties,slugs,sourceIds,summary,kind){
    const p=treaties[parent];
    treaties[id]={name,parent,parties,region:p.region,jurisdiction:p.jurisdiction,links:Object.fromEntries(slugs.map(s=>[s,'Connected community'])),guides:p.guides,sources:sourceIds,summary,documentType:kind,articles:[]};
    for(const [path,list] of Object.entries(guideLinks))if(list.includes(parent))addGuide(path,id);
  }
  for(const [suffix,date,delegation] of history.peaceSeries){
    const id='peace-'+suffix+'-'+date.slice(0,4),first=suffix==='wolastoqiyik-peskotomuhkati';
    const parties=delegation+(first?'':' Mi’kmaw')+' representatives and the British Crown';
    const n=first?['wolastoqiyik','passamaquoddy']:['mikmaq'];
    const sources=['peace',...(suffix==='lahave'?[series+':1']:[]),series+':4'];
    const title='Peace and Friendship · '+delegation+' ('+date.slice(0,4)+')';
    const description=first?'The Halifax agreement reaffirmed the earlier agreements of 1726 and 1749. It became a basis for negotiations with Mi’kmaw communities.':'The '+delegation+' delegation made a separate agreement with the British Crown. The negotiations concerned peace and trade. This series did not provide for a general surrender of Mi’kmaw land.';
    child(series,id,title,parties,n,sources,description,'Peace and friendship');
    events.push({id,title,date,type:'Peace and friendship',actors:[parties],nations:n,places:placeReference(treaties[series].region,places),sources,description,treaties:{[id]:'Treaty action — '+delegation+' agreement.',[series]:'One of the separate agreements in the 1760–61 series.'}});
  }
  const provisional='rideau-provisional-1819',r=treaties[rideau];
  child(rideau,provisional,'Provisional Rideau agreement (1819)',r.parties,Object.keys(r.links),r.sources,r.summary,'Provisional agreement');
  events.push({id:provisional,title:treaties[provisional].name,date:'1819',type:'Provisional agreement',actors:[r.parties],nations:Object.keys(r.links),places:placeReference(r.region,places),sources:r.sources,description:r.summary,treaties:{[provisional]:'Provisional arrangement — Treaty 27 in the federal transcript.',[rideau]:'Background — This provisional instrument preceded the 1822 agreement.'}});
  for(const e of adhesions.events){
    if(e.id!==e.adhesion)continue;
    child(Object.keys(e.treaties)[0],e.id,e.title,e.actors.join(', '),e.nations,e.sources,e.description,'Adhesion');
  }
  for(const e of structuredClone(adhesions.events)) if(!e.adhesion)special.push(e);else special.push({...e,treaties:{...e.treaties,[e.adhesion]:e.type+' — '+e.title}});
  events.push(...special);
  for(const [id,{contextPlaces, sources:refs, relatedTreaties, ...correction}] of regionalCorrections){
    const event=events.find(e=>e.id===id);
    assert(event,'Unknown regional event '+id);
    Object.assign(event,correction,{sources:uniq([...event.sources,...refs])});
    if(relatedTreaties)Object.assign(event.treaties,relatedTreaties);
    if(contextPlaces.length){
      event.contextPlaces=uniq([...(event.contextPlaces||[]),...contextPlaces]);
      for(const action of events.filter(e=>e.treaties[id]&&['Ratification record','Proclamation'].includes(e.type))){
        action.contextPlaces=uniq([...(action.contextPlaces||[]),...contextPlaces]);
        action.sources=uniq([...action.sources,...refs]);
      }
    }
  }
  for(const e of events){
    if(overrides[e.id])Object.assign(e,overrides[e.id]);
    const visual=eventPicture(e.id,e.image);
    delete e.image;
    if(visual)e.visual=visual;
    const t=treaties[e.id]||treaties[Object.keys(e.treaties)[0]];
    e.nations=uniq([...(e.nations||[]),...Object.keys(treaties[e.id]?.links||{})]);
    e.region??=t?.region||places[e.places[0]]?.region||'North America';
    e.jurisdiction??=e.nations.includes('nez-perce-nimiipuu')?'Nimiipuu history · '+e.region:t?.jurisdiction||e.region;
    e.precision=({4:'year',7:'month',10:'day'})[e.date?.length]||'undated';
    e.status=e.date?'Source-linked':'Uncertain dating';
    e.reviewedAt??=review;
    e.actors??=[];
    e.url='/timeline/'+(treaties[e.id]?'treaties/':'events/')+e.id+'/';
    for(const id of e.nations){
      assert(profiles.has(id),'Unknown profile '+id);
      nations[id]??={name:profiles.get(id)};
    }
    if(treaties[e.id]&&(main.has(e.id)||regionalCorrections.some(([id,c])=>id===e.id&&c.description)))treaties[e.id].summary=e.description;
  }
  nations['nez-perce-nimiipuu'].overview={
    title:'Nimiipuu homelands and government',
    text:'Families followed fish, game and trade routes across the Columbia Plateau and east of the mountains. Councils advised leaders chosen for particular skills, including fishing and hunting. The Tribe describes the reservation as one part of a much wider homeland. Fishing places beyond it remain important under the treaties. Alongside its work for salmon and treaty rights, the Tribe supports learners of Nimipuutímt.',
    sources:['np-history','np-government']
  };
  const commission=events.find(e=>e.id==='nez-critfc-founding');
  commission.sources.push('or-zone');
  commission.reviewedAt='2026-12-19';
  commission.nations.push('columbia-river-intertribal-fish-commission');
  for(const [id,date] of [['nunavik-inuit-2006','2006-12-01'],['nunavik-inuit-2006-effective-date','2008-07-10']]){
    Object.assign(events.find(e=>e.id===id),{date,precision:'day'});
  }
  events.sort(dateOrder);
  for(const [id,k] of Object.entries({...councilPlaces,...councilRegions})){
    const mainEvent=events.find(e=>e.id===id);
    assert(places[k]&&mainEvent&&!mainEvent.places.length,id);
    mainEvent.places=[k];
  }
  // These cases concern a jurisdiction or fishery, not a claimed meeting venue.
  const contexts={
    'nez-state-v-arthur':{name:'Idaho',region:'Idaho',regionIds:['US-ID'],source:'np-arthur',accuracy:'State v. Arthur concerned a treaty hunting right in Idaho. No hunting site is marked.'},
    'nez-critfc-founding':{name:'Columbia River fisheries',region:'Columbia River basin',regionIds:['US-OR','US-WA'],source:'np-fish',accuracy:'The river identifies the fishery discussed by the commission. Its founding meeting is not located here.'}
  };
  events.find(e=>e.id==='simon-1985').places=['region-nova-scotia'];
  // A shared place can have several independent instruments and citations.
  for(const [id,reference] of Object.entries({...adhesionPlaces,...extraCouncils,...contexts})){
    const e=events.find(event=>event.id===id);
    assert(e&&!e.places.length&&e.sources.includes(reference.source),id);
    const k=(contexts[id]?'context-':'meeting-')+key(reference.name+' '+reference.region);
    const {name,region,regionIds,source,accuracy}=reference;
    if(name==='Fort Leavenworth'&&region==='Kansas'){
      e.places=['fort-leavenworth'];
      e.placeNote=accuracy;
      continue;
    }
    const place=places[k]??={name,region,regionIds,source,additionalSources:[],
      accuracy:regionIds?'':contexts[id]?accuracy:'Historical place name only. The evidence does not establish a modern boundary.'};
    assert(place.name===name&&place.region===region,k);
    assert.deepEqual(place.regionIds,regionIds,k);
    if(place.source!==source&&!place.additionalSources.includes(source))place.additionalSources.push(source);
    e.places=[k];
    e.placeNote=accuracy;
  }
  addLocations(events,places,sources);
  const fishery=places['context-columbia-river-fisheries-columbia-river-basin'];
  fishery.additionalSources.push('or-zone');
  fishery.accuracy=commission.placeNote+' The commission describes a treaty fishery on the Oregon and Washington border. ';
  const evidencedPlaces=[...oregon.events,...west.events,...kansas.events,...nebraska.events,...southDakota.events,...northDakota.events,...oklahoma.events,...texas.events,...alaska.events,...minnesota.events,
    ...events.filter(e=>regionalCorrections.some(([id])=>id===e.id))];
  for(const record of evidencedPlaces){
    for(const id of new Set([...record.places,...(record.contextPlaces||[])])){
      const p=places[id];
      p.additionalSources=uniq([...(p.additionalSources||[]),...record.sources]).filter(k=>k!==p.source);
    }
  }
  for(const id of [kiowaComanche,plainsApache,cheyenneArapaho]){
    const event=events.find(e=>e.id===id);
    for(const other of events.filter(e=>e.treaties[id]&&['Ratification record','Proclamation'].includes(e.type))){
      other.sources=[...new Set([...other.sources,...treaties[id].sources.slice(1)])];
      other.contextPlaces=[...event.places];
    }
  }
  const areas=resolveRegions(places,modern);
  for(const id of Object.keys(places))if(!events.some(e=>e.places.includes(id)||e.contextPlaces?.includes(id)))delete places[id];
  for(const [id,p] of Object.entries(places)){
    const codes=areas[id]||p.regionIds;
    if(!codes)continue;
    const names=codes.map(code=>markers.get(code).name);
    const note=regionNotes[id]||'';
    const detail=p.regionIds&&p.accuracy?p.accuracy.trim()+' ':'';
    Object.assign(p,{regionIds:codes,regionNames:names,source:p.source||'natural',date:review,
      method:'Modern regional reference using Atlas administrative outlines',
      accuracy:detail+'Present-day reference only · '+names.join(', ')+'. Shading can cover a wider or smaller area than the historical account. '+note,
      attribution:'Made with Natural Earth.',reuse:'Public domain.'});
    if(regionEvidence[id])p.evidenceUrl=regionEvidence[id];
    if(history.regionalMarkers[id])p.code=history.regionalMarkers[id];
  }
  // Distinguish same-name index entries without breaking either permanent URL.
  places['region-vincennes'].name='Vincennes area, Indiana';
  for(const p of Object.values(places))if(p.name==='Sac and Fox Agency')p.name+=', '+p.region;
  places['region-creek-agency'].accuracy='The editions use the same agency name for two different periods. This shared heading does not establish a single site.';
  places.kooskia.accuracy+=' The town marker falls close to the generalized edge of the 1863 outline. Looking Glass’s village was on the reservation. The marker does not locate it.';
  const summary={guides:guides.length,records:load('data/treaty-records.json').length,agreements:Object.values(treaties).filter(t=>!t.series).length,aliases:history.aliases,events:events.length,dated:events.filter(e=>e.date).length,nations:Object.keys(nations).length,places:Object.keys(places).length,reviews};
  return {db:{events,treaties,nations,places,sources,scenes,illustrations,relatedPeople,relatedStudies,routes:flight.routes,summary},guideLinks};
}
