import assert from 'node:assert/strict';
import {regionalProfileCategory} from './regional-entry-kind.mjs';

const origin = 'https://indigenousnorthamerica.org';
const safeId = /^[A-Z0-9]+(?:-[A-Z0-9]+)*$/;
const recordPath = /^\/(?:(?:nations|famous-people|studies)\/[a-z0-9-]+|treaties\/(?:records\/)?[a-z0-9-]+|historical-maps|timeline\/regions\/[a-z0-9-]+)\/$/;
const regionFile = id => 'regions/' + id.toLowerCase() + '/index.html';
const regionPath = id => '/regions/' + id.toLowerCase() + '/';

function target(href) {
  const url = new URL(href.replaceAll('&amp;', '&'), origin + '/');
  if (url.origin !== origin || url.search || !recordPath.test(url.pathname) ||
      !/^(?:#[a-z0-9-]+)?$/.test(url.hash)) return null;
  const key = 'map-result-' + url.pathname.split('/').filter(Boolean).join('-') + (url.hash ? '-at-' + url.hash.slice(1) : '');
  return {key, file: url.pathname.slice(1) + 'index.html', hash: url.hash};
}

function navigation(places) {
  const href = ({id,key}) => regionPath(id) + (key.startsWith('map-result-timeline-') ? '' : '#' + key);
  const attributes = place => ' data-return-region="' + place.id + '" href="' + href(place) +
    '" data-return-name="' + place.name + '" data-return-result="#' + place.key + '"';
  const links = places.map(place => '<li><a'+attributes(place)+'>' + place.name + '</a></li>');
  const label = 'Regional directory links';
  if (links.length === 1) {
    const place = places[0];
    return '<nav class="region-back" aria-label="' + label + '"><a'+attributes(place)+'>Back to the ' + place.name + ' regional directory</a></nav>';
  }
  return '<nav class="region-back" aria-label="' + label + '"><p>Regional directories</p><ul>' + links.join('') + '</ul></nav>';
}

function releaseAssets(html) {
  const script = /(<script\b[^>]*\bsrc="(?:\/|(?:\.\.\/)*)map\.js)(?:\?v=[\w-]+)?"/;
  if (script.test(html)) html = html.replace(script, '$1?v=regional-directory-2"');
  else html = html.replace('</head>', '<script defer src="/map.js?v=regional-directory-2"></script></head>');
  return html
    .replace(/(<link rel="stylesheet" href="(?:\/|(?:\.\.\/)*)styles\.css)(?:\?v=[\w-]+)?"/, '$1?v=regional-directory-2"')
    .replace(/(<link rel="stylesheet" href="assets\/homepage-map-readability\.css)(?:\?v=[\w-]+)?"/, '$1?v=regional-directory-2"');
}

function withAnchor(fragment, element, html) {
  const pattern = new RegExp('<(?:article|section)\\b[^>]*\\bid="' + fragment.slice(1) + '"[^>]*>');
  assert(pattern.test(html), 'Missing regional entry fragment ' + fragment);
  return html.replace(pattern, opening => opening + element);
}

// Build links from the same public lists visitors can browse. Do not infer a
// regional relationship for records that only happen to mention a place.
export function regionalReturns(home) {
  const perRegion = new Map(), perFile = new Map();
  for (const [,id,content] of home.matchAll(/<template id="map-template-([^"]+)">([^]*?)<\/template>/g)) {
    assert(safeId.test(id) && !perRegion.has(regionFile(id)), id);
    const name = content.match(/<h3>([^<]+)<\/h3>/)?.[1];
    assert(name, id);
    const section = content.match(/<ul class="map-nations">([^]*?)<\/ul>/)?.[1] ?? '';
    const destinations = new Map();
    for (const [,href] of section.matchAll(/<li\b[^>]*>\s*<a href="([^"]+)"/g)) {
      const entry = target(href);
      assert(entry, 'Unrecognized regional directory entry ' + href);
      assert(!destinations.has(entry.key), 'Duplicate regional directory entry ' + id + ' ' + href);
      destinations.set(entry.key, entry);
    }
    perRegion.set(regionFile(id), {id, destinations, tabs:content.includes('All collections (')});
    const timeline = 'timeline/regions/' + id.toLowerCase() + '/index.html';
    perFile.set(timeline, new Map([['', [{id, name, key:'map-result-timeline-regions-'+id.toLowerCase()}]]]));
    for (const {file, hash, key} of destinations.values()) {
      if (!perFile.has(file)) perFile.set(file, new Map());
      const groups = perFile.get(file);
      if (!groups.has(hash)) groups.set(hash, []);
      groups.get(hash).push({id, name, key});
    }
  }
  assert(perRegion.size > 100, 'Regional map templates are incomplete');

  function annotateList(html, id, destinations, attribute = 'id') {
    return html.replace(/<ul class="map-nations">([^]*?)<\/ul>/, (list) => list.replace(
      /(<li\b[^>]*>\s*<a href=")([^"]+)"/g, (match, tag, href) => {
        const entry = target(href.replace(/^(?:\.\.\/)+/, ''));
        assert(destinations.has(entry?.key), id + ' does not list ' + href + ' on the map');
        return tag + href + '" ' + attribute + '="' + entry.key + '"';
      }
    ));
  }

  return (html, file, profileCategories) => {
    if (file === 'index.html') {
      // Template content is inert. IDs become navigation targets when a row is displayed.
      return releaseAssets(html.replace(/(<template id="map-template-([^"]+)">)([^]*?)(<\/template>)/g,
        (match, start, id, content, end) => {
          const {destinations,tabs} = perRegion.get(regionFile(id));
          const timeline = 'timeline/regions/' + id.toLowerCase() + '/';
          let marked = annotateList(content, id, destinations, 'data-map-result').replace(
            'href="'+timeline+'"', 'href="'+timeline+'" data-map-result="map-result-timeline-regions-'+id.toLowerCase()+'"');
          if (tabs) marked = categorizeMapRows(marked, profileCategories, id);
          return start + marked + end;
        }));
    }
    const region = perRegion.get(file);
    if (region) {
      html = annotateList(html, region.id, region.destinations)
        .replace(/(<a) href="[^"]+">← Back to the interactive map<\/a>/,
          '$1 href="/?place='+region.id+'#map">← Back to the interactive map</a>')
        .replace('<section class="region-page">',
        '<section class="region-page" data-directory-region="' + region.id + '">');
    }
    const groups = perFile.get(file);
    if (groups) {
      // Inline maps and gallery records retain their own destination fragments.
      for (const [fragment, places] of groups) {
        const nav = navigation(places.toSorted((a, b) => a.name.localeCompare(b.name)));
        html = fragment ? withAnchor(fragment, nav, html) : html.replace(/<main\b[^>]*>/, opening => opening + nav);
      }
    }
    return region || groups ? releaseAssets(html) : html;
  };
}

