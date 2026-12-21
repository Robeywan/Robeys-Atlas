import {regionalCollection} from './regional-collection.mjs';

const treatyConnections = new Map([
  ['st-peters-1837','Signed at St. Peters near the Minnesota and Mississippi confluence. Article 5 addresses rights in the ceded area.'],
  ['traverse-des-sioux-1851','Sisseton and Wahpeton Dakota council on the Minnesota River.'],
  ['mendota-1851','Mdewakanton and Wahpekute Dakota council at Mendota.'],
  ['1854-treaty-of-la-pointe','Signed at La Pointe, Wisconsin. The terms affected Fond du Lac, Grand Portage and Bois Forte in present Minnesota.'],
  ['us-treaty-with-the-chippewa-1855-0685','Signed in Washington. Article 2 includes Mille Lacs and Leech Lake lands.'],
  ['us-treaty-with-the-sioux-1858-0781','Mdewakanton and Wahpekute Dakota agreement signed in Washington concerning Minnesota River lands.'],
  ['us-treaty-with-the-sioux-1858-0785','Sisseton and Wahpeton Dakota agreement signed in Washington concerning Minnesota River lands.'],
  ['us-treaty-with-the-yankton-sioux-1858-0776','Article 8 concerns Yankton Dakota quarrying at Pipestone, Minnesota.'],
  ['us-treaty-with-the-winnebago-1846-0565','Signed in Washington. The Long Prairie chapter traces the subsequent Ho-Chunk removal to Minnesota.'],
  ['us-treaty-with-the-winnebago-1855-0690','Signed in Washington. The agreement concerns Ho-Chunk reservation lands near Long Prairie and the Blue Earth River.'],
  ['us-treaty-with-the-bois-fort-bands-of-chippewa-1856-22773','Unratified instrument made at a Grand Portage council in 1856.'],
  ['us-treaty-with-the-chippewa-bois-fort-band-1866-0916','Signed in Washington. The terms concern present-day northern Minnesota.'],
  ['us-treaty-with-the-chippewa-of-the-mississippi-1867-0974','Signed in Washington. The treaty describes White Earth land.'],
  ['us-treaty-with-the-chippewa-red-lake-and-pembina-bands-1863-0853','Signed at Old Crossing on the Red Lake River.'],
  ['us-treaty-with-the-chippewa-red-lake-and-pembina-bands-1864-0861','Supplement signed in Washington concerning the earlier Red Lake and Pembina agreement.']
]);

const peopleConnections = new Map([
  ['clyde-bellecourt','White Earth Ojibwe organizer and co-founder of the American Indian Movement in Minneapolis.'],
  ['dennis-banks','Leech Lake Ojibwe organizer and co-founder of the American Indian Movement in Minneapolis.'],
  ['george-morrison','Grand Portage Ojibwe artist whose mural is part of the Minneapolis American Indian Center.'],
  ['louise-erdrich','Turtle Mountain Ojibwe author and founder of Birchbark Books in Minneapolis.'],
  ['heid-e-erdrich','Ojibwe poet with documented literary work and public service in Minnesota.']
]);

const historicalMaps = [
  ['historic-mn-royce-minnesota-1-1899','First Minnesota sheet of the federal schedule. Compare its numbered claims in the Minnesota River valley, Red River country and Lake Superior watersheds with the treaty texts.'],
  ['historic-mn-royce-minnesota-2-1899','Second Minnesota sheet, with different selected tracts near Leech Lake, Long Prairie, Mille Lacs and other places.'],
  ['hist-p100-metis-red-river-1817','The earlier 1817 land agreement helps orient the Red River trade region discussed in the Minnesota Métis routes profile.']
];

const connectedStudies = new Map([
  ['bdote-and-fort-snelling-in-minnesota','Dakota history of the Minnesota and Mississippi river confluence.'],
  ['dakota-treaties-war-and-exile-in-minnesota','Dakota treaty councils, war, confinement, removal and return.'],
  ['four-dakota-nations-in-minnesota','Separate governments, land and teaching led by the four Dakota tribal nations.'],
  ['seven-ojibwe-nations-in-minnesota','Seven Ojibwe nations and the six-band Minnesota Chippewa Tribe.'],
  ['ojibwe-treaties-and-sandy-lake-remembrance','Treaty texts, removal policy and Ojibwe remembrance.'],
  ['manoomin-and-ojibwe-stewardship-in-minnesota','Ojibwe stewardship and community sources on manoomin.'],
  ['ho-chunk-ioway-and-metis-routes-in-minnesota','Separate histories of removal, travel and trade across Minnesota.'],
  ['tribal-colleges-and-native-language-work-in-minnesota','Tribal colleges and public sources for language education.']
]);

const rank = record => treatyConnections.has(record.slug)||peopleConnections.has(record.slug)||connectedStudies.has(record.slug)?10:0;

export function minnesotaCollection(input) {
  return regionalCollection(input, {
    mapReadings:historicalMaps,
    otherReadings:connectedStudies,
    otherTreaties:treatyConnections,
    otherPeople:peopleConnections,
    profileMaps:[['white-earth-nation','p100-white-earth-public-places-locator','White Earth Nation public places','Map marking White Earth, Mahnomen, Naytahwaush and Detroit Lakes.']],
    priority:rank
  });
}
