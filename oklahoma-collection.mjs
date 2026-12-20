import {regionalCollection} from './regional-collection.mjs';

const people = new Map([
  ['maria-tallchief','Osage dancer who spent her early childhood in Oklahoma'],
  ['joy-harjo','Muscogee poet born in Tulsa'],
  ['samantha-crain','Choctaw singer-songwriter from Oklahoma'],
  ['jim-thorpe','Sac and Fox athlete with a childhood in Indian Territory'],
  ['sequoyah','Cherokee syllabary creator whose later home is interpreted at Sequoyah’s Cabin'],
  ['wilma-mankiller','Cherokee Nation Principal Chief whose Oklahoma work included the Bell water project']
]);
const treaties = new Map([
  ['western-cherokee-1828','Land and migration provisions concerning the Western Cherokee and Indian Territory'],
  ['us-treaty-with-the-western-cherokee-1833-0385','Agreement made at Fort Gibson'],
  ['us-treaty-with-the-creeks-1833-0388','Fort Gibson agreement linked to Muscogee relocation and land'],
  ['us-treaty-with-the-seminole-1833-0394','March 1833 agreement made at Fort Gibson'],
  ['us-treaty-with-the-great-and-little-osage-1835-22496','January 1835 agreement made at Fort Gibson'],
  ['dancing-rabbit-creek-1830','Land in Indian Territory and the terms of Choctaw removal'],
  ['paynes-landing-1832','Agreement concerning Seminole removal to the west'],
  ['new-echota-1835','Treaty terms connected to Cherokee forced migration into Indian Territory'],
  ['us-agreement-with-the-choctaw-and-chickasaw-1897-22392','Atoka agreement concerning allotment in the Choctaw and Chickasaw nations'],
  ['us-agreement-with-the-pawnee-1892-22363','Signed at the Pawnee Reservation in Indian Territory']
]);
const maps = [
  ['historical-ok-indian-territory-census-1890','Federal census map labels nations and districts across Indian Territory in 1890'],
  ['historical-indian-territory-1889','C. A. Maxwell’s federal map of Indian Territory before the 1890 census'],
  ['historical-choctaw-nation-1900','Survey mapping of the Choctaw Nation in Indian Territory'],
  ['historical-chickasaw-nation-allotment-1900','Allotment-era depiction of the Chickasaw Nation in Indian Territory'],
  ['historical-creek-seminole-1902','The map presents Muscogee and Seminole areas as separate mapped subjects'],
  ['hist-p100-comanche-allotment-era','Federal survey depiction of Comanche, Kiowa, Apache and Wichita areas'],
  ['hist-p100-tahlequah-1894','Fire insurance map detail of the Cherokee Nation’s capital'],
  ['hist-p100-pawnee-allotments-1893','Historical survey and allotment records for the Pawnee Reservation']
];
const guides = new Map([
  ['ok-reading-the-1890-indian-territory-map','Locate rivers and nations on the 1890 census map and compare it with histories from the nations'],
  ['abihka-study','Read Arbeka sources from Alabama alongside the town’s removal and continuity in Oklahoma']
]);

export function oklahomaCollection(input) {
  return regionalCollection(input,{
    mapReadings:maps,otherPeople:people,otherTreaties:treaties,otherReadings:guides,profileMaps:[],
    priority:record=>people.has(record.slug)||treaties.has(record.slug)||guides.has(record.slug)?10:0
  });
}
