import {collectionPaging} from './collection-paging.mjs';
import {treatySearch} from './treaty-search.mjs';
import {fixAccess} from './access-fixes.mjs';
// Publish only fields from public HTML and the public source catalogue.
// No research files, search text, coordinates, form data or saved state.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {renderNavigation} from '../site-navigation.mjs';

export const origin = 'https://indigenousnorthamerica.org';
const preview = 'https://indigenous-nations-reading-atlas.calmlamp34.chatgpt.site';
const index = '/atlas-index/';
const catalog = index + 'records.json';
const site = 'Robey’s Atlas of Indigenous North America';
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const decode = s => s.replace(/&(amp|lt|gt|quot|#39|apos|nbsp|#x27);/g,
  (_, key) => ({amp:'&',lt:'<',gt:'>',quot:'"','#39':"'",apos:"'",nbsp:' ','#x27':"'"}[key]));
const label = html => decode(html.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim());
const link = (url, title) => '<a href="'+escape(url)+'">'+escape(title)+'</a>';
const list = rows => '<ul>'+rows.map(row => '<li>'+row+'</li>').join('')+'</ul>';
const jsonld = data => '<script type="application/ld+json">'+JSON.stringify({
  '@context':'https://schema.org', ...data
}).replaceAll('<','\\u003c')+'</script>';
const canonical = url => '<link rel="canonical" href="'+escape(url)+'">';
const discover = '<link rel="index" href="'+index+'"><link rel="alternate" type="application/json" title="Atlas public index" href="'+catalog+'">';
const groups = {
  pages:'Atlas pages', timeline:'Timeline', regions:'Places and regional directories', nations:'Directory profiles',
  'famous-people':'Famous People', treaties:'Treaties and treaty records', studies:'Study Guides',
  maps:'Historical Maps', sources:'Reading Room sources'
};
const compare = new Intl.Collator('en',{sensitivity:'base',numeric:true});
const pathOf = name => '/'+name.replace(/index\.html$/,'');
const publicPath = /^\/(?:[a-z0-9._~-]+\/)*(?:#[a-z0-9._~-]+)?$/i;
const publicReference = s => 'ref-'+createHash('sha256').update(s).digest('hex').slice(0,16);
const profile = /^\/(?:nations|treaties\/records)\/[^/]+\/$/;
const skip = new Set(['404.html','offline.html','contact/thanks/index.html']);
const siteRef = {'@type':'WebSite','@id':origin+'/#website',name:site,url:origin+'/'};

function groupFor(path) {
  if (/\/page\/\d+\/$|^\/famous-people\/(men|women)\/$/.test(path) ||
      path === '/treaties/records/' || path === '/regions/coverage/') return 'pages';
  return path.match(/^\/(timeline|nations|studies|famous-people|treaties|regions)\/[^/]/)?.[1] || 'pages';
}

function addCitations(html, refs) {
  const seen = new Set();
  return html.replace(/<article class="source-card" id="source-\d+"[^>]*>\s*<div class="source-meta">[^]*?<\/div>\s*<h3><a href="([^"]+)"[^>]*>[^]*?<\/h3>/g,
    (heading, href) => {
      const key = publicReference(decode(href));
      if (seen.has(key)) return heading;
      seen.add(key);
      refs.push('#'+key);
      return heading.replace('<h3>', '<h3 id="'+key+'">');
    });
}

