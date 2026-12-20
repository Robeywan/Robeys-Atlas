// Pure, shared HTML rendering. All interpolated public text is escaped.
export const pageSize=15;
export const pagePath=(base,number)=>number===1?base:base+'page/'+number+'/';
export const pageLabel=(number,total)=>'Page '+number+' of '+Math.ceil(total/pageSize);
export const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const link=(href,name)=>'<a href="'+esc(href)+'">'+esc(name)+'</a>';
export const path=(group,id='')=>'/timeline/'+group+'/'+(id?id+'/':'');
const date=d=>!d?'Date unresolved':d.length===4?d:new Date(d+(d.length===7?'-01':'')+'T00:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',year:'numeric',month:'long',...(d.length===10?{day:'numeric'}:{})});
export const label=e=>date(e.date)+(e.end?' – '+date(e.end):'');
const time=d=>d?'<time datetime="'+d+'">'+date(d)+'</time>':'Date unresolved';
export const stamp=e=>time(e.date)+(e.end?' – '+time(e.end):'');
export const sortNames=group=>Object.keys(group).sort((a,b)=>group[a].name.localeCompare(group[b].name,'en',{numeric:true}));
export const connections=(db,group,ids)=>ids.map(id=>link(path(group,id),db[group][id].name)).join(' · ');
export const read=t=>t.guides.map((id,i)=>link('/treaties/'+id+'/',i?'Other catalogue entry':t.parent?'Read treaty in parent guide':'Read treaty')).join(' · ');
export const evidence=(db,ids)=>'<ol class="tl-notes">'+[...new Set(ids)].map(id=>{
  const v=db.sources[id];
  if(!v)throw Error('Missing source '+id);
  return '<li>'+(v.publisher&& !v.title.startsWith(v.publisher)?esc(v.publisher)+'. ':'')+'“'+link(v.url,v.title)+'.” '+esc(v.detail)+'</li>';
}).join('')+'</ol>';
function imageLink(i){
  const local='/'+esc(i.asset);
  return i.fullUrl?'<a href="'+esc(i.fullUrl)+'" data-atlas-preview="'+local+'">':'<a href="'+local+'">';
}
function imagePreviewLink(i){
  return i.fullUrl?'<noscript>'+link('/'+i.asset,'View the local image preview')+'</noscript>':'';
}
export function scan(t){
  const s=t.scan;
  return s?'<figure>'+imageLink(s)+'<img alt="'+esc(s.alt)+'" width="'+s.width+'" height="'+s.height+'" loading="lazy" src="/'+esc(s.asset)+'"></a>'+imagePreviewLink(s)+'<figcaption>'+esc(s.caption)+' '+link(s.sourceUrl,s.credit)+' · '+link(s.rightsUrl,s.rightsLabel)+'</figcaption></figure>':'';
}
export function articles(db,t){
  if(!t.articles.length)return '';
  return '<h3>Terms in plain language</h3><p>Atlas summaries. Follow the references for the original wording.</p><ol class="tl-articles">'+t.articles.map(a=>'<li><strong>'+esc([a.label,a.title].filter(Boolean).join(' · '))+'</strong><p>'+esc(a.text)+'</p>'+a.sources.map((id,i)=>link(db.sources[id].url,a.label+' · source '+(i+1))).join(' · ')+'</li>').join('')+'</ol>';
}
export function relations(db,e,scope){
  const ids=Object.keys(e.treaties).filter(id=>id!==scope);
  return (e.actors.length?'<p><b>Participants</b> · '+esc(e.actors.join(', '))+'</p>':'')+
    (e.places.length?'<p><b>Places and regions</b> · '+connections(db,'places',e.places)+'</p>':'')+
    (e.contextPlaces?.length?'<p><b>Related places and regions</b> · '+connections(db,'places',e.contextPlaces)+'</p>':'')+
    (e.nations.length?'<p><b>Related profiles</b> · '+connections(db,'nations',e.nations)+'</p>':'')+
    (e.people?.length?'<p><b>Related people</b> · '+e.people.map(id=>link('/famous-people/'+id+'/',db.relatedPeople[id])).join(' · ')+'</p>':'')+
    (e.studies?.length?'<p><b>Study guides</b> · '+e.studies.map(id=>link('/studies/'+id+'/',db.relatedStudies[id])).join(' · ')+'</p>':'')+
    ids.map(id=>'<p>'+connections(db,'treaties',[id])+' · '+esc(e.treaties[id])+'</p>').join('');
}
export function entry(db,e,scope='',primary=false){
  const tag=primary?'h2':'h3';
  const role=scope.nation&&db.treaties[e.id]?.links[scope.nation];
  return '<li id="event-'+e.id+'"><div class="tl-date">'+stamp(e)+'</div><div><'+tag+'>'+(primary?esc(e.title):link(e.url,e.title))+'</'+tag+'>'+
    (e.dateNote?'<p>'+esc(e.dateNote)+'</p>':'')+'<p>'+esc(e.description)+'</p>'+
    (e.placeNote?'<p>'+esc(e.placeNote)+'</p>':'')+
    (scope.place&&e.contextPlaces?.includes(scope.place)||scope.regionalPlaces&&e.contextPlaces?.some(k=>scope.regionalPlaces.has(k))&&!e.places.some(k=>scope.regionalPlaces.has(k))?'<p class="tl-context">This event is linked through its geographic context.</p>':'')+
    (scope.treaty?'<p class="tl-context">'+esc(e.treaties[scope.treaty])+'</p>':role?'<p class="tl-context">'+esc(role)+'</p>':'')+
    (primary?relations(db,e,scope.treaty)+'<p>'+esc(e.type)+' · '+esc(e.jurisdiction)+' · '+esc(e.status)+' · Reviewed '+time(e.reviewedAt)+'</p>':'')+'</div></li>';
}
export const comparison='The 1855 treaty reserved a large area that included Wallowa country. The 1863 description enclosed a much smaller area in Idaho. Wallowa leaders contested the authority of the signers. Article VIII preserved earlier provisions that the new treaty did not change, including rights beyond the reservation. Neither outline marks the limits of Nimiipuu life or private ownership. The dates identify signatures. Federal proclamations followed in 1859 and 1867.';
export const example='/timeline/treaties/nez-perce-1863/';

