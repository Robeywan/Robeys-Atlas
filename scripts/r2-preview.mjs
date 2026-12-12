// Build a static site and a public-only R2 upload tree. Production dist stays intact.
import {readFileSync as read, writeFileSync as write, mkdirSync as mkdir, readdirSync, statSync, copyFileSync, existsSync} from 'node:fs';
import {resolve, dirname, sep, extname, relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const project = fileURLToPath(new URL('../', import.meta.url));
const input = resolve(project, 'dist');
const [destination, publicBase] = process.argv.slice(2);
assert(destination && publicBase, 'Usage: node scripts/r2-preview.mjs EMPTY_OUTPUT_DIR PUBLIC_OBJECT_ORIGIN');
const url = new URL(publicBase);
assert(url.pathname === '/' && !url.username && !url.password && !url.search && !url.hash);
assert((url.protocol === 'https:' && url.hostname.endsWith('.r2.dev')) ||
  (url.protocol === 'http:' && url.hostname === '127.0.0.1'), 'Use a preview origin');
const output = resolve(destination);
assert(!output.startsWith(input + sep) && output !== input && !existsSync(output), 'Use a new directory outside dist');
const json = name => JSON.parse(read(resolve(input, name), 'utf8'));
const cards = new Set(json('data/directory-card-designs.json').designs.map(v => v.image));
const profiles = new Set(json('data/profile-visual-assets.json').images.map(v => v.asset));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const media = new Map();
const changed = {};
const files = [];
function walk(dir) {
  for (const f of readdirSync(dir, {withFileTypes:true})) {
    const src = resolve(dir, f.name);
    if (f.isDirectory()) walk(src);
    else {
      assert(f.isFile(), 'Expected a regular published file: ' + src);
      const name = relative(input, src).split(sep).join('/');
      files.push({src, name, bytes: statSync(src).size});
    }
  }
}
walk(input);
function classify(name) {
  if (/^assets\/profile-visuals\/[\w.-]+\.jpe?g$/i.test(name) && profiles.has(name) && !cards.has(name)) return 'profiles';
  if (/^assets\/historical-maps\/[\w.-]+\.(png|jpe?g)$/i.test(name) ||
    name === 'assets/indigenous-american-nations-16th-century-2024.jpg') return 'maps';
  if (/^assets\/studies\/[\w.-]+\.docx$/i.test(name)) return 'studies';
}
const types = {'.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png',
  '.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document'};
const dirs = new Set();
function pathFor(name) {
  const dst = resolve(output,name);
  if (!dirs.has(dirname(dst))) {
    mkdir(dirname(dst), {recursive:true});
    dirs.add(dirname(dst));
  }
  return dst;
}
for (const {src,name,bytes} of files) {
  const group = classify(name);
  if (!group) continue;
  assert(!cards.has(name), 'Keep directory artwork on Pages');
  const sha256 = digest(read(src));
  const key = 'preview/' + sha256.slice(0,16) + '/' + name;
  const item = {name, group, key, bytes, sha256, type: types[extname(name).toLowerCase()],
    url: url.origin + '/' + key, references: 0, pages: 0};
  media.set(name, item);
  copyFileSync(src,pathFor('objects/' + key));
}
assert(media.size > 0);
const localAsset = /(["';(])(?:\.\.\/|\.\/|\/)*(assets\/[\w./-]+\.(?:jpe?g|png|docx))(?=["'\\&)?#])/gi;
let before = 0, after = 0;
for (const {src,name,bytes} of files) {
  before += bytes;
  if (media.has(name)) continue;
  const dst = pathFor('pages/' + name);
  if (/\.(html|js|json|css|webmanifest|svg)$/.test(name)) {
    const source = read(src,'utf8');
    const hits = new Set();
    // Stylesheets in assets/ can also address a photo relative to the CSS file itself.
    const withinAssets = name.startsWith('assets/') && name.endsWith('.css');
    const pattern = withinAssets ? /(["';(])(?:\.\.\/|\.\/|\/)*((?:assets\/|profile-visuals\/)[\w./-]+\.(?:jpe?g|png|docx))(?=["'\\&)?#])/gi : localAsset;
    const updated = source.replace(pattern, (match,delimiter,asset)=>{
      if (withinAssets && asset.startsWith('profile-visuals/')) asset = 'assets/'+asset;
      const image = media.get(asset);
      if (!image) return match;
      hits.add(asset);
      image.references++;
      return delimiter + image.url;
    });
    if (hits.size) {
      if (name.endsWith('.html')) for (const key of hits) media.get(key).pages++;
      if (name.endsWith('.json')) JSON.parse(updated);
      changed[name] = [...hits];
      write(dst,updated);
      after += Buffer.byteLength(updated);
      continue;
    }
  }
  copyFileSync(src,dst);
  after += bytes;
}
const groups = {};
for (const m of media.values()) {
  assert(m.pages > 0, 'No published page refers to ' + m.name);
  const group = groups[m.group] ||= {files:0, bytes:0};
  group.files++;
  group.bytes += m.bytes;
}
const summary = {origin:url.origin, before, after, saved:before-after, headroom:1000000000-after,
  inputFiles:files.length, pageFiles:files.length-media.size, objects:media.size, groups,
  changedHTML:Object.keys(changed).filter(s=>s.endsWith('.html')).length};
write(pathFor('manifest.json'), JSON.stringify({summary,items:[...media.values()],changed},null,2)+'\n');
console.log(JSON.stringify(summary,null,2));
