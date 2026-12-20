import fs from 'node:fs';
import {esc,link} from './render.mjs';
const load=file=>JSON.parse(fs.readFileSync(new URL('../data/'+file+'.json',import.meta.url)));
const catalogue=load('treaty-visuals');
const photos=load('profile-visual-assets').images;
const art=new Map(catalogue.images.map(i=>[i.id,i]));
const previews=new Map(photos.filter(i=>i.cardAsset).map(i=>[i.asset,i.cardAsset]));
// Only reuse images with complete public attribution and curated placements.
// Keep preview images local for offline use. The credited source links to the original.
export const illustrations={};
function include(i){
 if(illustrations[i.id])return i.id;
 const {id,alt,title,credit,sourceUrl,rightsUrl,rightsLabel,caption}=i;
 const asset=previews.get(i.asset)||i.asset;
 if(![alt,title,credit,sourceUrl,rightsUrl,rightsLabel,asset].every(Boolean)||!fs.existsSync(new URL('../dist/'+asset,import.meta.url)))throw Error('Check visual '+id);
 illustrations[id]={asset,alt,title,credit,sourceUrl,rightsUrl,rightsLabel,caption:caption||title+(i.date&&i.date!=='Date unspecified'?' · '+i.date:'')};
 return id;
}
export function contextPicture(id){
 const p=catalogue.placements[id]?.find(v=>{
  const i=art.get(v.id);
  return i?.asset&&!['Treaty scan','Locator map'].includes(i.kind);
 });
 if(p)return {image:include(art.get(p.id)),...(p.caption?{caption:p.caption}:{})};
}
const eventImages={
 'ok-choctaw-nation-builds-capitol':'c10-choctaw-photo',
 'ok-potawatomi-heritage-center-opens':'ok-citizen-potawatomi-shawnee-heritage-center-naip',
 'ok-keetoowah-museum-begins':'ok-p26x1-2010',
 'ok-choctaw-cultural-center-opens':'ok-review-choctaw-cultural-center-aerial',
 'ok-shawnee-cultural-center-reopens':'ok-miami-eight-tribes-trail-naip',
 'ok-cantonment-gibson-founded':'ok-review-fort-gibson-barracks-1934',
 'ok-sequoyah-builds-cabin':'ok-review-sequoyah-cabin-shelter',
 'ok-cherokee-national-history-museum-opens':'ok-review-cherokee-capitol-exterior',
 'ok-white-eagle-park-national-register':'ok-review-white-eagle-park-sign',
 'ok-wichita-tribal-history-center-opens':'ks-lodge-1885',
 'sd-black-elk-wilderness-stewardship-2026':'sd-cheyenne-river-2026-signing',
 'sd-crazy-horse-museum-first-exhibit-1965':'sd-crazy-horse-welcome',
 'sd-wind-cave-federal-park-1903':'sd-wind-cave-bison',
 'sd-badlands-south-unit-1976':'sd-white-river-center-nps',
 'sd-good-earth-state-park-established-2013':'iax-good-earth-state-park-and-blood-run-a07-undated',
 'sd-oglala-college-accredited-1983':'sd-historycenter-2011',
 'sd-missouri-first-protected-reach-1978':'sd-loc-dakota',
 'ne-genoa-school-1884':'ne-genoa-2010',
 'ne-genoa-school-1934':'ne-genoa-2010',
 'ne-picotte-hospital-1913':'ne-picotte-hospital-walthill',
 'ne-picotte-center-2025':'ne-picotte-hospital-walthill',
 'ne-fort-robinson-healing-trail-2021':'ne-fort-2011',
 'ne-scotts-bluff-national-monument-1919':'ne-scotts-bluff-mitchell-pass',
 'ne-chimney-rock-historic-site-1956':'ne-chimney-rock-trail-landscape'
};
export function eventPicture(id,image=eventImages[id]) {
 if(image)return {image:include(art.get(image)||photos.find(p=>p.id===image))};
}
export const scenes={
 history:'idx-snake-and-clearwater-river-fisheries-p12-1917',
 comparison:'historical-nez-perce-wallowa-1873',compare:'regional-desmet-1851',routes:'d500-big-hole-1877-flight-usfs',
 treaty:'scan-nez-perce-1863',nation:'c11-yakama-pahto',place:'d500-arches-neal-herbert',
 clearwater:'idaho-lapwai-area-clearwater-valley',lapwai:'idx-lapwai-and-nez-perce-tribal-government-p03-1899',
 flight:'d500-nez-perce-flight-nps-2021'
};
for(const id of Object.values(scenes))include(art.get(id)||photos.find(i=>i.id===id));
export function credits(images=illustrations){
 return '<h2 id="scenes">Pictures in the Timeline headings</h2><p>The headings show details of photographs, documents and maps from the Atlas collection. They illustrate the viewing modes. Each event identifies its own places and evidence.</p><ul class="tl-list">'+Object.entries(scenes).map(([mode,id])=>{
   const i=images[id];
   return '<li id="scene-'+mode+'">'+link(i.fullUrl||'/'+i.asset,i.title)+' · '+link(i.sourceUrl,i.credit)+' · '+link(i.rightsUrl,i.rightsLabel)+'</li>';
 }).join('')+'</ul>';
}
