import fs from 'node:fs';
import path from 'node:path';

const site = 'https://indigenousnorthamerica.org/';
const title = 'Famous People';
const root = 'famous-people/';
const pageSize = 10;
const groups = [{id:'all',label:'Everyone'},{id:'women',label:'Women'},{id:'men',label:'Men'}];
const absolute = route => new URL(route, site).href;
const esc = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
const jsonScript = value => JSON.stringify(value).replaceAll('<','\\u003c');
const safeSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function routeFor(group, page = 1) {
  return root + (group === 'all' ? '' : group + '/') + (page === 1 ? '' : 'page/' + page + '/');
}

function personRoute(person) { return root + person.slug + '/'; }

function https(url) {
  try { return new URL(url).protocol === 'https:'; } catch { return false; }
}

function connectDirectory(people, dist, profiles) {
  const slugs = new Set();
  const profilesBySlug = new Map(profiles.map(profile => [profile.slug, profile.name]));
  const byProfile = new Map();
  for (const p of people) {
    if (!safeSlug.test(p.slug) || slugs.has(p.slug) || ['women','men','page','index'].includes(p.slug) ||
        !['women','men'].includes(p.group) || !p.name || !p.community || !p.field ||
        !p.summary || !Array.isArray(p.reading) || !p.reading.length ||
        new Set(p.reading.map(r => r.url)).size !== p.reading.length ||
        !p.reading.every(r => r.text && r.title && https(r.url)))
      throw Error('Invalid Famous People guide ' + p.slug);
    if (!Array.isArray(p.directory) || !p.directory.length || new Set(p.directory).size !== p.directory.length ||
        p.directory.some(slug => !profilesBySlug.has(slug)) ||
        (p.directorySources && (!Array.isArray(p.directorySources) || !p.directorySources.every(source => source?.title && https(source.url))))) {
      throw Error('Invalid Directory links for Famous People guide ' + p.slug);
    }
    if (p.portraitSource && (!p.portraitSource.publisher || !https(p.portraitSource.url)))
      throw Error('Invalid portrait source for Famous People guide ' + p.slug);
    validatePortrait(p, dist);
    slugs.add(p.slug);
    p.directoryProfiles = p.directory.map(slug => {
      if (!byProfile.has(slug)) byProfile.set(slug, []);
      byProfile.get(slug).push(p);
      return {slug, name:profilesBySlug.get(slug), url:absolute('nations/' + slug + '/')};
    });
  }
  return byProfile;
}

function validatePortrait(person, dist) {
  const image = person.image;
  const preview = person.sourcePreview;
  if (preview && (image || !preview.publisher || !https(preview.url) || !https(preview.src) ||
      !preview.alt || !preview.caption ||
      !['Open Graph','Open Graph (publisher thumbnail)','oEmbed','Publisher thumbnail','Publisher portrait','Twitter Card'].includes(preview.format) ||
      ![preview.width,preview.height].every(size => Number.isSafeInteger(size) && size > 0)))
    throw Error('Invalid source preview for ' + person.slug);
  if (!image) return;
  if (!image.alt || !image.caption || !image.credit || !image.license || !https(image.source) || !https(image.rights))
    throw Error('Missing source or reuse terms for ' + person.slug);
  for (const media of [image.full, image.thumbnail]) {
    if (!media || !/^assets\/famous-people\/[a-z0-9-]+\.jpg$/.test(media.path) ||
        !Number.isSafeInteger(media.width) || media.width <= 0 ||
        !Number.isSafeInteger(media.height) || media.height <= 0 || !fs.statSync(path.join(dist, media.path)).size)
      throw Error('Missing published portrait for ' + person.slug);
  }
}

