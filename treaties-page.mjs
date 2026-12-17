import fs from 'node:fs';
import path from 'node:path';
import { renderNavigation } from './site-navigation.mjs';

const site = 'https://indigenousnorthamerica.org/';
const root = 'treaties/';
const pageSize = 10;
const collections = [
  { key: '', label: 'Study Guides' },
  { key: 'records', label: 'Treaty Records' },
];
const about = 'Read treaties and related agreements, explore their original records, and meet the nations and communities involved.';
const esc = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));
const absolute = route => new URL(route, site).href;
const directoryGroups = {
  parties: 'Indigenous Parties',
  communities: 'Present-Day Treaty Communities and Governments',
  context: 'Other Peoples and Communities Discussed',
};
const collator = new Intl.Collator('en', {numeric:true, sensitivity:'base'});
const guidePath = slug => root + slug + '/';
const sourceId = index => 'source-' + index;
const recordPath = slug => root + 'records/' + slug + '/';
const pathToRoot = route => '../'.repeat(route.split('/').length - 1);
const listingPath = (group, n) => root + (group ? group + '/' : '') + (n === 1 ? '' : 'page/' + n + '/');

function read(cwd, name) {
  return JSON.parse(fs.readFileSync(path.join(cwd, 'data', name), 'utf8'));
}

function isHttps(value) {
  if (typeof value !== 'string' || !URL.canParse(value)) return false;
  const url = new URL(value);
  return url.protocol === 'https:' && !url.username && !url.password;
}

function attachVisuals(cwd, guides) {
  const { images, placements } = read(cwd, 'treaty-visuals.json');
  const library = new Map();
  for (const image of images) {
    const text = [image.id, image.kind, image.title, image.caption, image.alt, image.credit, image.sourceLabel, image.rightsLabel];
    if (!text.every(value => typeof value === 'string' && value.trim()) ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(image.id) || library.has(image.id) ||
        ![image.width, image.height].every(value => Number.isSafeInteger(value) && value > 0) ||
        !isHttps(image.sourceUrl) || !isHttps(image.rightsUrl) ||
        !/^assets\/(?:treaty-visuals|profile-visuals|historical-maps)\/[a-z0-9_-]+\.(?:jpg|jpeg|png|webp)$/i.test(image.asset) ||
        !fs.existsSync(path.join(cwd, 'dist', image.asset))) {
      throw Error('Invalid treaty visual ' + image.id);
    }
    library.set(image.id, image);
  }
  const guideSlugs = new Set(guides.map(guide => guide.slug));
  for (const slug of Object.keys(placements)) {
    if (!guideSlugs.has(slug)) throw Error('Unknown treaty guide for visuals ' + slug);
  }
  for (const guide of guides) {
    const used = new Set();
    guide.visuals = (placements[guide.slug] ?? []).map(({ id, section, caption }) => {
      if (!library.has(id) || used.has(id) || !['terms', 'context'].includes(section) ||
          (caption !== undefined && (typeof caption !== 'string' || !caption.trim()))) {
        throw Error('Invalid visual placement ' + guide.slug + ' / ' + id);
      }
      used.add(id);
      const image = library.get(id);
      return { ...image, section, caption: caption ?? image.caption, url: absolute(image.asset) };
    });
  }
}

function hasCitedParagraphs(paragraphs, sourceCount) {
  return Array.isArray(paragraphs) && paragraphs.length > 0 && paragraphs.every(paragraph => {
    const { text, citations } = paragraph ?? {};
    return typeof text === 'string' && text.trim() && Array.isArray(citations) && citations.length > 0 &&
      new Set(citations).size === citations.length &&
      citations.every(index => Number.isSafeInteger(index) && index >= 1 && index <= sourceCount);
  });
}

