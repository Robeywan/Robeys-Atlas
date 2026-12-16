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

function validate(people, dist) {
  const slugs = new Set();
  for (const p of people) {
    if (!safeSlug.test(p.slug) || slugs.has(p.slug) || ['women','men','page','index'].includes(p.slug) ||
        !['women','men'].includes(p.group) || !p.name || !p.community || !p.field || !p.dates ||
        !p.summary || !p.question || !Array.isArray(p.reading) || p.reading.length !== 2 ||
        new Set(p.reading.map(r => r.url)).size !== 2 || !p.reading.every(r => r.text && r.title && https(r.url)))
      throw Error('Invalid Famous People guide ' + p.slug);
    const image = p.image;
    if (!image?.alt || !image.caption || !image.credit || !image.license || !https(image.source) || !https(image.rights))
      throw Error('Missing source or reuse terms for ' + p.slug);
    for (const media of [image.full, image.thumbnail]) {
      if (!media || !/^assets\/famous-people\/[a-z0-9-]+\.jpg$/.test(media.path) ||
          media.width <= 0 || media.height <= 0 || !fs.statSync(path.join(dist, media.path)).size)
        throw Error('Missing published portrait for ' + p.slug);
    }
    slugs.add(p.slug);
  }
}

function documentHead(document, name, summary, content, route, schema, previous, next) {
  const base = '../'.repeat(route.split('/').length - 1);
  const head = '<link rel="canonical" href="' + absolute(route) + '">' +
    '<meta property="og:url" content="' + absolute(route) + '">' +
    '<link rel="stylesheet" href="' + base + 'assets/study-guide-reading.css?v=1">' +
    '<link rel="stylesheet" href="' + base + 'assets/famous-people.css?v=1">' +
    '<link rel="alternate" type="application/json" title="Famous People data" href="' + base + root + 'people.json">' +
    (previous ? '<link rel="prev" href="' + absolute(previous) + '">' : '') +
    (next ? '<link rel="next" href="' + absolute(next) + '">' : '') +
    '<script type="application/ld+json">' + jsonScript(schema) + '</script>';
  return document(name, summary, content, base, 'famous-people').replace('</head>', () => head + '</head>');
}

function listing(person, base) {
  const url = base + personRoute(person);
  const image = person.image.thumbnail;
  return '<article class="guide-row" data-person-card>' +
    '<a class="guide-thumb" href="' + url + '" tabindex="-1" aria-hidden="true">' +
    '<img src="' + base + image.path + '" width="' + image.width + '" height="' + image.height + '" alt="" loading="lazy" decoding="async"></a>' +
    '<div><h2><a href="' + url + '">' + esc(person.name) + '</a></h2>' +
    '<p class="person-community">' + esc(person.community) + ' · ' + esc(person.field) + '</p>' +
    '<p>' + esc(person.summary) + '</p><div class="guide-links"><a href="' + url + '">Read guide <span aria-hidden="true">→</span></a>' +
    '<a href="' + url + '#picture">Picture &amp; credit</a><a href="' + url + '#sources">Sources</a></div></div></article>';
}

function browse(document, people, group, page, totals) {
  const route = routeFor(group.id,page);
  const base = '../'.repeat(route.split('/').length - 1);
  const pages = Math.ceil(people.length / pageSize);
  const start = (page - 1) * pageSize;
  const current = people.slice(start,start + pageSize);
  const previous = page === 1 ? undefined : routeFor(group.id,page - 1);
  const next = page === pages ? undefined : routeFor(group.id,page + 1);
  const filters = groups.map(g => '<a href="' + base + routeFor(g.id) + '"' +
    (g.id === group.id ? ' aria-current="page"' : '') + '>' + g.label + ' (' + totals[g.id] + ')</a>').join('');
  const navigation = '<nav class="people-pages" aria-label="Profile pages">' +
    (previous ? '<a rel="prev" href="' + base + previous + '">Previous</a>' : '') +
    '<span>Page ' + page + ' of ' + pages + '</span>' +
    (next ? '<a rel="next" href="' + base + next + '">Next</a>' : '') + '</nav>';
  const about = 'Short study guides on Indigenous leaders, artists, athletes, writers and knowledge keepers across North America.';
  const content = '<main id="main" class="wrap study-guides-page famous-people-page">' +
    '<section class="page-hero"><h1>' + title + '</h1><p>' + about + '</p></section>' +
    '<section class="prose guide-library" aria-label="People to study"><div class="people-controls">' +
    '<nav class="people-filters" aria-label="Profile collections">' + filters + '</nav>' +
    '<p class="people-count">Showing ' + (start + 1) + '–' + (start + current.length) + ' of ' + people.length + '</p></div>' +
    '<div class="study-guide-entries">' + current.map(person => listing(person,base)).join('') + '</div>' +
    navigation + '</section></main>';
  const schema = {'@context':'https://schema.org','@type':'CollectionPage',name:title,url:absolute(route),inLanguage:'en',
    mainEntity:{'@type':'ItemList',numberOfItems:current.length,
      itemListElement:current.map((p,i)=>({'@type':'ListItem',position:start+i+1,name:p.name,url:absolute(personRoute(p))}))}};
  const pageTitle = title + (group.id === 'all' ? '' : ' · ' + group.label) + (page === 1 ? '' : ' · Page ' + page);
  return documentHead(document,pageTitle,about,content,route,schema,previous,next);
}

