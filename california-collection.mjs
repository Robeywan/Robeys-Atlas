import {regionalCollection} from './regional-collection.mjs';

// Each note follows the linked biography, its sources and the associated Directory profiles.
// The teaching, organizing and sports connections are independent of community affiliation.
const otherPeople = new Map([
  ['katherine-siva-saubel', 'Cahuilla language teaching, leadership at Los Coyotes and the founding of the Malki Museum at Morongo'],
  ['lucy-telles', 'Miwok and Mono Lake Paiute basketry in Yosemite Valley'],
  ['julia-parker', 'Basket making and teaching at the Yosemite Museum'],
  ['tisina-ta-till-ium-parker', 'Textiles and family traditions from Mariposa and Yosemite'],
  ['gerald-clarke', 'Cahuilla artist from the Anza Valley whose work is also collected in Reno'],
  ['jean-lamarr', 'Northern Paiute and Achomawi artist with ties to Susanville'],
  ['kintpuash', 'Modoc resistance in the lava beds of northern California'],
  ['alan-wallace', 'Nisenan language and cultural work'],
  ['tiffany-adams', 'Chemehuevi and Nisenan connections in California art'],
  ['marshall-mckay', 'Yocha Dehe Wintun Nation and the recovery of land'],
  ['richard-milanovich', 'Leadership of the Agua Caliente Band of Cahuilla Indians'],
  ['lynn-valbuena', 'San Bernardino and the Yuhaaviatam of San Manuel Nation'],
  ['cinon-duro-mataweer', 'Ipai Kumeyaay leadership in San Diego County'],
  ['loren-bommelyn', 'Tolowa Dee-ni’ language and basketry'],
  ['joseph-giovannetti', 'A Tolowa Dee-ni’ runner at Eureka High School'],
  ['phil-jordon', 'From Willits High School to professional basketball'],
  ['ulysses-goode', 'Western Mono basket making at North Fork'],
  ['jamie-okuma', 'Beadwork and fashion through the La Jolla Band of Luiseño Indians'],
  ['susan-tweet-burdick', 'Yurok weaving and the California Indian Basket Weavers Association'],
  ['lisa-morehead-hillman', 'Karuk and Yurok basketry and the care of plants'],
  ['lanada-war-jack', 'Organizing at UC Berkeley and on Alcatraz Island'],
  ['richard-oakes', 'Native studies at San Francisco State and leadership at Alcatraz'],
  ['john-trudell', 'Spokesperson for Indians of All Tribes at Alcatraz and later chair of the American Indian Movement'],
  ['tommy-orange', 'Growing up in Oakland and writing There There'],
  ['hulleah-tsinhnahjinnie', 'Photography and teaching in Native American Studies at UC Davis'],
  ['victor-montejo', 'Jakaltek Maya scholar who chaired Native American Studies at UC Davis'],
  ['john-feodorov', 'Childhood in Whittier and family ties in New Mexico'],
  ['charlie-hill', 'Performing at the Comedy Store in Los Angeles'],
  ['ciena-alipio', 'Gymnastics at UCLA'],
  ['alissa-pili', 'Basketball at the University of Southern California'],
  ['neilson-powless', 'Ninth place in the 2016 Tour of California'],
  ['jonathan-cheechoo', 'Scoring the most goals in the NHL in 2005–06 with the San Jose Sharks'],
  ['sarah-winnemucca', 'Through Northern Paiute history across the Great Basin'],
  ['ralph-burns', 'Through Northern Paiute language teaching at Pyramid Lake in Nevada'],
  ['dat-so-la-lee', 'Through Washoe basketry in the Lake Tahoe and Carson Valley region'],
  ['ned-blackhawk', 'Through Western Shoshone history and the Great Basin'],
  ['washakie', 'Through the Shoshone profile, with a focus on Eastern Shoshone diplomacy in Wyoming'],
  ['eva-washakie-mcadams', 'Through the Shoshone profile and beadwork at Wind River in Wyoming'],
  ['cajeme', 'Through Yaqui history in Sonora, Mexico'],
  ['miriam-miranda', 'Through Garífuna organizing in Honduras'],
  ['andy-palacio', 'Through Garífuna music and language in Belize'],
  ['aurelio-martinez', 'Through Garífuna songs from Honduras'],
  ['sofia-blanco', 'Through Garífuna music in Labuga, Guatemala'],
  ['paul-nabor', 'Through Garífuna paranda in Punta Gorda, Belize'],
  ['wingston-gonzalez', 'Through Garífuna poetry in Guatemala']
]);