// Run before media rewriting, on both new and older committed snapshots.
export function enhance(html, name) {
  html = collectionPaging(treatySearch(html,name),name);
  html = fixAccess(html,name).replace(/header-navigation\.css\?v=[\w-]+/g,'header-navigation.css?v=timeline-1');
  if (skip.has(name)) return html;
  const path = pathOf(name), url = origin+path;
  const end = html.indexOf('</head>');
  assert(end > 0, name);
  let head = html.slice(0,end).replaceAll(preview,origin);
  const existing = head.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!existing) head += canonical(url);
  head += discover;
  let body = html.slice(end).replace('<div class="footer-links">','<div class="footer-links">'+link(index,'Atlas index'));
  if (path === '/sources/') {
    // The public index is generated at packaging time. Keep local previews local.
    body = body.replace('href="'+origin+index+'sources/"','href="'+index+'sources/"');
    body = body.replace('<noscript><p>JavaScript enables paging and search.',
      '<p>'+link(index+'sources/','Browse all sources by title')+'</p><noscript><p>Search requires JavaScript.');
  }
  if (path === '/regions/') {
    body = body.replace('</h1>', '</h1><p>'+link(index+'regions/','Regional table and public data')+'</p>');
  }
  if (path.startsWith('/regions/')) {
    body = body.replace(/(<div class="map-result-heading"><span[^>]*>[^<]*<\/span>)<h3>([^<]*)<\/h3>/,'$1<h2>$2</h2>');
  }
  if (existing && existing !== url) return head+body;
  const refs = [];
  if (profile.test(path)) body = addCitations(body,refs);
  if (!head.includes('application/ld+json') && !body.includes('application/ld+json')) {
    const title = label(body.match(/<h1\b[^>]*>([^]*?)<\/h1>/)[1]);
    const collection = ['regions','historical-maps','study-guides'].includes(path.split('/')[1]);
    const type = profile.test(path) ? 'Article' : collection ? 'CollectionPage' : 'WebPage';
    const data = {'@type':type,'@id':url,url,name:title,inLanguage:'en',isPartOf:siteRef};
    if (type === 'Article') {
      data.headline = title;
      if (refs.length) data.citation = refs.map(id => ({'@id':id,'@type':'CreativeWork'}));
      const links = new Set();
      const main = body.split('</main>',1)[0].split('<main').at(-1);
      for (const [,href] of main.matchAll(/<a\b[^>]* href="((?:\.\.\/|\/)+(?:nations|regions|studies|treaties|famous-people|timeline)\/[\w/-]+\/)"/g)) {
        const target = new URL(href,url);
        if (target.origin === origin && target.href !== url) links.add(target.href);
      }
      if (links.size) data.mentions = [...links].map(id => ({'@type':'WebPage',url:id}));
    }
    head += jsonld(data);
  }
  return head+body;
}

function page(path,title,content) {
  const url = origin+path;
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<title>'+escape(title)+' · '+site+'</title>'+canonical(url)+discover+
    '<link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/assets/header-navigation.css?v=timeline-1"><link rel="stylesheet" href="/atlas-index/index.css">'+
    jsonld({'@type':'CollectionPage','@id':url,url,name:title,isPartOf:siteRef,inLanguage:'en'})+
    '</head><body><a class="skip" href="#main">Skip to content</a><div class="wrap masthead-wrap"><header class="site-header">'+
    '<a class="brand" href="/" aria-label="'+site+' home"><img class="brand-photo-mark" src="/assets/robeys-atlas-header-emblem.jpg" width="1280" height="1280" alt="" decoding="async">'+
    '<span class="brand-name">Robey’s Atlas<span class="brand-small">of Indigenous North America</span></span></a>'+
    renderNavigation('/','')+'</header></div>'+
    '<main id="main" class="wrap atlas-index"><section class="page-hero"><div class="eyebrow">'+
    (path===index ? 'Browse the Atlas' : link(index,'Atlas index'))+'</div><h1>'+escape(title)+'</h1></section>'+
    content+'</main><footer class="site-footer wrap"><div class="footer-links">'+link(index,'Atlas index')+
    link('/about/','Our approach')+link(catalog,'Public index (JSON)')+link('/sitemap.xml','XML sitemap')+'</div></footer></body></html>\n';
}

