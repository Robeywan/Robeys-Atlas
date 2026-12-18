// Produce an isolated Pages artifact from the complete, recoverable dist/ tree.
import assert from 'node:assert/strict';
import { treatyCatalog } from './treaty-search.mjs';
import { generateTimeline } from '../timeline/build.mjs';
import { refreshNavigation } from '../site-navigation.mjs';
import { enhance, inventory, origin as site } from './public-access.mjs';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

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
  const m = /^([a-f0-9]{64})  (assets\/profile-visuals\/[\w.-]+\.jpe?g)$/.exec(line);
  assert(m && !verified.has(m[2]), 'Invalid or duplicate image in r2-verified.sha256');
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
    assert(source.includes("'shell-v4'"));
    return source.replace("'shell-v4'", "'shell-v4-r2'");
  }
  if (!source.includes('profile-visuals/')) return source;
  const hits = new Set();
  const html = name.endsWith('.html');
  const updated = source.replace(assetPattern, (whole, quote, base, relative, offset) => {
    const path = relative.startsWith('assets/') ? relative : 'assets/' + relative;
    const item = moved.get(path);
    if (!item) return whole;
    const prev = source.slice(Math.max(0, offset-70), offset);
    if (name === 'assets/homepage-map-readability.css' || prev.endsWith('--profile-photo:url(&quot')) {
      return quote + base + (relative.startsWith('assets/') ? item.card : item.card.slice(7));
    }
    hits.add(path);
    if (html && prev.endsWith('src=') && quote === '"') {
      assert(source.includes('pwa-install.js'), name);
      return quote + item.url + '" data-atlas-preview="/' + item.card;
    }
    return quote + item.url;
  });
  if (hits.size) changed[name] = [...hits];
  return updated;
}

const access = inventory();
const timeline = generateTimeline();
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
    if (moved.has(name)) continue;
    mkdirSync(dirname(out), {recursive: true});
    if (name.endsWith('.html') || (!local && /\.(json|js|css|svg|webmanifest)$/.test(name))) {
      const source = text(name);
      const html = name.endsWith('.html');
      const content = rewrite(name, html ? enhance(timeline.connect(refreshNavigation(source, name), name), name) : source);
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
  const content = html ? enhance(raw,name) : raw;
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
  changedHTML: Object.keys(changed).filter(s => s.endsWith('.html')).length, pending: pending.length};
for (const [file, data] of Object.entries({summary, items, pending, changed})) {
  writeFileSync(join(dest, file+'.json'), JSON.stringify(data, null, 2)+'\n');
}
console.log(summary);
if (pending.length) console.log('New photos retained on Pages. See pending.json for the next upload.');
assert(summary.headroom >= 0, 'The selected output exceeds the Pages budget');
