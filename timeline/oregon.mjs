// Public, regional references. A statute can concern a community without
// locating the signing there. Reservation links are separate editorial choices.
const siletz='confederated-tribes-of-siletz-indians-of-oregon';
const grandRonde='confederated-tribes-of-the-grand-ronde-community-of-oregon';
const coos='confederated-tribes-of-coos-lower-umpqua-and-siuslaw-indians';
const cowCreek='cow-creek-band-of-umpqua-tribe-of-indians';
const warm='confederated-tribes-of-the-warm-springs-reservation-of-oregon';
const umatilla='confederated-tribes-of-the-umatilla-indian-reservation';
const fort='fort-mcdermitt-paiute-shoshone-tribe';
const coq='coquille-indian-tribe';
const klamath='the-klamath-tribes';
const burns='burns-paiute-tribe';
export const reservationLinks={
  '0400R':[burns], '0770R':[coos], '0775R':[coq], '0815R':[cowCreek],
  '1210R':[fort], '1365R':[grandRonde], '1785R':[klamath], '3795R':[siletz],
  '4405R':[umatilla], '4545R':[warm]
};

export const sources={};
const src=(key,publisher,title,url,detail)=>{
  sources['or-'+key]={publisher,title,url,detail};
  return 'or-'+key;
};
const us='U.S. Government Publishing Office';
const fish='Columbia River Inter-Tribal Fish Commission';
const cayuse=src('cayuse','Confederated Tribes of the Umatilla Indian Reservation','Historic Cayuse 5 Honored in Oregon City with Monuments','https://ctuir.org/news/historic-cayuse-5-honored-in-oregon-city-with-monuments/','Tribal account of the events of 1847 and 1850 and the June 2024 dedication.');
const wsh=src('warm','Confederated Tribes of Warm Springs','History','https://warmsprings-nsn.gov/history/','The Paiute families who came to Warm Springs in 1879 and the adoption of a constitution in 1937.');
const vote=src('vote','Confederated Tribes of Warm Springs','Constitution and By-Laws','https://warmsprings-nsn.gov/wp-content/uploads/2016/03/const.pdf#page=20','Certification of the election and subsequent federal approval.');
const gr=src('ronde','Confederated Tribes of Grand Ronde','Termination and Restoration','https://www.grandronde.org/culture-history/termination-restoration/','Separate accounts of organizing, recognition and the return of part of the reservation.');
const ct=src('coos','Confederated Tribes of Coos, Lower Umpqua and Siuslaw Indians','History','https://ctclusi.org/history/','Opposition to termination, maintenance of Tribal Hall and the restoration legislation.');
const cc=src('cow','Cow Creek Band of Umpqua Tribe of Indians','Modern Tribal History','https://www.cowcreek-nsn.gov/tribal-story/modern-history-today/','The Band distinguishes recognition from the land claims case.');
const kt=src('klamath','The Klamath Tribes','Restoration Celebration','https://klamathtribes.org/restoration-celebration/','Annual commemoration of restoration and the return of services.');
const sm=src('siletz','Confederated Tribes of Siletz Indians','Our Heritage','https://ctsi.nsn.us/heritage/','Restoration in November 1977 and self-governance in 1992.');
const co=src('coquille','Coquille Indian Tribe','A New Beginning','https://www.coquilletribe.org/our-heritage/restoration/','The Tribe describes the salmon ceremony in Bandon and the return of federal recognition.');
const mc=src('fort','Fort McDermitt Paiute Shoshone Tribe','Our History','https://www.fmpst.org/history','The seasonal homeland, military post, agency and present cross-border community.');
const bp=src('burns','Burns Paiute Tribe','Community Strategic Plan, 2022–2026','https://burnspaiute-nsn.gov/wp-content/uploads/2022/10/Burns-Paiute-Tribe_Strategic-Plan-FINAL-Approved-by-Council-9.28.2022.pdf#page=4','The community history describes land acquisition in 1928 and 1935, recognition in 1968 and title in 1972.');
const bpt=src('trout','Burns Paiute Tribe','Natural Resources','https://burnspaiute-nsn.gov/natural-resources/','Fisheries Program account of native bull trout and introduced brook trout.');
const celilo=src('celilo',fish,'Remembering Celilo Falls','https://critfc.org/2016/03/10/remembering-celilo-falls/','The sequence of events on March 10, 1957, as the reservoir rose.');
const zone=src('zone',fish,'Columbia River Zone 6','https://critfc.org/about-us/columbia-river-zone-6/','The treaty fishery along the Oregon and Washington banks between Bonneville and McNary dams.');

