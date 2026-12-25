import { lighterHome, tagRegion, verifyHome } from './lighter-home.mjs';
import { categorizeMapRows } from './region-return.mjs';
import { verifyDeliveryCards } from './verify-delivery-cards.mjs';
// Validate the actual Pages folder, including embedded data, CSS and offline backups.
import assert from 'node:assert/strict';
import { treatyCatalog, checkTreatyListing } from './treaty-search.mjs';
import { regionalReturns, regionalProfileCategories } from './region-return.mjs';
import { verifyMapTabs,verifyRegionalStudyGuides } from './verify-map-tabs.mjs';
import { generateTimeline } from '../timeline/build.mjs';
import { checkAlignment } from '../timeline/check-alignment.mjs';
import { verifyTimeline } from '../timeline/verify.mjs';
import { refreshNavigation } from '../site-navigation.mjs';
import { enhance } from './public-access.mjs';
import { accessibilityChecks } from './verify-public-access.mjs';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { readPreviews, previewBytes, mediaName } from './r2-media.mjs';

assert(process.argv[2], 'Pass the package output directory');
const root = resolve(process.argv[2]);
const pages = join(root, 'pages');
const original = fileURLToPath(new URL('../dist/', import.meta.url));
const load = name => JSON.parse(readFileSync(join(root, name + '.json'), 'utf8'));
const info = load('summary'), items = load('items'), changes = load('changed');
const moved = new Map(items.map(m => [m.name, m]));
const urls = new Map(items.map(m => [m.url, m]));
const seen = new Set(), files = new Set();
const access = accessibilityChecks(pages);
const home = readFileSync(join(original,'index.html'),'utf8');
const addRegionalReturns = regionalReturns(home);
const profileCategories = regionalProfileCategories(JSON.parse(readFileSync(join(original,'data/profiles.json'),'utf8')));
const publishedHome=readFileSync(join(pages,'index.html'),'utf8');
const previews=readPreviews();
const originals=new Map(items.filter(m=>m.name===m.card).map(m=>[m.name,m]));
assert.equal(info.scaledPreviews,originals.size);
const mediaByPreview = new Map([...moved.values()].map(row=>[row.card,row]));
const timeline = generateTimeline(undefined,mediaByPreview);
const fullHome=addRegionalReturns(enhance(timeline.connect(refreshNavigation(home,'index.html'),'index.html'),'index.html'),'index.html',profileCategories);
const reconstructed=verifyHome(fullHome,publishedHome,name=>readFileSync(join(pages,name),'utf8'));
const mapTabs = verifyMapTabs(home,reconstructed);
console.log({tabbedRegions:Object.keys(mapTabs).length,regionalResults:Object.values(mapTabs).reduce((sum,count)=>sum+count,0)});
console.log(verifyRegionalStudyGuides(pages,reconstructed));
let bytes = 0, pictures = 0, refs = 0;
assert.equal(moved.size, info.objects);
assert.equal(urls.size, items.length);
assert(info.local ? !items.length : items.length > 0);
for (const m of items) {
  assert(mediaName.test(m.name));
  const source = readFileSync(join(original, m.name));
  assert.equal(source.length, m.bytes);
  assert.equal(createHash('sha256').update(source).digest('hex'), m.sha256);
  assert.equal(m.url, info.origin + '/photos/' + m.sha256.slice(0,16) + '/' + m.name.split('/').pop());
  assert.equal(m.key,'preview/'+m.sha256.slice(0,16)+'/assets/profile-visuals/'+m.name.split('/').pop());
  if(originals.has(m.name)){
    const meta=previews.get(m.name);
    assert(meta && meta.original===m.sha256 && meta.preview===m.preview && meta.width===m.width && meta.height===m.height,m.name);
    const bytes=readFileSync(join(pages,m.name));
    assert(bytes.length<source.length && bytes.equals(previewBytes(meta)),m.name);
  }else assert(!existsSync(join(pages, m.name)));
  assert(statSync(join(pages, m.card)).size > 0, m.card);
}
function check(folder = '') {
  for (const f of readdirSync(join(pages, folder), {withFileTypes: true})) {
    const name = folder + f.name;
    if (f.isDirectory()) { check(name + '/'); continue; }
    assert(f.isFile() && (!moved.has(name)||originals.has(name)), name);
    const file = join(pages, name);
    files.add(name);
    bytes += statSync(file).size;
    const generated = name.startsWith('atlas-index/') || name==='sitemap.xml' || name==='robots.txt';
    if (name.endsWith('.html')) {
      const page=readFileSync(file,'utf8');
      access.check(name,page);
      checkTreatyListing(name,page);
    }
    if(name==='treaties/search.json')continue;
    if (generated && info.local) continue;
    if (name.startsWith('timeline/')) {
      const content = timeline.files.get(name);
      assert(content && readFileSync(file).equals(Buffer.from(name.endsWith('.html') ? addRegionalReturns(enhance(content,name),name) : content)),name);
      continue;
    }
    if (info.local) {
      const source = readFileSync(join(original, name));
      let expected = name.endsWith('.html') ? Buffer.from(addRegionalReturns(enhance(timeline.connect(refreshNavigation(source.toString('utf8'), name),name),name),name,profileCategories)) : source;
      if(name==='index.html')expected=Buffer.from(lighterHome(expected.toString('utf8')));
      if(name.startsWith('regions/')&&name.endsWith('.html'))expected=Buffer.from(tagRegion(expected.toString('utf8'),name,profileCategories,categorizeMapRows));
      assert(readFileSync(file).equals(expected), name);
      continue;
    }
    if (!/\.(?:html|css|js|json|svg|webmanifest)$/.test(name)) continue;
    const text = readFileSync(file, 'utf8');
    if (name.endsWith('.json')) JSON.parse(text);
    for (const [,path] of text.matchAll(/(?:assets\/)?(profile-visuals\/[\w.-]+\.jpe?g)\b/gi)) {
      assert(!moved.has('assets/' + path)||originals.has('assets/' + path), 'Local reference to moved image ' + path + ' in ' + name);
    }
    const used = new Set();
    for (const match of text.matchAll(/https:\/\/media\.robeys-atlas\.workers\.dev\/photos\/[a-f0-9]+\/[\w.-]+/g)) {
      const image = urls.get(match[0]);
      assert(image, 'Unexpected URL in ' + name + ' ' + match[0]);
      used.add(image.name);
      if (name.endsWith('.html')) seen.add(image.name);
      refs++;
    }
    assert.deepEqual(used, new Set(changes[name] || []), name);
    if (name.endsWith('.html')) {
      for(const [,href,attrs] of text.matchAll(/<a\b[^>]*?\bhref="([^"]+)"([^>]*)>/gi)){
        const image=urls.get(href);
        if(image && originals.has(image.name))assert(attrs.includes('data-atlas-preview="/'+image.card+'"'),name+' '+href);
      }
      if(/^nations\//.test(name))for(const [,path] of text.matchAll(/<figure\b[^>]*profile-reading-image[^>]*>\s*<img src="(?:\.\.\/)*(assets\/profile-visuals\/[\w.-]+\.jpe?g)"/gi))
        assert(!originals.has(path),'Full photo missing '+name+' '+path);
      for (const [,json] of text.matchAll(/<script type="application\/ld\+json">([^]*?)<\/script>/gi)) JSON.parse(json);
      for (const [,src, attrs] of text.matchAll(/<img\b[^>]*?\bsrc="([^"]+)"([^>]*)>/gi)) {
        if (!src.startsWith(info.origin)) continue;
        assert(attrs.includes('data-atlas-preview="/' + urls.get(src).card + '"'), name);
        assert(text.includes('<noscript><a href="/'+urls.get(src).card+'">'),name+' missing no-script image preview');
        pictures++;
      }
    }
    if (name.endsWith('.css')) {
      for (const [,path] of text.matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/g)) {
        if (/^(?:https?:|data:|#)/.test(path)) continue;
        const target = new URL(path, 'https://preview.invalid/' + name).pathname.slice(1);
        assert(existsSync(join(pages, target)), 'Missing CSS file ' + target + ' in ' + name);
      }
    }
  }
}
check();
assert.equal(readFileSync(join(pages,'treaties/search.json'),'utf8'),treatyCatalog(readFileSync(join(pages,'treaties/guides.json'),'utf8')));
access.finish();
verifyTimeline(timeline,pages,mediaByPreview);
await checkAlignment(pages);
const cards = JSON.parse(readFileSync(join(pages, 'data/directory-card-designs.json'))).designs;
for (const {image} of cards) if (image?.startsWith('assets/')) assert(files.has(image), image);
assert.equal(files.size, info.files);
assert.equal(bytes, info.after);
assert.equal(seen.size, moved.size, 'Every remote image must have a published page');
console.log(verifyDeliveryCards(pages));
assert.equal(info.headroom, 1_000_000_000 - bytes);
assert(info.headroom >= 0);
console.log({ pagesBytes: bytes, files: files.size, photos: moved.size, pictureBackups: pictures, remoteReferences: refs });
