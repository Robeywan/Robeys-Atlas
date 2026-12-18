(() => {
  'use strict';

  const room = document.querySelector('[data-reading-room]');
  if (!room) return;
  const find = selector => room.querySelector(selector);
  const query = find('#source-search');
  const perspective = find('#source-type');
  const topic = find('#source-topic');
  const status = find('#source-result-count');
  const list = find('#reading-room-cards');
  const empty = find('#no-sources');
  const error = find('#source-load-error');
  const retry = find('#source-retry');
  // Keep recovery adjacent to the results status, even in older HTML snapshots.
  status.after(error);
  const pagers = [...room.querySelectorAll('.source-pager')];
  const total = Number(room.dataset.sourceTotal);
  const pageSize = Number(room.dataset.pageSize);
  const batchSize = Number(room.dataset.batchSize);
  const version = room.dataset.catalogueVersion;
  const requestCache = new Map();
  const firstPage = [...list.children];
  const root = new URL('.', document.currentScript.src);
  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/[’'‘ʻʼ\-]/g, '').replace(/\s+/g, ' ').trim();
  const optionExists = (select, value) => [...select.options].some(option => option.value === value);
  let page = 1;
  let updateId = 0;
  let debounce;
  let sourceIndex;
  let browseFailed = false;

  function getData(file) {
    if (requestCache.has(file)) return requestCache.get(file);
    const url = new URL('data/reading-room/' + file, root);
    url.searchParams.set('v', version);
    const request = fetch(url).then(response => {
      if (!response.ok) throw Error('Reading Room data failed to load');
      return response.json();
    }).then(data => {
      if (data.version !== version) throw Error('Reading Room files are from different releases');
      return data;
    }).catch(error => {
      requestCache.delete(file);
      throw error;
    });
    requestCache.set(file, request);
    return request;
  }

  async function matchingIndices(term, sourceType, sourceTopic) {
    if (!sourceIndex) {
      const {rows} = await getData('search.json');
      sourceIndex ||= rows.map(([text, types, topics]) => [normalize(text), types, normalize(topics)]);
    }
    const matches = [];
    sourceIndex.forEach(([text, types, topics], index) => {
      if (text.includes(term) && (!sourceType || types.includes(sourceType)) && topics.includes(sourceTopic)) matches.push(index);
    });
    return matches;
  }

  async function showCards(indices, current) {
    if (!indices.length) {
      list.replaceChildren();
      return;
    }
    if (indices.every(index => index < firstPage.length)) {
      list.replaceChildren(...indices.map(index => firstPage[index]));
      return;
    }
    const batches = [...new Set(indices.map(index => Math.floor(index / batchSize)))];
    const groups = await Promise.all(batches.map(batch => getData('cards-' + batch + '.json')));
    if (current !== updateId) return;
    const cards = new Map(batches.map((batch, i) => [batch, groups[i].cards]));
    const html = indices.map(index => cards.get(Math.floor(index / batchSize))[index % batchSize]);
    if (html.some(card => typeof card !== 'string')) throw Error('Reading Room card missing');
    const fragment = document.createElement('template');
    fragment.innerHTML = html.join('');
    list.replaceChildren(fragment.content);
  }

  function setUrl() {
    const url = new URL(location.href);
    for (const [key, value] of [['q', query.value.trim()], ['type', perspective.value], ['topic', topic.value],
      ['page', page > 1 ? String(page) : '']]) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    if (/^#source-\d+$/.test(url.hash)) url.hash = '';
    history.replaceState(null, '', url);
  }

  function showRange(count, start, length, pages) {
    status.textContent = length
      ? `Showing ${(start + 1).toLocaleString()}–${(start + length).toLocaleString()} of ${count.toLocaleString()} sources`
      : '0 sources';
    empty.hidden = count > 0;
    for (const pager of pagers) {
      pager.hidden = pages <= 1;
      pager.querySelector('[data-source-page]').textContent = `Page ${page.toLocaleString()} of ${pages.toLocaleString()}`;
      pager.querySelector('[data-source-step="-1"]').disabled = page <= 1;
      pager.querySelector('[data-source-step="1"]').disabled = page >= pages;
    }
  }

  async function render({focus = false, anchor = '', saveUrl = true} = {}) {
    const current = ++updateId;
    const term = normalize(query.value);
    const sourceType = perspective.value;
    const sourceTopic = normalize(topic.value);
    const hasFilters = term || sourceType || sourceTopic;
    list.setAttribute('aria-busy', 'true');
    error.hidden = true;
    browseFailed = false;
    try {
      const matches = hasFilters ? await matchingIndices(term, sourceType, sourceTopic) : null;
      if (current !== updateId) return;
      const count = matches?.length ?? total;
      const pages = Math.max(1, Math.ceil(count / pageSize));
      page = Math.max(1, Math.min(page, pages));
      const start = (page - 1) * pageSize;
      const length = Math.min(pageSize, Math.max(0, count - start));
      const indices = matches ? matches.slice(start, start + length) : Array.from({length}, (_, index) => start + index);
      await showCards(indices, current);
      if (current !== updateId) return;
      list.hidden = false;
      showRange(count, start, length, pages);
      if (saveUrl) setUrl();
      if (anchor) document.getElementById(anchor)?.scrollIntoView();
      else if (focus) status.focus();
    } catch {
      if (current !== updateId) return;
      browseFailed = true;
      list.hidden = true;
      empty.hidden = true;
      for (const pager of pagers) pager.hidden = true;
      status.textContent = '';
      error.hidden = false;
      if (focus) retry.focus();
    } finally {
      if (current === updateId) list.removeAttribute('aria-busy');
    }
  }

  function navigate(step) {
    if (list.hasAttribute('aria-busy') || browseFailed) return;
    page += step;
    render({focus:true});
  }
  function changeFilters() {
    clearTimeout(debounce);
    updateId++;
    page = 1;
    list.setAttribute('aria-busy', 'true');
    debounce = setTimeout(() => render(), 120);
  }
  query.addEventListener('input', changeFilters);
  perspective.addEventListener('change', changeFilters);
  topic.addEventListener('change', changeFilters);
  retry.addEventListener('click', () => render({focus:true}));
  for (const button of room.querySelectorAll('[data-source-step]')) {
    button.addEventListener('click', () => navigate(Number(button.dataset.sourceStep)));
  }
  for (const control of room.querySelectorAll('[data-source-control]')) control.hidden = false;

  function readUrl() {
    clearTimeout(debounce);
    const url = new URL(location.href);
    query.value = url.searchParams.get('q') || '';
    for (const [select, key] of [[perspective, 'type'], [topic, 'topic']]) {
      const value = url.searchParams.get(key) || '';
      select.value = optionExists(select, value) ? value : '';
    }
    const anchor = /^#source-(\d+)$/.exec(url.hash);
    const sourceNumber = Number(anchor?.[1]);
    if (sourceNumber >= 1 && sourceNumber <= total) {
      query.value = perspective.value = topic.value = '';
      page = Math.ceil(sourceNumber / pageSize);
      render({anchor:anchor[0].slice(1), saveUrl:false});
      return;
    }
    const requested = Number(url.searchParams.get('page'));
    page = Number.isSafeInteger(requested) && requested > 0 ? requested : 1;
    render({saveUrl:false});
  }
  window.addEventListener('hashchange', readUrl);
  window.addEventListener('popstate', readUrl);
  readUrl();
})();