function connectDirectory(cwd, guides, bySlug, records) {
  const links = read(cwd, 'treaty-profile-links.json');
  const guideSlugs = new Set(guides.map(guide => guide.slug));
  for (const slug of Object.keys(links)) {
    if (!guideSlugs.has(slug)) throw Error('Unknown treaty guide for Directory links ' + slug);
  }
  const byProfile = new Map();
  for (const guide of guides) {
    const entry = links[guide.slug];
    if (!entry) throw Error('Missing Directory links for treaty guide ' + guide.slug);
    const { references = [], note, ...groups } = entry;
    if (!Array.isArray(references) || !references.every(reference => reference.title && isHttps(reference.url)) ||
        (note !== undefined && (typeof note !== 'string' || !note.trim()))) {
      throw Error('Invalid Directory link reference for treaty guide ' + guide.slug);
    }
    const used = new Set();
    const directoryProfiles = {};
    for (const [group, slugs] of Object.entries(groups)) {
      if (!Object.hasOwn(directoryGroups, group) || !Array.isArray(slugs) || !slugs.length) {
        throw Error('Invalid Directory group for treaty guide ' + guide.slug + ' / ' + group);
      }
      directoryProfiles[group] = slugs.map(slug => {
        if (used.has(slug) || !bySlug.has(slug) || records.has(slug)) {
          throw Error('Invalid or duplicate Directory profile for treaty guide ' + guide.slug + ' / ' + slug);
        }
        used.add(slug);
        if (!byProfile.has(slug)) byProfile.set(slug, []);
        byProfile.get(slug).push(guide);
        return { slug, name: bySlug.get(slug).name, url: absolute('nations/' + slug + '/') };
      }).sort((a,b) => collator.compare(a.name,b.name));
    }
    if (!directoryProfiles.parties && !directoryProfiles.communities && !(guide.documentType && note && references.length)) {
      throw Error('No treaty parties or communities in the Directory for ' + guide.slug);
    }
    guide.directoryProfiles = directoryProfiles;
    if (references.length) guide.directoryProfileSources = references;
    if (note) guide.directoryProfileNote = note;
  }
  return byProfile;
}

export function createTreatyCollection(cwd, profiles) {
  const names = read(cwd, 'treaty-records.json');
  const records = new Set(names);
  const bySlug = new Map(profiles.map(profile => [profile.slug, profile]));
  if (records.size !== names.length || names.some(slug => !bySlug.has(slug))) {
    throw Error('Duplicate or missing migrated treaty record');
  }
  const guides = read(cwd, 'treaty-guides.json');
  const unique = new Set();
  for (const guide of guides) {
    if (unique.has(guide.slug) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(guide.slug) ||
        ['page','records','index'].includes(guide.slug) || !guide.name || !guide.date ||
        !guide.parties || !guide.region || !guide.summary || !guide.context || !guide.question ||
        guide.sources.length < 2 || new Set(guide.sources.map(source => source.url)).size !== guide.sources.length ||
        !guide.sources.every(source => source.title && isHttps(source.url)) ||
        !hasCitedParagraphs(guide.background, guide.sources.length) ||
        (guide.documentType !== undefined && (
          typeof guide.documentType !== 'string' || !guide.documentType.trim() ||
          typeof guide.catalogueId !== 'string' || !guide.catalogueId.trim() ||
          !hasCitedParagraphs(guide.terms, guide.sources.length))) ||
        !hasCitedParagraphs(guide.aftermath, guide.sources.length) ||
        guide.records.some(slug => !records.has(slug))) throw Error('Invalid treaty guide ' + guide.slug);
    unique.add(guide.slug);
  }
  attachVisuals(cwd, guides);
  const overviewOrder = (a,b) => collator.compare(a.name,b.name);
  guides.sort(overviewOrder);
  const byProfile = connectDirectory(cwd, guides, bySlug, records);
  return {records, bySlug, guides, byProfile, oldGuides:names.map(slug => bySlug.get(slug))};
}

function htmlPage(document, route, title, description, body, schema, prev, next) {
  const base = pathToRoot(route);
  const head = '<link rel="canonical" href="' + absolute(route) + '">' +
    '<meta property="og:url" content="' + absolute(route) + '">' +
    '<link rel="stylesheet" href="' + base + 'assets/study-guide-reading.css?v=1">' +
    '<link rel="stylesheet" href="' + base + 'assets/treaties.css?v=4">' +
    '<link rel="alternate" type="application/json" title="Treaties data" href="' + base + root + 'guides.json">' +
    (prev ? '<link rel="prev" href="' + absolute(prev) + '">' : '') +
    (next ? '<link rel="next" href="' + absolute(next) + '">' : '') +
    '<script type="application/ld+json">' + JSON.stringify(schema).replaceAll('<','\\u003c') + '</script>';
  return document(title, description, body, base, 'treaties').replace('</head>', () => head + '</head>');
}

