// These labels come from the Directory's editorial record types. A regional
// listing says which records readers can explore, independent of legal status.
const peoples = /^(?:people|peoples|related peoples|wider grouping \/ peoples|distinct indigenous people|indigenous people|apache people|shoshone people|historical (?:indigenous |native |miami-speaking )?people|historical language \/ regional peoples|constituent people|village and people|confederacy|language-linked grouping)\b/i;
const nations = /^(?:(?:named |federally recognized |state-recognized |contemporary |named contemporary |collective )?tribal (?:government|nation|community|band|town)|first nation|pueblo nation|shoshone tribal nation|(?:autonomous )?constituent band|historical comanche band|navajo nation chapter|chapter of the navajo nation|washoe tribal community)\b/i;
const communities = /^(?:community$|local community|contemporary community|native community and service area|indigenous community and public cultural resource|named community within a tribal nation|historic Métis community|historical (?:indigenous|dakota|hasinai(?:-caddo)?|pueblo) community|named tribal community|alaska native community|named alaska native (?:tribal )?community|community named in a federal cross-reference|regional tribal government|iñupiat community and tribal government|iñupiaq village and historical place|tlingit community|umbrella people|tribal council or organization)\b/i;
const communityProfiles = new Set([
  'adak','cadohadacho','eufaula','little-earth-of-united-tribes','minnesota-chippewa-tribe','mendota-mdewakanton-dakota-tribal-community','taovaya','tawakoni','waco','chippewa','atsuge','black-river-band-ojibwe','jumano','thlopthlocco-tribal-town','kialegee-tribal-town',
  'akokisa','apasxam','central-texas-cherokee-township','cherokee-citizens-league-of-southeast-texas','cherokee-community-of-north-texas',
  'chickasaw-community-council-of-central-texas','coco','cujane','east-texas-chickasaw-citizen-connection','hasinai',
  'houston-chickasaw-citizen-connection','karankawa','manam','mayeye','mount-tabor-indian-community','nacogdoche','nacono','nasoni',
  'north-texas-chickasaw-citizen-connection','panasiu','south-texas-chickasaw-citizen-connection','tap-pilam-coahuiltecan-nation',
  'west-texas-chickasaw-citizen-connection','yowani-choctaw']);
const museum = /\b(?:museum|museums)\b/i;
const museumSubject = /\b(?:collection|collections)\b/i;
const site = /\b(?:archaeological (?:site|center|landscape)|historic(?:al)? (?:site|place|landscape|trail|home|village|mission|park|landmark)|preserve|state park|national (?:park|monument|historical park|historic site|wildlife refuge|battlefield)|world heritage site|boarding school history|ceremonial landscape)\b/i;
// For records with a broad editorial type, the profile and its cited visitor
// materials establish whether the location operates a public museum or exhibits.
const museumCenters = new Set([
  'chickasaw-cultural-center','hocokata-ti','creek-nation-council-house','yellowstone-tribal-heritage-center',
  'bears-ears-education-center','daybreak-star-indian-cultural-center','duwamish-longhouse-and-cultural-center',
  'eastern-shoshone-tribal-cultural-center','hibulb-cultural-center-and-natural-history-preserve',
  'huhugam-heritage-center','indian-pueblo-cultural-center','makah-cultural-and-research-center',
  'mha-interpretive-center','national-historic-trails-interpretive-center','northern-arapaho-experience-room',
  'oglala-lakota-college-historical-center','phoenix-indian-school-visitor-center','poeh-cultural-center','sacajawea-center-in-salmon',
  'san-carlos-apache-cultural-center','tamastslikt-cultural-institute',
  'turtle-mountain-chippewa-heritage-center','wanapum-heritage-center','white-river-visitor-center','ysleta-del-sur-pueblo-cultural-center'
]);
const exceptionalSites = new Set([
  'amistad-national-recreation-area','cherokee-female-seminary','chickasaw-national-recreation-area','lake-meredith-national-recreation-area',
  'bear-butte','jeffers-petroglyphs','traverse-des-sioux-and-treaty-site-history-center','sandy-lake-tragedy-and-ojibwe-remembrance','delaware-town','etzanoa','grand-village-of-the-kickapoo','heart-of-the-monster-and-nimiipuu-public-history',
  'huff-indian-village','lolo-trail-and-pass','menoken-indian-village','mha-nation-earth-lodge-village','nimiipuu-camas-prairie-and-tolo-lake',
  'pueblo-bonito','ute-mountain-tribal-park','uxbenka-and-santa-cruz','weippe-prairie-and-nimiipuu-camas','white-bird-and-the-flight-of-1877'
]);

// A reviewed category takes priority over the wording of an entry's title.
// These are collection labels, independent of recognition or jurisdiction.
const reviewedTabs = new Set(['Tribes','Museums','Historic Sites','Other Entries']);
export function regionalProfileCategory({slug,kind,name,regionalCategory}) {
  if (regionalCategory !== undefined) {
    if (!reviewedTabs.has(regionalCategory)) throw Error('Invalid regional category for '+slug);
    return regionalCategory;
  }
  if (communityProfiles.has(slug) || [peoples,nations,communities].some(pattern => pattern.test(kind))) return 'Tribes';
  if (museumCenters.has(slug) || museum.test(name) || (museum.test(kind) && !/museum or cultural center/i.test(kind) && !museumSubject.test(kind))) return 'Museums';
  if (exceptionalSites.has(slug) || site.test(kind) || site.test(name)) return 'Historic Sites';
  return 'Other Entries';
}