function documentHead(document, name, summary, content, route, schema, previous, next) {
  const base = '../'.repeat(route.split('/').length - 1);
  const head = '<link rel="canonical" href="' + absolute(route) + '">' +
    '<meta property="og:url" content="' + absolute(route) + '">' +
    '<link rel="stylesheet" href="' + base + 'assets/study-guide-reading.css?v=2">' +
    '<link rel="stylesheet" href="' + base + 'assets/famous-people.css?v=' + (schema['@type']==='CollectionPage' ? '3' : '2') + '">' +
    '<link rel="alternate" type="application/json" title="Famous People data" href="' + base + root + 'people.json">' +
    (previous ? '<link rel="prev" href="' + absolute(previous) + '">' : '') +
    (next ? '<link rel="next" href="' + absolute(next) + '">' : '') +
    '<script type="application/ld+json">' + jsonScript(schema) + '</script>';
  return document(name, summary, content, base, 'famous-people').replace('</head>', () => head + '</head>');
}

function listing(person, base) {
  const url = base + personRoute(person);
  const image = person.image?.thumbnail;
  return '<article class="guide-row' + (image ? '' : ' person-without-picture') + '" data-person-card>' +
    (image ? '<a class="guide-thumb" href="' + url + '" tabindex="-1" aria-hidden="true">' +
      '<img src="' + base + image.path + '" width="' + image.width + '" height="' + image.height + '" alt="" loading="lazy" decoding="async"></a>' : '') +
    '<div><h2><a href="' + url + '">' + esc(person.name) + '</a></h2>' +
    '<p class="person-community">' + esc(person.community) + ' · ' + esc(person.field) + '</p>' +
    '<p>' + esc(person.summary) + '</p><div class="guide-links"><a href="' + url + '">Read guide <span aria-hidden="true">→</span></a>' +
    (image || person.sourcePreview ? '<a href="' + url + '#picture">Picture &amp; credit</a>' : '') +
    '<a href="' + url + '#sources">Sources</a></div></div></article>';
}

function browse(document, people, group, page, totals) {
  const route = routeFor(group.id,page);
  const base = '../'.repeat(route.split('/').length - 1);
  const pages = Math.ceil(people.length / pageSize);
  const start = (page - 1) * pageSize;
  const current = people.slice(start,start + pageSize);
  const previous = page === 1 ? undefined : routeFor(group.id,page - 1);
  const next = page === pages ? undefined : routeFor(group.id,page + 1);
  const filters = groups.map(g => '<a data-group="' + g.id + '" href="' + base + routeFor(g.id) + '"' +
    (g.id === group.id ? ' aria-current="page"' : '') + '>' + g.label + ' (' + totals[g.id] + ')</a>').join('');
  const navigation = '<nav class="people-pages" aria-label="Profile pages">' +
    (previous ? '<a rel="prev" href="' + base + previous + '">Previous</a>' : '') +
    '<span>Page ' + page + ' of ' + pages + '</span>' +
    (next ? '<a rel="next" href="' + base + next + '">Next</a>' : '') + '</nav>';
  const about = 'Short study guides on Indigenous leaders, artists, athletes, writers and knowledge keepers across North America.';
  const search = '<form role="search" class="people-search" hidden action="' + base + routeFor(group.id) +
    '" data-index="' + base + root + 'search.json" data-page-size="' + pageSize + '">' +
    '<label for="people-query">Search Famous People</label><div class="people-search-row">' +
    '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2">' +
    '<circle cx="10" cy="10" r="7"></circle><path d="m15 15 6 6"></path></svg>' +
    '<input id="people-query" name="q" type="search" placeholder="Name, community, or field" autocomplete="off" maxlength="120" aria-controls="people-results">' +
    '<button type="reset" hidden>Clear</button><button type="submit">Search</button></div></form>' +
    '<script defer src="' + base + 'assets/famous-people-search.js"></script>';
  const content = '<main id="main" class="wrap study-guides-page famous-people-page">' +
    '<section class="page-hero"><h1>' + title + '</h1><p>' + about + '</p></section>' +
    '<section class="prose guide-library" aria-label="People to study">' + search + '<div class="people-controls">' +
    '<nav class="people-filters" aria-label="Profile collections">' + filters + '</nav>' +
    '<p class="people-count" role="status" aria-atomic="true">Showing ' + (start + 1) + '–' + (start + current.length) + ' of ' + people.length + '</p></div>' +
    '<div class="study-guide-entries" id="people-results">' + current.map(person => listing(person,base)).join('') + '</div>' +
    navigation + '</section></main>';
  const schema = {'@context':'https://schema.org','@type':'CollectionPage',name:title,url:absolute(route),inLanguage:'en',
    mainEntity:{'@type':'ItemList',numberOfItems:current.length,
      itemListElement:current.map((p,i)=>({'@type':'ListItem',position:start+i+1,name:p.name,url:absolute(personRoute(p))}))}};
  const pageTitle = title + (group.id === 'all' ? '' : ' · ' + group.label) + (page === 1 ? '' : ' · Page ' + page);
  return documentHead(document,pageTitle,about,content,route,schema,previous,next);
}

