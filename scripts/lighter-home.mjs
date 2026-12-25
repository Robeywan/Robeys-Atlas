// Preserve HTML links, descriptions and source counts. Detailed decoration and
// the search corpus have one compact representation shared by all card views.
import assert from 'node:assert/strict';
const listing=/<ul class="results" id="nation-results">([^]*?)<\/ul>/;
const template=/<template id="map-template-([A-Z0-9-]+)">([^]*?)<\/template>/g;
const list=/<ul class="map-nations"( data-map-collections)?>([^]*?)<\/ul>/;
const unescape=s=>s.replace(/&(?:amp|lt|gt|quot|#39);/g,entity=>({
  '&amp;':'&','&quot;':'"','&#39;':"'",'&lt;':'<','&gt;':'>'
})[entity]);
const json=value=>JSON.stringify(value).replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026');
const card=/<li class="nation-row directory-visual-card" style="([^"]+)" data-card-design="([\da-f]+)" data-nation data-slug="([a-z0-9-]+)" data-search="([^"]*)" data-sort="([^"]*)" data-letter="([^"]*)" data-region="([^"]*)" data-status="([^"]+)" data-sources="(\d+)" data-reviewed="(\d+)" data-added="(true|false)"><span class="directory-card-art art-([a-z]+)(?: has-photo)?" aria-hidden="true"(?: style="background-image:url\('([^']+)'\)")?>(?:<span>([^<]+)<\/span>)?<\/span><a class="nation-link" href="nations\/\3\/"><div><h3 class="nation-title">([^<]+)<\/h3><span class="nation-alt">([^<]*)<\/span>(?:<span class="directory-card-credit">([^<]*)<br>([^<]+)<\/span>)?<\/div><div class="row-meta"><span class="row-region">([^<]*)<\/span><span class="tiny-label">([^<]*)<\/span><\/div><span class="row-arrow" aria-hidden="true">↗<\/span><\/a><button class="bookmark" data-bookmark="\3" data-name="\15" aria-label="Save \15 to reading list" aria-pressed="false">(<svg [^]*?<\/svg>)<\/button><\/li>/g;

function directory(body){
  const rows=[],codes=new Map(),slugs=new Set();
  const code=value=>{
    value=unescape(value??'');
    if(!codes.has(value))codes.set(value,codes.size);
    return codes.get(value);
  };
  let at=0,icon,html='';
  for(const m of body.matchAll(card)){
    assert.equal(m.index,at,'Directory card structure changed at '+body.slice(at,at+120));
    at+=m[0].length;
    const [,style,sig,slug,search,sort,letter,region,status,sources,reviewed,added,art,photo,initial,name,alternate,credit,rights,place,depth,svg]=m;
    assert(!slugs.has(slug)&&(!photo||credit&&rights),slug);
    slugs.add(slug);
    icon??=svg;
    assert.equal(svg,icon);
    const paint=style.split(';').map((x,i)=>{
      const key=['paper','accent','h','angle','x','y','spread'][i];
      assert(x.startsWith('--card-'+key+':'),slug);
      return x.split(':')[1];
    });
    assert.equal(paint.length,7);
    const src=unescape(photo||'');
    if(src)assert.match(src,/^assets\/[\w./%-]+$/);
    // All names, aliases, overviews and relationship notes remain searchable.
    rows.push([unescape(search),unescape(sort),unescape(letter),code(region),code(status),
      +sources,+reviewed,Number(added==='true'),sig,paint.join(' '),art,src.replace(/^assets\/profile-visuals\//,'~'),
      code(initial),code(alternate),code(credit),code(rights),code(place),code(depth)]);
    html+='<li><a class="nation-link" href="nations/'+slug+'/">'+name+'</a> <small>'+place+' · '+depth+'</small></li>';
  }
  assert.equal(at,body.length,'Unparsed Directory card '+body.slice(at,at+145));
  assert(rows.length>25);
  return '<template id="save-icon">'+icon+'</template><script type="application/json" id="directory-index">'+
    json({dictionary:[...codes.keys()],rows})+'</script><ul class="results" id="nation-results">'+html+'</ul>';
}
const style='<style id="directory-browse-style">'+
  '#nation-results>li:not(.nation-row){background:#fff8e9;color:#173b30;padding:.55rem .9rem;margin:.24rem 0;overflow-wrap:anywhere}'+
  '#nation-results>li:not(.nation-row) .nation-link{display:block;padding:.35rem 0;font-weight:bold;text-decoration:underline}'+
  '#nation-results>li:not(.nation-row) small{font-size:.93rem}'+
  '#nation-results>li[hidden]{display:none!important}'+
  '#directory .search-box{gap:.35rem;padding-inline-end:.4rem}#directory .search-box #search{flex:1;width:0;min-width:0;padding-inline-end:.35rem}'+
  '#directory .search-box .clear-search{position:static;flex:none;margin:0;min-height:40px;min-width:50px;font-size:14px;font-weight:700;padding:.45rem .6rem;color:#173b30;background:#fff6e3;border:1px solid currentColor}'+
  '#directory .search-box .clear-search:focus-visible{outline:3px solid currentColor;outline-offset:2px}'+
  '@media screen and (max-width:560px){'+
  '#nation-results .directory-visual-card{padding:0 12px;display:block;min-height:0}'+
  '#nation-results .directory-card-art{inset:0 0 auto;width:100%;height:118px;border-radius:0;opacity:1}'+
  '#nation-results .directory-card-art::after{background:linear-gradient(0deg,var(--card-surface),transparent 21%)}'+
  '#nation-results .nation-row .nation-link{min-height:0;padding:128px 0 18px;display:block}'+
  '#directory #nation-results .nation-row .nation-link>div{max-width:100%;width:100%;overflow-wrap:anywhere}'+
  '#nation-results .nation-row h3.nation-title{font-size:clamp(1.65rem,7vw,2.125rem);line-height:1.2}'+
  '#nation-results .nation-row .row-meta{padding-inline-end:34px;margin-top:10px}'+
  '#nation-results .nation-row .row-arrow{position:absolute;inset:auto 0 16px auto}'+
  '#nation-results .nation-row .bookmark{position:absolute;inset:9px 9px auto auto;margin:0;width:44px;height:44px;border:1px solid currentColor}'+
  '#map.atlas-map .map-sidebar #map-results{max-height:none;overflow:visible}}'+
  '.map-loading p{color:#173b30;background:#fff6e3;padding:.6rem}'+
  '.map-loading a,.map-loading button{display:inline-block;margin:.4rem .3rem .4rem 0;padding:.55rem .7rem;line-height:1.4;color:#143e32;background:#fff6e3;border:2px solid currentColor;text-decoration:underline;font:inherit;font-weight:bold;cursor:pointer}'+
  '.map-loading :focus-visible{outline:3px solid currentColor;outline-offset:3px}'+
  '.directory-export{display:block;background:#fff6e3;color:#173b30;font:inherit;font-weight:700;text-decoration:underline;cursor:pointer;border:1px solid;padding:.5rem .7rem;margin:.45rem 0;overflow-wrap:anywhere}'+
  '.directory-export:focus-visible{outline:3px solid currentColor;outline-offset:3px}'+
  '</style>';
export function lighterHome(input){
  assert(input.includes('id="directory-static-cards"')&&listing.test(input));
  let count=0;
  const result=input.replace(template,(whole,id,body)=>{
    const [,tabbed,rows]=body.match(list);
    const n=[...rows.matchAll(/<li\b/g)].length;
    const path='regions/'+id.toLowerCase()+'/';
    const placeholder='<ul class="map-nations"'+(tabbed||'')+' data-directory-path="'+path+'" data-size="'+n+'"></ul>';
    count++;
    return '<template id="map-template-'+id+'">'+body.replace(list,()=>placeholder)+'</template>';
  }).replace(listing,(_,body)=>directory(body))
    .replace('</head>',style+'</head>')
    .replace(/src="app\.js\?v=[\w-]+"/,'src="app.js?v=directory-fast-1"')
    .replace(/src="map\.js\?v=[\w-]+"/,'src="map.js?v=region-fetch-1"')
    .replace('All entries are listed below. Search, filters, and saving require JavaScript; every profile and source link works without JavaScript.',
      'Browse all entries below or use Find in your browser. Every profile and source opens without JavaScript. Enable it for filters and saved reading lists.');
  assert(count>100);
  assert(!result.includes('data-map-collection="'));
  assert(Buffer.byteLength(result)<.4*Buffer.byteLength(input),'Unexpected Directory growth');
  return result;
}
// The static Directory retains its original record order and legacy select
// groups. The map uses the same list with its finer-grained labels.
export function tagRegion(html,file,byProfile,categorize){
  const id=html.match(/<section class="region-page" data-directory-region="([A-Z0-9-]+)">/)?.[1];
  if(!id||!html.includes('All collections ('))return html;
  assert.equal(file,'regions/'+id.toLowerCase()+'/index.html');
  return html.replace(list,(_,attr,body)=>{
    assert(!attr);
    const markup=categorize('<ul class="map-nations">'+body+'</ul>',byProfile,id);
    assert(markup.includes(' data-map-collection="'),id);
    return markup.replace(' data-map-collections>','>');
  });
}
// Reconstruct what the map will render only in the verifier. Compare the
// entire delivered list (including evidence, pictures and order) with the
// original templates, and run the existing collection tests on those rows.
export function expandRegions(home,read){
  let count=0;
  const full=home.replace(template,(all,id,shell)=>{
    const path='regions/'+id.toLowerCase()+'/';
    assert(shell.includes('data-directory-path="'+path+'"'),id);
    const html=read(path+'index.html');
    assert(html.includes('class="region-page" data-directory-region="'+id+'"'),id);
    const rows=html.match(list)[2]
      .replaceAll(/((?:href|src)=")(?:\.\.\/){2}/g,'$1')
      .replaceAll(' id="map-result-',' data-map-result="map-result-');
    const n=[...rows.matchAll(/<li\b/g)].length;
    assert(shell.includes('data-size="'+n+'"'),id);
    count++;
    return all.replace(/ data-directory-path="[^"]+" data-size="\d+"><\/ul>/,()=>'>'+rows+'</ul>');
  });
  assert(count>100);
  return full;
}
export function verifyHome(source,compressed,read){
  const full=expandRegions(compressed,read);
  const before=[...source.matchAll(template)];
  const after=[...full.matchAll(template)];
  assert.equal(before.length,after.length);
  const links=[...compressed.match(listing)[1].matchAll(/<li><a class="nation-link" href="nations\/([a-z0-9-]+)\/">([^<]+)<\/a>/g)];
  const originals=[...source.match(listing)[1].matchAll(card)];
  const index=JSON.parse(compressed.match(/id="directory-index">([^<]+)<\/script>/)[1]);
  assert.equal(originals.length,links.length);
  assert.equal(index.rows.length,links.length);
  assert(compressed.includes(directory(source.match(listing)[1])));
  for(const [i,m] of links.entries()){
    assert.equal(m[1],originals[i][3]);
    assert.equal(m[2],originals[i][15]);
    assert.equal(index.rows[i][0],unescape(originals[i][4]));
  }
  for(const [i,[,id,t]] of before.entries()){
    assert.equal(after[i][1],id);
    assert.equal(after[i][2],t,'Mismatch between static and interactive results for '+id);
  }
  return full;
}
