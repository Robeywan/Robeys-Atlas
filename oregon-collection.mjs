import {regionalCollection} from './regional-collection.mjs';

const otherPeople = new Map([
  ['kaloku-holt','Hula and ʻukulele teaching in Portland'],
  ['chief-joseph','The Wallowa Band and the forced departure from northeastern Oregon'],
  ['james-lavadour','Painting and the Umatilla Indian Reservation'],
  ['agnes-baker-pilgrim','Takelma history in southwestern Oregon'],
  ['kintpuash','Modoc leadership in the Lost River country']
]);

// Include directly documented councils even where the historical band name
// cannot safely be matched to a living community.
const places = new Map([
  ['22526','Peace negotiations in the Rogue River country'],
  ['22535','Port Orford on the southern Oregon coast'],
  ['22529','Port Orford on the southern Oregon coast'],
  ['22256','At Tansy Point on the lower Columbia'],
  ['22246','Clatsop negotiations at Tansy Point'],
  ['22528','Lower Columbia negotiations at Tansy Point'],
  ['1049','September 8 peace agreement at Table Rock'],
  ['0603','September 10 land agreement at Table Rock'],
  ['0654','Table Rock Reserve in southern Oregon'],
  ['22417','Grand Ronde Agency in Oregon'],
  ['22720','Klamath Reservation in Oregon'],
  ['22362','Siletz Reservation in Oregon'],
  ['22416','Klamath, Modoc and Yahooskin agreement in Oregon'],
  ['22460','Umatilla Reservation in Oregon']
]);
const mapReadings = [
  ['historical-nez-perce-wallowa-1873','A proposed reservation in the Wallowa Valley, distinct from present-day Census outlines'],
  ['regional-lewis-clark-1814','Follow the Columbia River to its mouth in this expedition map'],
  ['historical-gallatin-1836','Compare the names used in this early compilation for the Pacific Northwest'],
  ['historical-powell-1891','Language groupings across the Northwest as classified by the Bureau of American Ethnology'],
  ['regional-anonymous-c1890','Compare regional labels in a continental overview'],
  ['hist-p100-federal-reservations-1883','Oregon in a federal survey of reservations published in 1883'],
  ['historical-us-reservations-1895-ou','Compare the 1895 federal map with the 1883 edition']
];
const profileMaps = [
  ['alsea','d500-waldport-topographic-1922','Waldport and Alsea Bay in 1922','Topographic map in the Alsea profile'],
  ['chinook','p100-chinook-lower-columbia-locator','At the mouth of the Columbia','Modern reference places in Oregon and Washington'],
  ['chinook-indian-nation','north','The lower Columbia and the north coast'],
  ['chachalu-museum-and-cultural-center','valley','From the Tualatin Valley to the Santiam'],
  ['yaquina','central','Siletz and the central Oregon coast'],
  ['coos','coos','Coos Bay and the Umpqua country'],
  ['chetco','rogue','The Rogue Valley and the southern coast'],
  ['klamath','lakes','The Klamath Basin and the high desert'],
  ['celilo-falls','plateau','The Columbia Gorge and Warm Springs'],
  ['cayuse','wallowa','From the Umatilla River to the Wallowas'],
  ['burns-paiute-tribe','basin','Eastern Oregon and the Nevada line']
].map(([slug,id,title,note])=>[slug,note?id:'oregon-places-'+id,title,note||'Modern locator map using Census place names']);
const priority = item => {
  if(item.slug==='oregon-and-grand-ronde-restoration'||item.slug?.endsWith('-22246'))return 10;
  if(item.slug==='middle-oregon-1855'||item.slug==='walla-walla-umatilla-1855')return 9;
  if(item.region?.includes('Oregon')||places.has(item.slug?.split('-').at(-1)))return 8;
  if(otherPeople.has(item.slug))return 7;
  return 0;
};
export function oregonCollection(input) {
  const otherTreaties = new Map();
  for(const g of input.treatyCollection.guides){
    const note=places.get(g.slug.split('-').at(-1));
    if(note)otherTreaties.set(g.slug,note);
    else if(g.region.includes('Oregon'))otherTreaties.set(g.slug,g.region);
  }
  return regionalCollection(input,{mapReadings,profileMaps,priority,otherPeople,otherTreaties,otherReadings:new Map()});
}