function guide(document, person, profileNames) {
  const route = personRoute(person);
  const base = '../../';
  const photo = person.image;
  const read = person.reading;
  const paragraphs = read.map((item,i) => '<p>' + esc(item.text) + ' <sup><a href="#source-' + (i+1) + '" aria-label="Source ' + (i+1) + '">[' + (i+1) + ']</a></sup></p>').join('');
  const references = read.map((item,i) => '<li id="source-' + (i+1) + '"><a href="' + esc(item.url) + '">' + esc(item.title) + '</a></li>').join('');
  const name = profileNames.get(person.nation);
  const related = name ? '<p><a href="' + base + 'nations/' + person.nation + '/">Explore ' + esc(name) + ' in the Directory</a></p>' : '';
  const image = '<figure id="picture" class="person-picture"><a href="' + base + photo.full.path + '" aria-label="Open the image of ' + esc(person.name) + '"><img src="' +
    base + photo.full.path + '" width="' + photo.full.width + '" height="' + photo.full.height + '" alt="' + esc(photo.alt) + '" decoding="async"></a>' +
    '<figcaption><strong>' + esc(photo.caption) + '</strong>' + esc(photo.credit) + ' · <a href="' + esc(photo.source) + '">Image record</a> · <a href="' +
    esc(photo.rights) + '">' + esc(photo.license) + '</a> · Resized for the web.</figcaption></figure>';
  const content = '<main id="main" class="wrap study-guides-page famous-people-page">' +
    '<div class="breadcrumb"><a href="' + base + root + '">' + title + '</a><span>/</span><span>' + esc(person.name) + '</span></div>' +
    '<section class="page-hero"><h1>' + esc(person.name) + '</h1><p class="person-facts">' + esc([person.community,person.field,person.dates].join(' · ')) + '</p></section>' +
    '<article class="prose guide-library"><div class="people-guide-body"><div><h2>Life and Work</h2>' + paragraphs + related + '</div>' + image + '</div>' +
    '<section class="people-study-question"><h2>Study Question</h2><p>' + esc(person.question) + '</p></section>' +
    '<section id="sources" class="people-references"><h2>Sources</h2><ol>' + references + '</ol></section></article></main>';
  const schema = {'@context':'https://schema.org','@type':'LearningResource',url:absolute(route),name:person.name,description:person.summary,inLanguage:'en',
    learningResourceType:'Study guide',isAccessibleForFree:true,isPartOf:{'@type':'CollectionPage',url:absolute(root),name:title},
    about:{'@type':'Person',name:person.name},text:[...read.map(r=>r.text),person.question].join('\n\n'),
    citation:read.map(r=>({'@type':'CreativeWork',name:r.title,url:r.url})),
    image:{'@type':'ImageObject',contentUrl:absolute(photo.full.path),caption:photo.caption,creditText:photo.credit,url:photo.source,license:photo.rights}};
  return documentHead(document,person.name,person.summary,content,route,schema);
}

export function buildFamousPeople({cwd,dist,profiles,document,write}) {
  const people = JSON.parse(fs.readFileSync(path.join(cwd,'data/famous-people.json'),'utf8'));
  validate(people,dist);
  const sorted = people.slice().sort((a,b) => a.name.localeCompare(b.name,'en',{sensitivity:'base'}));
  const collections = {all:sorted, women:sorted.filter(p=>p.group==='women'), men:sorted.filter(p=>p.group==='men')};
  const totals = Object.fromEntries(groups.map(group=>[group.id,collections[group.id].length]));
  const profileNames = new Map(profiles.map(p=>[p.slug,p.name]));
  for (const group of groups) {
    const list = collections[group.id];
    for (let page=1; page<=Math.ceil(list.length/pageSize); page++)
      write(routeFor(group.id,page)+'index.html',browse(document,list,group,page,totals));
  }
  for (const person of sorted) write(personRoute(person)+'index.html',guide(document,person,profileNames));
  write(root+'people.json',JSON.stringify({collection:absolute(root),inLanguage:'en',pageSize,
    people:sorted.map(p=>({...p,url:absolute(personRoute(p))}))},null,2)+'\n');
}
