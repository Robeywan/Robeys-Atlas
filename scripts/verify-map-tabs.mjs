import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';

const reviewed = 'KS NE ND SD MT ID WY CO NM AZ UT NV CA OR WA OK TX MN AK'.split(' ').map(state=>'US-'+state);
const categories = new Set(['Tribes','Famous People','Treaties','Maps','Historic Sites','Guides','Museums','Other Entries']);
const templates = html => new Map([...html.matchAll(/<template id="map-template-([^"]+)">([^]*?)<\/template>/g)].map(([,id,body])=>[id,body]));

// Compare the shipped templates with the original published relationships.
// Each category is a finding aid and must account for every source row once.
export function verifyMapTabs(home, published) {
  const counts = new Map();
  const shipped=templates(published);
  for (const [id,source] of templates(home)) {
    if (!source.includes('All collections (')) continue;
    const rows=source.match(/<ul class="map-nations">([^]*?)<\/ul>/)?.[1];
    const output=shipped.get(id)?.match(/<ul class="map-nations" data-map-collections>([^]*?)<\/ul>/)?.[1];
    assert(rows&&output,id+' is missing its regional categories');
    const before=[...rows.matchAll(/<li\b[^>]*>\s*<a href="([^"]+)"/g)].map(([,href])=>href);
    const after=[...output.matchAll(/<li\b[^>]*data-map-collection="([^"]+)"[^>]*>\s*<a href="([^"]+)"/g)].map(([,category,href])=>{
      assert(categories.has(category),id+' '+category);
      if (href.startsWith('famous-people/')) assert.equal(category,'Famous People',href);
      if (href.startsWith('studies/')) assert.equal(category,'Guides',href);
      if (href.startsWith('historical-maps/')) assert.equal(category,'Maps',href);
      return href;
    });
    assert.deepEqual(after,before,id+' lost or reordered a regional result');
    counts.set(id,after.length);
  }
  for (const id of reviewed) assert(counts.get(id)>0,id+' must have its collection tabs');
  const northDakota=shipped.get('US-ND');
  assert.match(northDakota,/data-map-collection="Museums"><a href="nations\/turtle-mountain-chippewa-heritage-center\/"/);
  assert.match(northDakota,/data-map-collection="Tribes"><a href="nations\/mandan\/"/);
  assert.match(northDakota,/data-map-collection="Historic Sites"><a href="nations\/knife-river-indian-villages-national-historic-site\/"/);
  const idaho=shipped.get('US-ID');
  assert.match(idaho,/data-map-collection="Museums"><a href="nations\/sacajawea-center-in-salmon\/"/);
  assert.match(idaho,/data-map-collection="Historic Sites"><a href="nations\/lolo-trail-and-pass\/"/);
  assert.match(shipped.get('US-WA'),/data-map-collection="Museums"><a href="nations\/duwamish-longhouse-and-cultural-center\/"/);
  assert.match(shipped.get('US-CA'),/data-map-collection="Tribes"><a href="nations\/san-jose-de-la-zorra-kumiai\/"/);
  const oklahoma=shipped.get('US-OK');
  assert.match(oklahoma,/data-map-collection="Museums"><a href="nations\/adawe-cultural-center-and-museum\/"/);
  assert.match(oklahoma,/data-map-collection="Historic Sites"><a href="nations\/white-eagle-park\/"/);
  assert.match(oklahoma,/data-map-collection="Tribes"><a href="nations\/kialegee-tribal-town\/"/);
  const tx=shipped.get('US-TX');
  assert.match(tx,/data-map-collection="Museums"><a href="nations\/museum-of-the-big-bend\/"/);
  assert.match(tx,/data-map-collection="Historic Sites"><a href="nations\/amistad-national-recreation-area\/"/);
  assert.match(tx,/data-map-collection="Tribes"><a href="nations\/hasinai\/"/);
  const mn=shipped.get('US-MN');
  for (const [category,href] of [
    ['Tribes','nations/leech-lake-band-of-ojibwe/'],
    ['Famous People','famous-people/heid-e-erdrich/'],
    ['Treaties','treaties/1854-treaty-of-la-pointe/'],
    ['Maps','historical-maps/#historic-mn-royce-minnesota-1-1899'],
    ['Historic Sites','nations/jeffers-petroglyphs/'],
    ['Guides','studies/seven-ojibwe-nations-in-minnesota/'],
    ['Museums','nations/hocokata-ti/'],
    ['Other Entries','treaties/records/1854-treaty-authority/']
  ]) assert(mn.includes('data-map-collection="'+category+'"><a href="'+href+'"'),category+' '+href);
  for (const [id,template] of shipped) if (id !== 'US-MN') {
    assert(!template.includes('historical-maps/#historic-mn-royce-minnesota-'),id+' links to a Minnesota-only map sheet');
  }
  const alaska=shipped.get('US-AK');
  for (const [category,href] of [
    ['Tribes','nations/knik-tribe/'],
    ['Tribes','nations/metlakatla-indian-community-annette-island-reserve/'],
    ['Famous People','famous-people/elizabeth-peratrovich/'],
    ['Treaties','treaties/us-russia-treaty-of-cession-1867/'],
    ['Treaties','treaties/ca-us-porcupine-caribou-agreement-1987/'],
    ['Maps','historical-maps/#historical-knik-anchorage-b8-1965'],
    ['Historic Sites','nations/sitka-national-historical-park/'],
    ['Guides','studies/alaska-through-the-villages-of-kodiak/'],
    ['Museums','nations/alaska-native-heritage-center/'],
    ['Other Entries','nations/tanana-chiefs-conference/']
  ]) assert(alaska.includes('data-map-collection="'+category+'"><a href="'+href+'"'),category+' '+href);
  assert(!alaska.includes('famous-people/kenojuak-ashevak/'),'Nunavut residence alone does not associate a person with Alaska');
  assert(!alaska.includes('treaties/nunavut-1993/'),'The Nunavut Agreement concerns Canada');
  return Object.fromEntries(counts);
}

export function verifyRegionalStudyGuides(pages, home) {
  const read = file => readFileSync(join(pages,file),'utf8');
  const base = 'https://indigenousnorthamerica.org/';
  const catalogue = JSON.parse(read('study-guides/guides.json')).guides;
  const byRoute = new Map(catalogue.map(row=>[new URL(row.url).pathname,row]));
  const expected = new Map();
  for (const guide of catalogue) {
    for (const {id,url} of guide.regionalStudyGuideLists) {
      if (!expected.has(id)) expected.set(id, new Set());
      const path = new URL(guide.url).pathname;
      assert(!expected.get(id).has(path), 'Repeated guide association for '+id+' '+path);
      assert.equal(url,base+'regions/'+id.toLowerCase()+'/#regional-study-guides');
      expected.get(id).add(path);
    }
  }
  const snippets=templates(home);
  for (const [id,template] of snippets) {
    const region = 'regions/'+id.toLowerCase()+'/';
    const href = region+'#regional-study-guides';
    const page = read(region+'index.html');
    const listing = page.match(/<section class="prose" aria-labelledby="regional-study-guides">([^]*?)<\/section>/)?.[1];
    const paths = [...(listing||'').matchAll(/<a href="\.\.\/\.\.\/(studies\/[a-z0-9-]+\/)"/g)].map(([,path])=>'/'+path);
    const links = expected.get(id) || new Set();
    assert.equal(Boolean(listing),Boolean(links.size), 'Regional guide list for '+id);
    assert.equal(template.includes('href="'+href+'"'),Boolean(links.size), 'Map guide shortcut for '+id);
    assert.equal(page.includes('<a class="map-directory-link" href="#regional-study-guides"'),Boolean(links.size), 'Directory guide shortcut for '+id);
    assert.equal(paths.length,links.size, 'Regional guide count for '+id);
    assert.deepEqual(new Set(paths),links, 'Published regional guides for '+id);
    if (template.includes('All collections (')) {
      const rows = [...template.matchAll(/data-map-collection="Guides"><a href="(studies\/[a-z0-9-]+\/)"/g)].map(([,path])=>'/'+path);
      assert.deepEqual(rows,paths,'Map and directory guide order agree for '+id);
    }
    for (const path of paths) {
      const guide=byRoute.get(path);
      const guidePage=read(path.slice(1)+'index.html');
      assert(guide&&guidePage.includes('href="../../'+href+'"'), 'Missing regional backlink for '+path+' '+id);
      assert(guidePage.includes('<link rel="canonical" href="'+guide.url+'">'), 'Incorrect guide canonical '+path);
    }
  }
  for (const id of expected.keys()) assert(snippets.has(id),'Study guide region has no map entry: '+id);
  const alaska=expected.get('US-AK');
  for (const path of ['/studies/adak-unangax-deep-dive/','/studies/alaska-through-the-villages-of-kodiak/']) {
    assert(alaska.has(path),path+' belongs in Alaska Study Guides');
  }
  return {guideRegions:expected.size,regionalGuideLinks:[...expected.values()].reduce((count,links)=>count+links.size,0)};
}
