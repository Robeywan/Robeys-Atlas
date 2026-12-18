import {regionalCollection} from './regional-collection.mjs';

const otherReadings = new Map([
  ['new-mexico-through-pueblo-maps', 'Pueblo communities and maps of New Mexico'],
  ['colorado-and-the-people-of-mesa-verde', 'The nineteen Pueblos of New Mexico and Mesa Verde'],
  ['texas-and-the-tigua-community-at-ysleta-del-sur', 'Isleta and the displacement of Tigua families in 1680'],
  ['ute-bands-and-the-changing-map-of-colorado', 'Ute homelands along the San Juan River'],
  ['arizona-and-the-colorado-river-indian-tribes', 'Through the Navajo Nation']
]);

// Connections through the arts, education and sport, including people whose
// own Directory links lead to other regions. See also the individual profiles.
// https://nmfilmandtvhalloffame.org/awards/wes-studi/
// https://iaia.edu/support/2024-iaia-annual-benefit-auction-scholarships-shape-futures/
// https://iaia.edu/iaia-alum-layli-long-soldier-named-a-2026-macarthur-fellow/
// https://abstraction.iaia.edu/exhibition/browse-by-artist/detail.php?artist=fritz-scholder
// https://iaia.edu/iaia-alum-tommy-orange-mfa-16-named-a-2025-macarthur-fellow/
// https://www.nmentertains.com/single-post/2017/06/02/june-2017-cover-story-amber-midthunder
const otherPeople = new Map([
  ['wes-studi', 'New Mexico Film & TV Hall of Fame'],
  ['amber-midthunder', 'Began acting in New Mexico'],
  ['cherish-parrish', 'Basketry at the Santa Fe Indian Market'],
  ['jeremy-frey', 'Award-winning baskets at the Santa Fe Indian Market'],
  ['miranda-stewart-hess-jr', 'State wrestling title in New Mexico'],
  ['layli-long-soldier', 'Institute of American Indian Arts, class of 2009'],
  ['joy-harjo', 'Institute of American Indian Arts, class of 1968'],
  ['fritz-scholder', 'Taught at the Institute of American Indian Arts in Santa Fe'],
  ['tommy-orange', 'Creative writing at the Institute of American Indian Arts, class of 2016']
]);

const mapReadings = new Map([
  ['regional-desmet-1851', 'Follow the Plains and the Rockies north from the Santa Fe Trail'],
  ['hist-p100-federal-reservations-1883', 'Find the Pueblos and reservations in New Mexico Territory'],
  ['historical-us-reservations-1895-ou', 'Compare the Four Corners with the 1883 map'],
  ['historical-gallatin-1836', 'Early classifications of peoples in the Southwest and on the Plains'],
  ['historical-powell-1891', 'Compare language classifications along the Rio Grande'],
  ['regional-anonymous-c1890', 'Compare continental boundaries with places in Pueblo and Apache histories'],
  ['historical-kiowa-range-mooney-1899', 'Kiowa geography on the southern Plains'],
  ['hist-p100-comanche-allotment-era', 'Comanche, Kiowa, Apache and Wichita histories beyond New Mexico']
]);
const profileMaps = [
  ['ute','p100-ute-governments-locator','Three Ute governments and White Mesa','Towaoc, Ignacio, White Mesa and Fort Duchesne'],
  ['pueblo','p100-pueblo-public-places-locator','Mesa Verde and five Pueblo communities','Ancestral places and present communities'],
  ['kiowa','p100-kiowa-plains-places-locator','Kiowa places on the Plains','Location map in the Kiowa profile'],
  ['navajo-dine','p100-navajo-reservation-1883','Navajo reservation in 1883','Detail from the federal reservation map'],
  ['apache','p100-southwest-1883','Southwest in 1883','Federal map detail in the Apache profile'],
  ['hopi','p100-hopi-mesas-locator','Hopi mesas','Communities with ties to Mesa Verde'],
  ['acoma-pueblo','p100-acoma-western-nm-public-places-locator','Acoma and western New Mexico','Acoma Pueblo and the wider region'],
  ['laguna-pueblo','p100-laguna-pueblo-six-villages-locator','Laguna’s six villages','A village map in the Laguna profile'],
  ['taos-pueblo','p100-taos-public-places-locator','Taos Pueblo','Public places in the Taos Valley'],
  ['zuni','p100-zuni-public-places-locator','Zuni Pueblo','Public places in Zuni history']
];

function priority(record, related) {
  if (record.slug === 'new-mexico-through-pueblo-maps') return 4;
  if (/\b(New Mexico|Taos|Santa Fe|Albuquerque|Fort Sumner|Bosque Redondo|Shiprock|Dulce|Chaco|Mescalero|Crownpoint|Jemez|Pojoaque)\b/i.test([record.name,record.summary,record.community,record.region].join(' '))) return 3;
  if (otherPeople.has(record.slug) || otherReadings.has(record.slug)) return 2;
  return related.some(name=>/Pueblo|Navajo|Zuni|Jicarilla|Mescalero/.test(name)) ? 1 : 0;
}

export function newMexicoCollection(input) {
  return regionalCollection(input, {mapReadings, otherReadings, otherPeople, profileMaps, priority});
}
