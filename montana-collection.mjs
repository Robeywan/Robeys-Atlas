import {regionalCollection} from './regional-collection.mjs';

// Additional connections drawn from the extended readings and map sheets.
const otherReadings = new Map([
  ['montana-and-the-flathead-reservation', 'Séliš, Ql̓ispé and Kootenai communities on the Flathead Reservation'],
  ['crow-war-1887', 'Crow Agency and Little Big Horn College archives'],
  ['washington-fishing-rights-and-frank-s-landing', 'Salish communities and Nimiipuu history across state lines'],
  ['idaho-and-the-nez-perce-treaty-councils', 'Nimiipuu homelands and Kalispel connections to western Montana'],
  ['wyoming-and-the-wind-river-reservation', 'Yellowstone and the Nimiipuu flight into Montana'],
  ['colorado-and-the-people-of-mesa-verde', 'Crow and Northern Cheyenne connections to Colorado']
]);
const mapReadings = new Map([
  ['historical-great-falls-missouri-river-1951', 'Great Falls and the Missouri River in central Montana'],
  ['regional-desmet-1851', 'Upper Missouri River and Rocky Mountain homelands'],
  ['regional-lewis-clark-1814', 'Following the Missouri to the mountains and across the divide'],
  ['hist-p100-federal-reservations-1883', 'Federal depictions of reservations in Montana Territory'],
  ['historical-us-reservations-1895-ou', 'Compare Montana after statehood with the 1883 map'],
  ['historical-gallatin-1836', 'An early attempt to map peoples across the northern Plains'],
  ['historical-powell-1891', 'Historical language classifications on both sides of the Continental Divide'],
  ['regional-anonymous-c1890', 'A continental map to compare with Tribal accounts of Montana homelands']
]);
const profileMaps = [
  ['bear-paw-battlefield','d500-nez-perce-flight-nps-2021','1877 flight to Bear Paw','Route map in the Bear Paw Battlefield profile'],
  ['big-hole-national-battlefield','d500-big-hole-1877-flight-usfs','Big Hole on the route of the 1877 flight','Route map in the Big Hole National Battlefield profile'],
  ['bozeman-trail','d500-bozeman-trail-forts','Bozeman Trail forts, 1866–68','Historical route in the Bozeman Trail profile'],
  ['bannock-trail','d500-bannock-trail-yellowstone-2026','Two interpretations of the Bannock Trail','Trail map in the Bannock Trail profile'],
  ['bighorn-canyon-national-recreation-area','d500-bighorn-canyon-nps-map','Bighorn Canyon, the Crow reservation and the Bighorn River','Park map in the Bighorn Canyon profile']
];

// Ranking only. A keyword by itself never adds a person, treaty or guide.
function priority(record, related) {
  if (record.slug==='montana-and-the-flathead-reservation') return 3;
  if (/\b(Montana|Crow Agency|Browning|Rocky Boy|Little Bighorn|Fort Peck|Lame Deer|Hellgate)\b/i.test([record.name,record.summary,record.community,record.region].join(' '))) return 2;
  return related.some(name=>/Blackfeet|Northern Cheyenne|Crow\b|Flathead|Assiniboine|Aaniiih|Gros Ventre|Little Shell/.test(name)) ? 1 : 0;
}

export function montanaCollection(input) {
  return regionalCollection(input, {mapReadings, otherReadings, profileMaps, priority});
}
