import {regionalCollection} from './regional-collection.mjs';

const otherReadings = new Map([
  ['utah-and-southern-paiute-landscapes', 'Water, gardens and travel in Southern Paiute country'],
  ['wyoming-and-the-wind-river-reservation', 'Eastern Shoshone and Northern Arapaho connections to Dinosaur National Monument'],
  ['colorado-and-the-people-of-mesa-verde', 'Pueblo histories across the Four Corners'],
  ['new-mexico-through-pueblo-maps', 'Zuni perspectives on ancestral landscapes, including Bears Ears'],
  ['arizona-and-the-colorado-river-indian-tribes', 'Hopi and Diné communities along the lower Colorado'],
  ['acoma-pueblo-and-the-keres-language', 'Through Acoma Pueblo, affiliated with Hovenweep']
]);

const otherPeople = new Map([
  ['alissa-pili', 'University of Utah basketball'],
  ['mary-holiday-black', 'Diné basket making in Monument Valley'],
  ['chipeta', 'Ute diplomacy and the move to Utah']
]);

const mapReadings = new Map([
  ['regional-stansbury-c1850','The 1849–1850 expedition to Great Salt Lake'],
  ['hist-p100-federal-reservations-1883','Federal reservation boundaries in Utah Territory'],
  ['historical-us-reservations-1895-ou','Compare the Uintah Basin and the Four Corners in 1895'],
  ['historical-powell-1891','Language groupings in the Great Basin and the Colorado Plateau'],
  ['historical-gallatin-1836','An early attempt to classify languages of the West'],
  ['regional-anonymous-c1890','Compare the Great Basin with the continental map']
]);

const profileMaps = [
  ['antelope-island-state-park','d500-stansbury-salt-lake-1852','Antelope Island in 1852','Great Salt Lake survey detail'],
  ['bears-ears-national-monument','d500-bears-ears-2026-proclamation-map','Bears Ears in July 2026','Map published with the proclamation'],
  ['ute','p100-ute-governments-locator','Three Ute governments','Fort Duchesne, White Mesa, Towaoc and Ignacio'],
  ['navajo-dine','p100-navajo-reservation-1883','Navajo reservation in 1883','A view from federal records'],
  ['shoshone','p100-wind-river-1883','Wind River and Fort Hall in 1883','Shoshone communities north of Utah'],
  ['pueblo','p100-pueblo-public-places-locator','Mesa Verde and five Pueblo communities','Ancestral places and living communities'],
  ['zuni','p100-zuni-public-places-locator','Zuni Pueblo','Places in the history of a Bears Ears Coalition member'],
  ['monument-valley-navajo-tribal-park','utah-places-san-juan','San Juan country','Modern locator across the Utah–Arizona line'],
  ['paiute-indian-tribe-of-utah','utah-places-plateau','Southwestern Utah','Modern locator from Ivins to Kanosh and Koosharem'],
  ['antelope-island-state-park','utah-places-lake','Great Salt Lake and the Wasatch Front','Modern locator from Preston to Provo'],
  ['nine-mile-canyon','utah-places-east','Eastern Utah','Modern locator from the Uintah Basin to Moab']
];

function priority(record, related) {
  if (record.slug === 'utah-and-southern-paiute-landscapes' || record.slug === 'mary-holiday-black') return 5;
  if (otherPeople.has(record.slug)) return 4;
  if (/\b(Utah|Uintah|Northwestern Bands|Goship|Bear River|Dinosaur National Monument|Salt Lake|Great Salt Lake|White Mesa|Bears Ears|Monument Valley|Southern Paiute)\b/i.test([record.name,record.summary,record.community,record.region].join(' '))) return 3;
  if (otherReadings.has(record.slug)) return 2;
  return related.some(name=>/Navajo|Ute|Goshute|Paiute|Shoshone/.test(name)) ? 1 : 0;
}

export function utahCollection(input) {
  return regionalCollection(input, {mapReadings, otherReadings, otherPeople, profileMaps, priority});
}
