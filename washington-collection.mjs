import {regionalCollection} from './regional-collection.mjs';

// Documented connections beyond a person's nation or place of birth.
const otherPeople = new Map([
  ['adeline-garcia','Community leadership in Seattle'],
  ['boo-balkan-foster','Education in Seattle'],
  ['carol-emarthle-douglas','Basketry in Seattle'],
  ['gail-t-morris','Native education in Seattle schools'],
  ['kim-ironroad','Work in Seattle'],
  ['laverne-wise','Seattle Indian Health Board'],
  ['david-a-boxley','Dance groups in Seattle'],
  ['ahman-green','Professional football in Seattle'],
  ['sarah-winnemucca','Advocacy for families confined at Yakama']
]);

// Washington State and Washington, D.C. share a label in older records.
// Use specific councils, agreements and communities instead of title matching.
const otherTreaties = new Map([
  ['medicine-creek-1854','Southern Puget Sound and the Medicine Creek council'],
  ['point-elliott-1855','Mukilteo and Puget Sound'],
  ['us-treaty-with-the-sklallam-1855-0674','The Point No Point council on the Kitsap Peninsula'],
  ['neah-bay-1855','Makah treaty at Neah Bay'],
  ['yakama-1855','The Walla Walla council and the Yakama Nation'],
  ['walla-walla-umatilla-1855','The Walla Walla council'],
  ['nez-perce-1855','The Walla Walla council'],
  ['us-treaty-with-the-quinaielt-etc-1855-0719','Negotiations on the Olympic coast and at Olympia'],
  ['us-treaty-with-the-nez-perce-1858-22602','Nez Perce relations with the army in Washington Territory'],
  ['us-treaty-with-the-spokane-1858-22608','Spokane country in eastern Washington'],
  ['us-agreement-with-the-spokane-1887-22316','Spokane communities and relocation'],
  ['us-agreement-with-the-indians-of-colville-reservation-1891-22351','Colville Reservation in northeastern Washington'],
  ['us-agreement-with-the-indians-of-colville-reservation-1905-22453','Colville Reservation in northeastern Washington'],
  ['us-agreement-with-the-yakima-1894-22373','Wenatshapam fishery and the agreement of 1894'],
  ['us-agreement-with-the-indians-of-port-madison-reservation-1904-22452','Port Madison on Puget Sound'],
  ['us-agreement-with-the-columbia-and-colville-1883-1073','Columbia and Colville reservations in Washington Territory']
]);
const mapReadings = [
  ['regional-lewis-clark-1814','Follow the Snake and Columbia rivers to the Pacific'],
  ['historical-gallatin-1836','Compare the names used for communities of the Pacific Northwest'],
  ['historical-powell-1891','Language groupings as recorded by the Bureau of American Ethnology'],
  ['regional-anonymous-c1890','Compare regional labels in a continental overview'],
  ['hist-p100-federal-reservations-1883','Washington Territory in an 1883 federal survey of reservations'],
  ['historical-us-reservations-1895-ou','Compare the 1895 federal map with the 1883 edition']
];
const profileMaps = [
  ['makah-tribe','olympic','The Olympic Peninsula and the strait'],
  ['quinault-indian-nation','coast','The Olympic coast and Grays Harbor'],
  ['chinook-indian-nation','willapa','Willapa Bay and the lower Columbia'],
  ['cowlitz-indian-tribe','vancouver','Southwest Washington and the Columbia'],
  ['lummi-nation','north','Bellingham Bay and the northern islands'],
  ['kukutali-preserve','skagit','The Skagit and Stillaguamish rivers'],
  ['duwamish','sound','Seattle and the central Puget Sound'],
  ['northwest-indian-fisheries-commission','hood','Hood Canal and southern Puget Sound'],
  ['muckleshoot-indian-tribe','rainier','Tacoma, Olympia and the Cascade foothills'],
  ['colville','okanogan','The Okanogan and upper Columbia'],
  ['wenatchi','chelan','Lake Chelan and the Wenatchee Valley'],
  ['kalispel','spokane','The Spokane and Pend Oreille rivers'],
  ['confederated-tribes-and-bands-of-the-yakama-nation','yakima','Yakima Valley and the Columbia Plateau'],
  ['cayuse','palouse','The Snake and Columbia river country']
].map(([slug,id,title])=>[slug,'washington-places-'+id,title,'Modern locator map using Census place names']);
const priority = item => {
  if(['medicine-creek-1854','point-elliott-1855','neah-bay-1855','yakama-1855'].includes(item.slug))return 10;
  if(otherTreaties.has(item.slug))return 9;
  if(otherPeople.has(item.slug))return 5;
  return 0;
};
export function washingtonCollection(input) {
  return regionalCollection(input,{mapReadings,profileMaps,priority,otherPeople,otherTreaties,otherReadings:new Map()});
}
