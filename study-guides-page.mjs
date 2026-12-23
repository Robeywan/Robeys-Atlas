const site = 'https://indigenousnorthamerica.org/';
const absolute = path => new URL(path, site).href;
const esc = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[char]));

function link(url, label) {
  if (!/^https?:\/\//i.test(url)) throw Error('Expected public URL for ' + label);
  return '<a href="' + esc(url) + '">' + esc(label) + '</a>';
}

// Only the short, individually sourced lessons go into the structured collection.
// The original studies and their bibliographies remain separate reading material.
export function createStudyCollection({ lessons, readings, originals, special, catalogue, photos, profiles, slug }) {
  const pictures = new Map([...photos, ...lessons.photographs].map(p => [p.id, p]));
  const names = new Map(profiles.map(p => [p.slug, p.name]));
  const entries = lessons.guides.map(lesson => {
    const { key } = lesson;
    const original = originals.find(d => d.key === key);
    const study = special.find(d => d.key === key);
    const collection = catalogue.find(d => d.key === key);
    const route = lesson.slug || (study ? study.key : slug(key));
    const image = study ? study.artwork[lesson.photoId] : pictures.get(lesson.photoId);
    if (!image?.asset || !image.alt || !lesson.question || lesson.reading.length < 2 || !/^[a-z0-9-]+$/.test(route))
      throw Error('Incomplete lesson ' + key);
    const photo = {
      title: image.title.replace('September10,2009','September 10, 2009').replace('’,770','’, 770'), alt: image.alt, asset: image.asset, card: image.cardAsset || image.asset,
      caption: lesson.caption || image.caption, creator: image.creator, date: image.date,
      source: image.sourceUrl || image.source, rights: image.rightsUrl || image.rights,
      rightsLabel: image.rightsLabel, reproduction: image.reproduction
    };
    const references = [...(collection?.links || []), ...(lesson.references || [])].map(ref => ({
      url: ref.url, title: lesson.referenceLabels?.[ref.url] || ref.title, status: lessons.warnings[ref.url], alternative:lessons.readingOptions?.[ref.url]
    }));
    const related = (lesson.directory || []).map(id => {
      if (!names.has(id)) throw Error('Unknown directory entry ' + id);
      return {slug:id, title:names.get(id)};
    });
    const oldTitle = study?.title || collection?.title || original?.title || '';
    const url = absolute('studies/' + route + '/');
    return { ...lesson, photo, route, url, oldTitle, study, references, related, checked:lesson.checked ?? lessons.checked, linkChecks:lessons.warnings,
      blocks: original?.blocks || readings[key] || [] };
  }).sort((a,b) => a.title.localeCompare(b.title,'en',{sensitivity:'base',numeric:true}));
  for (const field of ['key','route']) {
    if (new Set(entries.map(g => g[field])).size !== entries.length) throw Error('Duplicate study ' + field);
  }
  for (const d of [...catalogue, ...originals, ...special]) {
    if (!entries.some(g => g.key === d.key)) throw Error('Missing guide ' + d.key);
  }
  return entries;
}

function structuredLesson(g) {
  const p = g.photo;
  return {
    '@context':'https://schema.org', '@type':'LearningResource', '@id':g.url+'#lesson', url:g.url,
    name:g.title, description:g.summary, inLanguage:'en', learningResourceType:'Study guide',
    isAccessibleForFree:true, isPartOf:{'@type':'CollectionPage',url:absolute('study-guides/'),name:'Study guides'},
    text:[g.heading,...g.reading.map(r=>r.text),g.question].join('\n\n'),
    citation:g.reading.map(r=>({'@type':'CreativeWork', name:r.source, url:r.url})),
    image:{'@type':'ImageObject',contentUrl:absolute(p.asset), name:p.title, caption:p.caption,
      creditText:p.creator, url:p.source, license:p.rights}
  };
}

export function studyIndexJSON(guides, guideRegions) {
  return JSON.stringify({
    collection:absolute('study-guides/'), language:'en', scope:'Opening lessons and their sources. Each image has its own credit and reuse terms.',
    guides:guides.map(({title,heading,url,summary,reading,question,photo:p,checked,route})=>({
      title,url,heading,summary,reading,question,lessonReviewed:checked,
      regionalStudyGuideLists:(guideRegions.get(route)||[]).map(({id,name,key})=>
        ({id,name,url:absolute('regions/'+key+'/#regional-study-guides')})),
      image:{title:p.title,alt:p.alt,caption:p.caption,url:absolute(p.asset),credit:p.creator,source:p.source,rights:p.rightsLabel,rightsUrl:p.rights}
    }))
  },null,2)+'\n';
}

export function studyDocument(document, guides, guide, guideRegions=[]) {
  const index = !guide;
  const base = index ? '../' : '../../';
  const url = index ? absolute('study-guides/') : guide.url;
  const schema = index ? {
    '@context':'https://schema.org', '@type':'CollectionPage', name:'Study guides', url, inLanguage:'en',
    mainEntity:{'@type':'ItemList',numberOfItems:guides.length,itemListElement:guides.map((g,i)=>({
      '@type':'ListItem',position:i+1,name:g.title,url:g.url
    }))}
  } : structuredLesson(guide);
  const head = '<link rel="canonical" href="'+url+'"><meta property="og:url" content="'+url+'">'+
    '<link rel="alternate" type="application/json" title="Study guide collection" href="'+base+'study-guides/guides.json">'+
    (index?'<link rel="stylesheet" href="../assets/study-guides-browse.css?v=1"><script defer src="../assets/study-guides-browse.js?v=2"></script>':'')+
    '<link rel="stylesheet" href="'+base+'assets/study-guide-reading.css?v=2">'+
    '<script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>';
  const title = index ? 'Study guides' : guide.title;
  const description = index ? 'Explore illustrated readings on Indigenous histories, homelands and living communities. Follow the evidence through named sources and questions.' : guide.summary;
  return document(title,description,index ? renderStudyGuidesPage(guides) : renderGuide(guide,guides,guideRegions),base,'study-guides')
    .replaceAll('https://indigenous-nations-reading-atlas.calmlamp34.chatgpt.site/',site)
    .replace('</head>', () => head+'</head>');
}

function listing(g) {
  const path = '../studies/'+g.route+'/';
  const words = [g.key.replaceAll('_',' '),g.oldTitle,g.heading,g.summary,...g.related.map(p=>p.title)].join(' ');
  return '<div class="study-guide-entry" data-study-entry data-study-key="'+esc(g.key)+'" data-study-title="'+esc(g.title)+'" data-study-keywords="'+esc(words)+'">'+
    '<section class="guide-row" id="'+esc(g.key)+'"><a class="guide-thumb" href="'+path+'" tabindex="-1" aria-hidden="true">'+
    '<img loading="lazy" decoding="async" src="../'+esc(g.photo.card)+'" alt=""></a>'+
    '<div><h2><a href="'+path+'">'+esc(g.title)+'</a></h2><p>'+esc(g.summary)+'</p>'+
    '<div class="guide-links"><a href="'+path+'">Read guide <span aria-hidden="true">→</span></a>'+
    '<a href="'+path+'#picture">Picture &amp; credit</a><a href="'+path+'#sources">Sources</a></div></div></section></div>';
}

function renderStudyGuidesPage(guides) {
  const entries = guides.map(listing).join('');
  return '<main id="main" class="wrap study-guides-page">'+
    '<section class="page-hero"><h1>Study guides</h1><p>Explore '+guides.length+' illustrated guides to Indigenous histories and living communities. Follow the sources, study the pictures, and try a question of your own.</p></section>'+
    '<article class="prose guide-library" data-study-browser><h2 id="study-guide-reference-lists" class="guide-label">Browse the collection</h2>'+
    '<div class="study-guide-controls" data-study-controls hidden>'+
      '<label for="study-guide-search">Find a study<input id="study-guide-search" type="search" placeholder="Search by people, place or topic" autocomplete="off" data-study-search></label>'+
      '<label for="study-guide-sort">Sort<select id="study-guide-sort" data-study-sort><option value="az">A–Z</option><option value="za">Z–A</option></select></label>'+
      '<label for="study-guide-page-size">Show<select id="study-guide-page-size" data-study-page-size><option value="10" selected>10 at a time</option><option value="20">20 at a time</option><option value="50">50 at a time</option><option value="all">All studies</option></select></label>'+
      '<nav class="study-guide-pagination" data-study-pagination aria-label="Study guide pages"><button type="button" data-study-prev>Previous</button><button type="button" data-study-next>Next</button></nav>'+
      '<p class="study-guide-status" data-study-status role="status" aria-live="polite" aria-atomic="true"></p>'+
    '</div><p data-study-empty hidden>No studies match your search.</p>'+
    '<div class="study-guide-entries">'+entries+'</div>'+
    '</article></main>';
}

function picture(p) {
  return '<figure id="picture"><a href="../../'+esc(p.asset)+'" aria-label="Open full image of '+esc(p.title)+'">'+
    '<img src="../../'+esc(p.asset)+'" alt="'+esc(p.alt)+'" decoding="async"></a>'+
    '<figcaption><strong>'+esc(p.title)+'</strong><span>'+esc(p.caption)+'</span><span class="guide-credit">'+
    link(p.source,p.creator)+' · '+link(p.rights,p.rightsLabel)+
    (p.reproduction?' · '+esc(p.reproduction):'')+'</span></figcaption></figure>';
}

function accessNotice(status) {
  return status==='missing'?'Page not found at last check':status==='unconfirmed'?'Access unconfirmed':'';
}

function sources(g) {
  const more = g.study ? '<p><a href="#study-sources">Sources for the longer study →</a></p>' : g.references.length ? '<h2 id="reference-list">'+(g.numberedReferences?'Numbered sources for the longer study':'Further reading')+'</h2>'+
    (g.reviewedReferences ? '' :
      '<p class="guide-note">These links come from the earlier collection and still need individual review. “Access unconfirmed” means the automated check was inconclusive. You may be able to open the source in a browser.</p>')+
    '<ol class="guide-references">'+g.references.map((r,i)=>{
      if (r.alternative) {
        const {category,title,note,url} = r.alternative;
        return '<li id="reference-'+(i+1)+'"><small>'+esc(category)+'</small>'+link(url,title)+
          '<div>'+esc(note)+'</div><small>Original reference · '+link(r.url,r.title)+
          ' · <span>Returned 404 during the link check</span></small></li>';
      }
      const notice = accessNotice(r.status);
      const host = new URL(r.url).hostname.replace(/^www\./,'');
      return '<li id="reference-'+(i+1)+'">'+link(r.url,r.title)+
        '<small>'+esc(host)+(notice?' · <span>'+notice+'</span>':'')+'</small></li>';
    }).join('')+'</ol>' : '';
  return {more, lesson:'<section id="sources"><h2>Sources for this lesson</h2><ol class="guide-citations">'+
    g.reading.map((r,i)=>'<li id="reading-'+(i+1)+'">'+link(r.url,r.source)+
      ' <a class="guide-return" href="#passage-'+(i+1)+'">Back to passage '+(i+1)+'</a></li>').join('')+
    '</ol><p class="guide-note">The opening passages were checked against these sources on <time datetime="'+esc(g.checked)+'">'+
    new Date(g.checked+'T00:00Z').toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'})+
    '</time>.</p></section>'};
}

// Link only original reference URLs. Preserve source numbering within each study.
function longReading(g) {
  const blocks = [];
  let skipContents = false;
  for (const b of g.blocks) {
    if (b.style==='Text edition note'||b.style==='Title'||b.style==='Subtitle') continue;
    if (/^Heading/.test(b.style)) skipContents = /^Contents$/i.test(b.text);
    if (!skipContents) blocks.push(b);
  }
  const urls = new Set(g.references.map(r=>r.url));
  const replacements = new Map(g.references.flatMap((r,i)=>r.alternative?[[r.url,'#reference-'+(i+1)]]:[]));
  const anchors = new Map();
  const notes = new Map();
  if (g.numberedReferences) {
    g.references.forEach((r,i)=>anchors.set(String(i+1),'reference-'+(i+1)));
  } else {
    for (const b of blocks) {
      const id = b.text?.match(/^\[(\d+)\]\s+/)?.[1];
      if (id && !anchors.has(id)) {
        anchors.set(id,'note-'+id);
        notes.set(b,'note-'+id);
      }
    }
  }
  const inline = value => {
    const chunks = String(value).split(/(https?:\/\/[^\s<>"“”]+|\[\d+(?:,\s*\d+)*\])/g);
    return chunks.map(chunk => {
      if (chunk.startsWith('[') && chunk.endsWith(']')) {
        return '['+chunk.slice(1,-1).split(/,\s*/).map(n=>anchors.has(n)?
          '<a href="#'+anchors.get(n)+'" aria-label="Reference '+n+'">'+n+'</a>':esc(n)).join(', ')+']';
      }
      if (/^https?:\/\//.test(chunk)) {
        let url = chunk;
        while (!urls.has(url) && /[\].,;:’')]+$/.test(url)) url = url.slice(0,-1);
        if (replacements.has(url)) return '<a href="'+replacements.get(url)+'">'+esc(url)+' (see reading options)</a>'+esc(chunk.slice(url.length));
        if (urls.has(url)) return link(url,url)+esc(chunk.slice(url.length));
      }
      return esc(chunk);
    }).join('');
  };
  const contents = [];
  let heading = '', tableCount = 0;
  const body = blocks.map((b,i) => {
    if (b.type==='table') {
      const [first,...rest] = b.rows;
      const label = (heading||'Study')+', table '+(++tableCount);
      return '<div class="guide-table" role="region" aria-label="'+esc(label)+'" tabindex="0"><table><thead><tr>'+
        first.map(cell=>'<th scope="col">'+inline(cell)+'</th>').join('')+'</tr></thead><tbody>'+
        rest.map(row=>'<tr>'+row.map(c=>'<td>'+inline(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
    }
    const depth = /^Heading([123])$/.exec(b.style)?.[1];
    if (depth) {
      const tag = 'h'+(2+Number(depth)), id = 'section-'+(i+1);
      if (depth==='1') {
        heading = b.text;
        contents.push('<li><a href="#'+id+'">'+esc(heading)+'</a></li>');
      }
      return '<'+tag+' id="'+id+'">'+esc(b.text)+'</'+tag+'>';
    }
    const note = notes.get(b);
    return note ? '<p id="'+note+'">'+esc(b.text.match(/^\[\d+\]/)[0])+inline(b.text.replace(/^\[\d+\]/,''))+'</p>'
                : '<p>'+inline(b.text)+'</p>';
  }).join('\n');
  return (contents.length?'<nav class="guide-toc" aria-label="Longer study contents"><h3>In this study</h3><ul>'+contents.join('')+'</ul></nav>':'')+body;
}

function renderGuide(g, guides, guideRegions) {
  const back = '<a href="../../study-guides/#'+esc(g.key)+'">← All study guides</a>';
  const next = guides[(guides.indexOf(g)+1)%guides.length];
  const extended = g.study || g.blocks.length;
  const refs = sources(g);
  const regionalItems = guideRegions.map(({key,name})=>
    '<li><a href="../../regions/'+esc(key)+'/#regional-study-guides">'+esc(name)+' Study Guides</a> · '+
    '<a href="../../regions/'+esc(key)+'/">'+esc(name)+' regional directory</a> · '+
    '<a href="../../timeline/regions/'+esc(key)+'/">'+esc(name)+' Timeline</a></li>').join('');
  const regionalLinks = regionalItems?
    '<section aria-labelledby="guide-regional-title"><h2 id="guide-regional-title">Regional Study Guide Lists</h2><ul>'+
    regionalItems+'</ul></section>':'';
  const related = g.related.length ? '<section id="directory"><h2>Explore the Atlas directory</h2><ul>'+
    g.related.map(p=>'<li><a href="../../nations/'+p.slug+'/">'+esc(p.title)+'</a></li>').join('')+'</ul></section>' : '';
  const more = !extended ? '' : '<section id="extended-reading" class="guide-long"><h2>Longer study</h2>'+
    (g.study ? renderResearchStudy(g.study,g.photoId,g.linkChecks) :
      (g.reviewedExtendedReading ? '' :
        '<p class="guide-note">This earlier study retains its own terminology, dates and references. Its claims have not all been independently checked. Follow the citations and compare them with the opening lesson.</p>')+
      (g.readingNote?'<p class="guide-note">'+esc(g.readingNote)+'</p>':'')+longReading(g))+'</section>';
  return '<main id="main" class="wrap"><article class="guide-reader">'+
    '<header class="guide-heading" id="guide-top">'+back+'<h1>'+esc(g.title)+'</h1><p>'+esc(g.summary)+'</p>'+
    '<nav class="guide-links" aria-label="In this guide"><a href="#lesson">Lesson</a><a href="#picture">Picture</a>'+
    '<a href="#sources">Sources</a>'+(extended?'<a href="#extended-reading">Longer study</a>':'')+
    (g.references.length?'<a href="#reference-list">All references</a>':'')+
    (related?'<a href="#directory">Directory</a>':'')+'</nav></header>'+
    '<div class="guide-start"><section id="lesson"><h2>'+esc(g.heading)+'</h2>'+
    g.reading.map((r,i)=>'<p id="passage-'+(i+1)+'">'+esc(r.text)+' <a class="guide-cite" href="#reading-'+(i+1)+
      '" aria-label="Source '+(i+1)+', '+esc(r.source)+'">['+(i+1)+']</a></p>').join('')+'</section>'+
    picture(g.photo)+'</div><div class="guide-column">'+
    '<aside class="guide-question" aria-labelledby="question"><h2 id="question">Question to explore</h2><p>'+esc(g.question)+'</p></aside>'+
    refs.lesson+related+regionalLinks+(g.study ? refs.more+more : more+'<section class="guide-bibliography">'+refs.more+'</section>')+'</div>'+
    '<nav class="guide-end" aria-label="More guides">'+back+'<a href="../'+next.route+'/">Next guide · '+esc(next.title)+' →</a></nav>'+
    '<a class="guide-top" href="#guide-top">↑ Top of guide</a></article></main>';
}

function renderResearchStudy(study,cover,linkChecks) {
  const sources = new Map(study.sources.map(source => [source.id, source]));
  if (sources.size !== study.sources.length) throw Error('Duplicate study source ID');
  const sourceNumber = new Map(study.sources.map((source, i) => [source.id, i+1]));
  const anchorId = id => 'study-source-'+esc(id);
  const citation = id => {
    const source = sources.get(id);
    if (!source) throw Error('Unknown study source '+id);
    return '<a href="#'+anchorId(id)+'" aria-label="Source '+sourceNumber.get(id)+
      ', '+esc(source.title)+'">['+sourceNumber.get(id)+']</a>';
  };
  const figure = image => '<figure><img src="../../'+esc(image.asset)+'" alt="'+esc(image.alt)+
    '" width="'+image.width+'" height="'+image.height+'" loading="lazy" decoding="async" style="max-width:100%;height:auto">'+
    '<figcaption><strong>'+esc(image.title)+'</strong>. '+esc(image.caption)+
    ' <a href="'+esc(image.source)+'">'+esc(image.creator)+'</a> · '+
    '<a href="'+esc(image.rights)+'">'+esc(image.rightsLabel)+'</a>.'+
    (image.reproduction === undefined ? ' Resized for the web.' :
      (image.reproduction ? ' '+esc(image.reproduction) : ''))+'</figcaption></figure>';
  const sections = study.sections.map(section =>
    '<section id="'+esc(section.id)+'"><h2>'+esc(section.heading)+'</h2>'+
    section.paragraphs.map(paragraph => '<p>'+esc(paragraph.text)+' '+
      paragraph.sources.map(citation).join(' ')+'</p>').join('')+
    (section.image && section.image!==cover?figure(study.artwork[section.image]):'')+'</section>').join('');
  const dates = study.timeline ?? [];
  const timeline = dates.length ? '<section id="dated-events"><h2>Selected dates</h2><ol>'+dates.map(event => {
    if (!Number.isInteger(event.year)) throw Error('Invalid study timeline year');
    return '<li><strong>'+event.year+'</strong> '+esc(event.text)+' '+
      event.sources.map(citation).join(' ')+'</li>';
  }).join('')+'</ol></section>' : '';
  const guides = study.relatedGuides ?? [];
  const atlas = guides.length ? '<section id="atlas-guides"><h2>Explore the Atlas directory</h2><ul>'+guides.map(guide => {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(guide.slug)) throw Error('Invalid study directory slug');
    return '<li><a href="../../nations/'+guide.slug+'/">'+esc(guide.title)+'</a></li>';
  }).join('')+'</ul></section>' : '';
  const reading = study.sources.map(source =>
    '<li id="'+anchorId(source.id)+'"><a href="'+esc(source.url)+'">'+esc(source.title)+
    '</a> · '+esc(source.author)+'. '+esc(source.note)+(linkChecks[source.url]?' <small>'+accessNotice(linkChecks[source.url])+'</small>':'')+'</li>').join('');
  return '<p>'+esc(study.intro)+'</p>'+sections+timeline+atlas+'<section id="reading-questions"><h2>Questions for readers</h2><ol>'+
    study.questions.map(question => '<li>'+esc(question)+'</li>').join('')+
    '</ol></section><section id="study-sources"><h2>Sources and further reading</h2><ol>'+reading+'</ol></section>';
}