function indexPage(document, group, page, items, totals) {
  const route = listingPath(group.key, page);
  const base = pathToRoot(route);
  const pages = Math.ceil(items.length / pageSize);
  const start = (page - 1) * pageSize;
  const list = items.slice(start, start + pageSize);
  const prev = page > 1 && listingPath(group.key, page - 1);
  const next = page < pages && listingPath(group.key, page + 1);
  const forRecords = group.key === 'records';
  const itemPath = forRecords ? recordPath : guidePath;
  const tabs = collections.map(cat => '<a href="' + base + listingPath(cat.key, 1) + '"' +
    (cat.key === group.key ? ' aria-current="page"' : '') + '>' + cat.label + ' (' + totals[cat.key] + ')</a>').join('');
  const cards = list.map(item => {
    const url = base + itemPath(item.slug);
    const details = forRecords ? item.region : [item.date, item.region, item.documentType].filter(Boolean).join(' · ');
    return '<article class="treaty-card" id="' + esc(item.slug) + '" data-treaty-card><h2><a href="' + url + '">' + esc(item.name) + '</a></h2>' +
      '<p class="treaty-meta">' + esc(details) + '</p>' +
      '<p>' + esc(forRecords ? item.overview : item.summary) + '</p><div class="guide-links"><a href="' + url + '">' +
      (forRecords ? 'Read record' : 'Read guide') + ' <span aria-hidden="true">→</span></a>' +
      '<a href="' + url + '#sources">Sources</a></div></article>';
  }).join('');
  const pagesNav = '<nav class="treaty-pagination" aria-label="Treaty pages">' +
    (page > 2 ? '<a href="' + base + listingPath(group.key, 1) + '">First</a>' : '') +
    (prev ? '<a rel="prev" href="' + base + prev + '">Previous</a>' : '') +
    '<span>Page ' + page + ' of ' + pages + '</span>' +
    (next ? '<a rel="next" href="' + base + next + '">Next</a>' : '') +
    (page < pages - 1 ? '<a href="' + base + listingPath(group.key, pages) + '">Last</a>' : '') + '</nav>';
  const initials = new Map();
  if (!forRecords) items.forEach((item, index) => {
    const letter = item.name.normalize('NFD').replace(/^\p{P}+/u, '').slice(0, 1).toUpperCase();
    if (!/^[A-Z]$/.test(letter) || initials.has(letter)) return;
    initials.set(letter, base + listingPath(group.key, Math.floor(index / pageSize) + 1) + '#' + item.slug);
  });
  const alphabetical = initials.size ? '<nav class="treaty-pagination" aria-label="Treaty guides by title">' +
    [...initials].map(([letter, url]) => '<a href="' + esc(url) + '" aria-label="Treaty titles beginning with ' + letter +
      '">' + letter + '</a>').join('') + '</nav>' : '';
  const body = '<main id="main" class="wrap study-guides-page treaties-page">' +
    '<section class="page-hero"><h1>Treaties</h1><p>' + about + '</p></section>' +
    '<section class="prose guide-library" aria-label="' + group.label + '"><div class="treaty-controls">' +
    '<nav class="treaty-pagination" aria-label="Treaty collections">' + tabs + '</nav>' +
    '<p>Showing ' + (start + 1) + '–' + (start + list.length) + ' of ' + items.length + '</p></div>' +
    alphabetical +
    cards + pagesNav + '</section></main>';
  const schema = {'@context':'https://schema.org','@type':'CollectionPage',name:'Treaties',url:absolute(route),
    mainEntity:{'@type':'ItemList',numberOfItems:list.length,itemListElement:list.map((item,index) =>
      ({'@type':'ListItem',position:start+index+1,name:item.name,url:absolute(itemPath(item.slug))}))}};
  const title = 'Treaties' + (forRecords ? ' · Treaty Records' : '') + (page === 1 ? '' : ' · Page ' + page);
  return htmlPage(document,route,title,about,body,schema,prev,next);
}

