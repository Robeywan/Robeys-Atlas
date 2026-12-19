// Read each venue together with the heading, testimony, certificates and any
// later legislation printed with it. Place labels are public orientation aids.
import assert from 'node:assert/strict';

const references={
  'loc-temecula':{
    publisher:'Pechanga Band of Indians',title:'Facts or Myths',
    url:'https://pechanga-nsn.gov/culture/facts-or-myths',
    detail:'Pechanga’s account of the unratified Treaty of Temecula and the history of the village.'
  },
  'loc-california':{
    publisher:'U.S. Government Publishing Office',title:'Senate hearing reprint of the California agreements',
    url:'https://www.govinfo.gov/content/pkg/CHRG-96shrg58439O/pdf/CHRG-96shrg58439O.pdf#page=101',
    detail:'Page 97. The June 10 agreement at Camp Persifer F. Smith uses two spellings for the pass.'
  },
  'loc-modoc':{
    publisher:'Modoc Nation',title:'Modoc Nation History',
    url:'https://modocnation.com/modoc-nation-history/',
    detail:'The Nation’s history of the Valentine’s Day agreement and the circumstances of the October 1864 treaty.'
  },
  'loc-yreka':{
    publisher:'Southern Oregon Historical Society',title:'1864 Oregon Superintendency Correspondence',
    url:'https://truwe.sohs.org/files/1864%20superintendency.html',
    detail:'In his report dated March 2, 1864, Elijah Steele describes a council near Yreka on the fourteenth of the previous month.'
  },
  'loc-phoenix':{
    publisher:'Western Carolina University',title:'Cherokee Phoenix, Laws, June 4, 1828',
    url:'https://www.wcu.edu/library/DigitalCollections/CherokeePhoenix/Vol1/no15/laws-page-1-column-1b.html',
    detail:'Volume 1, no. 15, page 1. The boundary provision names the Chattahoochee and Coosa rivers.'
  },
  'loc-grand-river':{
    publisher:'Grand River Bands of Ottawa Indians',title:'About the Grand River Bands',
    url:'https://www.grandriverbands.com/about/',
    detail:'The Bands describe their history along the Grand River in Michigan.'
  },
  'loc-wyandotte':{
    publisher:'Wyandotte Nation',title:'Our History',
    url:'https://wyandotte-nation.org/culture/our-history/',
    detail:'Removal in 1843 and the Wyandot community at the confluence of the Kansas and Missouri rivers.'
  },
  'loc-kansas-city':{
    publisher:'Kansas Historical Society',title:'Downtown Kansas City, Kansas, historic resources survey',
    url:'https://www.kansashistory.gov/resource/survey/DowntownKCK-SurveyReportFINAL.pdf#page=18',
    detail:'Historical context for Wyandot settlement in what is now Kansas City, Kansas.'
  },
  'loc-siletz':{
    publisher:'Confederated Tribes of Siletz Indians',title:'Charles Wilkinson, The People Are Dancing Again',
    url:'https://ctsi.nsn.us/wp-content/uploads/2023/12/Chapter_6_The_People_Are_Dancing_Again.pdf#page=3',
    detail:'Chapter 6. The Rogue River agreements and the pressure on Native lands in southern Oregon.'
  },
  'loc-table-rock':{
    publisher:'David G. Lewis, The Quartux Journal',title:'Two Treaties of General Joseph Lane and Chief Jo, Rogue River',
    url:'https://ndnhistoryresearch.com/2016/12/23/two-treaties-of-general-joseph-lane-and-chief-jo-rogue-river/',
    detail:'The account distinguishes the September 8 peace treaty from the September 10 land agreement.'
  },
  'loc-humboldt':{
    publisher:'Utah State University Press, via the Library of Congress',title:'Dale L. Morgan, Shoshonean Peoples and the Overland Trails',
    url:'https://tile.loc.gov/storage-services/master/gdc/gdcebookspublic/20/20/71/99/12/2020719912/2020719912.pdf#page=113',
    detail:'The 1855 discussions in the Humboldt River valley, PDF page 113.'
  },
  'loc-defiance':{
    publisher:'San Juan School District, via ERIC',title:'Clyde Benally and others, A Utah Navajo History',
    url:'https://files.eric.ed.gov/fulltext/ED230347.pdf#page=126',
    detail:'Page 117. See the account of the December 1858 peace negotiations.'
  },
  'loc-navajo':{
    publisher:'U.S. War Department',title:'Military correspondence concerning New Mexico',
    url:'https://www.latinamericanstudies.org/19-century/New_Mexico_Affairs.pdf#page=19',
    detail:'Report of the Secretary of War, p. 273. Fort Defiance and the peace terms of December 25, 1858.'
  },
  'loc-platte':{
    publisher:'South Dakota State Archives',title:'Upper Platte Agency',
    url:'https://history.sd.gov/archives/forms/indian%20archives/Indian%20Archives%20Project/upperplatte.pdf#page=1',
    detail:'Indian Archives Project. Agency history and its connection with Fort Laramie.'
  },
  'loc-armstrong':{
    publisher:'Oklahoma Historical Society',title:'Dennis Miles, The Armstrong Academy’s History as Part of the Choctaw Educational System',
    url:'https://gateway.okhistory.org/ark%3A/67531/metadc2016981/m2/1/high_res_d/2011-v89-n03_COO_Miles.pdf#page=8',
    detail:'See the discussion of Armstrong Academy in the Choctaw Nation, PDF page 8.'
  },
  'loc-frog-lake':{
    publisher:'Frog Lake First Nation',title:'Declaration of Claim, SCT-6002-22',
    url:'https://atssc-rwut.sct-trp.ca/apption/cms/UploadedDocuments/20226002/001-SCT-6002-22-Doc1.pdf#page=3',
    detail:'The First Nation’s account of the August 19, 1878 adhesion at Sounding Lake. This is a party’s account in the Specific Claims Tribunal record.'
  },
  'loc-edmonton':{
    publisher:'Edmonton Public Library',title:'Edmonton, A City Called Home · Papaschase',
    url:'https://www2.epl.ca/EdmontonACityCalledHome/Papaschase.cfm',
    detail:'The Treaty 6 negotiations at Fort Edmonton in September 1878.'
  },
  'loc-michel':{
    publisher:'University of Northern British Columbia',title:'Michael A. Landry, The Iroquois: Voyageurs of the North-West and Oregon Territories',
    url:'https://unbc.arcabc.ca/_flysystem/repo-bin/2020-05/unbc_59044.pdf#page=113',
    detail:'See the account of the September 18, 1878 adhesion, PDF page 113.'
  },
  'loc-colville':{
    publisher:'U.S. Government Publishing Office',title:'Congressional Record, volume 15, p. 2571',
    url:'https://www.govinfo.gov/content/pkg/GPO-CRECB-1884-pt3-v15/pdf/GPO-CRECB-1884-pt3-v15-14-2.pdf#page=15',
    detail:'The 1884 discussion records the delegation’s visit to Washington and the July 7, 1883 agreement.'
  },
  'loc-kalispel':{
    publisher:'U.S. Government Publishing Office',title:'Agreement with the Lower Pend d’Oreille or Kalispel, congressional printing',
    url:'https://www.govinfo.gov/content/pkg/SERIALSET-02892_00_00-016-0017-0000/pdf/SERIALSET-02892_00_00-016-0017-0000.pdf#page=9',
    detail:'U.S. Congressional Serial Set 2892. Compare the Sand Point dateline, interpreter’s certificate and subsequent signatures.'
  },
  'loc-dakota':{
    publisher:'State Historical Society of North Dakota',title:'Standing Rock Oyate',
    url:'https://www.ndstudies.gov/curriculum/high-school/standing-rock-oyate',
    detail:'The reservation in North and South Dakota and the division of the Great Sioux Reservation.'
  },
  'loc-pawnee':{
    publisher:'U.S. Government Publishing Office',title:'The Pawnee Tribe of Indians, Senate Document 311, 66th Congress',
    url:'https://www.govinfo.gov/content/pkg/SERIALSET-07794_00_00-005-0311-0000/pdf/SERIALSET-07794_00_00-005-0311-0000.pdf#page=8',
    detail:'U.S. Congressional Serial Set 7794. The November 23, 1892 agreement and the Pawnee Reservation.'
  }
};

