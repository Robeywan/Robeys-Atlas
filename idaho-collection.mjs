import fs from 'node:fs';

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

export function idahoCollection({region, cwd, famousPeople, treatyCollection, studyGuides, e}) {
  const profiles = new Map(region.items.map(({profile}) => [profile.slug, profile]));
  const directory = [], people = [], treaties = [], maps = [], studies = [];
  const groups = new Map([
    ['Directory', directory], ['Famous People', people], ['Treaties', treaties],
    ['Historical Maps', maps], ['Study Guides', studies]
  ]);
  const via = slugs => slugs.filter(slug => profiles.has(slug)).map(slug => profiles.get(slug).name);
  const connection = names => 'Through ' + names.join(' · ');

  for (const item of region.items) {
    const record = treatyCollection.records.has(item.profile.slug);
    (record ? treaties : directory).push({item, record});
  }
  for (const person of famousPeople.people) {
    const related = via(person.directory);
    if (related.length) people.push({href:'famous-people/'+person.slug+'/', title:person.name, note:connection(related)});
  }
  for (const guide of treatyCollection.guides) {
    const {parties=[], communities=[]} = guide.directoryProfiles || {};
    const related = via([...parties,...communities].map(p => p.slug));
    const records = via(guide.records || []);
    if (related.length || records.length) treaties.push({
      href:'treaties/'+guide.slug+'/', title:guide.name,
      note:[guide.date, connection(related.length ? related : records)].filter(Boolean).join(' · ')
    });
  }

  const catalogue = JSON.parse(fs.readFileSync(cwd+'/data/historical-maps.json','utf8')).maps;
  const byId = new Map(catalogue.map(m => [m.id,m]));
  const originalIds = new Map(region.items.filter(a=>a.profile.originalId).map(a=>[a.profile.originalId,a.profile.slug]));
  const readings = new Map(mapReadings);
  for (const m of catalogue) {
    const related = via(m.profileLinks.map(l => l.profileSlug || originalIds.get(l.originalId)));
    if (related.length && !readings.has(m.id)) readings.set(m.id,connection(related));
  }
  for (const [id,note] of readings) {
    const map = byId.get(id);
    if (!map) throw Error('Missing Idaho map '+id);
    maps.push({href:'historical-maps/#'+id,title:map.title,note});
  }
  // This archival sheet is held with the Fort Hall record outside the map room.
  const hall = profiles.get('fort-hall-and-the-1868-fort-bridger-treaty');
  const section = hall.sections.findIndex(s=>s.imageIds?.includes('idx-fort-hall-and-the-1868-fort-bridger-treaty-p01-1930'));
  if (section < 0) throw Error('Missing 1930 Fort Hall map');
  maps.unshift({href:'treaties/records/'+hall.slug+'/#section-'+(section+1),title:'Fort Hall Indian Reservation, 1930',note:'Archival map in the Fort Bridger treaty record'});

  for (const guide of studyGuides) {
    const related = via(guide.directory || []);
    if (!related.length && !otherReadings.has(guide.slug) && !guide.regionIds?.includes('US-ID')) continue;
    if (!guide.slug) throw Error('Missing Idaho study route for '+guide.title);
    studies.push({href:'studies/'+guide.slug+'/',title:guide.title,note:otherReadings.get(guide.slug) || (related.length ? connection(related.slice(0,2)) : 'Idaho')});
  }
  people.sort((a,b)=>a.title.localeCompare(b.title));
  studies.sort((a,b)=>a.title.localeCompare(b.title));
  const count = [...groups.values()].reduce((sum,items) => sum+items.length,0);

  // Mix collections in the default view. Each individual filter keeps its source order.
  function render(base, profileRow) {
    const rows = [], options = [];
    for (const [group,items] of groups) {
      options.push(`<option value="${group}">${group} (${items.length})</option>`);
      items.forEach(({item,record,href,title,note},i) => {
        const row = item ? profileRow(item,group,record) :
          `<li data-collection="${group}"><a href="${base}${e(href)}"><span>${e(title)}</span><span aria-hidden="true">↗</span></a><span class="map-association"><strong>${group}</strong> · ${e(note)}</span></li>`;
        (rows[i] ||= []).push(row);
      });
    }
    const expand = base ? '' : '<a class="map-directory-link" href="regions/us-id/">Open the full Idaho list →</a>';
    return `<div class="map-result-heading"><span class="eyebrow">Regional directory</span><h3>Idaho</h3></div>
      <label hidden class="idaho-filter">Browse Idaho<select data-idaho-filter><option value="">All collections (${count})</option>${options.join('')}</select></label>
      <ul class="map-nations">${rows.flat().join('')}</ul>
      ${expand}<p class="map-result-note">Some connections follow a nation’s Directory profile. A person may have lived elsewhere or a treaty may have been signed outside Idaho. Modern state lines do not define Indigenous homelands.</p>`;
  }
  return {count,render};
}