export function regionalProfileCategories(profiles) {
  return new Map(profiles.map(profile => [profile.slug, regionalProfileCategory(profile)]));
}

export function categorizeMapRows(markup, profileCategories, id) {
  assert(profileCategories, 'Missing Directory profile types for ' + id);
  return markup.replace(/<ul class="map-nations">([^]*?)<\/ul>/, (_, rows) => {
    const annotated = rows.replace(/<li([^>]*)>(\s*<a href="([^"]+)"[^]*?)<\/li>/g, (row, attrs, anchor, href) => {
      const group = attrs.match(/\bdata-collection="([^"]+)"/)?.[1] || anchor.match(/<span class="map-association"><strong>([^<]+)<\/strong>/)?.[1];
      const slug = href.replace(/^(?:\.\.\/)+/,'').match(/^(?:nations|treaties\/records)\/([a-z0-9-]+)\/$/)?.[1];
      const category = id === 'US-MN' && slug === '1854-treaty-authority' ? 'Other Entries' : group === 'Directory' ? profileCategories.get(slug) : ({'Historical Maps':'Maps','Study Guides':'Guides'})[group] || group;
      assert(category, id+' '+href);
      return '<li'+attrs+' data-map-collection="'+category+'">'+anchor+'</li>';
    });
    return '<ul class="map-nations" data-map-collections>'+annotated+'</ul>';
  });
}
