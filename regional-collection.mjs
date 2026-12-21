import fs from 'node:fs';

export function regionalCollection({region, cwd, famousPeople, treatyCollection, studyGuides, e}, {mapReadings, otherReadings, otherPeople=new Map(), otherTreaties=new Map(), profileMaps, priority=()=>0, connection=names=>'Through '+names.join(' · ')}) {
  const {id:regionId, name, key} = region;
  const filter = name.toLowerCase().replaceAll(' ', '-');
  const profiles = new Map(region.items.map(({profile}) => [profile.slug, profile]));
  const directory = [], people = [], treaties = [], maps = [], studies = [];
  const groups = new Map([
    ['Directory', directory], ['Famous People', people], ['Treaties', treaties],
    ['Historical Maps', maps], ['Study Guides', studies]
  ]);
  const via = slugs => slugs.filter(slug => profiles.has(slug)).map(slug => profiles.get(slug).name);

  for (const item of region.items) {
    const record = treatyCollection.records.has(item.profile.slug);
    (record ? treaties : directory).push({item, record});
  }
  for (const person of famousPeople.people) {
    const related = via(person.directory);
    if (related.length || otherPeople.has(person.slug)) people.push({href:'famous-people/'+person.slug+'/', title:person.name, rank:priority(person,related), note:otherPeople.get(person.slug) || connection(related)});
  }
  for (const guide of treatyCollection.guides) {
    const {parties=[], communities=[]} = guide.directoryProfiles || {};
    const related = via([...parties,...communities].map(p => p.slug));
    const records = via(guide.records || []);
    // An independently documented council location can be known even when
    // present-day links to the signatories remain uncertain.
    if (related.length || records.length || otherTreaties.has(guide.slug)) treaties.push({
      href:'treaties/'+guide.slug+'/', title:guide.name, rank:priority(guide,related),
      note:[guide.date, otherTreaties.get(guide.slug) || connection(related.length ? related : records)].filter(Boolean).join(' · ')
    });
  }

  const catalogue = JSON.parse(fs.readFileSync(cwd+'/data/historical-maps.json','utf8')).maps;
  const byId = new Map(catalogue.map(m => [m.id,m]));
  const originalIds = new Map(region.items.filter(a=>a.profile.originalId).map(a=>[a.profile.originalId,a.profile.slug]));
  const readings = new Map(mapReadings);
  for (const m of catalogue) {
    // A nation can have connections in many regions. A locally scoped sheet
    // belongs to the region it depicts even if its companion profiles travel.
    if (m.regionalDirectoryIds && !m.regionalDirectoryIds.includes(regionId)) continue;
    const related = via(m.profileLinks.map(l => l.profileSlug || originalIds.get(l.originalId)));
    if (related.length && !readings.has(m.id)) readings.set(m.id,connection(related));
  }
  for (const [id,note] of readings) {
    const map = byId.get(id);
    if (!map) throw Error('Missing '+name+' map '+id);
    maps.push({href:'historical-maps/#'+id,title:map.title,note});
  }
  // These maps live alongside the text, outside the Historical Maps room.
  for (const [slug, image, title, note, route='nations/'] of profileMaps) {
    const section = profiles.get(slug)?.sections.findIndex(s=>s.imageIds?.includes(image));
    if (!(section >= 0)) throw Error('Missing map '+image);
    maps[regionId==='US-ID' && route==='treaties/records/' ? 'unshift' : 'push']({href:route+slug+'/#section-'+(section+1),title,note});
  }

  for (const guide of studyGuides) {
    const slug = guide.slug || guide.key?.toLowerCase().replaceAll('_','-');
    const related = via(guide.directory || []);
    if (!related.length && !otherReadings.has(slug) && !guide.regionIds?.includes(regionId)) continue;
    if (!slug) throw Error('Missing '+name+' study route for '+guide.title);
    studies.push({href:'studies/'+slug+'/',title:guide.title,rank:priority(guide,related),note:otherReadings.get(slug) || (related.length ? connection(related.slice(0,2)) : name)});
  }
  const byPriority = (a,b) => (b.rank||0)-(a.rank||0);
  for (const group of [people, studies]) group.sort((a,b)=>byPriority(a,b)||a.title.localeCompare(b.title));
  treaties.sort(byPriority);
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
    const expand = base ? '' : `<a class="map-directory-link" href="regions/${key}/">Open the full ${name} list →</a>`;
    return `<div class="map-result-heading"><span class="eyebrow">Regional directory</span><h3>${name}</h3></div>
      <label hidden class="${filter}-filter">Browse ${name}<select data-${filter}-filter><option value="">All collections (${count})</option>${options.join('')}</select></label>
      <ul class="map-nations">${rows.flat().join('')}</ul>
      ${expand}<p class="map-result-note">Some connections follow a nation’s Directory profile. A person may have lived elsewhere or a treaty may have been signed outside ${name}. Modern state lines do not define Indigenous homelands.</p>`;
  }
  return {count,render};
}