export const places={};
function area(id,name,source,regionIds=['US-OR'],region='Oregon'){
  places[id]={name,region,source,regionIds,accuracy:'This reference identifies the community or landscape involved. It does not establish a venue or land boundary. '};
  return id;
}
const shared=area('columbia-treaty-fishery','Columbia River treaty fishery between Bonneville and McNary',zone,['US-OR','US-WA'],'Oregon and Washington');
const springs=area('warm-springs-community','Warm Springs community',wsh);
const mcArea=area('fort-mcdermitt-community','Fort McDermitt community',mc,['US-OR','US-NV'],'Oregon and Nevada');
const harney=area('harney-basin','Burns and the Harney Basin',bp);
const western=area('western-oregon-communities','Tribal communities of western Oregon',ct);
const city='meeting-oregon-city-oregon';
const council=[umatilla,'cayuse'];
const entry=(id,date,title,type,nations,place,refs,description,treaties={})=>({
  id:'oregon-'+id,date,title,type,nations,places:[place],sources:refs,description,treaties,
  region:places[place]?.region||'Oregon',reviewedAt:'2026-12-19'
});
export const events=[
  entry('cayuse-five','1850-06-03','Five Cayuse men are executed in Oregon City','Cayuse history',council,city,[cayuse],
    'In the aftermath of the 1847 killings at the Whitman Mission, five Cayuse men came forward to discuss what had happened. The Confederated Tribes of the Umatilla Indian Reservation describe the trial and executions as an injustice. Descendants would spend decades seeking public recognition of the men and their sacrifice.'),
  entry('paiute-warm-springs','1879','Paiute families arrive at Warm Springs','Removal and resettlement',[warm,'northern-paiute','paiute'],springs,[wsh],
    'The Warm Springs history counts 38 Paiute people who came from the Yakama Reservation that year. They had been forced away from southeastern Oregon after the Bannock War. Their arrival helps explain how a third people came to share the reservation with Wasco and Warm Springs families.',
    {'middle-oregon-1855':'Later community history · The Paiute settlement described here followed the 1855 treaty by 24 years.'}),
  entry('mcdermitt-agency','1889','Fort McDermitt becomes an agency','Government',[fort],mcArea,[mc],
    'When the military outpost closed, the former post became an Indian agency. The Tribe places this change in the longer history of Paiute, Shoshone and Bannock families who used the Quinn River country seasonally. Today the reservation crosses the Oregon and Nevada line.'),
  entry('mcdermitt-reservation','1936','A reservation at Fort McDermitt','Reservation history',[fort],mcArea,[mc],
    'The Tribe dates the federal establishment of the reservation under the Indian Reorganization Act to 1936. Its history also describes the change from hereditary leadership to an elected government. The modern Census outline is a separate reference for the community today.'),
  entry('warm-springs-vote','1937-12-18','A constitutional vote at Warm Springs','Governance',[warm,'wasco','warm-springs','paiute'],springs,[vote,wsh],
    'Members of the Wasco, Warm Springs and Paiute communities adopted a constitution and bylaws. The election certificate records 181 votes for adoption and 77 against. The approval date on the published constitution, February 14, 1938, refers to a later federal action.'),
  entry('celilo-falls','1957-03-10','Water behind The Dalles Dam covers Celilo Falls','Fishing and displacement',['celilo-falls',umatilla,warm,'yakama','nez-perce-tribe','columbia-river-intertribal-fish-commission'],shared,[celilo,zone,src('fish',fish,'Celilo Falls','https://critfc.org/salmon-culture/tribal-salmon-culture/celilo-falls/','Fishing platforms, the village and community memories of the falls.')],
    'When the gates of The Dalles Dam closed, the reservoir began rising eight miles downstream from Celilo Falls. The Columbia River Inter-Tribal Fish Commission recalls that the water covered the fishing falls within hours. Photographs and testimony from Celilo Village preserve memories of fishing from platforms and gathering along the river.'),
  entry('burns-reservation','1972','Two parcels become the Burns Paiute Reservation','Reservation history',[burns,'northern-paiute'],harney,[bp],
    'The Burns Paiute Tribe distinguishes federal recognition in 1968 from the land title it received in 1972. Ten acres obtained in 1928 and 771 acres purchased with a loan in 1935 came together as a reservation. These historical figures describe the transaction, independently of the present map.'),
  entry('siletz-restoration','1977-11-18','The Siletz Restoration Act','Federal restoration',[siletz],area('siletz-community','Siletz community',sm),[sm,src('siletz-law',us,'Siletz Restoration Act','https://ctsi.nsn.us/wp-content/uploads/2023/12/STATUTE-91-Pg1415.pdf#page=1','Public Law 95-195, November 18, 1977, hosted by the Tribes.')],
    'The Confederated Tribes of Siletz Indians identify their restoration as the first in Oregon. The federal act renewed a relationship the United States had ended in the 1950s. The Tribes distinguish this step from self-governance in 1992, which allowed them to enter into direct agreements with the federal government.'),
  entry('cow-creek-recognition','1982-12-29','The Cow Creek Band regains federal recognition','Federal recognition',[cowCreek],area('cow-creek-community','Cow Creek Band in southwestern Oregon',cc),[cc,src('cow-act',us,'Cow Creek Band of Umpqua Tribe of Indians Recognition Act','https://www.govinfo.gov/app/details/STATUTE-96/STATUTE-96-Pg1960','96 Stat. 1960, December 29, 1982.')],
    'The Band pursued two matters at the same time. One concerned recognition of the Tribal government after federal termination. The other concerned compensation for land. Recognition came first, followed by a negotiated settlement of the land claim in 1984.',
    {'us-treaty-with-the-umpqua-cow-creek-band-1853-0606':'Later history · The Band distinguishes its government’s recognition from the separate claim over ceded lands.'}),
  entry('grand-ronde-restoration','1983-11-22','Grand Ronde regains federal recognition','Federal restoration',[grandRonde],area('grand-ronde-community','Grand Ronde community',gr),[gr,src('directory','Confederated Tribes of Grand Ronde','2022 Resource Directory','https://www.grandronde.org/media/ikybobcx/2022-resource-directory_final_lowres.pdf#page=4','Tribal history names the organizers of the restoration effort.')],
    'Margaret Provost, Marvin Kimsey, Merle Holmes and other Tribal members organized for more than a decade to reverse termination. The Grand Ronde Restoration Act renewed federal recognition. The return of part of the reservation took another five years.'),
  entry('coos-restoration','1984-10-17','Restoration for the Coos, Lower Umpqua and Siuslaw','Federal restoration',[coos,'coos','lower-umpqua','siuslaw'],area('coos-community','Coos, Lower Umpqua and Siuslaw communities',ct),[ct],
    'The Tribes opposed termination and kept their small reservation and Tribal Hall through the years without federal recognition. Public Law 98-481 restored recognition and support for housing, education and health programs. Members approved a constitution three years later.'),
  entry('klamath-restoration','1986-08-27','The Klamath Tribes regain federal recognition','Federal restoration',[klamath,'klamath','modoc','yahooskinpaiute'],area('klamath-basin-oregon','Klamath Basin in southern Oregon',kt),[kt,src('klamath-act',us,'Klamath Indian Tribe Restoration Act','https://www.govinfo.gov/content/pkg/STATUTE-100/pdf/STATUTE-100-Pg849.pdf#page=1','Public Law 99-398, August 27, 1986.')],
    'The Klamath, Modoc and Yahooskin-Paiute peoples mark this restoration each August. The Tribes describe how renewed recognition after decades of federal termination allowed them to rebuild services for members and neighbors.'),
  entry('grand-ronde-land','1988-09-09','Grand Ronde recovers part of the original reservation','Reservation history',[grandRonde],'grand-ronde-community',[gr],
    'The Grand Ronde Reservation Act returned 9,811 acres of the original reservation to the Tribe. The Tribe’s account distinguishes the return of land under this act from recognition of the government under the Restoration Act of 1983.'),
  entry('coquille-restoration','1989-06-28','Federal restoration for the Coquille Indian Tribe','Federal restoration',[coq,'coquille'],area('coquille-community','Coquille community on the southern Oregon coast',co),[co,src('coquille-act',us,'Coquille Restoration Act','https://www.govinfo.gov/content/pkg/STATUTE-103/pdf/STATUTE-103-Pg91.pdf#page=1','Public Law 101-42, June 28, 1989.')],
    'Coquille members had already renewed a salmon ceremony at Bandon in 1988. The following year the Coquille Restoration Act restored the federal trust relationship. The Tribe tells the two stories together in its account of rebuilding after termination.'),
  entry('bull-trout','2010','Burns Paiute fisheries staff work to restore bull trout','Stewardship',[burns],area('upper-malheur','Upper Malheur River',bpt),[bpt],
    'The Tribe began reducing the numbers of introduced brook trout in the upper Malheur. The fish competed and interbred with native bull trout. The fisheries program describes why restoring both the species and its habitat matters to the community.'),
  entry('western-oregon-lands','2018-01-08','The Western Oregon Tribal Fairness Act directs land transfers','Land restoration',[cowCreek,coos],western,[src('lands','Bureau of Land Management','Western Oregon Tribal Fairness Act environmental assessment','https://www.blm.gov/press-release/blm-releases-western-oregon-tribal-fairness-act-environmental-assessment','The Bureau distinguishes lands for each government and describes the subsequent environmental assessment.')],
    'The act directed that separate tracts be held in trust for the Cow Creek Band of Umpqua Tribe of Indians and for the Confederated Tribes of Coos, Lower Umpqua and Siuslaw Indians. The date marks the federal legislation. The Bureau of Land Management reported on subsequent implementation work in 2019.'),
  entry('cayuse-remembrance','2024-06-03','Descendants and Oregon City honor the Cayuse Five','Remembrance',council,city,[cayuse],
    'Descendants, Tribal leaders and Oregon City dedicated a memorial to Tiˀílakaˀaykt, ˀIceyéeye Siléqis, Koyomá Šamqíin, Tamáhas and ƛókomooc. The city marked the anniversary of the executions with a day of remembrance after decades of work by Cayuse families.'),
  entry('joseph-return','2024-06-26','The Nez Perce Tribe commemorates a land return in the Wallowa Valley','Land return',['nez-perce-tribe','nez-perce-nimiipuu'],'wallowa-valley',[src('joseph','Nez Perce Tribe','Nez Perce Tribe Celebrates Land Return in Joseph Oregon','https://nezperce.org/uncategorized/nez-perce-tribe-celebrates-land-return-in-joseph-oregon/','The Tribal announcement distinguishes the gathering in Enterprise from the land in Joseph.')],
    'Members of the Nez Perce Tribal Executive Committee gathered in Enterprise to commemorate the donation of 17 acres in Joseph. The donors retained a life estate and sought to conserve wildlife habitat. The valley marker gives a broad reference for the gathering and does not locate the property.')
];
