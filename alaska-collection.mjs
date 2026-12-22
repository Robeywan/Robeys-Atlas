import {regionalCollection} from './regional-collection.mjs';

const agreements=new Map([
  ["ak-kuskokwim-fish-commission-memorandum-2016","A 2016 fisheries partnership concerning federal waters of Alaska’s Kuskokwim River."],
  ["ak-tanana-chiefs-interior-self-governance-funding-agreement-2024","A self-governance funding agreement concerning Tribal and federal programs in Alaska."],
  ["ak-ahtna-blm-public-easements-agreement-2024","Regional public access easement administration described by Ahtna and the Bureau of Land Management."],
  ["ak-tribal-child-welfare-compact-2017","Public signing at the 2017 Alaska Federation of Natives convention in Anchorage. Participating services span communities across Alaska."],
  ['gb-russia-northwest-coast-convention-1825','British–Russian convention on imperial claims and navigation along the Northwest Coast.'],
  ['us-russia-treaty-of-cession-1867','Bilateral treaty covering lands Russia claimed in Alaska. Indigenous nations were absent from the negotiations.'],
  ['us-gb-alaska-boundary-convention-1903','United States–Great Britain agreement setting up a tribunal for the Alaska boundary.'],
  ['ca-us-porcupine-caribou-agreement-1987','Cross-border herd conservation and recognition of customary use in rural Alaska, Yukon and the Northwest Territories.'],
  ['gwichin-1992','Comparative Gwich’in history. The land claim and its Yukon appendix govern named Canadian areas.'],
  ['numbered-treaty-11','Comparative Gwich’in history. The 1921 councils were in what is now the Northwest Territories.'],
  ['ca-haida-rising-tide-2024','Comparative Haida history. The agreement concerns Haida Gwaii in British Columbia.'],
  ['ca-haida-big-tide-2024','Comparative Haida history. The agreement concerns Haida Gwaii in British Columbia.'],
  ["inuvialuit-inupiat-polar-bear-agreement-1988","Indigenous-led agreement on shared polar bear conservation and customary use in the Southern Beaufort Sea."],
  ["ca-us-migratory-birds-protocol-1995","The 1995 protocol and later Alaska Native participation in migratory bird co-management."],
  ["ca-us-yukon-river-salmon-agreement-2002","Cross-border salmon conservation, harvest sharing and technical work along the Yukon River."],
  ["ak-gravel-to-gravel-memorandum-2024","October 2024 Alaska Native and federal partnership for salmon restoration and community stewardship."]
]);

