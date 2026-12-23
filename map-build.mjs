import {oklahomaCollection} from './oklahoma-collection.mjs';
import {texasCollection} from './texas-collection.mjs';
import {alaskaCollection} from './alaska-collection.mjs';
import {minnesotaCollection} from './minnesota-collection.mjs';
import {northDakotaCollection} from './north-dakota-collection.mjs';
import {southDakotaCollection} from './south-dakota-collection.mjs';
import {nebraskaCollection} from './nebraska-collection.mjs';
import {kansasCollection} from './kansas-collection.mjs';
import {washingtonCollection} from './washington-collection.mjs';
import {oregonCollection} from './oregon-collection.mjs';
import {californiaCollection} from './california-collection.mjs';
import {nevadaCollection} from './nevada-collection.mjs';
import {utahCollection} from './utah-collection.mjs';
import {arizonaCollection} from './arizona-collection.mjs';
import {newMexicoCollection} from './new-mexico-collection.mjs';
import {coloradoCollection} from './colorado-collection.mjs';
import {wyomingCollection} from './wyoming-collection.mjs';
import {montanaCollection} from './montana-collection.mjs';
import {idahoCollection} from './idaho-collection.mjs';
import fs from 'node:fs';
import {resolveMapConnections,latestConnectionReviewAt} from './map-connections.mjs';

