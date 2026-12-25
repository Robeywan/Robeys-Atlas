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

const galleryRoute = root + 'portraits/';

// The published credits register is the source of truth for panel order and attribution.
function readPanels(cwd, people, profiles, dist) {
  const register = JSON.parse(fs.readFileSync(path.join(cwd,'data/archival-portrait-background.json'),'utf8'));
  const bySlug = new Map(people.map(p=>[p.slug,p]));
  const byNation = new Map(profiles.map(p=>[p.slug,p]));
  const used = new Set();
  const panels = register.images.slice().sort((a,b)=>a.collagePosition-b.collagePosition).map((row,i)=>{
    const {slug,kind,width,height,cardWidth,cardHeight,alt}=row.atlas;
    const sitter=kind==='person', record=(sitter ? bySlug : byNation).get(slug);
    if (!record || !safeSlug.test(slug) || used.has(slug) || (!sitter && kind!=='scene') ||
        !!row.personIdentity!==sitter || row.collagePosition!==i+1 || !row.title || !row.credit || !alt ||
        !https(row.sourceUrl) || !https(row.rightsUrl) ||
        !/^assets\/(?:archival-portraits|profile-visuals)\/[a-z0-9-]+\.jpg$/.test(row.asset))
      throw Error('Check portrait collage at position '+(i+1));
    used.add(slug);
    const full={path:row.asset,width,height};
    const thumb=cardWidth ? {path:row.asset.replace(/\.jpg$/,'-card.jpg'),width:cardWidth,height:cardHeight} : full;
    for(const item of [full,thumb]) {
      if(![item.width,item.height].every(n=>Number.isSafeInteger(n)&&n>0) || !fs.statSync(path.join(dist,item.path)).size)
        throw Error('Check full image and thumbnail for '+row.id);
    }
    const photo={alt,caption:row.title,credit:row.credit,license:row.rightsLabel.split(/[;—]/)[0].trim(),
      source:row.sourceUrl,rights:row.rightsUrl,full,thumbnail:thumb};
    const name=sitter ? record.name : row.label;
    const route=sitter ? personRoute(record) : 'nations/'+slug+'/';
    if(sitter){
      if(record.collagePanel!==row.id)throw Error('Check sitter for '+row.id);
      if(!record.image)record.image=photo;
      record.collageUrl=absolute(galleryRoute)+'#panel-'+(i+1);
    }
    return {slug,sitter,name,route,photo,position:i+1,community:sitter?record.community:record.name,
      artist:row.creator.split(/[,(]/)[0],date:row.date.split(';')[0]};
  });
  if(panels.length!==9 || panels.filter(p=>p.sitter).length!==7 ||
      people.some(p=>p.collagePanel && !p.collageUrl))throw Error('Reconcile portrait collage with the homepage');
  return panels;
}

const panelStyles = `<style>
  .famous-people-page .panel-index{list-style:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(.85rem,2vw,1.4rem);margin:1.4rem 0 1.8rem;padding:0}
  .famous-people-page .panel-index li{display:flex;flex-direction:column;min-width:0;background:#f9f3e4;color:#302e24;border:1px solid #b5a686;border-radius:.45rem;padding:clamp(.7rem,1.55vw,1.15rem);margin:0;overflow-wrap:anywhere;scroll-margin-top:7rem}
  .famous-people-page .panel-index li:target{outline:.2rem solid #835027;outline-offset:.22rem}
  .famous-people-page .panel-index img{display:block;object-fit:contain;width:100%;height:clamp(14rem,25vw,20rem);margin:0;border-radius:.2rem;background:#e9dfc8}
  .famous-people-page .panel-index .panel-place{font-size:.875rem;color:#6c4123;font-weight:bold;line-height:1.45;margin:.9rem 0 .35rem}
  .famous-people-page .panel-index h2{margin:.15rem 0 .45rem;line-height:1.25;font-size:clamp(1.35rem,2vw,1.7rem);letter-spacing:normal}
  .famous-people-page .panel-index p{font-size:1rem;line-height:1.55;color:inherit;margin:0 0 .65rem}
  .famous-people-page .panel-index a{color:#174c41;text-decoration:underline;text-underline-offset:.16em;text-decoration-thickness:1px}
  .famous-people-page .panel-index a:focus-visible{outline:3px solid #174c41;outline-offset:3px}
  .famous-people-page .panel-index .panel-source{margin-top:auto;display:block;padding:.45rem 0 0;border-top:1px solid #b5a686;font-size:.94rem;line-height:1.6}
  @media(max-width:54rem){.famous-people-page .panel-index{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media(max-width:36rem){.famous-people-page .panel-index{grid-template-columns:minmax(0,1fr)}.famous-people-page .panel-index img{height:19rem}}
  @media(forced-colors:active){.famous-people-page .panel-index li:target,.famous-people-page .panel-index a:focus-visible{outline-color:Highlight}}
</style>`;

function gallery(document,panels){
  const base='../../';
  const name='People in the Atlas backdrop';
  const summary='Meet the seven people portrayed on the homepage and explore two scenes of Comanche and Caddo life.';
  const cards=panels.map(({name,route,position,community,artist,date,photo,sitter})=>{
    const image=photo.thumbnail;
    const subject=sitter ? community : community+' Directory';
    return '<li id="panel-'+position+'"><img src="'+base+image.path+'" width="'+image.width+'" height="'+image.height+
      '" alt="'+esc(photo.alt)+'" loading="lazy" decoding="async">'+
      '<p class="panel-place">'+position+' · '+esc(subject)+'</p><h2><a data-panel="'+position+'" href="'+base+route+'">'+esc(name)+'</a></h2>'+
      '<p>'+esc(artist)+' · '+esc(date)+'</p>'+
      '<a class="panel-source" aria-label="'+esc('Image record for '+name)+'" href="'+esc(photo.source)+'">Image record</a></li>';
  }).join('');
  const content='<main id="main" class="wrap study-guides-page famous-people-page">'+
    '<div class="breadcrumb"><a href="../">Famous People</a><span>/</span><span>Portraits</span></div>'+
    '<section class="page-hero"><h1>'+name+'</h1><p>'+summary+'</p></section>'+
    '<section class="prose guide-library" aria-label="Homepage images">'+
    '<p>Read the <a href="../../assets/archival-portrait-collage-20261026.svg">full collage</a> from left to right, starting at the top. Select a name to read a life story. The two scenes link to community histories because the paintings’ records leave the individuals unnamed.</p>'+
    '<ol class="panel-index" role="list">'+cards+'</ol>'+
    '<p><a href="../../about/#archival-background">All nine image credits and reuse terms</a></p>'+
    '<p><a href="../">Browse all Famous People</a> · <a href="../../">Return to the Atlas</a></p></section></main>';
  const schema={'@context':'https://schema.org','@type':'CollectionPage',name,description:summary,url:absolute(galleryRoute),
    inLanguage:'en',isPartOf:{'@type':'CollectionPage',name:title,url:absolute(root)},
    mainEntity:{'@type':'ItemList',numberOfItems:panels.length,itemListElement:panels.map(p=>({
      '@type':'ListItem',position:p.position,name:p.name,url:absolute(p.route),
      image:{'@type':'ImageObject',contentUrl:absolute(p.photo.full.path),caption:p.photo.caption,
        creditText:p.photo.credit,url:p.photo.source,license:p.photo.rights}
    }))}};
  return documentHead(document,name,summary,content,galleryRoute,schema).replace('</head>',panelStyles+'</head>');
}

function secondPicture(person,panel,base) {
  if(!panel || person.image.full.path===panel.photo.full.path)return '';
  const photo=panel.photo;
  return '<figure class="person-picture" id="backdrop-picture"><a href="'+base+photo.full.path+'">'+
    '<img alt="'+esc(photo.alt)+'" width="'+photo.full.width+'" height="'+photo.full.height+'" src="'+base+photo.full.path+'" loading="lazy" decoding="async"></a>'+
    '<figcaption><strong>From the Atlas backdrop</strong>'+esc(photo.credit)+' · <a href="'+esc(photo.source)+'">Image record</a> · '+
    '<a href="'+esc(photo.rights)+'">'+esc(photo.license)+'</a></figcaption></figure>';
}

function connectDirectory(people, dist, profiles, panels) {
  const slugs = new Set();
  const profilesBySlug = new Map(profiles.map(profile => [profile.slug, profile.name]));
  const byProfile = new Map();
  for (const p of people) {
    if (!safeSlug.test(p.slug) || slugs.has(p.slug) || ['women','men','page','index','portraits'].includes(p.slug) ||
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
    validatePortrait(p, dist, panels.find(panel=>panel.sitter && panel.slug===p.slug));
    slugs.add(p.slug);
    p.directoryProfiles = p.directory.map(slug => {
      if (!byProfile.has(slug)) byProfile.set(slug, []);
      byProfile.get(slug).push(p);
      return {slug, name:profilesBySlug.get(slug), url:absolute('nations/' + slug + '/')};
    });
  }
  return byProfile;
}

function validatePortrait(person, dist, panel) {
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
    if (!media || (image!==panel?.photo && !/^assets\/famous-people\/[a-z0-9-]+\.jpg$/.test(media.path)) ||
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
    '<section class="prose guide-library" aria-label="People to study">' +
    (route===root ? '<p><a href="'+base+galleryRoute+'">Meet the people in the Atlas backdrop</a></p>' : '') +
    search + '<div class="people-controls">' +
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

function guide(document, person, panel) {
  const route = personRoute(person);
  const base = '../../';
  const photo = person.image;
  const read = person.reading;
  const other=secondPicture(person,panel,base);
  const panelLink=panel ? '<p><a href="../portraits/#panel-'+panel.position+'">Back to the backdrop portraits</a></p>' : '';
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
  // Keep the reading image local for the archived sitters. The link opens the full scan.
  const shown = panel?.photo === photo && panel ? photo.thumbnail : photo?.full;
  const image = photo ? '<figure id="picture" class="person-picture"><a href="' + base + photo.full.path + '" aria-label="Open the image of ' + esc(person.name) + '"><img src="' +
    base + shown.path + '" width="' + shown.width + '" height="' + shown.height + '" alt="' + esc(photo.alt) + '" decoding="async"></a>' +
    '<figcaption><strong>' + esc(photo.caption) + '</strong>' + esc(photo.credit) + ' · <a href="' + esc(photo.source) + '">Image record</a> · <a href="' +
    esc(photo.rights) + '">' + esc(photo.license) + '</a>' + (panel?.photo===photo ? '' : ' · Resized for the web.') + '</figcaption></figure>' : sourceCard(person.sourcePreview);
  const content = '<main id="main" class="wrap study-guides-page famous-people-page">' +
    '<div class="breadcrumb"><a href="' + base + root + '">' + title + '</a><span>/</span><span>' + esc(person.name) + '</span></div>' +
    '<section class="page-hero"><h1>' + esc(person.name) + '</h1><p class="person-facts">' + esc([person.community,person.field,person.dates].filter(Boolean).join(' · ')) +
    '</p><p><a href="#directory-profiles">See the Directory profiles</a></p></section>' +
    '<article class="prose guide-library"><div class="people-guide-body' + (image ? '' : ' person-without-picture') + '">' +
    '<div><h2>Life and Work</h2>' + panelLink + paragraphs + portraitLink + '</div>' +
    (other ? '<div style="display:grid;gap:1.2rem;min-width:0">'+image+other+'</div>' : image) + '</div>' +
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
  if(panel){
    schema.isPartOf=[schema.isPartOf,{'@type':'CollectionPage',name:'People in the Atlas backdrop',url:absolute(galleryRoute)}];
    if(other)schema.image=[schema.image,{'@type':'ImageObject',contentUrl:absolute(panel.photo.full.path),
      caption:panel.photo.caption,creditText:panel.photo.credit,url:panel.photo.source,license:panel.photo.rights}];
  }
  return documentHead(document,person.name,person.summary,content,route,schema);
}

export function createFamousPeopleCollection(cwd, dist, directoryProfiles) {
  const people = JSON.parse(fs.readFileSync(path.join(cwd,'data/famous-people.json'),'utf8'));
  people.sort((a,b) => a.name.localeCompare(b.name,'en',{sensitivity:'base'}));
  const panels=readPanels(cwd,people,directoryProfiles,dist);
  return {people, panels, byProfile:connectDirectory(people, dist, directoryProfiles,panels)};
}

export function buildFamousPeople({collection,document,write}) {
  const {people:sorted,panels} = collection;
  write(galleryRoute+'index.html',gallery(document,panels));
  const collections = {all:sorted, women:sorted.filter(p=>p.group==='women'), men:sorted.filter(p=>p.group==='men')};
  const totals = Object.fromEntries(groups.map(group=>[group.id,collections[group.id].length]));
  for (const group of groups) {
    const list = collections[group.id];
    for (let page=1; page<=Math.ceil(list.length/pageSize); page++)
      write(routeFor(group.id,page)+'index.html',browse(document,list,group,page,totals));
  }
  for (const person of sorted) write(personRoute(person)+'index.html',guide(document,person,panels.find(p=>p.sitter && p.slug===person.slug)));
  write(root+'search.json',JSON.stringify(sorted.map(p => ({
    slug:p.slug, name:p.name, group:p.group, community:p.community, field:p.field, summary:p.summary,
    nations:p.directoryProfiles.map(n => n.name),
    thumbnail:p.image?.thumbnail, preview:p.sourcePreview ? true : undefined
  })))+'\n');
  write(root+'people.json',JSON.stringify({collection:absolute(root),inLanguage:'en',pageSize,
    people:sorted.map(p=>({...p,nation:p.directory[0],url:absolute(personRoute(p))}))},null,2)+'\n');
}
