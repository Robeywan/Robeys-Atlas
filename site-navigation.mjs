export function renderNavigation(base, active) {
  const icons={
    home:'<path d="m3 10 9-7 9 7M5 9v12h14V9M10 21v-8h4v8"/>',
    map:'<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2Z"/><path d="M9 3v16M15 5v16"/>',
    directory:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 3v18M12 8h4M12 12h4M12 16h3"/>',
    'historical-maps':'<path d="M5 4h14v14H5zM5 18a2 2 0 1 0 2 2h12"/><path d="m8 12 3-5 3 5 3-3M8 15h9"/>',
    sources:'<path d="M12 6C9 3 4 4 3 5v15c2-2 6-2 9 0 3-2 7-2 9 0V5c-2-1-6-2-9 1Zm0 0v14"/>',
    "famous-people":'<circle cx="12" cy="8" r="4"/><path d="M4.5 21v-2.2c0-3.1 3.4-5.3 7.5-5.3s7.5 2.2 7.5 5.3V21"/>',
    treaties:'<path d="M7 3h13v15H6m1-15a3 3 0 1 0 0 6h9m4 9a3 3 0 0 1-3 3H4a3 3 0 0 1 0-6h11M7 9v6m4-3h5"/>',
    'study-guides':'<path d="M5 3h12v16H5zM8 7h6M8 11h6M8 15h4M17 6h3v15H8v-2"/>',
    about:'<circle cx="12" cy="12" r="9"/><path d="m16 8-3 5-5 3 3-5Z"/>',
    saved:'<path d="M6 3h12v18l-6-4-6 4Z"/>'
  };
  const items=[['home','Home','index.html'],['map','The Map','index.html#map'],['directory','The Directory','index.html#directory'],['historical-maps','Historical Maps','historical-maps/'],['sources','Reading Room','sources/'],['study-guides','Study Guides','study-guides/'],['famous-people','Famous People','famous-people/'],['treaties','Treaties','treaties/'],['about','Our Approach','about/'],['saved','Saved','index.html?saved=1#directory']];
  const tabs=items.map(([key,label,url])=>`<a class="nav-tile nav-${key}${active===key?' active':''}${key==='saved'?' save-nav':''}" ${active===key?'aria-current="page"':''} href="${base}${url}"><span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">${icons[key]}</svg></span><span class="nav-label">${label}</span>${key==='saved'?'<span class="saved-count" data-saved-count>0</span>':''}</a>`).join('');
  return `<nav class="nav" aria-label="Main navigation">${tabs}</nav>`;
}

const startTag = '<nav class="nav" aria-label="Main navigation">';

// Pages packages tracked HTML. Use the shared menu when packaging so older
// page snapshots receive the same navigation as newly generated pages.
export function refreshNavigation(html, filename) {
  const start = html.indexOf(startTag);
  if (start === -1) return html;
  const end = html.indexOf('</nav>', start);
  if (end === -1) throw Error('Missing end of main navigation in ' + filename);
  const previous = html.slice(start, end);
  const active = previous.match(/class="nav-tile nav-([\w-]+) active" aria-current="page"/)?.[1];
  const base = '../'.repeat(filename.split('/').length - 1);
  return html.slice(0, start) + renderNavigation(base, active) +
    html.slice(end + '</nav>'.length).replaceAll('>The directory</a>', '>The Directory</a>');
}