// Region outlines are modern navigation aids, never Indigenous territory shapes.
export function buildMap({cwd,profiles,e,document,write,directoryDesigns,studyGuides=[],famousPeople,treatyCollection}) {
  const boundaries=JSON.parse(fs.readFileSync(cwd+'/data/map-regions.geojson','utf8'));
  const index=JSON.parse(fs.readFileSync(cwd+'/data/region-associations.json','utf8'));
  const gaps=JSON.parse(fs.readFileSync(cwd+'/data/map-connection-gaps.json','utf8'));
  const norm=v=>v.toLowerCase().replace(/[^a-z0-9]+/g,'-');
  const regions=boundaries.features.map(f=>({...f.properties,id:f.id||f.properties.code,name:(f.id||f.properties.code)==='US-DC'?'District of Columbia':f.properties.name,key:norm(f.id||f.properties.code),feature:f})).sort((a,b)=>a.group.localeCompare(b.group)||a.name.localeCompare(b.name));
  const byId=new Map(regions.map(r=>[r.id,r]));
  const explicitlyRegionalGuides=new Map();
  for (const guide of studyGuides) {
    for (const id of guide.regionIds || []) {
      if (!byId.has(id)) throw Error('Unknown study guide region '+id);
      if (!explicitlyRegionalGuides.has(id)) explicitlyRegionalGuides.set(id,[]);
      explicitlyRegionalGuides.get(id).push({href:'studies/'+guide.route+'/',title:guide.title});
    }
  }
  const {associations,gapBySlug}=resolveMapConnections({profiles,regions,index,gaps});
  // Curated regions show source counts and credit each available picture.
  const directoryNames = (index.directoryRegionIds || []).map(id => {
    const region = byId.get(id);
    if (!region) throw Error("Unknown directory region " + id);
    region.showCards = true;
    return region.name;
  });
  const curatedDirectoryNames = new Set(directoryNames);
  const guideConnections=new Map();
  const profileProgress=profiles.map(p=>{
    const connections=associations.filter(a=>a.profile.slug===p.slug);
    const forGuide=connections.filter(a=>a.showSourcesInGuide===true);
    if(forGuide.length)guideConnections.set(p.slug,forGuide);
    p.mapRegions=[...new Set(connections.map(a=>a.regionId))].map(id=>({id,name:byId.get(id).name,key:byId.get(id).key})).sort((a,b)=>a.name.localeCompare(b.name));
    // Curated filters follow explicit map connections even when a general search group has the same name.
    p.regionGroups = p.regionGroups.filter(name => !curatedDirectoryNames.has(name));
    for (const region of p.mapRegions) {
      if (byId.get(region.id).showCards && !p.regionGroups.includes(region.name)) p.regionGroups.push(region.name);
    }
    return {originalId:p.originalId||null,name:p.name,slug:p.slug,regions:p.mapRegions,status:p.mapRegions.length?'Has sourced regional connection':'Awaiting regional evidence',connectionRecords:connections.length,coverageNote:'A regional connection is not a complete homeland or population account. Directory names may overlap.',reviewedAt:latestConnectionReviewAt(connections),...(gapBySlug.has(p.slug)?{regionalConnectionGap:gapBySlug.get(p.slug).reason}:{})};
  });
  for(const r of regions){
    const grouped=new Map();
    for(const a of associations.filter(a=>a.regionId===r.id)){
      if(!grouped.has(a.profile.slug))grouped.set(a.profile.slug,{profile:a.profile,connections:[]});
      grouped.get(a.profile.slug).connections.push(a);
    }
    r.items=[...grouped.values()].sort((a,b)=>a.profile.name.localeCompare(b.profile.name));
  }
  const note='These are starting lists, not a complete census. Modern borders help you navigate; they are not Indigenous homeland boundaries. A connection may be historical or present-day and does not imply presence throughout a region.';
  const label=type=>({'present-community':'Present community connection','language-community':'Language community connection','historical-origin':'Historical origin','historical-homeland':'Historical homeland connection','historical-presence':'Historical connection','historical-name-use':'Historical name use','documented-place-name':'Documented place name'}[type]||type.replaceAll('-',' '));
  const nameOnlyTypes=new Set(['historical-name-use','documented-place-name']);

  const profileSources=p=>{
    const connections=guideConnections.get(p.slug);
    if(!connections?.length)return '';
    const items=connections.map(a=>{
      const region=byId.get(a.regionId);
      const urls=[...new Set([a.sourceUrl,...(a.supportingSourceUrls||[])])];
      const links=urls.map(url=>{
        const title=url===a.sourceUrl&&a.sourceTitle
          ||p.sources.find(source=>source.url===url)?.title
          ||'Supporting source from '+new URL(url).hostname.replace(/^www\./,'');
        return `<li><a href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(title)}</a></li>`;
      });
      return `<li><h3><a href="../../index.html?place=${e(region.id)}#map">${e(region.name)}</a> · ${e(label(a.associationType))}</h3><p>${e(a.evidenceNote)}</p><ul>${links.join('')}</ul></li>`;
    });
    return `<section id="regional-sources"><h2>Sources for map connections</h2><ul>${items.join('')}</ul></section>`;
  };
  const evidence=a=>`<div class="map-evidence-item"><strong>${e(label(a.associationType))}</strong><p>${e(a.evidenceNote)}</p><p>${e(a.period||'Period described in the linked source')}. Reviewed ${e(a.reviewDate||index.reviewedAt)}.</p><a href="${e(a.sourceUrl)}" target="_blank" rel="noopener noreferrer">Read the supporting source ↗</a>${(a.supportingSourceUrls||[]).map((url,i)=>` · <a href="${e(url)}" target="_blank" rel="noopener noreferrer">Supporting source ${i+1} ↗</a>`).join('')}</div>`;
  function resultLink(region, profile, base, record=false) {
    const href = base + (record ? 'treaties/records/' : 'nations/') + profile.slug + '/';
    const name = e(profile.name);
    const arrow = '<span aria-hidden="true">↗</span>';
    if (!region.showCards) return `<a href="${href}"><span>${name}</span>${arrow}</a>`;
    const card = directoryDesigns.bySlug.get(profile.slug);
    const count = profile.sources.length;
    if (!count) throw Error('Missing sources for ' + profile.name);
    if (card?.image && (!card.credit || !card.source || !card.rightsUrl)) {
      throw Error('Missing directory image credit for ' + profile.name);
    }
    const sourceCount = count + (count === 1 ? ' source' : ' sources');
    const caption = sourceCount + (card?.image ? ' · Image credits in profile' : '');
    const image = card?.image ? `<img loading="lazy" decoding="async" width="64" height="54" src="${base}${e(card.image)}" alt="">` : '';
    return `<a href="${href}" class="map-card-link">${image}<span>${name}<small>${caption}</small></span>${arrow}</a>`;
  }
  function directoryLink(region,base) {
    return `<a class="map-directory-link" href="${base}index.html?region=${encodeURIComponent(region.name)}#directory">View ${e(region.name)} directory cards →</a>`;
  }
  const collections=new Map([['US-ID',idahoCollection],['US-MT',montanaCollection],['US-WY',wyomingCollection],['US-CO',coloradoCollection],['US-NM',newMexicoCollection],['US-AZ',arizonaCollection],['US-UT',utahCollection],['US-NV',nevadaCollection],['US-CA',californiaCollection],['US-OR',oregonCollection],['US-WA',washingtonCollection],['US-KS',kansasCollection],['US-NE',nebraskaCollection],['US-SD',southDakotaCollection],['US-ND',northDakotaCollection],['US-OK',oklahomaCollection],['US-TX',texasCollection],['US-MN',minnesotaCollection],['US-AK',alaskaCollection]].map(([id,build])=>
    [id,build({region:byId.get(id),cwd,famousPeople,treatyCollection,studyGuides,e})]));
  const guidesByRegion=new Map(regions.map(r=>[r.id,collections.get(r.id)?.studies || explicitlyRegionalGuides.get(r.id) || []]));
  const guideRegionsByRoute=new Map(studyGuides.map(guide=>[guide.route,[]]));
  for (const {id,name,key} of regions) {
    for (const {href} of guidesByRegion.get(id)) {
      const route=href.split('/')[1];
      guideRegionsByRoute.get(route).push({id,name,key});
    }
  }
  const researchLinks=(r,base)=>{
    const links=[
      `<a class="map-directory-link" href="${base}timeline/regions/${r.key}/">${e(r.name)} Timeline</a>`,
      `<a class="map-directory-link" href="${base}timeline/?area=${e(r.id)}#tl-app">Timeline map</a>`
    ];
    if (guidesByRegion.get(r.id).length) {
      const href=(base?'':'regions/'+r.key+'/')+'#regional-study-guides';
      links.push(`<a class="map-directory-link" href="${href}">${e(r.name)} Study Guides</a>`);
    }
    return `<nav class="region-chronology" aria-label="Regional research">${links.join(' <span aria-hidden="true">·</span> ')}</nav>`;
  };
  function results(r,base=''){
    const navigation=base?'':researchLinks(r,base);
    const profileRow=(a,group,record)=>`<li>${resultLink(r,a.profile,base,record)}<span class="map-association">${group?`<strong>${group}</strong> · `:''}${[...new Set(a.connections.map(c=>label(c.associationType)))].map(e).join(' · ')}</span><details class="map-evidence"><summary>Connection &amp; source</summary>${a.connections.map(evidence).join('')}</details></li>`;
    if(collections.has(r.id)) return collections.get(r.id).render(base,profileRow).replace('</h3>',()=>'</h3>'+navigation);
    return `<div class="map-result-heading"><span class="eyebrow">Explore a place</span><h3>${e(r.name)}</h3>${navigation}<p>${r.items.length?`${r.items.length} directory ${r.items.length===1?'entry':'entries'} · Research in progress`:'Regional research is still being assembled.'}</p>${r.showCards?directoryLink(r,base):''}</div>${r.items.length?`<ul class="map-nations">${r.items.map(a=>profileRow(a)).join('')}</ul>`:'<p class="map-empty">No reviewed connections have been added here yet. This does not mean Indigenous peoples are absent. You can still explore the full directory while this regional index grows.</p>'}<p class="map-result-note">${e(note)} Directory names can overlap; the profiles explain their relationships.</p><a class="map-directory-link" href="${base}index.html#directory">Explore the full directory →</a>`;
  }
  // Spherical Albers equal-area projection, standard parallels 20° and 60° N.
  const rad=Math.PI/180,n=(Math.sin(20*rad)+Math.sin(60*rad))/2,C=Math.cos(20*rad)**2+2*n*Math.sin(20*rad),rho0=Math.sqrt(C-2*n*Math.sin(45*rad))/n;
  const project=([lon,lat])=>{if(lon>80)lon-=360;const rho=Math.sqrt(Math.max(0,C-2*n*Math.sin(lat*rad)))/n,t=n*(lon+100)*rad;return [rho*Math.sin(t),rho0-rho*Math.cos(t)];};
  const rings=f=>f.geometry.type==='Polygon'?f.geometry.coordinates:f.geometry.coordinates.flat();
  const points=regions.flatMap(r=>rings(r.feature).flatMap(ring=>ring.map(project)));
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const minX=xs.reduce((a,b)=>Math.min(a,b),Infinity),maxX=xs.reduce((a,b)=>Math.max(a,b),-Infinity),minY=ys.reduce((a,b)=>Math.min(a,b),Infinity),maxY=ys.reduce((a,b)=>Math.max(a,b),-Infinity),scale=Math.min(940/(maxX-minX),730/(maxY-minY));
  const xy=p=>{const [x,y]=project(p);return [30+(x-minX)*scale,30+(maxY-y)*scale];};
  const height=Math.ceil((maxY-minY)*scale+60);
  const paths=regions.map(r=>{
    const d=rings(r.feature).map(ring=>ring.map((p,i)=>{const [x,y]=xy(p);return (i?'L':'M')+x.toFixed(1)+','+y.toFixed(1);}).join('')+'Z').join('');
    const names=r.items.map(({profile,connections})=>{
      const type=connections[0].associationType;
      return nameOnlyTypes.has(type)&&connections.every(c=>c.associationType===type)
        ? profile.name+' ('+label(type).toLowerCase()+')'
        : profile.name;
    });
    const title=r.name+': '+(names.length?names.join(', '):'Regional connections awaiting review');
    // The outline is subpixel-sized at the full map scale on phones.
    let marker='';
    if(r.id==='BM'){
      const [cx,cy]=xy(r.label).map(coordinate=>coordinate.toFixed(1));
      marker=`<circle class="map-island-hit-area" cx="${cx}" cy="${cy}" r="44" aria-hidden="true"/><circle class="map-island-marker" cx="${cx}" cy="${cy}" r="1.2" aria-hidden="true"/>`;
    }
    return `<a href="regions/${r.key}/" class="${r.items.length?'has-results':'awaiting-results'}" data-map-region="${e(r.id)}"${r.group==='Caribbean'?' data-caribbean-region':''} aria-label="${e(r.name)} — ${collections.has(r.id)?collections.get(r.id).count+' regional entries':names.length+' directory '+(names.length===1?'entry':'entries')}"><path d="${d}" fill-rule="evenodd"/>${marker}<title>${e(title)}</title></a>`;
  }).join('');
  const lakes=JSON.parse(fs.readFileSync(cwd+'/data/map-lakes.geojson','utf8'));
  const lakePaths=lakes.features.map(f=>`<path class="map-lake" data-lake-name="${e(f.properties.name||'Unnamed lake')}" d="${rings(f).map(ring=>ring.map((p,i)=>{const [x,y]=xy(p);return (i?'L':'M')+x.toFixed(1)+','+y.toFixed(1);}).join('')+'Z').join('')}" fill-rule="evenodd"><title>${e(f.properties.name||'Lake')}</title></path>`).join('');
  const groups=[...new Set(regions.map(r=>r.group))];
  const options=groups.map(g=>`<optgroup label="${e(g)}">${regions.filter(r=>r.group===g).map(r=>`<option value="${e(r.id)}">${e(r.name)}</option>`).join('')}</optgroup>`).join('');
  const credits='<a href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noopener noreferrer">Outlines &amp; lakes: Natural Earth · public domain</a>. Generalized navigation map at 1:50 million, with three island outlines at 1:10 million. Lake shorelines are displayed separately from administrative boundaries.';
  const home=`<section id="map" class="atlas-map" aria-labelledby="map-title"><div class="map-layout"><div class="map-explore"><h2 id="map-title" class="map-inline-title">Who are the Indigenous peoples connected to your state, province, or country?</h2><div class="map-toolbar"><span>North America, Caribbean &amp; Hawaiʻi</span><div class="map-zoom"><button type="button" data-map-caribbean-zoom aria-label="Zoom to the Caribbean">Caribbean</button><button type="button" data-map-zoom="in" aria-label="Zoom in on map">+</button><button type="button" data-map-zoom="out" aria-label="Zoom out on map">−</button><button type="button" data-map-reset>Reset</button></div></div><div class="map-canvas"><svg id="region-map" tabindex="0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 ${height}" aria-labelledby="map-svg-title map-svg-desc"><title id="map-svg-title">Choose an Atlas region</title><desc id="map-svg-desc">Click a modern region for directory names. Hawaiʻi is included as a Pacific extension of this directory. Every region is also available in the selector and the all-regions list. Modern borders are navigation aids, not Indigenous homeland boundaries. Lake Superior, Michigan, Huron, Erie and Ontario, and other major lakes, are shown as water. Use the mouse wheel or pinch to zoom. Use the plus and minus keys to zoom, arrow keys to move, and zero to reset when the map is focused.</desc><g data-map-shapes>${paths}<g data-map-lakes aria-hidden="true">${lakePaths}</g></g></svg><div class="map-hover" hidden aria-hidden="true"></div></div><div class="map-legend"><span><i class="legend-ready" aria-hidden="true"></i>Names available</span><span><i class="legend-pending" aria-hidden="true"></i>Research pending</span></div><p class="map-instructions">Scroll up or pinch to zoom. Drag to move around. Select a region to explore.</p><p class="map-credit">${credits}</p></div><aside class="map-sidebar"><label for="map-region-select">Choose an Atlas region</label><select id="map-region-select"><option value="" disabled selected>Select a region…</option>${options}</select><p id="map-selection-status" class="map-sr-only" role="status" aria-live="polite"></p><div id="map-results" tabindex="-1" aria-label="Selected region directory entries"><div class="map-welcome"><h3>A place to begin.</h3><p>Click a region on the map or choose its name above. Each name opens an existing directory page and its reading sources.</p><p>Historical connections and present-day communities are labeled separately. The lists are growing with the research.</p></div></div><a class="map-all-regions" href="regions/">Browse every region as a list →</a><noscript><p>Use the map links or <a href="regions/">all-regions list</a> to open names and sources. JavaScript is optional.</p></noscript></aside></div>${regions.map(r=>`<template id="map-template-${e(r.id)}">${results(r)}</template>`).join('')}</section>`;
  for(const r of regions){
    const studyLinks=guidesByRegion.get(r.id).map(({href,title,note})=>
      `<li><a href="../../${e(href)}">${e(title)}</a>${note?` · ${e(note)}`:''}</li>`).join('');
    const studies=studyLinks?`<section class="prose" aria-labelledby="regional-study-guides"><h2 id="regional-study-guides" tabindex="-1">${e(r.name)} Study Guides</h2><ul>${studyLinks}</ul></section>`:'';
    const regionPage=document(r.name+' — Indigenous peoples',`Explore directory connections with ${r.name}, with supporting sources.`,`<main id="main" class="wrap"><section class="page-hero"><div class="eyebrow">Places in the Atlas</div><h1>${e(r.name)}</h1><p>${collections.has(r.id)?'Explore Directory profiles, Famous People, Treaties, Historical Maps and Study Guides connected to '+e(r.name)+'.':'Follow the names into the directory. These regional connections are a starting point for learning.'}</p><a href="../../index.html${['US-MT','US-WY','US-CO','US-NM','US-AZ','US-UT','US-NV','US-CA','US-OR','US-WA','US-KS','US-NE','US-SD','US-ND'].includes(r.id)?'?place='+r.id:''}#map">← Back to the interactive map</a> · <a href="../">All regions</a>${researchLinks(r,'../../')}</section>${studies}<section class="region-page">${results(r,'../../')}</section></main>`,'../../');
    write(`regions/${r.key}/index.html`,r.id==='US-ND'?regionPage.replace('map.js"','map.js?v=north-dakota-1"').replace('styles.css?v=home-entry-patterns-4','styles.css?v=north-dakota-1'):collections.has(r.id)?regionPage.replace('map.js"','map.js?v=south-dakota-1"').replace('styles.css?v=home-entry-patterns-4','styles.css?v=south-dakota-1'):regionPage.replace('styles.css?v=home-entry-patterns-4','styles.css?v=south-dakota-1'));
  }
  write('regions/index.html',document('Explore by region','A text alternative to the interactive map, with states, provinces and countries.',`<main id="main" class="wrap"><section class="page-hero"><div class="eyebrow">A place to begin</div><h1>Explore by region</h1><p>${e(note)}</p><a href="../index.html#map">← Interactive map</a></section><div class="region-index">${groups.map(g=>`<section id="${e(norm(g))}"><h2>${e(g)}</h2><ul>${regions.filter(r=>r.group===g).map(r=>`<li><a href="${r.key}/">${e(r.name)}</a><span>${new Set(r.items.map(a=>a.profile.slug)).size} entries</span></li>`).join('')}</ul></section>`).join('')}</div><p class="map-credit">${credits} <a href="../data/map-provenance.json">Boundary provenance</a> · <a href="../data/region-associations.json">Regional evidence index</a>.</p></main>`,'../'));
  write('data/region-associations.json',JSON.stringify(index,null,2));
  write('data/map-connection-gaps.json',JSON.stringify(gaps,null,2));
  write('data/map-regions.geojson',JSON.stringify(boundaries));
  write('data/map-provenance.json',fs.readFileSync(cwd+'/data/map-provenance.json','utf8'));
  write('data/map-lakes.geojson',JSON.stringify(lakes));
  write('data/map-lakes-provenance.json',fs.readFileSync(cwd+'/data/map-lakes-provenance.json','utf8'));
  const report={regions:regions.length,regionsWithResults:regions.filter(r=>r.items.length).length,associations:associations.length,linkedProfiles:new Set(associations.map(a=>a.profile.slug)).size,totalDirectoryEntries:profiles.length,entriesAwaitingMap:profileProgress.filter(p=>!p.regions.length).length,reviewedAt:index.reviewedAt,latestConnectionReviewAt:latestConnectionReviewAt(associations),coverage:'Initial, incomplete region index; no absence or exhaustive-list claims'};
  write('data/map-coverage.json',JSON.stringify(report,null,2));
  write('data/map-profile-progress.json',JSON.stringify(profileProgress,null,2));
  const coverageRows=items=>`<ul class="map-coverage-list">${items.map(p=>`<li><a href="../../nations/${p.slug}/">${e(p.name)}</a><span>${p.regions.length?p.regions.map(r=>`<a href="../${r.key}/">${e(r.name)}</a>`).join(' · '):e(p.regionalConnectionGap||'Regional connection awaiting evidence')}</span></li>`).join('')}</ul>`;
  write('regions/coverage/index.html',document('Connecting every entry to the map','Track sourced regional connections for every directory entry.',`<main id="main" class="wrap"><section class="page-hero"><div class="eyebrow">The next map milestone</div><h1>Connecting every entry.</h1><p>${report.linkedProfiles} of ${profiles.length} directory entries have a sourced regional connection. ${report.entriesAwaitingMap} await supported regional connections. Every region shown on the map can be opened. The gaps below describe the evidence still needed for particular entries. This tracks access points, including related names and umbrella labels, rather than counting distinct nations.</p><p>Each region link reflects a place or period supported by the cited source. One directory entry can appear in several regions.</p><a href="../../index.html#map">← Interactive map</a> · <a href="#awaiting">Entries awaiting connections</a></section><section id="awaiting" class="map-coverage-section"><h2>Awaiting regional evidence (${report.entriesAwaitingMap})</h2><p>These entries remain in the directory. Missing map connections reflect unfinished research, not an absence of Indigenous history.</p>${coverageRows(profileProgress.filter(p=>!p.regions.length))}</section><section class="map-coverage-section"><h2>Connected to regions (${report.linkedProfiles})</h2><p>Open a region to see the period, community scope and supporting publication.</p>${coverageRows(profileProgress.filter(p=>p.regions.length))}</section></main>`,'../../'));
  return {home,report,profileSources,directoryNames,guideRegionsByRoute};
}
