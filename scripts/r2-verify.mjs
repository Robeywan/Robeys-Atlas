// Check the generated copy independently of the build. Optional public GETs use no credentials.
import {readFileSync as read, existsSync, statSync, readdirSync} from 'node:fs';
import {resolve, join} from 'node:path';
import {createHash} from 'node:crypto';
import {setTimeout as wait} from 'node:timers/promises';
import assert from 'node:assert/strict';
const [dest, mode] = process.argv.slice(2);
assert(dest, 'Usage: node scripts/r2-verify.mjs OUTPUT_DIR [--online]');
const root = resolve(dest);
const {summary, items, changed} = JSON.parse(read(join(root,'manifest.json'),'utf8'));
const lookup = new Map(items.map(m => [m.name,m]));
const sha = body => createHash('sha256').update(body).digest('hex');
const pages = join(root,'pages');
let n = 0, total = 0, links = 0, html = 0, references = 0;
function check(folder='') {
  for (const entry of readdirSync(join(pages,folder),{withFileTypes:true})) {
    const name = folder + entry.name;
    if (entry.isDirectory()) { check(name+'/'); continue; }
    assert(entry.isFile() && !lookup.has(name), name);
    n++;
    const file = join(pages,name);
    total += statSync(file).size;
    if (!/\.(?:html|js|css|json|webmanifest|svg)$/.test(name)) continue;
    const text = read(file,'utf8');
    if (name.endsWith('.json')) JSON.parse(text);
    const found = new Set();
    if (name.endsWith('.css')) {
      for(const [,path] of text.matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/g)) {
        if (/^(?:https?:|data:|#)/.test(path)) continue;
        const target = new URL(path,'https://preview.invalid/'+name).pathname.slice(1);
        assert(existsSync(join(pages,target)), 'Missing CSS resource '+target+' in '+name);
      }
    }
    for (const match of text.matchAll(/assets\/(?:profile-visuals\/|studies\/|historical-maps\/)?[\w.-]+\.(?:docx|png|jpe?g|webp)\b/gi)) {
      const m = lookup.get(match[0]);
      if (!m) continue;
      const end = match.index + match[0].length;
      assert(text.slice(end-m.url.length,end) === m.url, 'Unexpected local link in '+name+' for '+m.name);
      found.add(m.name);
      references++;
    }
    assert.deepEqual(found,new Set(changed[name]||[]),name);
    if (name.endsWith('.html')) {
      if (found.size) html++;
      for (const [,href] of text.matchAll(/\bhref="([^"]+\.docx)"/ig)) {
        assert(href.startsWith(summary.origin+'/preview/'), name + ' Word link');
        links++;
      }
    }
  }
}
check();
assert.equal(html,summary.changedHTML);
assert.equal(n,summary.pageFiles);
assert.equal(total,summary.after);
assert.equal(references,items.reduce((a,b)=>a+b.references,0));
assert(links>=summary.groups.studies.files);
assert.equal(lookup.size,items.length);
for (const m of items) {
  const asset = read(join(root,'objects',m.key));
  assert.equal(asset.length,m.bytes,m.name);
  assert.equal(sha(asset),m.sha256,m.name);
  assert(!existsSync(join(pages,m.name)),m.name);
  assert.equal(m.url,summary.origin+'/'+m.key);
}
console.log({files:n,total,html,references,wordLinks:links,objects:items.length});
if (mode === '--online') {
  const origin = new URL(summary.origin);
  assert(origin.protocol==='https:' && origin.hostname.endsWith('.r2.dev'));
  const failures = [];
  let cursor=0, done=0, halted=false;
  // Check documents and maps first. This is a rate-limited development hostname.
  const queue = items.toSorted((a,b)=>Number(a.group==='profiles')-Number(b.group==='profiles'));
  async function download() {
    while (!halted && cursor<queue.length) {
      const m = queue[cursor++];
      let error;
      for (let attempt=1;attempt<=3;attempt++) {
        try {
          const res=await fetch(m.url,{redirect:'error',signal:AbortSignal.timeout(30000),
            headers:{Origin:'http://127.0.0.1:4381'}});
          if (res.status===429) {halted=true;throw Error('Rate limited');}
          assert.equal(res.status,200);
          assert.equal(res.headers.get('content-type').split(';')[0],m.type);
          assert(['*','http://127.0.0.1:4381'].includes(res.headers.get('access-control-allow-origin')));
          const bytes = Buffer.from(await res.arrayBuffer());
          assert.equal(bytes.length,m.bytes);
          assert.equal(sha(bytes),m.sha256);
          error=null;
          break;
        } catch(e) {
          error=e.cause?.message||e.message;
          if (halted) break;
          if (attempt<3) await wait(2000*attempt);
        }
      }
      if (error) {
        failures.push(m.name);
        console.error(m.name,error);
        if (failures.length>=6) halted=true;
      } else if (++done%100===0 || done===summary.groups.maps.files+summary.groups.studies.files) {
        console.log('Verified',done, 'of',queue.length);
      }
      await wait(450);
    }
  }
  await Promise.all([download(),download()]);
  console.log({verified:done,failures:failures.length,expected:items.length});
  assert.equal(done,items.length,'Check transfer completion, headers, hashes and preview availability');
}
