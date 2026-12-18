import {regionalCollection} from './regional-collection.mjs';

const otherReadings = new Map([
  ['colorado-and-the-people-of-mesa-verde', 'Pueblo families and the history of the mesa'],
  ['ute-bands-and-the-changing-map-of-colorado', 'Ute homelands and changes in reservation boundaries'],
  ['new-mexico-through-pueblo-maps', 'Pueblo communities and Mesa Verde'],
  ['utah-and-southern-paiute-landscapes', 'Southern Paiute ties across the Colorado and Utah line'],
  ['wyoming-and-the-wind-river-reservation', 'Northern Arapaho families between Colorado and Wind River']
]);

// Local careers and exhibitions outside the connections through Directory profiles.
// https://www.colorado.edu/english/stephen-graham-jones
// https://fac.coloradocollege.edu/fine-arts-center-presents-us-debut-of-rebecca-belmore-exhibition/
// https://www.mlb.com/news/jon-gray-returns-to-coors-field-for-first-time-with-rangers
// https://www.nhl.com/news/bryan-trottier-ray-bourque-to-ride-in-macy-s-thanksgiving-parade-293186148
const otherPeople = new Map([
  ['stephen-graham-jones', 'Writer and professor at the University of Colorado Boulder'],
  ['rebecca-belmore', 'A 2020 exhibition at the Colorado Springs Fine Arts Center'],
  ['jon-gray', 'Pitched for the Colorado Rockies in Denver'],
  ['bryan-trottier', 'Coached with the Colorado Avalanche']
]);

const mapReadings = new Map([
  ['regional-desmet-1851', 'The Plains and Rockies in the year of the first Fort Laramie treaty'],
  ['hist-p100-federal-reservations-1883', 'Find the Ute reservations on the federal map'],
  ['historical-us-reservations-1895-ou', 'Compare reservation boundaries in the Four Corners with the 1883 map'],
  ['historical-gallatin-1836', 'How an early atlas grouped peoples of the Plains and Rocky Mountains'],
  ['historical-powell-1891', 'Language classifications on both sides of the Continental Divide'],
  ['regional-anonymous-c1890', 'Compare continental boundaries with the places named in Ute histories'],
  ['historical-kiowa-range-mooney-1899', 'Kiowa geography in the southern Plains']
]);
const profileMaps = [
  ['ute','p100-ute-governments-locator','Three Ute governments and White Mesa','Towaoc, Ignacio, White Mesa and Fort Duchesne'],
  ['arapaho','p100-arapaho-plains-locator','Sand Creek, Wind River and Concho','Arapaho places in Colorado, Wyoming and Oklahoma'],
  ['pueblo','p100-pueblo-public-places-locator','Mesa Verde and five Pueblo communities','Ancestral places and present communities'],
  ['black-canyon-of-the-gunnison-national-park','d500-black-canyon-gunnison-nps-map','Black Canyon of the Gunnison','National Park Service map of the river and canyon rims'],
  ['kiowa','p100-kiowa-plains-places-locator','Kiowa places on the Plains','Location map in the Kiowa profile'],
  ['navajo-dine','p100-navajo-reservation-1883','Navajo reservation in 1883','Detail from the federal reservation map'],
  ['apache','p100-southwest-1883','Southwest in 1883','Federal map detail in the Apache profile'],
  ['hopi','p100-hopi-mesas-locator','Hopi mesas','Communities with ties to Mesa Verde'],
  ['acoma-pueblo','p100-acoma-western-nm-public-places-locator','Acoma and western New Mexico','Acoma Pueblo and the wider region'],
  ['laguna-pueblo','p100-laguna-pueblo-six-villages-locator','Laguna’s six villages','Laguna Pueblo and Mesa Verde'],
  ['taos-pueblo','p100-taos-public-places-locator','Taos Pueblo','A community connected to Chimney Rock'],
  ['zuni','p100-zuni-public-places-locator','Zuni Pueblo','A community connected to the San Juan country']
];

function connection(names) {
  return 'Through ' + names.map(name=>['Yuchi','Ponca','Winnebago Tribe of Nebraska'].includes(name) ? name+' (Denver buffalo transfer)' : name).join(' · ');
}

function priority(record, related) {
  if (['colorado-and-the-people-of-mesa-verde','ute-bands-and-the-changing-map-of-colorado'].includes(record.slug)) return 3;
  if (otherPeople.has(record.slug) || /(Colorado|Durango|Denver|Mesa Verde|Fort Wise|Sand Creek|Towaoc|Ignacio|Brunot|Fort Lyon|Boulder)/i.test([record.name,record.summary,record.community,record.region].join(' '))) return 2;
  return related.some(name=>/Ute|Arapaho|Cheyenne/.test(name)) ? 1 : 0;
}

export function coloradoCollection(input) {
  return regionalCollection(input, {mapReadings, otherReadings, otherPeople, profileMaps, priority, connection});
}
