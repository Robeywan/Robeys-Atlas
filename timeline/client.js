import {drawMap} from './cartography.js';
import {esc,link,read,stamp,scan,articles,evidence,sortNames,path,comparison,connections,relations,label} from './render.js';

const root=document.querySelector('#tl-app');
const $=id=>document.getElementById('tl-'+id);
const names={history:'Historical Timeline',compare:'Before & After',routes:'Removal Routes',treaty:'Treaty Explorer',nation:'Nation History',place:'What Happened Here?'};
const symbols=['M3 12a9 9 0 1 0 2-6L3 8m0-5v5h5m4-1v6l3 2','M12 2v20M8 4H3v16h5M16 4h5v16h-5','M7 6h10a3 3 0 1 1 0 6H7a3 3 0 0 0 0 6h10M3 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0M17 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0','M4 3h14v15H6V5a2 2 0 0 0-4 0v3h4m0 10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3h-4m-9-6h6M9 8h6','M12 6Q8 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14','M12 21q7-8 7-12a7 7 0 1 0-14 0q0 4 7 12M9 9a3 3 0 1 0 6 0 3 3 0 1 0-6 0'];
const fold=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
const get=async name=>{
  const r=await fetch('/timeline/'+name+'.json');
  if(!r.ok)throw Error(r.status);
  return r.json();
};
const option=(v,n)=>'<option value="'+esc(v)+'">'+esc(n)+'</option>';
const menu=(id,title,options)=>'<label>'+title+'<select id="tl-'+id+'">'+option('','All')+options+'</select></label>';
const heading=(title,body)=>'<h3>'+esc(title)+'</h3>'+body;
const notice='<p>There is no documented example for this selection. '+link('/timeline/','Browse all records')+'.</p>';
const nim='nez-perce-nimiipuu',early='nez-perce-1855',later='nez-perce-1863';
function start(db){
  const {events,nations,treaties,places,routes}=db;
  function savedCount(){
    try{
      const count=new Set(JSON.parse(localStorage.getItem('nations-atlas-saved')||'[]')).size;
      document.querySelectorAll('[data-saved-count]').forEach(n=>n.textContent=count);
    }catch{/* Browsing works without storage. */}
  }
  savedCount();window.addEventListener('storage',savedCount);
  const byId=new Map(events.map(e=>[e.id,e]));
  const entries={treaty:treaties,nation:nations,place:places};
  const current=location.pathname.split('/').slice(2);
  const scope=({treaties:'treaty',places:'place',nations:'nation',events:'event'})[current[0]];
  const options=d=>sortNames(d).map(k=>option(k,d[k].name)).join('');
  const choices=f=>[...new Set(events.flatMap(f))].filter(Boolean).sort().map(s=>option(s,s)).join('');
  const regions=e=>[e.region,...e.places.map(k=>places[k].region)];
  const index=events.map(e=>fold([e.title,e.description,e.date,e.type,...e.actors,...regions(e),...e.nations.map(k=>nations[k].name),...e.places.map(k=>places[k].name),...Object.keys(e.treaties).map(k=>treaties[k].name)].join(' ')));
  const filters=['q','treaty','nation','place','region','type','from','to'];
  const select=k=>$(k==='q'?'search':k);
  const suggest=(k,t)=>menu(k,t,options(entries[k]));
  root.innerHTML='<nav class="tl-modes" aria-label="Timeline views">'+Object.entries(names).map(([m,n],i)=>'<button data-mode="'+m+'" aria-pressed="false" aria-controls="tl-reader"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+symbols[i]+'"/></svg>'+esc(n)+'</button>').join('')+'</nav>'+
    '<form id="tl-form" role="search" aria-label="Filter timeline">'+
    '<div class="tl-query"><input type="search" aria-label="Search events, places, nations and treaties" placeholder="Search names, places, treaties…" id="tl-search" maxlength="120"><button>Search</button></div>'+
    '<details id="tl-filters"><summary>Filters</summary><div>'+suggest('treaty','Treaty')+suggest('nation','Nation or community')+suggest('place','Place')+menu('region','Region',choices(regions))+menu('type','Event type',choices(e=>e.type))+
    '<label>From year<input type="number" id="tl-from" min="1" max="9999"></label><label>To year<input type="number" id="tl-to" min="1" max="9999"></label><button>Apply filters</button></div></details>'+
    '<button type="button" id="tl-reset">Clear filters</button><span role="status" id="tl-status"></span></form>'+
    '<p id="tl-selection"></p><a class="tl-skip" href="#tl-reader">Skip map to reading panel</a>'+
    '<div class="tl-stage"><div class="tl-map"></div><section id="tl-reader" tabindex="0" aria-label="Reading panel"></section></div>'+
    '<section class="tl-controls" aria-label="History playback"><div class="tl-commands"><button id="tl-play">Play history</button><button id="tl-back">Previous</button><button id="tl-next">Next</button><button id="tl-restart">Restart</button>'+
    '<label>Speed <select id="tl-speed">'+option('1','1×')+option('0.5','½×')+option('2','2×')+option('4','4×')+'</select></label>'+
    '<label>Year <select id="tl-year"></select></label><span id="tl-count"></span></div>'+
    '<input type="range" min="0" max="0" id="tl-slider" aria-label="Dated event step"><div id="tl-steps"></div></section>'+
    '<section id="tl-results" aria-labelledby="tl-result-title"><h2 id="tl-result-title">Dated events</h2><div id="tl-items"></div><button id="tl-more">More events</button></section>';
  const map=root.querySelector('.tl-map');
  let state={},rows=[],dated=[],selected,step=-1,timer,shown=12;
  const urlState=()=>{
    const params=new URLSearchParams(location.search);
    const s={};
    for(const k of filters){
      select(k).value=params.get(k)??(scope===k&&!params.has('all')?current[1]:'');
      s[k]=select(k).value;
    }
    s.mode=Object.hasOwn(names,params.get('mode'))?params.get('mode'):'history';
    s.event=params.get('event')||(!params.has('all')&&scope==='event'?current[1]:'');
    return s;
  };
  const remember=replace=>{
    const q=new URLSearchParams();
    if(scope&&state[scope]!==current[1])q.set('all','1');
    for(const [k,v] of Object.entries(state))if(v&&!(k==='mode'&&v==='history')&&!(scope===k&&v===current[1]))q.set(k,v);
    history[replace?'replaceState':'pushState'](null,'',location.pathname+(q.size?'?'+q:''));
  };
  function pause(){
    clearInterval(timer);timer=null;
    $('play').textContent='Play history';
  }
  function play(){
    if(timer)return pause();
    if(step===dated.length-1)move(0,true);
    $('play').textContent='Pause';
    timer=setInterval(()=>{
      if(step>=dated.length-1)return pause();
      move(step+1,true);
      if(step===dated.length-1)pause();
    },6000/Number($('speed').value));
  }
  function move(n,auto=false,replace=false){
    if(!auto)pause();
    if(!dated[n])return;
    state.event=dated[n].id;
    selected=dated[n];
    remember(auto||replace);
    paint();
  }
  function transition(change,replace=false){
    pause();
    state={...state,...change};
    for(const k of filters)select(k).value=state[k];
    refresh();
    remember(replace);
  }
  function refresh(){
    const terms=fold(state.q).split(' ').filter(Boolean);
    rows=events.filter((e,i)=>
      (!state.treaty||Object.hasOwn(e.treaties,state.treaty))&&(!state.nation||e.nations.includes(state.nation))&&
      (!state.place||e.places.includes(state.place))&&(!state.region||regions(e).includes(state.region))&&
      (!state.from||e.date&&Number((e.end||e.date).slice(0,4))>=+state.from)&&(!state.to||e.date&&Number(e.date.slice(0,4))<=+state.to)&&
      (!state.type||e.type===state.type)&&terms.every(w=>index[i].includes(w)));
    dated=rows.filter(e=>e.date);
    selected=rows.find(e=>e.id===state.event)||rows.find(e=>e.id===state.treaty)||rows[0];
    state.event=selected?.id||'';
    shown=12;
    $('year').innerHTML=[...new Set(dated.map(e=>e.date.slice(0,4)))].map(y=>option(y,y)).join('');
    $('status').textContent=rows.length+' records · '+dated.length+' dated';
    for(const b of root.querySelectorAll('.tl-modes [data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===state.mode));
    showList();
    paint();
  }
  function showList(){
    const visible=rows.slice(0,shown);
    $('result-title').textContent=(filters.some(k=>state[k])?'Matching':'All')+' events · '+rows.length;
    $('items').innerHTML=visible.length?'<ol>'+visible.map(e=>'<li><button data-event="'+e.id+'">'+stamp(e)+'</button><div>'+link(e.url,e.title)+(treaties[e.id]&&e.title!==treaties[e.id].name?' · '+esc(treaties[e.id].name):'')+'<p>'+esc(e.description)+'</p></div></li>').join('')+'</ol>':'<p>No matching records. Broaden the dates or clear a filter.</p>';
    $('more').hidden=shown>=rows.length;
  }
  function paint(){
    const e=selected,m=state.mode;
    step=dated.indexOf(e);
    $('selection').innerHTML=filters.filter(k=>state[k]).map(k=>entries[k]?link(path(k==='treaty'?'treaties':k+'s',state[k]),entries[k][state[k]].name):esc(({q:'Search',from:'From',to:'To'})[k]||'')+' '+esc(state[k])).join(' · ');
    const tId=state.treaty||(treaties[e?.id]?e.id:Object.keys(e?.treaties||{})[0]);
    const t=treaties[tId];
    const nimScope=!!(e?.nations.includes(nim)&&(!state.treaty||[early,later].includes(state.treaty)));
    const compare=nimScope&&[early,later].some(id=>Object.hasOwn(e.treaties,id)||state.treaty===id);
    const routeSet=m==='routes'&&e?.nations.includes(nim)?routes.filter(r=>r.events.some(k=>rows.some(ev=>ev.id===k))):[];
    const regional=compare&&m!=='routes'&&(m==='compare'||e.places.some(k=>{const p=places[k];return p.lon>=-119&&p.lon<=-114.4&&p.lat>=44.4&&p.lat<=47.2}));
    const view=regional?'regional':routeSet.length?'routes':'continent';
    const outlines=!regional?'none':m==='compare'?'compare':e.id===early?'1855':e.id===later?'both':'none';
    const keys=new Set([...rows.flatMap(x=>x.places),...routeSet.flatMap(r=>r.places)]);
    if(regional&&outlines!=='none')for(const id of ['lapwai','wallowa-valley','walla-walla'])keys.add(id);
    const marked=Object.fromEntries([...keys].filter(k=>Number.isFinite(places[k].lon)).map(k=>[k,places[k]]));
    drawMap(map,{places:marked,selected:state.place?[state.place]:e?.places||[],view,outlines,routes:routeSet,onPlace:(id,readPlace)=>{
      transition({mode:'place',place:id,event:e?.places.includes(id)?e.id:'',q:'',...(rows.some(r=>r.places.includes(id))?{}:{treaty:'',nation:'',region:'',type:'',from:'',to:''})});
      if(readPlace)$('reader').focus();
    }});
    const panel=$('reader');
    if(!e)panel.innerHTML='<h2>No events found</h2>'+notice;
    else {
      const summary='<div class="tl-date">'+stamp(e)+' · '+esc(e.type)+'</div><h2>'+esc(e.title)+'</h2><p>'+esc(e.description)+'</p>';
      const where=e.places.map(id=>link(path('places',id),places[id].name)+' · '+esc(places[id].accuracy)).join('<br>');
      const open='<p class="tl-open">'+link(e.url,'Open record')+(t?' · '+read(t):'')+' · '+link(e.url+'#tl-notes','Sources')+'</p>';
      const noPoint=e.places.some(k=>marked[k])?'':'<p>No verified point for this event. Other markers show the wider selection.</p>';
      const related=t&&e.treaties[tId]?'<p class="tl-context">'+esc(e.treaties[tId])+'</p>':'';
      const place='<p>'+where+'</p>';
      let extra='';
      if(m==='history')extra=(t&&e.id===tId?scan(t):'')+related+open+noPoint;
      if(m==='compare')extra=compare?heading('Two treaty descriptions','<p>'+comparison+'</p><p>'+connections(db,'treaties',[early,later])+'</p>'+place+evidence(db,['np-text-1855','np-text-1863','np-history'])):heading('No paired outlines',notice);
      if(m==='routes')extra=routeSet.length?heading('Flight, exile and return','<p>Lines connect known stops schematically. Some families stayed on the reservation. Other groups traveled separately. Select a stop to read its account.</p>'+link(path('routes'),'All journeys and separate outcomes'))+
        [...routeSet].sort((a,b)=>Number(b.events.includes(e.id))-Number(a.events.includes(e.id))).map(r=>heading(r.name,'<p>'+esc(r.description)+'</p>'+r.events.map(k=>rows.includes(byId.get(k))?'<button data-event="'+k+'">'+esc(label(byId.get(k))+' · '+byId.get(k).title)+'</button>':link(byId.get(k).url,byId.get(k).title)).join(' '))).join(''):heading('No documented route',notice);
      if(m==='treaty')extra=t?heading(t.name,open+'<p>'+esc(t.parties)+'</p>'+related+(t.note?'<p>'+esc(t.note)+'</p>':'')+scan(t)+articles(db,t)+evidence(db,t.sources)):heading('No associated treaty',notice);
      if(m==='nation'){
        const ids=state.nation?[state.nation]:e.nations;
        const story=ids.map(id=>nations[id].overview).find(Boolean);
        extra=ids.length?(story?heading(story.title,'<p>'+esc(story.text)+'</p>'+evidence(db,story.sources)):'')+heading('Related histories',ids.map(id=>'<p>'+connections(db,'nations',[id])+' · '+link('/nations/'+id+'/','Directory profile')+'<br>'+esc(t?.links[id]||'Connected to this account')+'</p>').join('')):heading('No verified profile link',notice);
      }
      if(m==='place')extra=heading('Explore by place','<p>Use a marker or search by place name. Follow the place link for every connected record.</p>'+place+noPoint+(state.place?'<p>'+connections(db,'places',[state.place])+' · '+rows.length+' matching records</p>':''));
      panel.innerHTML=summary+extra+(m!=='history'&&m!=='treaty'?open:'')+relations(db,e,tId)+heading('Sources for this event',evidence(db,e.sources));
    }
    panel.scrollTop=0;
    $('count').textContent=step>=0?'Step '+(step+1)+' of '+dated.length+' · evenly spaced events':'Outside the dated sequence';
    $('back').disabled=step<=0;
    $('next').disabled=step>=dated.length-1;
    $('restart').disabled=$('year').disabled=!dated.length;
    $('slider').disabled=$('play').disabled=dated.length<2;
    $('year').value=e?.date?.slice(0,4)||'';
    const slider=$('slider');
    slider.max=Math.max(0,dated.length-1);
    slider.value=Math.max(0,step);
    slider.setAttribute('aria-valuetext',step<0?'No dated selection':label(e)+' · '+e.title);
    const offset=Math.max(0,Math.min(dated.length-6,step-2));
    const restore=$('steps').contains(document.activeElement);
    $('steps').innerHTML=dated.slice(offset,offset+6).map(ev=>'<button data-event="'+ev.id+'" aria-label="'+esc(ev.date.slice(0,4)+' '+ev.type+' · '+label(ev)+' · '+ev.title)+'"><b>'+ev.date.slice(0,4)+'</b> <span>'+esc(ev.type)+'</span></button>').join('');
    for(const b of root.querySelectorAll('[data-event]'))b.setAttribute('aria-current',String(b.dataset.event===e?.id));
    if(restore)$('steps').querySelector('[aria-current=true]')?.focus({preventScroll:true});
    if(!timer){
      $('status').textContent=rows.length+' records'+(e?' · '+label(e):'');
      if(e){
        const title=document.createElement('span');
        title.className='tl-sr';
        title.textContent=' · '+e.title;
        $('status').append(title);
      }
    }
  }

  function submit(event){
    event.preventDefault();
    const values=Object.fromEntries(filters.map(k=>[k,select(k).value]));
    if(values.q!==state.q&&values.q&&state.mode==='place'){
      const id=Object.keys(places).find(k=>fold(places[k].name)===fold(values.q));
      if(id){values.place=id;values.q=''}
    }
    transition({...values,event:''});
  }
  $('form').onsubmit=submit;
  $('filters').onchange=event=>{if(event.target.tagName==='SELECT')submit(event)};
  $('reset').onclick=()=>transition({...Object.fromEntries(filters.map(k=>[k,''])),event:'',mode:'history'});
  $('play').onclick=play;
  $('speed').onchange=()=>{if(timer){pause();play()}};
  $('slider').oninput=()=>move(+$('slider').value,false,true);
  $('year').onchange=()=>move(dated.findIndex(e=>e.date.startsWith($('year').value)));
  $('back').onclick=()=>move(step-1);
  $('next').onclick=()=>move(step+1);
  $('restart').onclick=()=>move(0);
  $('more').onclick=()=>{
    const old=shown;shown+=12;showList();
    $('items').querySelectorAll('button')[old]?.focus();
  };
  root.addEventListener('click',event=>{
    const b=event.target.closest('button');
    if(!b)return;
    if(b.closest('.tl-modes')&&b.dataset.mode)transition({mode:b.dataset.mode});
    if(b.dataset.event){
      const focus=$('reader').contains(b)||$('items').contains(b);
      transition({event:b.dataset.event});
      if(focus)$('reader').focus();
    }
  });
  root.addEventListener('pointerdown',ev=>{if(ev.target.closest('.tl-map,#tl-reader'))pause()});
  root.addEventListener('focusin',ev=>{
    if(ev.target.closest('.tl-map,#tl-reader,#tl-form'))pause();
  });
  document.addEventListener('keydown',ev=>{if(ev.key==='Escape')pause()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  function restore(){pause();state=urlState();refresh()}
  window.addEventListener('popstate',restore);
  restore();
  window.dispatchEvent(new Event('atlas:timeline-ready'));
}
Promise.all(['events','catalog','treaties','sources'].map(get))
  .then(([events,catalog,treaties,sources])=>start({events,...catalog,treaties,sources}))
  .catch(error=>{
    console.error(error);
    root.innerHTML='<p role="alert">Interactive view unavailable. '+link('#tl-text','Read the text chronology')+'.</p>';
  });
