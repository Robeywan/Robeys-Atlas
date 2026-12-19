// Hand-reviewed additions. Locators refer to public towns or broad regions only.
const gaz='https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/';
export const sources={
  encounter:{publisher:'Library of Congress',title:'Columbus and the Taíno',url:'https://www.loc.gov/exhibits/exploring-the-early-americas/columbus-and-the-taino',detail:'Exploring the Early Americas. See the discussion of Guanahani and the first printed accounts.'},
  peace:{publisher:'Crown-Indigenous Relations and Northern Affairs Canada',title:'Peace and Friendship Treaties in the Maritimes and Gaspé',url:'https://www.rcaanc-cirnac.gc.ca/eng/1100100028599/1539609517566',detail:'See “The 1749, 1752 and 1760/61 Treaties,” including the historical dates and delegations.'},
  meeting:{publisher:'Nez Perce Tribe',title:'Nez Perce Tribal Executive Committee to Hold Governmental Meeting on Traditional Homelands',url:'https://nezperce.org/uncategorized/nez-perce-tribal-executive-committee-to-hold-governmental-meeting-on-traditional-homelands/',detail:'Announcement of a June 23, 2026 session, citing the June 11, 2024 administrative action.'},
  fisheries:{publisher:'Nez Perce Tribe',title:'Fisheries Resources Management',url:'https://nezperce.org/government/fisheries-resources-management/',detail:'Tribal management and salmon recovery in the Columbia basin.'},
  census:{publisher:'U.S. Census Bureau',title:'2024 Gazetteer Files',url:'https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.2024.html',detail:'Places and American Indian areas. Public-domain statistical reference points, rounded for orientation.'},
  natural:{publisher:'Natural Earth',title:'Administrative boundaries, 1:50m',url:'https://www.naturalearthdata.com/downloads/50m-cultural-vectors/',detail:'Present-day reference only. Public domain. Made with Natural Earth.'}
};
export const places={};
const cities=[
 ['chico','Chico','California','06',-121.82,39.76,'City reference near the Chico Creek council. The point does not locate the ranch or the meeting.'],
 ['temecula','Temecula','California','06',-117.13,33.49,'The modern city gives regional orientation only. The marker does not identify the historical village.'],
 ['yreka','Yreka','California','06',-122.63,41.72,'City reference for an agreement described as near Yreka. The meeting place is not plotted.'],
 ['fort-defiance','Fort Defiance','Arizona','04',-109.07,35.75,'Present-day Census designated place. The marker does not locate a military post or a council.'],
 ['sandpoint','Sandpoint','Idaho',16,-116.56,48.28,'Modern city reference for the Sand Point named in the agreement. No particular council ground is identified.'],
 ['kansas-city-kansas','Kansas City, Kansas','Kansas',20,-94.74,39.12,'Modern city reference for lands near the meeting of the Kansas and Missouri rivers. The marker identifies neither the tract nor a signing place.'],
 ['walla-walla','Walla Walla','Washington',53,-118.34,46.07],
 ['lapwai','Lapwai','Idaho',16,-116.80,46.40],
 ['pierce','Pierce','Idaho',16,-115.80,46.50],
 ['wallowa-valley','Wallowa Valley','Oregon',41,-117.28,45.43,'Valley context using Enterprise as a general reference.'],
 ['amsaaxpa','Am’sáaxpa','Oregon',41,-117.23,45.35,'Joseph, Oregon, as a general reference. The marker does not locate the property.'],
 ['washington-dc','Washington, DC','District of Columbia',11,-77.02,38.90],
 ['st-louis','St. Louis','Missouri',29,-90.24,38.64],
 ['detroit','Detroit','Michigan',26,-83.10,42.38],
 ['saginaw','Saginaw','Michigan',26,-83.95,43.42],
 ['philadelphia','Philadelphia','Pennsylvania',42,-75.13,40.01],
 ['tallahassee','Tallahassee','Florida',12,-84.25,30.45],
 ['albany','Albany','New York',36,-73.80,42.67],
 ['vincennes','Vincennes','Indiana',18,-87.51,38.68],
 ['green-bay','Green Bay','Wisconsin',55,-87.99,44.52],
 ['fort-gibson','Fort Gibson','Oklahoma',40,-95.26,35.78],
 ['greenville','Greenville','Ohio',39,-84.62,40.10],
 ['fort-wayne','Fort Wayne','Indiana',18,-85.14,41.09],
 ['boston','Boston','Massachusetts',25,-71.02,42.34],
 ['chicago','Chicago','Illinois',17,-87.68,41.84],
 ['canandaigua','Canandaigua','New York',36,-77.28,42.89],
 ['hartford','Hartford','Connecticut','09',-72.68,41.77],
 ['easton','Easton','Pennsylvania',42,-75.22,40.69],
 ['lancaster','Lancaster','Pennsylvania',42,-76.30,40.04],
 ['prairie-du-chien','Prairie du Chien','Wisconsin',55,-91.14,43.04]
];
for(const [id,name,region,state,lon,lat,note] of cities){
  places[id]={name,region,lon,lat,source:'census',url:gaz+'2024_gaz_place_'+state+'.txt',accuracy:note||'Present-day city reference, not a precise historical site.'};
}
places['nez-perce-reservation']={name:'Nez Perce Reservation',region:'Idaho',source:'census',lon:-116.40,lat:46.31,url:gaz+'2024_Gaz_aiannh_national.zip',accuracy:'Modern Census reference for the reservation, used for orientation only.'};
places.bahamas={name:'The Bahamas',region:'Caribbean',source:'natural',lon:-77.15,lat:26.40,accuracy:'Archipelago label only. The precise location of the first landing is disputed.'};