function directorySection(person, base) {
  const profiles = person.directoryProfiles.map(profile =>
    '<li><a href="' + base + 'nations/' + profile.slug + '/">' + esc(profile.name) + '</a></li>').join('');
  const sources = (person.directorySources ?? []).map(source =>
    '<a href="' + esc(source.url) + '">' + esc(source.title) + '</a>').join(' · ');
  return '<section class="person-directory" id="directory-profiles"><h2>Directory Profiles</h2>' +
    (person.directoryNote ? '<p>' + esc(person.directoryNote) + '</p>' : '') +
    '<ul>' + profiles + '</ul>' + (sources ? '<p>' + sources + '</p>' : '') + '</section>';
}

export function profilePeopleSection(people) {
  if (!people?.length) return '';
  return '<section class="related" id="famous-people"><h2>Famous People</h2><div class="related-links">' +
    people.map(person => '<a href="../../' + personRoute(person) + '">' + esc(person.name) +
      '<span aria-hidden="true">↗</span></a>').join('') + '</div></section>';
}

// Keep publisher thumbnails on their own servers, only on the individual guide.
// A plain source link remains usable if a preview goes offline.
function sourceCard(preview) {
  if (!preview) return '';
  const url = esc(preview.url);
  const link = (preview.video ? 'Watch on YouTube · ' : 'View at ') + esc(preview.publisher);
  return '<figure class="person-picture" id="picture"><a href="' + url + '" tabindex="-1">' +
    '<img loading="lazy" decoding="async" referrerpolicy="no-referrer" src="' + esc(preview.src) +
    '" width="' + preview.width + '" height="' + preview.height + '"' +
    (preview.width < 150 ? ' style="max-width:' + preview.width + 'px;margin-inline:auto"' : '') +
    ' alt="' + esc(preview.alt) +
    '" onerror="this.parentElement.hidden=true"></a>' +
    '<figcaption><strong>' + esc(preview.caption) + '</strong>' +
    (preview.credit ? esc(preview.credit) + ' · ' : '') +
    '<a href="' + url + '">' + link + '</a></figcaption></figure>';
}