function visualFigure(image, base) {
  const asset = esc(base + image.asset);
  return '<figure class="treaty-figure"><a class="treaty-image" href="' + asset +
    '" aria-label="Enlarge ' + esc(image.title) + '"><img src="' + asset + '" width="' + image.width +
    '" height="' + image.height + '" alt="' + esc(image.alt) + '" loading="lazy" decoding="async"></a>' +
    '<figcaption><strong>' + esc(image.title) + '</strong><p>' + esc(image.caption) + '</p>' +
    '<p class="treaty-image-credit">' + esc(image.credit) + ' · ' +
    '<a href="' + esc(image.sourceUrl) + '">' + esc(image.sourceLabel) + '</a> · ' +
    '<a href="' + esc(image.rightsUrl) + '">' + esc(image.rightsLabel) + '</a>' +
    (image.reproduction ? ' · ' + esc(image.reproduction) : '') + '</p></figcaption></figure>';
}

function readingSection(id, title, text, figures, base) {
  const [first, ...others] = figures;
  const lead = first && !first.kind.endsWith('map');
  const group = lead ? others : figures;
  return '<section class="treaty-reading" id="' + id + '"><h2>' + title + '</h2>' +
    (lead ? '<div class="treaty-reading-split"><div>' + text + '</div>' + visualFigure(first, base) + '</div>' : text) +
    group.map(image => visualFigure(image, base)).join('') + '</section>';
}

function directorySection(guide, base) {
  return '<section class="treaty-directory" id="directory-profiles"><h2>Directory Profiles</h2>' +
    (guide.directoryProfileNote ? '<p>' + esc(guide.directoryProfileNote) + '</p>' : '') +
    Object.entries(directoryGroups).map(([group, label]) => {
      const profiles = guide.directoryProfiles[group];
      if (!profiles) return '';
      const items = profiles.map(profile => '<li><a href="' + base + 'nations/' + esc(profile.slug) + '/">' +
        esc(profile.name) + '</a></li>').join('');
      return '<h3>' + label + '</h3><ul>' + items + '</ul>';
    }).join('') +
    (guide.directoryProfileSources ? '<p class="treaty-directory-sources">Sources for these connections · ' +
      guide.directoryProfileSources.map(source => '<a href="' + esc(source.url) + '">' + esc(source.title) + '</a>').join(' · ') + '</p>' : '') +
    '</section>';
}

export function profileTreatySection(guides, base = '../../') {
  if (!guides?.length) return '';
  return '<section class="related" id="treaty-guides"><h2>Treaty Study Guides</h2><div class="related-links">' +
    guides.map(guide => '<a href="' + base + guidePath(esc(guide.slug)) + '">' + esc(guide.name) +
      '<span aria-hidden="true">↗</span></a>').join('') + '</div></section>';
}

