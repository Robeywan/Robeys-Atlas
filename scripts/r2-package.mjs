import { lighterHome, tagRegion } from './lighter-home.mjs';
import { categorizeMapRows } from './region-return.mjs';
// Produce an isolated Pages artifact from the complete, recoverable dist/ tree.
import assert from 'node:assert/strict';
import { treatyCatalog } from './treaty-search.mjs';
import { regionalReturns, regionalProfileCategories } from './region-return.mjs';
import { generateTimeline } from '../timeline/build.mjs';
import { refreshNavigation } from '../site-navigation.mjs';
import { enhance, inventory, origin as site } from './public-access.mjs';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { addOriginals, mediaName, previewBytes, publishMedia } from './r2-media.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const input = resolve(here, '../dist');
const origin = 'https://media.robeys-atlas.workers.dev';
const dest = resolve(process.argv[2] || '');
assert(process.argv[2] && !existsSync(dest) && dest !== input && !dest.startsWith(input + sep),
  'Choose a new directory outside dist/');
const local = process.argv.includes('--local');
const pages = join(dest, 'pages');
const text = name => readFileSync(join(input, name), 'utf8');
const images = JSON.parse(text('data/profile-visual-assets.json')).images;
const cards = new Set(JSON.parse(text('data/directory-card-designs.json')).designs.map(v => v.image));
const verified = new Map();
for (const line of readFileSync(join(here, 'r2-verified.sha256'), 'utf8').trim().split(/\r?\n/)) {
  if (!line) continue;
  const m = /^([a-f0-9]{64})  (assets\/[\w./-]+)$/.exec(line);
  assert(m && mediaName.test(m[2]) && !verified.has(m[2]), 'Invalid or duplicate image in r2-verified.sha256');
  verified.set(m[2], m[1]);
}

