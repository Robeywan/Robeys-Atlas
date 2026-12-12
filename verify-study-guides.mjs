import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const read = file => fs.readFileSync(file,'utf8');
const data = file => JSON.parse(read(file));
const source = data('data/study-lessons.json');
const catalogue = data('data/owner-reading-leads.json').documents;
const originals = data('data/owner-studies.json');
const extended = data('data/study-readings.json');
const special = ['haudenosaunee','thanksgiving'].map(n=>data('data/'+n+'-study.json'));
const list = read('dist/study-guides/index.html');
const { guides } = data('dist/study-guides/guides.json');
const schema = html => JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
const unescape = val => val.replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>');
const paths = new Set(), images = new Set(), sources = new Set();
let studies=0, citations=0, tables=0, profiles=0;
const base = 'https://indigenousnorthamerica.org/';
function publicFile(url) {
  const u = new URL(url,base);
  assert.equal(u.origin,new URL(base).origin);
  return 'dist'+decodeURIComponent(u.pathname)+(u.pathname.endsWith('/')?'index.html':'');
}
function checkHTML(html,url) {
  assert(!/\bdownload\b[^<>]*\bword\b|\.docx?\b|<a\b[^>]*\sdownload\b/i.test(html),url);
  assert(html.includes('href="'+url+'"') && schema(html).url===url);
  const main = html.match(/<main\b[^>]*>([^]*?)<\/main>/)[1];
  const ids = [...main.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  const anchors = new Set(ids);
  assert.equal(anchors.size,ids.length,'Duplicate id on '+url);
  const links = new Set();
  for (const [,raw] of main.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const value = unescape(raw);
    const target = new URL(value,url);
    assert(/^https?:$/.test(target.protocol));
    if (target.origin===new URL(base).origin) {
      assert(fs.existsSync(publicFile(target.href)),target.href);
      if (value.startsWith('#')) assert(anchors.has(value.slice(1)),url+value);
      if (value.includes('study-guides/#')) assert(list.includes('id="'+target.hash.slice(1)+'"'),value);
    }
    links.add(value);
  }
  return links;
}

assert.equal(guides.length,source.guides.length);
assert.equal(list,read('dist/reading-leads/index.html'));
assert.equal(schema(list).mainEntity.numberOfItems,guides.length);
assert.equal((list.match(/data-study-entry /g)||[]).length,guides.length);
const index=checkHTML(list,base+'study-guides/');
for (const g of guides) {
  assert(!paths.has(g.url));
  paths.add(g.url);
  const src=source.guides.find(d=>d.title===g.title);
  assert(src && list.includes('id="'+src.key+'"'));
  assert(index.has('..'+new URL(g.url).pathname));
  const html=read(publicFile(g.url)), json=schema(html), links=checkHTML(html,g.url);
  assert.equal(json['@type'],'LearningResource');
  assert.equal(json.name,g.title);
  assert.equal(json.image.contentUrl,g.image.url);
  assert(fs.statSync(publicFile(g.image.url)).size>0);
  assert(g.image.caption && g.image.alt && g.image.credit && g.image.rights);
  assert(links.has(g.image.source) && links.has(g.image.rightsUrl));
  images.add(g.image.url);
  assert(g.question && unescape(html).includes(g.question));
  assert.deepEqual(src.reading,g.reading);
  assert.equal(g.reading.length,json.citation.length);
  assert(new Set(g.reading.map(p=>p.url)).size>=2);
  for (const [i,p] of g.reading.entries()) {
    assert(json.text.includes(p.text) && unescape(html).includes(p.text));
    assert.equal(json.citation[i].url,p.url);
    assert(!source.warnings[p.url] && links.has(p.url),p.url);
    assert(links.has('#reading-'+(i+1)) && links.has('#passage-'+(i+1)));
    citations++;
  }
  const doc = catalogue.find(d=>d.key===src.key);
  const study = special.find(d=>d.key===src.key);
  for (const item of [...(doc?.links||[]),...(src.references||[]),...(study?.sources||[])]) {
    assert(links.has(item.url),g.title+' missing '+item.url);
    const alternative=source.readingOptions?.[item.url];
    if (alternative) assert(links.has(alternative.url) && !source.warnings[alternative.url],alternative.url);
    sources.add(item.url);
  }
  for(const p of Object.values(study?.artwork||{})) assert(links.has('../../'+p.asset),p.asset);
  const blocks = originals.find(d=>d.key===src.key)?.blocks || extended[src.key] || [];
  if (blocks.length || study) {
    assert(html.includes('id="extended-reading"'));
    studies++;
  }
  const total=blocks.filter(b=>b.type==='table').length;
  assert.equal((html.match(/<table>/g)||[]).length,total);
  tables+=total;
}
assert.equal(paths.size,fs.readdirSync('dist/studies',{withFileTypes:true}).filter(p=>p.isDirectory()).length);
assert(!fs.readdirSync('dist/assets/studies',{recursive:true}).some(n=>/\.docx?$/i.test(n)));
for (const dir of fs.readdirSync('dist/nations')) {
  const file=path.join('dist/nations',dir,'index.html');
  if (!fs.existsSync(file)) continue;
  const html=read(file);
  assert(!/assets\/studies\/[^"']*\.docx|download Word \(\.docx\)/i.test(html),dir);
  const routes=[...html.matchAll(/href="\.\.\/\.\.\/(studies\/[^"]+\/)"/g)];
  for(const [,route] of routes)assert(paths.has(base+route),dir+' '+route);
  if(routes.length)profiles++;
}
console.log({guides:paths.size,studies,tables,citations,distinctLeadImages:images.size,originalReferences:sources.size,linkedProfiles:profiles});