export const regionalNames={
 'Washington, District of Columbia':'washington-dc','Detroit, Michigan':'detroit','Saginaw, Michigan':'saginaw',
 'Philadelphia':'philadelphia','Philadelphia, Pennsylvania':'philadelphia','Albany, New York':'albany',
 'St. Louis':'st-louis','St. Louis, Missouri':'st-louis','St. Louis, Missouri Territory':'st-louis',
 'Tallahassee, Florida Territory':'tallahassee','Vincennes, Indiana':'vincennes','Vincennes, Indiana Territory':'vincennes',
 'Green Bay, Michigan Territory':'green-bay','Fort Gibson, Arkansas River':'fort-gibson','Fort Gibson':'fort-gibson',
 'Greenville, Ohio':'greenville'
};
export const specific={
 'walla-walla-umatilla-1855':'walla-walla','yakama-1855':'walla-walla','1807-treaty-of-detroit':'detroit',
 'canandaigua-1794':'canandaigua','greenville-1795':'greenville','fort-wayne-1809':'fort-wayne',
 'ca-peace-boston-1725':'boston','hartford-1638':'hartford','lancaster-1744':'lancaster','easton-1758':'easton',
 '1821-treaty-of-chicago':'chicago','chicago-1833':'chicago','prairie-du-chien-1830':'prairie-du-chien',
 'piankashaw-vincennes-1804':'vincennes','kickapoo-vincennes-1819':'vincennes',
 'us-agreement-with-the-nez-perce-1893-22367':'nez-perce-reservation','us-treaty-with-the-nez-perce-1861-22612':'nez-perce-reservation'
};
export const aliases={'us-agreement-with-the-crow-1880-22891':'us-agreement-with-the-crows-1880-1063'};
export const mining='us-treaty-with-the-nez-perce-1861-22612',allotment='us-agreement-with-the-nez-perce-1893-22367';
export const extra=[
 {id:'guanahani-1492',title:'Island communities encounter Columbus’s expedition',date:'1492',type:'Encounter',actors:['Taíno communities','Christopher Columbus’s expedition'],nations:['taino','lucayan'],places:['bahamas'],region:'Caribbean',description:'When the expedition reached Guanahani in the Bahamas, it met people who already sustained island communities through agriculture, navigation and trade. The Library of Congress places the encounter within Taíno history. Columbus’s published letter tells the story from the voyage’s European perspective.',sources:['encounter'],treaties:{}},
 {id:'simon-1985',date:'1985',title:'James Simon and the right to hunt for food',type:'Court decision',actors:['James Simon','Supreme Court of Canada'],nations:['mikmaq'],places:[],region:'Nova Scotia',sources:['peace-and-friendship-1752:2','peace-and-friendship-1752:4','peace-and-friendship-1752:5'],description:'In Simon v. The Queen, the Supreme Court of Canada upheld James Simon’s right under the 1752 treaty to hunt for food. The case turned on a promise that Mi’kmaw people had continued to exercise for generations.',treaties:{'peace-and-friendship-1752':'Treaty rights — The court considered the 1752 agreement in deciding Simon’s case.'}},
 {id:'wallowa-council-2024',date:'2024-06-11',title:'Bringing Tribal government to the communities it serves',type:'Governance',region:'Nimiipuu homelands',actors:['Nez Perce Tribal Executive Committee'],nations:['nez-perce-nimiipuu','nez-perce-tribe'],places:['wallowa-valley'],sources:['meeting'],description:'The Nez Perce Tribal Executive Committee authorized special sessions at locations where the Tribe operates. The Tribe later cited this action when announcing a meeting in the Wallowa Valley.',treaties:{}},
 {id:'wallowa-session-2026',date:'2026-06-23',title:'A council session scheduled at Am’sáaxpa',type:'Announced meeting',region:'Oregon',actors:['Nez Perce Tribal Executive Committee'],nations:['nez-perce-nimiipuu','nez-perce-tribe'],places:['amsaaxpa','wallowa-valley'],sources:['meeting'],description:'The Tribe announced a special session for this date at Am’sáaxpa in Joseph. Tribal leaders described bringing government to their western homeland as an exercise of sovereignty. The announcement documents the plan. It does not record attendance or decisions.',treaties:{'nez-perce-1855':'Continuing relationship — Chairman Samuel N. Penney expressly connected the Tribe’s work in the valley to rights reserved in 1855.'}}
];
export const peaceSeries=[
 ['wolastoqiyik-peskotomuhkati','1760-02-22','Wolastoqiyik and Peskotomuhkati'],
 ['shubenacadie','1760-03-10','Shubenacadie'],['lahave','1760-03-10','LaHave'],['richibuctou','1760-03-10','Richibuctou'],
 ['cape-breton','1761-06-25','Cape Breton'],['miramichi','1761-06-25','Miramichi'],['pokemouche','1761-06-25','Pokemouche'],
 ['shediac','1761-06-25','Shediac'],['chignecto','1761-07-08','Chignecto / Missiquash'],['pictou','1761-10-12','Pictou / Malogomich']
];

