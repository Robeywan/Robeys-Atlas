(() => {
  'use strict';
  const byId = id => document.getElementById('treaty-' + id);
  const form = byId('finder'), input = byId('search'), status = byId('status');
  const browse = byId('browse'), results = byId('results'), steps = byId('steps');
  const previous = byId('prev'), next = byId('next');
  const recordsFirst = location.pathname.startsWith('/treaties/records/');
  const pageSize = 10;
  let index, generation = 0, delay, current = 1;
  const fold = s => s.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'')
    .replace(/['’ʻʼ]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  function load() {
    if (!index) index = fetch('/treaties/search.json').then(async response => {
      if (!response.ok) throw Error('Treaty list unavailable');
      const rows = await response.json();
      return rows.map(row => {
        if (!/^\/treaties\/(?:records\/)?[a-z0-9-]+\/$/.test(row.path)) throw Error('Invalid treaty path');
        const record = row.path.startsWith('/treaties/records/');
        return {...row, record, title:fold(row.name), text:fold([row.name,row.date,row.region,
          row.parties,row.catalogueId,row.documentType,...row.related,row.summary].join(' '))};
      });
    }).catch(e => {index = undefined; throw e});
    return index;
  }
  function add(parent,tag,text,cls) {
    const el=document.createElement(tag);
    if (text) el.textContent=text;
    if (cls) el.className=cls;
    parent.append(el);
    return el;
  }
  function card(row) {
    const article = add(results,'article','','treaty-card');
    article.dataset.treatyCard='';
    add(add(article,'h2'),'a',row.name).href=row.path;
    add(article,'p',[row.record?'Treaty Record':'Study Guide',row.date,row.region,row.documentType].filter(Boolean).join(' · '),'treaty-meta');
    if (row.summary) add(article,'p',row.summary);
    const links=add(article,'div','','guide-links');
    add(links,'a',row.record?'Read record →':'Read guide →').href=row.path;
    add(links,'a','Sources').href=row.path+'#sources';
  }
  function writeURL(term,page,push) {
    const url=new URL(location.href);
    for (const key of ['q','page']) url.searchParams.delete(key);
    if (term) url.searchParams.set('q',term);
    if (page>1) url.searchParams.set('page',String(page));
    url.hash='';
    history[push?'pushState':'replaceState'](null,'',url);
  }
  async function render(number=1,action='filter') {
    clearTimeout(delay);
    const seq=++generation, term=input.value.trim(), query=fold(term);
    const paging=action==='page';
    if(!term){
      current=1;
      results.replaceChildren();
      results.hidden=steps.hidden=true;
      browse.hidden=false;
      status.textContent=action==='restore'?'':'Showing the original collection.';
      if(action!=='restore')writeURL('',1,false);
      return;
    }
    status.textContent='Searching treaties…';
    try {
      const tokens=query.split(' ');
      const found=query ? (await load()).filter(r=>tokens.every(t=>r.text.includes(t))) : [];
      if(seq!==generation)return;
      const score=r=>(r.title.includes(query)?2:0)+(r.record===recordsFirst?1:0);
      found.sort((a,b)=>score(b)-score(a));
      const pages=Math.ceil(found.length/pageSize);
      current=Number.isSafeInteger(number) && number>0 ? Math.max(1,Math.min(number,pages)) : 1;
      const start=(current-1)*pageSize, visible=found.slice(start,start+pageSize);
      if(action!=='restore')writeURL(term,current,paging);
      results.replaceChildren();
      visible.forEach(card);
      browse.hidden=true;
      results.hidden=false;
      steps.hidden=pages<2;
      previous.disabled=current===1;
      next.disabled=current>=pages;
      steps.querySelector('span').textContent='Page '+current+' of '+pages;
      status.textContent=found.length ? 'Showing '+(start+1)+'–'+(start+visible.length)+' of '+found.length+
        (found.length===1?' match':' matches') : 'No matches. Try another treaty, nation, year or place.';
      if(paging)status.focus();
    } catch {
      if(seq!==generation)return;
      results.hidden=steps.hidden=true;
      browse.hidden=false;
      status.textContent='Search could not load. Press Search to try again or browse the original list below.';
      if(paging)status.focus();
    }
  }
  function restore(){
    const params=new URL(location.href).searchParams;
    input.value=(params.get('q')||'').slice(0,input.maxLength);
    render(Number(params.get('page')),'restore');
  }
  input.addEventListener('input',()=>{
    generation++;
    clearTimeout(delay);
    delay=setTimeout(()=>render(),200);
  });
  form.addEventListener('submit',e=>{e.preventDefault();render()});
  byId('clear').addEventListener('click',()=>{input.value='';render();input.focus()});
  previous.addEventListener('click',()=>render(current-1,'page'));
  next.addEventListener('click',()=>render(current+1,'page'));
  addEventListener('popstate',restore);
  form.hidden=false;
  restore();
})();
