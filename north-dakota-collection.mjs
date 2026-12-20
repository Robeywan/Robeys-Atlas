import {regionalCollection} from './regional-collection.mjs';

const people=new Map([
 ['marie-louise-bottineau-baldwin','Turtle Mountain Chippewa and Métis attorney born at Pembina'],
 ['buffalo-bird-woman','Hidatsa gardener whose account records life at Like-a-Fishhook'],
 ['sacagawea','Shoshone interpreter who lived with the Hidatsa at Awatixa'],
 ['mato-tope','Mandan leader with ties to On-a-Slant'],
 ['sitting-bull','Hunkpapa Lakota leader at Standing Rock and Fort Buford'],
 ['mary-louise-defender-wilson','Storyteller from the Standing Rock community'],
 ['ladonna-brave-bull-allard','Historian of the Standing Rock Sioux Tribe']
]);

const treaties=new Map([
 ['us-treaty-with-the-sioux-sisseton-and-wahpeton-bands-1867-0956','Articles III and IV describe Lake Traverse and Devil’s Lake separately'],
 ['us-agreement-with-the-devils-lake-sioux-1901-22421','Agreement on unallotted Spirit Lake lands and the later federal amendments'],
 ['us-agreementatfortberthold1866','Unratified Fort Berthold agreement with Arikara, Hidatsa and Mandan signers'],
 ['us-agreement-with-the-arikara-hidatsa-and-mandan-1886-22310','The Fort Berthold agreement and separate congressional action in 1891'],
 ['us-agreement-with-the-arikara-hidatsa-and-mandan-1902-22428','A later Fort Berthold cession and allotment agreement'],
 ['us-treaty-with-the-pembina-and-red-lake-chippewa-1851-22754','Unratified agreement negotiated at Pembina'],
 ['us-treaty-with-the-chippewa-red-lake-and-pembina-bands-1863-0853','Minnesota signing site and a land description reaching into North Dakota'],
 ['us-treaty-with-the-chippewa-red-lake-and-pembina-bands-1864-0861','The separate Washington supplement to Old Crossing'],
 ['us-agreement-with-the-turtle-mountain-chippewa-1892-22359','Agreement at Belcourt and federal amendments in 1904'],
 ['fort-laramie-1851','Includes a broad territory described for Mandan, Hidatsa and Arikara peoples'],
 ['fort-laramie-1868','Standing Rock publishes this separate treaty in the Tribe’s history']
]);

const maps=[
 ['historic-nd-finiels-missouri-1798','Survey manuscript showing the Missouri River toward Mandan and Hidatsa villages'],
 ['historic-nd-sitting-rabbit-missouri-1906','A Mandan mapmaker recounts the river’s village history'],
 ['historic-sd-rice-dakota-territory-1872','Territorial survey, administrative names and the Missouri River before Garrison Dam'],
 ['regional-desmet-1851','Upper Great Plains and Missouri River geography during the treaty era'],
 ['hist-p100-federal-reservations-1883','Federal reservation administration in the nineteenth century'],
 ['historical-us-reservations-1895-ou','A later federal map of reservation administration']
];

const studies=new Map([
 ['nd-reading-the-upper-missouri','Compare village histories with two river maps, paintings and archaeological evidence'],
 ['nd-fort-berthold-land-and-water','Land agreements, the Three Affiliated Tribes’ constitution and Garrison Dam'],
 ['nd-spirit-lake-and-lake-traverse','Separate tracts, modern governments and dates in the 1867 treaty'],
 ['nd-pembina-and-turtle-mountain','Pembina and Old Crossing in the treaty records, then Belcourt and Trenton'],
 ['nd-tribal-colleges-and-public-education','Trace college charters and programs in several different Tribal communities'],
 ['dakota-treaties-war-and-exile-in-minnesota','Minnesota context for Dakota families before the separate 1867 treaty']
]);

export function northDakotaCollection(input) {
 return regionalCollection(input,{
  mapReadings:maps,otherPeople:people,otherTreaties:treaties,otherReadings:studies,profileMaps:[],
  priority:item=>treaties.has(item.slug)||people.has(item.slug)||studies.has(item.slug)?10:0
 });
}
