import {regionalCollection} from './regional-collection.mjs';

const otherReadings = new Map([
  ['nevada-and-the-pyramid-lake-paiute-tribe', 'Cui-ui, the lower Truckee and the work of Pyramid Lake Fisheries'],
  ['idaho-shoshone-homelands-and-continuing-river-stewardship', 'Duck Valley and the Owyhee on the Nevada–Idaho line'],
  ['bannock-people-and-the-fort-bridger-treaty', 'Through Bannock and Duck Valley histories'],
  ['arizona-and-the-colorado-river-indian-tribes', 'Mohave and Chemehuevi communities downstream from Nevada'],
  ['utah-and-southern-paiute-landscapes', 'Water and gardens across Southern Paiute country'],
  ['new-mexico-through-pueblo-maps', 'Through Zuni, one of the peoples connected with Avi Kwa Ame'],
  ['wyoming-and-the-wind-river-reservation', 'Through Shoshone history, with a focus on the Eastern Shoshone in Wyoming']
]);

const otherPeople = new Map([
  ['sarah-winnemucca', 'Northern Paiute author, advocate and interpreter'],
  ['ralph-burns', 'Learning and teaching Numu at Pyramid Lake'],
  ['dat-so-la-lee', 'Louisa Keyser and Washoe basketry in Carson City'],
  ['ned-blackhawk', 'Historian and member of the Te-Moak Tribe of Western Shoshone Indians'],
  ['jean-lamarr', 'Through Northern Paiute and Susanville connections'],
  ['tisina-ta-till-ium-parker', 'Through her Kutzadika’a Mono Lake Paiute heritage'],
  ['julia-parker', 'Through her Mono Lake Paiute basketry teachers in Yosemite']
]);

const mapReadings = new Map([
  ['hist-p100-federal-reservations-1883', 'Pyramid Lake, Walker River, Duck Valley and Moapa River'],
  ['historical-us-reservations-1895-ou', 'Compare the federal depiction of reservations twelve years later'],
  ['historical-powell-1891', 'Nineteenth-century language classifications in the Great Basin'],
  ['historical-gallatin-1836', 'An early continental map of peoples west of the Rockies'],
  ['regional-anonymous-c1890', 'The Great Basin in a continental view'],
  ['historical-cedarville-surprise-valley-1990', 'Cedarville Rancheria across the California line']
]);

const profileMaps = [
  ['wadsworth-community-at-pyramid-lake','nevada-archive-reservations','Wadsworth and three reservations in 1883','Detail of Paul Brodie’s map from Walker River to Duck Valley'],
  ['moapa-band-of-paiute-indians-of-the-moapa-river-indian-reservation-nevada','nevada-archive-moapa-river','Moapa River and the lower Colorado in 1883','Southern Nevada on the Office of Indian Affairs map'],
  ['avi-kwa-ame-national-monument','d500-avi-kwa-ame-blm-boundary','Avi Kwa Ame National Monument','Federal map of the monument and adjoining public lands'],
  ['pyramid-lake-paiute-tribe-of-the-pyramid-lake-reservation-nevada','nevada-places-truckee','Western Nevada','Modern locator from Pyramid Lake to Schurz'],
  ['cave-rock-at-lake-tahoe','nevada-places-tahoe','Lake Tahoe and Carson Valley','Modern locator from Truckee to Markleeville'],
  ['temoak-tribe-of-western-shoshone-indians-of-nevada','nevada-places-eastern','Eastern Nevada','Modern locator for Te-Moak bands, Duckwater, Yomba and Goshute'],
  ['shoshonepaiute-tribes','nevada-places-north','Northern Nevada and the Owyhee country','Modern locator across the Oregon and Idaho borders'],
  ['cedarville-rancheria-california','nevada-places-surprise','From southern Oregon to Reno','Modern locator for Surprise Valley and neighboring places'],
  ['nevada-state-museum-in-las-vegas','nevada-places-south','Southern Nevada and Lake Mead','Modern locator from Hiko to Laughlin'],
  ['timbisha-shoshone-tribe','nevada-places-amargosa','The eastern Sierra and Death Valley','Modern locator from Bridgeport to the Amargosa Valley'],
  ['fort-mojave-indian-tribe-of-arizona-california-nevada','nevada-places-river','The lower Colorado River','Modern locator across three states'],
  ['shoshonebannock-tribes-of-the-fort-hall-reservation','idx-fort-hall-and-the-1868-fort-bridger-treaty-p01-1930','Fort Hall Reservation in 1930','Through Shoshone-Bannock history in Idaho'],
  ['shoshone','p100-wind-river-1883','Wind River and Fort Hall in 1883','Shoshone history north and east of Nevada'],
  ['confederated-tribes-of-the-goshute-reservation','d500-stansbury-salt-lake-1852','Great Salt Lake survey, 1852','Through Goshute country in the eastern Great Basin'],
  ['southern-paiute','utah-places-plateau','Southwestern Utah','Modern locator for Southern Paiute communities east of Nevada']
];

function priority(record, related) {
  if (['nevada-and-the-pyramid-lake-paiute-tribe','ralph-burns','us-treaty-with-the-western-shoshoni-1863-0851'].includes(record.slug)) return 6;
  if (['dat-so-la-lee','ned-blackhawk','sarah-winnemucca','idaho-shoshone-homelands-and-continuing-river-stewardship','us-agreement-with-the-pyramid-lake-paiute-1891-22868','us-agreement-with-the-walker-river-paiute-1906-22461'].includes(record.slug)) return 5;
  if (/\b(Nevada|Pyramid Lake|Washoe|Western Shoshone|Southern Paiute|Northern Paiute|Duck Valley|Walker River|Goship)\b/i.test([record.name,record.summary,record.community,record.region].join(' '))) return 4;
  if (otherPeople.has(record.slug) || otherReadings.has(record.slug)) return 3;
  return related.some(name=>/Shoshone|Paiute|Goshute|Bannock|Mojave|Washoe/.test(name)) ? 1 : 0;
}

export function nevadaCollection(input) {
  return regionalCollection(input, {mapReadings, otherReadings, otherPeople, profileMaps, priority});
}
