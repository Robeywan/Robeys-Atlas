// Check what is actually in Pages, including the no-script navigation graph.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {origin} from './public-access.mjs';

export function accessibilityChecks(pages) {
  const read = name => readFileSync(join(pages,name),'utf8');
  const catalog = JSON.parse(read('atlas-index/records.json'));
  assert.equal(catalog.base,origin+'/');
  assert.deepEqual(Object.keys(catalog).sort(),['base','groups','records']);
  const urls = new Set(), anchors = new Set(), linked = new Set(), children = new Map();
  const publicRecords = new Set(), references = new Set();
  const aliases = new Map(), regions = new Map();
  let count = 0;
  function check(name,html) {
    assert.equal(html.match(/class="nav-tile nav-timeline(?: active)?"/g)?.length,1,'Timeline tab on '+name);
    assert(/class="nav-tile nav-map[^>]*>[^]*?<\/a><a class="nav-tile nav-timeline/.test(html),name);
    const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(ids.length,new Set(ids).size,'Duplicate HTML id on '+name);
    assert((html.match(/<details data-tl-regions>/g)||[]).length<=1,'Duplicate regional Timeline links on '+name);
    if (['404.html','offline.html','contact/thanks/index.html'].includes(name)) return;
    const path = '/'+name.replace(/index\.html$/,'');
    const url = origin+path;
    const head = html.slice(0,html.indexOf('</head>'));
    assert(/<html\b[^>]* lang="[^"]+"/.test(head) && /<title>[^<]+<\/title>/.test(head),name);
    assert(!head.includes('.chatgpt.site/'),name);
    const canon = [...head.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
    assert.equal(canon.length,1,name);
    if (canon[0][1]!==url) {
      assert(canon[0][1].startsWith(origin+'/'),name);
      aliases.set(path,canon[0][1].slice(origin.length));
      return;
    }
    if (/<meta [^>]*name="robots"[^>]*noindex/i.test(head)) return;
    urls.add(path);
    assert.equal((html.match(/<main\b/g)||[]).length,1,name);
    assert.equal((html.match(/<h1\b/g)||[]).length,1,name);
    assert(/<main\b[^>]* id="main"/.test(html) && /<a\b[^>]* href="#main"/.test(html),name);
    assert(html.includes('<a href="/atlas-index/">'),name);
    let level = 0;
    for (const [,n] of html.matchAll(/<h([1-6])\b/g)) {
      assert(+n<=level+1,'Heading jump in '+name);
      level = +n;
    }
    assert(!/<img\b(?![^>]*\salt="[^"]*")/i.test(html),'Missing alt in '+name);
    for (const [,attrs,body] of html.matchAll(/<button\b([^>]*)>([^]*?)<\/button>/g)) {
      assert(/\baria-label(?:ledby)?="[^"]+"/.test(attrs) || body.replace(/<[^>]*>/g,'').trim(),'Unnamed button in '+name);
    }
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([^]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
    assert(ld.some(item=>item['@context']==='https://schema.org' && item['@type'] && item.name && item.url===url),
      'Missing or mismatched Schema.org record in '+name);
    for (const [,id] of html.matchAll(/\sid="([^"]+)"/g)) {
      if (id.startsWith('ref-')) assert(!anchors.has(path+'#'+id),name);
      anchors.add(path+'#'+id);
    }
    if (path.startsWith('/atlas-index/')) {
      const links = [];
      const main = html.split('<main')[1].split('</main>')[0];
      for (const [,href,text] of main.matchAll(/<a href="([^"]+)">([^]*?)<\/a>/g)) {
        const target = href.replaceAll('&amp;','&');
        assert(text.trim() && /^(?:\/(?!\/)|https:\/\/)/.test(target),name);
        linked.add(target);
        if (target.startsWith('/atlas-index/') && target.endsWith('/')) links.push(target);
      }
      children.set(path,links);
    }
    if (html.includes('<ul class="map-nations">') && path.startsWith('/regions/')) {
      const ul = html.split('<ul class="map-nations">')[1].split('</ul>')[0];
      regions.set(path,[...ul.matchAll(/<li\b[^>]*>\s*<a href="([^"]+)"/g)].map(m=>{
        const u = new URL(m[1],url);
        return u.pathname+u.hash;
      }));
    }
  }
  function finish() {
    const xml = read('sitemap.xml');
    assert(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
    assert(xml.trimEnd().endsWith('</urlset>'));
    assert(read('robots.txt').includes('Sitemap: '+origin+'/sitemap.xml'));
    const entries = [...xml.matchAll(/<url><loc>([^<]+)<\/loc><\/url>/g)].map(m=>m[1]);
    assert.equal(entries.length,urls.size);
    for (const path of urls) assert(/^\/(?:[a-z0-9._~-]+\/)*$/i.test(path),path);
    assert.deepEqual(new Set(entries),new Set([...urls].map(path=>origin+path)));
    const visited = new Set(['/atlas-index/']);
    for (const path of visited) {
      assert(children.has(path),'Missing index '+path);
      for (const child of children.get(path)) visited.add(child);
    }
    assert.equal(visited.size,children.size,'Disconnected index pages');
    for (const [from,to] of aliases) assert(urls.has(to) && !urls.has(from),from);
    const hasTarget = u => (u.includes('#') ? anchors : urls).has(u);
    const sourceKeys = new Set(JSON.parse(read('data/sources.json')).map(s=>s.profileContexts.length ? s.sourceKey : s.url));
    for (const row of catalog.records) {
      const {group,title,url,links} = row;
      const regional = group==='regions';
      assert.deepEqual(Object.keys(row).sort(),regional ? ['group','links','title','url'] : ['group','title','url']);
      assert(Object.hasOwn(catalog.groups,group) && title.trim() && linked.has(url),'Unlinked record '+url);
      if (group==='sources') {
        const key = url.includes('#') ? url.split('#')[1] : url;
        assert(sourceKeys.has(key) && !references.has(key),url);
        references.add(key);
        if (key===url) continue;
      }
      assert(hasTarget(url),'Missing public target '+url);
      if (regional) {
        assert(regions.has(url),url);
        assert.deepEqual(links,regions.get(url).map(u=>aliases.get(u)||u),url);
        for (const target of links) assert(hasTarget(target),'Broken regional link '+url+' → '+target);
        count += links.length;
      }
      publicRecords.add(url);
    }
    assert.equal(references.size,sourceKeys.size);
    assert.equal(regions.size,catalog.records.filter(r=>r.group==='regions').length);
    for (const url of urls) assert(visited.has(url)||publicRecords.has(url),'Missing catalogue entry '+url);
    console.log({canonicalPages:urls.size, indexPages:visited.size, sources:references.size,
      regions:regions.size, regionalLinks:count, records:catalog.records.length});
  }
  return {check,finish};
}