const people=new Map([
  ["olga-michael-of-kwethluk","Yup’ik midwife and community caregiver from Kwethluk."],
  ["james-charles-tuntutuliak","Tuntutuliak Elder and Kuskokwim salmon steward."],
  ["mike-williams-sr-akiak","Akiak tribal leader and first chair of the Kuskokwim River Inter-Tribal Fish Commission."],
  ["chief-walter-northway","Upper Tanana chief who helped establish a community school at Northway."],
  ["annie-alowa","Savoonga community health aide and environmental justice advocate."],
  ["vi-waghiyi","Savoonga citizen and leader in Indigenous community-based environmental research."],
  ["roy-tansy-sr","Cantwell Elder and Ahtna heritage advisor."],
  ["clarence-lee-alexander","Gwich’in leader and Yukon River watershed advocate from Fort Yukon."],
  ["lenora-lynn-hootch","Emmonak tribal citizen and leader in community safety services."],
  ["alexanna-salmon","Igiugig Tribal leader working on language, energy and community stewardship."],
  ["morris-thompson","Koyukon Athabascan public and Alaska Native corporate leader from Tanana."],
  ["betty-esai-petruska","Upper Kuskokwim language teacher and author of educational materials in Nikolai."],
  ["janice-criswell","Juneau weaver and an early Alaska Native arts residency demonstrator in Sitka."],
  ["irene-solomon-arnold","Tanacross Athabascan language educator and co-compiler of the Tanacross Learners’ Dictionary."],
  ["samuel-k-fox","Yup’ik carver and teacher in Dillingham whose work the local museum preserves."],
  ["hannah-maillelle","Deg Xinag and Holikachuk educator whose biography and recordings are available from the University of Alaska Southeast."],
  ["crow-village-sam-phillips","Crow Village Sam, a Middle Kuskokwim resident and historical source whose family resettled Chuathbaluk in 1954."],
  ["belle-deacon","Deg Hit’an basketmaker, storyteller and 1992 National Heritage Fellow from Anvik and Grayling."],
  ["mary-peltola","Yup’ik fisheries leader from the Kuskokwim region and Alaska’s first Indigenous member of Congress."],
  ['abigail-echo-hawk','Upper Ahtna and Mentasta Village family ties'],
  ['ada-blackjack','Iñupiaq seamstress who lived in Nome and returned there after the Wrangel Island expedition'],
  ['adeline-garcia','Grew up in Hydaburg and Craig before her public service in Washington'],
  ['alissa-pili','Grew up in Anchorage and has Iñupiaq family on Alaska’s North Slope'],
  ['anna-brown-ehlers','Tlingit weaver with family ties to Klukwan'],
  ['becky-bendixen','Lived in King Cove and later brought community health work to Washington'],
  ['bristol-sanatu-lakshas','Iñupiat artist associated with Utqiaġvik'],
  ['christine-dunbar','Inuvialuit artist whose family connections include Utqiaġvik'],
  ['clarissa-rizal','Tlingit Chilkat weaver and regalia maker associated with Juneau'],
  ['david-a-boxley','Ts’msyen carver and dance-group organizer from Metlakatla'],
  ['david-r-boxley','Ts’msyen artist with training and language work connected to Metlakatla'],
  ['della-keats','Iñupiaq healer and teacher in northwestern Alaska'],
  ['delores-elizabeth-churchill','Haida master weaver and teacher in Ketchikan'],
  ['dorothy-grant','Kaigani Haida designer born in Hydaburg and raised in Ketchikan'],
  ['elizabeth-peratrovich','Tlingit civil rights leader in Alaska’s territorial anti-discrimination campaign'],
  ['emil-notti','Koyukon Athabascan leader and first president of the Alaska Federation of Natives'],
  ['erin-ggaadimits-ivalu-gingrich','Koyukon Dené and Iñupiaq artist living and working in Southcentral Alaska'],
  ['esther-littlefield','Tlingit weaver who grew up in Sitka'],
  ['jennie-thlunaut','Tlingit Chilkat blanket weaver from Southeast Alaska'],
  ['lance-twitchell','Tlingit language teacher and writer based in Juneau'],
  ['laverne-wise','Tlingit health leader and Seattle-area representative in the Central Council of Tlingit and Haida Indian Tribes of Alaska'],
  ['lani-hotch','Tlingit Chilkat and Ravenstail weaver and teacher in Klukwan'],
  ['lydia-apatiki','Sivuqaghhmii sewing and language teacher from St. Lawrence Island'],
  ['margaret-nakak','Taught traditional sewing and shared garment research in Anchorage'],
  ['marie-meade','Yup’ik dancer and educator from southwestern Alaska'],
  ['michaela-goade','Tlingit illustrator from Sitka who grew up in Juneau'],
  ['nathan-jackson','Tlingit carver and National Heritage Fellow in Ketchikan'],
  ['nora-marks-dauenhauer','Tlingit writer and scholar of Southeast Alaska oral histories'],
  ['quannah-chasinghorse','Hän Gwich’in and Lakota public advocate from Eagle Village'],
  ['rosita-worl','Tlingit anthropologist and president of Sealaska Heritage Institute in Juneau'],
  ['susan-jones','Cup’ig family ties to Nunivak Island and study of community beadwork'],
  ['susie-silook','Siberian Yupik carver who grew up in Gambell'],
  ['teri-rofkar','Tlingit weaver and National Heritage Fellow in Sitka'],
  ['willie-hensley','Iñupiaq land-claims advocate from northwestern Alaska'],
  ["kangrilnguq-paul-john","Traditional chief and Yup’ik educator from Toksook Bay."],
  ["arevgaq-theresa-john","Yup’ik scholar and educator raised in Toksook Bay."],
  ["arnaqulluk-jolene-john","Nunakauyarmiut citizen and public official from Toksook Bay."],
  ["tillie-paul-tamaree","Tlingit educator and voting-rights advocate associated with Wrangell and Sitka."],
  ["william-lewis-paul-sr","Tlingit attorney, territorial legislator and land-claims advocate."],
  ["charlie-jones-chief-shakes","Tlingit leader and voting-rights figure from Wrangell."],
  ["walter-soboleff","Tlingit teacher, broadcaster and minister in Juneau."],
  ["simon-paneak","Nunamiut teacher, hunter and craftsman remembered at Anaktuvuk Pass."],
  ["donald-honea-sr","Founding chief of the Ruby Native Council and former First Traditional Chief of Tanana Chiefs Conference."],
  ["upayaq-gary-beaver","Yup’ik dance leader and teacher raised in Kasigluk."]
]);
const studies=new Map([
  ['alaska-through-the-villages-of-kodiak','A study guide to Kodiak villages, local history and sources.'],
  ['inuit-nunangat-and-the-inuvialuit-settlement-region','Comparative reading on Inuit homelands and institutions in Canada.']
]);

export function alaskaCollection(input) {
  // Shared people names can span several countries. Each person or agreement
  // here has a documented Alaska connection or an explicitly comparative note.
  const famousPeople={...input.famousPeople,people:input.famousPeople.people.filter(person=>people.has(person.slug))};
  const treatyCollection={...input.treatyCollection,guides:input.treatyCollection.guides.filter(guide=>agreements.has(guide.slug))};
  return regionalCollection({...input,famousPeople,treatyCollection},{
    otherTreaties:agreements,
    otherPeople:people,
    otherReadings:studies,
    mapReadings:[],
    profileMaps:[
  ["point-hope-tikigaq","ak-point-hope-locator","Modern locator map · Point Hope","The present community of Point Hope is near the western end of the Tigara Peninsula. The Chukchi Sea lies to the north and south, and Marryat Inlet lies east of the town."],
  ["wainwright-ulguniq","ak-wainwright-locator","Modern locator map · Wainwright","Wainwright stands on the coastal side of the peninsula. Wainwright Inlet extends inland toward the southeast."],
  ["naknek","ak-lower-naknek-locator","Modern locator map · The Lower Naknek River","Naknek stands on the northern side of the lower river and South Naknek lies across it. The Naknek River flows west into Kvichak Bay, the northeastern arm of Bristol Bay."]
    ]
  });
}