const otherReadings = new Map([
  ['achumawi-study', 'Language names and the eleven bands of the Pit River Tribe'],
  ['atsugewi-teaching-at-lassen', 'Atsugewi teachers and the Loomis Museum at Lassen'],
  ['klamath-and-salmon-river-war-1855-1856-deep-dive', 'The Yurok Tribe’s account of the gold rush and resistance in 1855'],
  ['arizona-and-the-colorado-river-indian-tribes', 'The reservation spans Arizona and California. This study focuses on Parker, Arizona.'],
  ['oregon-and-grand-ronde-restoration', 'Through Grand Ronde peoples with ancestral ties to northern California'],
  ['yuman-homelands-in-baja-california-and-the-colorado-delta', 'Kumeyaay, Kumiai and Cocopah histories across the international border'],
  ['comcaac-yoeme-yoreme-and-oodham-in-sonora', 'Through Yaqui communities in Sonora, Mexico'],
  ['nevada-and-the-pyramid-lake-paiute-tribe', 'Through Northern Paiute history and the lower Truckee River in Nevada'],
  ['utah-and-southern-paiute-landscapes', 'Through the Paiute profile, with a focus on Southern Paiute gardening in Utah'],
  ['wyoming-and-the-wind-river-reservation', 'Through the Shoshone profile, with a focus on Eastern Shoshone history in Wyoming'],
  ['idaho-shoshone-homelands-and-continuing-river-stewardship', 'Through Shoshone histories in Idaho and the Great Basin'],
  ['native-community-life-in-minneapolis-and-duluth', 'The American Indian Movement in Minnesota, where it began'],
  ['labuga-and-garifuna-caribbean-connections', 'Through Garífuna teaching in Labuga, Guatemala, and the Los Angeles diaspora'],
  ['garifuna-language-museums-and-music-in-belize', 'Through Garífuna language and music in Belize'],
  ['garifuna-history-and-voices-in-honduras', 'Through the Garífuna profile and the history of Roatán'],
  ['garifuna-coastal-land-and-community-rights', 'Through Garífuna communities in Honduras'],
  ['kriol-and-garifuna-voices-of-the-southern-caribbean', 'Through Garífuna language learning in Nicaragua'],
  ['garifuna-history-from-saint-vincent-to-roatan', 'Through Garífuna histories in Saint Vincent and Honduras']
]);

// The Xinka guide mentions a comparative national curriculum in Guatemala.
// That reference alone does not connect the subject of the guide to California.
const relevantStudy = g => g.slug !== 'xinka-government-education-and-language';
// These older links already occur in the profiles’ illustrated reading lists.
const readingLists = new Map([
  ['Achumawi_Study', ['achumawi']],
  ['Atsugewi_History_Culture_and_Living_Communities', ['atsuge','atsugewi','atsugewi-band-pit-river-tribe','pit-river-tribe']],
  ['Klamath_and_Salmon_River_War_1855_1856_Deep_Dive', ['hupa','karuk','yurok']]
]);
export function californiaStudies(slug, studyGuides) {
  return studyGuides.filter(g => relevantStudy(g) && g.directory?.includes(slug) && !readingLists.get(g.key)?.includes(slug));
}

// The OSU catalogue number identifies the instrument. The names below locate
// the councils described in the guides without assigning present-day signers.
const councils = new Map([
  ['21822', 'Camp Fremont near the Mariposa River'],
  ['21825', 'Camp Barbour on the San Joaquin River'],
  ['21824', 'Camp Belt on the Kings River'],
  ['21826', 'Stanislaus River crossing, later known as Knights Ferry'],
  ['21827', 'Camp Keyes, with different dates in the heading and text'],
  ['21828', 'Camp Burton on Paint Creek'],
  ['21829', 'Camp Persifer F. Smith at Tejon Pass'],
  ['21830', 'Camp Union near the Yuba River'],
  ['21831', 'Bidwell’s ranch on Chico Creek'],
  ['21832', 'Reading’s ranch on Cottonwood Creek'],
  ['21833', 'Camp Lu-pi-yu-ma at Clear Lake'],
  ['21834', 'Camp Fernando Feliz on the Russian River'],
  ['21835', 'Camp Colus on the Sacramento River'],
  ['21836', 'Fork of the Cosumnes River'],
  ['21838', 'Klamath and Trinity rivers, with a supplement near the Salmon River'],
  ['21868', 'Scott Valley and the upper Klamath River'],
  ['21839', 'Temecula Valley'],
  ['21849', 'Santa Ysabel']
]);