function regionLinks(html, path) {
  const entries = html.split('<ul class="map-nations">')[1].split('</ul>')[0];
  const links = [];
  for (const [,href] of entries.matchAll(/<li\b[^>]*>\s*<a href="([^"]+)"/g)) {
    const url = new URL(decode(href), origin+path);
    assert.equal(url.origin,origin);
    assert(!url.search && publicPath.test(url.pathname+url.hash), path);
    links.push(url.pathname+url.hash);
  }
  assert.equal(links.length, (entries.match(/<li\b/g)||[]).length, path);
  return links;
}

// A single pass through the prepared snapshots builds a small linked catalogue.
// Sources point to persistent publisher-URL hashes on the existing profile pages.
export function inventory() {
  const records = [], files = new Map(), targets = new Set(), aliases = new Map();
  const add = (group,title,url,extra={}) => {
    assert(Object.hasOwn(groups,group) && title && publicPath.test(url), url);
    records.push({group,title,url,...extra});
  };
  function collect(name,html) {
    if (skip.has(name)) return;
    const path = pathOf(name);
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert(canonical?.startsWith(origin+'/'), name);
    if (canonical !== origin+path) {
      aliases.set(path,canonical.slice(origin.length));
      return;
    }
    if (/<meta [^>]*name="robots"[^>]*noindex/i.test(html)) return;
    const group = groupFor(path);
    const title = group === 'pages' ? label(html.match(/<title>([^]*?)<\/title>/)[1]).split(' · Robey’s Atlas')[0]
      : label(html.match(/<h1\b[^>]*>([^]*?)<\/h1>/)[1]);
    const extra = group === 'regions' ? {links:regionLinks(html,path)} : {};
    add(group,title,path,extra);
    if (profile.test(path)) {
      for (const [,id] of html.matchAll(/<h3 id="(ref-[a-f0-9]{16})">/g)) targets.add(path+'#'+id);
    }
    if (path === '/historical-maps/') {
      for (const [,id,card] of html.matchAll(/<article class="historic-card[^"]*" id="([\w-]+)"([^]*?)<\/article>/g)) {
        add('maps',label(card.match(/<h3>([^]*?)<\/h3>/)[1]),path+'#'+id);
      }
    }
  }
  function finish(sources) {
    const urls = new Set(records.map(r=>r.url).filter(u=>!u.includes('#')));
    for (const alias of aliases.values()) assert(urls.has(alias),alias);
    for (const region of records.filter(r=>r.group==='regions')) {
      region.links = region.links.map(url=>aliases.get(url)||url);
    }
    for (const {title,sourceKey,profileContexts,url} of sources) {
      assert.equal(publicReference(url),sourceKey);
      const context = profileContexts[0];
      if (!context) {
        // General references have no host profile. Only plain publisher URLs.
        const external = new URL(url);
        assert(external.protocol==='https:' && !external.username && !external.password && !external.hash);
        assert(!external.search || external.search === '?lang=eng');
        records.push({group:'sources',title,url});
        continue;
      }
      const original = '/nations/'+context.profileSlug+'/';
      const target = (aliases.get(original)||original)+'#'+sourceKey;
      assert(targets.has(target),'Missing source anchor '+target);
      add('sources',title,target);
    }
    records.sort((a,b)=>compare.compare(a.title,b.title) || (a.url < b.url ? -1 : a.url > b.url ? 1 : 0));
    function write(path,title,body) {
      assert(!urls.has(path),path);
      urls.add(path);
      files.set(path.slice(1)+'index.html',fixAccess(page(path,title,body),path));
    }
    const sections = [];
    for (const [group,heading] of Object.entries(groups)) {
      const rows = records.filter(r=>r.group===group);
      const base = index+group+'/';
      sections.push(link(base,heading)+' ('+rows.length+')');
      let body = '';
      if (group==='regions') {
        body += '<p>These links reproduce the regional lists beside the interactive map. A connection can be historical or current. Modern borders do not define Indigenous homelands.</p>'+
          '<p>'+link('/regions/','Browse by country')+' · '+link(catalog,'Regional connections in JSON')+'</p>'+
          '<table><caption>Regional directories and linked entries</caption><thead><tr><th scope="col">Region</th><th scope="col">Entries</th></tr></thead><tbody>'+
          rows.map(r=>'<tr><th scope="row">'+link(r.url,r.title)+'</th><td>'+r.links.length+'</td></tr>').join('')+'</tbody></table>';
      } else if (rows.length <= 120) {
        body = list(rows.map(r=>link(r.url,r.title)));
      } else {
        const size = group==='sources' ? 15 : 100;
        const chunks = [];
        for(let i=0;i<rows.length;i+=size) chunks.push(rows.slice(i,i+size));
        const path = i => base+(i+1)+'/';
        const ranges = [];
        const short = s => Array.from(s).slice(0,30).join('')+(s.length>30?'…':'');
        chunks.forEach((items,i)=>{
          const pos = 'Page '+(i+1)+' of '+chunks.length;
          const nav = '<nav aria-label="Index pages">'+
            [i>0 && link(path(i-1),'Previous page'),link(base,'All '+heading.toLowerCase()),
              i+1<chunks.length && link(path(i+1),'Next page')].filter(Boolean).join(' · ')+'</nav>';
          ranges.push(link(path(i),(i+1)+'. '+short(items[0].title)+' – '+short(items.at(-1).title)));
          write(path(i),heading+' · '+pos,nav+list(items.map(r=>link(r.url,r.title)))+nav);
        });
        if (group==='sources') body += '<p>Browse 15 titles per page. Follow each title to its citation and context, or directly to the publisher for general references.</p>';
        if (ranges.length <= 100) body += list(ranges);
        else {
          const segments = [];
          for (let i=0;i<ranges.length;i+=50) {
            const part = ranges.slice(i,i+50);
            const title = 'Pages '+(i+1)+'–'+(i+part.length)+' · '+short(chunks[i][0].title)+
              ' – '+short(chunks[i+part.length-1].at(-1).title);
            const range = base+'range-'+(i+1)+'/';
            segments.push(link(range,title));
            write(range,heading+' · '+title,link(base,'All title ranges')+list(part));
          }
          body += list(segments);
        }
      }
      write(base,heading,body);
    }
    write(index,'Atlas index','<p>Browse by collection or region. Each link opens a page you can read and cite without a search. Different collections can lead to the same record.</p>'+
      list(sections)+'<h2>For research and reuse</h2><p>'+link(catalog,'Download the public index (JSON)')+
      ' · '+link('/sitemap.xml','XML sitemap')+'</p><p>Each record includes its collection, title and URL. Resolve paths relative to '+origin+
      '/. Regional links follow the order of the regional lists. These are reading connections, not claims of identity, membership or jurisdiction. Consult the original sources for rights and context.</p>');
    files.set(catalog.slice(1),JSON.stringify({base:origin+'/',groups,records})+'\n');
    files.set('atlas-index/index.css',
      '.atlas-index{overflow-wrap:anywhere;padding-bottom:2rem}.atlas-index a{text-decoration:underline;text-underline-offset:.16em}'+
      '.atlas-index li{margin:.6em 0}.atlas-index table{width:100%;max-width:52em;text-align:left;border-collapse:collapse}'+
      '.atlas-index th,.atlas-index td{padding:.5em;border-bottom:1px solid currentColor}.atlas-index caption{text-align:left}'+
      '.atlas-index nav{margin:1em 0}a:focus-visible{outline:3px solid currentColor;outline-offset:3px}\n');
    const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
      [...urls].sort().map(path=>'<url><loc>'+escape(origin+path)+'</loc></url>').join('\n')+'\n</urlset>\n';
    assert(urls.size<=50000 && Buffer.byteLength(xml)<=52428800,'Split the sitemap before publishing');
    files.set('sitemap.xml',xml);
    return files;
  }
  return {collect,finish};
}