function guidePage(document, guide, bySlug) {
  const route = guidePath(guide.slug);
  const base = pathToRoot(route);
  const links = guide.sources.map((source,index) => '<li id="' + sourceId(index+1) + '"><a href="' + esc(source.url) + '">' +
    esc(source.title) + '</a></li>').join('');
  const records = guide.records.map(slug => '<li><a href="' + base + recordPath(slug) + '">' +
    esc(bySlug.get(slug).name) + '</a></li>').join('');
  const footnotes = indices => indices.map(index =>
    '<sup><a href="#' + sourceId(index) + '" aria-label="Source ' + index + '">[' + index + ']</a></sup>').join(' ');
  const prose = paragraphs => paragraphs.map(({ text, citations }) =>
    '<p>' + esc(text) + ' ' + footnotes(citations) + '</p>').join('');
  const terms = guide.terms ?? [{ text: guide.summary, citations: [1] }];
  const details = guide.documentType
    ? '<dt>Document type</dt><dd>' + esc(guide.documentType) + '</dd><dt>Catalogue reference</dt><dd>' +
      esc(guide.catalogueId) + '</dd>' : '';
  const hasProfiles = Object.keys(guide.directoryProfiles).length > 0;
  const body = '<main id="main" class="wrap study-guides-page treaties-page"><div class="breadcrumb"><a href="' + base +
    root + '">Treaties</a><span>/</span><span>' + esc(guide.name) + '</span></div>' +
    '<section class="page-hero"><h1>' + esc(guide.name) + '</h1><p>' + esc(guide.date + ' · ' + guide.region) + '</p></section>' +
    '<article class="prose guide-library"><dl class="treaty-parties"><dt>Parties</dt><dd>' + esc(guide.parties) + '</dd>' + details + '</dl>' +
    (hasProfiles ? '<p><a href="#directory-profiles">See the Directory profiles</a></p>' : '') +
    readingSection('background', guide.documentType ? 'Background' : 'What Led to the Treaty', prose(guide.background), [], base) +
    readingSection('terms', guide.documentType ? 'What the Document Says' : 'What the Treaty Said', prose(terms),
      guide.visuals.filter(image => image.section === 'terms'), base) +
    readingSection('aftermath', guide.documentType ? 'After the Signing' : 'What Happened Afterward', prose(guide.aftermath),
      guide.visuals.filter(image => image.section === 'context'), base) +
    (hasProfiles ? directorySection(guide, base) : '') +
    '<section class="treaty-question"><h2>Study Question</h2><p>' + esc(guide.question) + '</p></section>' +
    (records ? '<section><h2>Related Atlas Records</h2><ul>' + records + '</ul></section>' : '') +
    '<section id="sources"><h2>Sources</h2><ol>' + links + '</ol></section></article></main>';
  const schema = {'@context':'https://schema.org','@type':'LearningResource',url:absolute(route),name:guide.name,
    description:guide.summary,inLanguage:'en',learningResourceType:'Study guide',isAccessibleForFree:true,
    isPartOf:{'@type':'CollectionPage',url:absolute(root),name:'Treaties'},
    text:[...guide.background,...terms,...guide.aftermath].map(p=>p.text).concat(guide.question).join('\n\n'),
    citation:guide.sources.map(source=>({'@type':'CreativeWork',name:source.title,url:source.url})),
    mentions:Object.values(guide.directoryProfiles).flat().map(({name,url})=>({'@type':'WebPage',name,url})),
    image:guide.visuals.map(image => ({'@type':'ImageObject',name:image.title,description:image.alt,
      caption:image.caption,contentUrl:image.url,width:image.width,height:image.height,
      creditText:image.credit,acquireLicensePage:image.rightsUrl,citation:image.sourceUrl}))};
  return htmlPage(document,route,guide.name,guide.summary,body,schema);
}

function movedPage(html,slug) {
  const oldBase = '../../';
  const base = '../../../';
  const moved = html.replaceAll(oldBase, base)
    .replace(/href="\.\.\/([a-z0-9-]+\/(?:#[\w-]+)?)"/g, (_, route) => 'href="' + base + 'nations/' + route + '"');
  return moved.replace(renderNavigation(base,'directory'), () => renderNavigation(base,'treaties'))
    .replace('<a href="' + base + 'index.html#directory">The Directory</a>', '<a href="' + base + 'treaties/records/">Treaties</a>')
    .replace('</head>', '<link rel="canonical" href="' + absolute(recordPath(slug)) + '"></head>');
}

export function treatyLegacyPage(html, slug) {
  const launch = '<a href="../../' + recordPath(slug) + '">Find this record in Treaties</a>';
  return html.replace('</head>', '<link rel="canonical" href="' + absolute(recordPath(slug)) + '"></head>')
    .replace('<a href="../../index.html#directory">The Directory</a>', launch);
}

export function buildTreaties({collection,document,write,profilePage}) {
  const {guides,oldGuides,bySlug} = collection;
  const lists = {'':guides,records:oldGuides};
  const totals = {'':guides.length,records:oldGuides.length};
  for (const group of collections) {
    const items = lists[group.key];
    for (let page=1; page<=Math.ceil(items.length/pageSize); page++) {
      write(listingPath(group.key,page)+'index.html',indexPage(document,group,page,items,totals));
    }
  }
  for (const guide of guides) write(guidePath(guide.slug)+'index.html',guidePage(document,guide,bySlug));
  for (const profile of oldGuides) write(recordPath(profile.slug)+'index.html',movedPage(profilePage(profile),profile.slug));
  write(root+'guides.json',JSON.stringify({collection:absolute(root),pageSize,
    guides:guides.map(guide=>({...guide,url:absolute(guidePath(guide.slug))})),
    records:oldGuides.map(profile=>({name:profile.name,region:profile.region,url:absolute(recordPath(profile.slug)),
      formerUrl:absolute('nations/'+profile.slug+'/')}))},null,2)+'\n');
}