const mapReadings = new Map([
  ['historical-hoopa-trinity-river-1952', 'Hoopa Valley and the Trinity River in 1952'],
  ['historical-el-cajon-capitan-grande-1903', 'Capitan Grande before construction of El Capitan Dam'],
  ['historical-el-capitan-reservoir-1955', 'Compare the San Diego River canyon with the 1903 sheet'],
  ['historical-bidwell-bar-feather-1947', 'Compare the Feather River before and after Oroville Dam'],
  ['historical-oroville-dam-feather-1970', 'The new shoreline of Lake Oroville in 1970'],
  ['historical-monterey-and-carmel-1913', 'Monterey Bay and the Carmel Valley on an early twentieth-century map'],
  ['hist-p100-federal-reservations-1883', 'Find Hoopa Valley, Round Valley and Tule River on the federal map'],
  ['historical-us-reservations-1895-ou', 'Compare the federal representation of California reservations twelve years later'],
  ['historical-powell-1891', 'Compare older language classifications with the California language profiles'],
  ['historical-gallatin-1836', 'The Pacific coast as depicted in an early continental survey'],
  ['regional-anonymous-c1890', 'Compare the West Coast and Great Basin on a continental map']
]);

const profileMaps = [
  ['hoopa-valley-tribe-california','california-archive-north','Klamath River, Hoopa Valley and Round Valley in 1883','Detail of the Office of Indian Affairs map of reservations'],
  ['tule-river-indian-tribe-of-the-tule-river-reservation-california','california-archive-valley','Tulare Lake and Tule River in 1883','Federal map of the valley floor and foothills'],
  ['buena-vista-rancheria-of-mewuk-indians-of-california','d500-amador-buena-vista-1881','Buena Vista and Ione in 1881','Detail from an Amador County map'],
  ['big-pine-paiute-tribe-of-the-owens-valley','d500-big-pine-bishop-1913','Big Pine and the Sierra streams','The southern part of the 1913 Bishop quadrangle'],
  ['bishop-paiute-tribe','d500-bishop-own-1913','Bishop and the Owens River in 1913','A second view from the Bishop quadrangle'],
  ['big-valley-band-of-pomo-indians-of-the-big-valley-rancheria-california','d500-big-valley-clearlake-1958','Big Valley Rancheria and Clear Lake','The 1958 Lakeport quadrangle'],
  ['atwamsini-band-pit-river-tribe','d500-atwamsini-big-valley-1961','The Pit River and Ash Creek near Bieber','Detail of the 1961 U.S. Geological Survey map'],
  ['colorado-river-indian-tribes','nevada-archive-moapa-river','The lower Colorado River in 1883','The Colorado River Reservation on a federal map of the Southwest'],
  ['northern-paiute','nevada-archive-reservations','Pyramid Lake, Walker River and Duck Valley in 1883','Through Northern Paiute histories in the Great Basin'],
  ['karuk-tribe','california-places-klamath','From the northern coast to Scott Valley','Modern locator for the Klamath and Trinity rivers'],
  ['chilula','california-places-humboldt','Humboldt Bay and the Eel River valley','Modern locator from Trinidad to Fortuna and Rio Dell'],
  ['pomo','california-places-mendocino','The Mendocino and Sonoma coasts','Modern locator for places from Round Valley to Sonoma'],
  ['pinoleville-pomo-nation-california','california-places-lake','Clear Lake and the Ukiah Valley','Modern locator from Redwood Valley to Middletown'],
  ['wintu','california-places-shasta','From the Sacramento Valley to the mountains','Modern locator for the upper Sacramento watershed'],
  ['pit-river-tribe','california-places-pit','Pit River country and Surprise Valley','Modern locator near the Oregon and Nevada borders'],
  ['nisenan','california-places-foothills','From the Sacramento Valley to Nevada City','Modern locator for Chico, Oroville and the Sierra foothills'],
  ['wilton-rancheria-california','california-places-sacramento','From the Capay Valley to Placerville','Modern locator for Rumsey, Sacramento and Wilton'],
  ['southern-sierra-miwuk-nation','california-places-sierra','Stockton, the gold country and Yosemite Valley','Modern locator for Mariposa, El Portal and the Sierra foothills'],
  ['mono-lake-kootzadukaa-tribe','california-places-monoinyo','From Bridgeport to Owens Valley','Modern locator for Mono and Inyo counties'],
  ['santa-rosa-indian-community-of-the-santa-rosa-rancheria-california','california-places-southern-valley','From the foothills to Bakersfield','Modern locator for Fresno, Hanford and Porterville'],
  ['ramaytush','california-places-bay','From San Francisco Bay to Monterey Bay','Modern locator for both sides of the bays and the Salinas Valley'],
  ['chumash','california-places-central-coast','From Cambria to Oxnard','Modern locator for the central coast and Santa Ynez'],
  ['yaqui','california-places-piru','From the Santa Clara River valley to Los Angeles','Modern locator for Piru and neighboring places'],
  ['tataviam','california-places-southland','From Tehachapi to San Clemente','Modern locator for the Los Angeles Basin and surrounding areas'],
  ['cahuilla-band-of-indians','california-places-pass','From San Bernardino to the Coachella Valley','Modern locator for San Gorgonio Pass and nearby communities'],
  ['pechanga-band-of-indians','california-places-temecula','Temecula Valley and northern San Diego County','Modern locator for the San Luis Rey region'],
  ['kumeyaay','california-places-diego','From San Diego to the mountains','Modern locator for the coast and eastern San Diego County'],
  ['yuma-crossing','california-places-lower-river','From Fort Mojave to Fort Yuma','Modern locator along the Colorado River'],
  ['woodfords-community-of-the-washoe-tribe','nevada-places-tahoe','Lake Tahoe and Carson Valley','Modern locator for Washoe communities across the state line'],
  ['timbisha-shoshone-tribe','nevada-places-amargosa','The eastern Sierra and Death Valley','Modern locator from Bridgeport to the Amargosa Valley'],
  ['modoc','nevada-places-surprise','Across Surprise Valley and the Great Basin','Modern locator for northern California, Oregon and Nevada'],
  ['fort-mojave-indian-tribe-of-arizona-california-nevada','nevada-places-river','The Colorado River across three states','Modern locator from southern Nevada to the Colorado River Indian Reservation'],
  ['miwok','p100-miwok-california-places-locator','Selected Miwok places','Modern locator from Point Reyes to Yosemite'],
  ['ohlone','p100-ohlone-central-coast-locator','Places around San Francisco and Monterey bays','Modern locator for Mission Dolores, San Juan Bautista and Carmel'],
  ['chumash','p100-chumash-channel-locator','The Santa Barbara Channel','Modern locator for the islands and coast'],
  ['gabrielinotongva','p100-tongva-basin-locator','The Los Angeles Basin and coast','Modern locator for San Gabriel, Long Beach and Santa Catalina Island'],
  ['kumeyaay','p100-kumeyaay-borderlands-locator','Kumeyaay places across the border','Modern locator for San Diego, Tecate and San José de la Zorra'],
  ['avi-kwa-ame-national-monument','d500-avi-kwa-ame-blm-boundary','Avi Kwa Ame National Monument in Nevada','Through Fort Mojave advocacy in California and Nevada'],
  ['yaqui','p100-yaqui-river-locator','The Río Yaqui valley in southern Sonora','Through Yaqui family connections with Piru'],
  ['garifuna','p100-garifuna-caribbean-locator','Garífuna communities in the Caribbean','Through the history of the Garífuna diaspora in Los Angeles']
];

