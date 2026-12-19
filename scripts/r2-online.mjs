// Read only. Check each selected object through the same public URL a visitor uses.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { setTimeout as wait } from 'node:timers/promises';
import assert from 'node:assert/strict';

const rows = JSON.parse(readFileSync(process.argv[2], 'utf8'));
assert(Array.isArray(rows) && rows.length);
let cursor = 0, complete = 0, bytes = 0, stopped = false;
const failed = [];

async function verify() {
  while (!stopped && cursor < rows.length) {
    const item = rows[cursor++];
    assert(/^assets\/(?:(?:profile-visuals|historical-maps)\/[\w-][\w.-]*\.jpe?g|indigenous-american-nations-16th-century-2024\.jpg)$/.test(item.name));
    assert(/^[a-f0-9]{64}$/.test(item.sha256));
    assert.equal(item.key, 'preview/' + item.sha256.slice(0,16) + '/assets/profile-visuals/' + item.name.split('/').pop());
    const url = new URL(item.url);
    assert.equal(url.origin, 'https://media.robeys-atlas.workers.dev');
    assert.equal(url.pathname, '/photos/' + item.sha256.slice(0,16) + '/' + item.name.split('/').pop());
    let error;
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(30000),
          headers: { Origin: 'https://indigenousnorthamerica.org' } });
        if (response.status === 429) stopped = true;
        assert.equal(response.status, 200);
        assert.equal(response.headers.get('content-type'), 'image/jpeg');
        assert.equal(response.headers.get('access-control-allow-origin'), '*');
        assert.match(response.headers.get('cache-control'), /immutable/);
        const body = Buffer.from(await response.arrayBuffer());
        assert.equal(body.length, item.bytes);
        assert.equal(createHash('sha256').update(body).digest('hex'), item.sha256);
        assert.equal(body.readUInt16BE(0), 0xffd8);
        bytes += body.length;
        error = undefined;
        break;
      } catch (e) {
        error = e.cause?.message || e.message;
        if (stopped) break;
        if (attempt < 3) await wait(attempt * 1200);
      }
    }
    if (error) {
      console.error(item.name, error);
      failed.push(item.name);
      if (failed.length >= 5) stopped = true;
    } else if (++complete % 200 === 0) console.log('Verified', complete, 'of', rows.length);
    await wait(120);
  }
}
await Promise.all(Array.from({length: 6}, verify));
console.log({ complete, bytes, expected: rows.length, failed });
assert.equal(complete, rows.length);

// Only update the local publication list after the whole batch is reachable.
if (process.argv.includes('--record')) {
  const list = new URL('r2-verified.sha256', import.meta.url);
  const known = new Map(readFileSync(list, 'utf8').trim().split(/\r?\n/).filter(Boolean).map(line => {
    const [digest, name] = line.split('  ');
    return [name, digest];
  }));
  for (const {name, sha256} of rows) {
    const original = readFileSync(new URL('../dist/' + name, import.meta.url));
    assert.equal(createHash('sha256').update(original).digest('hex'), sha256, name);
    known.set(name, sha256);
  }
  const sorted = [...known.keys()].sort().map(name => known.get(name) + '  ' + name);
  writeFileSync(list, sorted.join('\n') + '\n');
}