export const mapNote='<p class="tl-context">The overlays follow Royce’s 1899 federal atlas. The northwest edge in 1855 and the Clearwater bend in 1863 differ from the '+link('https://www.epa.gov/system/files/documents/2024-04/nez-perce-tribe-pcap.pdf#page=7','Nez Perce Tribe’s map (PDF, p. 7)')+'. '+link('/timeline/reservations/2445r/','See the separate 2024 reference map')+'.</p>';
export function picture(db,p){
 const i=p&&db.illustrations[p.image];
 return i?'<figure class="tl-evidence">'+imageLink(i)+'<img src="/'+esc(i.asset)+'" alt="'+esc(i.alt)+'" loading="lazy"></a>'+imagePreviewLink(i)+'<figcaption>'+esc(p.caption||i.caption)+' '+link(i.sourceUrl,i.credit)+' · '+link(i.rightsUrl,i.rightsLabel)+'</figcaption></figure>':'';
}
export const locations=e=>[...e.places,...(e.contextPlaces||[])];
export function areaNote(db,e){
 const regions=[...new Set(locations(e).flatMap(id=>db.places[id].regionNames||[]))];
 if(!regions.length)return '';
 return '<p class="tl-context"><strong>Modern geographic reference</strong> · '+esc(regions.join(', '))+'. '+(e.contextPlaces?.length?'The record identifies these places for context. ':'')+'Shading gives regional context only. It does not mark a meeting site, homeland or treaty boundary.</p>';
}