const first = new Set(['katherine-siva-saubel','lucy-telles','gerald-clarke','loren-bommelyn',
  'achumawi-study','atsugewi-teaching-at-lassen','klamath-and-salmon-river-war-1855-1856-deep-dive']);
const route = g => g.slug || g.key.toLowerCase().replaceAll('_','-');
function priority(g) {
  const slug = route(g);
  if (g.region === 'California') return 10;
  if (slug.endsWith('-22368')) return 9;
  if (first.has(slug)) return 8;
  if (['arizona-and-the-colorado-river-indian-tribes','oregon-and-grand-ronde-restoration'].includes(slug)) return 7;
  if (otherPeople.has(slug) && !otherPeople.get(slug).startsWith('Through ')) return 6;
  return 0;
}

export function californiaCollection(input) {
  const otherTreaties = new Map([
    ['us-agreement-with-the-yuma-1893-22368','Fort Yuma in California and the proposed transfer of land'],
    ['us-treaty-with-the-shoshone-bannock-and-sheepeater-1868-22851','Through the Shoshone profile. This council met in Montana Territory.'],
    ['us-agreement-with-the-apache-mohave-and-yuma-of-san-carlos-reservation-1896-22384','Related reading on the San Carlos Reservation in Arizona'],
    ['us-treaty-with-the-indians-along-the-coast-of-oregon-1855-22572','Through Chetco history on the Oregon coast'],
    ['vc-garifuna-peace-1773','Through Garífuna history on Saint Vincent in the Caribbean']
  ]);
  for (const g of input.treatyCollection.guides) {
    if (g.region !== 'California') continue;
    const council = councils.get(g.slug.split('-').at(-1));
    if (council) otherTreaties.set(g.slug, 'Unratified · ' + council);
  }
  return regionalCollection({...input, studyGuides:input.studyGuides.filter(guide =>
    guide.regionIds?.includes(input.region.id) || relevantStudy(guide))}, {
    mapReadings, otherReadings, otherPeople, otherTreaties, profileMaps, priority
  });
}

