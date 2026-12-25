import {appIconVersion} from '../pwa-shell.mjs';

// Apply in the common HTML pass so older snapshots and regenerated pages agree.
export function fixAccess(html, name) {
  html = html.replace(/(\bicons\/(?:apple-touch-icon|icon-192|icon-512|icon-maskable-512)\.png\?v=)[\w-]+(?=")/g,
    '$1'+appIconVersion);
  // Keep the visible two-line title separated in its text alternative, too.
  html = html.replace('Robey’s Atlas<span class="brand-small">', 'Robey’s Atlas <span class="brand-small">');
  if (name === 'index.html') {
    html = html.replace('<div id="map-results" tabindex="-1" aria-label=',
      '<div id="map-results" tabindex="0" role="region" aria-label=');
    html = html.replace('aria-label="Catawba map background: open its historical map record"',
      'aria-label="Explore the map’s history ↗ (Catawba map)"');
    // The static Directory exposes every profile at once. Its decorative
    // card backgrounds would otherwise all download before the page loads.
    if (!html.includes('id="directory-static-cards"')) {
      html = html.replace('</head>', '<noscript><style id="directory-static-cards">' +
        '#nation-results .directory-card-art.has-photo{background-image:none!important}' +
        '</style></noscript></head>');
    }
  }
  if (name === 'index.html' || name === 'sources/index.html') {
    // Both inputs already have descriptive names. Keep the label clickable
    // and hide only its decorative magnifier from assistive technology.
    html = html.replace(/(<label class="search-icon" for="(?:search|source-search)") aria-label="[^"]*">⌕<\/label>/,
      '$1><span aria-hidden="true">⌕</span></label>');
  }
  html = html.replace(/(<div class="(?:profile-visual-banner[^"]*|apache-collage-intro)") aria-label=/g,
    '$1 role="group" aria-label=');
  if(name==='sources/index.html')html=html.replace('reading-room.js?v=1','reading-room.js?v=access-2');
  if(/^regions\/[a-z0-9-]+\/index\.html$/.test(name)&&html.includes('class="region-chronology"')){
    html=html.replace(/styles\.css\?v=[\w-]+/,name==='regions/us-ak/index.html'?'styles.css?v=ak-places-1':'styles.css?v=region-focus-1');
  }
  if(html.includes('class="reservation-reference"')){
    html=html.replace(/(<link rel="stylesheet" href="(?:\/|(?:\.\.\/)*)styles\.css)(?:\?v=[\w-]+)?"/,'$1?v=reservation-reference-1"');
  }
  if(html.includes('<details data-tl-regions>')){
    html=html.replace(/(<link rel="stylesheet" href="(?:\/|(?:\.\.\/)*)styles\.css)(?:\?v=[\w-]+)?"/,'$1?v=regional-timeline-targets-1"');
  }
  html=html.replace(/site-color-theme\.css\?v=[\w-]+/g,'site-color-theme.css?v=contrast-2');
  html=html.replace(/study-guide-reading\.css\?v=[\w-]+/g,'study-guide-reading.css?v=timeline-links-1')
    .replace(/treaties\.css\?v=[\w-]+/g,'treaties.css?v=5');
  return html.replace(/(<script\b[^>]*\bsrc="(?:\.\.\/|\.\/|\/)*app\.js\?v=)[\w-]+"/,
    '$1access-1"');
}
