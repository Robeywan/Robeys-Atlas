(() => {
  'use strict';
  const form = document.querySelector('.people-search');
  if (!form) return;
  const input = form.elements.q;
  const clear = form.querySelector('[type=reset]');
  const list = document.getElementById('people-results');
  const status = document.querySelector('.people-count');
  const pager = document.querySelector('.people-pages');
  const filters = [...document.querySelectorAll('.people-filters [data-group]')];
  const group = filters.find(a => a.hasAttribute('aria-current')).dataset.group;
  const base = new URL(filters[0].href);
  const limit = Number(form.dataset.pageSize);
  const original = {
    rows:[...list.childNodes], pages:[...pager.childNodes], count:status.textContent,
    filters:filters.map(a => ({url:a.href, label:a.textContent.split(' (')[0], text:a.textContent}))
  };
  let index, timer, version = 0;

  function fold(value) {
    return value.toLowerCase().normalize('NFKD').replace(/\p{M}/gu,'')
      .replace(/['’ʻʼ‘ʔ]/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  }

  function loadIndex() {
    if (!index) {
      index = fetch(form.dataset.index).then(response => {
        if (!response.ok) throw Error('Search unavailable');
        return response.json();
      }).then(rows => rows.map(person => {
        const name = fold(person.name);
        const text = [name, ...[person.community,person.field,...person.nations].map(fold)].join(' ');
        return {person, name, text, compactName:name.replaceAll(' ','')};
      })).catch(error => { index = null; throw error; });
    }
    return index;
  }

  function element(tag, text, cls) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }

  function link(text, url, rel) {
    const a = element('a',text);
    a.href = url;
    if (rel) a.rel = rel;
    return a;
  }

  function card(person) {
    const url = new URL(person.slug+'/',base).href;
    const row = element('article',null,'guide-row');
    row.dataset.personCard = '';
    const photo = person.thumbnail;
    if (photo) {
      const thumb = link('',url);
      thumb.className = 'guide-thumb';
      thumb.tabIndex = -1;
      thumb.setAttribute('aria-hidden','true');
      const image = new Image(photo.width,photo.height);
      image.alt = '';
      image.loading = 'lazy';
      image.src = new URL('../'+photo.path,base);
      thumb.append(image);
      row.append(thumb);
    } else row.classList.add('person-without-picture');
    const body = element('div');
    const title = element('h2');
    title.append(link(person.name,url));
    const links = element('div',null,'guide-links');
    links.append(link('Read guide →',url));
    if (photo || person.preview) links.append(link('Picture & credit',url+'#picture'));
    links.append(link('Sources',url+'#sources'));
    body.append(title,element('p',person.community+' · '+person.field,'person-community'),
      element('p',person.summary),links);
    row.append(body);
    return row;
  }

  function updateURL(query, page) {
    const url = new URL(location.href);
    url.searchParams.delete('q');
    url.searchParams.delete('page');
    if (query) url.searchParams.set('q',query);
    if (query && page > 1) url.searchParams.set('page',page);
    if (url.href !== location.href) history.replaceState(history.state,'',url);
  }

  function reset() {
    list.replaceChildren(...original.rows);
    pager.replaceChildren(...original.pages);
    pager.hidden = false;
    status.textContent = original.count;
    filters.forEach((a,i) => {
      a.href = original.filters[i].url;
      a.textContent = original.filters[i].text;
    });
  }

  async function search(requested = 1) {
    const current = ++version;
    const query = input.value.trim();
    const term = fold(query);
    clear.hidden = !input.value;
    if (!query) {
      reset();
      updateURL('',1);
      return;
    }
    status.textContent = 'Searching…';
    let rows;
    try { rows = await loadIndex(); }
    catch {
      if (current !== version) return;
      reset();
      status.textContent = 'Search couldn’t load. Showing the original page. Select Search to retry.';
      return;
    }
    if (current !== version) return;
    const words = term.split(' ');
    const matches = term ? rows.filter(row => words.every(word =>
      row.text.includes(word) || (word.length > 3 && row.compactName.includes(word)))) : [];
    const priority = row => row.name === term ? 0 : row.name.startsWith(term) ? 1 :
      words.every(w => row.name.includes(w)) ? 2 : 3;
    matches.sort((a,b) => priority(a)-priority(b));
    const selection = key => key === 'all' ? matches : matches.filter(r => r.person.group === key);
    const URLFor = (start, page) => {
      const url = new URL(start);
      url.searchParams.set('q',query);
      if (page > 1) url.searchParams.set('page',page);
      return url;
    };
    filters.forEach((a,i) => {
      a.href = URLFor(original.filters[i].url,1);
      a.textContent = original.filters[i].label+' ('+selection(a.dataset.group).length+')';
    });
    const results = selection(group);
    const total = results.length;
    const pages = Math.ceil(total/limit);
    const page = Math.max(1,Math.min(pages,requested));
    const start = (page-1)*limit;
    const visible = results.slice(start,start+limit);
    updateURL(query,page);
    list.replaceChildren(...visible.map(row => card(row.person)));
    if (!total) {
      list.append(element('p',matches.length ? 'Try the Everyone filter to see matching profiles.' :
        'Try a shorter name, a community, or a field such as music.'));
    }
    status.textContent = total ? 'Showing '+(start+1)+'–'+(start+visible.length)+' of '+total+
      (total === 1 ? ' match' : ' matches') : 'No matching profiles';
    pager.replaceChildren();
    pager.hidden = pages <= 1;
    if (page > 1) pager.append(link('Previous',URLFor(form.action,page-1),'prev'));
    if (pages > 1) pager.append(element('span','Page '+page+' of '+pages));
    if (page < pages) pager.append(link('Next',URLFor(form.action,page+1),'next'));
  }

  function run(page = 1) {
    clearTimeout(timer);
    search(page);
  }
  form.addEventListener('submit',event => { event.preventDefault(); run(); });
  form.addEventListener('reset',event => {
    event.preventDefault();
    input.value = '';
    run();
    input.focus();
  });
  input.addEventListener('input',() => {
    version++;
    clearTimeout(timer);
    clear.hidden = !input.value;
    timer = setTimeout(() => search(),120);
  });
  function restore() {
    const params = new URLSearchParams(location.search);
    input.value = (params.get('q') || '').slice(0,input.maxLength);
    run(Number.parseInt(params.get('page'),10) || 1);
  }
  form.hidden = false;
  window.addEventListener('pageshow',event => { if (event.persisted) restore(); });
  restore();
})();
