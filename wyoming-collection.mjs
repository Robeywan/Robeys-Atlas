import {regionalCollection} from './regional-collection.mjs';

// Additional connections drawn from the extended readings and map sheets.
const otherReadings = new Map([
  ['wyoming-and-the-wind-river-reservation', 'Eastern Shoshone and Northern Arapaho histories at Wind River'],
  ['montana-and-the-flathead-reservation', 'Shared territories extending into Wyoming'],
  ['idaho-and-the-nez-perce-treaty-councils', 'From the treaty councils to the 1877 flight through Yellowstone'],
  ['utah-and-southern-paiute-landscapes', 'Further reading on Northwestern Shoshone homelands'],
  ['colorado-and-the-people-of-mesa-verde', 'Further reading on Arapaho language and the Wind River treaties']
]);
const mapReadings = new Map([
  ['regional-desmet-1851', 'The Great Plains and Rocky Mountains in the year of the first Fort Laramie treaty'],
  ['hist-p100-federal-reservations-1883', 'Find Wind River on the federal map of reservations'],
  ['historical-us-reservations-1895-ou', 'Compare the outlines of Wind River in 1883 and 1895'],
  ['regional-stansbury-c1850', 'An Army expedition across the Plains to Great Salt Lake'],
  ['historical-kiowa-range-mooney-1899', 'Compare Kiowa names for Plains peoples with the 1851 map'],
  ['regional-lewis-clark-1814', 'The northern Rockies in the time of the expedition’s meeting with Lemhi Shoshone people'],
  ['historical-gallatin-1836', 'How a nineteenth-century cartographer grouped peoples of the Plains'],
  ['historical-powell-1891', 'Language classifications on both sides of the Continental Divide'],
  ['regional-anonymous-c1890', 'Compare a continental overview with Tribal histories of the Wind River Basin']
]);
const profileMaps = [
  ['shoshone','p100-wind-river-1883','Wind River and Fort Hall in 1883','Detail from the federal map in the Shoshone profile'],
  ['bear-paw-battlefield','d500-nez-perce-flight-nps-2021','1877 flight to Bear Paw','Route map in the Bear Paw Battlefield profile'],
  ['big-hole-national-battlefield','d500-big-hole-1877-flight-usfs','Big Hole on the route of the 1877 flight','Route map in the Big Hole National Battlefield profile'],
  ['bozeman-trail','d500-bozeman-trail-forts','Bozeman Trail forts, 1866–68','Historical route in the Bozeman Trail profile'],
  ['bannock-trail','d500-bannock-trail-yellowstone-2026','Two interpretations of the Bannock Trail','Trail map in the Bannock Trail profile'],
  ['bighorn-canyon-national-recreation-area','d500-bighorn-canyon-nps-map','Bighorn Canyon, the Crow reservation and the Bighorn River','Park map in the Bighorn Canyon profile'],
  ['fort-hall-and-the-1868-fort-bridger-treaty','idx-fort-hall-and-the-1868-fort-bridger-treaty-p01-1930','Fort Hall Indian Reservation, 1930','Archival map in the Fort Bridger treaty record','treaties/records/']
];

const artistConnections = new Set(['Jemez Pueblo','Saddle Lake Cree Nation','Meskwaki','Fox (Meskwaki)','Taíno','Sanpoil','Moses-Columbia']);
function connection(names) {
  return 'Through ' + names.map(name=>artistConnections.has(name) ? name+' (visiting artist at Yellowstone)' : name).join(' · ');
}

// Ranking only. A keyword by itself never adds a person, treaty or guide.
function priority(record, related) {
  if (record.slug==='wyoming-and-the-wind-river-reservation') return 3;
  if (/\b(Wyoming|Wind River|Fort Bridger|Washakie|Fort Laramie|Jackson Hole|Grand Teton|Yellowstone|Powder River|Bozeman Trail)\b/i.test([record.name,record.summary,record.community,record.region].join(' '))) return 2;
  return related.some(name=>/Shoshone|Arapaho|Northern Cheyenne|Crow\b|Tukudika|Bannock/.test(name)) ? 1 : 0;
}

export function wyomingCollection(input) {
  return regionalCollection(input, {mapReadings, otherReadings, profileMaps, priority, connection});
}
