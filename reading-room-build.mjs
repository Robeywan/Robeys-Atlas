import {createHash} from 'node:crypto';
import {mkdirSync, readdirSync, unlinkSync} from 'node:fs';
import {join} from 'node:path';

const pageSize = 15;
const batchSize = 120;
const dataDirectory = 'data/reading-room';

export function buildReadingRoom({dist, sources, sourceCard, options, types, write, document}) {
  const topics = ['Identity','History','Homelands','Language','Culture','Government','Contemporary','Directories'];
  const searchText = source => [
    source.title, source.publisher, source.annotation, ...source.topics, ...source.nations.map(nation => nation.name)
  ].join(' ');
  const searchIndex = sources.map(source => [searchText(source), source.perspectives, source.topics.join(' ')]);
  const cards = sources.map((source, index) =>
    sourceCard(source, {index, base:'../'}).replace(/[ \t]+$/gm, ''));
  const version = createHash('sha256').update(JSON.stringify(cards)).digest('hex').slice(0,16);
  const directory = join(dist, dataDirectory);
  mkdirSync(directory, {recursive:true});
  for (const entry of readdirSync(directory, {withFileTypes:true})) {
    const batch = /^cards-(\d+)\.json$/.exec(entry.name);
    if (entry.isFile() && batch && Number(batch[1]) * batchSize >= cards.length) {
      unlinkSync(join(directory, entry.name));
    }
  }
  write(dataDirectory + '/search.json', JSON.stringify({version, rows:searchIndex}));
  for (let start = 0; start < cards.length; start += batchSize) {
    write(dataDirectory + '/cards-' + (start / batchSize) + '.json',
      JSON.stringify({version, cards:cards.slice(start, start + batchSize)}));
  }

  const pager = () => `<nav class="source-pager" aria-label="Reading Room pages" hidden>
    <button type="button" data-source-step="-1" disabled>Previous</button>
    <span data-source-page></span>
    <button type="button" data-source-step="1">Next</button>
  </nav>`;
  const markup = `<main id="main" class="wrap" data-reading-room
      data-catalogue-version="${version}" data-source-total="${sources.length}" data-page-size="${pageSize}" data-batch-size="${batchSize}">
    <h1 class="map-sr-only">The reading room</h1>
    <div class="search-box" data-source-control hidden>
      <label class="search-icon" for="source-search" aria-label="Search sources">⌕</label>
      <input id="source-search" type="search" placeholder="Search a nation, publisher, or topic…" aria-label="Search the source library">
    </div>
    <div class="source-page-layout">
      <aside class="filters" tabindex="0" aria-label="Reading room filters" data-source-control hidden>
        <div class="filter-group">
          <label class="filter-label" for="source-type">Source perspective</label>
          <select id="source-type"><option value="">All publishers</option>${options(types)}</select>
        </div>
        <div class="filter-group">
          <label class="filter-label" for="source-topic">Topic</label>
          <select id="source-topic"><option value="">All topics</option>${options(topics)}</select>
        </div>
        <div class="filter-group filter-explanation">
          <p class="filter-help">Sources reflect their publishers’ perspectives and dates. A government directory describes an administrative system; a community account has a different purpose.</p>
          <p class="filter-help">Outside archives can contain outdated terminology. The annotations and profile notes provide a starting point for reading critically.</p>
        </div>
      </aside>
      <div class="source-list" data-source-list>
        <h2 class="map-sr-only">Sources</h2>
        <p class="source-data-links"><a href="../data/catalogue-manifest.json">Data &amp; field guide</a>. Access and inspection limits are recorded per profile; linked works retain their own terms.</p>
        <noscript><p>JavaScript enables paging and search. <a href="../data/sources.json">Browse the complete catalogue as data</a>.</p></noscript>
        <div class="source-result-count" id="source-result-count" tabindex="-1" role="status" aria-live="polite">Showing 1–${Math.min(pageSize, sources.length)} of ${sources.length.toLocaleString('en-US')} sources</div>
        ${pager()}
        <div id="reading-room-cards">${cards.slice(0, pageSize).join('')}</div>
        <p class="empty" id="no-sources" hidden>No sources match these filters. Try another name or topic.</p>
        <p id="source-load-error" class="coverage-note" role="alert" hidden>Sources couldn’t load. <button type="button" id="source-retry">Try again</button></p>
        ${pager()}
      </div>
    </div>
  </main><script defer src="../reading-room.js?v=1"></script>`;
  write('sources/index.html', document('The reading room',
    'An annotated collection of Indigenous-led, government, museum, and academic sources for learning about Indigenous North America.',
    markup, '../', 'sources'));
}
