import {regionalCollection} from './regional-collection.mjs';

const people = new Map([
  ['susan-la-flesche-picotte','Medical work on the Omaha Reservation and the hospital she founded in Walthill'],
  ['susette-la-flesche-tibbles','Omaha interpreter and writer who advocated for the Ponca after forced removal'],
  ['standing-bear','Return from Indian Territory and the 1879 hearing in Omaha'],
  ['angel-de-cora','The Winnebago Tribe’s museum and research center bears her name'],
  ['henry-roe-cloud','Childhood on the Winnebago Reservation'],
  ['john-trudell','Born in Omaha and grew up around the Santee Reservation'],
  ['red-cloud','Oglala leader associated with the Red Cloud Agency in western Nebraska']
]);

const treaties = new Map([
  ['fort-laramie-1851','The 1851 council met at Horse Creek in present-day western Nebraska'],
  ['us-treaty-with-the-omaha-1854-22548','The separate January 1854 unratified Omaha text'],
  ['us-treaty-with-the-omaha-1854-0611','The March 1854 Omaha land agreement signed in Washington'],
  ['us-treaty-with-the-oto-and-missouri-1854-0608','The March 1854 agreement addressed land along the Big Blue River'],
  ['us-treaty-with-the-confederated-oto-and-missouri-1854-0660','The December supplement signed in Nebraska City revised the March description'],
  ['us-treaty-with-the-pawnee-1857-0764','The 1857 treaty made at Table Creek with representatives of four Pawnee bands'],
  ['us-treaty-with-the-ponca-1858-0772','The 1858 Washington agreement addressed a Ponca tract near the Niobrara'],
  ['us-treaty-with-the-omaha-1865-0872','The March 6 Omaha agreement provided for a transfer from the Omaha Reservation'],
  ['us-treaty-with-the-winnebago-1865-0874','The March 8 Winnebago agreement addressed the move to Nebraska'],
  ['us-treaty-with-the-ponca-1865-0875','The 1865 supplement described an exchange of land near the Niobrara'],
  ['fort-laramie-1868','The Ponca governments document the subsequent effect on their earlier reservation'],
  ['us-agreement-by-the-sioux-to-relinquish-hunting-privileges-in-nebraska-1875-22688','An unratified proposal about hunting rights in Nebraska']
]);

const maps = [
  ['historical-nebraska-territory-survey-1857','This territorial survey sheet labels the eastern Missouri River country in 1857'],
  ['regional-desmet-1851','A map drawn during the treaty diplomacy of 1851'],
  ['regional-lewis-clark-1814','An 1814 publication showing expedition travel up the Missouri River'],
  ['regional-stansbury-c1850','A survey route from the Missouri River across the Plains'],
  ['hist-p100-federal-reservations-1883','A federal administrative map with reservations in Nebraska'],
  ['historical-us-reservations-1895-ou','A second federal map for comparing how reservations were represented'],
  ['hist-p100-pawnee-allotments-1893','Pawnee lands in Indian Territory after removal from Nebraska']
];

const priority = item => treaties.has(item.slug) ? 10 : people.has(item.slug) ? 8 : 0;

export function nebraskaCollection(input) {
  return regionalCollection(input,{
    mapReadings:maps, otherPeople:people, otherTreaties:treaties,
    otherReadings:new Map(), profileMaps:[], priority
  });
}