// A new or changed photograph stays local until it has passed an end-to-end GET.
const moved = new Map(), pending = [];
const seen = new Set();
for (const {asset: name, cardAsset: card} of images) {
  if (local || seen.has(name) || cards.has(name)) continue;
  if (!/^assets\/profile-visuals\/[\w-][\w.-]*\.jpe?g$/.test(name)) continue;
  if (!card || card !== name.replace(/\.jpe?g$/, '-card.jpg') || !existsSync(join(input, card))) continue;
  seen.add(name);
  const data = readFileSync(join(input, name));
  const sha256 = createHash('sha256').update(data).digest('hex');
  const prefix = sha256.slice(0,16);
  const key = 'preview/' + prefix + '/' + name;
  const url = origin + '/photos/' + prefix + '/' + name.split('/').pop();
  const row = {name, sha256, bytes: data.length, key, url, card};
  if (verified.get(name) === sha256) moved.set(name, row);
  else pending.push(row);
}
for (const {card} of moved.values()) assert(!moved.has(card), card);
if(!local)addOriginals(input,origin,verified,moved,pending);
const originals=new Map([...moved].filter(([name,row])=>name===row.card));
for(const row of moved.values())assert(!originals.has(row.card)||row.card===row.name,row.name);
const historicalPreviews=new Map(JSON.parse(text('data/historical-maps.json')).maps.flatMap(map=>{
  const row=moved.get(map.preview?.path);
  return row&&row.card!==row.name?[[row.name,row]]:[];
}));
const fallback = readFileSync(join(here, 'r2-fallback.js'), 'utf8');
const assetPattern = /(^|["';(])((?:https:\/\/indigenousnorthamerica\.org\/|(?:\.\.\/|\.\/|\/)*))((?:assets\/)?profile-visuals\/[\w.-]+\.jpe?g)(?=["'\\&)?#])/gi;
const changed = {};
let before = 0, after = 0, files = 0;

function rewrite(name, source) {
  if (local) return source;
  if (name === 'pwa-install.js') {
    const current = 'img => img.currentSrc || img.src';
    assert(source.includes(current), 'Check offline image collection before packaging');
    const patched = source.replace(current, 'img => img.dataset.atlasPreview || img.currentSrc || img.src');
    return fallback + '\n' + patched;
  }
  if (name === 'sw.js') {
    // Refresh the installed shell without invalidating saved pages or saved entries.
    const shellVersion = /('shell-v[0-9]+)'/;
    assert(shellVersion.test(source), 'Missing service worker shell version');
    return source.replace(shellVersion, "$1-r2'");
  }
  if (!source.includes('profile-visuals/')&&!source.includes('historical-maps/')&&!source.includes('assets/famous-people/')&&
    !source.includes('indigenous-american-nations-16th-century-2024.jpg')) return source;
  const hits = new Set();
  const directPreviews = new Set();
  if(name==='data/historical-maps.json'){
    const catalog=JSON.parse(source);
    for(const map of catalog.maps){
      const preview=map.preview;
      const row=historicalPreviews.get(preview?.path);
      if(!row)continue;
      const meta=images.find(image=>image.asset===row.name).derivatives.cardAsset;
      hits.add(row.name);
      Object.assign(preview,{path:row.card,width:meta.width,height:meta.height,sha256:meta.sha256,
        original:{url:row.url,width:preview.width,height:preview.height,sha256:row.sha256,changes:preview.changes},
        changes:'Reduced, uncropped web preview. The original is linked separately.'});
    }
    source=JSON.stringify(catalog,null,2)+'\n';
  }
  const html = name.endsWith('.html');
  const updated = source.replace(assetPattern, (whole, quote, base, relative, offset) => {
    const path = relative.startsWith('assets/') ? relative : 'assets/' + relative;
    const item = moved.get(path);
    if (!item || item.card===path) return whole;
    const prev = source.slice(Math.max(0, offset-70), offset);
    if (name === 'assets/homepage-map-readability.css' || prev.endsWith('--profile-photo:url(&quot')) {
      return quote + base + (relative.startsWith('assets/') ? item.card : item.card.slice(7));
    }
    // Keep HTML gallery previews on Pages while sending the full-size links to R2.
    if (name === 'historical-maps/index.html' && quote === '"') {
      if (prev.endsWith('src=')) return quote + base + item.card;
      if (prev.endsWith('href=')) {
        hits.add(path);
        return quote + item.url + '" data-atlas-preview="/' + item.card;
      }
    }
    hits.add(path);
    if (html && prev.endsWith('src=') && quote === '"') {
      assert(source.includes('pwa-install.js'), name);
      directPreviews.add('/' + item.card);
      return quote + item.url + '" data-atlas-preview="/' + item.card;
    }
    return quote + item.url;
  });
  // Full-size images have a readable local link even with scripts disabled.
  // If the image is linked, put the preview link outside that anchor.
  const accessible=directPreviews.size ? updated.replace(
    /<img\b[^>]*?data-atlas-preview="(\/assets\/profile-visuals\/[\w.-]+\.jpe?g)"[^>]*>(?:\s*<\/(?:a|button)>)?/gi,
    (tag, preview) => directPreviews.has(preview)
      ? tag + '<noscript><a href="'+preview+'">View the local image preview</a></noscript>'
      : tag
  ) : updated;
  const result=publishMedia(name,accessible,originals,hits);
  if (hits.size) changed[name] = [...hits];
  return result;
}

const access = inventory();
const addRegionalReturns = regionalReturns(text('index.html'));
const profileCategories = regionalProfileCategories(JSON.parse(text('data/profiles.json')));
const timeline = generateTimeline(undefined,new Map([...moved.values()].map(row=>[row.card,row])));
function walk(folder = '') {
  for (const entry of readdirSync(join(input, folder), {withFileTypes: true})) {
    const name = folder + entry.name;
    if(name==='treaties/search.json')continue;
    if(name==='timeline' && entry.isDirectory())continue; // Rebuilt from current records below.
    if (entry.isDirectory()) { walk(name + '/'); continue; }
    assert(entry.isFile(), 'Unexpected entry ' + name);
    const src = join(input, name), out = join(pages, name);
    const n = statSync(src).size;
    before += n;
    if (moved.has(name)) {
      if(originals.has(name)){
        const thumb=previewBytes(moved.get(name));
        assert(thumb.length<n,name);
        mkdirSync(dirname(out),{recursive:true});
        writeFileSync(out,thumb);
        after+=thumb.length;
        files++;
      }
      continue;
    }
    mkdirSync(dirname(out), {recursive: true});
    if (name.endsWith('.html') || (!local && /\.(json|js|css|svg|webmanifest)$/.test(name))) {
      const source = text(name);
      const html = name.endsWith('.html');
      let content = rewrite(name, html ? addRegionalReturns(enhance(timeline.connect(refreshNavigation(source, name), name), name), name, profileCategories) : source);
      if(name==='index.html')content=lighterHome(content);
      if(name.startsWith('regions/')&&html)content=tagRegion(content,name,profileCategories,categorizeMapRows);
      if (html) access.collect(name, content);
      writeFileSync(out, content);
      after += Buffer.byteLength(content);
    } else {
      copyFileSync(src, out);
      after += n;
    }
    files++;
  }
}
walk();
for (const [name,raw] of timeline.files) {
  const html = name.endsWith('.html');
  const content = html ? addRegionalReturns(enhance(raw,name),name) : raw;
  if (html) access.collect(name,content);
  mkdirSync(dirname(join(pages,name)),{recursive:true});
  writeFileSync(join(pages,name),content,{flag:'wx'});
  after += Buffer.byteLength(content);
  files++;
}
const generated = access.finish(JSON.parse(text('data/sources.json')));
generated.set('treaties/search.json',treatyCatalog(text('treaties/guides.json')));
if (!existsSync(join(input,'robots.txt'))) generated.set('robots.txt', 'Sitemap: '+site+'/sitemap.xml\n');
for (const [name,content] of generated) {
  const target = join(pages,name);
  mkdirSync(dirname(target), {recursive:true});
  writeFileSync(target,content,{flag:'wx'});
  files++;
  after += Buffer.byteLength(content);
}
const items = [...moved.values()];
const summary = {origin, local, before, after, headroom: 1_000_000_000 - after, saved: before - after,
  files, objects: items.length, mediaBytes: items.reduce((n,x) => n+x.bytes, 0),
  scaledPreviews: originals.size,
  changedHTML: Object.keys(changed).filter(s => s.endsWith('.html')).length, pending: pending.length};
for (const [file, data] of Object.entries({summary, items, pending, changed})) {
  writeFileSync(join(dest, file+'.json'), JSON.stringify(data, null, 2)+'\n');
}
console.log(summary);
if (pending.length) console.log('New photos retained on Pages. See pending.json for the next upload.');
assert(summary.headroom >= 0, 'The selected output exceeds the Pages budget');
