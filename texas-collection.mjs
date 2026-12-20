import {regionalCollection} from './regional-collection.mjs';

const councilTreaties = new Map([
  ['karankawa-spanish-peace-1789', 'Copano and other Karankawa leaders negotiated with Spanish authorities at La Bahía in 1789'],
  ['karankawa-la-bahia-1824', 'September 1824 peace agreement involving Karankawa leaders and Austin’s colony'],
  ['karankawa-mexican-texas-1827', 'May 1827 peace agreement involving Karankawa leaders, Mexican authorities and colonists'],
  ['bowles-village-1836', 'Signed by Texas commissioners and Cherokee leaders in East Texas'],
  ['live-oak-point-1838', 'Signed by Lipan Apache Chief Cuelgas de Castro and the Texas commissioner at Live Oak Point'],
  ['birds-fort-1843', 'Signed at Bird’s Fort on the Trinity River in the Republic of Texas'],
  ['tehuacana-creek-1844', 'Signed at Tehuacana Creek near Waco in the Republic of Texas'],
  ['us-treaty-with-the-comanche-aionai-anadarko-caddo-etc-1846-0554', 'Council Springs on the Brazos River in Texas'],
  ['us-treaty-with-the-comanche-caddo-lipan-apache-quapaw-tawakoni-and-waco-1850-22513', 'A council at Spring Creek near the San Saba River in 1850'],
  ['us-treaty-with-the-comanche-lipan-apache-and-mescalero-apache-1851-22538', 'An 1851 council on the San Saba River, documented in the treaty text']
]);

const peopleWithTexasConnections = new Map([
  ['kellen-sampson', 'Lumbee coach with Texas appointments at Stephen F. Austin and the University of Houston'],
  ['quanah-parker', 'Comanche leader whose life and diplomacy are connected to the Texas Panhandle'],
  ['victorio', 'Warm Springs Apache leader whose final years included West Texas and northern Mexico'],
  ['john-horse', 'Black Seminole leader in the Texas and Coahuila borderlands']
]);

const mapsFromProfiles = [
  ['amistad-national-recreation-area', 'd500-amistad-nps-map-2019', 'Amistad Reservoir and the Lower Pecos',
    'Park Service map of the Rio Grande, Pecos and Devils rivers in the modern reservoir landscape'],
  ['big-bend-national-park', 'd500-big-bend-nps-map', 'Chisos Mountains and the Rio Grande at Big Bend',
    'Park Service map of the mountain setting and the international border'],
  ['anadarko-nadaco', 'd500-marcy-brazos-map-1854', 'Brazos and Big Wichita river survey, 1854',
    'U.S. Army survey from the period of the Brazos reservation'],
  ['aranama', 'd500-bolton-goliad-1915', 'The lower Guadalupe and San Antonio rivers in Bolton’s map',
    'Map published in 1915 identifying earlier mission settlements and historical names'],
  ['bidai', 'd500-bidai-brazos-trinity-1836', 'Bidais Creek, the Trinity and the Brazos, 1836',
    'Historical map detail reproduced with the Bidai profile'],
  ['black-seminoles', 'p100-black-seminole-route-places-locator', 'Public places in Black Seminole histories',
    'Locator map includes Fort Clark, Fort Duncan and sites outside Texas'],
  ['caddo', 'p100-caddo-red-river-locator', 'Selected places in Caddo history',
    'Locator map includes Caddo Mounds and several modern places across the Red River country']
];

export function texasCollection(input) {
  return regionalCollection(input, {
    mapReadings: [['historical-texas-austin-manuscript-ca-1822', 'Circa 1822 manuscript depicts rivers, settlements and several Indigenous names in Texas']],
    otherTreaties: councilTreaties,
    otherPeople: peopleWithTexasConnections,
    otherReadings: new Map(),
    profileMaps: mapsFromProfiles,
    priority: record => councilTreaties.has(record.slug) || peopleWithTexasConnections.has(record.slug) ? 10 : 0
  });
}
