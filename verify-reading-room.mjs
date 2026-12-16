import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';

const read = path => readFileSync(new URL('dist/' + path, import.meta.url), 'utf8');
const json = path => JSON.parse(read(path));
const catalogue = json('data/sources.json');
const html = read('sources/index.html');
const version = html.match(/data-catalogue-version="([0-9a-f]+)"/)?.[1];
const index = json('data/reading-room/search.json');
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

assert(version && html.includes('data-page-size="15"'));
assert.equal(index.version, version);
assert.equal(index.rows.length, catalogue.length);
assert.equal((html.match(/\bdata-source-card\b/g) || []).length, 15);
assert((html.match(/\bdata-source-step="1"/g) || []).length > 0);
assert(html.includes('href="../data/sources.json"'));

const directory = new URL('dist/data/reading-room/', import.meta.url);
const files = readdirSync(directory).filter(name => /^cards-\d+\.json$/.test(name));
const declaredBatchSize = Number(html.match(/data-batch-size="(\d+)"/)?.[1]);
assert.equal(files.length, Math.ceil(catalogue.length / declaredBatchSize));

let position = 0;
for (let batch = 0; batch < files.length; batch++) {
  const data = json('data/reading-room/cards-' + batch + '.json');
  assert.equal(data.version, version);
  assert.equal(data.cards.length, Math.min(declaredBatchSize, catalogue.length - position));
  for (const card of data.cards) {
    const source = catalogue[position];
    assert(card.includes(`id="source-${position + 1}"`));
    assert(card.includes(`data-source-key="${source.sourceKey}"`));
    assert(card.includes(`href="${esc(source.url)}"`));
    assert.deepEqual(index.rows[position], [
      [source.title, source.publisher, source.annotation, ...source.topics, ...source.nations.map(nation => nation.name)].join(' '),
      source.perspectives,
      source.topics.join(' ')
    ]);
    if (position < 15) assert(html.includes(card));
    for (const [, slug, anchor] of card.matchAll(/href="\.\.\/nations\/([\w-]+)\/#(source-\d+)"/g)) {
      const profileContext = source.profileContexts.find(context => context.profileSlug === slug && context.profileAnchor === anchor);
      assert(profileContext, source.sourceKey + ' profile citation');
    }
    position++;
  }
}
assert.equal(position, catalogue.length);
console.log({initialCards:15, searchableSources:position, batches:files.length, citationLinks:'passed'});
