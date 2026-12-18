export function renderNavigation(base, active) {
  // The shared CSS icon sheet keeps generated pages small.
  const items=[['home','Home','index.html'],['map','The Map','index.html#map'],['timeline','Timeline','timeline/'],['directory','The Directory','index.html#directory'],['historical-maps','Historical Maps','historical-maps/'],['sources','Reading Room','sources/'],['study-guides','Study Guides','study-guides/'],['famous-people','Famous People','famous-people/'],['treaties','Treaties','treaties/'],['about','Our Approach','about/'],['saved','Saved','index.html?saved=1#directory']];
  const tabs=items.map(([key,label,url])=>`<a class="nav-tile nav-${key}${active===key?' active':''}${key==='saved'?' save-nav':''}" ${active===key?'aria-current="page"':''} href="${base}${url}">${label}${key==='saved'?'<span class="saved-count" data-saved-count>0</span>':''}</a>`).join('');
  return `<nav class="nav" aria-label="Main navigation">${tabs}</nav>`;
}

const startTag = '<nav class="nav" aria-label="Main navigation">';

// Pages packages tracked HTML. Use the shared menu when packaging so older
// page snapshots receive the same navigation as newly generated pages.
export function refreshNavigation(html, filename) {
  const start = html.indexOf(startTag);
  if(start===-1 && ['install/index.html','offline.html'].includes(filename)){
    // The two standalone utility screens don't include the main site stylesheet.
    return html.replace('</head>', '<link rel="stylesheet" href="/assets/header-navigation.css?v=timeline-1"></head>')
      .replace('</header>', '</header><div class="masthead-wrap utility-nav">'+renderNavigation('/','')+'</div>')
      .replace('<main>', '<main id="main">')
      .replace('<body>', '<body><a class="utility-skip" href="#main">Skip to content</a>');
  }
  if (start === -1) return html;
  const end = html.indexOf('</nav>', start);
  if (end === -1) throw Error('Missing end of main navigation in ' + filename);
  const previous = html.slice(start, end);
  const active = previous.match(/class="nav-tile nav-([\w-]+) active" aria-current="page"/)?.[1];
  const base = '../'.repeat(filename.split('/').length - 1);
  return html.slice(0, start) + renderNavigation(base, active) +
    html.slice(end + '</nav>'.length).replaceAll('>The directory</a>', '>The Directory</a>');
}
