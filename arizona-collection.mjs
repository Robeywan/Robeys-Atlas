import {regionalCollection} from './regional-collection.mjs';

const otherReadings = new Map([
  ['arizona-and-the-colorado-river-indian-tribes', 'The Colorado River Indian Tribes at Parker'],
  ['colorado-and-the-people-of-mesa-verde', 'Hopi connections to Mesa Verde'],
  ['utah-and-southern-paiute-landscapes', 'Southern Paiute families across the Arizona Strip and Utah'],
  ['new-mexico-through-pueblo-maps', 'Zuni journeys through northern Arizona'],
  ['yuman-homelands-in-baja-california-and-the-colorado-delta', 'Cocopah and Cucapá relatives along the lower Colorado'],
  ['comcaac-yoeme-yoreme-and-oodham-in-sonora', 'O’odham and Yoeme communities across the border']
]);

// See the sources and portrait credits on these biographies.
const otherPeople = new Map([
  ['quah-ah-tonita-pena', 'Work featured at the Arizona State Museum'],
  ['clyde-bellecourt', 'Photographed speaking in Tempe at Arizona State University'],
  ['naomi-lee', 'Chemistry and mentorship at Northern Arizona University'],
  ['otakuye-conroy-ben', 'Water research at Arizona State University'],
  ['jim-warne-jr', 'Powerlifting at Arizona State University']
]);

const mapReadings = new Map([
  ['hist-p100-federal-reservations-1883', 'Find the reservations shown in Arizona Territory in 1883'],
  ['historical-us-reservations-1895-ou', 'Compare the lower Colorado and Four Corners with the 1883 map'],
  ['historical-gallatin-1836', 'Early classifications of peoples in the Southwest'],
  ['historical-powell-1891', 'Compare language classifications on the Colorado Plateau and in the Sonoran Desert'],
  ['regional-anonymous-c1890', 'Compare continental boundaries with places in Apache and O’odham history']
]);

const profileMaps = [
  ['navajo-dine','p100-navajo-reservation-1883','Navajo reservation in 1883','Detail from the federal reservation map'],
  ['apache','p100-southwest-1883','Southwest in 1883','Federal map detail in the Apache profile'],
  ['hopi','p100-hopi-mesas-locator','Hopi mesas','Places on and around the mesas'],
  ['havasupai','p100-havasupai-canyon-plateau-locator','Havasupai places','Canyon and plateau country'],
  ['yaqui','p100-yaqui-river-locator','Yaqui River valley','Yoeme homelands south of the international boundary'],
  ['pueblo','p100-pueblo-public-places-locator','Mesa Verde and five Pueblo communities','Ancestral places and present communities'],
  ['zuni','p100-zuni-public-places-locator','Zuni Pueblo','Public places in Zuni history']
];

function priority(record, related) {
  if (record.slug === 'arizona-and-the-colorado-river-indian-tribes') return 4;
  if (/\b(Arizona|Tucson|Flagstaff|Hopi|Yavapai|Hualapai|Havasupai|Gila River|Ak-Chin|Window Rock|Grand Canyon|Chinle|Tohono|Pascua Yaqui)\b/i.test([record.name,record.summary,record.community,record.region].join(' '))) return 3;
  if (otherPeople.has(record.slug) || otherReadings.has(record.slug)) return 2;
  return related.some(name=>/Navajo|Apache|Mojave|Cocopah|Quechan|Pima|Paiute/.test(name)) ? 1 : 0;
}

export function arizonaCollection(input) {
  return regionalCollection(input, {mapReadings, otherReadings, otherPeople, profileMaps, priority});
}