export function addLocations(events,places,sources){
  // Preserve the published historical headings and the distinct roles of
  // a venue, an affected area and a later effective date or proclamation.
  const byId=new Map(events.map(e=>[e.id,e]));
  Object.assign(sources,references);
  const canada='Crown-Indigenous Relations and Northern Affairs Canada';
  function context(id,key,name,region,code,description,ref,additional){
    const e=byId.get(id);
    assert(e.places.length===1&&!places[key],id);
    const citation='location-'+key;
    if(ref)sources[citation]=ref;
    const refs=ref?[citation]:[];
    places[key]={name,region,regionIds:[code],accuracy:description+' ',source:ref?citation:e.sources[0],additionalSources:ref?[e.sources[0]]:[]};
    e.places.push(key);
    e.placeNote=description;
    e.sources.push(...refs);
    e.reviewedAt='2026-12-19';
    if(!additional)return;
    const later=byId.get(id+'-'+additional);
    assert(!later.places.length&&later.contextPlaces.includes(e.places[0]),id);
    later.contextPlaces=[...later.contextPlaces,key];
    later.sources=[...new Set([...later.sources,...refs])];
    later.placeNote=additional==='effective-date'?'The community identifies where the agreement was signed. The effective date applies to the agreement, including its marine provisions.':'The land reference comes from the agreement. It does not locate this proclamation.';
    later.reviewedAt='2026-12-19';
  }
  context('nunavik-inuit-2006','kuujjuaq-signing','Kuujjuaq','Québec','CA-QC',
    'The signature clause names Kuujjuaq. The agreement concerns the Nunavik Marine Region. The mainland reference identifies the signing community only.',
    {publisher:canada,title:'Nunavik Inuit Land Claims Agreement',url:'https://www.rcaanc-cirnac.gc.ca/eng/1320425236476/1551119558759',detail:'Signature clause, Kuujjuaq, December 1, 2006.'},'effective-date');
  sources['nunavik-in-force']={publisher:canada,title:'Comprehensive land claims · status of negotiations',url:'https://www.rcaanc-cirnac.gc.ca/eng/1373385502190/1542727338550',detail:'Nunavik Inuit Land Claims Agreement, effective date of July 10, 2008.'};
  const effective=byId.get('nunavik-inuit-2006-effective-date');
  effective.sources.push('nunavik-in-force');
  context('ca-eeyou-marine-region-2010','chisasibi-signing','Chisasibi','Québec','CA-QC',
    'Chisasibi is the signing community identified in the joint announcement. The mainland reference cannot depict the offshore agreement area.',
    {publisher:'Government of Canada',title:'Land Claims Agreement With the Crees of Eeyou Istchee',url:'https://www.canada.ca/en/news/archive/2010/07/land-claims-agreement-crees-eeyou-istchee-quebec-fulfilling-long-standing-promises.html',detail:'Signing announcement from Chisasibi, July 7, 2010.'},'effective-date');
  context('us-treaty-with-the-creeks-1827-0284','creek-cession-georgia-1827','Muscogee cession in Georgia, 1827','Georgia','US-GA',
    'The parties describe remaining Muscogee lands within the limits of Georgia. This reference identifies the land affected. The shared Creek Agency heading does not fix the signing site.',null,'proclamation');
  context('us-treaty-with-the-creeks-and-seminole-1845-0550','little-river-1845','Little River in the Creek Nation','Oklahoma','US-OK',
    'Article 5 concerns Seminole relocation to Little River in the western Creek Nation. Oklahoma is a modern reference for those lands. The 1845 agency name alone cannot locate the signing.',
    {publisher:'Seminole Nation Museum',title:'Into the West',url:'https://seminolenationmuseum.org/into-the-west/',detail:'Seminole settlement in the Creek Nation in Indian Territory before the 1856 agreement.'},'proclamation');
  function link(id,key,note,extra=[],context=false){
    const e=byId.get(id),p=places[key];
    assert(e&&p&&(!e.places.length||e.places.join()==='region-california'),id);
    const primary=e.sources[0];
    const refs=extra.map(k=>typeof k==='number'?id+':'+k:'loc-'+k);
    e.sources=[...new Set([...e.sources,...refs])];
    if(context)e.contextPlaces=[key];
    else e.places=[key,...e.places];
    e.placeNote=note;
    e.reviewedAt='2026-12-19';
    p.additionalSources=[...new Set([...(p.additionalSources||[]),primary,...refs])].filter(k=>k!==p.source);
  }
  function area(id,key,name,region,codes,note,extra=[],context=false){
    assert(!places[key],key);
    places[key]={name,region,regionIds:codes.split(' '),source:byId.get(id).sources[0],
      accuracy:'The label identifies a historical reference in the cited account. '};
    link(id,key,note,extra,context);
  }
  function action(id,type,description){
    const e=byId.get(id);
    e.type=type;
    e.treaties[id]=description;
  }

  // Preserve California’s statewide chronology and its permanent place URL.
  function california(id,key,name,note,extra){
    area(id,'california-'+key,name,'California','US-CA',note,extra);
  }
  california('us-treaty-with-the-si-yan-te-etc-1851-21822','fremont','Camp Fremont',
    'The March 19 instrument names Camp Fremont. Its name alone cannot locate it in the modern city of Fremont.');
  california('us-treaty-with-the-howechees-etc-1851-21825','barbour','Camp Barbour on the San Joaquin River',
    'The April 29 agreement places Camp Barbour on the San Joaquin. The river provides context for the council, separate from the lands proposed in the articles.');
  california('us-treaty-with-the-taches-cah-wai-etc-1851-21824','belt','Camp Belt on the Kings River',
    'The May 13 agreement names Camp Belt on the Kings River. Camp Keyes appears in a separate California agreement.');
  california('us-treaty-with-the-iou-ol-umnes-we-chillas-etc-1851-21826','stanislaus','Dent and Vantine’s Crossings on the Stanislaus River',
    'The opening of the May 28 agreement identifies the crossings by name and places them on the Stanislaus River.');
  california('us-treaty-with-the-ko-ya-te-wo-a-si-etc-1851-21827','keyes','Camp Keyes on the Cah-wai River',
    'The map label follows the historical river name in the agreement. The date shown follows the heading.');
  california('us-treaty-with-the-chu-nute-wo-wol-etc-1851-21828','burton','Camp Burton on Paint Creek',
    'The June 3 text names Camp Burton and Paint Creek. A historical stream name is insufficient to identify a particular modern crossing.');
  california('us-treaty-with-the-castake-texon-etc-1851-21829','persifer-smith','Camp Persifer F. Smith',
    'The printed heading uses “Texan” and the opening uses “Texon.” The Interior Department’s account identifies the location as Tejon Pass.',['california',5]);
  california('us-treaty-with-the-das-pia-ya-ma-do-etc-1851-21830','union','Camp Union near the Yuba River',
    'The July 18 agreement places the camp near the Yuba River. Only the state is shaded because the account does not fix a particular stretch of bank.');
  link('us-treaty-with-the-mi-chop-da-es-kuin-etc-1851-21831','chico',
    'The Mechoopda Indian Tribe identifies Luck-y-an of the Mechoopda among the headmen who signed. The city marker gives the general setting along Chico Creek.',[5]);
  california('us-treaty-with-the-noe-ma-etc-1851-21832','readings-ranch','Reading’s Ranch on Cotton Wood Creek',
    'The August 16 text names Reading’s Ranch on Cotton Wood Creek. The ranch name distinguishes this meeting from the earlier Chico Creek agreement.');
  california('us-treaty-with-the-ca-la-na-po-etc-1851-21833','lu-pi-yu-ma','Camp Lu-pi-yu-ma at Clear Lake',
    'The August 20 agreement names a camp at Clear Lake. The lake identifies the wider setting without placing a marker at a village.');
  california('us-treaty-with-the-sai-nell-yu-ki-as-etc-1851-21834','fernando-feliz','Camp Fernando Feliz on the Russian River',
    'The August 22 text identifies Camp Fernando Feliz on the Russian River. It records a separate meeting two days after the Clear Lake agreement.');
  california('us-treaty-with-the-colus-willays-etc-1851-21835','colus','Camp Colus on the Sacramento River',
    'The September 9 text places Camp Colus on the Sacramento River. The statewide reference avoids equating the camp with a particular site in present-day Colusa.');
  california('us-treaty-with-the-cu-lu-yas-si-etc-1851-21836','cosumnes','Fork of the Cosumnes River',
    'The September 18 text places the meeting at a fork of the Cosumnes. No present-day branch or exact confluence is assumed.');
  california('us-treaty-with-the-pohlik-or-lower-klamath-etc-1851-21838','klamath','Camp Klamath at the Trinity and Klamath rivers',
    'The October 6 instrument names Camp Klamath where the two rivers meet. The supplemental text dated October 12 is a separate step.');
  california('us-treaty-with-the-upper-klamath-shasta-and-scott-s-river-1851-21868','scotts-valley','Scott’s Valley in northern California',
    'The November agreement uses a historical Shasta County designation. The valley reference follows the agreement without applying modern county limits.');
  link('us-treaty-with-the-san-louis-rey-etc-1852-21839','temecula',
    'The January 5 text names the village of Temecula. The Pechanga Band recounts the community’s experience of the unratified agreement. The city marker gives orientation only.',['temecula']);
  california('us-treaty-with-the-dieguino-1852-21849','santa-ysabel','Santa Ysabel in southern California',
    'The January 7 agreement identifies Santa Ysabel as the village where this council met, two days after the Temecula agreement. No village location is plotted.');
  link('us-agreement-with-the-modoc-1864-22664','yreka',
    'The Modoc Nation recounts the Valentine’s Day agreement of February 14, 1864. Elijah Steele’s March report places the council near Yreka. The October treaty involving the Klamath, Modoc and Yahooskin followed separately.',['modoc','yreka']);

  // Titles in the compilations may refer to a territory, an agency, or the
  // subject of an agreement rather than its execution site. Keep these distinct.
  link('us-treaty-with-the-chickasaws-1794-22247','philadelphia',
    'A 1799 statute refers to a July 15, 1794 agreement at Philadelphia concerning an annuity in goods. A 1939 letter reports that the earlier search for the original was unsuccessful.');
  area('us-treaty-with-the-creek-and-cherokee-indians-1822-22940','boundary-chattahoochee-coosa','Chattahoochee and Coosa river boundary','Georgia and Alabama','US-GA US-AL',
    'The first article describes a line from Buzzard Roost on the Chattahoochee toward the Coosa. The Cherokee Phoenix later printed the boundary provision. The rivers identify the subject of the agreement.',['phoenix']);
  area('us-treaty-with-the-choctaw-1830-22879','choctaw-mississippi','Choctaw lands in Mississippi','Mississippi','US-MS',
    'The March proposal addresses Mississippi’s assertion of jurisdiction over Choctaw people. It predates the Treaty of Dancing Rabbit Creek. The state identifies the dispute, without assigning the March negotiations a venue.');
  area('us-agreement-with-the-ottawa-1831-22660','ottawa-grand-river','Grand River in Michigan','Michigan','US-MI',
    'The agreement identifies the Ottawa of Grand River. The Grand River Bands describe their communities along that river in Michigan. The record does not establish where the representatives met.',['grand-river']);
  area('us-treaty-with-the-sioux-1836-0466','missouri-river-tract','Lands between Missouri’s former western boundary and the Missouri River','Missouri','US-MO',
    'The 1836 instrument concerns a tract the United States proposed to add to Missouri. It refers back to a treaty at Prairie du Chien without establishing a signing there in 1836.');
  link('us-agreement-with-the-delawares-and-wyandot-1843-1048','kansas-city-kansas',
    'The Lenape and Wyandot agreement distinguishes a gift of three sections at the meeting of the Kansas and Missouri rivers from the sale of another 36 sections to the west. Kansas City locates the general area of those lands.',['wyandotte','kansas-city']);
  area('us-treaty-with-the-rogue-river-indians-1851-22526','rogue-river-peace','Rogue River country in southern Oregon','Oregon','US-OR',
    'The July 1851 agreement concerned peace between Native people of the Rogue River country and Oregon territorial authorities. The river country provides regional context for the negotiations with Governor Gaines.',['siletz']);
  link('us-agreement-with-the-rogue-river-1853-1049','region-table-rock-near-rogue-river-oregon-territory',
    'The September 8 peace agreement at Table Rock preceded a separate land agreement on September 10. The two instruments have different terms and ratification histories.',['table-rock']);
  area('us-treaty-with-the-shoshone-1855-22566','humboldt-valley','Humboldt River valley','Nevada','US-NV',
    'The 1855 account identifies Shoshone people of the Humboldt River valley. The reference to Utah Territory reflects the administration of the time. This stretch of the river lies in present-day Nevada.',['humboldt']);
  link('us-treaty-with-the-navajo-1858-22609','fort-defiance',
    'Military correspondence places the December 25, 1858 peace terms at Fort Defiance, then in New Mexico Territory. The modern community lies in Arizona.',['defiance','navajo']);
  area('us-agreement-with-the-arapaho-and-cheyenne-1863-22662','upper-platte-agency','Upper Platte Agency','Wyoming','US-WY',
    'Agent John Loree’s certificate is dated August 19 at the Upper Platte Agency. The archive connects the agency with Fort Laramie. The dateline does not identify where each person signed.',['platte']);
  area('us-treaty-with-the-chickasaw-1865-22623','armstrong-academy','Armstrong Academy in the Choctaw Nation','Oklahoma','US-OK',
    'Article III names Armstrong Academy as the intended site of a future council on September 1. The provision does not place the July 14 Chickasaw agreement there.',['armstrong']);
  area('us-treaty-with-the-tonto-pinal-sierra-mescal-and-aravipa-bands-of-apache-1866-22651','san-pedro-gila','San Pedro, Arivapa and Gila rivers','Arizona','US-AZ',
    'Article IV discusses possible lands in Arizona Territory with reference to the San Pedro, Arivapa and Gila rivers. Neither a surveyed reservation nor a council site is shown.');
  area('us-convention-with-the-jicarilla-apache-1873-22476','jicarilla-new-mexico','Cimarron, Tierra Amarilla and Abiquiu','New Mexico','US-NM',
    'The preamble concerns Jicarilla communities living near these New Mexico places. The opening gives December 10, 1873, while the closing testimony is dated December 20. Neither date fixes a meeting place.');
  link('us-agreement-with-the-columbia-and-colville-1883-1073','washington-dc',
    'The Congressional Record describes the delegation’s journey to Washington, DC, and the July 7, 1883 agreement. The place refers to negotiations in the federal capital, distinct from the lands in Washington Territory.',['colville']);
  link('us-agreement-with-the-lower-pend-d-oreille-or-kalispel-1887-22710','sandpoint',
    'At Sand Point, Idaho Territory, interpreter Michael Revais dated his certificate April 20. The opening and principal signatures give April 21. Additional assent followed on April 27. The catalogue uses the certificate date.',['kalispel']);
  action('us-agreement-with-the-lower-pend-d-oreille-or-kalispel-1887-22710','Interpreter’s certificate','The linked unratified agreement gives April 21, 1887 for the principal signatures.');
  area('us-agreement-with-the-crow-1892-22358','crow-reservation-montana','Crow Reservation in Montana','Montana','US-MT',
    'Crow signers on the reservation revisited the December 8, 1890 agreement that Congress confirmed in March 1891. In August 1892 they proposed changes to land selections and annuity payments.');
  area('us-agreement-with-the-pawnee-1892-22363','pawnee-reservation-oklahoma','Pawnee Reservation in Oklahoma Territory','Oklahoma','US-OK',
    'The agreement concerns Pawnee lands between the Cimarron and Arkansas rivers. The reservation provides a regional reference without projecting a later boundary onto 1892.',['pawnee']);
  area('us-agreement-with-the-klamath-and-modoc-and-the-yahooskin-band-of-snake-1901-22416','klamath-reservation-oregon','Klamath Reservation in Oregon','Oregon','US-OR',
    'Article II addresses the effect of an 1871 survey of the reservation. The Oregon reference concerns the disputed land, without assuming that a modern outline follows the survey.');
  area('us-agreement-with-the-ottawa-1903-22723','ottawa-reservation','Ottawa Reservation in Indian Territory','Oklahoma','US-OK',
    'The signature clause places the June 11, 1903 agreement on the Ottawa Reservation. An official certified the record at Wyandotte on June 24. Those two steps have different datelines.');
  area('us-agreement-with-the-shoshone-and-arapahoe-1904-22448','shoshone-agency','Shoshone Agency on the Wind River Reservation','Wyoming','US-WY',
    'The agreement was signed at the Shoshone Agency on April 21, 1904. The Shoshone and Arapaho interpreters certified the record there the next day. Congressional amendment came later.');

  // On these pages the date in the catalogue is the federal act. Never use a
  // signing place as a point for the later act. Regions identify land affected.
  function statute(id,key,name,region,codes,note,extra){
    area(id,key,name,region,codes,note,extra,true);
    action(id,'Federal legislation','The date identifies the federal act printed with the agreement.');
  }
  statute('us-agreement-with-the-confederated-bands-of-ute-1880-22300','ute-colorado-and-utah','Ute lands in Colorado and Utah','Colorado and Utah','US-CO US-UT',
    'The June act concerns Ute lands in Colorado and removal provisions involving Utah. The delegates made the underlying agreement in Washington on March 6, 1880.');
  area('us-agreement-with-the-sioux-1888-22892','great-sioux-reservation','Great Sioux Reservation','North Dakota and South Dakota','US-ND US-SD',
    'The April 1888 proposal would have divided the Great Sioux Reservation in Dakota Territory. It did not secure the required consent. The March 1889 act was a separate measure.',['dakota']);
  action('us-agreement-with-the-sioux-1888-22892','Legislative proposal','The date refers to a proposed division of the reservation. It does not establish consent.');
  statute('us-agreement-with-the-assiniboine-blackfeet-blood-gros-ventre-piegan-and-sioux-1886-1887-22315','montana-agencies','Fort Peck, Fort Belknap and Blackfeet agencies','Montana','US-MT',
    'Congress approved the agreement on May 1, 1888. The signature blocks include Fort Peck on December 28, 1886, Fort Belknap on January 21, 1887, and Blackfeet Agency on February 11, 1887.');
  statute('us-agreement-with-the-creek-1889-22329','muscogee-cession','Muscogee lands in Indian Territory','Oklahoma','US-OK',
    'The act confirmed an agreement concerning lands in Indian Territory. The Muscogee delegation concluded that agreement in Washington on January 19, 1889. The March date belongs to the statute.');
  statute('us-agreement-with-the-sioux-1889-22333','sioux-division','Lands addressed in the 1889 Sioux reservation act','North Dakota, South Dakota and Nebraska','US-ND US-SD US-NE',
    'The March act described separate reservations in Dakota Territory. Section 2 also names a tract in Nebraska. The date of the act and the subsequent process of seeking assent were separate.',['dakota']);
  statute('us-agreement-with-the-sac-and-fox-1891-22339','sac-fox-government','Sac and Fox Nation in Oklahoma Territory','Oklahoma','US-OK',
    'The signature clause dates the agreement at the Sac and Fox seat of government on June 12, 1890. The February 1891 date belongs to the federal act confirming the agreement.');
  statute('us-agreement-with-the-kickapoo-1891-22353','kickapoo-reservation','Kickapoo Reservation in present-day Oklahoma','Oklahoma','US-OK',
    'The act recites an agreement begun on the Kickapoo Reservation on June 21, 1891 and completed in Washington on September 9. The federal action occurred in March 1893.');
  link('us-agreement-with-the-seminole-1897-22396','meeting-muskogee-oklahoma',
    'The Seminole Nation and Dawes Commission signed at Muskogee on December 16, 1897. Congress approved the agreement on July 1, 1898.',[],true);
  action('us-agreement-with-the-seminole-1897-22396','Federal legislation','The agreement was signed in 1897. The 1898 date belongs to the act.');
  statute('us-agreement-with-the-creek-1902-22447','muscogee-allotment','Muscogee allotments in Indian Territory','Oklahoma','US-OK',
    'The June act amended provisions for Muscogee allotments. The text also required Creek National Council ratification and a proclamation before the supplemental terms would take effect.');
  statute('us-agreement-with-the-cherokee-1902-22444','cherokee-allotment','Cherokee Nation lands in Indian Territory','Oklahoma','US-OK',
    'The July act set out allotment rules for the Cherokee Nation, including how officials would value land. The region identifies the lands to which the rules applied.');
  link('us-agreement-with-the-red-lake-and-pembina-chippewa-1902-22422','meeting-red-lake-agency-minnesota',
    'The federal act authorized the sale of part of the Red Lake Reservation. The agreement printed in it dates the signatures at Red Lake Indian Agency to March 10, 1902.',[],true);
  action('us-agreement-with-the-red-lake-and-pembina-chippewa-1902-22422','Federal legislation','The Minnesota agreement preceded the February 1904 act.');
  statute('us-agreement-with-the-devils-lake-sioux-1901-22421','fort-totten-agency','Fort Totten and the Devils Lake Agency','North Dakota','US-ND',
    'The act amended an agreement signed at the Devils Lake Agency in Fort Totten on November 2, 1901. The April 1904 date refers to the federal measure.');
  statute('us-agreement-with-the-indians-of-grande-ronde-reservation-1901-22417','grand-ronde-agency','Grand Ronde Agency','Oregon','US-OR',
    'The signature block at the agency in Oregon gives June 27, 1901. The federal act that amended and confirmed the agreement followed on April 28, 1904.');
  statute('us-agreement-with-the-cheyenne-river-sioux-1954-22473','cheyenne-river-oahe','Cheyenne River lands affected by the Oahe reservoir','South Dakota','US-SD',
    'Public Law 776 concerned acquisition of land for a reservoir on the Missouri River. The September date identifies federal approval. The act separately required written ratification by three quarters of adult members.');
  link('us-agreement-with-the-choctaw-and-chickasaw-1901-22904','meeting-muskogee-oklahoma',
    'The original February 7, 1901 agreement identifies Muskogee. The amended text leaves the date and location of the amendment uncertain.',[],true);

  // Distinguish the associations in the Canadian records from the locations
  // where officials signed an order or received a report.
  area('adh-6-cree-memorandum','sounding-lake','Sounding Lake','Alberta','CA-AB',
    'The memorandum gives a date without a place. Frog Lake First Nation’s account identifies the August 19, 1878 adhesion of Puskiakiwenin’s group with Sounding Lake.',['frog-lake']);
  area('adh-6-michel','fort-edmonton','Fort Edmonton','Alberta','CA-AB',
    'The subscription records the date and marks. Historical accounts place Michel and his fellow representatives at Fort Edmonton on September 18, 1878. The map gives Alberta as a broad reference.',['edmonton','michel']);
  link('adh-9-ontario-terms','region-james-bay-and-northern-ontario',
    'The area identifies the territory addressed in the terms for Treaty 9. The document concerns negotiations still to come.');
  link('adh-11-liard-commission','meeting-fort-liard-northwest-territories',
    'Fort Liard was the destination authorized for the commissioners. The May order preceded the adhesion and does not establish where officials issued the order.');
  link('adh-9-north-commission','region-james-bay-and-northern-ontario',
    'Northern Ontario identifies the area of the proposed extension. The commissioners had yet to visit the communities.');
  function related(id,agreements){
    const e=byId.get(id);
    assert(!e.places.length&&!e.contextPlaces,id);
    const records=agreements.map(k=>byId.get(k));
    e.contextPlaces=[...new Set(records.flatMap(r=>r.places))];
    assert(e.contextPlaces.length,id);
    e.reviewedAt='2026-12-19';
  }
  related('adh-3-shebandowan-confirmation',['adh-3-shebandowan']);
  related('adh-3-lac-seul-confirmation',['adh-3-lac-seul']);
  related('adh-1-outside-promises',['numbered-treaty-1','numbered-treaty-2']);
  related('adh-8-approval-1899',Object.keys(byId.get('adh-8-approval-1899').treaties));
  related('adh-8-approval-1900',Object.keys(byId.get('adh-8-approval-1900').treaties).filter(k=>k.startsWith('adh-')));
  related('adh-9-ontario-1907',['numbered-treaty-9']);
  related('adh-10-submission',Object.keys(byId.get('adh-10-submission').treaties));
  related('adh-11-liard-confirmation',['adh-11-liard']);
  related('adh-9-north-federal',['adh-9-north']);
  related('adh-9-north-ontario',['adh-9-north','adh-5-deer-churchill-york']);

  // These are derivative records made before extra council evidence is applied.
  for(const e of events){
    if(!e.id.startsWith('us-')||e.places.length||e.contextPlaces||!['Proclamation','Ratification record'].includes(e.type))continue;
    const parents=Object.keys(e.treaties);
    if(parents.length===1&&byId.get(parents[0])?.places.length)related(e.id,parents);
  }
}
