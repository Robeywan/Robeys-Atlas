import {regionalCollection} from './regional-collection.mjs';

// Connections documented in the guide's extended reading, beyond its Directory links.
const otherReadings = new Map([
  ['washington-fishing-rights-and-frank-s-landing', 'Columbia Basin fisheries and the Nez Perce Tribe'],
  ['oregon-and-grand-ronde-restoration', 'Wallowa families and Owyhee communities across state lines'],
  ['montana-and-the-flathead-reservation', 'Salish and Kootenai homelands extending into Idaho'],
  ['utah-and-southern-paiute-landscapes', 'Northwestern Shoshone communities along the Bear River'],
  ['wyoming-and-the-wind-river-reservation', 'Eastern Shoshone history and Fort Hall'],
  ['colorado-and-the-people-of-mesa-verde', 'The Shoshone-Bannock Tribes and travel from Fort Hall']
]);

const mapReadings = new Map([
  ['hist-p100-federal-reservations-1883', 'Fort Hall on the 1883 federal map'],
  ['regional-lewis-clark-1814', 'The expedition’s route through Lemhi Shoshone and Nimiipuu country'],
  ['historical-nez-perce-wallowa-1873', 'An Oregon proposal connected to Nimiipuu history in Idaho'],
  ['historical-us-reservations-1895-ou', 'Compare the federal depiction of reservations in Idaho with the 1883 map'],
  ['historical-gallatin-1836', 'An early attempt to map peoples across the West, before Idaho statehood'],
  ['historical-powell-1891', 'Historical language classifications in the Plateau and Great Basin'],
  ['regional-anonymous-c1890', 'A continental view to compare with local accounts of Idaho homelands']
]);

export function idahoCollection(input) {
  return regionalCollection(input, {otherReadings, mapReadings, profileMaps:[
    ['fort-hall-and-the-1868-fort-bridger-treaty','idx-fort-hall-and-the-1868-fort-bridger-treaty-p01-1930','Fort Hall Indian Reservation, 1930','Archival map in the Fort Bridger treaty record','treaties/records/']
  ]});
}
