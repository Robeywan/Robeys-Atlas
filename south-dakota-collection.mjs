import {regionalCollection} from './regional-collection.mjs';

const people=new Map([
 ['zitkala-sa','Yankton Reservation childhood and writing about her education'],
 ['ella-cara-deloria','Born on the Yankton Reservation and studied Dakota language and life'],
 ['faith-spotted-eagle','Ihanktonwan Dakota cultural educator and treaty advocate'],
 ['billy-mills','Pine Ridge childhood and Oglala Lakota community ties'],
 ['russell-means','Organizing at Wounded Knee on Pine Ridge in 1973'],
 ['charles-eastman','Schooling at Flandreau and medical work at Pine Ridge'],
 ['spotted-tail','Sičháŋǧu diplomat and Fort Laramie treaty signatory'],
 ['black-elk','Oglala Lakota life at Pine Ridge and connections to the Black Hills'],
 ['sitting-bull','Hunkpapa Lakota leader whose family roots lie along the Grand River'],
 ['red-cloud','Oglala leadership and community work at Pine Ridge'],
 ['oscar-howe','Yanktonai Dakota artist born on the Crow Creek Reservation']
]);

const treaties=new Map([
 ['fort-laramie-1868','The April 1868 agreement describes the Great Sioux Reservation and addresses hunting and access'],
 ['fort-laramie-1851','The Horse Creek treaty council in Nebraska addressed the northern Plains'],
 ['us-treaty-with-the-northern-cheyenne-and-northern-arapaho-1868-1012','This separate May 10 agreement refers to the reservation described in April'],
 ['us-treaty-with-the-yankton-sioux-1858-0776','The Washington agreement reserves a tract on the Missouri and records a larger cession'],
 ['us-treaty-with-the-sioux-sisseton-and-wahpeton-bands-1867-0956','Articles III and IV describe separate tracts at Lake Traverse and Devil’s Lake'],
 ['us-treaty-with-the-blackfeet-sioux-1865-0898','Sihasapa Lakota signers at Fort Sully and the 1866 amendment'],
 ['us-treaty-with-the-sioux-hunkpapa-band-1865-0901','Hunkpapa Lakota signers at Fort Sully'],
 ['us-treaty-with-the-sioux-lower-brule-band-1865-0885','Lower Brule agreement at Fort Sully'],
 ['us-treaty-with-the-sioux-miniconjou-band-1865-0883','A separate Miniconjou treaty at Fort Sully'],
 ['us-treaty-with-the-sioux-oglala-band-1865-0906','A separate Oglala treaty at Fort Sully'],
 ['us-treaty-with-the-sioux-sans-arcs-band-1865-0899','A separate Sans Arcs treaty at Fort Sully'],
 ['us-treaty-with-the-sioux-two-kettle-band-1865-0896','A separate Two Kettle treaty at Fort Sully'],
 ['us-treaty-with-the-sioux-upper-yanktonai-band-1865-0905','A separate Upper Yanktonai treaty at Fort Sully'],
 ['us-treaty-with-the-sioux-yanktonai-band-1865-0903','A separate Yanktonai treaty at Fort Sully'],
 ['us-agreement-with-the-cheyenne-river-sioux-1954-22473','The 1954 Cheyenne River act for the Oahe project and later tribal ratification'],
 ['us-agreement-with-various-sioux-in-nebraska-and-dakota-1883-22867','The agreement lists the Crow Creek Agency in Dakota Territory'],
 ['traverse-des-sioux-1851','Part of the earlier treaty line appears in the 1867 Lake Traverse description'],
 ['mendota-1851','The Minnesota council is earlier context for Dakota families later removed to Crow Creek']
]);

const maps=[
 ['historic-sd-rice-dakota-territory-1872','Territorial surveys and Missouri River geography in 1872'],
 ['historic-sd-bailey-black-hills-1886','Bailey’s map of exploration routes and counties in the Black Hills'],
 ['regional-desmet-1851','A contemporary Upper Great Plains map from the 1851 treaty era'],
 ['hist-p100-federal-reservations-1883','A federal map for comparing nineteenth-century reservation administration'],
 ['historical-us-reservations-1895-ou','Read the later federal map alongside the 1883 edition']
];

const studies=new Map([
 ['sd-fort-laramie-and-the-black-hills','Treaty articles, later federal actions and Black Hills co-stewardship'],
 ['sd-missouri-river-and-big-bend','Two communities and two laws for one Missouri River dam'],
 ['sd-good-earth-and-the-big-sioux','Public histories from both sides of the river'],
 ['sd-tribal-colleges-and-community-learning','Tribal charters, local classrooms and language programs'],
 ['carlisle-boarding-school-records-and-returns','The return of nine children to Sičháŋǧu homelands in 2021'],
 ['dakota-treaties-war-and-exile-in-minnesota','Dakota families forced to Crow Creek in 1863'],
 ['little-sioux-villages-and-blood-run','Blood Run was part of a wider river network in Iowa and South Dakota']
]);

export function southDakotaCollection(input){
 return regionalCollection(input,{
  mapReadings:maps,otherPeople:people,otherTreaties:treaties,otherReadings:studies,profileMaps:[],
  priority:item=>treaties.has(item.slug)?10:people.has(item.slug)||studies.has(item.slug)?8:0
 });
}
