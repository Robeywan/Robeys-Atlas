import {regionalCollection} from './regional-collection.mjs';

const otherPeople = new Map([
  [
    "sharice-davids",
    "Representation of Kansas’s Third Congressional District"
  ],
  [
    "angel-goodrich",
    "Basketball at the University of Kansas in Lawrence"
  ],
  [
    "billy-mills",
    "Education and running in Lawrence"
  ],
  [
    "henry-roe-cloud",
    "First Indigenous superintendent of Haskell"
  ],
  [
    "lyda-conley",
    "Her legal defense of a Wyandot burial ground in Kansas City, Kansas"
  ],
  [
    "charles-curtis",
    "Kanza family history near Council Grove and U.S. representation of Kansas"
  ],
  [
    "blackbear-bosin",
    "Painting, public art and museum work in Wichita"
  ]
]);
const otherTreaties = new Map([
  [
    "us-treaty-with-the-kiowa-and-comanche-1867-0977",
    "The first Kiowa and Comanche instrument at Medicine Lodge Creek"
  ],
  [
    "medicine-lodge-1867",
    "The October 21 supplement with Plains Apache representatives at Medicine Lodge Creek"
  ],
  [
    "us-treaty-with-the-cheyenne-and-arapaho-1867-0984",
    "The October 28 Cheyenne and Arapaho agreement at Medicine Lodge Creek"
  ],
  [
    "us-treaty-with-the-new-york-indians-in-kansas-1863-22790",
    "An unratified 1863 proposal negotiated at an agency in Kansas"
  ],
  [
    "us-agreement-with-the-delawares-and-wyandot-1843-1048",
    "The 1843 agreement between Lenape and Wyandot parties on land near the Kansas and Missouri rivers"
  ],
  [
    "us-treaty-with-the-sauk-and-foxes-1867-0951",
    "Land in Kansas discussed in the Mississippi Sac and Fox agreement"
  ],
  [
    "us-treaty-with-the-sauk-and-fox-of-missouri-1867-22819",
    "The Missouri Sac and Fox proposal discussed Kansas land and went unratified"
  ]
]);
const mapReadings = [
  [
    "historical-haskell-lawrence-east-1950",
    "Haskell Institute and the south side of Lawrence on the 1950 topographic sheet"
  ],
  [
    "regional-stansbury-c1850",
    "Federal survey route from the Missouri River across the Plains toward the Great Salt Lake"
  ],
  [
    "regional-lewis-clark-1814",
    "Missouri River and western expedition geography from an 1814 edition"
  ],
  [
    "hist-p100-federal-reservations-1883",
    "Federal administrative map of reservations in 1883"
  ],
  [
    "historical-us-reservations-1895-ou",
    "A later map of federal reservation administration"
  ],
  [
    "hist-p100-lenape-removal-1836",
    "An 1836 federal map of lands assigned after removal west of Missouri"
  ],
  [
    "hist-p100-comanche-allotment-era",
    "Allotment-era map of the reservation region described in the Medicine Lodge guides"
  ]
];
const profileMaps = [
  [
    "iowa-tribe-of-kansas-and-nebraska",
    "kansas-places-northeast",
    "Northeastern Kansas and the Missouri River",
    "Modern Census places and USGS rivers"
  ],
  [
    "nez-perce-nimiipuu",
    "kansas-places-kansas-river",
    "From Topeka to the Kansas–Missouri confluence",
    "Modern Census places and USGS rivers"
  ],
  [
    "kansa-kaw",
    "kansas-places-flint-hills",
    "Council Grove and the Flint Hills",
    "Modern Census places and USGS rivers"
  ],
  [
    "wichita-and-affiliated-tribes",
    "kansas-places-south-central",
    "Wichita and the Arkansas River",
    "Modern Census places and USGS rivers"
  ],
  [
    "kiowa",
    "kansas-places-larned",
    "Medicine Lodge and the Arkansas River country",
    "Modern Census places and USGS rivers"
  ],
  [
    "otoe",
    "kansas-places-north-central",
    "The Republican and Big Blue river country",
    "Modern Census places and USGS rivers"
  ],
  [
    "potawatomi-trail-of-death-association",
    "kansas-places-eastern",
    "Paola, Osawatomie and the Neosho country",
    "Modern Census places and USGS rivers"
  ]
];

const priority = item => otherTreaties.has(item.slug) ? 10 : otherPeople.has(item.slug) ? 8 : 0;

export function kansasCollection(input) {
  return regionalCollection(input,{mapReadings,profileMaps,priority,otherPeople,otherTreaties,otherReadings:new Map()});
}