// Printed instrument vs sworn affidavit. Preserve the guide's catalogue heading.
const rail='ca-surrenders-479';
for(const [key,page] of [['attestation',391],['affidavit',392],['clause',393]]){
  sources[key]={publisher:'Department of Indian Affairs, Canada',title:'Indian Treaties and Surrenders, vol. III, no. 479',detail:'Page '+page+'.',
    url:'https://archive.org/details/bp_1332670-1/page/n'+(page+68)+'/mode/1up'};
}
sources.railAcceptance={publisher:'James A. Wells',title:'Inventory of Orders in Council Pertaining to Land Issues, Ontario Region',detail:'1993. P.C. 1544, September 12, 1903. PDF image 49.',url:'https://publications.gc.ca/collections/collection_2018/aanc-inac/R77-112-1993-eng.pdf#page=49'};
const railRecord={places:['region-ontario'],nations:['aamjiwnaang-first-nation'],jurisdiction:'Canada'};
extra.push(
  {...railRecord,id:rail,date:'1903-06-22',title:'Signatures on the railway right-of-way instrument',type:'Signing',
   description:'The printed attestation dates the instrument to June 22. The volume records signatures for residents at Sarnia and at Kettle and Stony Points. A later sworn statement explains the June 24 date in the catalogue heading.',
   actors:['Aamjiwnaang Ojibwe','Crown'],sources:['attestation','clause','affidavit'],treaties:{[rail]:'Treaty action — The instrument and the additional clause both give June 22.'}},
  {...railRecord,id:'rail-affidavit-479',date:'1903-06-24',title:'Sworn statement about the railway instrument',type:'Affidavit',actors:[],
   description:'The affidavit and railway correspondence carry this date. The same page prints February 11, 1903 as the registration date, earlier than the signatures. The registration date remains unresolved pending a check of Liber 175, folio 194.',
   sources:['affidavit'],treaties:{[rail]:'Later evidence — The sworn statement concerns how the instrument was executed.'}},
  {...railRecord,id:'rail-acceptance-479',date:'1903-09-12',title:'Order in Council P.C. 1544',type:'Crown acceptance',actors:['Crown'],
   description:'The Ontario inventory of Orders in Council lists Crown acceptance and says the surrender was not acted upon. Acceptance alone cannot establish that a railway was built or a sale completed.',
   sources:['railAcceptance'],treaties:{[rail]:'Official action — The inventory identifies instrument 479 in the order.'}}
);
export const regionalMarkers={
  'region-ontario':'CA-ON','region-quebec':'CA-QC','region-british-columbia':'CA-BC',
  'region-alberta':'CA-AB','region-saskatchewan':'CA-SK','region-manitoba':'CA-MB',
  'region-new-brunswick':'CA-NB','region-nova-scotia':'CA-NS','region-yukon':'CA-YT',
  'region-florida':'US-FL','region-california':'US-CA','region-wisconsin':'US-WI',
  'region-el-porvenir-gunayala-panama':'PA','region-saint-vincent-caribbean':'VC'
};


sources['np-government']={publisher:'Nez Perce Tribe',title:'About the Tribe',url:'https://nezperce.org/about/',detail:'Tribal government, homeland, traditional practices and language.'};
extra.push({
  id:'nez-constitution',date:'1948',type:'Self-government',title:'The Nez Perce Tribe adopts its constitution',
  actors:['Nez Perce Tribe'],nations:['nez-perce-nimiipuu','nez-perce-tribe'],places:['nez-perce-reservation'],region:'Idaho',
  description:'The Tribe traces its current form of government to this constitution. Its nine elected executive committee members have responsibilities for community welfare, treaty rights, the environment and culture. Nimiipuu self-government long predates the written constitution.',
  treaties:{},sources:['np-government','np-history']
});