function guide(document, person) {
  const route = personRoute(person);
  const base = '../../';
  const photo = person.image;
  const read = person.reading;
  const paragraphs = read.map((item,i) => '<p>' + esc(item.text) + ' <sup><a href="#source-' + (i+1) + '" aria-label="Source ' + (i+1) + '">[' + (i+1) + ']</a></sup></p>').join('');
  const references = read.map((item,i) => '<li id="source-' + (i+1) + '"><a href="' + esc(item.url) + '">' + esc(item.title) + '</a></li>').join('');
  const regionalLink=[['US-NE','Nebraska'], ['US-SD','South Dakota'], ['US-ND','North Dakota'], ['US-OK','Oklahoma'], ['US-AK','Alaska']]
    .filter(([id])=>person.regionIds?.includes(id)).map(([id,name])=>{
      const path=id.toLowerCase()+'/';
      return '<p><a href="'+base+'regions/'+path+'">'+name+' regional Directory</a> · ' +
        '<a href="'+base+'timeline/regions/'+path+'">'+name+' Timeline</a></p>';
    }).join('');
  const portraitSource = person.portraitSource;
  const portraitLink = portraitSource && portraitSource.url !== photo?.source && portraitSource.url !== person.sourcePreview?.url
    ? '<p class="person-portrait-source"><a href="' + esc(portraitSource.url) +
      '">View a portrait at ' + esc(portraitSource.publisher) + '</a></p>'
    : '';
  const image = photo ? '<figure id="picture" class="person-picture"><a href="' + base + photo.full.path + '" aria-label="Open the image of ' + esc(person.name) + '"><img src="' +
    base + photo.full.path + '" width="' + photo.full.width + '" height="' + photo.full.height + '" alt="' + esc(photo.alt) + '" decoding="async"></a>' +
    '<figcaption><strong>' + esc(photo.caption) + '</strong>' + esc(photo.credit) + ' · <a href="' + esc(photo.source) + '">Image record</a> · <a href="' +
    esc(photo.rights) + '">' + esc(photo.license) + '</a> · Resized for the web.</figcaption></figure>' : sourceCard(person.sourcePreview);
  const content = '<main id="main" class="wrap study-guides-page famous-people-page">' +
    '<div class="breadcrumb"><a href="' + base + root + '">' + title + '</a><span>/</span><span>' + esc(person.name) + '</span></div>' +
    '<section class="page-hero"><h1>' + esc(person.name) + '</h1><p class="person-facts">' + esc([person.community,person.field,person.dates].filter(Boolean).join(' · ')) +
    '</p><p><a href="#directory-profiles">See the Directory profiles</a></p></section>' +
    '<article class="prose guide-library"><div class="people-guide-body' + (image ? '' : ' person-without-picture') + '">' +
    '<div><h2>Life and Work</h2>' + paragraphs + portraitLink + '</div>' + image + '</div>' +
    directorySection(person, base) + regionalLink +
    (person.question ? '<section class="people-study-question"><h2>Study Question</h2><p>' + esc(person.question) + '</p></section>' : '') +
    '<section id="sources" class="people-references"><h2>Sources</h2><ol>' + references + '</ol></section></article></main>';
  const schema = {'@context':'https://schema.org','@type':'LearningResource',url:absolute(route),name:person.name,description:person.summary,inLanguage:'en',
    learningResourceType:'Study guide',isAccessibleForFree:true,isPartOf:{'@type':'CollectionPage',url:absolute(root),name:title},
    about:{'@type':'Person',name:person.name},text:[...read.map(r=>r.text),person.question].filter(Boolean).join('\n\n'),
    mentions:person.directoryProfiles.map(({name,url})=>({'@type':'WebPage',name,url})),
    citation:read.map(r=>({'@type':'CreativeWork',name:r.title,url:r.url})),
    ...(photo ? {image:{'@type':'ImageObject',contentUrl:absolute(photo.full.path),caption:photo.caption,
      creditText:photo.credit,url:photo.source,license:photo.rights}} : {})};
  return documentHead(document,person.name,person.summary,content,route,schema);
}

export function createFamousPeopleCollection(cwd, dist, directoryProfiles) {
  const people = JSON.parse(fs.readFileSync(path.join(cwd,'data/famous-people.json'),'utf8'));
  people.sort((a,b) => a.name.localeCompare(b.name,'en',{sensitivity:'base'}));
  return {people, byProfile:connectDirectory(people, dist, directoryProfiles)};
}

export function buildFamousPeople({collection,document,write}) {
  const {people:sorted} = collection;
  const collections = {all:sorted, women:sorted.filter(p=>p.group==='women'), men:sorted.filter(p=>p.group==='men')};
  const totals = Object.fromEntries(groups.map(group=>[group.id,collections[group.id].length]));
  for (const group of groups) {
    const list = collections[group.id];
    for (let page=1; page<=Math.ceil(list.length/pageSize); page++)
      write(routeFor(group.id,page)+'index.html',browse(document,list,group,page,totals));
  }
  for (const person of sorted) write(personRoute(person)+'index.html',guide(document,person));
  write(root+'search.json',JSON.stringify(sorted.map(p => ({
    slug:p.slug, name:p.name, group:p.group, community:p.community, field:p.field, summary:p.summary,
    nations:p.directoryProfiles.map(n => n.name),
    thumbnail:p.image?.thumbnail, preview:p.sourcePreview ? true : undefined
  })))+'\n');
  write(root+'people.json',JSON.stringify({collection:absolute(root),inLanguage:'en',pageSize,
    people:sorted.map(p=>({...p,nation:p.directory[0],url:absolute(personRoute(p))}))},null,2)+'\n');
}
